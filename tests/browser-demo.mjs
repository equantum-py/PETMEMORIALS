import assert from "node:assert/strict";
import {chromium} from "playwright-core";
import sharp from "sharp";

const baseURL=process.env.APP_URL||"http://127.0.0.1:3000";
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE});
const errors=[];
const widths=[360,390,430,768,1280,1440];
const routes=[["/","Hay amores que permanecen para siempre."],["/memoriales","Explorar memoriales"],["/memorial/luna","Luna"],["/planes","Planes"],["/registro","Creá tu cuenta"],["/iniciar-sesion","Iniciar sesión"],["/crear-memorial","Ingresá a tu cuenta de prueba"],["/dashboard","Ingresá a tu cuenta de prueba"],["/admin","Acceso de administración"],["/privacidad","Privacidad de la demo"],["/contacto","Contacto"],["/terminos","Términos de la demo"]];
try{
  const context=await browser.newContext({baseURL});
  const page=await context.newPage();
  page.on("pageerror",error=>errors.push(error.message));
  page.on("console",message=>{if(message.type()==="error")errors.push(message.text());});
  page.on("response",response=>{if(response.status()>=500)errors.push(response.status()+" "+response.url());});
  const heading=name=>page.getByRole("heading",{name,exact:true}).first();
  for(const width of widths){
    await page.setViewportSize({width,height:900});
    for(const [path,name] of routes){
      assert.equal((await page.goto(path,{waitUntil:"domcontentloaded"})).status(),200,path);
      await heading(name).waitFor();
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+" overflow "+width);
    }
  }
  console.log("PASS 12 routes at 6 widths");
  await page.goto("/memoriales");
  await page.getByRole("searchbox").fill("milo");
  await page.getByLabel("Especie").selectOption("gato");
  await page.getByRole("button",{name:"Buscar"}).click();
  await heading("Milo").waitFor();
  assert.equal(await heading("Luna").count(),0);
  await page.goto("/registro");
  await page.getByLabel("Nombre",{exact:true}).fill("Familia de prueba");
  await page.getByLabel("Correo de prueba").fill("familia@example.test");
  await page.getByRole("button",{name:"Crear cuenta"}).click();
  await heading("Mi panel").waitFor();
  await page.goto("/planes");
  await page.getByRole("button",{name:"Elegir Premium",exact:true}).click();
  await page.getByText("Plan actualizado en la demo.",{exact:false}).waitFor();
  await page.goto("/crear-memorial");
  await page.getByRole("button",{name:"Nuevo memorial"}).click();
  await heading("Tu compañero").waitFor();
  const editor=page.url();
  await page.getByLabel("Nombre",{exact:true}).fill("Nube Local");
  const next=()=>page.getByRole("button",{name:"Continuar",exact:true}).click();
  await next();
  await page.getByLabel("Agregar fotografías").setInputFiles({
    name:"foto.png",mimeType:"image/png",
    buffer:await sharp({create:{width:100,height:70,channels:3,background:"#344e41"}}).png().toBuffer(),
  });
  await page.getByText("Fotografías guardadas en este navegador.").waitFor();
  await page.reload();
  await heading("Tu compañero").waitFor();
  assert.equal(await page.getByLabel("Nombre",{exact:true}).inputValue(),"Nube Local");
  await next();
  await page.getByRole("img",{name:"Foto 1"}).waitFor();
  await next();
  await page.getByLabel("Título del homenaje").fill("Gracias por acompañarnos");
  await page.getByLabel("Historia",{exact:true}).fill("Siempre nos esperaba junto a la puerta.");
  await page.getByLabel("Dedicatoria").fill("Recordamos tus paseos.");
  await next();
  await page.getByLabel("Visibilidad en este navegador").selectOption("public");
  await page.getByRole("button",{name:"Confirmar y publicar"}).click();
  await heading("Nube Local").waitFor();
  await page.waitForURL("**/memorial/**?publicado=1");
  const memorial=page.url().split("?")[0];
  await page.locator(".memorial-cover img").waitFor();
  assert((await page.locator(".memorial-cover img").getAttribute("src")).startsWith("blob:"));
  await page.goto("/dashboard");
  await page.getByRole("button",{name:"Cerrar sesión"}).click();
  await page.waitForURL(new URL("/",baseURL).href);
  await page.goto(memorial);
  await page.getByLabel("Tu nombre").fill("Visita ficticia");
  await page.getByLabel("Mensaje",{exact:true}).fill("Un recuerdo muy bonito.");
  await page.getByRole("button",{name:"Enviar mensaje"}).click();
  await page.getByText("Tu mensaje quedó pendiente de aprobación.").waitFor();
  assert.equal(await page.getByText("Un recuerdo muy bonito.",{exact:true}).count(),0);
  await page.goto("/iniciar-sesion");
  await page.getByLabel("Correo de prueba").fill("familia@example.test");
  await page.getByRole("button",{name:"Ingresar",exact:true}).click();
  await heading("Mi panel").waitFor();
  await page.getByRole("button",{name:"Aprobar",exact:true}).click();
  await page.goto(memorial);
  await page.getByText("Un recuerdo muy bonito.",{exact:true}).waitFor();
  await page.goto(editor);
  await next();await next();
  await page.getByLabel("Dedicatoria").fill("Dedicatoria actualizada.");
  await next();
  await page.getByRole("button",{name:"Guardar y ver"}).click();
  await page.getByText("Dedicatoria actualizada.",{exact:true}).waitFor();
  await page.goto("/admin");
  await heading("Acceso de administración").waitFor();
  await page.goto("/iniciar-sesion");
  await page.getByRole("button",{name:"Entrar como administrador de prueba"}).click();
  await heading("Administración").waitFor();
  assert(await page.getByText("familia@example.test",{exact:false}).count());
  await page.getByRole("link",{name:"Nube Local",exact:true}).waitFor();
  const isolated=await browser.newContext({baseURL});
  const separate=await isolated.newPage();
  await separate.goto(memorial);
  await separate.getByRole("heading",{name:"Memorial no disponible",exact:true}).waitFor();
  assert.deepEqual(errors,[]);
  console.log("PASS search/filter, owner login, plans, draft, IndexedDB photo, publish, edit, guest message, approval, admin, browser isolation and console");
}finally{await browser.close();}
