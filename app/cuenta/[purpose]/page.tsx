import { notFound } from "next/navigation";
import { redeem } from "../../../lib/actions";
import { Heading, Notice } from "../../ui";
export const metadata={robots:{index:false,follow:false}};
export default async function Page({params,searchParams}:{params:Promise<{purpose:string}>;searchParams:Promise<{token?:string;aviso?:string}>}){
  const {purpose}=await params;
  const {token,aviso}=await searchParams;
  if (!token||!["verificar","restablecer"].includes(purpose)) notFound();
  return <section className="shell section narrow"><Heading title={purpose==="verificar"?"Confirmá tu correo":"Elegí una nueva contraseña"}/><Notice message={aviso}/><form className="panel stack" action={redeem}><input type="hidden" name="purpose" value={purpose}/><input type="hidden" name="token" value={token}/>{purpose==="restablecer"&&<label>Nueva contraseña<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required/></label>}<button className="button">Confirmar</button></form></section>;
}
