import { isOwnerMessage, ownsMemorial } from "../../../lib/messages";
import { OwnerBadge, OwnerMessageControls } from "../../owner-message";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { canRead, db, type Memorial, type Message } from "../../../lib/db";
import { account } from "../../../lib/session";
import { guestMessage, manageOwnMessage, reportMessage } from "../../../lib/actions";
import { Notice, Photo } from "../../ui";
import { Share } from "../../share";

function lookup(slug:string) {return db().prepare("SELECT * FROM memorials WHERE slug=?").get(slug) as Memorial|undefined;}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata> {
  const {slug}=await params;
  const pet=lookup(slug);
  if (!pet || pet.state!=="published" || pet.visibility!=="public") return {title:"Memorial",robots:{index:false,follow:false}};
  const photo=JSON.parse(pet.photos)[0];
  return {title:pet.name,description:pet.dedication,alternates:{canonical:"/memorial/"+slug},openGraph:{title:pet.title,description:pet.dedication,images:photo?[photo]:[]}};
}

export default async function Page({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{aviso?:string;publicado?:string}>}) {
  const {slug}=await params;
  const {aviso,publicado}=await searchParams;
  const pet=lookup(slug);
  const user=await account();
  if (!pet||!canRead(pet,user)) notFound();
  const photos=JSON.parse(pet.photos) as string[];
  const owner=ownsMemorial(pet,user?.id);
  const messages=db().prepare("SELECT id,memorial,name,body,author_id AS authorId,created FROM messages WHERE memorial=? AND state='approved' ORDER BY created DESC, rowid DESC LIMIT 100").all(pet.id) as Message[];
  const format=(date:string)=>date?new Intl.DateTimeFormat("es-PY",{dateStyle:"long",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z")):"";
  return <article className="shell section"><Link href="/memoriales" className="text-link">← Volver a memoriales</Link><div className="memorial-intro"><p className="tag">{"En memoria de"}</p><h1>{pet.name||"Memorial en preparación"}</h1><p>{(pet.id.startsWith("tributo-")?[pet.born.slice(0,4),pet.died.slice(0,4)]:[format(pet.born),format(pet.died)]).filter(Boolean).join(" — ")}</p>{pet.owner===null&&<small>Homenaje ficticio</small>}</div>
    {photos[0]&&<div className="memorial-cover"><Photo src={photos[0]} alt={pet.name} eager/></div>}
    <div className="memorial-copy narrow" style={{marginInline:"auto"}}><Notice message={publicado==="1"&&user?.id===pet.owner?"Tu memorial se guardó y está publicado con la visibilidad que elegiste.":aviso}/>{pet.state!=="published"&&<Notice message={"Estado del memorial: "+({draft:"borrador",archived:"archivado",hidden:"oculto"}[pet.state]||pet.state)}/>}
      {pet.dedication&&<blockquote>{pet.dedication}</blockquote>}
      {pet.state==="published"&&pet.visibility!=="private"&&<Share path={"/memorial/"+slug} name={pet.name}/>}
      {pet.story&&<section><h2>{pet.title}</h2><p>{pet.story}</p></section>}
      {photos.length>1&&<section><h2>Álbum de recuerdos</h2><div className="grid two">{photos.slice(1).map(photo=><Photo className="gallery-photo" src={photo} key={photo} alt={"Recuerdo de "+pet.name}/>)}</div></section>}
      {pet.favorite&&<section><h2>Un recuerdo favorito</h2><p>{pet.favorite}</p></section>}
      {(messages.length>0||Boolean(pet.messages))&&<section className="stack"><h2>Mensajes y recuerdos</h2>{messages.map(message=><article className="panel stack" key={message.id}><strong>{message.name}{isOwnerMessage(pet,message)&&<OwnerBadge/>}</strong><p>{message.body}</p>{owner&&isOwnerMessage(pet,message)?<OwnerMessageControls message={message} action={manageOwnMessage}/>:pet.state==="published"&&<details><summary>Denunciar mensaje</summary><form className="stack" action={reportMessage}><input type="hidden" name="id" value={message.id}/><label>Motivo<input name="reason" required minLength={5} maxLength={300}/></label><button className="button outline">Enviar denuncia</button></form></details>}</article>)}
      {pet.state==="published"&&Boolean(pet.messages)&&<form className="panel stack" action={guestMessage}><h3>Dejá un recuerdo</h3><p>{owner?"Tu mensaje se publica directamente.":"El mensaje aparecerá después de su aprobación."}</p><input type="hidden" name="id" value={pet.id}/>{!owner&&<label>Tu nombre<input name="name" required minLength={2} maxLength={80}/></label>}<label>Mensaje<textarea name="body" required minLength={3} maxLength={1500} rows={4}/></label>{!owner&&<label>Correo (opcional)<input type="email" name="email" maxLength={254}/></label>}<label className="offscreen" aria-hidden="true">Sitio<input tabIndex={-1} name="website" autoComplete="off"/></label><button className="button">Enviar mensaje</button></form>}</section>}
    </div></article>;
}
