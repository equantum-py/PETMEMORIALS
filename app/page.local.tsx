import { db, type Memorial, type Plan } from "../lib/db";
import { HomeView } from "./home";
import { Mural } from "./mural";
import { Plans } from "./plans-local";
export default function Home() {
  const pets = db().prepare("SELECT m.*,a.name AS author FROM memorials m LEFT JOIN accounts a ON m.owner=a.id WHERE m.state='published' AND visibility='public' ORDER BY published DESC").all() as Memorial[];
  const plans = db().prepare("SELECT * FROM plans WHERE active=1 ORDER BY photos").all() as Plan[];
  return <HomeView mural={<Mural pets={pets.map(p=>({...p}))}/>} plans={<Plans plans={plans}/>}/>;
}
