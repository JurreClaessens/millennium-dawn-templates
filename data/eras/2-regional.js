// Later eras for the regional powers. A string reuses that template from the era before.
const { S, base, heavy, light, para, air, arty, sf, garrison, C, x, AT, RC } = require("../h");
const CA = (a, b) => [...x(a[0], a[1]), ...x(b[0], b[1])];

module.exports = {
tr:[
 {from:2000,label:"Cold War NATO flank",sum:"Big conscript army of brigades with American and German tanks, fighting the PKK in the south-east."},
 {from:2010,label:"Domestic industry",sum:"Leopard 2A4 from Germany, T-155 Fırtına howitzers, Kirpi and Cobra vehicles from Turkish industry, and T-129 ATAK helicopters from 2014.",T:[
  {id:"zrh",name:"Zırhlı Tugay (Armored Brigade)",eg:"Armored brigades with Leopard 2A4, M60T Sabra and ACV-300.",
   cols:[C("Tank battalion","Leopard 2A4",x("MBT",4),RC),C("Tank battalion","M60T",x("MBT",4),RC),C("Mechanized infantry","ACV-300",x("APC",4),AT),C("Artillery battalion","T-155 Fırtına",x("SPA",3))],sup:heavy()},
  {id:"mkn",name:"Mekanize Piyade Tugay (Mech Brigade)",eg:"ACV-300 and M113 with a Leopard 1 or M60 battalion and T-155.",
   cols:[C("Mechanized infantry","ACV-300",x("APC",4),AT),C("Mechanized infantry","ACV-300",x("APC",4),AT),C("Tank battalion","Leopard 1T",x("MBT",4),RC),C("Artillery battalion","T-155",x("SPA",3))],sup:base()},
  "pyd",
  {id:"kom",name:"Komando Tugay (Commando Brigade)",eg:"Commando brigades on Kirpi MRAPs, with Cobra armored cars.",
   cols:[C("Commando battalion","Kirpi",x("MTN",4),AT),C("Commando battalion","Kirpi",x("MTN",4),AT),C("Commando battalion","",x("MTN",4),AT),C("Armored cars","Cobra",x("REC",2)),C("Artillery","Boran 105mm / mortars",x("ART",2))],sup:light()},
  "amf","ktbk",
  {id:"top",name:"Topçu Alayı (Artillery)",eg:"T-122 Sakarya and T-300 Kasırga rockets, T-155 Fırtına.",
   cols:[C("Rocket battalion","T-300 Kasırga",x("MLRS",3)),C("Rocket battalion","T-122 Sakarya",x("MLRS",3)),C("Howitzer battalion","T-155",x("SPA",4)),C("Air defense","Korkut (from 2019)",x("SAM",2))],sup:arty()},
  {id:"atak",name:"Kara Havacılık (Army Aviation)",eg:"T-129 ATAK attack helicopters (from 2014) and AH-1W.",
   cols:[C("Attack helicopters","T-129 ATAK",x("AH",3)),C("Attack helicopters","AH-1W",x("AH",3)),C("Air assault","S-70 / Cougar",x("AAI",3))],sup:air()},
  "okk"]},
 {from:2018,label:"Cross-border operations",sum:"Euphrates Shield, Olive Branch and Peace Spring in Syria. Upgraded Leopard 2A4T1 and M60TM, Ejder Yalçın and more drones.",T:[
  {id:"zrh",name:"Zırhlı Tugay (Armored Brigade)",eg:"Leopard 2A4T1 and M60TM, ACV-300 and Kaplan, T-155.",
   cols:[C("Tank battalion","Leopard 2A4T1",x("MBT",4),RC),C("Tank battalion","M60TM",x("MBT",4),RC),C("Mechanized infantry","ACV-300 / Kaplan",x("APC",4),AT),C("Artillery battalion","T-155",x("SPA",3)),C("Air defense","Korkut",x("SAM",2))],sup:heavy()},
  "mkn","pyd","kom","amf","ktbk","top","atak","okk",
  {id:"sna",name:"Syrian National Army (proxy)",eg:"Turkish-backed Syrian factions in northern Syria. Cheap infantry for occupied areas.",
   cols:[C("Faction battalion","T-55 / mortars",x("MOT",4),["Tank Platoon","Mortar Battery"]),C("Faction battalion","",x("MOT",4),AT)],sup:garrison()}]},
 {from:2026,label:"Altay and the new army",plan:1,sum:"Altay tanks (first deliveries 2025), Tulpar tracked IFVs, Yıldırım howitzers and the T-929 ATAK-2 helicopter enter service toward 2030. Shown as planned.",T:[
  {id:"zrh",name:"Zırhlı Tugay (Armored Brigade)",eg:"Altay and Leopard 2A4T1 with Tulpar IFVs (planned).",
   cols:[C("Tank battalion","Altay",x("MBT",4),RC),C("Tank battalion","Leopard 2A4T1",x("MBT",4),RC),C("Mechanized infantry","Tulpar",x("IFV",4),AT),C("Artillery battalion","T-155 / Yıldırım",x("SPA",3)),C("Air defense","Korkut",x("SAM",2))],sup:heavy()},
  "mkn","pyd","kom","amf","ktbk","top",
  {id:"atak",name:"Kara Havacılık (Army Aviation)",eg:"T-129 ATAK and the heavier T-929 ATAK-2 (planned).",
   cols:[C("Attack helicopters","T-929 ATAK-2",x("AH",3)),C("Attack helicopters","T-129 ATAK",x("AH",3)),C("Air assault","T-625 Gökbey",x("AAI",3))],sup:air()},
  "okk","sna"]}
],

ir:[
 {from:2000,label:"Post-war army",sum:"Artesh and IRGC rebuilt after the Iran–Iraq War, with old Western and new Russian and Chinese equipment."},
 {from:2008,label:"Mosaic defense",sum:"The IRGC reorganises into provincial corps for a long defensive war. Artesh units get the Zulfiqar tank and new Raad howitzers.",T:[
  {id:"arm",name:"Artesh Armored Brigade",eg:"92nd, 81st, 88th Armored Divisions. T-72S, Zulfiqar, BMP-2.",
   cols:[C("Tank battalion","T-72S",x("MBT",4),RC),C("Tank battalion","Zulfiqar",x("MBT",4),RC),C("Mechanized battalion","BMP-2 / Boraq",x("IFV",4),AT),C("Artillery battalion","Raad-2 / M109",x("SPA",3))],sup:heavy()},
  "inf","abn","tak","hav",
  {id:"pas",name:"IRGC Provincial Brigade",eg:"Provincial IRGC corps (e.g. Mohammad Rasulallah Corps, Tehran) with local Basij battalions.",
   cols:[C("IRGC battalion","",x("LI",4),AT),C("IRGC battalion","",x("LI",4),AT),C("Basij battalion","",x("LI",4)),C("Rockets and guns","Fajr / towed",["MLRS","MLRS","ART"])],sup:light()},
  "pasa","bas","qds"]},
 {from:2016,label:"Syria and new kit",sum:"IRGC and Artesh units fight in Syria. Karrar tanks, Hoveyzeh and Fateh missiles, and drone units appear.",T:[
  {id:"arm",name:"Artesh Armored Brigade",eg:"T-72S upgraded to Karrar standard from 2017, BMP-2, Raad-2.",
   cols:[C("Tank battalion","Karrar",x("MBT",4),RC),C("Tank battalion","T-72S",x("MBT",4),RC),C("Mechanized battalion","BMP-2",x("IFV",4),AT),C("Artillery battalion","Raad-2",x("SPA",3)),C("Air defense","Misagh / ZU-23",x("SAM",2))],sup:heavy()},
  {id:"inf",name:"Artesh Rapid Reaction Brigade",eg:"Infantry brigades converted to light rapid reaction units (e.g. 65th NOHED, 258th).",
   cols:[C("Rapid reaction battalion","",x("MOT",4),AT),C("Rapid reaction battalion","",x("MOT",4),AT),C("Rapid reaction battalion","",x("MOT",4),AT),C("Artillery","D-30 / HM-41",x("ART",3))],sup:light()},
  "abn","tak","hav","pas","pasa","bas",
  {id:"qds",name:"IRGC Quds Force",eg:"Quds Force advisers with Fatemiyoun and Zainabiyoun militias in Syria.",
   cols:[C("Quds Force","",x("SF",3)),C("Fatemiyoun","",x("LI",4)),C("Zainabiyoun","",x("LI",3))],sup:[S("Combat Service Support Battalion"),S("Communications Company")]},
  {id:"rkt",name:"IRGC Missile and Rocket Group",eg:"Fajr-5, Fateh-110 and Zelzal artillery rockets.",
   cols:[C("Rocket battalion","Fajr-5",x("MLRS",4)),C("Missile battalion","Fateh-110",x("MLRS",3))],sup:arty()}]}
],

il:[
 {from:2000,label:"Second Intifada",sum:"Lebanon withdrawal in May 2000, then the Second Intifada. Merkava Mk 3 armour and M113-mounted infantry."},
 {from:2006,label:"After the Lebanon War",sum:"Merkava Mk 4 from 2004, Namer heavy APCs from 2008, Trophy active protection from 2011. The 89th Commando Brigade forms in 2015.",T:[
  {id:"arm",name:"Armored Brigade",eg:"7th, 188th and 401st Brigades. Merkava Mk 4 with Trophy.",
   cols:[C("Tank battalion","Merkava Mk 4",x("MBT",4),RC),C("Tank battalion","Merkava Mk 4",x("MBT",4),RC),C("Tank battalion","Merkava Mk 3",x("MBT",4),RC),C("Mechanized infantry","Namer / M113",x("APC",3),AT),C("Artillery","M109 Doher",x("SPA",3))],sup:heavy()},
  {id:"inf",name:"Infantry Brigade",eg:"Golani, Givati, Nahal and Kfir (2005). Namer and Achzarit heavy APCs.",
   cols:[C("Infantry battalion","Namer",x("IFV",4),AT),C("Infantry battalion","Achzarit",x("APC",4),AT),C("Infantry battalion","",x("APC",4),AT),C("Sayeret","Brigade recon",x("SF",2)),C("Artillery","M109",x("SPA",3))],sup:base()},
  "prt","res","ter","art",
  {id:"cdo",name:"89th Commando Brigade (Oz)",eg:"Formed 2015 from Maglan, Duvdevan, Egoz and Rimon.",
   cols:[C("Maglan","",x("SF",3)),C("Duvdevan","",x("SF",3)),C("Egoz","",x("LI",4),AT)],sup:light()},
  "sf"]},
 {from:2020,label:"Momentum plan",sum:"The Tnufa (Momentum) plan: multi-domain units, more drones and precision fire. Eitan wheeled APCs from 2022.",T:[
  "arm",
  {id:"inf",name:"Infantry Brigade",eg:"Golani, Givati, Nahal, Kfir. Namer and the new Eitan 8x8.",
   cols:[C("Infantry battalion","Namer",x("IFV",4),AT),C("Infantry battalion","Eitan",x("APC",4),AT),C("Infantry battalion","Eitan",x("APC",4),AT),C("Sayeret","Brigade recon",x("SF",2)),C("Artillery","M109",x("SPA",3))],sup:base()},
  "prt","res","ter",
  {id:"art",name:"Artillery Regiment",eg:"M270 Menatetz, Lahav rockets and M109.",
   cols:[C("Rocket battalion","Menatetz / Lahav",x("MLRS",4)),C("Self-propelled battalion","M109",x("SPA",4)),C("Self-propelled battalion","M109",x("SPA",3))],sup:arty()},
  "cdo",
  {id:"rph",name:"Multi-Domain Unit (Ghost)",eg:"Unit 888 Refaim: drones, special forces and precision fire together.",
   cols:[C("Ghost unit","",x("SF",3)),C("Precision fire","",x("MLRS",2))],sup:sf()},
  "sf"]},
 {from:2023,label:"Swords of Iron",sum:"The war after 7 October 2023 mobilises the reserves. New units form, including the Haredi Hashmonaim Brigade (2024). Merkava Barak (Mk 5) and the Sigma howitzer arrive.",T:[
  {id:"arm",name:"Armored Brigade",eg:"Merkava Mk 4 Barak and Mk 4M, Namer infantry.",
   cols:[C("Tank battalion","Merkava Barak",x("MBT",4),RC),C("Tank battalion","Merkava Mk 4M",x("MBT",4),RC),C("Tank battalion","Merkava Mk 4M",x("MBT",4),RC),C("Mechanized infantry","Namer",x("IFV",3),AT),C("Artillery","M109 / Sigma",x("SPA",3))],sup:heavy()},
  "inf","prt",
  {id:"res",name:"Reserve Armored Brigade",eg:"Mobilised reserve armor with Merkava Mk 3 and Mk 4.",
   cols:[C("Tank battalion","Merkava Mk 4",x("MBT",4),RC),C("Tank battalion","Merkava Mk 3",x("MBT",4),RC),C("Tank battalion","Merkava Mk 3",x("MBT",3),RC),C("Mechanized infantry","M113 / Achzarit",x("APC",3))],sup:base()},
  {id:"has",name:"Reserve Infantry Brigade",eg:"Mobilised reserve infantry and the Hashmonaim Brigade.",
   cols:[C("Infantry battalion","",x("MOT",4),AT),C("Infantry battalion","",x("MOT",4),AT),C("Infantry battalion","",x("MOT",4))],sup:light()},
  "ter","art","cdo","rph","sf"]}
],

in:[
 {from:2000,label:"After Kargil",sum:"Huge army of infantry, mountain and armoured divisions facing Pakistan and China, mostly Soviet equipment."},
 {from:2010,label:"Cold Start and the mountains",sum:"T-90S Bhishma and Arjun tanks, Smerch and Pinaka rockets. 17 Corps, a mountain strike corps, forms from 2013.",T:[
  {id:"arm",name:"Armoured Brigade",eg:"Armoured brigades with T-90S Bhishma and Arjun Mk 1.",
   cols:[C("Armoured regiment","T-90S",x("MBT",4),RC),C("Armoured regiment","T-90S",x("MBT",4),RC),C("Armoured regiment","Arjun",x("MBT",4),RC),C("Mechanised infantry","BMP-2",x("IFV",4),AT),C("Artillery","M-46 / Bofors",x("ART",3))],sup:heavy()},
  "mech","inf","mtn","para","rr",
  {id:"art",name:"Artillery Brigade",eg:"Smerch and Pinaka rocket regiments with Bofors and M-46.",
   cols:[C("Rocket regiment","Pinaka",x("MLRS",3)),C("Rocket regiment","Smerch",x("MLRS",3)),C("Medium regiment","M-46 / FH-77B",x("ART",4)),C("Air defense","Akash / Tunguska",x("SAM",2))],sup:arty()},
  "sf"]},
 {from:2019,label:"Integrated Battle Groups",sum:"Integrated Battle Groups tested, K9 Vajra and M777 guns, Apache and Rudra helicopters, Galwan clash with China in 2020.",T:[
  {id:"arm",name:"Armoured Brigade",eg:"T-90S and T-72M1 regiments, BMP-2, K9 Vajra SP guns.",
   cols:[C("Armoured regiment","T-90S",x("MBT",4),RC),C("Armoured regiment","T-90S",x("MBT",4),RC),C("Armoured regiment","T-72M1",x("MBT",4),RC),C("Mechanised infantry","BMP-2",x("IFV",4),AT),C("Artillery","K9 Vajra",x("SPA",3))],sup:heavy()},
  {id:"ibg",name:"Integrated Battle Group",eg:"Brigade-sized all-arms group for fast offensives (trialled from 2019).",
   cols:[C("Mechanised infantry","BMP-2",x("IFV",4),AT),C("Infantry","",x("LI",4),AT),C("Armoured regiment","T-90S",x("MBT",4),RC),C("Artillery","K9 Vajra / M777",x("SPA",3)),C("Air defense","",x("SAM",2))],sup:heavy()},
  "inf",
  {id:"mtn",name:"Mountain Brigade",eg:"Mountain brigades in Ladakh and Arunachal, with M777 ultralight howitzers.",
   cols:[C("Mountain battalion","",x("MTN",4),AT),C("Mountain battalion","",x("MTN",4),AT),C("Mountain battalion","",x("MTN",4),AT),C("Artillery","M777",x("ART",3))],sup:light()},
  "para","rr",
  {id:"art",name:"Artillery Brigade",eg:"Pinaka, Smerch, K9 Vajra and Dhanush.",
   cols:[C("Rocket regiment","Pinaka",x("MLRS",4)),C("Rocket regiment","Smerch",x("MLRS",3)),C("Medium regiment","Dhanush",x("ART",4)),C("Air defense","Akash",x("SAM",2))],sup:arty()},
  {id:"avn",name:"Army Aviation Brigade",eg:"AH-64E Apache (Army, from 2024) and Rudra / Prachand light combat helicopters.",
   cols:[C("Attack helicopters","AH-64E",x("AH",3)),C("Attack helicopters","Prachand LCH",x("AH",3)),C("Air assault","Dhruv",x("AAI",3))],sup:air()},
  "sf"]},
 {from:2025,label:"Rudra and Bhairav",plan:1,sum:"Announced in 2025: Rudra all-arms brigades, Bhairav light commando battalions, Shaktibaan artillery regiments and drone batteries. Zorawar light tanks and ATAGS guns to 2030. Shown as planned.",T:[
  {id:"rud",name:"Rudra All-Arms Brigade",eg:"Infantry, mechanised infantry, armour, artillery and drones in one brigade (planned).",
   cols:[C("Infantry","",x("LI",4),AT),C("Mechanised infantry","BMP-2",x("IFV",4),AT),C("Armoured regiment","T-90S",x("MBT",4),RC),C("Artillery","ATAGS / K9",x("SPA",3)),C("Air defense","",x("SAM",2))],sup:heavy()},
  "arm",
  {id:"mtn",name:"Mountain Brigade",eg:"With Zorawar light tanks for Ladakh (planned).",
   cols:[C("Mountain battalion","",x("MTN",4),AT),C("Mountain battalion","",x("MTN",4),AT),C("Mountain battalion","",x("MTN",4),AT),C("Light tanks","Zorawar",x("MBT",3)),C("Artillery","M777 / ATAGS",x("ART",3))],sup:light()},
  {id:"bhv",name:"Bhairav Light Commando Battalion",eg:"Light commando battalions between infantry and Para SF (planned).",
   cols:[C("Bhairav battalion","",x("SF",3)),C("Bhairav battalion","",x("SF",3))],sup:sf()},
  "inf","para","rr",
  {id:"art",name:"Shaktibaan Artillery Regiment",eg:"Long-range rockets, loitering munitions and drones (planned).",
   cols:[C("Rocket regiment","Pinaka Mk II",x("MLRS",4)),C("Rocket regiment","Pinaka",x("MLRS",4)),C("Gun regiment","ATAGS",x("SPA",3)),C("Air defense","Akash-NG",x("SAM",2))],sup:arty()},
  "avn","sf"]}
],

pk:[
 {from:2000,label:"After Kargil",sum:"Army facing India, with Chinese and American equipment. Musharraf takes power in October 1999."},
 {from:2008,label:"War on the western border",sum:"Operations against the Pakistani Taliban in Swat, Waziristan and the tribal areas. Al-Khalid in service, the Frontier Corps grows.",T:[
  {id:"arm",name:"Armoured Brigade",eg:"Al-Khalid, T-80UD and Al-Zarrar (upgraded Type 59).",
   cols:[C("Armoured regiment","Al-Khalid",x("MBT",4),RC),C("Armoured regiment","T-80UD",x("MBT",4),RC),C("Armoured regiment","Al-Zarrar",x("MBT",4),RC),C("Mechanised infantry","M113 / Talha",x("APC",4),AT),C("Artillery","M109A5",x("SPA",3))],sup:heavy()},
  "mech","inf","nli",
  {id:"fc",name:"Frontier Corps Wing",eg:"Expanded Frontier Corps in Khyber Pakhtunkhwa and Balochistan, with armored cars.",
   cols:[C("FC wing","",x("LI",4),AT),C("FC wing","",x("LI",4)),C("Armored cars","",x("REC",2))],sup:garrison()},
  {id:"coin",name:"Counter-Insurgency Brigade",eg:"Infantry brigades in Swat and Waziristan with Cobra gunship support.",
   cols:[C("Infantry battalion","",x("MTN",4),AT),C("Infantry battalion","",x("MTN",4),AT),C("Infantry battalion","",x("MTN",4)),C("Attack helicopters","AH-1F Cobra",x("AH",2))],sup:light()},
  "art","ssg"]},
 {from:2018,label:"Modernisation",sum:"Al-Khalid I, VT-4 tanks from China (2020), SH-15 truck howitzers, A-100 and Fatah rockets, and Z-10ME helicopters.",T:[
  {id:"arm",name:"Armoured Brigade",eg:"VT-4 (Haider), Al-Khalid I, T-80UD.",
   cols:[C("Armoured regiment","VT-4",x("MBT",4),RC),C("Armoured regiment","Al-Khalid I",x("MBT",4),RC),C("Armoured regiment","T-80UD",x("MBT",4),RC),C("Mechanised infantry","Talha / Saad",x("APC",4),AT),C("Artillery","SH-15",x("SPA",3))],sup:heavy()},
  "mech","inf","nli","fc","coin",
  {id:"art",name:"Corps Artillery",eg:"A-100 and Fatah rockets, SH-15 and M109A5.",
   cols:[C("Rocket regiment","Fatah-1 / A-100",x("MLRS",4)),C("Gun regiment","SH-15",x("SPA",3)),C("Gun regiment","M109A5",x("SPA",3)),C("Air defense","LY-80 / FM-90",x("SAM",2))],sup:arty()},
  "ssg"]},
 {from:2025,label:"Army Rocket Force",plan:1,sum:"After the May 2025 clash with India: the Army Rocket Force Command, Haider tanks and Z-10ME attack helicopters. Shown as planned to 2030.",T:[
  "arm","mech","inf","nli","fc","coin",
  {id:"arfc",name:"Army Rocket Force Group",eg:"Fatah-I and Fatah-II guided rockets under the new Rocket Force Command (planned).",
   cols:[C("Rocket regiment","Fatah-II",x("MLRS",4)),C("Rocket regiment","Fatah-I",x("MLRS",4)),C("Air defense","HQ-9 / LY-80",x("SAM",2))],sup:arty()},
  {id:"avn",name:"Army Aviation",eg:"Z-10ME attack helicopters (from 2025) and AH-1F Cobras.",
   cols:[C("Attack helicopters","Z-10ME",x("AH",3)),C("Attack helicopters","AH-1F",x("AH",2)),C("Air assault","Mi-17",x("AAI",3))],sup:air()},
  "ssg"]}
],

jp:[
 {from:2000,label:"Northern defense",sum:"Divisions built to stop a Soviet-style landing on Hokkaido. No soldiers deployed abroad in combat."},
 {from:2006,label:"Central Readiness Force",sum:"The Central Readiness Force (2007), the Special Forces Group (2004) and the Western Army Infantry Regiment (2002). Iraq reconstruction mission. Type 10 tank from 2012.",T:[
  "arm","hok","div","mix","abn",
  {id:"hel",name:"Helicopter Unit",eg:"AH-64DJ Apache (from 2006) and AH-1S Cobra.",
   cols:[C("Attack helicopters","AH-64DJ",x("AH",3)),C("Anti-tank helicopters","AH-1S",x("AH",3)),C("Airmobile infantry","",x("AAI",3))],sup:air()},
  "art",
  {id:"wair",name:"Western Army Infantry Regiment",eg:"Island defense regiment at Sasebo (2002).",
   cols:[C("Infantry regiment","",x("MAR",4),AT),C("Infantry regiment","",x("MAR",3))],sup:light()},
  {id:"sfg",name:"Special Forces Group",eg:"JGSDF Special Forces Group at Narashino (2004).",
   cols:[C("Special forces","",x("SF",3))],sup:sf()}]},
 {from:2018,label:"Southwest islands",sum:"Ground Component Command and the Amphibious Rapid Deployment Brigade (2018). Divisions become rapid deployment divisions with Type 16 wheeled tanks. Missile units on the Nansei islands.",T:[
  "arm",
  {id:"rdd",name:"Rapid Deployment Division",eg:"6th, 8th, 14th and other divisions: Type 16 MCV and Type 96 APC for fast moves to the islands.",
   cols:[C("Infantry regiment","Type 96",x("APC",4),AT),C("Infantry regiment","Type 96",x("APC",4),AT),C("Infantry regiment","",x("MOT",4),AT),C("Combat maneuver unit","Type 16 MCV",x("REC",4)),C("Artillery","FH70 / Type 19",x("ART",3))],sup:base()},
  "hok","div","mix","abn","hel","art",
  {id:"ardb",name:"Amphibious Rapid Deployment Brigade",eg:"Japan's marines at Sasebo (2018): AAV7 and the old WAiR.",
   cols:[C("Amphibious regiment","1st ARDR",x("MAR",4),AT),C("Amphibious regiment","2nd ARDR",x("MAR",4),AT),C("Amphibious vehicles","AAV7",x("APC",3)),C("Artillery","120mm mortar",x("ART",2))],sup:light()},
  {id:"msl",name:"Coastal Missile Regiment",eg:"Type 12 anti-ship and Type 03 air defense missiles on Amami, Miyako and Ishigaki.",
   cols:[C("Anti-ship missiles","Type 12",x("MLRS",3)),C("Air defense","Type 03 Chu-SAM",x("SAM",3))],sup:arty()},
  "sfg"]},
 {from:2027,label:"Defense buildup",plan:1,sum:"The 2022 strategy to 2027: upgraded Type 12 stand-off missiles, a second amphibious regiment and the 15th Division in Okinawa. Shown as planned.",T:[
  "arm","rdd","hok","div",
  {id:"mix",name:"15th Division (Okinawa)",eg:"The 15th Brigade grows to a division to defend the southwest islands (planned).",
   cols:[C("Infantry regiment","",x("MOT",4),AT),C("Infantry regiment","",x("MOT",4),AT),C("Combat maneuver unit","Type 16 MCV",x("REC",3)),C("Air defense","Type 03",x("SAM",2)),C("Artillery","",x("ART",2))],sup:light()},
  "abn","hel","art","ardb",
  {id:"msl",name:"Stand-off Missile Regiment",eg:"Upgraded Type 12 and hypersonic glide missiles (planned).",
   cols:[C("Stand-off missiles","Type 12 improved",x("MLRS",4)),C("Stand-off missiles","HVGP",x("MLRS",2)),C("Air defense","Type 03 improved",x("SAM",3))],sup:arty()},
  "sfg"]}
],

kr:[
 {from:2000,label:"Sunshine era",sum:"Large conscript army facing the DMZ. K1 tanks, K200 APCs and K55 howitzers."},
 {from:2010,label:"K9 and K21",sum:"After the Cheonan sinking and the Yeonpyeong shelling (2010): K9 Thunder, K21 IFV and the Northwest Islands Defense Command.",T:[
  {id:"mech",name:"Mechanized Brigade",eg:"K21 IFV, K1A1 tanks and K9 Thunder.",
   cols:[C("Mechanized battalion","K21",x("IFV",4),AT),C("Mechanized battalion","K200A1",x("APC",4),AT),C("Tank battalion","K1A1",x("MBT",4),RC),C("Artillery battalion","K9",x("SPA",3))],sup:heavy()},
  {id:"arm",name:"Armored Brigade",eg:"K1A1 tank brigades with K21 infantry.",
   cols:[C("Tank battalion","K1A1",x("MBT",4),RC),C("Tank battalion","K1A1",x("MBT",4),RC),C("Mechanized battalion","K21",x("IFV",4),AT),C("Artillery battalion","K9",x("SPA",3))],sup:heavy()},
  "inf","mar","swc",
  {id:"avn",name:"Army Aviation Brigade",eg:"AH-1S, 500MD and the new KUH-1 Surion (2013).",
   cols:[C("Attack helicopters","AH-1S",x("AH",3)),C("Attack helicopters","500MD",x("AH",3)),C("Air assault","KUH-1 Surion",x("AAI",3))],sup:air()},
  {id:"art",name:"Artillery Brigade",eg:"K9 Thunder, M270 MLRS and Chunmoo (from 2014).",
   cols:[C("Rocket battalion","K239 Chunmoo",x("MLRS",3)),C("Rocket battalion","M270",x("MLRS",3)),C("SP battalion","K9",x("SPA",4)),C("Air defense","Biho / Chunma",x("SAM",2))],sup:arty()},
  "hom"]},
 {from:2019,label:"Defense Reform 2.0",sum:"Fewer, smaller divisions as conscript numbers fall. K2 Black Panther tanks, Apache helicopters and Army TIGER drone-equipped units.",T:[
  {id:"mech",name:"Mechanized Brigade",eg:"K21, K2 and K9A1.",
   cols:[C("Mechanized battalion","K21",x("IFV",4),AT),C("Mechanized battalion","K21",x("IFV",4),AT),C("Tank battalion","K2",x("MBT",4),RC),C("Artillery battalion","K9A1",x("SPA",3))],sup:heavy()},
  {id:"arm",name:"Armored Brigade",eg:"K2 Black Panther and K1A2.",
   cols:[C("Tank battalion","K2",x("MBT",4),RC),C("Tank battalion","K1A2",x("MBT",4),RC),C("Mechanized battalion","K21",x("IFV",4),AT),C("Artillery battalion","K9A1",x("SPA",3))],sup:heavy()},
  {id:"inf",name:"Infantry Regiment",eg:"Front-line divisions with fewer, better-equipped battalions and K-MRAPs.",
   cols:[C("Infantry battalion","",x("MOT",4),AT),C("Infantry battalion","",x("MOT",4),AT),C("Infantry battalion","",x("LI",4),AT),C("Artillery battalion","KH179 / K105A1",x("ART",3))],sup:light()},
  {id:"mtn",name:"Mountain Brigade",eg:"Mountain brigades in Gangwon province.",
   cols:[C("Mountain battalion","",x("MTN",4),AT),C("Mountain battalion","",x("MTN",4),AT),C("Mountain battalion","",x("MTN",4)),C("Artillery","",x("ART",2))],sup:light()},
  "mar","swc",
  {id:"avn",name:"Army Aviation Brigade",eg:"AH-64E Apache (from 2016), Surion and Marineon.",
   cols:[C("Attack helicopters","AH-64E",x("AH",3)),C("Attack helicopters","AH-1S",x("AH",3)),C("Air assault","KUH-1 Surion",x("AAI",3))],sup:air()},
  "art","hom"]},
 {from:2026,label:"Army TIGER 4.0",plan:1,sum:"Brigades built around drones and networked vehicles, K2 replacing K1, LAH light attack helicopters and the Marine Corps aviation group. Shown as planned to 2030.",T:[
  {id:"tig",name:"Army TIGER Brigade",eg:"Networked brigade: K21, K2, Redback-style vehicles and drones (planned).",
   cols:[C("Mechanized battalion","K21",x("IFV",4),AT),C("Mechanized battalion","K21",x("IFV",4),AT),C("Wheeled battalion","K806 / K808",x("APC",4),AT),C("Tank battalion","K2",x("MBT",4),RC),C("Artillery battalion","K9A2",x("SPA",3))],sup:heavy()},
  "arm","inf","mtn",
  {id:"mar",name:"Marine Regiment",eg:"Marines with KAAV, K9 and their own helicopters (planned).",
   cols:[C("Marine battalion","",x("MAR",4),AT),C("Marine battalion","",x("MAR",4),AT),C("Marine battalion","",x("MAR",4),AT),C("Amphibious armor","KAAV / K1A1",["MBT","MBT","APC"]),C("Artillery","K9",x("SPA",3))],sup:light()},
  "swc",
  {id:"avn",name:"Army Aviation Brigade",eg:"AH-64E and the new LAH light attack helicopter (planned).",
   cols:[C("Attack helicopters","AH-64E",x("AH",3)),C("Light attack helicopters","LAH",x("AH",3)),C("Air assault","KUH-1 Surion",x("AAI",3))],sup:air()},
  "art","hom"]}
]
};
