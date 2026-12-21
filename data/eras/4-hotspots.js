// Later eras for the hotspots. A string reuses that template from the era before.
const { S, base, heavy, light, para, air, arty, sf, garrison, C, x, AT, RC } = require("../h");
const CA = (a, b) => [...x(a[0], a[1]), ...x(b[0], b[1])];

module.exports = {
sy:[
 {from:2000,label:"Hafez to Bashar",sum:"Bashar al-Assad takes over in July 2000. Soviet-style divisions; troops still in Lebanon."},
 {from:2005,label:"Out of Lebanon",sum:"Syrian troops leave Lebanon in 2005. T-72 upgrades and new Russian anti-tank weapons; the army is otherwise the same.",T:[
  "arm","mech","rg","sf","inf","ad"]},
 {from:2012,label:"Civil war",sum:"The army splits and shrinks. Loyalist militias (National Defence Forces), the 4th Armored Division and the Tiger Forces carry the fighting, with Hezbollah and Iranian help.",T:[
  {id:"arm",name:"4th Division Brigade",eg:"Maher al-Assad's 4th Armored Division, the regime's best-equipped force.",
   cols:[C("Tank battalion","T-72",x("MBT",3),RC),C("Tank battalion","T-72 / T-62",x("MBT",3),RC),C("Mechanized battalion","BMP-1",x("IFV",3),AT),C("Infantry battalion","",x("MOT",4),AT),C("Artillery","2S1 / BM-21",["SPA","SPA","MLRS"])],sup:base()},
  "rg",
  {id:"tig",name:"Tiger Forces",eg:"Suheil al-Hassan's Tiger Forces: shock troops moved from front to front.",
   cols:[C("Assault battalion","",x("MOT",4),AT),C("Assault battalion","",x("MOT",4),AT),C("Tanks","T-72 / T-62",x("MBT",3)),C("Fire support","",["ART","MLRS"])],sup:base()},
  {id:"ndf",name:"National Defence Forces",eg:"Local loyalist militias. Cheap garrisons for cities.",
   cols:[C("Militia battalion","",x("MIL",4),RC),C("Militia battalion","",x("MIL",3),AT),C("Technicals","",x("MMIL",2))],sup:garrison()},
  "sf",
  {id:"hzb",name:"Allied Militia (Hezbollah / Iran)",eg:"Hezbollah, Fatemiyoun and other foreign Shia militias fighting for the government.",
   cols:[C("Hezbollah","",x("LI",4),AT),C("Foreign militia","",x("MIL",4),AT),C("Rockets","",x("MLRS",2))],sup:light()},
  "ad"]},
 {from:2016,label:"Russian intervention",sum:"Russia arrives in September 2015 and builds the 5th Assault Corps (2016). Aleppo is retaken. T-90 and T-62M tanks from Russia.",T:[
  {id:"c5",name:"5th Corps Brigade",eg:"Russian-trained 5th Assault Corps brigades. T-62M and T-90.",
   cols:[C("Assault battalion","",x("MOT",4),AT),C("Assault battalion","",x("MOT",4),AT),C("Tank battalion","T-62M / T-90",x("MBT",3)),C("Artillery","D-30 / BM-21",["ART","ART","MLRS"])],sup:base()},
  "arm","rg","tig","ndf","sf","hzb","ad"]},
 {from:2025,label:"New Syrian Army",plan:1,sum:"Assad falls in December 2024. The new government builds an army from Hayat Tahrir al-Sham and allied factions, with little heavy equipment left after Israeli strikes. Shown as planned to 2030.",T:[
  {id:"nsa",name:"New Army Division Brigade",eg:"Former HTS and opposition factions merged into the new Ministry of Defense divisions.",
   cols:[C("Infantry battalion","",x("MOT",4),AT),C("Infantry battalion","",x("MOT",4),AT),C("Infantry battalion","",x("LI",4)),C("Tanks","Captured T-72 / T-55",x("MBT",2)),C("Fire support","",["ART","MLRS"])],sup:base()},
  {id:"elite",name:"Red Bands Brigade",eg:"Former HTS elite assault units.",
   cols:[C("Assault battalion","",x("SF",3)),C("Assault battalion","",x("MOT",4),AT)],sup:light()},
  {id:"loc",name:"Local Security Forces",eg:"General Security and provincial forces. Cheap garrisons.",
   cols:[C("Security battalion","",x("LI",4)),C("Security battalion","",x("LI",3))],sup:garrison()},
  {id:"sdf",name:"Integrated SDF Brigade",eg:"Kurdish-led SDF units being merged into the army under the 2025 agreement (planned).",
   cols:[C("Infantry battalion","",x("MOT",4),AT),C("Infantry battalion","",x("MOT",4)),C("Technicals","",x("REC",2))],sup:light()}]}
],

iq:[
 {from:2000,label:"Saddam's Iraq",sum:"Republican Guard and regular army under sanctions. No-fly zones in the north and south."},
 {from:2005,label:"New Iraqi Army",sum:"Saddam's army is dissolved in 2003. The new army is light motorized infantry trained by the coalition, with old T-72s and BMPs given by allies.",T:[
  {id:"ia",name:"Iraqi Army Infantry Brigade",eg:"Coalition-trained brigades on Humvees and pickups.",
   cols:[C("Infantry battalion","HMMWV",x("MOT",4),AT),C("Infantry battalion","HMMWV",x("MOT",4),AT),C("Infantry battalion","",x("MOT",4)),C("Mortars","120mm",x("ART",2))],sup:light()},
  {id:"mech",name:"9th Armored Division Brigade",eg:"Iraq's only armored division, on donated T-72 and BMP-1, then M1A1M from 2010.",
   cols:[C("Tank battalion","T-72 / M1A1M",x("MBT",3),RC),C("Mechanized battalion","BMP-1 / M113",x("IFV",3),AT),C("Mechanized battalion","M113",x("APC",3),AT),C("Artillery","",x("ART",2))],sup:base()},
  {id:"cts",name:"Counter Terrorism Service",eg:"The Golden Division (ISOF), trained by US special forces.",
   cols:[C("ISOF battalion","",x("SF",3)),C("ISOF battalion","",x("SF",3)),C("Commando battalion","Humvee",x("MOT",4),AT)],sup:sf()},
  {id:"pol",name:"Federal Police Division",eg:"Paramilitary federal police for city security.",
   cols:[C("Police battalion","",x("MPM",4),RC),C("Police battalion","",x("MPM",3))],sup:garrison()},
  {id:"pesh",name:"Peshmerga Brigade",eg:"Kurdistan Regional Government forces in the north.",
   cols:[C("Peshmerga battalion","T-55",x("MTN",4),["@AT","Tank Platoon"]),C("Peshmerga battalion","Guns",x("MTN",4),["Artillery Platoon","Mortar Battery"])],sup:light()}]},
 {from:2014,label:"War against ISIS",sum:"Mosul falls in June 2014. The army is rebuilt with M1A1, T-90S and Abrams training; the Popular Mobilization Forces (PMF) form; Mosul is retaken in 2017.",T:[
  {id:"ia",name:"Iraqi Army Infantry Brigade",eg:"Rebuilt brigades with MRAPs and Humvees.",
   cols:[C("Infantry battalion","MRAP / HMMWV",x("MOT",4),AT),C("Infantry battalion","MRAP / HMMWV",x("MOT",4),AT),C("Infantry battalion","",x("MOT",4),AT),C("Artillery","M198 / D-30",x("ART",3))],sup:light()},
  {id:"mech",name:"9th Armored Division Brigade",eg:"M1A1M and T-90S (from 2018), BMP-1 and M113.",
   cols:[C("Tank battalion","M1A1M",x("MBT",3),RC),C("Tank battalion","T-90S",x("MBT",3),RC),C("Mechanized battalion","BMP-1 / M113",x("IFV",3),AT),C("Artillery","M109A5",x("SPA",3))],sup:base()},
  "cts","pol",
  {id:"pmf",name:"Popular Mobilization Brigade",eg:"PMF brigades (Badr, Kataib Hezbollah, Asa'ib Ahl al-Haq and others).",
   cols:[C("PMF battalion","",x("MIL",4),AT),C("PMF battalion","",x("MIL",4),["Artillery Platoon"]),C("PMF battalion","Technicals",x("MMIL",4),RC),C("Rockets","",x("MLRS",2))],sup:light()},
  "pesh"]},
 {from:2020,label:"Rebuilt army",sum:"After ISIS: a smaller but better army, the PMF made a permanent state force, and US combat troops leave in 2021.",T:[
  "ia","mech","cts","pol","pmf",
  {id:"pesh",name:"Peshmerga Brigade",eg:"Unified Peshmerga brigades of the Ministry of Peshmerga, reformed with US help.",
   cols:[C("Peshmerga battalion","",x("MTN",4),AT),C("Peshmerga battalion","",x("MTN",4),AT),C("Peshmerga battalion","",x("MTN",4)),C("Artillery","",x("ART",2))],sup:light()},
  {id:"avn",name:"Army Aviation",eg:"Mi-28NE, Mi-35M and Bell 407 armed helicopters.",
   cols:[C("Attack helicopters","Mi-28NE",x("AH",3)),C("Attack helicopters","Mi-35M",x("AH",2)),C("Air assault","Mi-17",x("AAI",2))],sup:air()}]}
],

sa:[
 {from:2000,label:"Gulf War army",sum:"Modern American and French equipment bought after 1991, in two separate forces: the army and the National Guard."},
 {from:2015,label:"Yemen war",sum:"Operation Decisive Storm from March 2015. M1A2S tanks, LAV-6 for the National Guard, AH-64D/E and border defense on the Yemen frontier.",T:[
  {id:"arm",name:"Armored Brigade",eg:"M1A2S Abrams and M2A2 Bradley.",
   cols:[C("Tank battalion","M1A2S",x("MBT",4),RC),C("Tank battalion","M1A2S",x("MBT",4),RC),C("Mechanized battalion","M2A2",x("IFV",4),AT),C("Artillery battalion","M109A5 / CAESAR",x("SPA",3))],sup:heavy()},
  "mech",
  {id:"sang",name:"National Guard Mechanized Brigade",eg:"SANG brigades on LAV-6 and LAV-25.",
   cols:[C("Mechanized battalion","LAV-6",x("APC",4),AT),C("Mechanized battalion","LAV-6",x("APC",4),AT),C("Mechanized battalion","LAV-25",x("APC",4),AT),C("Artillery battalion","CAESAR",x("SPA",3))],sup:base()},
  {id:"inf",name:"Border Infantry Brigade",eg:"Infantry on the Yemen border, with Sudanese and Yemeni allies.",
   cols:[C("Infantry battalion","",x("MOT",4),AT),C("Infantry battalion","",x("MOT",4),AT),C("Infantry battalion","",x("MOT",4)),C("Artillery battalion","",x("ART",3))],sup:light()},
  "abn","rg",
  {id:"avn",name:"Army Aviation",eg:"AH-64D/E Apaches and AH-6i for the National Guard.",
   cols:[C("Attack helicopters","AH-64E",x("AH",3)),C("Attack helicopters","AH-64D",x("AH",3)),C("Air assault","UH-60",x("AAI",2))],sup:air()},
  "art"]},
 {from:2025,label:"Vision 2030",plan:1,sum:"Local production under Vision 2030 (SAMI), more K9 and CAESAR guns and new air defense. Shown as planned to 2030.",T:[
  "arm","mech","sang","inf","abn","rg","avn",
  {id:"art",name:"Artillery Brigade",eg:"ASTROS, K239 Chunmoo and K9 Thunder (planned).",
   cols:[C("Rocket battalion","ASTROS II",x("MLRS",4)),C("Rocket battalion","Chunmoo",x("MLRS",3)),C("Gun battalion","K9 / CAESAR",x("SPA",3)),C("Air defense","",x("SAM",2))],sup:arty()}]}
],

kp:[
 {from:2000,label:"After the famine",sum:"Huge, poorly supplied army after the 1990s famine, under Kim Jong Il's military-first policy."},
 {from:2010,label:"Pokpung-ho and long-range rockets",sum:"Pokpung-ho tanks, new 300mm KN-09 rockets and more light infantry and sniper brigades under Kim Jong Un.",T:[
  "inf",
  {id:"mech",name:"Mechanized Brigade",eg:"Mechanized corps brigades with Pokpung-ho and VTT-323.",
   cols:[C("Mechanized battalion","VTT-323",x("APC",4),AT),C("Mechanized battalion","VTT-323",x("APC",4),AT),C("Mechanized battalion","M-2010",x("APC",4),AT),C("Tank battalion","Pokpung-ho",x("MBT",3)),C("Artillery battalion","M-1991 SP",x("SPA",3))],sup:base()},
  {id:"arm",name:"Armored Brigade",eg:"105th Armored Division with Pokpung-ho and Chonma-ho.",
   cols:[C("Tank battalion","Pokpung-ho",x("MBT",4),RC),C("Tank battalion","Chonma-ho",x("MBT",4),RC),C("Tank battalion","T-62",x("MBT",4),RC),C("Mechanized battalion","VTT-323",x("APC",3),AT),C("Artillery battalion","",x("SPA",3))],sup:base()},
  "lib","snp",
  {id:"art",name:"Long-Range Artillery Brigade",eg:"Koksan 170mm, 240mm MRL and the new KN-09 300mm.",
   cols:[C("Gun battalion","Koksan 170mm",x("SPA",4)),C("Gun battalion","Koksan 170mm",x("SPA",4)),C("Rocket battalion","240mm MRL",x("MLRS",4)),C("Rocket battalion","KN-09 300mm",x("MLRS",3))],sup:arty()},
  "res","sf"]},
 {from:2020,label:"New tactical weapons",sum:"Chonma-20 tanks (shown 2020), KN-25 600mm rockets, Hwasong-11 tactical missiles. In 2024 thousands of soldiers are sent to fight for Russia in Kursk.",T:[
  "inf",
  {id:"mech",name:"Mechanized Brigade",eg:"Chonma-20 and new 8x8 APCs.",
   cols:[C("Mechanized battalion","8x8 APC",x("APC",4),AT),C("Mechanized battalion","VTT-323",x("APC",4),AT),C("Mechanized battalion","VTT-323",x("APC",4),AT),C("Tank battalion","Chonma-20",x("MBT",3)),C("Artillery battalion","M-2018 SP",x("SPA",3))],sup:base()},
  {id:"arm",name:"Armored Brigade",eg:"Chonma-20 and Pokpung-ho.",
   cols:[C("Tank battalion","Chonma-20",x("MBT",4),RC),C("Tank battalion","Pokpung-ho",x("MBT",4),RC),C("Tank battalion","Chonma-ho",x("MBT",4),RC),C("Mechanized battalion","8x8 APC",x("APC",3),AT),C("Artillery battalion","",x("SPA",3))],sup:base()},
  "lib","snp",
  {id:"art",name:"Long-Range Artillery Brigade",eg:"KN-25 600mm and KN-09 300mm rockets, Koksan guns.",
   cols:[C("Rocket battalion","KN-25 600mm",x("MLRS",3)),C("Rocket battalion","KN-09 300mm",x("MLRS",4)),C("Gun battalion","Koksan 170mm",x("SPA",4)),C("Rocket battalion","240mm MRL",x("MLRS",4))],sup:arty()},
  {id:"exp",name:"Expeditionary Corps (Russia)",eg:"Storm Corps (11th Corps) troops sent to Kursk in 2024.",
   cols:[C("Light infantry battalion","",x("LI",4),AT),C("Light infantry battalion","",x("LI",4),AT),C("Light infantry battalion","",x("LI",4))],sup:light()},
  "res","sf"]}
],

tw:[
 {from:2000,label:"Coastal defense",sum:"Large conscript army defending the beaches, with M60A3 and CM-11 tanks and marine brigades."},
 {from:2012,label:"Clouded Leopard and Apache",sum:"CM-32 Clouded Leopard 8x8, AH-64E (from 2013) and AH-1W, Thunderbolt-2000 rockets. Divisions become brigades.",T:[
  "arm",
  {id:"mech",name:"Mechanized Infantry Brigade",eg:"CM-32 Clouded Leopard with CM-11 tanks.",
   cols:[C("Mechanized battalion","CM-32",x("APC",4),AT),C("Mechanized battalion","CM-32",x("APC",4),AT),C("Tank battalion","CM-11",x("MBT",4),RC),C("Artillery battalion","M109A5",x("SPA",3))],sup:base()},
  "inf","mar","abn",
  {id:"avn",name:"Army Aviation Brigade",eg:"AH-64E Apache and AH-1W SuperCobra.",
   cols:[C("Attack helicopters","AH-64E",x("AH",3)),C("Attack helicopters","AH-1W",x("AH",3)),C("Air assault","UH-60M",x("AAI",3))],sup:air()},
  "kin",
  {id:"art",name:"Artillery Command",eg:"Thunderbolt-2000 (RT-2000) rockets and M109A5.",
   cols:[C("Rocket battalion","Thunderbolt-2000",x("MLRS",4)),C("Heavy battalion","M110A2",x("SPA",3)),C("Air defense","Avenger / Antelope",x("SAM",2))],sup:arty()}]},
 {from:2024,label:"Porcupine strategy",plan:1,sum:"M1A2T Abrams and HIMARS arrive from 2024, conscription returns to one year, and lighter, missile-heavy units spread out to defend the island. Shown as planned to 2030.",T:[
  {id:"arm",name:"Armored Brigade",eg:"M1A2T Abrams (from 2024) with CM-32 and M109A7 (planned).",
   cols:[C("Tank battalion","M1A2T",x("MBT",4),RC),C("Tank battalion","CM-11",x("MBT",4),RC),C("Mechanized battalion","CM-32",x("APC",4),AT),C("Artillery battalion","M109A7",x("SPA",3))],sup:heavy()},
  "mech",
  {id:"inf",name:"Infantry Brigade",eg:"One-year conscript brigades with Javelin and Stinger teams.",
   cols:[C("Infantry battalion","",x("MOT",4),AT),C("Infantry battalion","",x("MOT",4),AT),C("Infantry battalion","",x("MOT",4),AT),C("Artillery battalion","",x("ART",3)),C("Air defense","Stinger",x("SAM",2))],sup:light()},
  "mar","abn","avn","kin",
  {id:"art",name:"Missile and Rocket Command",eg:"HIMARS (from 2024), Thunderbolt-2000 and coastal missiles (planned).",
   cols:[C("Rocket battalion","HIMARS",x("MLRS",4)),C("Rocket battalion","Thunderbolt-2000",x("MLRS",4)),C("Coastal missiles","Harpoon / Hsiung Feng",x("MLRS",3)),C("Air defense","",x("SAM",2))],sup:arty()},
  {id:"terr",name:"Territorial Defense Brigade",eg:"Reserve brigades for local defense.",
   cols:[C("Reserve battalion","",x("LI",4)),C("Reserve battalion","",x("LI",4))],sup:garrison()}]}
]
};
