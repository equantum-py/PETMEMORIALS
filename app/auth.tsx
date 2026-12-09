import Link from "next/link";
import { login, register, recover } from "../lib/actions";
import { Heading, Notice } from "./ui";

export function Auth({mode,notice,plan}:{mode:"register"|"login"|"recover";notice?:string;plan?:string}) {
  const creating=mode==="register", recovering=mode==="recover";
  const titles={register:"Creá tu cuenta",login:"Iniciar sesión",recover:"Recuperá tu contraseña"};
  return <section className="shell section narrow"><Heading title={titles[mode]} description={creating?"Tu cuenta te permite guardar y administrar los homenajes.":recovering?"Ingresá el correo de tu cuenta de prueba.":undefined}/><div className="panel stack"><Notice message={notice}/><form className="stack" action={creating?register:recovering?recover:login}>
    {creating&&<label>Nombre<input name="name" autoComplete="name" required minLength={2} maxLength={80}/></label>}
    <input name="plan" type="hidden" value={plan??""}/><label>Correo<input name="email" type="email" autoComplete="email" maxLength={254} required/></label>
    {!recovering&&<label>Contraseña<input name="password" type="password" autoComplete={creating?"new-password":"current-password"} minLength={creating?12:undefined} maxLength={128} required/></label>}
    {creating&&<label className="check"><input type="checkbox" name="terms" required/><span>Acepto los <Link className="text-link" href="/terminos">términos de la demo</Link>.</span></label>}
    <button className="button">{creating?"Crear cuenta":recovering?"Generar enlace":"Ingresar"}</button>
  </form>{!creating&&!recovering&&<Link className="text-link" href="/recuperar-contrasena">Olvidé mi contraseña</Link>}<Link className="text-link" href={(creating||recovering?"/iniciar-sesion":"/registro")+(plan?"?plan="+encodeURIComponent(plan):"")}>{creating||recovering?"Volver al inicio de sesión":"Crear una cuenta"}</Link></div></section>;
}
