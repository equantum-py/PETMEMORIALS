import { Auth } from "../auth";
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{aviso?:string;plan?:string}>}) {
  const params=await searchParams;
  return <Auth mode="register" notice={params.aviso} plan={params.plan}/>;
}
