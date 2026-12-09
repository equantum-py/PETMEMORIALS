import type { Plan } from "../lib/db";
import { selectPlan } from "../lib/actions";
import { PlanCards } from "./ui";
export function Plans({plans,selected}:{plans:Plan[];selected?:string}) {
  return <PlanCards plans={plans} selected={selected} choose={plan=><form action={selectPlan}><input type="hidden" name="plan" value={plan.id}/><button className={plan.id==="free"?"button":"button outline"}>{plan.id==="free"?"Continuar gratis":"Elegir "+plan.name}</button></form>}/>;
}
