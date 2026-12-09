import Link from "next/link";
import { Heading } from "./ui";
export default function Missing(){return <section className="shell section narrow"><Heading title="Página no disponible" description="Si recibiste un enlace, pedile a quien lo compartió que revise si todavía está disponible."/><Link className="button" href="/memoriales">Explorar memoriales</Link></section>;}
