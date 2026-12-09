import { db, type Plan } from "../lib/db";
import { loadPublicTributes } from "../lib/public-tributes.local";
import { HomeView } from "./home";
import { Mural } from "./mural";
import { Plans } from "./plans-local";
export default function Home() {
  const pets=loadPublicTributes();
  const plans = db().prepare("SELECT * FROM plans WHERE active=1 ORDER BY photos").all() as Plan[];
  return <HomeView mural={<Mural pets={pets}/>} plans={<Plans plans={plans}/>}/>;
}
