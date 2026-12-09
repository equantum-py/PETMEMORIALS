import type { Metadata } from "next";
import { Shell } from "./shell";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/cormorant-garamond";
import "./styles.css";
import { account, appUrl } from "../lib/session";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: "PETMEMORIALS · Un lugar para sus recuerdos", template: "%s · PETMEMORIALS" },
  description: "Un espacio especial para honrar su vida, compartir sus recuerdos y mantener viva su historia.",
};
export const dynamic = "force-dynamic";

export default async function Layout({children}:{children:React.ReactNode}) {
  return <html lang="es-PY"><body><Shell user={Boolean(await account())}>{children}</Shell></body></html>;
}
