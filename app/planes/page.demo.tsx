import {DemoPlans} from "../browser/public";
import {Heading,Notice} from "../ui";
export const metadata={title:"Planes"};
export default async function Page({searchParams}:{searchParams:Promise<{seleccion?:string}>}) {
  return <section className="shell section"><Heading title="Planes" description="Elegí cuánto espacio querés para sus recuerdos. Los límites son provisionales."/><Notice message="La activación de planes es simulada y no genera cobros. Los videos todavía no están disponibles."/><DemoPlans selected={(await searchParams).seleccion}/></section>;
}
