import type { Memorial, Message, Plan } from "../models";
import fixture from "./seed.json";
import { tributeFixtures } from "../mural";

export type Person = {id:string;name:string;email:string;plan:string;role:"owner"|"admin";suspended?:boolean};
export type DemoState = {
  pets:Memorial[]; plans:Plan[]; messages:Message[]; people:Person[];
  muralVersion?: number; session:string|null; orders:{id:string;owner:string;plan:string}[];
};
const admin:Person={id:"admin-demo",name:"Administración demo",email:"admin@example.test",plan:"free",role:"admin"};
export const initial:DemoState={...fixture,pets:[...fixture.pets,...tributeFixtures],muralVersion:2,people:[admin],session:null,orders:[]};
export const storageKey="petmemorials.browser.v1";

export function readDemo() {
  const raw=localStorage.getItem(storageKey);
  if (!raw) return initial;
  const saved=JSON.parse(raw) as DemoState;
  if (saved.muralVersion === 2) return saved;
  const slugs=new Set(saved.pets.map(pet=>pet.slug));
  return {...saved,muralVersion:2,pets:[...saved.pets,...tributeFixtures.filter(pet=>!slugs.has(pet.slug))]};
}

export function writeDemo(update:(state:DemoState)=>void) {
  const draft=structuredClone(readDemo());
  update(draft);
  localStorage.setItem(storageKey,JSON.stringify(draft));
  return draft;
}

export const current = (state:DemoState) => state.people.find(person=>person.id===state.session&&!person.suspended);
export const requireDemo = (state:DemoState) => {
  const person=current(state);
  if (!person) throw new Error("Iniciá una sesión de prueba.");
  return person;
};
export const ownPet = (state:DemoState,id:string) => {
  const user=requireDemo(state);
  const pet=state.pets.find(p=>p.id===id&&p.owner===user.id);
  if (!pet) throw new Error("Este memorial pertenece a otra cuenta de prueba.");
  return pet;
};
export const readable = (pet:Memorial,user?:Person) => user?.role==="admin" || (!!user && pet.owner===user.id) || (pet.state==="published"&&pet.visibility!=="private");
export const calendarDay = () => new Date().toISOString().slice(0,10);
export function slugFor(name:string,id:string) {
  return (name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"memorial")+"-"+id;
}

async function openPhotos() {
  return new Promise<IDBDatabase>((resolve,reject)=>{
    const request=indexedDB.open(storageKey,1);
    request.onupgradeneeded=()=>request.result.createObjectStore("photos");
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>resolve(request.result);
  });
}
async function photoTransaction<T>(mode:IDBTransactionMode,run:(store:IDBObjectStore)=>IDBRequest<T>) {
  const db=await openPhotos();
  try {
    return await new Promise<T>((resolve,reject)=>{
      const transaction=db.transaction("photos",mode);
      const request=run(transaction.objectStore("photos"));
      transaction.oncomplete=()=>resolve(request.result);
      transaction.onabort=()=>reject(transaction.error);
      transaction.onerror=()=>reject(transaction.error);
    });
  } finally {db.close();}
}
export const readPhoto=(id:string)=>photoTransaction<Blob|undefined>("readonly",store=>store.get(id));
export const removePhoto=(id:string)=>photoTransaction("readwrite",store=>store.delete(id));
export async function addPhoto(file:File) {
  if (!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>6*1024*1024) throw new Error("Usá fotos JPG, PNG o WebP de hasta 6 MB.");
  const bitmap=await createImageBitmap(file);
  let blob:Blob;
  try {
    const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext("2d");
    if (!context) throw new Error("El navegador no pudo procesar la fotografía.");
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(result=>result?resolve(result):reject(new Error("No se pudo guardar la foto.")),"image/webp",0.83));
  } finally {bitmap.close();}
  const id="photo:"+crypto.randomUUID();
  await photoTransaction("readwrite",store=>store.add(blob,id));
  return id;
}
