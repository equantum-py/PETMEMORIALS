import { notFound } from "next/navigation";
import Link from "next/link";
import { adminAction } from "../../lib/actions";
import { db, type Memorial, type Message, type Plan } from "../../lib/db";
import { requireAccount } from "../../lib/session";
import { Heading } from "../ui";
export const metadata={title:"Administración",robots:{index:false,follow:false}};

function PlanForm({plan}:{plan?:Plan}) {
  return <form className="panel stack" action={adminAction}><h3>{plan?.name||"Nuevo plan"}</h3>{plan?<input type="hidden" name="id" value={plan.id}/>:<label>Identificador<input name="id" required pattern="[a-z0-9\-]+" maxLength={40}/></label>}
    <label>Nombre<input name="name" defaultValue={plan?.name} minLength={2} maxLength={60} required/></label>
    <div className="grid two"><label>Fotografías<input type="number" name="photos" min={1} max={40} defaultValue={plan?.photos??1} required/></label><label>Videos futuros<input type="number" name="videos" min={0} max={20} defaultValue={plan?.videos??0} required/></label><label>Capacidad por memorial (MB)<input type="number" name="capacity" min={2} max={200} defaultValue={plan?.capacity??40} required/></label><label>Precio provisional<input type="number" name="price" min={0} defaultValue={plan?.price??""}/></label><label>Moneda<input name="currency" defaultValue={plan?.currency??"PYG"} pattern="[A-Z]{3}" required/></label><label>Periodicidad<input name="period" defaultValue={plan?.period??"pendiente"} maxLength={40} required/></label></div>
    <label>Beneficios separados por |<textarea name="benefits" defaultValue={plan?.benefits} minLength={3} maxLength={600} required/></label><label className="check"><input type="checkbox" name="active" defaultChecked={plan?.active!==0}/> Visible en planes</label><button className="button" name="task" value="plan">Guardar plan</button></form>;
}

export default async function Page({searchParams}:{searchParams:Promise<{q?:string;estado?:string}>}) {
  const admin=await requireAccount();
  if (admin.role!=="admin") notFound();
  const params=await searchParams;
  const q=typeof params.q==="string"?params.q.trim().slice(0,80).toLowerCase():"";
  const state=params.estado==="1"?"1":params.estado==="0"?"0":"";
  const d=db();
  const users=d.prepare("SELECT id,email,name,role,suspended,verified FROM accounts WHERE (instr(lower(name),?)>0 OR instr(lower(email),?)>0) AND (?='' OR suspended=CAST(? AS INTEGER)) ORDER BY email LIMIT 100").all(q,q,state,state) as {id:string;name:string;email:string;role:string;suspended:number;verified:number}[];
  const pets=d.prepare("SELECT * FROM memorials ORDER BY created DESC LIMIT 100").all() as Memorial[];
  const messages=d.prepare("SELECT g.*,m.name AS pet,(SELECT count(*) FROM reports r WHERE r.message=g.id) AS reports FROM messages g JOIN memorials m ON m.id=g.memorial WHERE g.state='pending' OR EXISTS (SELECT 1 FROM reports r WHERE r.message=g.id) ORDER BY g.created DESC LIMIT 100").all() as Message[];
  const plans=d.prepare("SELECT * FROM plans ORDER BY photos").all() as Plan[];
  const tx=d.prepare("SELECT t.id,p.name,t.created FROM transactions t JOIN plans p ON p.id=t.plan ORDER BY t.created DESC LIMIT 100").all() as {id:string;name:string;created:string}[];
  const audit=d.prepare("SELECT id,created,action,subject FROM audit ORDER BY created DESC LIMIT 30").all() as {id:string;created:string;action:string;subject:string}[];
  const metrics=d.prepare("SELECT (SELECT count(*) FROM accounts) AS accounts,(SELECT count(*) FROM memorials) AS pets,(SELECT count(*) FROM memorials WHERE state='published' AND published>=date('now','-7 days')) AS recent,(SELECT count(*) FROM messages WHERE state='pending') AS pending,(SELECT count(*) FROM audit) AS actions").get() as {accounts:number;pets:number;recent:number;pending:number;actions:number};
  return <section className="shell section stack-lg"><Heading title="Administración" description="Gestión del entorno de demostración."/><Link className="text-link" href="/dashboard">Volver a Mi panel</Link>
    <div className="grid three">{[[metrics.accounts,"Usuarios"],[metrics.pets,"Memoriales"],[metrics.recent,"Publicaciones en los últimos siete días"],[metrics.pending,"Mensajes pendientes"],[plans.length,"Planes"],[metrics.actions,"Acciones registradas"]].map(([metric,label])=><div className="panel" key={label}><h3>{metric}</h3><p>{label}</p></div>)}</div>
    <section className="panel stack"><h2>Usuarios</h2><form className="filters"><label>Buscar usuario<input type="search" name="q" defaultValue={q}/></label><label>Estado<select name="estado" defaultValue={state}><option value="">Todos</option><option value="0">Activos</option><option value="1">Suspendidos</option></select></label><button className="button">Buscar</button></form>{users.length===0&&<p>No hay usuarios que coincidan.</p>}{users.map(user=><div className="list-row stack" key={user.id}><div><strong>{user.name}</strong><p>{user.email} · {user.suspended?"Suspendido":user.verified?"Activo":"Sin verificar"}</p></div>{user.id!==admin.id&&<form action={adminAction}><input type="hidden" name="id" value={user.id}/><button className="button outline" name="task" value={user.suspended?"reactivate":"suspend"}>{user.suspended?"Reactivar":"Suspender"}</button></form>}</div>)}</section>
    <section className="panel stack"><h2>Memoriales</h2>{pets.map(pet=><div className="list-row stack" key={pet.id}><Link className="text-link" href={"/memorial/"+pet.slug}>{pet.name||"Memorial sin nombre"}</Link><p>{({published:"Publicado",draft:"Borrador",hidden:"Oculto",archived:"Archivado"})[pet.state]}</p>{["published","hidden"].includes(pet.state)&&<form action={adminAction}><input type="hidden" name="id" value={pet.id}/><button className="button outline" name="task" value={pet.state==="hidden"?"restore":"hide"}>{pet.state==="hidden"?"Restaurar":"Ocultar"}</button></form>}</div>)}</section>
    <section className="panel stack"><h2>Moderación</h2>{messages.length===0&&<p>Todavía no hay mensajes pendientes ni denuncias.</p>}{messages.map(message=><article className="list-row stack" key={message.id}><strong>{message.pet} · {message.name} · {message.reports} denuncias</strong><p>{message.body}</p>{(d.prepare("SELECT id,reason FROM reports WHERE message=? ORDER BY created DESC LIMIT 20").all(message.id) as {id:string;reason:string}[]).map(report=><p key={report.id}>Motivo: {report.reason}</p>)}<form action={adminAction} className="actions"><input type="hidden" name="id" value={message.id}/>{message.state!=="approved"&&<button className="button" name="task" value="approve">Aprobar</button>}{message.state!=="rejected"&&<button className="button outline" name="task" value="reject">Rechazar</button>}</form></article>)}</section>
    <section className="stack"><h2>Planes</h2><div className="grid two">{plans.map(plan=><PlanForm key={plan.id} plan={plan}/>)}<PlanForm/></div></section>
    <div className="grid two"><section className="panel stack"><h2>Pagos simulados</h2>{tx.length===0&&<p>Todavía no hay operaciones simuladas.</p>}{tx.map(item=><p key={item.id}>{item.created} · {item.name} · Sin cobro</p>)}</section><section className="panel stack"><h2>Historial</h2>{audit.length===0&&<p>Todavía no hay acciones registradas.</p>}{audit.map(item=><p key={item.id}>{item.created} · {item.action} · {item.subject}</p>)}</section></div>
  </section>;
}
