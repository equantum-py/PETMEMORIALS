"use client";
import {createContext,useCallback,useContext,useEffect,useState} from "react";
import {Shell} from "../shell";
import {Photo} from "../ui-photo";
import {current,initial,readDemo,readPhoto,storageKey,writeDemo,type DemoState} from "../../lib/browser/store";

const DemoContext=createContext<{state:DemoState;ready:boolean;update:(change:(state:DemoState)=>void)=>boolean}>({state:initial,ready:false,update:()=>false});
export const useDemo=()=>useContext(DemoContext);

export function DemoShell({children}:{children:React.ReactNode}) {
  const [state,setState]=useState(initial);
  const [ready,setReady]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{
    const load=()=>{
      try {setState(readDemo());setReady(true);}
      catch {setError("El navegador no pudo abrir los datos de la demo. Revisá el acceso al almacenamiento local.");}
    };
    load();
    const sync=(event:StorageEvent)=>{if(event.key===storageKey||event.key===null)load();};
    const restore=(event:PageTransitionEvent)=>{if(event.persisted)load();};
    window.addEventListener("storage",sync);
    window.addEventListener("pageshow",restore);
    return ()=>{
      window.removeEventListener("storage",sync);
      window.removeEventListener("pageshow",restore);
    };
  },[]);
  const update=useCallback((change:(state:DemoState)=>void)=>{
    try {setState(writeDemo(change));setError("");return true;}
    catch (error) {setError(error instanceof Error?error.message:"No pudimos guardar en este navegador.");return false;}
  },[]);
  return <DemoContext.Provider value={{state,ready,update}}><Shell user={Boolean(current(state))}>{error&&<p role="alert" className="shell notice">{error}</p>}{children}</Shell></DemoContext.Provider>;
}

export function BrowserPhoto({source,...props}:{source?:string;alt:string;className?:string;eager?:boolean}) {
  const [loaded,setLoaded]=useState<{source:string;url:string}>();
  useEffect(()=>{
    if (!source?.startsWith("photo:")) return;
    let active=true;
    let url:string|undefined;
    void readPhoto(source).then(blob=>{
      if (active&&blob) {url=URL.createObjectURL(blob);setLoaded({source,url});}
    }).catch(()=>{if(active)setLoaded(undefined);});
    return ()=>{active=false;if(url)URL.revokeObjectURL(url);};
  },[source]);
  return <Photo {...props} src={source?.startsWith("photo:")?(loaded?.source===source?loaded.url:undefined):source}/>;
}
