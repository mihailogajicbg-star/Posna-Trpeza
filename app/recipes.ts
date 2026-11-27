export type Rule = "Voda" | "Ulje" | "Riba";
type Meal = "Doručak" | "Ručak" | "Večera" | "Desert";
export type Ingredient = { name: string; amount: number; unit: string };
export type Recipe = { id: string; name: string; rule: Rule; meal: Meal; minutes: number; servings: number; ingredients: Ingredient[]; steps: string[]; video: string };
const item = (name: string, amount: number, unit = "g"): Ingredient => ({ name, amount, unit });
const vegetables = [
  ["tikvicama","Tikvice",250,"Iseci tikvice na kockice."],
  ["pečurkama","Šampinjoni",220,"Obriši šampinjone i iseci ih na listiće."],
  ["bundevom","Bundeva",260,"Oljušti bundevu i iseci je na kockice od oko 1 cm."],
  ["paprikom","Crvena paprika",200,"Očisti papriku od semenki i iseci je na trake."],
  ["brokolijem","Brokoli",220,"Razdvoji brokoli na manje cvetove, a stabljiku oljušti i usitni."],
  ["karfiolom","Karfiol",240,"Razdvoji karfiol na sitne cvetove i operi ih."],
  ["šargarepom","Šargarepa",210,"Oljušti šargarepu i iseci je na tanke kolutove."],
  ["patlidžanom","Patlidžan",240,"Iseci patlidžan na kockice od oko 1 cm."],
  ["spanaćem","Spanać",180,"Operi spanać, ocedi ga i grubo naseckaj."],
  ["graškom","Grašak",200,"Izmeri grašak. Zamrznuti grašak može direktno u pripremu."],
] as const;

type Base = { title: string; ingredient: Ingredient; rule: Rule; meal: Meal; minutes: number; prepare: string; finish: string };
const bases: Base[] = [
  {title:"Integralni pirinač",ingredient:item("Integralni pirinač",150),rule:"Voda",meal:"Ručak",minutes:45,prepare:"Isperi pirinač i kuvaj ga poklopljenog u 375 ml vode 35–40 minuta, dok ne omekša.",finish:"Ocedi povrće, pomešaj ga sa pirinčem i začini limunom i peršunom."},
  {title:"Proso",ingredient:item("Proso",140),rule:"Voda",meal:"Doručak",minutes:30,prepare:"Isperi proso pod mlazom vruće vode. Kuvaj ga u 350 ml vode oko 20 minuta, pa ostavi poklopljeno 5 minuta.",finish:"Rastresi proso viljuškom, dodaj povrće, limun i peršun."},
  {title:"Heljda",ingredient:item("Heljda",150),rule:"Voda",meal:"Večera",minutes:30,prepare:"Isperi heljdu i kuvaj je u 300 ml vode oko 18 minuta na tihoj vatri.",finish:"Umešaj povrće u heljdu i ostavi poklopljeno 3 minuta pre služenja."},
  {title:"Palenta",ingredient:item("Palenta",120),rule:"Voda",meal:"Doručak",minutes:25,prepare:"Sipaj palentu u 500 ml ključale vode uz stalno mešanje. Kuvaj prema uputstvu na pakovanju.",finish:"Raspodeli toplu palentu u tanjire, prekrij kuvanim povrćem i pospi peršunom."},
  {title:"Supa od crvenog sočiva",ingredient:item("Crveno sočivo",150),rule:"Voda",meal:"Ručak",minutes:35,prepare:"Isperi sočivo. Kuvaj ga u 650 ml vode 20–25 minuta, dok potpuno ne omekša.",finish:"U sočivo dodaj kuvano povrće, kratko prokuvaj i začini limunom. Po želji izblendaj polovinu supe."},
  {title:"Namaz od leblebija",ingredient:item("Kuvane leblebije",260),rule:"Voda",meal:"Doručak",minutes:25,prepare:"Ocedi i isperi kuvane leblebije. Odvoji 3 kašike vode za blendiranje.",finish:"Izblendaj oceđeno povrće sa leblebijama i limunom. Dodaj rezervisanu vodu kašiku po kašiku do željene gustine."},
  {title:"Salata od belog pasulja",ingredient:item("Kuvani beli pasulj",270),rule:"Ulje",meal:"Večera",minutes:25,prepare:"Ocedi i isperi kuvani pasulj. Ostavi ga na sobnoj temperaturi dok kuvaš povrće.",finish:"Pomešaj pasulj i ohlađeno povrće, pa prelij maslinovim uljem, limunom i peršunom."},
  {title:"Testenina",ingredient:item("Testenina bez jaja",180),rule:"Ulje",meal:"Ručak",minutes:25,prepare:"Skuvaj testeninu u vodi prema uputstvu. Sačuvaj oko 50 ml vode od kuvanja.",finish:"Zagrej ulje, umešaj povrće i testeninu, pa dodaj vodu od kuvanja i mešaj minut."},
  {title:"Ječam",ingredient:item("Ječmena kaša",150),rule:"Ulje",meal:"Ručak",minutes:50,prepare:"Isperi ječam. Kuvaj ga u 450 ml vode 35–45 minuta pa ocedi višak tečnosti.",finish:"Umešaj povrće i ulje u skuvani ječam, pa začini limunom i peršunom."},
  {title:"Kus-kus",ingredient:item("Kus-kus",150),rule:"Ulje",meal:"Večera",minutes:20,prepare:"Prelij kus-kus sa 180 ml ključale vode i ostavi poklopljeno 5 minuta. Rastresi viljuškom.",finish:"Dodaj kuvano oceđeno povrće, maslinovo ulje, limun i peršun."},
  {title:"Krompir pire",ingredient:item("Krompir",400),rule:"Ulje",meal:"Ručak",minutes:35,prepare:"Oljušti krompir, iseci na kocke i kuvaj oko 20 minuta. Sačuvaj malo vode od kuvanja.",finish:"Izgnječi krompir sa uljem i 2 kašike sačuvane vode. Posluži sa povrćem i peršunom."},
  {title:"Kinoa",ingredient:item("Kinoa",150),rule:"Ulje",meal:"Večera",minutes:25,prepare:"Isperi kinou u sitnoj cediljci i kuvaj u 300 ml vode oko 15 minuta. Ostavi poklopljeno 5 minuta.",finish:"Umešaj kuvano povrće, maslinovo ulje, limun i peršun."},
  {title:"Tunjevina",ingredient:item("Tunjevina u sopstvenom soku, oceđena",220),rule:"Riba",meal:"Večera",minutes:20,prepare:"Ocedi tunjevinu i rastresi je viljuškom.",finish:"Spoji tunjevinu i prohlađeno povrće. Začini maslinovim uljem, limunom i peršunom."},
  {title:"Oslić iz rerne",ingredient:item("File oslića",340),rule:"Riba",meal:"Ručak",minutes:30,prepare:"Zagrej rernu na 200 °C. Premaži oslić delom ulja i peci 15–20 minuta do 63 °C u sredini.",finish:"Podeli kuvano povrće na tanjire, dodaj filete i prelij preostalim uljem i limunom."},
  {title:"Skuša iz rerne",ingredient:item("File skuše",340),rule:"Riba",meal:"Ručak",minutes:30,prepare:"Zagrej rernu na 200 °C. Premaži skušu delom ulja i peci 12–18 minuta do 63 °C u sredini.",finish:"Posluži skušu sa kuvanim povrćem, preostalim uljem, limunom i peršunom."},
];

const timing = [5,7,12,6,5,7,10,8,2,6];
const recipes = bases.flatMap((base, number) => vegetables.map(([form, vegetable, weight, cut], index): Recipe => ({
  id: `jelo-${number}-${index}`,
  name: `${base.title} sa ${form}`,
  rule: base.rule, meal: base.meal, minutes: base.minutes, servings: 2,
  ingredients: [base.ingredient,item(vegetable,weight),item("Sok od limuna",15,"ml"),item("Peršun",5),item("So",2),...(base.rule === "Voda" ? [] : [item("Maslinovo ulje",15,"ml")])],
  steps: [base.prepare, cut, `Kuvaj povrće na pari oko ${timing[index]} min, dok ne omekša. Posoli jelo prema ukusu.`,base.finish],
  video: `https://www.youtube.com/results?search_query=${encodeURIComponent(`posni recept ${base.title} sa ${form}`)}`,
})));

recipes.push({
  id:"zito", name:"Žito sa orasima", rule:"Voda", meal:"Desert", minutes:75, servings:4,
  ingredients:[item("Pšenica belija",250),item("Mleveni orasi",130),item("Šećer u prahu",70),item("Vanilin šećer",8)],
  steps:["Potopi pšenicu preko noći. Isperi je i kuvaj u svežoj vodi 60–75 minuta, dok zrna ne omekšaju.","Ocedi pšenicu i ohladi je, pa je usitni u seckalici.","Umešaj orahe, šećer i vanilin šećer. Ohladi pa posluži."],
  video:"https://www.youtube.com/results?search_query=kuvano+zito+sa+orasima+recept",
});
export { recipes };

const traditional: Recipe[] = [
  {id:"sarma",name:"Posna sarma sa orasima",rule:"Ulje",meal:"Ručak",minutes:95,servings:4,
   ingredients:[item("Kiseli kupus, listovi",12,"kom"),item("Pirinač",180),item("Praziluk",220),item("Šargarepa",100),item("Orasi",90),item("Suncokretovo ulje",25,"ml"),item("Aleva paprika",4),item("Lovor",2,"kom")],
   steps:["Isperi listove kupusa i istanji zadebljanu žilu. Ugrej ulje i dinstaj naseckan praziluk i narendanu šargarepu 6 minuta.","Dodaj opran pirinač, papriku i 180 ml vode. Kuvaj dok pirinač ne upije veći deo vode. Umešaj sitno seckane orahe.","Podeli nadev na listove i savij sarme. Poređaj ih u šerpu, dodaj lovor i nalij vodom do ivice sarmi.","Krčkaj poklopljeno oko 65 minuta. Probaj pirinač i produži kuvanje ako je zrnast."],
   video:"https://www.youtube.com/watch?v=YciBTTwyjb4"},
  {id:"prebranac",name:"Prebranac sa crnim lukom",rule:"Ulje",meal:"Ručak",minutes:105,servings:4,
   ingredients:[item("Beli pasulj tetovac",320),item("Crni luk",500),item("Suncokretovo ulje",55,"ml"),item("Aleva paprika",7),item("Lovor",2,"kom"),item("So",6)],
   steps:["Potopi pasulj preko noći. Procedi ga, nalij svežom vodom i kuvaj sa lovorom dok zrna ne omekšaju. Sačuvaj 250 ml vode od kuvanja.","Iseci luk na rebarca i dinstaj ga na ulju 20 minuta. Skloni s vatre i umešaj papriku.","U posudu za pečenje naizmenično rasporedi pasulj i luk. Posoli, dodaj malo sačuvane vode i peci 35 minuta na 190 °C."],
   video:"https://www.youtube.com/results?search_query=prebranac+sa+crnim+lukom+posni+recept"},
  {id:"krompirusa",name:"Posna krompiruša",rule:"Ulje",meal:"Večera",minutes:55,servings:4,
   ingredients:[item("Kore za pitu bez jaja",400),item("Krompir",700),item("Crni luk",150),item("Suncokretovo ulje",55,"ml"),item("Kisela voda",120,"ml"),item("So",6),item("Biber",2)],
   steps:["Narendaj krompir krupno, ocedi višak vode i pomešaj sa sitno seckanim lukom, solju i biberom.","Pomešaj kiselu vodu i ulje. Slaži po dve kore, premaži ih mešavinom i rasporedi nadev uz kraću ivicu.","Uvij rolnice i složi ih u pleh. Premaži ostatkom mešavine i peci 35–40 minuta na 200 °C."],
   video:"https://www.youtube.com/results?search_query=posna+krompirusa+sa+gotovim+korama"},
  {id:"ovsena-jabuka",name:"Ovsena kaša sa jabukom i cimetom",rule:"Voda",meal:"Doručak",minutes:15,servings:2,
   ingredients:[item("Ovsene pahuljice",100),item("Jabuka",180),item("Voda",340,"ml"),item("Cimet",2),item("Suvo grožđe",30)],
   steps:["Zagrej vodu, dodaj ovsene pahuljice i kuvaj uz mešanje 5 minuta.","Narendaj jabuku, umešaj je sa suvim grožđem i kuvaj još 3 minuta.","Skloni sa vatre, dodaj cimet i ostavi poklopljeno 2 minuta."],
   video:"https://www.youtube.com/results?search_query=ovsena+kasa+sa+jabukom+cimetom+na+vodi"},
  {id:"kompot",name:"Kompot od suvih šljiva i jabuka",rule:"Voda",meal:"Desert",minutes:30,servings:4,
   ingredients:[item("Suve šljive bez koštica",150),item("Jabuka",300),item("Voda",850,"ml"),item("Cimet u štapiću",1,"kom")],
   steps:["Isperi suve šljive. Očisti jabuke i iseci ih na kriške.","Stavi šljive i cimet u vodu i kuvaj 10 minuta nakon ključanja.","Dodaj jabuke i kuvaj još 10–12 minuta. Izvadi cimet i posluži toplo ili rashlađeno."],
   video:"https://www.youtube.com/results?search_query=kompot+od+suvih+sljiva+i+jabuka"},
  {id:"salata-kupus",name:"Salata od kiselog kupusa i paprike",rule:"Voda",meal:"Večera",minutes:10,servings:2,
   ingredients:[item("Kiseli kupus",320),item("Slatka aleva paprika",3),item("Beli luk",1,"kom"),item("Kim",1)],
   steps:["Probaj kupus i kratko ga isperi ako je previše slan. Dobro ga ocedi i iseci na tanke trake.","Usitni čen belog luka i pomešaj ga sa kupusom, paprikom i kimom.","Ostavi salatu nekoliko minuta pre serviranja."],
   video:"https://www.youtube.com/results?search_query=salata+od+kiselog+kupusa+na+vodi"},
];
recipes.unshift(...traditional);
