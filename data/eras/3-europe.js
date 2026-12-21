// Later eras for Europe / NATO. A string reuses that template from the era before.
const { S, base, heavy, light, para, air, arty, sf, garrison, C, x, AT, RC } = require("../h");
const CA = (a, b) => [...x(a[0], a[1]), ...x(b[0], b[1])];

module.exports = {
pl:[
 {from:2000,label:"New NATO member",sum:"Warsaw Pact equipment in a NATO army: T-72, PT-91, BWP-1 and 2S1."},
 {from:2008,label:"Professional army",sum:"Conscription ends in 2009. Rosomak 8x8 vehicles from 2004, Leopard 2A4 from 2002, Afghanistan deployments.",T:[
  {id:"zmech",name:"Brygada Zmechanizowana",eg:"Mechanised brigades on Rosomak (e.g. 12th, 17th, 21st) and BWP-1.",
   cols:[C("Mechanised battalion","Rosomak",x("APC",4),AT),C("Mechanised battalion","Rosomak",x("APC",4),AT),C("Mechanised battalion","BWP-1",x("IFV",4),AT),C("Tank battalion","PT-91",x("MBT",4),RC),C("Artillery battalion","2S1",x("SPA",3))],sup:heavy()},
  {id:"panc",name:"Brygada Pancerna",eg:"10th and 34th Armoured Cavalry Brigades with Leopard 2A4.",
   cols:[C("Tank battalion","Leopard 2A4",x("MBT",4),RC),C("Tank battalion","Leopard 2A4",x("MBT",4),RC),C("Mechanised battalion","BWP-1",x("IFV",4),AT),C("Artillery battalion","2S1",x("SPA",3))],sup:heavy()},
  "des","kp","pod","obw","art","grom"]},
 {from:2018,label:"Territorial Defence and new divisions",sum:"18th Mechanised Division forms in 2018, Territorial Defence Force brigades in every province from 2017, Krab howitzers and Homar rockets.",T:[
  "zmech",
  {id:"panc",name:"Brygada Pancerna",eg:"Leopard 2PL and 2A5, BWP-1, Krab.",
   cols:[C("Tank battalion","Leopard 2PL",x("MBT",4),RC),C("Tank battalion","Leopard 2A5",x("MBT",4),RC),C("Mechanised battalion","BWP-1",x("IFV",4),AT),C("Artillery battalion","AHS Krab",x("SPA",3))],sup:heavy()},
  "des","kp","pod","obw",
  {id:"wot",name:"Brygada Obrony Terytorialnej",eg:"Territorial Defence Force brigades, one per province.",
   cols:[C("Light infantry battalion","",x("LI",4),AT),C("Light infantry battalion","",x("LI",4)),C("Light infantry battalion","",x("LI",4))],sup:garrison()},
  {id:"art",name:"Brygada Artylerii",eg:"Krab and the first HIMARS (Homar-A, from 2023).",
   cols:[C("Rocket battalion","WR-40 / Homar",x("MLRS",3)),C("Howitzer battalion","AHS Krab",x("SPA",4)),C("Air defense","Poprad",x("SAM",2))],sup:arty()},
  "grom"]},
 {from:2023,label:"Europe's largest land army",plan:1,sum:"After 2022: K2 and M1A2 tanks, K9 and Krab guns, Homar-A and Homar-K rockets, Borsuk IFVs and AH-64E Apaches by 2028. New divisions toward 300,000 soldiers. Later parts are planned.",T:[
  {id:"zmech",name:"Brygada Zmechanizowana",eg:"Borsuk tracked IFV, Rosomak, K2 and Krab (Borsuk planned).",
   cols:[C("Mechanised battalion","Borsuk",x("IFV",4),AT),C("Mechanised battalion","Rosomak",x("APC",4),AT),C("Mechanised battalion","Rosomak",x("APC",4),AT),C("Tank battalion","K2",x("MBT",4),RC),C("Artillery battalion","Krab / K9",x("SPA",3))],sup:heavy()},
  {id:"panc",name:"Brygada Pancerna",eg:"M1A2 SEPv3 Abrams brigades of the 18th Division, and K2.",
   cols:[C("Tank battalion","M1A2 SEPv3",x("MBT",4),RC),C("Tank battalion","M1A2 SEPv3",x("MBT",4),RC),C("Tank battalion","K2",x("MBT",4),RC),C("Mechanised battalion","BWP-1 / Borsuk",x("IFV",4),AT),C("Artillery battalion","K9PL",x("SPA",3))],sup:heavy()},
  "des",
  {id:"kp",name:"25 Brygada Kawalerii Powietrznej",eg:"Air cavalry with AH-64E Apaches (planned from 2028).",
   cols:[C("Air assault battalion","",x("AAI",4),AT),C("Air assault battalion","",x("AAI",4),AT),C("Attack helicopters","AH-64E",x("AH",3)),C("Attack helicopters","AH-64E",x("AH",3))],sup:air()},
  "pod","obw","wot",
  {id:"art",name:"Brygada Artylerii",eg:"Homar-A (HIMARS) and Homar-K (Chunmoo) rocket brigades.",
   cols:[C("Rocket battalion","Homar-K",x("MLRS",4)),C("Rocket battalion","Homar-A",x("MLRS",4)),C("Howitzer battalion","K9PL",x("SPA",4)),C("Air defense","Narew / Pilica+",x("SAM",3))],sup:arty()},
  "grom"]}
],

it:[
 {from:2000,label:"Professional transition",sum:"Conscription ends in 2005. Ariete tanks and Centauro destroyers; peacekeeping in the Balkans."},
 {from:2010,label:"Freccia and Lince",sum:"Freccia 8x8 IFVs, Lince light vehicles and PzH 2000 howitzers. Afghanistan and Lebanon. The airmobile brigade becomes Friuli with Mangusta.",T:[
  "cor",
  {id:"mec",name:"Brigata Meccanizzata",eg:"Pinerolo, Aosta, Sassari and Garibaldi Brigades with Freccia.",
   cols:[C("Bersaglieri","Freccia",x("IFV",4),AT),C("Infantry","Freccia",x("IFV",4),AT),C("Cavalry","Centauro",x("REC",4)),C("Infantry","VCC-1 / Lince",x("APC",4),AT),C("Artillery","PzH 2000",x("SPA",3))],sup:base()},
  "alp","fol","fri","sm",
  {id:"art",name:"Brigata Artiglieria",eg:"MLRS (upgraded), PzH 2000 and FH70.",
   cols:[C("Rocket regiment","MLRS",x("MLRS",4)),C("Heavy regiment","PzH 2000",x("SPA",4)),C("Air defense","SAMP/T / Stinger",x("SAM",2))],sup:arty()},
  "sf"]},
 {from:2025,label:"Centauro II and new armour",plan:1,sum:"Centauro II destroyers, upgraded Ariete and the Leonardo–Rheinmetall tanks and IFVs planned for the 2030s. Shown as planned.",T:[
  {id:"cor",name:"Brigata Corazzata",eg:"Ariete upgrade and, later, the new Leonardo–Rheinmetall tank and Lynx IFV (planned).",
   cols:[C("Tank regiment","Ariete AMV",x("MBT",4),RC),C("Tank regiment","Ariete AMV",x("MBT",4),RC),C("Bersaglieri","Dardo / Lynx",x("IFV",4),AT),C("Artillery regiment","PzH 2000",x("SPA",3))],sup:heavy()},
  {id:"mec",name:"Brigata Meccanizzata",eg:"Freccia with Centauro II cavalry.",
   cols:[C("Bersaglieri","Freccia",x("IFV",4),AT),C("Infantry","Freccia",x("IFV",4),AT),C("Cavalry","Centauro II",x("REC",4)),C("Infantry","Lince 2",x("MOT",4),AT),C("Artillery","PzH 2000",x("SPA",3))],sup:base()},
  "alp","fol","fri","sm","art","sf"]}
],

es:[
 {from:2000,label:"Professional army",sum:"Conscription ends in 2001. Many small brigades with Leopard 2A4, M60A3 and M113."},
 {from:2008,label:"Leopardo and Pizarro",sum:"Leopard 2E tanks (from 2003) and Pizarro IFVs. Lebanon and Afghanistan deployments.",T:[
  {id:"acz",name:"Brigada Acorazada XII",eg:"Guadarrama Brigade with Leopard 2E and Pizarro.",
   cols:[C("Tank battalion","Leopard 2E",x("MBT",4),RC),C("Tank battalion","Leopard 2E",x("MBT",4),RC),C("Mechanised battalion","Pizarro",x("IFV",4),AT),C("Artillery group","M109A5",x("SPA",3))],sup:heavy()},
  {id:"mec",name:"Brigada Mecanizada",eg:"X and XI Brigades: Pizarro, M113 and Leopard 2A4.",
   cols:[C("Mechanised battalion","Pizarro",x("IFV",4),AT),C("Mechanised battalion","M113",x("APC",4),AT),C("Tank battalion","Leopard 2A4",x("MBT",4),RC),C("Artillery group","M109A5",x("SPA",3))],sup:base()},
  "cab","bri","leg","mon","tea","ceu",
  {id:"fam",name:"FAMET Attack Helicopters",eg:"Tigre HAD (from 2007) and BO-105.",
   cols:[C("Attack helicopters","Tigre HAD",x("AH",3)),C("Attack helicopters","BO-105",x("AH",2)),C("Air assault infantry","NH90 / Cougar",x("AAI",2))],sup:air()},
  "moe"]},
 {from:2016,label:"Multipurpose brigades",sum:"Brigadas Orgánicas Polivalentes: each brigade mixes tracked, wheeled and light units. Dragón 8x8 from 2024.",T:[
  {id:"bop",name:"Brigada Polivalente",eg:"X Guzmán el Bueno, XI Extremadura and XII Guadarrama: Leopard 2E, Pizarro, VAMTAC.",
   cols:[C("Tank battalion","Leopard 2E",x("MBT",4),RC),C("Mechanised battalion","Pizarro",x("IFV",4),AT),C("Protected infantry","BMR / RG-31",x("APC",4),AT),C("Cavalry group","VEC",x("REC",3)),C("Artillery group","M109A5",x("SPA",3))],sup:heavy()},
  "bri",
  {id:"leg",name:"Brigada de la Legión",eg:"Legion brigade as a multipurpose brigade with Centauro and BMR.",
   cols:[C("Bandera","BMR",x("APC",4),AT),C("Bandera","BMR",x("APC",4),AT),C("Bandera","VAMTAC",x("MOT",4),AT),C("Cavalry group","Centauro",x("REC",3)),C("Artillery group","L118",x("ART",3))],sup:base()},
  "mon","tea","ceu","fam","moe"]},
 {from:2025,label:"Dragón",plan:1,sum:"The Dragón 8x8 replaces the BMR and VEC, Leopard 2E is modernised, and SILAM rockets are bought. Shown as planned to 2030.",T:[
  {id:"bop",name:"Brigada Polivalente",eg:"Leopard 2E, Pizarro and Dragón (planned).",
   cols:[C("Tank battalion","Leopard 2E",x("MBT",4),RC),C("Mechanised battalion","Pizarro",x("IFV",4),AT),C("Wheeled infantry","Dragón",x("APC",4),AT),C("Cavalry group","Dragón",x("REC",3)),C("Artillery group","M109A5",x("SPA",3))],sup:heavy()},
  "bri",
  {id:"leg",name:"Brigada de la Legión",eg:"Legion on Dragón 8x8 (planned).",
   cols:[C("Bandera","Dragón",x("APC",4),AT),C("Bandera","Dragón",x("APC",4),AT),C("Bandera","VAMTAC",x("MOT",4),AT),C("Cavalry group","Dragón",x("REC",3)),C("Artillery group","L118",x("ART",3))],sup:base()},
  "mon","tea","ceu","fam",
  {id:"silam",name:"Regimiento de Artillería Lanzacohetes",eg:"SILAM rocket launchers (planned).",
   cols:[C("Rocket group","SILAM",x("MLRS",4)),C("Gun group","M109A5",x("SPA",3))],sup:arty()},
  "moe"]}
],

nl:[
 {from:2000,label:"Mechanised brigades",sum:"Two mechanised brigades with Leopard 2A5 and YPR-765, and the airmobile brigade."},
 {from:2011,label:"No more tanks",sum:"2011 cuts scrap the Leopard tanks. CV90 IFVs, Boxer, Fennek and Bushmaster. Afghanistan and Mali.",T:[
  {id:"mech",name:"Gemechaniseerde Brigade",eg:"13 and 43 Mechanised Brigades with CV90 and Bushmaster; no tanks.",
   cols:[C("Armoured infantry","CV90",x("IFV",4),AT),C("Armoured infantry","CV90",x("IFV",4),AT),C("Wheeled infantry","Bushmaster",x("MOT",4),AT),C("Recon","Fennek",x("REC",3)),C("Artillery","PzH 2000",x("SPA",3))],sup:heavy()},
  {id:"lmb",name:"11 Luchtmobiele Brigade",eg:"Airmobile brigade, now with Bushmaster and Fennek.",
   cols:[C("Airmobile battalion","11 Inf Bat",x("AAI",4),AT),C("Airmobile battalion","12 Inf Bat",x("AAI",4),AT),C("Airmobile battalion","13 Inf Bat",x("AAI",4),AT),C("Artillery","120mm mortar",x("ART",2))],sup:light()},
  "hel","km","kct"]},
 {from:2016,label:"German integration",sum:"Dutch brigades join German divisions: 11 Airmobile under Division Schnelle Kräfte, 43 Mech under 1. Panzerdivision with a Dutch tank company in PzBtl 414.",T:[
  {id:"mech",name:"43 Gemechaniseerde Brigade",eg:"Under 1. Panzerdivision, with German-Dutch Panzerbataillon 414.",
   cols:[C("Armoured infantry","CV90",x("IFV",4),AT),C("Armoured infantry","CV90",x("IFV",4),AT),C("Panzerbataillon 414","Leopard 2A6",x("MBT",4),RC),C("Recon","Fennek",x("REC",3)),C("Artillery","PzH 2000",x("SPA",3))],sup:heavy()},
  {id:"mot",name:"13 Lichte Brigade",eg:"13 Light Brigade (2019) on Boxer and Bushmaster.",
   cols:[C("Wheeled infantry","Boxer",x("APC",4),AT),C("Wheeled infantry","Bushmaster",x("MOT",4),AT),C("Recon","Fennek",x("REC",3)),C("Artillery","",x("ART",2))],sup:base()},
  "lmb","hel","km","kct"]},
 {from:2025,label:"Tanks return",plan:1,sum:"Announced in 2025: the Netherlands buys Leopard 2A8 tanks again for its own tank battalion, plus PULS rockets and more CV90s. Shown as planned to 2030.",T:[
  {id:"mech",name:"43 Gemechaniseerde Brigade",eg:"CV90 MLU and a Dutch Leopard 2A8 tank battalion (planned).",
   cols:[C("Armoured infantry","CV90 MLU",x("IFV",4),AT),C("Armoured infantry","CV90 MLU",x("IFV",4),AT),C("Tank battalion","Leopard 2A8",x("MBT",4),RC),C("Recon","Fennek / CV90",x("REC",3)),C("Artillery","PzH 2000",x("SPA",3))],sup:heavy()},
  "mot","lmb","hel","km",
  {id:"puls",name:"Raketartillerie",eg:"PULS rocket launchers (ordered 2023).",
   cols:[C("Rocket battery","PULS",x("MLRS",4)),C("Air defense","Skyranger / NASAMS",x("SAM",3))],sup:arty()},
  "kct"]}
],

ua:[
 {from:2000,label:"Post-Soviet cuts",sum:"A shrinking Soviet-era army of mechanised regiments, many at cadre strength."},
 {from:2014,label:"War in Donbas",sum:"After Crimea and the Donbas war: mechanised brigades rebuilt, volunteer and territorial defense battalions, National Guard brigades, Marines re-formed after leaving Crimea.",T:[
  {id:"mech",name:"Mechanised Brigade",eg:"E.g. 24th, 28th, 53rd, 72nd, 92nd, 93rd Brigades. BMP-2, T-64BV, 2S1.",
   cols:[C("Mechanised battalion","BMP-2",x("IFV",4),AT),C("Mechanised battalion","BMP-2",x("IFV",4),AT),C("Mechanised battalion","BTR-70",x("APC",4),AT),C("Tank battalion","T-64BV",x("MBT",4),RC),C("Artillery","2S1 / BM-21",["SPA","SPA","SPA","MLRS"])],sup:heavy()},
  {id:"tank",name:"Tank Brigade",eg:"1st and 17th Tank Brigades. T-64BV and T-64BM Bulat.",
   cols:[C("Tank battalion","T-64BV",x("MBT",4),RC),C("Tank battalion","T-64BV",x("MBT",4),RC),C("Tank battalion","T-64BM",x("MBT",4),RC),C("Mechanised battalion","BMP-2",x("IFV",4),AT),C("Artillery","2S3",x("SPA",3))],sup:heavy()},
  {id:"aem",name:"Air Assault Brigade",eg:"25th, 45th, 46th, 79th, 80th, 81st and 95th Brigades of the Air Assault Forces.",
   cols:[C("Air assault battalion","BMD / BTR",x("AAI",4),AT),C("Air assault battalion","",x("AAI",4),AT),C("Air assault battalion","",x("AAI",4),AT),C("Tank company","T-80BV",x("MBT",2)),C("Artillery","D-30",x("ART",3))],sup:light()},
  {id:"mar",name:"Marine Brigade",eg:"36th Marine Brigade (2015) in Mykolaiv.",
   cols:[C("Marine battalion","",x("MAR",4),AT),C("Marine battalion","",x("MAR",4),AT),C("Tanks","T-80BV",x("MBT",3)),C("Artillery","2S1",x("SPA",3))],sup:base()},
  {id:"tdb",name:"Territorial Defense Battalion",eg:"Volunteer and territorial battalions (Aidar, Donbas, Azov and others, later absorbed into the army and National Guard).",
   cols:[C("Volunteer battalion","",x("LI",4)),C("Volunteer battalion","",x("LI",3))],sup:garrison()},
  "art","spn"]},
 {from:2022,label:"Full-scale war",sum:"Russia invades in February 2022. Dozens of new brigades with Western equipment, Territorial Defense Forces in every region, HIMARS and drones everywhere.",T:[
  "mech",
  {id:"west",name:"Western-Equipped Mechanised Brigade",eg:"E.g. 47th (M2 Bradley, Leopard 2A6), 33rd (Leopard 2A4), 21st (Stryker), 82nd Air Assault (Challenger 2).",
   cols:[C("Mechanised battalion","M2A2 Bradley",x("IFV",4),AT),C("Mechanised battalion","M2A2 Bradley",x("IFV",4),AT),C("Mechanised battalion","M113 / Stryker",x("APC",4),AT),C("Tank battalion","Leopard 2 / M1A1",x("MBT",4),RC),C("Artillery","M109 / PzH 2000",x("SPA",3))],sup:heavy()},
  "tank","aem","mar",
  {id:"tdb",name:"Territorial Defense Brigade",eg:"One per region, Territorial Defense Forces (2022).",
   cols:[C("TDF battalion","",x("LI",4),AT),C("TDF battalion","",x("LI",4)),C("TDF battalion","",x("LI",4)),C("Mortars","",x("ART",2))],sup:garrison()},
  {id:"art",name:"Artillery Brigade",eg:"HIMARS, M270, PzH 2000, Krab, Caesar, Bohdana and old Soviet guns.",
   cols:[C("Rocket battalion","HIMARS / M270",x("MLRS",4)),C("Rocket battalion","BM-21 / BM-27",x("MLRS",3)),C("Howitzer battalion","PzH 2000 / Krab",x("SPA",4)),C("Howitzer battalion","Bohdana / M777",x("ART",3)),C("Air defense","Gepard",x("SAM",2))],sup:arty()},
  {id:"aslt",name:"Assault Brigade",eg:"Offensive Guard and assault brigades (3rd Assault, 5th Assault and others).",
   cols:[C("Assault battalion","",x("APC",4),AT),C("Assault battalion","",x("LI",4),AT),C("Assault battalion","",x("LI",4),AT),C("Tank battalion","T-64 / T-72",x("MBT",3)),C("Artillery","",x("SPA",3))],sup:base()},
  {id:"spn",name:"Special Operations Forces",eg:"SSO regiments and the HUR intelligence units.",
   cols:[C("SSO regiment","",x("SF",3)),C("HUR unit","",x("SF",3))],sup:sf()}]},
 {from:2025,label:"Army corps",sum:"From 2025 brigades are grouped into army corps, and the Unmanned Systems Forces become a separate branch. Assault regiments form. What happens after any ceasefire is unknown.",T:[
  "mech","west","tank","aem","mar","tdb","art",
  {id:"aslt",name:"Assault Regiment",eg:"Assault regiments formed from the best assault battalions in 2025.",
   cols:[C("Assault battalion","",x("APC",4),AT),C("Assault battalion","",x("LI",4),AT),C("Assault battalion","",x("LI",4),AT),C("Tanks","",x("MBT",2)),C("Artillery","",x("SPA",2))],sup:base()},
  {id:"usf",name:"Unmanned Systems Brigade",eg:"Unmanned Systems Forces (2024): drone brigades and regiments such as Magyar's Birds.",
   cols:[C("Drone battalion","",x("SF",2)),C("Recon battalion","",x("REC",3)),C("Strike battalion","",x("MLRS",2))],
   note:"Millennium Dawn has no drone battalion here, so the brigade is shown with Special Forces, recon and rockets as stand-ins.",sup:[S("@RC"),S("Communications Company"),S("Combat Service Support Battalion")]},
  "spn"]}
]
};
