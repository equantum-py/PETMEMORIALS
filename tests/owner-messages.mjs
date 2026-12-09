import assert from "node:assert/strict";

export async function verifyOwnerMessages(page) {
  const form = page.locator("form").filter({has:page.getByRole("heading",{name:"Dejá un recuerdo"})});
  await form.waitFor();
  assert.equal(await form.getByLabel("Tu nombre").count(),0);
  assert.equal((await form.innerText()).includes("en este navegador"),false);
  const send = async body => {
    await form.getByLabel("Mensaje",{exact:true}).fill(body);
    await form.getByRole("button",{name:"Enviar mensaje"}).click();
    await page.getByRole("paragraph").filter({hasText:body}).waitFor();
    await page.getByText("Tu recuerdo fue publicado",{exact:true}).waitFor();
  };
  await send("Siempre en nuestro corazón.");
  const own = page.locator("article").filter({
    has:page.getByText("Siempre en nuestro corazón.",{exact:true}),
  }).last();
  await own.getByText("· Propietario",{exact:true}).waitFor();
  await own.getByText("Editar mensaje",{exact:true}).click();
  await own.getByLabel("Editar recuerdo").fill("Cada paseo sigue con nosotros.");
  await own.getByRole("button",{name:"Guardar mensaje"}).click();
  await page.getByRole("paragraph").filter({hasText:"Cada paseo sigue con nosotros."}).waitFor();
  assert.equal(await page.getByText("Siempre en nuestro corazón.",{exact:true}).count(),0);
  await page.reload();
  const edited=page.locator("article").filter({hasText:"Cada paseo sigue con nosotros."}).last();
  await edited.getByText("Eliminar mensaje",{exact:true}).click();
  await edited.getByRole("button",{name:"Confirmar eliminación"}).click();
  await page.getByText("Mensaje eliminado.",{exact:true}).waitFor();
  assert.equal(await page.getByText("Cada paseo sigue con nosotros.",{exact:true}).count(),0);
  await send("Tu memoria sigue acá.");
  await page.goto("/dashboard");
  const pending=page.locator(".panel").filter({has:page.getByText("Mensajes pendientes",{exact:true})}).first();
  await pending.getByRole("heading",{name:"0",exact:true}).waitFor();
}

export async function verifyOwnerOnAnotherMemorial(page) {
  await page.goto("/memorial/luna");
  await page.getByLabel("Tu nombre").fill("Persona Ficticia");
  await page.getByLabel("Mensaje",{exact:true}).fill("Un recuerdo para Luna.");
  await page.getByRole("button",{name:"Enviar mensaje"}).click();
  await page.getByText("Tu mensaje quedó pendiente de aprobación.",{exact:true}).waitFor();
  assert.equal(await page.getByText("Un recuerdo para Luna.",{exact:true}).count(),0);
}
