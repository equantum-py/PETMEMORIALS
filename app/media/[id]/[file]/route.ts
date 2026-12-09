import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { canRead, db, root, type Memorial } from "../../../../lib/db";
import { account } from "../../../../lib/session";
export async function GET(_request:Request,{params}:{params:Promise<{id:string;file:string}>}) {
  const {id,file}=await params;
  const missing=()=>new Response(null,{status:404,headers:{"Cache-Control":"private, no-store"}});
  if (!/^[a-f0-9-]{36}$/.test(id)||!/^[a-f0-9-]{36}\.webp$/.test(file)) return missing();
  const pet=db().prepare("SELECT * FROM memorials WHERE id=?").get(id) as Memorial|undefined;
  if (!pet || !canRead(pet,await account()) || !JSON.parse(pet.photos).includes("/media/"+id+"/"+file)) return missing();
  try {return new Response(await readFile(resolve(root,"media",id,file)),{headers:{"Content-Type":"image/webp","Cache-Control":"private, no-store","X-Robots-Tag":pet.visibility==="public"&&pet.state==="published"?"all":"noindex"}});}
  catch {return missing();}
}
