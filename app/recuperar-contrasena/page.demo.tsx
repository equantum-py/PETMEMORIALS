import Link from "next/link";
import {Heading} from "../ui";
export default function Page(){return <section className="shell section narrow stack"><Heading title="Acceso de demostración" description="Ingresá con el mismo correo ficticio que registraste en este navegador. Las cuentas de prueba no usan contraseña."/><Link className="button" href="/iniciar-sesion">Iniciar sesión</Link></section>;}
