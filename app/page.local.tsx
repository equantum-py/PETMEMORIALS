import { db, type Memorial, type Plan } from "../lib/db";
import { HomeView } from "./home";
import { Plans } from "./plans-local";
export default function Home() {
  const pets = db().prepare("SELECT * FROM memorials WHERE state='published' AND visibility='public' AND owner IS NULL ORDER BY published DESC LIMIT 3").all() as Memorial[];
  const plans = db().prepare("SELECT * FROM plans WHERE active=1 ORDER BY photos").all() as Plan[];
  return <HomeView pets={pets} plans={<Plans plans={plans}/>}/>;
}
