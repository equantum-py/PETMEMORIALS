export function Photo({src, alt, className, eager=false}: {src?:string;alt:string;className?:string;eager?:boolean}) {
  return src ? <img src={src} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async"/> : <div className={"placeholder "+(className??"")} aria-hidden="true"/>;
}
