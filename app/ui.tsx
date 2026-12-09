import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { type Memorial, type Plan } from "../lib/db";
import { species } from "../lib/content";
import { selectPlan } from "../lib/actions";

import { Photo } from "./ui-photo";
export { Photo } from "./ui-photo";
export function Card({pet}:{pet:Memorial}) {
  const cover = JSON.parse(pet.photos)[0];
  return <article className="pet-card"><Link href={"/memorial/"+pet.slug}><Photo src={cover} alt={pet.name}/><div className="card-body"><div className="tag">{species[pet.species as keyof typeof species]}{pet.born && pet.died ? " · " + pet.born.slice(0,4) + "–" + pet.died.slice(0,4) : ""}</div><div className="card-title"><h3>{pet.name}</h3><ArrowUpRight size={19}/></div><p>{pet.dedication}</p></div></Link></article>;
}
export function Plans({plans,selected}:{plans:Plan[];selected?:string}) {
  return <div className="grid three">{plans.map(plan=><article className={"panel plan "+(plan.id===selected?"chosen":"")} key={plan.id}><h3>{plan.name}</h3><p>{plan.photos} {plan.photos===1?"fotografía":"fotografías"} por memorial</p><ul>{plan.benefits.split("|").map(benefit=><li key={benefit}><Check size={16}/>{benefit}</li>)}</ul><form action={selectPlan}><input type="hidden" name="plan" value={plan.id}/><button className={plan.id==="free"?"button":"button outline"}>{plan.id==="free"?"Continuar gratis":"Elegir "+plan.name}</button></form></article>)}</div>;
}
export function Notice({message}:{message?:string}) {return message?<p className="notice" role="status">{message}</p>:null;}
export function Heading({title,description}:{title:string;description?:string}) {return <div className="page-heading"><h1>{title}</h1>{description&&<p>{description}</p>}</div>;}
