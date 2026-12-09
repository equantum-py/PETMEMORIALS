import Link from "next/link";
import { PawPrint } from "lucide-react";
function Brand() {
  return <Link className="brand" href="/"><span><PawPrint size={19}/></span>PET<span className="wordmark">MEMORIALS</span></Link>;
}

export function Shell({children,user,demo=false}:{children:React.ReactNode;user:boolean;demo?:boolean}) {
  return <><a className="skip" href="#contenido">Ir al contenido</a>
    <header><div className="shell top"><Brand/><nav aria-label="Navegación principal"><Link href="/">Inicio</Link><Link href="/memoriales">Explorar memoriales</Link><Link href="/#como-funciona">Cómo funciona</Link><Link href="/planes">Planes</Link></nav><div className="nav-actions"><Link href={user ? "/dashboard" : "/iniciar-sesion"}>{user ? "Mi panel" : "Iniciar sesión"}</Link><Link className="button compact" href="/crear-memorial">Crear memorial</Link></div><details className="mobile-menu"><summary>Menú</summary><div><Link href="/">Inicio</Link><Link href="/memoriales">Explorar memoriales</Link><Link href="/#como-funciona">Cómo funciona</Link><Link href="/planes">Planes</Link><Link href={user ? "/dashboard" : "/iniciar-sesion"}>{user ? "Mi panel" : "Iniciar sesión"}</Link><Link href="/crear-memorial">Crear memorial</Link></div></details></div></header>
    {demo&&<aside className="demo-banner">Modo demo · Usá datos ficticios. Los cambios se guardan en este navegador y no se comparten entre dispositivos.</aside>}
    <main id="contenido">{children}</main>
    <footer><div className="shell footer"><div><Brand/><p>Un lugar donde los recuerdos permanecen.</p></div><nav aria-label="Pie de página"><Link href="/memoriales">Memoriales</Link><Link href="/planes">Planes</Link><Link href="/contacto">Contacto</Link><Link href="/privacidad">Privacidad</Link><Link href="/terminos">Términos</Link></nav><small>Una plataforma de eQuantum Consulting · Paraguay</small></div></footer>
  </>;
}
