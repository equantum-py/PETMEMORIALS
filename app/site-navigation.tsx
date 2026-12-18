"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useRef } from "react";
import { usePathname } from "next/navigation";

const links = [
  {href:"/",label:"Inicio"},
  {href:"/memoriales",label:"Obituarios"},
  {href:"/#como-funciona",label:"Cómo funciona"},
  {href:"/planes",label:"Planes"},
  {href:"/contacto",label:"Contacto"},
  {href:"/#preguntas-frecuentes",label:"Preguntas frecuentes"},
];

export function SiteLinks({onFollow}:{onFollow?:()=>void}) {
  const pathname=usePathname();
  return links.map(({href,label})=><Link href={href} key={href} onClick={onFollow} aria-current={pathname===href||(href==="/memoriales"&&pathname.startsWith("/memorial/"))?"page":undefined}>{label}</Link>);
}

export function MobileMenu({user}:{user:boolean}) {
  const menu=useRef<HTMLDetailsElement>(null);
  const close=()=>{if(menu.current)menu.current.open=false;};
  return <details className="mobile-menu" ref={menu} onKeyDown={event=>{
    if(event.key==="Escape"&&menu.current?.open) {
      event.preventDefault();
      close();
      menu.current.querySelector("summary")?.focus();
    }
  }}>
    <summary><Menu size={20} aria-hidden="true"/> Menú</summary>
    <nav aria-label="Navegación móvil">
      <SiteLinks onFollow={close}/>
      <Link href={user?"/dashboard":"/iniciar-sesion"} onClick={close}>{user?"Mi panel":"Iniciar sesión"}</Link>
      <Link className="button" href="/crear-memorial" onClick={close}>Crear obituario</Link>
    </nav>
  </details>;
}
