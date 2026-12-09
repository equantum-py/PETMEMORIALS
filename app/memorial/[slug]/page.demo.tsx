import {DemoMemorial} from "../../browser/public";
export const metadata={title:"Memorial"};
export default async function Page({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{publicado?:string}>}) {
  const {slug}=await params;
  return <DemoMemorial key={slug} slug={slug} published={(await searchParams).publicado==="1"}/>;
}
