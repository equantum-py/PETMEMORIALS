"use client";

import Link from "next/link";
import { ArrowUpRight, Heart, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { species } from "../lib/content";
import { fixtureAuthors, matchesSpecies, type Tribute } from "../lib/mural";
import { BrowserPhoto } from "./browser/provider";
import { Photo } from "./ui-photo";

const filters = [["","Todos"],["perro","Perros"],["gato","Gatos"],["otra","Otras mascotas"]];
const batchSize = 12;
const reactionKey = "petmemorials.tributes.v1";
const normalize = (name:string) => name.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase();

function loadReactions(): string[] {
  const values:unknown = JSON.parse(localStorage.getItem(reactionKey) || "[]");
  return Array.isArray(values) ? values.filter((value):value is string => typeof value === "string") : [];
}

export function Mural({pets,browser=false}:{pets:Tribute[];browser?:boolean}) {
  const [query,setQuery]=useState("");
  const [filter,setFilter]=useState("");
  const [limit,setLimit]=useState(batchSize);
  const [honored,setHonored]=useState<string[]>([]);
  useEffect(()=>{
    const sync=()=>{try {setHonored(loadReactions());} catch {setHonored([]);}};
    const refresh=(event:StorageEvent)=>{if(event.key===reactionKey||event.key===null)sync();};
    sync();
    window.addEventListener("storage",refresh);
    return ()=>window.removeEventListener("storage",refresh);
  },[]);
  const matches=pets
    .filter(pet=>pet.state==="published"&&pet.visibility==="public"&&matchesSpecies(pet.species,filter)&&normalize(pet.name).includes(normalize(query.trim())))
    .sort((a,b)=>Number(Boolean(b.owner))-Number(Boolean(a.owner))||(b.published||"").localeCompare(a.published||""));
  function honor(id:string) {
    let previous=honored;
    try {previous=loadReactions();} catch {}
    const next=previous.includes(id)?previous.filter(item=>item!==id):[...previous,id];
    setHonored(next);
    try {localStorage.setItem(reactionKey,JSON.stringify(next));} catch {}
  }
  return <section className="showcase mural" id="mural" aria-labelledby="mural-heading">
    <div className="shell">
      <div className="mural-heading"><h2 id="mural-heading">Mural de recuerdos</h2><p>Cada historia guarda un amor que merece ser recordado.</p></div>
      <div className="mural-tools">
        <label className="mural-search"><Search size={18} aria-hidden="true"/><span className="sr-only">Buscar por nombre de mascota</span><input type="search" placeholder="Buscar por nombre" value={query} maxLength={80} onChange={event=>{setQuery(event.target.value);setLimit(batchSize);}}/></label>
        <div className="mural-filters" role="group" aria-label="Filtrar por especie">{filters.map(([value,label])=><button type="button" key={label} aria-pressed={filter===value} onClick={()=>{setFilter(value);setLimit(batchSize);}}>{label}</button>)}</div>
      </div>
      <p className="mural-results" role="status">{matches.length === 1 ? "1 homenaje" : matches.length + " homenajes"}</p>
      {matches.length>0?<div className="mural-grid">{matches.slice(0,limit).map(pet=>{
        const src=JSON.parse(pet.photos)[0] as string|undefined;
        const active=honored.includes(pet.id);
        const author=pet.author||fixtureAuthors.get(pet.slug)||"Su familia";
        const years=[pet.born.slice(0,4),pet.died.slice(0,4)].filter(Boolean).join("–");
        return <article className="mural-card" key={pet.id}>
          <Link href={"/memorial/"+pet.slug} className="mural-image" aria-label={"Ver memorial de "+pet.name}>
            {browser?<BrowserPhoto source={src} alt={pet.name}/>:<Photo src={src} alt={pet.name}/>}
          </Link>
          <div className="mural-body">
            <h3><Link href={"/memorial/"+pet.slug}><span>{pet.name}</span><ArrowUpRight size={15} aria-hidden="true"/></Link></h3>
            <div className="mural-meta"><span>{species[pet.species]||"Mascota"}</span>{years&&<span className="mural-years">{years}</span>}</div>
            <p className="mural-dedication">{pet.dedication}</p>
            <div className="mural-credit">
              <div><span>{author}</span>{pet.owner===null&&<small>Homenaje ficticio</small>}</div>
              <button type="button" className="mural-heart" aria-label={"Dejar un homenaje a "+pet.name} aria-pressed={active} onClick={()=>honor(pet.id)}><Heart size={19} fill={active?"currentColor":"none"} aria-hidden="true"/></button>
            </div>
          </div>
        </article>;
      })}</div>:<div className="panel stack" role="status"><h3>No encontramos homenajes</h3><p>Probá otro nombre o elegí una especie distinta.</p><div><button type="button" className="button outline" onClick={()=>{setQuery("");setFilter("");setLimit(batchSize);}}>Limpiar búsqueda</button></div></div>}
      {matches.length>limit&&<div className="mural-more"><button type="button" className="button outline" onClick={()=>setLimit(count=>count+batchSize)}>Ver más homenajes</button></div>}
    </div>
  </section>;
}
