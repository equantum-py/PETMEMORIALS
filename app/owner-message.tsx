import type { Message } from "../lib/models";

export function OwnerBadge() {
  return <small className="tag"> · Propietario</small>;
}

export function OwnerMessageControls({message,action}:{message:Message;action:(form:FormData)=>void|Promise<void>}) {
  return <>
    <details>
      <summary>Editar mensaje</summary>
      <form className="stack" action={action}>
        <input type="hidden" name="memorial" value={message.memorial}/>
        <input type="hidden" name="id" value={message.id}/>
        <input type="hidden" name="task" value="edit"/>
        <label>Editar recuerdo<textarea name="body" required minLength={3} maxLength={1500} rows={4} defaultValue={message.body}/></label>
        <button className="button outline">Guardar mensaje</button>
      </form>
    </details>
    <details>
      <summary>Eliminar mensaje</summary>
      <form action={action} className="stack">
        <input type="hidden" name="memorial" value={message.memorial}/>
        <input type="hidden" name="id" value={message.id}/>
        <input type="hidden" name="task" value="delete"/>
        <p>El mensaje se quitará del memorial.</p>
        <button className="button outline">Confirmar eliminación</button>
      </form>
    </details>
  </>;
}
