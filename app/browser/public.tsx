"use client";
import { isOwnerMessage, ownsMemorial, validMessageBody } from "../../lib/messages";
import { OwnerBadge, OwnerMessageControls } from "../owner-message";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useState} from "react";
import { Mural } from "../mural";
import { matchesTribute, publicTributes } from "../../lib/mural";
import { HomeView } from "../home";
import { Card, Heading, Notice, PlanCards } from "../ui";
import { species } from "../../lib/content";
import { current,requireDemo,readable,type DemoState } from "../../lib/browser/store";
import { BrowserPhoto,useDemo } from "./provider";

export function DemoPlans({selected}:{selected?:string}){
  const {state,update}=useDemo();
  const user=current(state);
  const router=useRouter();
  function choose(id:string) {
    if(!user) {router.push("/registro?plan="+encodeURIComponent(id));return;}
    if(update(draft=>{
      const person=requireDemo(draft);
      const plan=draft.plans.find(p=>p.id===id&&p.active);
      if(!plan) throw new Error("El plan ya no está disponible.");
      if(draft.pets.some(p=>p.owner===person.id&&JSON.parse(p.photos).length>plan.photos)) throw new Error("Quitá fotos de tus memoriales antes de reducir el límite.");
      if(person.plan!==id&&id!=="free") draft.orders.push({id:crypto.randomUUID(),owner:person.id,plan:id});
      person.plan=id;
    })) router.push("/dashboard?plan=1");
  }
  return <PlanCards plans={state.plans.filter(p=>p.active)} selected={selected} choose={plan=><button type="button" className={plan.id==="free"?"button":"button outline"} onClick={()=>choose(plan.id)}>{plan.id==="free"?"Continuar gratis":"Elegir "+plan.name}</button>}/>;
}

function loadBrowserTributes(state:DemoState) {
  const names=new Map(state.people.map(person=>[person.id,person.name]));
  return publicTributes(state.pets).map(pet=>({...pet,author:pet.owner?names.get(pet.owner):undefined}));
}

export function DemoHome() {
  const {state}=useDemo();
  return <HomeView mural={<Mural browser pets={loadBrowserTributes(state)}/>} plans={<DemoPlans/>}/>;
}

export function DemoGallery({query,filter}:{query:string;filter:string}) {
  const {state}=useDemo();
  const [page,setPage]=useState(1);
  const hits=loadBrowserTributes(state).filter(pet=>matchesTribute(pet,query,filter));
  const pages=Math.max(1,Math.ceil(hits.length/9));
  const position=Math.min(page,pages);
  return <section className="shell section"><Heading title="Explorar memoriales" description="Cada historia guarda una forma distinta de querer."/>
    <form className="filters" method="get"><label>Nombre<input name="q" type="search" placeholder="Buscá una mascota" maxLength={80} defaultValue={query}/></label><label>Especie<select name="especie" defaultValue={filter}><option value="">Todas</option><option value="perro">Perros</option><option value="gato">Gatos</option><option value="otra">Otras mascotas</option></select></label><button className="button">Buscar</button></form>
    {hits.length?<div className="grid three">{hits.slice((position-1)*9,position*9).map(pet=><Card key={pet.id} pet={pet} image={<BrowserPhoto source={JSON.parse(pet.photos)[0]} alt={pet.name}/>}/>)}</div>:<div className="panel"><h2>No encontramos memoriales</h2><p>Probá con otro nombre o elegí otra especie.</p><Link href="/memoriales">Limpiar filtros</Link></div>}
    {pages>1&&<nav className="actions pagination" aria-label="Paginación">{position>1&&<button className="button outline" onClick={()=>setPage(position-1)}>Anterior</button>}<span>{position} de {pages}</span>{position<pages&&<button className="button outline" onClick={()=>setPage(position+1)}>Siguiente</button>}</nav>}
  </section>;
}
export function DemoMemorial({slug,published}:{slug:string;published:boolean}) {
  const {state,update,ready}=useDemo();
  const [feedback,setFeedback]=useState<{memorial:string;text:string}>();
  const user=current(state);
  const pet=state.pets.find(p=>p.slug===slug&&readable(p,user));
  if (!pet) return <section className="shell section narrow"><Heading title={ready?"Memorial no disponible":"Cargando memorial"}/>{ready&&<p>Los memoriales nuevos se guardan en el navegador donde se crearon. </p>}<Link className="button outline" href="/memoriales">Explorar memoriales</Link></section>;
  const owner=ownsMemorial(pet,user?.id);
  const photos=JSON.parse(pet.photos) as string[];
  const messages=state.messages.filter(m=>m.memorial===pet.id&&m.state==="approved");
  function manageOwn(form:FormData) {
    const id=form.get("id"), task=form.get("task");
    const body=String(form.get("body")??"").trim();
    if(update(draft=>{
      const target=draft.pets.find(item=>item.id===pet.id && item.id===form.get("memorial"));
      const message=draft.messages.find(item=>item.id===id && item.memorial===pet.id);
      if(!target||!message||!ownsMemorial(target,current(draft)?.id)||!isOwnerMessage(target,message)) {
        throw new Error("Solo podés modificar tus propios mensajes.");
      }
      if(task==="delete") draft.messages=draft.messages.filter(item=>item!==message);
      else if(task==="edit"&&validMessageBody(body)) message.body=body;
      else throw new Error("Revisá el contenido de tu mensaje.");
    })) setFeedback({memorial:pet.id,text:task==="delete"?"Mensaje eliminado.":"Mensaje actualizado."});
  }
  const format=(date:string)=>date?new Intl.DateTimeFormat("es-PY",{dateStyle:"long",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z")):"";
  return <article className="shell section"><Link className="text-link" href="/memoriales">← Volver a memoriales</Link>
    <div className="memorial-intro"><p className="tag">{"En memoria de"} · {species[pet.species]}</p><h1>{pet.name||"Memorial en preparación"}</h1><p>{(pet.id.startsWith("tributo-")?[pet.born.slice(0,4),pet.died.slice(0,4)]:[format(pet.born),format(pet.died)]).filter(Boolean).join(" — ")}</p>{pet.owner===null&&<small>Homenaje ficticio</small>}</div>
    {photos[0]&&<div className="memorial-cover"><BrowserPhoto source={photos[0]} alt={pet.name} eager/></div>}
    <div className="memorial-copy narrow" style={{marginInline:"auto"}}>
      {published&&user?.id===pet.owner&&<div className="stack">
        <Notice message={pet.visibility==="public"?"Tu memorial ya aparece en el Mural de recuerdos de este navegador.":pet.visibility==="unlisted"?"Tu memorial no listado se guardó. Podés abrirlo desde su enlace en este navegador.":"Tu memorial privado se guardó y solo se muestra a tu cuenta y administración."}/>
        {pet.visibility==="public"&&<Link href="/#mural" className="text-link">Ver en el mural</Link>}
      </div>}
      {pet.dedication&&<blockquote>{pet.dedication}</blockquote>}
      {pet.story&&<section><h2>{pet.title}</h2><p>{pet.story}</p></section>}
      {photos.length>1&&<section><h2>Álbum de recuerdos</h2><div className="grid two">{photos.slice(1).map(photo=><BrowserPhoto key={photo} className="gallery-photo" source={photo} alt={"Recuerdo de "+pet.name}/>)}</div></section>}
      {pet.favorite&&<section><h2>Un recuerdo favorito</h2><p>{pet.favorite}</p></section>}
      {feedback?.memorial===pet.id&&<Notice message={feedback.text}/>}
      {(!!messages.length||Boolean(pet.messages))&&<section className="stack"><h2>Mensajes y recuerdos</h2>{messages.map(m=><article className="panel stack" key={m.id}><strong>{m.name}{isOwnerMessage(pet,m)&&<OwnerBadge/>}</strong><p>{m.body}</p>{owner&&isOwnerMessage(pet,m)&&<OwnerMessageControls key={m.body} message={m} action={manageOwn}/>}</article>)}
        {pet.state==="published"&&Boolean(pet.messages)&&!ready&&<p role="status">Verificando tu sesión…</p>}
        {pet.state==="published"&&Boolean(pet.messages)&&ready&&<form className="panel stack" onSubmit={event=>{
          event.preventDefault();
          const form=event.currentTarget;
          const data=new FormData(form);
          let ownerMessage=false;
          if(update(draft=>{
            const account=current(draft);
            const target=draft.pets.find(p=>p.id===pet.id);
            if(!target||target.state!=="published"||!target.messages||!readable(target,account)) throw new Error("El memorial ya no recibe mensajes.");
            const author=ownsMemorial(target,account?.id)?account:undefined;
            ownerMessage=Boolean(author);
            if(owner!==ownerMessage) throw new Error("Tu sesión cambió. Volvé a intentar con la cuenta que está activa.");
            const name=author?.name??String(data.get("name")??"").trim(),body=String(data.get("body")??"").trim();
            if(name.length<2||name.length>80||!validMessageBody(body)) throw new Error("Revisá el nombre y el mensaje.");
            draft.messages.unshift({id:crypto.randomUUID(),memorial:target.id,name,body,email:"",authorId:author?.id,state:author?"approved":"pending",created:new Date().toISOString()});
          })){setFeedback({memorial:pet.id,text:ownerMessage?"Tu recuerdo fue publicado":"Tu mensaje quedó pendiente de aprobación."});form.reset();}
        }}><h3>Dejá un recuerdo</h3><p>{owner?<><strong>{user.name}</strong><OwnerBadge/>. Tu recuerdo se publica directamente.</>:"El mensaje aparecerá después de su aprobación."}</p>{!owner&&<label>Tu nombre<input name="name" required minLength={2} maxLength={80}/></label>}<label>Mensaje<textarea name="body" required minLength={3} maxLength={1500} rows={4}/></label><button className="button">Enviar mensaje</button></form>}
      </section>}
    </div>
  </article>;
}
