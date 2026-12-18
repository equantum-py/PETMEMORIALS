"use client";
import { isOwnerMessage, ownsMemorial, validMessageBody } from "../../lib/messages";
import { OwnerBadge, OwnerMessageControls } from "../owner-message";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useEffect,useState} from "react";
import { PawPrint, Flame, Flower2, Mail } from "lucide-react";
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
  return <section className="shell section"><Heading title="Explorar memoriales" description="Cada historia guarda una forma distinta de querer." photo="/photos/milo.webp"/>
    <form className="filters" method="get"><label>Nombre<input name="q" type="search" placeholder="Buscá una mascota" maxLength={80} defaultValue={query}/></label><label>Especie<select name="especie" defaultValue={filter}><option value="">Todas</option><option value="perro">Perros</option><option value="gato">Gatos</option><option value="otra">Otras mascotas</option></select></label><button className="button">Buscar</button></form>
    {hits.length?<div className="grid three">{hits.slice((position-1)*9,position*9).map(pet=><Card key={pet.id} pet={pet} image={<BrowserPhoto source={JSON.parse(pet.photos)[0]} alt={pet.name}/>}/>)}</div>:<div className="panel"><h2>No encontramos memoriales</h2><p>Probá con otro nombre o elegí otra especie.</p><Link href="/memoriales">Limpiar filtros</Link></div>}
    {pages>1&&<nav className="actions pagination" aria-label="Paginación">{position>1&&<button className="button outline" onClick={()=>setPage(position-1)}>Anterior</button>}<span>{position} de {pages}</span>{position<pages&&<button className="button outline" onClick={()=>setPage(position+1)}>Siguiente</button>}</nav>}
  </section>;
}
function Remembrance({id,name,account,canShare,onShare}:{id:string;name:string;account?:string;canShare:boolean;onShare:(body:string)=>boolean}) {
  const [marks,setMarks]=useState<string[]>([]);
  const [letter,setLetter]=useState("");
  const [saved,setSaved]=useState<string[]>([]);
  const [mode,setMode]=useState("private");
  const [notice,setNotice]=useState("");
  const keys=["petmemorials.tributes.v1","petmemorials.candles.v1","petmemorials.flowers.v1"];
  const letterKey="petmemorials.letters.v1:"+JSON.stringify([account,id]);
  function read(key:string):string[]{const value:unknown=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(value)?value.filter((v):v is string=>typeof v==="string"):[];}
  useEffect(()=>{
    const sync=()=>{try{setMarks(keys.filter(key=>read(key).includes(id)));setSaved(account?read(letterKey):[]);}catch{setNotice("No pudimos leer tus recuerdos guardados.");}};
    sync();window.addEventListener("storage",sync);return()=>window.removeEventListener("storage",sync);
  },[id,account,letterKey]);
  function toggle(key:string){try{const old=read(key);const active=old.includes(id);localStorage.setItem(key,JSON.stringify(active?old.filter(v=>v!==id):[...old,id]));setMarks(keys.filter(k=>read(k).includes(id)));setNotice(active?"Retiraste tu gesto.":"Tu gesto de cariño quedó guardado.");}catch{setNotice("No pudimos guardar tu gesto.");}}
  const actions=[{key:keys[0],Icon:PawPrint,label:"Dejá una huella",done:"Huella dejada"},{key:keys[1],Icon:Flame,label:"Encendé una vela",done:"Vela encendida"},{key:keys[2],Icon:Flower2,label:"Dejá una flor",done:"Flor depositada"}];
  return <section className="remembrance stack"><h2>Jardín de homenajes</h2><p>Un pequeño gesto para recordar a {name}.</p><div className="tribute-garden" aria-label="Tus homenajes guardados">{marks.length===0?<p>Este jardín espera tu primer gesto de cariño.</p>:<>{marks.includes(keys[0])&&<div className="garden-token"><PawPrint size={42}/><span>Una huella de amor</span></div>}{marks.includes(keys[1])&&<div className="garden-token"><span className="garden-candle" aria-hidden="true"><i/><b/></span><span>Una luz en su memoria</span></div>}{marks.includes(keys[2])&&<div className="garden-token"><Flower2 size={48}/><span>Una flor para recordar</span></div>}</>}</div><div className="remembrance-actions">{actions.map(({key,Icon,label,done})=><button key={key} type="button" aria-pressed={marks.includes(key)} onClick={()=>toggle(key)}><Icon size={26} aria-hidden="true"/><span>{marks.includes(key)?done:label}</span></button>)}</div>
    <details className="remembrance-letter"><summary><Mail size={20} aria-hidden="true"/><span>Cartas al cielo</span><span className="letter-chevron" aria-hidden="true">⌄</span></summary><p>Escribí aquello que todavía querés decirle.</p>
    {!account?<p>Iniciá sesión para guardar tus cartas. <Link href="/iniciar-sesion">Iniciar sesión</Link></p>:<form className="stack" onSubmit={event=>{event.preventDefault();const body=letter.trim();if(body.length<3||body.length>1500)return;try{if(mode==="shared"){if(!canShare||!onShare(body))return;setNotice("Tu carta fue enviada al memorial.");}else{const next=[body,...read(letterKey)];localStorage.setItem(letterKey,JSON.stringify(next));setSaved(next);setNotice("Tu carta personal quedó guardada en este navegador.");}setLetter("");}catch{setNotice("No pudimos guardar tu carta.");}}}>
    <label>Querido/a {name}<textarea value={letter} onChange={e=>setLetter(e.target.value)} required minLength={3} maxLength={1500} rows={5}/></label><label>Visibilidad<select value={mode} onChange={e=>setMode(e.target.value)}><option value="private">Personal · solo en este navegador</option>{canShare&&<option value="shared">Compartir en el memorial</option>}</select></label><button className="button">Guardar carta</button></form>}
    {account&&saved.map((body,i)=><div className="panel stack" key={i}><p>{body}</p><button type="button" className="button outline" onClick={()=>{try{const next=read(letterKey).filter((_,j)=>j!==i);localStorage.setItem(letterKey,JSON.stringify(next));setSaved(next);}catch{setNotice("No pudimos eliminar la carta.");}}}>Eliminar carta</button></div>)}
    </details><p role="status">{notice}</p></section>;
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
    {photos[0]&&<div className="memorial-cover v5-cover"><BrowserPhoto source={photos[0]} alt={pet.name} eager/></div>}
    <div className="memorial-copy narrow" style={{marginInline:"auto"}}>
      {published&&user?.id===pet.owner&&<div className="stack">
        <Notice message={pet.visibility==="public"?"Tu memorial ya aparece en el Mural de recuerdos de este navegador.":pet.visibility==="unlisted"?"Tu memorial no listado se guardó. Podés abrirlo desde su enlace en este navegador.":"Tu memorial privado se guardó y solo se muestra a tu cuenta y administración."}/>
        {pet.visibility==="public"&&<Link href="/#mural" className="text-link">Ver en el mural</Link>}
      </div>}
      {pet.visibility!=="private"&&pet.state==="published"&&<div className="memorial-share"><button type="button" className="button outline" onClick={async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);setFeedback({memorial:pet.id,text:"Enlace copiado. Los memoriales locales solo están disponibles en el navegador donde se crearon."});}catch{setFeedback({memorial:pet.id,text:"No se pudo copiar el enlace."});}}}>Copiar enlace</button><button type="button" className="button outline" onClick={()=>window.open("https://wa.me/?text="+encodeURIComponent("En memoria de "+pet.name+" — "+location.origin+location.pathname)," _blank".trim(),"noopener,noreferrer")}>WhatsApp</button><small>Los memoriales creados localmente todavía no se comparten entre dispositivos.</small></div>}{pet.dedication&&<blockquote>{pet.dedication}</blockquote>}
      {pet.story&&<section><h2>{pet.title}</h2><p>{pet.story}</p></section>}
      {photos.length>1&&<section><h2>Álbum de recuerdos</h2><div className="grid two">{photos.slice(1).map(photo=><BrowserPhoto key={photo} className="gallery-photo" source={photo} alt={"Recuerdo de "+pet.name}/>)}</div></section>}
      {pet.favorite&&<section><h2>Un recuerdo favorito</h2><p>{pet.favorite}</p></section>}
      {ready&&pet.state==="published"&&<Remembrance key={pet.id+":"+user?.id} id={pet.id} name={pet.name} account={user?.id} canShare={Boolean(pet.messages)} onShare={body=>Boolean(update(draft=>{const account=current(draft);const target=draft.pets.find(p=>p.id===pet.id);if(!account||!target||target.state!=="published"||!target.messages||!readable(target,account)||!validMessageBody(body))throw new Error("No se pudo compartir la carta.");const author=ownsMemorial(target,account.id);draft.messages.unshift({id:crypto.randomUUID(),memorial:target.id,name:account.name,body:body,email:"",authorId:account.id,state:author?"approved":"pending",created:new Date().toISOString()});}))}/>}
      {feedback?.memorial===pet.id&&<Notice message={feedback.text}/>}
      {(!!messages.length||Boolean(pet.messages))&&<section className="stack"><h2>Mensajes y recuerdos</h2>{messages.map(m=><article className="panel stack" key={m.id}><div className="memory-author"><span className="memory-avatar" aria-hidden="true">{m.name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join("").toUpperCase()}</span><div><strong>{m.name}{isOwnerMessage(pet,m)&&<OwnerBadge/>}</strong>{Number.isFinite(Date.parse(m.created))&&<small>{new Date(m.created).toLocaleString("es-PY",{dateStyle:"medium",timeStyle:"short"})}</small>}</div></div><p>{m.body}</p>{owner&&isOwnerMessage(pet,m)&&<OwnerMessageControls key={m.body} message={m} action={manageOwn}/>}</article>)}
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
