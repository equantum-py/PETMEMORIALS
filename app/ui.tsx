import Link from "next/link";
import { ArrowUpRight, Check, PawPrint } from "lucide-react";
import { type Memorial, type Plan } from "../lib/models";
import { species } from "../lib/content";

import { Photo } from "./ui-photo";
export { Photo } from "./ui-photo";
export function Card({pet,image}:{pet:Memorial;image?:React.ReactNode}) {
  const cover = JSON.parse(pet.photos)[0];
  return <article className="pet-card"><Link href={"/memorial/"+pet.slug}>{image??<Photo src={cover} alt={pet.name}/>}<div className="card-body"><div className="tag">{species[pet.species as keyof typeof species]}{pet.born && pet.died ? " · " + pet.born.slice(0,4) + "–" + pet.died.slice(0,4) : ""}</div><div className="card-title"><h3>{pet.name}</h3><ArrowUpRight size={19}/></div><p>{pet.dedication}</p></div></Link></article>;
}
export function PlanCards({plans,selected,choose}:{plans:Plan[];selected?:string;choose:(plan:Plan)=>React.ReactNode}) {
  return <div className="grid three plan-grid">{plans.map(plan=><article
    className={["panel","plan",plan.id==="premium"?"plan-premium":plan.id==="premium-plus"?"plan-plus":"",plan.id===selected?"chosen":""].join(" ")}
    key={plan.id}
  >
    <div className="plan-heading"><h3>{plan.name}</h3><p><strong>{plan.photos}</strong> {plan.photos===1?"fotografía":"fotografías"} por memorial</p></div>
    <ul>{plan.benefits.split("|").map(benefit=><li key={benefit}><Check size={16} aria-hidden="true"/>{benefit}</li>)}</ul>
    <div className="plan-action">{choose(plan)}</div>
  </article>)}</div>;
}
export function Notice({message}:{message?:string}) {return message?<p className="notice" role="status">{message}</p>:null;}
export function Heading({title,description,photo}:{title:string;description?:string;photo?:string}) {
  return <div className={"page-heading"+(photo?" page-heading-photo":"")}>
    <div className="page-heading-copy"><span className="heading-motif" aria-hidden="true"><PawPrint size={20}/></span><h1>{title}</h1>{description&&<p>{description}</p>}</div>
    {photo&&<div className="heading-photo" aria-hidden="true"><Photo src={photo} alt="" eager/></div>}
  </div>;
}
