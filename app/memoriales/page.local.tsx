import Link from "next/link";
import { db, type Memorial } from "../../lib/db";
import { Card, Heading } from "../ui";
import { species } from "../../lib/content";
export const metadata = {title:"Explorar memoriales",alternates:{canonical:"/memoriales"}};
export default async function Gallery({searchParams}:{searchParams:Promise<{q?:string;especie?:string;pagina?:string}>}) {
  const params=await searchParams;
  const q=typeof params.q==="string"?params.q.trim().slice(0,80):"";
  const filter=typeof params.especie==="string"&&Object.hasOwn(species,params.especie)?params.especie:"";
  const clause = " FROM memorials WHERE state='published' AND visibility='public' AND instr(lower(name),lower(?))>0 AND (?='' OR species=? OR (?='otra' AND species NOT IN ('perro','gato')))";
  const binds=[q,filter,filter,filter];
  const size=9;
  const total=(db().prepare("SELECT count(*) AS n"+clause).get(...binds) as {n:number}).n;
  const pages=Math.max(1,Math.ceil(total/size));
  const page=Math.max(1,Math.min(pages,Math.floor(Number(params.pagina)||1)));
  const items=db().prepare("SELECT *"+clause+" ORDER BY published DESC,id LIMIT ? OFFSET ?").all(...binds,size,(page-1)*size) as Memorial[];
  const url=(p:number)=>"/memoriales?"+new URLSearchParams({q,especie:filter,pagina:String(p)});
  return <section className="shell section"><Heading title="Explorar memoriales" description="Cada historia guarda una forma distinta de querer."/><form className="filters" method="get"><label>Nombre<input name="q" type="search" placeholder="Buscá una mascota" maxLength={80} defaultValue={q}/></label><label>Especie<select name="especie" defaultValue={filter}><option value="">Todas</option><option value="perro">Perros</option><option value="gato">Gatos</option><option value="otra">Otras mascotas</option></select></label><button className="button">Buscar</button></form>
    {items.length?<div className="grid three">{items.map(pet=><Card key={pet.id} pet={pet}/>)}</div>:<div className="panel"><h2>No encontramos memoriales</h2><p>Probá con otro nombre o elegí otra especie.</p><Link href="/memoriales">Limpiar filtros</Link></div>}
    {pages>1&&<nav aria-label="Paginación" className="actions pagination">{page>1&&<Link className="button outline" href={url(page-1)}>Anterior</Link>}<span>{page} de {pages}</span>{page<pages&&<Link className="button outline" href={url(page+1)}>Siguiente</Link>}</nav>}</section>;
}
