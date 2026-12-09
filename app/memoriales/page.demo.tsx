import {DemoGallery} from "../browser/public";
import {species} from "../../lib/content";
export const metadata={title:"Explorar memoriales"};
export default async function Page({searchParams}:{searchParams:Promise<{q?:string;especie?:string}>}) {
  const params=await searchParams;
  const query=typeof params.q==="string"?params.q.slice(0,80):"";
  const filter=typeof params.especie==="string"&&Object.hasOwn(species,params.especie)?params.especie:"";
  return <DemoGallery key={query+":"+filter} query={query} filter={filter}/>;
}
