"use client";
import { useState } from "react";
export function Share({path,name}:{path:string;name:string}) {
  const [status,setStatus]=useState("");
  const link=()=>new URL(path,location.origin).href;
  async function copy(){
    try {await navigator.clipboard.writeText(link());setStatus("Enlace copiado.");}
    catch {setStatus("Copiá este enlace: "+link());}
  }
  async function share(){
    if (!navigator.share) return copy();
    try {await navigator.share({title:"Recordando a "+name,url:link()});}
    catch (error) {if (!(error instanceof DOMException && error.name==="AbortError")) await copy();}
  }
  return <div className="stack"><div className="actions"><button className="button outline" type="button" onClick={copy}>Copiar enlace</button><button className="button outline" type="button" onClick={()=>window.open("https://wa.me/?text="+encodeURIComponent(link()),"_blank","noopener,noreferrer")}>WhatsApp</button><button className="button outline" type="button" onClick={share}>Compartir</button></div>{status&&<p role="status">{status}</p>}</div>;
}
