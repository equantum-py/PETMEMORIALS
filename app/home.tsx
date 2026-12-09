import Link from "next/link";
import { ArrowRight, BookHeart, Camera, ChevronDown, HeartHandshake, PawPrint, Share2 } from "lucide-react";
import { faq } from "../lib/content";
import { Photo } from "./ui";

const steps = [
  { Icon:PawPrint,title:"Contanos sobre tu mascota",body:"Empezá con su nombre y los detalles que querés recordar." },
  { Icon:Camera,title:"Guardá sus mejores recuerdos",body:"Reuní sus fotos, su historia y esas pequeñas cosas que la hacían única." },
  { Icon:Share2,title:"Compartí su historia",body:"Prepará un homenaje y decidí quién puede verlo." },
];

export function HomeView({mural,plans}:{mural:React.ReactNode;plans:React.ReactNode}) {
  return <>
    <section className="hero shell layout-grid">
      <div className="hero-copy"><span className="garden-eyebrow">PETMEMORIALS · Jardín de recuerdos</span>
        <h1>Sus huellas <em>permanecen.</em></h1>
        <p>Un lugar para recordar a quienes nos enseñaron a amar sin palabras.</p>
        <div className="actions">
          <Link className="button" href="/crear-memorial">Crear un homenaje <ArrowRight size={17} aria-hidden="true"/></Link>
          <Link className="button outline" href="#mural">Recorrer los recuerdos</Link>
        </div>
      </div>
      <div className="hero-photo garden-album"><figure className="garden-main"><Photo src="/photos/hero-editorial.webp" alt="Un perro descansando en el jardín" eager/><figcaption>El amor deja huellas.</figcaption></figure><figure><Photo src="/photos/milo.webp" alt="Un gato"/><figcaption>Pequeños momentos</figcaption></figure><figure><Photo src="/photos/pepa.webp" alt="Un conejo"/><figcaption>Grandes recuerdos</figcaption></figure></div>
    </section>
    {mural}
    <section className="shell section" id="como-funciona">
      <div className="section-top"><div><h2>Cómo funciona</h2><p>Armá su homenaje a tu ritmo.</p></div></div>
      <ol className="grid three step-grid">{steps.map(({Icon,title,body},index)=><li className="step panel" key={title}>
        <div className="step-mark"><span className="icon-box"><Icon size={22} aria-hidden="true"/></span><span className="step-number" aria-hidden="true">0{index+1}</span></div>
        <h3>{title}</h3><p>{body}</p>
      </li>)}</ol>
    </section>
    <section className="shell">
      <div className="grid two ribbon">
        <article><span className="icon-box"><BookHeart size={22} aria-hidden="true"/></span><div><h3>Un álbum hecho a tu manera</h3><p>Conservá fotos, recuerdos y una dedicatoria en un espacio que podés personalizar y mantener privado.</p></div></article>
        <article><span className="icon-box"><HeartHandshake size={22} aria-hidden="true"/></span><div><h3>Recuerdos compartidos</h3><p>Invitá a quienes la conocieron a sumar sus palabras. Vos decidís qué mensajes publicar.</p></div></article>
      </div>
    </section>
    <section className="shell section">
      <div className="section-top"><div><h2>Formas de preservar sus recuerdos</h2><p>Elegí cuánto espacio querés para sus recuerdos.</p></div><Link className="text-link" href="/planes">Ver planes <ArrowRight size={16} aria-hidden="true"/></Link></div>
      {plans}
    </section>
    <section className="faq-section">
      <div className="shell section layout-grid">
        <div className="faq-intro"><h2>Preguntas frecuentes</h2><p>Sobre la creación y el cuidado de tu homenaje.</p></div>
        <div className="faq">{faq.map(([question,answer])=><details key={question}><summary>{question}<ChevronDown size={18} aria-hidden="true"/></summary><p>{answer}</p></details>)}</div>
      </div>
    </section>
  </>;
}
