import { DemoAuth } from "../browser/account";
export default async function Page({searchParams}:{searchParams:Promise<{plan?:string}>}) {
  return <DemoAuth register={false} plan={(await searchParams).plan}/>;
}
