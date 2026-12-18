import Link from "next/link";
import { PawPrint } from "lucide-react";
import { MobileMenu, SiteLinks } from "./site-navigation";

function Brand() {
  return <Link className="brand" href="/" aria-label="Petmemorials · Inicio">
    <span className="brand-icon"><PawPrint size={23} aria-hidden="true"/></span>
    <span>PET<span className="wordmark">MEMORIALS</span></span>
  </Link>;
}

export function Shell({children,user}:{children:React.ReactNode;user:boolean}) {
  return <>
    <a className="skip" href="#contenido">Ir al contenido</a>
    <header className="site-header">
      <div className="shell top">
        <Brand/>
        <nav className="desktop-nav" aria-label="Navegación principal"><SiteLinks/></nav>
        <div className="nav-actions">
          <Link className="account-link" href={user?"/dashboard":"/iniciar-sesion"}>{user?"Mi panel":"Iniciar sesión"}</Link>
          <Link className="button" href="/crear-memorial">Crear obituario</Link>
        </div>
        <MobileMenu user={user}/>
      </div>
    </header>
    <main id="contenido">{children}</main>
    <footer className="site-footer">
      <div className="shell footer layout-grid">
        <div className="footer-brand"><Brand/><p>Un lugar donde los recuerdos permanecen.</p></div>
        <nav aria-label="Explorar PETMEMORIALS">
          <h2>Explorar</h2>
          <Link href="/#mural">Mural de recuerdos</Link>
          <Link href="/memoriales">Memoriales</Link>
          <Link href="/#como-funciona">Cómo funciona</Link>
          <Link href="/planes">Planes</Link>
          <Link href="/#preguntas-frecuentes">Preguntas frecuentes</Link>
        </nav>
        <nav aria-label="Información y ayuda">
          <h2>Información</h2>
          <Link href="/contacto">Contacto</Link>
          <Link href="/privacidad">Privacidad</Link>
          <Link href="/terminos">Términos</Link>
        </nav>
        <small>Una plataforma de eQuantum Consulting · Paraguay</small>
      </div>
    </footer>
  </>;
}
