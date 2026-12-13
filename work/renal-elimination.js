/* Curated Norwegian SmPC evidence, reviewed 2026-11-30. See renal-elimination-sources.md.
   Classification is not a dose algorithm. Unknown never means non-renal. */
(function(root){
 'use strict';
 const evidence=[
  {
    "atc": "A10BA02",
    "name": "Metformin",
    "kind": "parent",
    "concern": true,
    "detail": "Utskilles uendret via nyrene. Redusert nyrefunksjon reduserer utskillelsen.",
    "advice": "Kontroller GFR, aktuelle kontraindikasjoner og forhold som øker risikoen for laktacidose.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/2001-01628.pdf",
    "sourceName": "Glucophage tab 1000 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "N02BF01",
    "name": "Gabapentin",
    "kind": "parent",
    "concern": true,
    "detail": "Elimineres uendret via nyrene; clearance følger kreatininclearance.",
    "advice": "Bruk CrCl-tabellen og egne råd ved hemodialyse.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/23-15937.pdf",
    "sourceName": "Neurisol mikst oppl 50 mg/ml",
    "checked": "2026-11-30"
  },
  {
    "atc": "N02BF02",
    "name": "Pregabalin",
    "kind": "parent",
    "concern": true,
    "detail": "Elimineres hovedsakelig uendret via nyrene; clearance følger kreatininclearance.",
    "advice": "Bruk CrCl-tabellen og egne råd ved hemodialyse.",
    "scope": "oral",
    "source": "https://www.ema.europa.eu/no/documents/product-information/lyrica-epar-product-information_no.pdf",
    "sourceName": "Lyrica kaps 150 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "M03BX01",
    "name": "Baklofen",
    "kind": "parent",
    "concern": true,
    "detail": "Peroralt baklofen utskilles i stor grad uendret via nyrene. Opphopning kan gi toksisitet.",
    "advice": "Kilden anbefaler forsiktighet og lavere doser ved redusert nyrefunksjon. Terminal nyresvikt krever særskilt nytte–risikovurdering. Dette gjelder peroral behandling, ikke intratekal dosering.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-07321.pdf",
    "sourceName": "Baklofen Viatris tab 10 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "C01AA05",
    "name": "Digoksin",
    "kind": "parent",
    "concern": true,
    "detail": "Utskilles hovedsakelig uendret i urin. Redusert nyrefunksjon kan gi opphopning.",
    "advice": "Kontroller vedlikeholdsdose, serumkonsentrasjon og elektrolytter. Metningsdose vurderes separat.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/12-9043.pdf",
    "sourceName": "Digoxin Aurora Medical tab 250 mikrog",
    "checked": "2026-11-30"
  },
  {
    "atc": "N05AN01",
    "name": "Litium",
    "kind": "parent",
    "concern": true,
    "detail": "Elimineres nesten utelukkende via nyrene. Væske- og natriumbalanse samt interaksjoner påvirker utskillelsen.",
    "advice": "Kontroller nyrefunksjon, serumlitium, væskestatus og interaksjoner; bruk preparatets egne doserings- og kontrollråd.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/23-15504.pdf",
    "sourceName": "Carblit tab 300 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "C07AA07",
    "name": "Sotalol",
    "kind": "parent",
    "concern": true,
    "detail": "Utskilles i hovedsak uendret via nyrene; halveringstiden forlenges ved redusert nyrefunksjon.",
    "advice": "Kontroller dose/intervall, EKG og elektrolytter. Legg merke til kildeangitt metode og kroppsoverflatejustert enhet.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/1995-01745.pdf",
    "sourceName": "Sotalol Viatris tab 40 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "C07AB03",
    "name": "Atenolol",
    "kind": "parent",
    "concern": true,
    "detail": "Det absorberte legemidlet utskilles i hovedsak uendret via nyrene.",
    "advice": "Dosejustering avhenger av graden av funksjonsnedsettelse. Kontroller metode og kroppsoverflatejustert enhet i tabellen.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/23-15298.pdf",
    "sourceName": "Atenolol Medical Valley tab 100 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "N03AX14",
    "name": "Levetiracetam",
    "kind": "parent",
    "concern": true,
    "detail": "Utskilles i urin som uendret legemiddel og en inaktiv hovedmetabolitt. Clearance avhenger av nyrefunksjonen.",
    "advice": "Preparatomtalen bruker kroppsoverflatejustert CrCl i voksentabellen. Kontroller også vekt og dialyse.",
    "scope": "oral",
    "source": "https://www.ema.europa.eu/no/documents/product-information/keppra-epar-product-information_no.pdf",
    "sourceName": "Keppra mikst oppl 100 mg/ml",
    "checked": "2026-11-30"
  },
  {
    "atc": "N06DX01",
    "name": "Memantin",
    "kind": "parent",
    "concern": true,
    "detail": "Memantin og metabolitter elimineres hovedsakelig via nyrene. Alkalisk urin kan forsinke utskillelsen ytterligere.",
    "advice": "Kontroller CrCl og toleranse. Lett funksjonsnedsettelse gir ikke nødvendigvis behov for dosejustering.",
    "scope": "oral",
    "source": "https://www.ema.europa.eu/no/documents/product-information/ebixa-epar-product-information_no.pdf",
    "sourceName": "Ebixa mikst oppl 5 mg/pumpetrykk",
    "checked": "2026-11-30"
  },
  {
    "atc": "M04AA01",
    "name": "Allopurinol",
    "kind": "metabolites",
    "concern": true,
    "detail": "Omdannes til aktivt oksypurinol, som utskilles via nyrene og kan akkumuleres.",
    "advice": "Kontroller startdose, opptitrering, uratrespons og særskilte råd ved alvorlig funksjonsnedsettelse/dialyse.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-05376.pdf",
    "sourceName": "Allopur tab 100 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "N02AA01",
    "name": "Morfin",
    "kind": "metabolites",
    "concern": true,
    "detail": "Metaboliseres blant annet til aktivt morfin-6-glukuronid, som utskilles via nyrene og kan gi forlenget effekt.",
    "advice": "Kontroller formulering, dose/intervall og tegn på opioidpåvirkning. Depot og korttidsvirkende preparater har ulike doseringsråd.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-07070.pdf",
    "sourceName": "Dolcontin depottab 10 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "N02AX02",
    "name": "Tramadol",
    "kind": "both",
    "concern": true,
    "detail": "Tramadol og metabolitter, inkludert aktivt O-desmetyltramadol, elimineres via nyrene. Eliminasjonen forsinkes ved nyresvikt.",
    "advice": "Kontroller formulering og intervall. Den undersøkte kapselomtalen fraråder bruk ved alvorlig nyresvikt.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-08268.pdf",
    "sourceName": "Nobligan kaps 50 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "B01AE07",
    "name": "Dabigatran",
    "kind": "parent",
    "concern": true,
    "detail": "Aktivt dabigatran elimineres hovedsakelig uendret i urin etter omdanning av prodrugget dabigatraneteksilat.",
    "advice": "Bruk Cockcroft–Gault og kontroller indikasjon, alder, interaksjoner og kontraindikasjoner.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/21-14404.pdf",
    "sourceName": "Dabigatran etexilate Medical Valley kaps 110 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "B01AF02",
    "name": "Apiksaban",
    "kind": "mixed",
    "concern": true,
    "detail": "Renal utskillelse står for omtrent 27 % av total clearance; også andre eliminasjonsveier bidrar.",
    "advice": "Dosevilkårene varierer med indikasjon, CrCl, alder, vekt og kreatinin. Renal utskillelse alene avgjør ikke dosen.",
    "scope": "oral",
    "source": "https://www.ema.europa.eu/no/documents/product-information/eliquis-epar-product-information_no.pdf",
    "sourceName": "Eliquis tab 2,5 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "B01AF01",
    "name": "Rivaroksaban",
    "kind": "mixed",
    "concern": true,
    "detail": "Omtrent en tredel av dosen utskilles uendret i urin. Resten omsettes, med utskillelse av inaktive metabolitter.",
    "advice": "Kontroller riktig styrke, indikasjon og CrCl. Doseringsrådene for 2,5 mg kan ikke overføres til andre behandlingsregimer.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/22-15065.pdf",
    "sourceName": "Rivaroxaban Medical Valley tab 2,5 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "B01AF03",
    "name": "Edoksaban",
    "kind": "mixed",
    "concern": true,
    "detail": "Renal clearance utgjør omtrent halvparten av total clearance.",
    "advice": "Kontroller CrCl, kroppsvekt og relevante P-gp-hemmere i doseringsavsnittet.",
    "scope": "oral",
    "source": "https://www.ema.europa.eu/no/documents/product-information/lixiana-epar-product-information_no.pdf",
    "sourceName": "Lixiana tab 15 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "A10BH01",
    "name": "Sitagliptin",
    "kind": "parent",
    "concern": true,
    "detail": "Elimineres hovedsakelig via nyrene, blant annet ved aktiv tubulær sekresjon.",
    "advice": "Bruk preparatomtalens GFR-inndeling. Behovet for justering avhenger av graden av funksjonsnedsettelse.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/20-13482.pdf",
    "sourceName": "Sitagliptin Glenmark tab 100 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "A10BH05",
    "name": "Linagliptin",
    "kind": "limited",
    "concern": false,
    "detail": "Elimineres hovedsakelig via avføring; renal utskillelse er liten.",
    "advice": "Preparatomtalen krever ikke renal dosejustering av linagliptin alene. Dette gjelder ikke automatisk andre virkestoffer i et kombinasjonspreparat.",
    "scope": "oral",
    "source": "https://www.ema.europa.eu/no/documents/product-information/trajenta-epar-product-information_no.pdf",
    "sourceName": "Trajenta tab 5 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "C08CA01",
    "name": "Amlodipin",
    "kind": "limited",
    "concern": false,
    "detail": "Metaboliseres hovedsakelig i leveren til inaktive metabolitter. En mindre del utskilles uendret i urin.",
    "advice": "Vanlig dosering anbefales ved redusert nyrefunksjon i preparatomtalen. Andre kliniske hensyn må fortsatt vurderes.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/16-11439.pdf",
    "sourceName": "Amlodipin Accord tab 10 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "C10AA05",
    "name": "Atorvastatin",
    "kind": "limited",
    "concern": false,
    "detail": "Elimineres hovedsakelig via galle etter metabolisme; renal eliminasjon er liten.",
    "advice": "Preparatomtalen krever ikke renal dosejustering. Interaksjoner og muskelbivirkninger må vurderes separat.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/16-11026.pdf",
    "sourceName": "Atorvastatin Accord tab 10 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "J01MA14",
    "name": "Moksifloksacin",
    "kind": "mixed",
    "concern": false,
    "detail": "Har både renal og ikke-renal utskillelse. Bare en del av dosen utskilles uendret i urin.",
    "advice": "Den undersøkte tablettomtalen krever ikke renal dosejustering, heller ikke ved kronisk dialyse. Andre kontraindikasjoner og risikofaktorer gjelder fortsatt.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/23-15799.pdf",
    "sourceName": "Xinaflox tab 400 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "J05AB01",
    "name": "Aciklovir",
    "kind": "parent",
    "concern": true,
    "detail": "Systemisk aciklovir utskilles hovedsakelig uendret via nyrene.",
    "advice": "Kontroller CrCl, hydrering, indikasjon og administrasjonsvei. Her er peroral behandling kartlagt; intravenøs behandling krever egen preparatomtale.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-07645.pdf",
    "sourceName": "Zovirax mikst susp 80 mg/ml",
    "checked": "2026-11-30"
  },
  {
    "atc": "J05AB11",
    "name": "Valaciklovir",
    "kind": "metabolites",
    "concern": true,
    "detail": "Omdannes til aktivt aciklovir, som elimineres via nyrene. Eksponeringen øker ved nedsatt nyrefunksjon.",
    "advice": "Bruk indikasjonens CrCl-tabell og egne råd ved dialyse. Kontroller hydrering og prøvetrend.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/08-6365.pdf",
    "sourceName": "Valaciclovir Sandoz tab 250 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "J02AC01",
    "name": "Flukonazol",
    "kind": "parent",
    "concern": true,
    "detail": "Utskilles hovedsakelig uendret i urin; clearance følger kreatininclearance.",
    "advice": "Skill mellom engangsdosering, metningsdose og gjentatte doser. Preparatomtalen krever ikke renal dosejustering ved engangsdosering.",
    "scope": "oral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-07599.pdf",
    "sourceName": "Diflucan kaps 100 mg",
    "checked": "2026-11-30"
  },
  {
    "atc": "J01DD04",
    "name": "Ceftriakson",
    "kind": "mixed",
    "concern": false,
    "detail": "Utskilles uendret både i urin og galle; ikke-renal utskillelse kan kompensere ved redusert nyrefunksjon.",
    "advice": "Vanligvis ingen dosereduksjon ved isolert redusert nyrefunksjon og normal leverfunksjon. Ved CrCl under 10 ml/min må øvre døgndose kontrolleres i preparatomtalen. Ved samtidig alvorlig nedsatt lever- og nyrefunksjon anbefales tett klinisk oppfølging av effekt og sikkerhet.",
    "scope": "parenteral",
    "source": "https://produktinformasjon.legemiddelsok.no/preparatomtaler/12-9161.pdf",
    "sourceName": "Ceftriaxon Fresenius Kabi pulv til inf væske oppl 2 g",
    "checked": "2026-11-30"
  }
];
 const labels={parent:'Virkestoffet elimineres renalt',metabolites:'Aktiv metabolitt elimineres renalt',both:'Virkestoff og aktiv metabolitt elimineres renalt',mixed:'Både renal og annen eliminasjon',limited:'Liten renal eliminasjon av virkestoffet'};
 const byAtc=new Map(evidence.map(e=>[e.atc,e]));
 byAtc.set('N03AX12',byAtc.get('N02BF01'));byAtc.set('N03AX16',byAtc.get('N02BF02'));
 const code=v=>String(v||'').trim().toUpperCase();
 const active=m=>!['Pausert','Seponert'].includes(m.status)&&m.schedule!=='Bruker ikke';
 const number=v=>{const s=String(v??'').trim().replace(',','.');return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)&&Number.isFinite(+s)?+s:null;};
 function renalDiagnosis(d){
  const c=code(d.code).replace(/\./g,'');
  return d.system==='ICD-10'?/^(?:N1[789]|I1[23])(?:\d{0,2})$/.test(c):d.system==='ICPC-2'&&/^(?:U88|U891)$/.test(c);
 }
 function context(p,diagnoses=[],cg=null){
  const age=number(p.age);if(age===null||age<18||age>=140)return null;
  if(p.dialysis)return {reason:'Dialyse er registrert. Bruk egne råd for dialyseform og tidspunkt; standardestimater avgjør ikke dosen.',special:true};
  if(p.stability==='unstable')return {reason:'Akutt eller skiftende nyrefunksjon er registrert. Vurder prøvetrend og legemidlene særskilt; standardestimater avgjør ikke dosen.',special:true};
  if(diagnoses.some(renalDiagnosis))return {reason:'En nyrediagnose er registrert. Diagnosen alene fastslår ikke dagens nyrefunksjon eller behov for doseendring. Avklar aktuelle prøver og stabilitet.',special:!!p.pregnant};
  const g=number(p.egfr),c=number(cg);
  if(p.stability==='stable'&&!p.pregnant&&((g>0&&g<60)||(c>0&&c<60)))return {reason:'Registrert eGFR eller beregnet CrCl er under 60. Dette åpner kildekontroll; 60 er ikke en universell dosegrense. Bruk kildens metode og enhet.'};
  return null;
 }
 function local(m,p){return /^(?:D|S|M02|R01|R02|R03)/.test(code(m.atc))||/øyedråp|øyesalve|nesespray|krem|salve|kutan|inhalasjon|intratekal|epidural/i.test([m.form,p?.form].join(' '));}
 function inScope(e,m,p){
  if(local(m,p))return false;
  const forms=[m.form,p?.form].filter(Boolean);
  // The catalogue often describes intrathecal baclofen only as infusion fluid.
  const oral=/tablett|tab\b|kapsel|kaps\b|mikstur|mikst\b|oral|peror|dråper/i;
  const parenteral=/injeksjon|infusjon|inj\b|inf\b/i;
  const accepted=e.scope==='oral'?oral:parenteral;
  return forms.length>0&&forms.every(f=>accepted.test(f));
 }
 function index(catalog){
  const products=new Map(catalog.map(p=>[p.id,p])),ingredients=new Map();
  for(const p of catalog){const e=byAtc.get(code(p.atc));if(!e||p.ingredientIds?.length!==1||!inScope(e,p,p))continue;
   const id=p.ingredientIds[0],previous=ingredients.get(id);
   if(previous&&previous.atc!==e.atc)ingredients.set(id,null);else if(!ingredients.has(id))ingredients.set(id,e);
  }
  return {products,ingredients};
 }
 function classify(m,idx){
  const p=idx.products.get(m.catalogId),mismatch=!!m.catalogId&&(!p||code(p.atc)!==code(m.atc));
  if(mismatch)return {entries:[],unknown:true,reason:'Preparatkoblingen stemmer ikke med ATC-koden. Velg preparatet på nytt før klassifisering.'};
  const product=p||null;
  if(local(m,product))return {entries:[],unknown:true,excluded:true,product,reason:'Lokalt preparat eller særskilt administrasjonsvei: systemisk klassifisering brukes ikke.'};
  const exact=byAtc.get(code(m.atc));
  if(exact&&(!product||!product.ingredientIds||product.ingredientIds.length<=1)&&inScope(exact,m,product))return {entries:[exact],unknown:false,product};
  if(product?.ingredientIds?.length>1){
   const mapped=product.ingredientIds.map(id=>idx.ingredients.get(id)).map(e=>e&&inScope(e,m,product)?e:null);
   return {entries:[...new Set(mapped.filter(Boolean))],unknown:mapped.some(e=>!e),product,combination:true};
  }
  return {entries:[],unknown:true,product,reason:'Virkestoffet eller denne legemiddelformen er ikke kartlagt. Dette betyr ikke at renal eliminasjon eller nyrehensyn er fraværende.'};
 }
 function assess(m,p,diagnoses,idx,cg=null,existing=null){
  if(!active(m))return null;
  const ctx=context(p,diagnoses,cg),classification=classify(m,idx);
  if(classification.excluded||(!ctx&&!existing))return null;
  // Legacy checks remain distinct from pharmacokinetic classification.
  const risk=classification.entries.some(e=>e.concern);
  // No new marker for low renal elimination, a documented non-adjustment case,
  // or unknown evidence. Separate pre-existing dose/lab checks keep their meaning.
  if(!risk&&!existing)return null;
  const label=existing?.label||'Mulig akkumulering';
  return {classification,label,attention:existing?existing.kind!=='missing':risk,reason:existing?.reason||ctx.reason,context:ctx};
 }
 const api={evidence,labels,active,renalDiagnosis,context,index,classify,assess};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(root)root.IMMRenalElimination=api;
})(typeof window!=='undefined'?window:null);
