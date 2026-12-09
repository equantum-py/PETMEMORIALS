import Link from "next/link";
import { account } from "../../lib/session";
import { db, type Memorial, type Plan } from "../../lib/db";
import { createDraft } from "../../lib/actions";
import { Heading } from "../ui";
import Wizard from "./wizard";
import { notFound } from "next/navigation";

export const metadata={title:"Crear memorial",robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{id?:string}>}) {
  const {id}=await searchParams;
  const user=await account();
  if (!user) return <section className="shell section narrow"><Heading title="Creá su memorial" description="Ingresá a tu cuenta para preparar su homenaje y retomarlo cuando quieras."/><div className="actions"><Link className="button" href="/registro">Crear cuenta</Link><Link className="button outline" href="/iniciar-sesion">Iniciar sesión</Link></div></section>;
  if (!id) {
    const drafts=db().prepare("SELECT id,name FROM memorials WHERE owner=? AND state='draft' ORDER BY created DESC LIMIT 6").all(user.id) as {id:string;name:string}[];
    return <section className="shell section narrow"><Heading title="Creá su memorial" description="Podés guardar un borrador y publicar su historia cuando esté lista."/><form action={createDraft}><button className="button">Nuevo memorial</button></form>{drafts.length>0&&<div className="panel stack" style={{marginTop:18}}><h2>Retomar un borrador</h2>{drafts.map(d=><Link key={d.id} className="text-link" href={"/crear-memorial?id="+d.id}>{d.name||"Memorial sin nombre"}</Link>)}</div>}</section>;
  }
  const pet=db().prepare("SELECT * FROM memorials WHERE owner=? AND id=? AND state<>'hidden'").get(user.id,id) as Memorial|undefined;
  if (!pet) notFound();
  const plan=db().prepare("SELECT * FROM plans WHERE id=?").get(user.plan) as Plan;
  return <section className="shell section narrow"><Heading title={pet.state==="draft"?"Creá su memorial":"Editá su memorial"}/><Wizard pet={{...pet}} limit={plan.photos}/></section>;
}
