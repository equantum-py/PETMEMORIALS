import {DemoDashboard} from "../browser/panels";
export const metadata={title:"Mi panel"};
export default async function Page({searchParams}:{searchParams:Promise<{plan?:string}>}){
  return <DemoDashboard changed={(await searchParams).plan==="1"}/>;
}
