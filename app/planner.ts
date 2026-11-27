import calendar from "./calendar-data.json";
import { recipes, type Ingredient, type Rule } from "./recipes";

export const meals = ["Doručak","Ručak","Večera","Desert"] as const;
export type Meal = typeof meals[number];
export type Entry = { id: string; servings: number; extras: Ingredient[] };
export type Plan = Record<string, Partial<Record<Meal,Entry>>>;
export const rank: Record<Rule,number> = { Voda:0, Ulje:1, Riba:2 };
export const statuses = {V:"Na vodi", U:"Na ulju", R:"Riba", S:"Strogi post", M:"Bez posta", B:"Beli mrs", W:"Dozvoljeno vino", "?":"Nema podataka"} as const;

export function dayRule(date: string): keyof typeof statuses {
  const month = (calendar as Record<string,string>)[date.slice(0,7)];
  const code = month?.[Number(date.slice(8))-1];
  return code && Object.hasOwn(statuses,code) ? code as keyof typeof statuses : "?";
}
export function allowed(date: string, rule: Rule) {
  const code = dayRule(date);
  if (code === "S" || code === "?") return false;
  const limit = code === "W" || code === "V" ? 0 : code === "U" ? 1 : 2;
  return rank[rule] <= limit;
}
export function shift(date: string, days: number) {
  const value = new Date(date+"T12:00:00Z");
  value.setUTCDate(value.getUTCDate()+days);
  return value.toISOString().slice(0,10);
}
export function week(date: string) {
  const monday = shift(date,-((new Date(date+"T12:00:00Z").getUTCDay()+6)%7));
  return Array.from({length:7},(_,i)=>shift(monday,i));
}
export const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("sr-Latn-RS",{...options,timeZone:"UTC"}).format(new Date(date+"T12:00:00Z"));
export const todaySerbia = () => new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Belgrade"}).format(new Date());
export const entryIngredients = (entry: Entry) => {
  const recipe = recipes.find(r=>r.id===entry.id);
  return [...(recipe?.ingredients ?? []).map(i=>({...i,amount:i.amount*entry.servings/(recipe?.servings ?? 1)})),...entry.extras];
};
export function shopping(plan: Plan, dates: string[]) {
  const totals = new Map<string, Ingredient>();
  for (const date of dates) for (const entry of Object.values(plan[date] ?? {})) {
    for (const ingredient of entryIngredients(entry)) {
      const key = ingredientKey(ingredient);
      const previous = totals.get(key);
      totals.set(key,{name:previous?.name ?? ingredient.name,unit:ingredient.unit,amount:(previous?.amount ?? 0)+ingredient.amount});
    }
  }
  return [...totals.values()].sort((a,b)=>a.name.localeCompare(b.name,"sr-Latn"));
}
export const ingredientKey = (item: Ingredient) => item.name.trim().normalize("NFC").toLocaleLowerCase("sr-Latn")+"|"+item.unit;
