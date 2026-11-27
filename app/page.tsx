"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CalendarDays, ChefHat, ChevronLeft, ChevronRight, Clock3, Download, Droplet, Fish, Heart, Leaf, Plus, Search, ShoppingBasket, Utensils, X, Youtube } from "lucide-react";
import { Button } from "../components/button";
import { recipes, type Ingredient, type Recipe, type Rule } from "./recipes";
import { allowed, dayRule, formatDate, ingredientKey, meals, shift, shopping, statuses, todaySerbia, week, type Entry, type Meal, type Plan } from "./planner";

const tabs = [
  { label:"Recepti", key:"recepti", icon:ChefHat },
  { label:"Kalendar", key:"kalendar", icon:CalendarDays },
  { label:"Plan obroka", key:"plan", icon:Utensils },
  { label:"Kupovina", key:"kupovina", icon:ShoppingBasket },
] as const;
type Tab = typeof tabs[number]["key"];
type Profile = { favorites: string[]; plan: Plan; checked: Record<string, string[]>; custom: Record<string,{servings:number;extras:Ingredient[]}> };
const initial: Profile = { favorites:[],plan:{},checked:{},custom:{} };
type InstallEvent = Event & { prompt():Promise<void>; userChoice:Promise<{outcome:string}> };
const normalized = (value:string) => value.toLocaleLowerCase("sr-Latn").replaceAll("đ","dj").normalize("NFD").replace(/\p{Diacritic}/gu,"");
const quantity = new Intl.NumberFormat("sr-Latn-RS",{maximumFractionDigits:2});
const rules: Rule[] = ["Voda","Ulje","Riba"];
const find = (id:string) => recipes.find(recipe=>recipe.id===id);
const dateLong = (date:string) => formatDate(date,{weekday:"long",day:"numeric",month:"long"});
const months = ["Januar","Februar","Mart","April","Maj","Jun","Jul","Avgust","Septembar","Oktobar","Novembar","Decembar"];

export default function Page() {
  const [tab,setTab] = useState<Tab>("recepti");
  const [data,setData] = useState(initial);
  const [ready,setReady] = useState(false);
  const [date,setDate] = useState("2026-11-27");
  const [query,setQuery] = useState("");
  const [rule,setRule] = useState<Rule | "">("");
  const [meal,setMeal] = useState<Meal | "">("");
  const [favoritesOnly,setFavoritesOnly] = useState(false);
  const [forDate,setForDate] = useState(false);
  const [limit,setLimit] = useState(12);
  const [range,setRange] = useState<"day"|"week">("week");
  const [recipe,setRecipe] = useState<Recipe>();
  const [slot,setSlot] = useState<Meal>("Ručak");
  const [servings,setServings] = useState(2);
  const [extras,setExtras] = useState<Ingredient[]>([]);
  const [notice,setNotice] = useState("");
  const [install,setInstall] = useState<InstallEvent>();
  const [installHelp,setInstallHelp] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLElement>(null);

  useEffect(()=>{
    try {
      const saved=localStorage.getItem("posna-trpeza:1");
      if(saved) setData({...initial,...JSON.parse(saved)});
    } catch {}
    setDate(todaySerbia());
    setReady(true);
    const updateTab=()=>{
      const hash=window.location.hash.slice(1);
      if(tabs.some(t=>t.key===hash)) setTab(hash as Tab);
    };
    updateTab();
    const onInstall=(event:Event)=>{event.preventDefault();setInstall(event as InstallEvent);};
    window.addEventListener("hashchange",updateTab);
    window.addEventListener("beforeinstallprompt",onInstall);
    if("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(()=>{});
    return ()=>{
      window.removeEventListener("hashchange",updateTab);
      window.removeEventListener("beforeinstallprompt",onInstall);
    };
  },[]);
  useEffect(()=>{
    if(ready) try { localStorage.setItem("posna-trpeza:1",JSON.stringify(data)); }
    catch { setNotice("Pregledač trenutno ne može da sačuva izmene."); }
  },[data,ready]);
  useEffect(()=>{
    if(recipe && !dialog.current?.open) dialog.current?.showModal();
    if(!recipe && dialog.current?.open) dialog.current.close();
  },[recipe]);

  const dates=range==="week"?week(date):[date];
  const products=shopping(data.plan,dates);
  const listKey=dates.join(",");
  const checked=data.checked[listKey]??[];
  const matching=recipes.filter(r=>(!rule||r.rule===rule)&&(!meal||r.meal===meal)&&
    (!favoritesOnly||data.favorites.includes(r.id))&&(!forDate||allowed(date,r.rule))&&
    normalized([r.name,...r.ingredients.map(i=>i.name)].join(" ")).includes(normalized(query.trim())));
  const monthStart=date.slice(0,7)+"-01";
  const monthDate=new Date(monthStart+"T12:00:00Z");
  const monthDays=new Date(Date.UTC(monthDate.getUTCFullYear(),monthDate.getUTCMonth()+1,0)).getUTCDate();
  const rankMonth=(offset:number)=>new Date(Date.UTC(monthDate.getUTCFullYear(),monthDate.getUTCMonth()+offset,1)).toISOString().slice(0,10);
  const dateStatus=dayRule(date);
  const inMenu=(r:Recipe)=>data.favorites.includes(r.id);

  function navigate(key:Tab) {
    setTab(key);
    window.location.hash=key;
    content.current?.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function toggleFavorite(id:string) {
    setData(previous=>({...previous,favorites:previous.favorites.includes(id)?previous.favorites.filter(value=>value!==id):[...previous.favorites,id]}));
  }
  function openRecipe(r:Recipe,entry?:Entry,value?:Meal) {
    const custom=entry??data.custom[r.id];
    setServings(custom?.servings??r.servings);
    setExtras(custom?.extras??[]);
    setSlot(value??r.meal);
    setRecipe(r);
  }
  function saveCustom() {
    if(!recipe)return;
    const current=recipe;
    setData(previous=>({...previous,custom:{...previous.custom,[current.id]:{servings,extras}}}));
    setNotice("Prilagođeni recept je sačuvan.");
    setRecipe(undefined);
  }
  function putInPlan() {
    if(!recipe)return;
    const current=recipe;
    setData(previous=>({...previous,plan:{...previous.plan,[date]:{...previous.plan[date],[slot]:{id:current.id,servings,extras}}},
      custom:{...previous.custom,[current.id]:{servings,extras}}}));
    setNotice(`Obrok je sačuvan za ${dateLong(date)}.`);
    setRecipe(undefined);
  }
  function autoPlan() {
    let added=0;
    const next={...data.plan};
    for(const value of dates) {
      const day={...next[value]};
      for(const group of meals.slice(0,3)) {
        if(day[group])continue;
        const candidates=recipes.filter(r=>r.meal===group&&allowed(value,r.rule));
        const selection=candidates[(Number(value.slice(-2))*7)%candidates.length];
        if(!selection) continue;
        const custom=data.custom[selection.id];
        day[group]={id:selection.id,servings:custom?.servings??selection.servings,extras:custom?.extras??[]};
        added++;
      }
      next[value]=day;
    }
    setData(previous=>({...previous,plan:next}));
    setNotice(added?`Dodato obroka: ${added}.`:"Nema slobodnih termina sa odgovarajućim receptima.");
  }
  function addExtra(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const name=String(form.get("name")).trim();
    const amount=Number(form.get("amount"));
    const unit=String(form.get("unit"));
    if(!name||!Number.isFinite(amount)||amount<=0)return;
    setExtras(previous=>[...previous,{name,amount,unit}]);
    event.currentTarget.reset();
  }
  function download() {
    const url=URL.createObjectURL(new Blob([products.map(x=>`${checked.includes(ingredientKey(x))?"✓":"☐"} ${x.name} — ${quantity.format(x.amount)} ${x.unit}`).join("\n")],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a");
    link.href=url;link.download="posna-trpeza-kupovina.txt";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function installApp() {
    if(!install){setInstallHelp(value=>!value);return;}
    await install.prompt();
    await install.userChoice;
    setInstall(undefined);
  }

  return <>
    <header className="top"><div className="frame top-inner">
      <a className="brand" href="#" aria-label="Posna trpeza — početak" onClick={()=>setTab("recepti")}><span className="brand-mark" aria-hidden>✦</span> Posna trpeza</a>
      <nav aria-label="Glavna navigacija">{tabs.map(({label,key,icon:Icon})=><Button key={key} className={`nav-button ${tab===key?"active":""}`} onClick={()=>navigate(key)} aria-current={tab===key?"page":undefined}><Icon size={17}/>{label}</Button>)}</nav>
      <Button className="install" onClick={installApp}><Download size={17}/> <span>Instaliraj</span></Button>
    </div></header>
    {installHelp&&<p className="install-help frame">Na iPhone-u otvori Safari, izaberi „Podeli“ pa „Dodaj na početni ekran“. Na Androidu u Chrome meniju izaberi „Instaliraj aplikaciju“ ili „Dodaj na početni ekran“.</p>}
    <section className="hero" aria-labelledby="hero-title"><div className="frame hero-inner">
      <div className="hero-copy"><p className="eyebrow"><span aria-hidden>✦</span> Pravoslavni post</p><h1 id="hero-title">Posna<br/> trpeza</h1><p>Posni recepti, crkveni kalendar i plan obroka na jednom mestu.</p>
      <Button className="gold" onClick={()=>navigate("recepti")}><ChefHat size={19}/> Istraži recepte</Button><Button className="hero-ghost" onClick={()=>navigate("kalendar")}><CalendarDays size={19}/> Kalendar posta</Button></div>
    </div></section>
    <div className="kilim" aria-hidden/>
    <main className="frame main" ref={content} id="sadrzaj">
      {notice&&<div className="notice" role="status">{notice}<Button className="icon" onClick={()=>setNotice("")} aria-label="Zatvori obaveštenje"><X size={17}/></Button></div>}
      <div className="section-heading"><div><p className="eyebrow"><span aria-hidden>✦</span> Posna trpeza</p><h2>{tabs.find(t=>t.key===tab)?.label}</h2></div>
      <Button className="today" onClick={()=>navigate("kalendar")}><CalendarDays size={19}/><span>{dateLong(date)} <strong>{statuses[dateStatus]}</strong></span></Button></div>
      {tab==="recepti"&&<>
        <div className="filter panel">
          <label className="search"><Search size={20}/><input placeholder="Pretraži jela ili sastojke" value={query} onChange={event=>{setQuery(event.target.value);setLimit(12);}}/></label>
          <label className="select"><span className="sr-only">Obrok</span><select value={meal} onChange={event=>{setMeal(event.target.value as Meal|"");setLimit(12);}}><option value="">Svi obroci</option>{meals.map(m=><option key={m}>{m}</option>)}</select></label>
          <Button className={favoritesOnly?"selected":""} onClick={()=>{setFavoritesOnly(!favoritesOnly);setLimit(12);}} aria-pressed={favoritesOnly}><Heart size={18}/> Omiljeni</Button>
          <div className="pills">{["",...rules].map(value=><Button key={value} className={rule===value?"selected":""} aria-pressed={rule===value} onClick={()=>{setRule(value as Rule|"");setLimit(12);}}>{value||"Svi recepti"}</Button>)}</div>
          <label className="check"><input type="checkbox" checked={forDate} onChange={event=>{setForDate(event.target.checked);setLimit(12);}}/> Samo jela za izabrani dan</label>
        </div>
        <p className="count">{matching.length} recepata</p>
        <div className="cards">{matching.slice(0,limit).map(r=>{
          const Icon=r.rule==="Riba"?Fish:r.rule==="Voda"?Droplet:Leaf;
          return <article className="card panel" key={r.id}>
            <div className="card-top"><span className={`category ${r.rule.toLowerCase()}`}><Icon size={17}/>{r.rule}</span><Button className={`icon heart ${inMenu(r)?"liked":""}`} aria-pressed={inMenu(r)} aria-label={`Omiljeni: ${r.name}`} onClick={()=>toggleFavorite(r.id)}><Heart size={21}/></Button></div>
            <h3>{r.name}</h3><p className="recipe-meta"><Clock3 size={16}/>{r.minutes} min <span aria-hidden>·</span> {r.meal}</p>
            <Button className="outline" onClick={()=>openRecipe(r)}>Otvori recept</Button>
          </article>;
        })}</div>
        {!matching.length&&<p className="panel empty">Nema recepata za izabrane filtere.</p>}
        {matching.length>limit&&<div className="more"><Button className="primary" onClick={()=>setLimit(limit+12)}>Prikaži još recepata</Button></div>}
      </>}
      {tab==="kalendar"&&<section className="panel calendar">
        <div className="calendar-title"><Button className="icon" onClick={()=>setDate(rankMonth(-1))} aria-label="Prethodni mesec"><ChevronLeft/></Button><h3>{months[monthDate.getUTCMonth()]} {monthDate.getUTCFullYear()}.</h3><Button className="icon" onClick={()=>setDate(rankMonth(1))} aria-label="Sledeći mesec"><ChevronRight/></Button></div>
        <div className="calendar-grid">{["Pon","Uto","Sre","Čet","Pet","Sub","Ned"].map(value=><span key={value} className="weekday">{value}</span>)}
          {Array.from({length:(monthDate.getUTCDay()+6)%7},(_,index)=><span key={`pad${index}`}/>)}
          {Array.from({length:monthDays},(_,index)=>{const day=shift(monthStart,index);const code=dayRule(day);return <Button key={day} className={`cal-day cal-${code} ${day===date?"chosen":""}`} onClick={()=>setDate(day)} aria-pressed={day===date} aria-label={`${dateLong(day)}, ${statuses[code]}`}><strong>{index+1}</strong><span>{statuses[code]}</span></Button>;})}
        </div>
        <div className="calendar-footer"><p><strong>{dateLong(date)} · {statuses[dateStatus]}</strong></p><Button className="primary" onClick={()=>{setForDate(true);setRule("");setMeal("");setQuery("");setFavoritesOnly(false);setLimit(12);navigate("recepti");}}>Jela za ovaj datum</Button></div>
        <p className="muted">Prikaz za 2026. i 2027. godinu. Dnevne oznake su preuzete iz pravoslavnog kalendara po julijanskom računanju. Lokalna praksa može da se razlikuje.</p>
        <p className="source"><a href={`https://pravoslavni.rs/lat/kalendar/${date.slice(0,4)}/${date.slice(5,7)}/`} target="_blank" rel="noreferrer">Izvor dnevnih oznaka</a> <a href="https://arhiva.spc.rs/sr/hrishtshanski_post_1.html" target="_blank" rel="noreferrer">O postu na sajtu SPC</a></p>
      </section>}
      {(tab==="plan"||tab==="kupovina")&&<>
        <div className="panel filter plan-filter">
          <div className="pills"><Button className={range==="day"?"selected":""} aria-pressed={range==="day"} onClick={()=>setRange("day")}>Dan</Button><Button className={range==="week"?"selected":""} aria-pressed={range==="week"} onClick={()=>setRange("week")}>Nedelja</Button></div>
          <div className="date-controls"><Button className="icon" aria-label="Prethodni period" onClick={()=>setDate(shift(date,range==="week"?-7:-1))}><ChevronLeft/></Button>
          <input aria-label="Izaberi datum" type="date" value={date} min="1900-01-01" max="2099-12-31" onChange={e=>{if(/^\d{4}-\d{2}-\d{2}$/.test(e.target.value))setDate(e.target.value);}}/>
          <Button className="icon" aria-label="Sledeći period" onClick={()=>setDate(shift(date,range==="week"?7:1))}><ChevronRight/></Button></div>
          {tab==="plan"?<Button className="primary" onClick={autoPlan}><ChefHat size={17}/> Popuni prazne obroke</Button>:<Button className="primary" onClick={download} disabled={!products.length}><Download size={17}/> Preuzmi listu</Button>}
        </div>
        {tab==="plan"?<div className="plan-days">{dates.map(value=><article className="panel plan-day" key={value}>
          <div className="plan-title"><h3>{dateLong(value)}</h3><span>{statuses[dayRule(value)]}</span></div>
          <div className="slots">{meals.map(group=>{const entry=data.plan[value]?.[group];const saved=entry&&find(entry.id);
            return <div className="slot" key={group}><h4>{group}</h4>{saved&&entry?
              <div className="slot-actions"><Button className="text-button" onClick={()=>{setDate(value);openRecipe(saved,entry,group);}}>{saved.name} <small>{entry.servings} porcije</small></Button><Button className="icon" aria-label={`Ukloni obrok: ${saved.name}`} onClick={()=>setData(previous=>{const day={...previous.plan[value]};delete day[group];return {...previous,plan:{...previous.plan,[value]:day}};})}><X size={17}/></Button></div>:
              <Button className="outline" onClick={()=>{setDate(value);setForDate(true);setMeal(group);setRule("");setQuery("");setFavoritesOnly(false);setLimit(12);navigate("recepti");}}><Plus size={16}/> Dodaj jelo</Button>}</div>;
          })}</div></article>)}</div>:<div className="panel shopping">
          {products.length?<><p>{products.filter(p=>checked.includes(ingredientKey(p))).length} od {products.length} stavki označeno</p><ul>{products.map(item=>{
            const key=ingredientKey(item);const done=checked.includes(key);
            return <li key={key}><label className={done?"bought":""}><input type="checkbox" checked={done} onChange={()=>setData(previous=>{const list=previous.checked[listKey]??[];return {...previous,checked:{...previous.checked,[listKey]:done?list.filter(x=>x!==key):[...list,key]}};})}/> <span>{item.name}</span> <strong>{quantity.format(item.amount)} {item.unit}</strong></label></li>;
          })}</ul></>:<p>Dodaj obroke u plan da bi se ovde pojavili sastojci.</p>}
          <Button className="outline" onClick={()=>navigate("plan")}>Otvori plan obroka</Button>
        </div>}
      </>}
    </main>
    <footer><div className="frame"><strong>✦ Posna trpeza</strong><span>Plan, omiljeni recepti i lista za kupovinu čuvaju se u ovom pregledaču.</span></div></footer>
    <dialog ref={dialog} onClose={()=>setRecipe(undefined)} aria-labelledby="recipe-title">
      {recipe&&<div className="dialog-inner">
        <div className="dialog-head"><span className={`category ${recipe.rule.toLowerCase()}`}>{recipe.rule} · {recipe.minutes} min</span><Button className="icon" aria-label="Zatvori recept" onClick={()=>setRecipe(undefined)}><X size={22}/></Button></div>
        <h2 id="recipe-title">{recipe.name}</h2>
        <div className="dialog-fields"><label>Porcije<input type="number" min="1" max="30" value={servings} onChange={e=>{const count=e.target.valueAsNumber;if(Number.isInteger(count)&&count>=1&&count<=30)setServings(count);}}/></label></div>
        <h3>Sastojci</h3><ul className="ingredients">{recipe.ingredients.map(i=><li key={i.name}><span>{i.name}</span><strong>{quantity.format(i.amount*servings/recipe.servings)} {i.unit}</strong></li>)}
        {extras.map((i,index)=><li key={index}><span>{i.name}</span><strong>{quantity.format(i.amount)} {i.unit}</strong><Button className="icon" aria-label={`Ukloni ${i.name}`} onClick={()=>setExtras(previous=>previous.filter((_,n)=>n!==index))}><X size={16}/></Button></li>)}</ul>
        <form className="extra-form" onSubmit={addExtra}><label>Sastojak<input name="name" placeholder="Npr. beli luk" required maxLength={65}/></label><label>Količina<input name="amount" type="number" min="0.01" max="99999" step="0.01" required/></label><label>Mera<select name="unit"><option>g</option><option>ml</option><option>kom</option><option>kašika</option><option>kašičica</option></select></label><Button className="outline" type="submit"><Plus size={16}/> Dodaj</Button></form>
        {extras.length>0&&<p className="muted">Pravilo posta proveri za sastojke koje si dodao. Njihova količina važi za ceo obrok.</p>}
        <h3>Priprema</h3><ol className="steps">{recipe.steps.map(step=><li key={step}>{step}</li>)}</ol>
        <a className="video" href={recipe.video} target="_blank" rel="noreferrer"><Youtube size={19}/> {recipe.video.includes("/watch?")?"Pogledaj video na YouTube-u":"Potraži video na YouTube-u"}</a>
        <div className="dialog-fields"><label>Datum<input type="date" min="1900-01-01" max="2099-12-31" value={date} onChange={e=>{if(/^\d{4}-\d{2}-\d{2}$/.test(e.target.value))setDate(e.target.value);}}/></label><label>Obrok<select value={slot} onChange={e=>setSlot(e.target.value as Meal)}>{meals.map(m=><option key={m}>{m}</option>)}</select></label></div>
        {!allowed(date,recipe.rule)&&<p className="muted">Ovo jelo ne odgovara pravilu posta za izabrani datum.</p>}
        <div className="dialog-actions"><Button className="outline" onClick={saveCustom}>Sačuvaj izmene</Button><Button className="primary" onClick={putInPlan} disabled={!allowed(date,recipe.rule)}>{data.plan[date]?.[slot]?"Zameni obrok":"Dodaj u plan"}</Button></div>
      </div>}
    </dialog>
  </>;
}
