"use server";

import { ownsMemorial, validMessageBody } from "./messages";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink, stat } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";
import { z } from "zod";
import { atomic, canRead, db, passwordHash, root, validPassword, type Account, type Memorial, type Message, type Plan } from "./db";
import { account, appUrl, cookieName, hashToken, newToken, requireAccount, startSession } from "./session";

const value = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const emailSchema = z.email().max(254);
const passwordSchema = z.string().min(12).max(128);
const paths = { register: "/registro", login: "/iniciar-sesion", recovery: "/recuperar-contrasena" };
const notice = (path: string, message: string): never => redirect(path + (path.includes("?") ? "&" : "?") + "aviso=" + encodeURIComponent(message));
const byId = (id: string) => db().prepare("SELECT * FROM memorials WHERE id=?").get(id) as Memorial | undefined;
const owned = (id: string, user: Account) => db().prepare("SELECT * FROM memorials WHERE id=? AND owner=?").get(id, user.id) as Memorial | undefined;

function overLimit(key: string, maximum: number) {
  const now = Date.now();
  db().prepare("DELETE FROM limits WHERE expires <= ?").run(now);
  const row = db().prepare("INSERT INTO limits VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count").get(hashToken(key), now + 15 * 60 * 1000) as {count: number};
  return row.count > maximum;
}

async function localMail(id: string, email: string, purpose: string) {
  const token = newToken();
  const folder = resolve(root, "mail");
  await mkdir(folder, { recursive: true, mode: 0o700 });
  atomic(() => {
    db().prepare("DELETE FROM mail_tokens WHERE expires<=? OR (account=? AND purpose=?)").run(Date.now(), id, purpose);
    db().prepare("INSERT INTO mail_tokens VALUES (?,?,?,?)").run(hashToken(token), id, purpose, Date.now() + 3600000);
  });
  await writeFile(resolve(folder, purpose + "-" + id + ".txt"), email + "\n" + appUrl() + "/cuenta/" + purpose + "?token=" + token + "\n", { mode: 0o600 });
}

export async function register(form: FormData) {
  const email = value(form, "email").toLowerCase();
  const name = value(form, "name");
  const password = String(form.get("password") ?? "");
  if (!emailSchema.safeParse(email).success || !passwordSchema.safeParse(password).success || name.length < 2 || name.length > 80 || !form.has("terms")) notice(paths.register, "Revisá tus datos y aceptá los términos. La contraseña debe tener al menos 12 caracteres.");
  if (overLimit("register:global", 35)) notice(paths.register, "Probá de nuevo en unos minutos.");
  const id = randomUUID();
  const result = db().prepare("INSERT OR IGNORE INTO accounts(id,email,name,secret,plan) VALUES (?,?,?,?,'free')").run(id, email, name, passwordHash(password));
  if (result.changes) await localMail(id, email, "verificar");
  const plan = value(form, "plan");
  notice(paths.login + (plan ? "?plan=" + encodeURIComponent(plan) : ""), "Si el correo puede registrarse, el enlace de verificación queda en el buzón local de la demo.");
}

export async function login(form: FormData) {
  const email = value(form, "email").toLowerCase();
  const plan = value(form, "plan");
  const path = paths.login + (plan ? "?plan=" + encodeURIComponent(plan) : "");
  const password = String(form.get("password") ?? "");
  if (!emailSchema.safeParse(email).success || password.length > 128 || overLimit("login:" + email, 10) || overLimit("login:global", 150)) notice(path, "No pudimos iniciar sesión. Revisá los datos o probá más tarde.");
  const user = db().prepare("SELECT * FROM accounts WHERE email=?").get(email) as Account | undefined;
  if (!user || !user.verified || user.suspended || !validPassword(password, user.secret)) return notice(path, "Revisá el correo, la contraseña y la confirmación de la cuenta.");
  await startSession(user.id);
  redirect(plan ? "/planes?seleccion=" + encodeURIComponent(plan) : "/dashboard");
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) db().prepare("DELETE FROM sessions WHERE token=?").run(hashToken(token));
  jar.delete(cookieName);
  redirect("/");
}

export async function recover(form: FormData) {
  const email = value(form, "email").toLowerCase();
  if (emailSchema.safeParse(email).success && !overLimit("recover:" + email, 3) && !overLimit("recover:global", 30)) {
    const user = db().prepare("SELECT * FROM accounts WHERE email=? AND suspended=0").get(email) as Account | undefined;
    if (user) await localMail(user.id, email, "restablecer");
  }
  notice(paths.recovery, "Si existe una cuenta activa, el enlace queda en el buzón local de la demo.");
}

export async function redeem(form: FormData) {
  const token = value(form, "token");
  const purpose = value(form, "purpose");
  if (!/^[a-f0-9]{64}$/.test(token) || !["verificar", "restablecer"].includes(purpose)) notice(paths.login, "El enlace es inválido o venció.");
  const password = String(form.get("password") ?? "");
  if (purpose === "restablecer" && !passwordSchema.safeParse(password).success) notice("/cuenta/restablecer?token=" + token, "Usá una contraseña de 12 a 128 caracteres.");
  const redeemed = atomic(() => {
    const row = db().prepare("DELETE FROM mail_tokens WHERE token=? AND purpose=? AND expires>? RETURNING account").get(hashToken(token), purpose, Date.now()) as {account: string} | undefined;
    if (!row) return false;
    if (purpose === "verificar") db().prepare("UPDATE accounts SET verified=1 WHERE id=?").run(row.account);
    else {
      db().prepare("UPDATE accounts SET secret=? WHERE id=?").run(passwordHash(password), row.account);
      db().prepare("DELETE FROM sessions WHERE account=?").run(row.account);
    }
    return true;
  });
  notice(paths.login, redeemed ? "Listo. Ya podés iniciar sesión." : "El enlace es inválido o venció.");
}

export async function selectPlan(form: FormData) {
  const id = value(form, "plan");
  const user = await account();
  if (!user) return redirect("/registro?plan=" + encodeURIComponent(id));
  const plan = db().prepare("SELECT * FROM plans WHERE active=1 AND id=?").get(id) as Plan | undefined;
  if (!plan) return notice("/planes", "El plan ya no está disponible.");
  const changed = atomic(() => {
    const exceeds = db().prepare("SELECT 1 FROM memorials WHERE owner=? AND json_array_length(photos)>? LIMIT 1").get(user.id, plan.photos);
    if (exceeds) return false;
    const update = db().prepare("UPDATE accounts SET plan=? WHERE id=? AND plan<>?").run(id, user.id, id);
    if (update.changes && id !== "free") db().prepare("INSERT INTO transactions(id,account,plan) VALUES (?,?,?)").run(randomUUID(), user.id, id);
    return true;
  });
  if (!changed) notice("/planes", "Reducí las fotografías de tus memoriales antes de cambiar a este plan.");
  notice("/dashboard", id === "free" ? "Activaste Free." : "Plan activado en la demo. La operación fue simulada y no hubo cobro.");
}

const memorialSchema = z.object({
  name: z.string().max(80), species: z.enum(["perro","gato","otra","conejo","ave","hamster"]),
  born: z.union([z.literal(""),z.iso.date()]), died: z.union([z.literal(""),z.iso.date()]),
  title: z.string().max(140), story: z.string().max(8000), dedication: z.string().max(1000),
  favorite: z.string().max(2000), visibility: z.enum(["public","private","unlisted"]),
}).refine(p => (!p.born || !p.died || p.born <= p.died) && [p.born,p.died].every(d => !d || d <= new Date().toISOString().slice(0,10)));

export async function createDraft() {
  const user = await requireAccount();
  const id = randomUUID();
  db().prepare("INSERT INTO memorials(id,owner,slug,name,species) VALUES (?,?,?,'','perro')").run(id,user.id,id);
  redirect("/crear-memorial?id=" + id);
}

export async function saveMemorial(form: FormData): Promise<{ error?: string; photos?: string[]; slug?: string }> {
  const user = await requireAccount();
  const id = value(form,"id");
  const pet = owned(id,user);
  if (!pet || pet.state === "hidden") return {error: "No tenés permiso para editar este memorial."};
  const keys = ["name","species","born","died","title","story","dedication","favorite","visibility"];
  const parsed = memorialSchema.safeParse(Object.fromEntries(keys.map(key => [key,value(form,key)])));
  if (!parsed.success) return {error:"Revisá las fechas y la extensión de los textos."};
  const data = parsed.data;
  const publish = value(form,"publish") === "yes";
  const existing: string[] = JSON.parse(pet.photos);
  const keep = [...new Set(form.getAll("keep").map(String))].filter(photo => existing.includes(photo));
  const files = form.getAll("photos").filter((item): item is File => item instanceof File && item.size > 0);
  const plan = db().prepare("SELECT p.* FROM accounts a JOIN plans p ON p.id=a.plan WHERE a.id=?").get(user.id) as Plan;
  if (keep.length + files.length > plan.photos) return {error:"Alcanzaste el límite de fotografías de tu plan."};
  if ((publish || pet.state === "published") && (!data.name || !data.title || !data.story || !data.dedication || !keep.length && !files.length)) return {error:"Para publicar, agregá nombre, título, historia, dedicatoria y una foto."};
  if (files.some(file => file.size > 6 * 1024 * 1024)) return {error:"Cada imagen puede pesar hasta 6 MB."};
  const folder = resolve(root,"media",id);
  const added: string[] = [];
  try {
    if (files.length) await mkdir(folder,{recursive:true,mode:0o700});
    for (const file of files) {
      const image = sharp(Buffer.from(await file.arrayBuffer()), {limitInputPixels: 40_000_000});
      const meta = await image.metadata();
      if (!["jpeg","png","webp"].includes(meta.format ?? "") || (meta.pages ?? 1) > 1) throw new Error("Invalid photo");
      const filename = randomUUID() + ".webp";
      await image.rotate().resize({width:1600,height:1600,fit:"inside",withoutEnlargement:true}).webp({quality:83}).toFile(resolve(folder,filename));
      added.push("/media/" + id + "/" + filename);
    }
    const photos = [...keep,...added];
    const sizes = await Promise.all(photos.map(photo => stat(resolve(folder,photo.split("/").at(-1)!))));
    const totalBytes = sizes.reduce((sum, photo) => sum + photo.size, 0);
    const saved = atomic(() => {
      const fresh = db().prepare("SELECT m.state,m.photos,p.photos AS max_photos,p.capacity FROM memorials m JOIN accounts a ON a.id=m.owner JOIN plans p ON p.id=a.plan WHERE m.id=? AND a.id=? AND a.suspended=0").get(id,user.id) as {state:string;photos:string;max_photos:number;capacity:number} | undefined;
      if (!fresh || fresh.state !== pet.state || fresh.photos !== pet.photos || photos.length > fresh.max_photos || totalBytes > fresh.capacity * 1024 * 1024) return false;
      const slug = publish && !pet.published ? (data.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "recuerdo") + "-" + id : pet.slug;
      db().prepare("UPDATE memorials SET name=?,species=?,born=?,died=?,title=?,story=?,dedication=?,favorite=?,visibility=?,messages=?,photos=?,state=?,slug=?,published=CASE WHEN ? THEN COALESCE(published,CURRENT_TIMESTAMP) ELSE published END WHERE id=? AND owner=?").run(data.name,data.species,data.born,data.died,data.title,data.story,data.dedication,data.favorite,data.visibility,form.has("messages")?1:0,JSON.stringify(photos),publish?"published":pet.state,slug,publish?1:0,id,user.id);
      return true;
    });
    if (!saved) {
      await Promise.allSettled(added.map(path => unlink(resolve(folder,path.split("/").at(-1)!))));
      return {error:"El memorial o tu plan cambió. Volvé a abrir el editor y probá de nuevo."};
    }
    await Promise.allSettled(existing.filter(photo => photo.startsWith("/media/" + id + "/") && !keep.includes(photo)).map(photo => unlink(resolve(folder,photo.split("/").at(-1)!))));
    revalidatePath("/");
    revalidatePath("/memoriales");
    return {photos,slug:publish ? byId(id)?.slug : undefined};
  } catch {
    await Promise.allSettled(added.map(path => unlink(resolve(folder,path.split("/").at(-1)!))));
    return {error:"No pudimos guardar. Usá una imagen JPG, PNG o WebP de hasta 6 MB y volvé a intentar."};
  }
}

export async function guestMessage(form: FormData) {
  const id = value(form,"id");
  const user = await account();
  const pet = byId(id);
  if (!pet || pet.state !== "published" || !pet.messages || !canRead(pet,user)) return redirect("/memoriales");
  const author = ownsMemorial(pet,user?.id) ? user : null;
  const name = author?.name ?? value(form,"name");
  const body = value(form,"body"), email = author ? "" : value(form,"email");
  const path = "/memorial/" + pet.slug;
  if (value(form,"website") || name.length < 2 || name.length > 80 || !validMessageBody(body) || (email && !emailSchema.safeParse(email).success) || overLimit("message:" + id, 12) || overLimit("message:global", 120)) return notice(path,"Revisá tu mensaje o volvé a intentar en unos minutos.");
  db().prepare("INSERT INTO messages(id,memorial,name,body,email,author_id,state) VALUES (?,?,?,?,?,?,?)")
    .run(randomUUID(),id,name,body,email,author?.id ?? null,author ? "approved" : "pending");
  revalidatePath(path);
  return notice(path,author ? "Tu recuerdo fue publicado" : "Tu mensaje quedó pendiente de aprobación.");
}

export async function manageOwnMessage(form: FormData) {
  const user = await requireAccount();
  const pet = owned(value(form,"memorial"),user);
  if (!pet) return redirect("/memoriales");
  const path = "/memorial/" + pet.slug;
  const id = value(form,"id"), task = value(form,"task"), body = value(form,"body");
  if (task !== "delete" && (task !== "edit" || !validMessageBody(body))) return notice(path,"Revisá el contenido de tu mensaje.");
  const filter = " WHERE id=? AND memorial=? AND author_id=?";
  const result = task === "delete"
    ? db().prepare("DELETE FROM messages"+filter).run(id,pet.id,user.id)
    : db().prepare("UPDATE messages SET body=?"+filter).run(body,id,pet.id,user.id);
  if (!result.changes) return notice(path,"Solo podés modificar tus propios mensajes.");
  revalidatePath(path);
  return notice(path,task === "delete" ? "Mensaje eliminado." : "Mensaje actualizado.");
}

export async function reportMessage(form: FormData) {
  const id = value(form,"id");
  const message = db().prepare("SELECT * FROM messages WHERE id=? AND state='approved'").get(id) as Message | undefined;
  const pet = message && byId(message.memorial);
  if (!pet || pet.state !== "published" || !canRead(pet,await account())) return redirect("/memoriales");
  const reason = value(form,"reason");
  if (reason.length < 5 || reason.length > 300 || overLimit("report:" + id, 5) || overLimit("report:global", 60)) notice("/memorial/" + pet.slug,"Revisá el motivo o probá más tarde.");
  db().prepare("INSERT INTO reports(id,message,reason) VALUES (?,?,?)").run(randomUUID(),id,reason);
  notice("/memorial/" + pet.slug,"Recibimos tu denuncia.");
}

export async function manage(form: FormData) {
  const user = await requireAccount();
  const id = value(form,"id"), task = value(form,"task");
  if (task === "approve" || task === "reject") {
    db().prepare("UPDATE messages SET state=? WHERE id=? AND memorial IN (SELECT id FROM memorials WHERE owner=?)").run(task === "approve" ? "approved" : "rejected",id,user.id);
  }
  if (task === "archive") db().prepare("UPDATE memorials SET state='archived' WHERE id=? AND owner=? AND state='published'").run(id,user.id);
  if (task === "delete" && value(form,"confirm") === "ELIMINAR") {
    const pet = owned(id,user);
    if (pet && db().prepare("DELETE FROM memorials WHERE id=? AND owner=?").run(id,user.id).changes) {
      const { rm } = await import("node:fs/promises");
      await rm(resolve(root,"media",id),{force:true,recursive:true});
    }
  }
  revalidatePath("/");
  revalidatePath("/memoriales");
  revalidatePath("/dashboard");
}

export async function updateAccount(form: FormData) {
  const user = await requireAccount();
  const name = value(form,"name");
  const old = String(form.get("current") ?? ""), password = String(form.get("password") ?? "");
  if (name.length < 2 || name.length > 80 || (password && (!passwordSchema.safeParse(password).success || old.length > 128 || !validPassword(old,user.secret)))) notice("/dashboard","Revisá tu nombre o las contraseñas.");
  atomic(() => {
    if (password) {
      db().prepare("UPDATE accounts SET name=?,secret=? WHERE id=?").run(name,passwordHash(password),user.id);
      db().prepare("DELETE FROM sessions WHERE account=?").run(user.id);
      db().prepare("DELETE FROM mail_tokens WHERE account=?").run(user.id);
    } else db().prepare("UPDATE accounts SET name=? WHERE id=?").run(name,user.id);
  });
  if (password) await startSession(user.id);
  notice("/dashboard","Tu cuenta se actualizó.");
}

export async function adminAction(form: FormData) {
  const user = await requireAccount();
  if (user.role !== "admin") return redirect("/dashboard");
  const id = value(form,"id"), task = value(form,"task");
  atomic(() => {
    let changed = 0;
    if (["suspend","reactivate"].includes(task) && user.id !== id) {
      changed = Number(db().prepare("UPDATE accounts SET suspended=? WHERE id=?").run(task === "suspend"?1:0,id).changes);
      if (task === "suspend" && changed) db().prepare("DELETE FROM sessions WHERE account=?").run(id);
    }
    if (task === "hide") changed = Number(db().prepare("UPDATE memorials SET state='hidden' WHERE id=? AND state='published'").run(id).changes);
    if (task === "restore") changed = Number(db().prepare("UPDATE memorials SET state='published' WHERE id=? AND state='hidden'").run(id).changes);
    if (["reject","approve"].includes(task)) changed = Number(db().prepare("UPDATE messages SET state=? WHERE id=?").run(task === "reject"?"rejected":"approved",id).changes);
    if (task === "plan") {
      const configuration = z.object({id:z.string().regex(/^[a-z0-9-]{1,40}$/),name:z.string().min(2).max(60),photos:z.coerce.number().int().min(1).max(40), videos:z.coerce.number().int().min(0).max(20), capacity:z.coerce.number().int().min(2).max(200),price:z.union([z.literal(""),z.coerce.number().int().min(0)]),currency:z.string().regex(/^[A-Z]{3}$/),period:z.string().min(1).max(40),benefits:z.string().min(3).max(600)}).safeParse({...Object.fromEntries(["name","photos","videos","capacity","price","currency","period","benefits"].map(key=>[key,value(form,key)])),id});
      if (!configuration.success) return;
      const p = configuration.data;
      changed = Number(db().prepare("INSERT INTO plans(id,name,photos,videos,capacity,price,currency,period,benefits,active) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,photos=excluded.photos,videos=excluded.videos,capacity=excluded.capacity,price=excluded.price,currency=excluded.currency,period=excluded.period,benefits=excluded.benefits,active=excluded.active").run(p.id,p.name,p.photos,p.videos,p.capacity,p.price===""?null:p.price,p.currency,p.period,p.benefits,form.has("active")||id==="free"?1:0).changes);
    }
    if (changed) db().prepare("INSERT INTO audit(id,actor,action,subject) VALUES (?,?,?,?)").run(randomUUID(),user.id,task,id);
  });
  revalidatePath("/");
  revalidatePath("/memoriales");
  revalidatePath("/admin");
}
