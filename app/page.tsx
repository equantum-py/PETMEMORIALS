import Link from "next/link";
import { ArrowRight, BookHeart, Camera, HeartHandshake, PawPrint, Share2 } from "lucide-react";
import { faq, photos } from "../lib/content";
import { db, type Memorial, type Plan } from "../lib/db";
import { Card, Photo, Plans } from "./ui";

const steps = [
  { Icon:PawPrint,title:"Contanos sobre tu mascota",body:"Empezá con su nombre y los detalles que querés recordar." },
  { Icon:Camera,title:"Guardá sus mejores recuerdos",body:"Reuní sus fotos, su historia y esas pequeñas cosas que la hacían única." },
  { Icon:Share2,title:"Compartí su historia",body:"Enviá el enlace a quienes también la recuerdan con cariño." },
];

export default function Home() {
  const pets = db().prepare("SELECT * FROM memorials WHERE state='published' AND visibility='public' AND owner IS NULL ORDER BY published DESC LIMIT 3").all() as Memorial[];
  const plans = db().prepare("SELECT * FROM plans WHERE active=1 ORDER BY photos").all() as Plan[];
  return <>
    <section className="hero shell"><div className="hero-copy"><div className="tag"><span className="little-line"/> Un lugar para sus recuerdos</div><h1>Hay amores que <em>permanecen</em> para siempre.</h1><p>Un espacio especial para honrar su vida, compartir sus recuerdos y mantener viva su historia.</p><div className="actions"><Link className="button" href="/crear-memorial">Crear un memorial <ArrowRight size={18}/></Link><Link className="button outline" href="/memoriales">Explorar memoriales</Link></div></div><div className="hero-photo"><Photo src={photos.hero} alt="Perro mirando a su familia al aire libre" eager/></div></section>
    <section className="showcase"><div className="shell section"><div className="section-top"><div><h2>Historias que quedan</h2><p>Algunos homenajes de ejemplo para conocer la experiencia.</p></div><Link className="text-link" href="/memoriales">Ver todos <ArrowRight size={16}/></Link></div><div className="grid three">{pets.map(pet=><Card pet={pet} key={pet.id}/>)}</div></div></section>
    <section className="shell section" id="como-funciona"><div className="section-top"><div><h2>Cómo funciona</h2><p>Armá su homenaje a tu ritmo.</p></div></div><div className="grid three">{steps.map(({Icon,title,body})=><article className="step panel" key={title}><span className="icon-box"><Icon size={21}/></span><h3>{title}</h3><p>{body}</p></article>)}</div></section>
    <section className="ribbon"><div className="shell grid two"><article><BookHeart size={25}/><h3>Un álbum hecho a tu manera</h3><p>Conservá fotos, recuerdos y una dedicatoria en un espacio que podés personalizar y mantener privado.</p></article><article><HeartHandshake size={25}/><h3>Recuerdos compartidos</h3><p>Invitá a quienes la conocieron a sumar sus palabras. Vos decidís qué mensajes publicar.</p></article></div></section>
    <section className="shell section"><div className="section-top"><div><h2>Elegí tu plan</h2><p>Compará las opciones disponibles en la demo. Los beneficios son provisionales.</p></div><Link className="text-link" href="/planes">Ver planes <ArrowRight size={16}/></Link></div><Plans plans={plans}/></section>
    <section className="showcase"><div className="shell quote"><p>“Volver a ver sus fotos juntas nos hizo recordar todo lo que compartimos.”</p><small>Testimonio ficticio · Ejemplo de la demo</small></div></section>
    <section className="shell section narrow"><h2>Preguntas frecuentes</h2><div className="faq">{faq.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
  </>;
}
