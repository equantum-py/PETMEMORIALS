import fixtures from "./mural-fixtures.json";
import type { Memorial } from "./models";

export type Tribute = Memorial & { author?: string };
export const fixtureAuthors = new Map([
  ["luna","Mariana"],["milo","Diego"],["pepa","Lucía"],
  ...fixtures.map(([slug,, , , ,author])=>[slug,author] as const),
]);
export const tributeFixtures:Tribute[]=fixtures.map(([slug,name,species,born,died,author,dedication],index)=>({
  id:"tributo-"+slug,slug,name,species,born:born+"-01-01",died:died+"-01-01",
  title:"Recordando a "+name,story:"Una dedicatoria de "+author+" en memoria de "+name+".",dedication,favorite:"",
  author,owner:null,visibility:"public",state:"published",messages:1,
  photos:JSON.stringify(["/photos/mural/"+slug+".webp"]),created:"2025-01-01",published:"2025-01-"+String(25-index).padStart(2,"0"),
}));
export function matchesSpecies(species:string,filter:string) {
  return !filter || (filter==="otra" ? !["perro","gato"].includes(species) : species===filter);
}

const normalizeName = (name:string) => name.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase();

export function matchesTribute(pet:Tribute,query:string,filter:string) {
  return matchesSpecies(pet.species,filter) && normalizeName(pet.name).includes(normalizeName(query.trim()));
}

function publicationTime(value:string|null) {
  if(!value) return 0;
  const timestamp=Date.parse(value.includes(" ")?value.replace(" ","T")+"Z":value);
  return Number.isFinite(timestamp)?timestamp:0;
}

export function publicTributes(pets:readonly Tribute[]) {
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  return pets
    .filter(pet=>pet.state==="published"&&pet.visibility==="public")
    .sort((a,b)=>publicationTime(b.published)-publicationTime(a.published)||a.id.localeCompare(b.id))
    .filter(pet=>{
      if(seenIds.has(pet.id)||seenSlugs.has(pet.slug))return false;
      seenIds.add(pet.id);
      seenSlugs.add(pet.slug);
      return true;
    });
}
