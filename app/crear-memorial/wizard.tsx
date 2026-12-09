"use client";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { saveMemorial } from "../../lib/actions";
import {species} from "../../lib/content";
import type { Memorial } from "../../lib/db";
import { Photo } from "../ui-photo";

const steps=["Tu compañero","Sus recuerdos","Su historia","Publicación"];
type Fields = Pick<Memorial,"name"|"species"|"born"|"died"|"title"|"dedication"|"story"|"favorite"|"visibility"> & {messages:boolean};
type SelectedPhoto = {file:File;preview:string};

export default function Wizard({pet,limit}:{pet:Memorial;limit:number}) {
  const [step,setStep]=useState(0);
  const [photos,setPhotos]=useState<string[]>(()=>JSON.parse(pet.photos));
  const [files,setFiles]=useState<SelectedPhoto[]>([]);
  const previews=useRef(new Set<string>());
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  const saving=useRef(false);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const {name,species,born,died,title,dedication,story,favorite,visibility,messages}=pet;
  const {register,watch,getValues}=useForm<Fields>({defaultValues:{name,species,born,died,title,dedication,story,favorite,visibility,messages:Boolean(messages)}});
  const data=watch();
  const save=async (publish=false)=>{
    if (saving.current) return;
    if (timer.current) clearTimeout(timer.current);
    saving.current=true;
    setBusy(true);
    setStatus("Guardando…");
    const form=new FormData();
    form.set("id",pet.id);
    const {messages,...fields}=getValues();
    for (const [key,field] of Object.entries(fields)) form.set(key,field);
    if (messages) form.set("messages","yes");
    if (publish) form.set("publish","yes");
    for (const photo of photos) form.append("keep",photo);
    for (const photo of files) form.append("photos",photo.file);
    try {
      const result=await saveMemorial(form);
      if (result.error) {setStatus(result.error);return;}
      if (result.photos) {
        files.forEach(photo=>{URL.revokeObjectURL(photo.preview);previews.current.delete(photo.preview);});
        setFiles([]);
        setPhotos(result.photos);
      }
      setStatus(pet.state==="draft"?"Borrador guardado.":"Cambios guardados.");
      if (result.slug) window.location.assign("/memorial/"+result.slug+"?publicado=1");
    } catch {setStatus("No pudimos guardar. Revisá la conexión y volvé a intentar.");}
    finally {saving.current=false;setBusy(false);}
  };
  const latest=useRef(save);
  latest.current=save;
  useEffect(()=>{
    const subscription=watch(()=>{
      if (pet.state!=="draft") return;
      if (timer.current) clearTimeout(timer.current);
      const flush=()=>{
        if (saving.current) timer.current=setTimeout(flush,250);
        else void latest.current();
      };
      timer.current=setTimeout(flush,950);
    });
    const urls=previews.current;
    return ()=>{
      subscription.unsubscribe();
      if (timer.current) clearTimeout(timer.current);
      for (const url of urls) URL.revokeObjectURL(url);
    };
  },[watch,pet.state]);
  return <div className="stack-lg"><ol className="steps" aria-label="Pasos">{steps.map((label,i)=><li className={step===i?"active":""} key={label} aria-current={step===i?"step":undefined}>{i+1}. {label}</li>)}</ol>
    <form className="panel stack" onSubmit={event=>event.preventDefault()}>
      <div hidden={step!==0}><div className="stack"><h2>Tu compañero</h2><label>Nombre<input maxLength={80} {...register("name")}/></label><label>Especie<select {...register("species")}>{Object.entries(species).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><div className="grid two"><label>Nacimiento (opcional)<input type="date" {...register("born")}/></label><label>Fallecimiento (opcional)<input type="date" {...register("died")}/></label></div></div></div>
      <div hidden={step!==1}><div className="stack"><h2>Sus recuerdos</h2><p>La primera fotografía será la portada. Tu plan permite {limit}. Los videos estarán disponibles en una versión posterior.</p><label>Agregar fotografías<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy||photos.length+files.length>=limit} onChange={event=>{
        const incoming=Array.from(event.currentTarget.files??[]);
        event.currentTarget.value="";
        if (incoming.length+photos.length+files.length>limit || incoming.some(file=>file.size>6*1024*1024) || incoming.reduce((sum,file)=>sum+file.size,0)+files.reduce((sum,photo)=>sum+photo.file.size,0)>18*1024*1024) {setStatus("Revisá el límite del plan, los 6 MB por imagen y los 18 MB por carga.");return;}
        setFiles([...files,...incoming.map(file=>{const preview=URL.createObjectURL(file);previews.current.add(preview);return {file,preview};})]);
      }}/></label><div className="photo-edit">
        {photos.map((photo,i)=><figure key={photo}><Photo src={photo} alt={"Foto guardada "+(i+1)}/><div><button type="button" disabled={busy} onClick={()=>setPhotos(photos.filter(p=>p!==photo))}>Quitar</button>{i>0&&<button type="button" disabled={busy} onClick={()=>{const list=[...photos];[list[i-1],list[i]]=[list[i],list[i-1]];setPhotos(list);}}>Subir</button>}</div></figure>)}
        {files.map(photo=><figure key={photo.preview}><Photo src={photo.preview} alt={photo.file.name}/><button type="button" disabled={busy} onClick={()=>{URL.revokeObjectURL(photo.preview);previews.current.delete(photo.preview);setFiles(files.filter(item=>item!==photo));}}>Quitar</button></figure>)}
      </div></div></div>
      <div hidden={step!==2}><div className="stack"><h2>Su historia</h2><label>Título del homenaje<input maxLength={140} {...register("title")}/></label><label>Historia<textarea maxLength={8000} rows={6} {...register("story")}/></label><label>Dedicatoria<textarea maxLength={1000} rows={3} {...register("dedication")}/></label><label>Recuerdo favorito (opcional)<textarea maxLength={2000} rows={3} {...register("favorite")}/></label></div></div>
      <div hidden={step!==3}><div className="stack"><h2>Publicación</h2><label>Visibilidad<select {...register("visibility")}><option value="private">Privado · solo tu cuenta y administración</option><option value="unlisted">No listado · personas con el enlace</option><option value="public">Público · visible en la galería</option></select></label><label className="check"><input type="checkbox" {...register("messages")}/> Permitir mensajes de visitantes</label>
      <details open><summary>Vista previa del homenaje</summary><div className="stack" style={{paddingTop:12}}><h3>{data.name||"Nombre de tu mascota"}</h3><p>{[data.born,data.died].filter(Boolean).join(" — ")}</p>{(photos[0]||files[0])&&<Photo className="gallery-photo" src={photos[0]||files[0]?.preview} alt={data.name}/>}<h3>{data.title}</h3><p>{data.dedication}</p><p>{data.story}</p>{data.favorite&&<p>{data.favorite}</p>}<div className="grid three">{[...photos,...files.map(photo=>photo.preview)].slice(1).map(photo=><Photo key={photo} className="gallery-photo" src={photo} alt={data.name}/>)}</div></div></details></div></div>
      <div className="actions">{step>0&&<button type="button" className="button outline" onClick={()=>setStep(step-1)}>Atrás</button>}{step<3?<button type="button" className="button" disabled={busy} onClick={()=>{if(step===0&&!data.name.trim()){setStatus("Ingresá el nombre de tu mascota para continuar.");return;}setStep(step+1);}}>Continuar</button>:<button type="button" className="button" disabled={busy} onClick={()=>void save(true)}>{pet.state==="published"?"Guardar y ver":"Confirmar y publicar"}</button>}<button type="button" className="button outline" disabled={busy} onClick={()=>void save()}>{pet.state==="draft"?"Guardar borrador":"Guardar cambios"}</button></div><p role="status">{status}</p>
    </form>
  </div>;
}
