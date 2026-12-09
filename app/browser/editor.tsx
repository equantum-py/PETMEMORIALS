"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useState} from "react";
import {species} from "../../lib/content";
import type { Memorial } from "../../lib/models";
import {addPhoto,calendarDay,current,ownPet,removePhoto,requireDemo,slugFor} from "../../lib/browser/store";
import {Heading,Notice} from "../ui";
import {Access} from "./account";
import {BrowserPhoto,useDemo} from "./provider";

const steps=["Tu compañero","Sus recuerdos","Su historia","Publicación"];

export function DemoEditor({id}:{id?:string}){
  const {state,update}=useDemo();
  const router=useRouter();
  const user=current(state);
  if(!user)return <Access/>;
  const pet=state.pets.find(p=>p.id===id&&p.owner===user.id&&p.state!=="hidden");
  if(id&&!pet)return <section className="shell section narrow"><Heading title="Memorial no disponible"/><Link className="button" href="/dashboard">Mi panel</Link></section>;
  const plan=state.plans.find(p=>p.id===user.plan);
  return <section className="shell section narrow stack"><Heading title={!pet||pet.state==="draft"?"Creá su memorial":"Editá su memorial"}/>
    {pet?<Editor key={pet.id} pet={pet} limit={plan?.photos??1}/>:<>
      <button className="button" onClick={()=>{
        const id=crypto.randomUUID();
        if(update(d=>{const owner=requireDemo(d);d.pets.push({id,owner:owner.id,slug:id,name:"",species:"perro",born:"",died:"",title:"",dedication:"",story:"",favorite:"",visibility:"private",state:"draft",messages:1,photos:"[]",created:new Date().toISOString(),published:null});})) router.push("/crear-memorial?id="+id);
      }}>Nuevo memorial</button>
      {state.pets.filter(p=>p.owner===user.id&&p.state==="draft").map(p=><Link key={p.id} className="text-link" href={"/crear-memorial?id="+p.id}>{p.name||"Memorial sin nombre"}</Link>)}
    </>}
  </section>;
}

function Editor({pet,limit}:{pet:Memorial;limit:number}) {
  const [data,setData]=useState(pet);
  const [step,setStep]=useState(0);
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const {update}=useDemo();
  const router=useRouter();
  const photos=JSON.parse(data.photos) as string[];
  const field=(key:keyof Memorial,value:string|number)=>setData(d=>({...d,[key]:value}));
  function save(next:Memorial,publish=false,quiet=false) {
    if((next.born&&next.died&&next.born>next.died)||[next.born,next.died].some(date=>date>calendarDay())){
      if(!quiet)setNotice("Revisá las fechas de nacimiento y fallecimiento.");
      return false;
    }
    const images=JSON.parse(next.photos) as string[];
    if((publish||pet.state==="published")&&(!next.name.trim()||!next.title.trim()||!next.story.trim()||!next.dedication.trim()||!images.length)){
      if(!quiet)setNotice("Para publicar, agregá nombre, título, historia, dedicatoria y una foto.");
      return false;
    }
    const slug=publish&&!pet.published?slugFor(next.name,pet.id):pet.slug;
    let discarded:string[]=[];
    if(update(draft=>{
      const stored=ownPet(draft,next.id);
      if(stored.state==="hidden")throw new Error("Este memorial fue ocultado.");
      const plan=draft.plans.find(p=>p.id===requireDemo(draft).plan);
      if(images.length>(plan?.photos??1))throw new Error("Alcanzaste el límite de fotografías de tu plan.");
      discarded=(JSON.parse(stored.photos) as string[]).filter(id=>id.startsWith("photo:")&&!images.includes(id));
      Object.assign(stored,next,{slug,state:publish?"published":stored.state,published:publish?(stored.published||new Date().toISOString()):stored.published});
    })){
      for(const id of discarded)void removePhoto(id).catch(()=>{});
      if(!quiet)setNotice(pet.state==="draft"?"Borrador guardado.":"Cambios guardados.");
      if(publish)router.push("/memorial/"+slug+"?publicado=1");
      return true;
    }
    return false;
  }
  return <div className="stack-lg"><ol className="steps" aria-label="Pasos">{steps.map((label,i)=><li key={label} className={i===step?"active":""} aria-current={i===step?"step":undefined}>{i+1}. {label}</li>)}</ol>
  <form className="panel stack" onSubmit={event=>event.preventDefault()} onBlur={event=>{
    if(event.target.matches("input:not([type=file]),textarea,select")&&pet.state==="draft"&&!busy)save(data,false,true);
  }}>
    {step===0&&<><h2>Tu compañero</h2><label>Nombre<input value={data.name} maxLength={80} onChange={e=>field("name",e.target.value)}/></label><label>Especie<select value={data.species} onChange={e=>field("species",e.target.value)}>{Object.entries(species).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><div className="grid two"><label>Nacimiento (opcional)<input type="date" value={data.born} onChange={e=>field("born",e.target.value)}/></label><label>Fallecimiento (opcional)<input type="date" value={data.died} onChange={e=>field("died",e.target.value)}/></label></div></>}
    {step===1&&<><h2>Sus recuerdos</h2><p>Tu plan permite {limit} fotos. La primera se usa como portada.</p><label>Agregar fotografías<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy||photos.length>=limit} multiple onChange={async event=>{
      const incoming=Array.from(event.currentTarget.files||[]);
      event.currentTarget.value="";
      if(photos.length+incoming.length>limit){setNotice("Alcanzaste el límite de fotografías.");return;}
      setBusy(true);
      const added:string[]=[];
      try{
        for(const file of incoming)added.push(await addPhoto(file));
        const next={...data,photos:JSON.stringify([...photos,...added])};
        if(save(next,false,true)) {setData(next);setNotice("Fotografías guardadas en este navegador.");}
        else await Promise.allSettled(added.map(removePhoto));
      }catch(error){await Promise.allSettled(added.map(removePhoto));setNotice(error instanceof Error?error.message:"No pudimos guardar la foto.");}
      finally{setBusy(false);}
    }}/></label><div className="photo-edit">{photos.map((photo,i)=><figure key={photo}><BrowserPhoto source={photo} alt={"Foto "+(i+1)}/><div><button type="button" disabled={busy} onClick={()=>{
      const remaining=photos.filter(value=>value!==photo);
      if(pet.state==="published"&&!remaining.length){setNotice("Agregá otra foto antes de quitar la portada.");return;}
      const next={...data,photos:JSON.stringify(remaining)};
      if(save(next,false,true))setData(next);
    }}>Quitar</button>{i>0&&<button type="button" disabled={busy} onClick={()=>{
      const ordered=[...photos];
      [ordered[i-1],ordered[i]]=[ordered[i],ordered[i-1]];
      const next={...data,photos:JSON.stringify(ordered)};
      if(save(next,false,true))setData(next);
    }}>Subir</button>}</div></figure>)}</div></>}
    {step===2&&<><h2>Su historia</h2><label>Título del homenaje<input value={data.title} maxLength={140} onChange={e=>field("title",e.target.value)}/></label><label>Historia<textarea value={data.story} maxLength={8000} rows={6} onChange={e=>field("story",e.target.value)}/></label><label>Dedicatoria<textarea value={data.dedication} maxLength={1000} rows={3} onChange={e=>field("dedication",e.target.value)}/></label><label>Recuerdo favorito (opcional)<textarea value={data.favorite} maxLength={2000} rows={3} onChange={e=>field("favorite",e.target.value)}/></label></>}
    {step===3&&<><h2>Publicación</h2><label>Visibilidad en este navegador<select value={data.visibility} onChange={e=>field("visibility",e.target.value)}><option value="private">Privado · cuenta de prueba y administración</option><option value="unlisted">No listado · fuera de la galería</option><option value="public">Público · visible en la galería local</option></select></label><label className="check"><input type="checkbox" checked={Boolean(data.messages)} onChange={e=>field("messages",Number(e.target.checked))}/> Permitir mensajes de visitantes</label><details open><summary>Vista previa del homenaje</summary><div className="stack"><h3>{data.name}</h3>{photos[0]&&<BrowserPhoto source={photos[0]} className="gallery-photo" alt={data.name}/>}<h3>{data.title}</h3><p>{data.dedication}</p><p>{data.story}</p></div></details></>}
    <div className="actions">{step>0&&<button type="button" disabled={busy} className="button outline" onClick={()=>setStep(step-1)}>Atrás</button>}{step<3?<button type="button" className="button" disabled={busy} onClick={()=>{if(!data.name.trim()){setNotice("Ingresá el nombre de tu mascota.");return;}if(pet.state==="draft"&&!save(data,false,true))return;setStep(step+1);}}>Continuar</button>:<button type="button" className="button" disabled={busy} onClick={()=>save(data,true)}>{pet.state==="published"?"Guardar y ver":"Confirmar y publicar"}</button>}<button type="button" className="button outline" disabled={busy} onClick={()=>save(data)}>{pet.state==="draft"?"Guardar borrador":"Guardar cambios"}</button></div><Notice message={notice}/>
  </form></div>;
}
