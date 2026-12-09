import { db, type Plan } from "../../lib/db";
import { Heading, Notice } from "../ui";
import { Plans } from "../plans-local";
export const metadata={title:"Planes",alternates:{canonical:"/planes"}};
export default async function Page({searchParams}:{searchParams:Promise<{aviso?:string;seleccion?:string}>}) {
  const {aviso,seleccion}=await searchParams;
  return <section className="shell section"><Heading title="Planes" description="Elegí cuánto espacio querés para sus recuerdos. Los límites son provisionales."/><Notice message={aviso}/><p className="notice">En esta demo, la activación de Premium y Premium Plus es una simulación sin cobro. Los videos todavía no están disponibles.</p><Plans plans={db().prepare("SELECT * FROM plans WHERE active=1 ORDER BY photos").all() as Plan[]} selected={seleccion}/></section>;
}
