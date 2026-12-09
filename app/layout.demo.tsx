import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/cormorant-garamond";
import "./styles.css";
import { appUrl } from "../lib/site";
import { DemoShell } from "./browser/provider";

export const metadata:Metadata={
  metadataBase:new URL(appUrl()),
  title:{default:"PETMEMORIALS · Un lugar para sus recuerdos",template:"%s · PETMEMORIALS"},
  description:"Un espacio especial para honrar su vida, compartir sus recuerdos y mantener viva su historia.",
  robots:{index:false,follow:false},
};
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="es-PY"><body><DemoShell>{children}</DemoShell></body></html>;
}
