"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {current} from "../../lib/browser/store";
import {Heading} from "../ui";
import {useDemo} from "./provider";

export function DemoAuth({register,plan}:{register:boolean;plan?:string}) {
  const {ready,update}=useDemo();
  const router=useRouter();
  const activate=()=>router.push(plan?"/planes?seleccion="+encodeURIComponent(plan):"/dashboard");
  return <section className="shell section narrow"><Heading title={register?"Creá tu cuenta":"Iniciar sesión"} description="Las cuentas de prueba se guardan en este navegador. Usá un correo ficticio. La demo no solicita contraseñas."/>
    <div className="panel stack"><form className="stack" onSubmit={event=>{
      event.preventDefault();
      const data=new FormData(event.currentTarget);
      const email=String(data.get("email")).trim().toLowerCase();
      const name=String(data.get("name")||"").trim();
      if(update(draft=>{
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254) throw new Error("Ingresá un correo ficticio válido.");
        let person=draft.people.find(p=>p.email===email);
        if(register){
          if(person) throw new Error("Ese correo ya tiene una cuenta de prueba.");
          if(name.length<2||name.length>80) throw new Error("Revisá el nombre.");
          person={id:crypto.randomUUID(),name,email,plan:"free",role:"owner"};
          draft.people.push(person);
        }
        if(!person||person.suspended||person.role!=="owner") throw new Error("No encontramos una cuenta de prueba activa para ese correo.");
        draft.session=person.id;
      })) activate();
    }}>
      {register&&<label>Nombre<input name="name" required minLength={2} maxLength={80}/></label>}
      <label>Correo de prueba<input name="email" type="email" autoComplete="off" placeholder="familia@example.test" required maxLength={254}/></label>
      <button className="button" disabled={!ready}>{register?"Crear cuenta":"Ingresar"}</button>
    </form>
    <Link className="text-link" href={(register?"/iniciar-sesion":"/registro")+(plan?"?plan="+encodeURIComponent(plan):"")}>{register?"Iniciar sesión":"Crear una cuenta"}</Link>
    {!register&&<button className="button outline" disabled={!ready} onClick={()=>{if(update(d=>{d.session="admin-demo";}))router.push("/admin");}}>Entrar como administrador de prueba</button>}</div>
  </section>;
}

export function Access({admin=false}:{admin?:boolean}){
  const {ready,state}=useDemo();
  const person=current(state);
  return <section className="shell section narrow stack"><Heading title={!ready?"Cargando sesión":admin?"Acceso de administración":"Ingresá a tu cuenta de prueba"} description={ready?(admin?"Usá el acceso de administrador de prueba desde la pantalla de inicio de sesión.":"Las cuentas de la demo funcionan en este navegador."):undefined}/>
  {ready&&<div className="actions"><Link href="/iniciar-sesion" className="button">{person?"Cambiar de cuenta":"Iniciar sesión"}</Link>{!person&&<Link href="/registro" className="button outline">Crear cuenta</Link>}</div>}</section>;
}
