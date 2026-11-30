/**
 * Udyam 2036 knowledge base.
 * FORCES   - the eight forces reshaping MP industry by 2036 (onset year, max revenue erosion, evidence).
 * SECTORS  - MP cluster playbooks: exposure weights x[] aligned to FORCES order, profiler keywords,
 *            and pivot moves [year, title, detail, forces countered, new-revenue share, capex in Rs lakh].
 * SCHEMES  - central and MP schemes, mapped to sectors ('*' = all) and forces.
 * PRESETS  - illustrative sample businesses for the demo (not real firms).
 * CLUSTERS - illustrative cluster sizes for the Cluster Radar [place, sector, preset index, units].
 */
export const FORCES=[
 {k:'ev',n:'EV shift',on:2027,max:.55,e:'India targets 30% EV share of new private cars by 2030. EVs need no pistons, exhaust or fuel systems.'},
 {k:'cbam',n:'Carbon border tax (EU CBAM) and buyer carbon rules',on:2026,max:.30,e:'CBAM definitive phase began in January 2026 for steel, aluminium, cement and fertiliser. Global buyers now ask suppliers for carbon data.'},
 {k:'heat',n:'Extreme heat',on:2026,max:.12,e:'More heatwave days in central India cut manual output and raise cooling and crop risk.'},
 {k:'auto',n:'AI and automation competition',on:2027,max:.18,e:'Units that automate undercut on price and quality.'},
 {k:'dig',n:'Digital trade shift',on:2026,max:.22,e:'ONDC, quick commerce and direct-to-consumer channels move orders away from distributors.'},
 {k:'water',n:'Water stress and effluent norms',on:2028,max:.12,e:'Process water gets scarcer and costlier, with tighter discharge rules.'},
 {k:'energy',n:'Energy cost',on:2026,max:.10,e:'Grid tariffs rise while solar keeps getting cheaper. Ignoring it becomes a cost gap.'},
 {k:'skills',n:'Skills gap',on:2028,max:.10,e:'2036 shop floors need digital and maintenance skills most small units lack today.'}
];

export const SECTORS={
 auto:{n:'Auto components (ICE)',c:'Pithampur',x:[.9,.3,.4,.6,.2,.2,.5,.6],kw:['piston','gear','exhaust','auto','casting','forging','engine','ऑटो','पार्ट','पिस्टन'],
  moves:[[2027,'Win EV-agnostic parts','Shift CNC lines to brackets, suspension and brake parts that every vehicle type needs.',['ev'],.08,60],
   [2028,'Enter EV motor and battery-pack housings','Partner with an EV OEM tier-1 in Pithampur. Aluminium die-casting for motor and battery housings.',['ev','auto'],.22,180],
   [2029,'Rooftop solar plus carbon data','Cut power cost, publish part-level carbon footprints for export buyers.',['energy','cbam'],.02,45],
   [2031,'Vision-AI quality line','Camera inspection and predictive maintenance to match automated rivals.',['auto','skills'],.04,35]]},
 pharma:{n:'Pharma formulations',c:'Pithampur',x:[0,.15,.3,.4,.2,.4,.4,.5],kw:['pharma','tablet','capsule','formulation','दवा','फार्मा','medicine'],
  moves:[[2027,'Revised Schedule M compliance and WHO-GMP','Upgrade to export-grade quality systems.',['skills'],.06,90],
   [2028,'Zero-liquid-discharge water loop','Recycle process water ahead of tighter norms.',['water'],.0,70],
   [2030,'Nutraceuticals and generic export line','Add a higher-margin line for regulated markets.',['auto','dig'],.15,120],
   [2031,'Solar plus digital batch records','Lower power cost, paperless audit trail.',['energy','auto'],.02,40]]},
 food:{n:'Namkeen and food processing',c:'Indore',x:[0,.05,.5,.3,.8,.4,.3,.3],kw:['namkeen','sev','snack','food','bhujia','नमकीन','सेव','मिठाई','खाद्य'],
  moves:[[2026,'Sell on ONDC and quick commerce','List the top 12 SKUs on ONDC buyer apps and quick-commerce dark stores in Indore and Bhopal.',['dig'],.12,8],
   [2027,'Indore brand for export','FSSAI plus export labelling, Indori namkeen for Gulf and diaspora markets.',['dig'],.14,25],
   [2028,'Heat-safe cold chain and solar','Solar cold storage for raw material, cooler work floors.',['heat','energy'],.01,40],
   [2030,'Semi-automated frying and packing','Continuous fryer and auto-packing to hold cost.',['auto','water'],.03,70]]},
 soya:{n:'Soya and agro processing',c:'Indore, Dewas, Ujjain',x:[0,.1,.7,.3,.4,.6,.4,.3],kw:['soya','soyabean','oil mill','dal','agro','सोया','तेल','दाल','मंडी'],
  moves:[[2026,'Farmer sourcing with weather AI','Contract FPOs with climate-resilient seed and crop advisories to secure supply.',['heat'],.03,10],
   [2027,'Protein foods line','Move up from oil and meal to soya chunks, tofu and protein flour.',['dig','auto'],.20,90],
   [2029,'Water recycling and solar dryers','Cut water and power per tonne.',['water','energy'],.01,60],
   [2031,'Digital mandi and traceability','Traceable lots that premium buyers pay more for.',['dig','skills'],.04,20]]},
 textile:{n:'Readymade garments and textiles',c:'Indore',x:[0,.2,.5,.5,.7,.7,.3,.4],kw:['garment','readymade','textile','kapda','cloth','कपड़ा','रेडीमेड','शर्ट','dress'],
  moves:[[2026,'Go direct to consumer','Own brand on ONDC and marketplaces, fewer middlemen.',['dig'],.12,12],
   [2027,'Sustainable fabric and buyer carbon data','Recycled and organic fabric lines with carbon labels for export buyers.',['cbam','water'],.08,35],
   [2029,'Automated cutting plus AI demand forecasting','Make to demand, cut leftover stock.',['auto','skills'],.05,50],
   [2030,'Rooftop solar and cooler sheds','Lower power cost, protect worker output in May and June.',['energy','heat'],.01,30]]},
 handloom:{n:'Handloom (Maheshwari, Chanderi)',c:'Maheshwar, Chanderi',x:[0,0,.4,.2,.8,.3,.1,.7],kw:['handloom','saree','weaver','maheshwari','chanderi','बुनकर','साड़ी','हथकरघा'],
  moves:[[2026,'Sell direct with story-led listings','ONDC and Instagram storefronts with weaver stories and GI tags.',['dig'],.18,5],
   [2027,'Design studio with fashion colleges','New patterns for younger and global buyers.',['skills'],.10,10],
   [2028,'Cooperative digital training','Teach young weavers payments, photos and order tracking.',['skills','dig'],.03,6],
   [2030,'Heritage tourism tie-up','Loom visits and workshops with Maheshwar tourism.',['heat'],.06,15]]},
 metal:{n:'Steel and aluminium products (exporter)',c:'Pithampur, Dewas, Mandideep',x:[.3,.9,.6,.5,.2,.3,.8,.5],kw:['steel','aluminium','aluminum','fabrication','extrusion','iron','foundry','इस्पात','स्टील','लोहा','एल्युमिनियम'],
  moves:[[2026,'Measure and report embedded carbon','Plant-level carbon accounting so EU buyers can file CBAM without default (penalty) values.',['cbam'],.0,8],
   [2027,'Open-access solar and induction furnace','Cut emissions per tonne and power cost together.',['cbam','energy'],.02,220],
   [2029,'Green-steel premium products','Low-carbon certified lines for EU and global OEMs.',['cbam','ev'],.15,90],
   [2031,'Automation and heat-safe shop floor','Robotic welding, cooled work zones.',['auto','heat','skills'],.03,110]]},
 plastic:{n:'Plastics and packaging',c:'Indore, Pithampur',x:[.2,.4,.4,.4,.3,.2,.5,.3],kw:['plastic','packaging','pouch','moulding','polymer','प्लास्टिक','पैकेजिंग'],
  moves:[[2026,'EPR-ready recycled content','Add recycled resin lines to meet plastic waste rules.',['cbam'],.06,40],
   [2028,'Paper and compostable packaging line','Serve Indore food brands moving off single-use plastic.',['dig'],.18,80],
   [2029,'Solar plus energy-efficient machines','Servo moulding machines and rooftop solar.',['energy'],.01,50],
   [2031,'Smart factory monitoring','Sensors on machines for uptime and quality.',['auto','skills'],.03,30]]}
};

export const SCHEMES=[
 {n:'MSME Sustainable (ZED) Certification',g:'Subsidised certification for quality and green practices',for:['*'],f:['cbam','energy']},
 {n:'CGTMSE credit guarantee',g:'Collateral-free loans for MSEs',for:['*'],f:['*']},
 {n:'SIDBI 4E energy-efficiency finance',g:'Loans for energy-efficient and renewable equipment',for:['auto','metal','plastic','textile','pharma'],f:['energy','cbam']},
 {n:'PM E-DRIVE',g:'Demand incentives that grow the EV market',for:['auto','metal'],f:['ev']},
 {n:'MSE Cluster Development Programme (MSE-CDP)',g:'Common facility centres for clusters',for:['auto','textile','food','metal','plastic'],f:['auto','skills']},
 {n:'PM Formalisation of Micro Food Processing Enterprises (PMFME)',g:'Credit-linked subsidy for food units',for:['food','soya'],f:['dig','auto']},
 {n:'MSME TEAM (Trade Enablement and Marketing)',g:'Help to sell on ONDC',for:['food','handloom','textile','soya'],f:['dig']},
 {n:'PM Vishwakarma',g:'Toolkit support, credit and training for artisans',for:['handloom'],f:['skills']},
 {n:'Revamped Pharma Technology Upgradation Assistance (RPTUAS)',g:'Support to upgrade to revised Schedule M',for:['pharma'],f:['skills']},
 {n:'Lean Manufacturing Competitiveness Scheme',g:'Consultants to cut waste on the shop floor',for:['auto','pharma','plastic','metal'],f:['auto']},
 {n:'PMEGP',g:'Margin-money subsidy for a new unit or line',for:['*'],f:['dig','ev']},
 {n:'Mukhyamantri Udyam Kranti Yojana (MP)',g:'Interest-subsidised loans for young MP entrepreneurs',for:['*'],f:['dig']}
];

export const PRESETS=[
 ['Pithampur auto parts','auto','We make pistons, exhaust brackets and engine castings for two-wheeler and car makers in Pithampur. 85 workers, ₹12 crore turnover, all grid power.',{rev:1200,emp:85,exp:8,ice:72,dig:0,sol:0}],
 ['Indore namkeen','food','हम इंदौर में नमकीन और सेव बनाते हैं। 30 कर्मचारी, सालाना कारोबार 3.5 करोड़, ज़्यादातर बिक्री डिस्ट्रीब्यूटर से।',{rev:350,emp:30,exp:0,ice:0,dig:4,sol:0}],
 ['Dewas aluminium exporter','metal','Aluminium extrusion unit in Dewas, 40% of output exported to Germany and Italy. 120 staff, turnover 28 crore.',{rev:2800,emp:120,exp:40,ice:15,dig:0,sol:5}],
 ['Maheshwar weavers','handloom','Maheshwari saree cooperative with 60 weavers. We sell through traders and two exhibitions a year. Turnover about 90 lakh.',{rev:90,emp:60,exp:0,ice:0,dig:2,sol:0}],
 ['Indore garments','textile','Readymade shirts and kurtis made in Indore for wholesalers across MP and Rajasthan. 55 tailors, 6 crore turnover.',{rev:600,emp:55,exp:5,ice:0,dig:6,sol:0}],
 ['Ujjain soya mill','soya','Soyabean oil and meal plant near Ujjain, buying from local mandis. 70 workers, 40 crore turnover.',{rev:4000,emp:70,exp:12,ice:0,dig:0,sol:10}]
];

export const CLUSTERS=[['Pithampur','auto',0,140],['Indore','food',1,220],['Dewas','metal',2,60],['Maheshwar','handloom',3,90],['Indore','textile',4,180],['Ujjain','soya',5,45]];

