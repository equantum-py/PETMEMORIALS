import {DemoEditor} from "../browser/editor";
export const metadata={title:"Crear memorial"};
export default async function Page({searchParams}:{searchParams:Promise<{id?:string}>}) {
  return <DemoEditor id={(await searchParams).id}/>;
}
