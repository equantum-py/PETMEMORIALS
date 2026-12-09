"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useState} from "react";
import type {Message} from "../../lib/models";
import {current,ownPet,removePhoto,requireDemo} from "../../lib/browser/store";
import {Heading,Notice} from "../ui";
import {Access} from "./account";
import {useDemo} from "./provider";

const statuses:Record<string,string>={draft:"Borrador",published:"Publicado",hidden:"Oculto",archived:"Archivado"};
const visibility:Record<string,string>={public:"Público",private:"Privado",unlisted:"No listado"};

function Moderation({messages,admin=false}:{messages:Message[];admin?:boolean}) {
  const {update}=useDemo();
  return <section id="mensajes" className="panel stack"><h2>Mensajes</h2>{!messages.length&&<p>Todavía no hay mensajes para revisar.</p>}{messages.map(m=><article className="list-row stack" key={m.id}>
    <strong>{m.name} · {m.pet} · {({pending:"Pendiente",approved:"Publicado",rejected:"Rechazado"})[m.state]}</strong><p>{m.body}</p>
    <div className="actions">{(["approved","rejected"] as const).filter(s=>s!==m.state).map(status=><button type="button" key={status} className={"button "+(status==="approved"?"":"outline")} onClick={()=>update(d=>{
      const user=requireDemo(d);
      if(admin){if(user.role!=="admin")throw new Error("Ingresá como administrador de prueba.");}
      else ownPet(d,m.memorial);
      const target=d.messages.find(item=>item.id===m.id&&item.memorial===m.memorial);
      if(target)target.state=status;
    })}>{status==="approved"?"Aprobar":"Rechazar"}</button>)}</div>
  </article>)}</section>;
}

export function DemoDashboard({changed}:{changed:boolean}) {
  const {state,update}=useDemo();
  const router=useRouter();
  const user=current(state);
  if(!user)return <Access/>;
  const pets=state.pets.filter(p=>p.owner===user.id);
  const plan=state.plans.find(p=>p.id===user.plan);
  const messages=state.messages.filter(m=>pets.some(p=>p.id===m.memorial)).map(m=>({...m,pet:pets.find(p=>p.id===m.memorial)?.name}));
  return <section className="shell section stack-lg"><Heading title="Mi panel" description={"Hola, "+user.name+"."}/>{changed&&<Notice message="Plan actualizado en la demo. No se realizó ningún cobro."/>}
    <nav className="actions" aria-label="Mi panel"><Link className="button" href="/crear-memorial">Crear memorial</Link><a className="button outline" href="#mensajes">Mensajes</a>{user.role==="admin"&&<Link className="button outline" href="/admin">Administración</Link>}<button className="button outline" onClick={()=>{if(update(d=>{d.session=null;}))router.push("/");}}>Cerrar sesión</button></nav>
    <div className="grid three">{[[pets.length,"Memoriales"],[pets.filter(p=>p.state==="published").length,"Publicados"],[pets.filter(p=>p.state==="draft").length,"Borradores"],[messages.filter(m=>m.state==="pending").length,"Mensajes pendientes"],[plan?.name,"Plan actual"]].map(([m,label])=><article key={label} className="panel"><h3>{m}</h3><p>{label}</p></article>)}</div>
    <section className="panel stack"><h2>Mis memoriales</h2>{!pets.length&&<p>Cuando crees un memorial, aparecerá aquí.</p>}{pets.map(p=><article className="list-row stack" key={p.id}><h3>{p.name||"Memorial sin nombre"}</h3><p>{statuses[p.state]} · {visibility[p.visibility]}</p>
      <div className="actions"><Link className="button outline" href={"/memorial/"+p.slug}>Ver</Link>{p.state!=="hidden"&&<Link className="button outline" href={"/crear-memorial?id="+p.id}>Editar</Link>}{p.state==="published"&&<button className="button outline" onClick={()=>update(d=>{const pet=ownPet(d,p.id);if(pet.state==="published")pet.state="archived";})}>Archivar</button>}</div>
      <details><summary>Eliminar memorial</summary><form className="stack" onSubmit={event=>{
        event.preventDefault();
        if(new FormData(event.currentTarget).get("confirm")!=="ELIMINAR")return;
        let photos:string[]=[];
        if(update(d=>{const pet=ownPet(d,p.id);photos=JSON.parse(pet.photos);d.pets=d.pets.filter(item=>item.id!==pet.id);d.messages=d.messages.filter(m=>m.memorial!==pet.id);}))for(const photo of photos)if(photo.startsWith("photo:"))void removePhoto(photo).catch(()=>{});
      }}><label>Escribí ELIMINAR para confirmar<input name="confirm" required pattern="ELIMINAR"/></label><button className="button outline">Eliminar definitivamente</button></form></details>
    </article>)}</section>
    <Moderation messages={messages}/>
    <div className="grid two"><section className="panel stack"><h2>Mi plan</h2><p>{plan?.name} · {plan?.photos} fotografías por memorial</p><Link className="button outline" href="/planes">Cambiar plan</Link><h3>Operaciones simuladas</h3>{state.orders.filter(o=>o.owner===user.id).map(o=><p key={o.id}>{state.plans.find(p=>p.id===o.plan)?.name} · Sin cobro</p>)}</section>
    <section className="panel stack"><h2>Mi cuenta</h2><p>{user.email}</p><form className="stack" onSubmit={event=>{event.preventDefault();const name=String(new FormData(event.currentTarget).get("name")).trim();update(d=>{if(name.length<2||name.length>80)throw new Error("Revisá el nombre.");requireDemo(d).name=name;});}}><label>Nombre<input name="name" defaultValue={user.name} minLength={2} maxLength={80} required/></label><button className="button">Guardar cuenta</button></form></section></div>
  </section>;
}

export function DemoAdmin() {
  const {state,update}=useDemo();
  const [query,setQuery]=useState("");
  const user=current(state);
  if(user?.role!=="admin")return <Access admin/>;
  const edit=(change:Parameters<typeof update>[0])=>update(d=>{if(requireDemo(d).role!=="admin")throw new Error("Ingresá como administrador de prueba.");change(d);});
  return <section className="shell section stack-lg"><Heading title="Administración" description="Gestión de las cuentas y los memoriales de este navegador."/><Link className="text-link" href="/dashboard">Volver a Mi panel</Link>
    <div className="grid three">{[[state.people.length,"Usuarios"],[state.pets.length,"Memoriales"],[state.messages.filter(m=>m.state==="pending").length,"Mensajes pendientes"]].map(([n,label])=><article key={label} className="panel"><h3>{n}</h3><p>{label}</p></article>)}</div>
    <section className="panel stack"><h2>Usuarios</h2><label>Buscar usuario<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>{state.people.filter(p=>(p.name+" "+p.email).toLowerCase().includes(query.trim().toLowerCase())).map(p=><article className="list-row stack" key={p.id}><strong>{p.name}</strong><p>{p.email} · {p.suspended?"Suspendido":"Activo"}</p>{p.role!=="admin"&&<button type="button" className="button outline" onClick={()=>edit(d=>{const person=d.people.find(item=>item.id===p.id);if(person)person.suspended=!person.suspended;})}>{p.suspended?"Reactivar":"Suspender"}</button>}</article>)}</section>
    <section className="panel stack"><h2>Memoriales</h2>{state.pets.map(p=><article className="list-row stack" key={p.id}><Link className="text-link" href={"/memorial/"+p.slug}>{p.name||"Memorial sin nombre"}</Link><p>{statuses[p.state]}</p>{["published","hidden"].includes(p.state)&&<button className="button outline" onClick={()=>edit(d=>{const pet=d.pets.find(item=>item.id===p.id);if(pet&&["published","hidden"].includes(pet.state))pet.state=pet.state==="hidden"?"published":"hidden";})}>{p.state==="hidden"?"Restaurar":"Ocultar"}</button>}</article>)}</section>
    <Moderation admin messages={state.messages.map(m=>({...m,pet:state.pets.find(p=>p.id===m.memorial)?.name}))}/>
    <section className="panel stack"><h2>Planes</h2>{state.plans.map(plan=><form key={plan.id} className="list-row stack" onSubmit={event=>{
      event.preventDefault();
      const photos=Number(new FormData(event.currentTarget).get("photos"));
      edit(d=>{
        const p=d.plans.find(item=>item.id===plan.id);
        if(!p||!Number.isInteger(photos)||photos<1||photos>40)throw new Error("Ingresá un límite de 1 a 40 fotos.");
        if(d.pets.some(m=>d.people.find(person=>person.id===m.owner)?.plan===p.id&&JSON.parse(m.photos).length>photos))throw new Error("Hay memoriales que ya superan ese límite.");
        p.photos=photos;
      });
    }}><h3>{plan.name}</h3><label>Fotografías por memorial<input name="photos" type="number" min={1} max={40} defaultValue={plan.photos} required/></label><button className="button outline">Guardar plan</button></form>)}</section>
    <section className="panel stack"><h2>Pagos simulados</h2>{state.orders.length===0&&<p>Todavía no hubo operaciones de prueba.</p>}{state.orders.map(o=><p key={o.id}>{state.plans.find(p=>p.id===o.plan)?.name} · Sin cobro</p>)}</section>
  </section>;
}
