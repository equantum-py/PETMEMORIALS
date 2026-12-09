"use client";
export default function ErrorPage({reset}:{reset:()=>void}){return <section className="shell section narrow stack"><h1>No pudimos cargar la página</h1><p>Volvé a intentar en unos instantes.</p><button className="button" onClick={reset}>Reintentar</button></section>;}
