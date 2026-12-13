// Interpret only explicit search terms. Do not write to the patient or infer an indication.
function sourceLookupText(value){
 return norm(String(value).normalize('NFKC')).replace(/[‐‑‒–—−]/g,'-').trim().replace(/\s+/g,' ')
  .replace(/\bhjerte[ -]svikt\b/g,'hjertesvikt')
  .replace(/\b(?:hoyt|hogt) blodtrykk\b/g,'hypertensjon')
  .replace(/\bdiabetes mellitus\b/g,'diabetes')
  .replace(/\bt([12])d(?:m)?\b/g,'dm$1')
  .replace(/\bnyresvikt akutt\b/g,'akutt nyresvikt')
  .replace(/\b(?:lungebetennelse|pneumonia)\b/g,'pneumoni')
  .replace(/\buvi\b/g,'urinveisinfeksjon')
  .replace(/\bsglt[ -]?2(?:[ -]hemmere?)?\b/g,'sglt2')
  .replace(/\b(?:primaerhelsetjeneste|allmennpraksis)\b/g,'primaerhelsetjenesten');
}
function sourceCodeQuery(text){
 const hit=text.match(/^(?:(icd-?10|icpc-?2)[: ]+)?([a-z]\d\d(?:\.?[a-z0-9]{1,3})?)$/);
 if(!hit)return null;
 const code=hit[2].toUpperCase(),systems=hit[1]?[hit[1].startsWith('icpc')?'ICPC-2':'ICD-10']:['ICD-10','ICPC-2'];
 const diagnoses=systems.filter(system=>validSourceDiagnosis(system,code)).map(system=>({system,code}));
 return {code,diagnoses};
}
function sourceCodeLabels(r,dx){
 return dx.diagnoses.flatMap(d=>{
  const codes=d.system==='ICD-10'?r.codes?.icd:r.codes?.icpc;
  const prefix=(codes||[]).filter(p=>p.length>=3&&diagnosisMatches(d,d.system==='ICD-10'?[p]:[],d.system==='ICPC-2'?[p]:[])).sort((a,b)=>b.length-a.length)[0];
  if(!prefix)return [];
  return [d.system+' '+d.code+(prefix.replace('.','')===d.code.replace('.','')?'':' · overordnet kode '+prefix)];
 });
}
// Only complete, catalogued names. Match the full numeric token (5 mg must not match 2.5 mg).
function sourceProductQuery(text){
 if(text.length<3||text.length>160)return null;
 const key=batchKey(text),atc=/^[a-z]\d\d[a-z]{2}\d\d$/.test(text);
 const names=batchMedicineIndex().names;
 let meds=atc?searchMedicines(text,500).filter(m=>m.atc===text.toUpperCase()&&m.ordinary&&!m.withdrawn):[...(names.get(key)||[])];
 if(!meds.length){
  const split=key.match(/^(.+?) (?:((?:tab|kaps|depottab|enterotab)) )?(\d+(?:\.\d+)?) (mg|g|mikrog|mcg|ml|ie)$/);
  if(!split)return null;
  const strength=split[3]+' '+split[4];
  meds=[...(names.get(split[1])||[])].filter(m=>{
   const name=medicineQueryText(m.name);
   return (!split[2]||sourceWordMatches(name,split[2]))&&sourceWordMatches(name,strength)&&!name.includes(strength+'/');
  });
 }
 if(!meds.length||meds.some(m=>['N06AX25','N06DX02'].includes(m.atc)||isNaturalProduct(m)))return null;
 const codes=new Set(meds.map(m=>m.atc).filter(code=>/^[A-Z]\d\d[A-Z]{2}\d\d$/.test(code)));
 const unambiguous=codes.size===1&&meds.every(m=>codes.has(m.atc))&&new Set(meds.map(m=>batchComposition(m.ingredients||[]))).size===1;
 const terms=new Set([key]);
 if(unambiguous)for(const m of meds){
  if(m.brand)terms.add(batchKey(m.brand));
  if(m.ingredients?.length===1)for(const name of [...m.ingredients,...(m.ingredientsEn||[])])terms.add(batchKey(name));
 }
 const spcs=new Map();
 for(const m of meds)if(isWeb(m.spc)&&!spcs.has(m.spc))spcs.set(m.spc,m);
 return {specific:atc||/\d/.test(text),codes:unambiguous?[...codes]:[],terms:[...terms].filter(x=>x.length>=3),spcs,meds,unambiguous};
}
function sourceProductHit(r,product){
 if(product.spcs.has(r.directUrl||r.url))return 'product';
 if(product.terms.some(term=>sourceWordMatches(sourceSearchRecord(r).text,term)))return 'name';
 if(!r.diagnosisOnly&&product.codes.some(code=>(r.codes?.atc||[]).some(p=>p===code)))return 'atc';
 if(r.sourceType==='drug-monograph'&&product.codes.some(code=>(r.codes?.atc||[]).some(p=>p.length>=5&&code.startsWith(p))))return 'group';
 return '';
}
function sourceLookup(value){
 const text=sourceLookupText(value);
 const empty={topics:[],words:[],qualifiers:[],aspects:[],criteria:[]};
 const dx=sourceCodeQuery(text);
 if(dx)return {...empty,dx};
 const score=text.match(/^cha[ -]?2ds[ -]?2[ -]?va(sc)?$/);
 if(score)return {...empty,focus:score[1]?'vasc':'va',only:score[1]?['r153']:['r151','r041']};
 if(/^(?:cockcroft[ -]?gault|cockcroft|crcl|kreatininclearance|creatinine clearance)$/.test(text))return {...empty,topics:['nyre'],focus:'crcl',only:['r054']};
 if(/^ckd[ -]?epi(?: 2021)?$/.test(text))return {...empty,topics:['nyre'],focus:'egfr',only:['r214','r215']};
 if(/^(?:hfref|hfpef|hfmref)$/.test(text))return {...empty,topics:['hjertesvikt'],focus:text,only:['r217']};
 if(/^(?:gravid(?:itet|e)? (?:med )?urinveisinfeksjon|urinveisinfeksjon (?:hos |ved )?gravid(?:itet|e)?)$/.test(text))return {...empty,focus:'pregnancy',only:['folder-3612ecd1c548']};
 // Combined questions keep the disease explicit. These pairings are for finding documents only.
 const pair=text.match(/^(.+?) (?:ved )?([a-z]\d\d(?:\.?\d{1,2})?)$/)?.slice(1)||text.match(/^([a-z]\d\d(?:\.?\d{1,2})?) (.+)$/)?.slice(1).reverse();
 if(pair){
  const dx=sourceCodeQuery(pair[1]),drug=sourceProductQuery(pair[0]);
  if(dx&&drug?.codes.length)return {...empty,dx,requestedAtc:drug.codes[0]};
 }
 const combined=text.match(/^(.+?) (?:ved )?(hjertesvikt|heart failure|ckd|kronisk nyresykdom|diabetes type 2|type 2 diabetes|dm2)$/)?.slice(1)||text.match(/^(hjertesvikt|heart failure|ckd|kronisk nyresykdom|diabetes type 2|type 2 diabetes|dm2) (.+)$/)?.slice(1).reverse();
 if(combined&&['A10BK01','A10BK03'].includes(sourceProductQuery(combined[0])?.codes[0])){
  const topic=/hjertesvikt|heart failure/.test(combined[1])?'hjertesvikt':/ckd|nyresykdom/.test(combined[1])?'nyre':'diabetes';
  return {...empty,topics:[topic],focus:'indication',only:[{hjertesvikt:'r217',nyre:'kdigo-ckd-2024',diabetes:'course-hdir-diabetes'}[topic]]};
 }
 if(!text||sourceWordIndex.has(text)||/^(stopp|start|stoppfall|stoppfrail)$/.test(text))return null;
 const drug=sourceProductQuery(text);
 return drug?{...empty,drug}:null;
}
function sourceFocusTier(r,pass,tier){
 const {q,context}=pass;
 if(q.drug){
  if(!q.drug.specific&&sourceTypeMeta(r)[2]==='guidance'&&!sourceWordMatches(sourceSearchRecord(r).text,batchKey(filters.q))&&!r.searchTerms?.some(term=>q.drug.terms.includes(batchKey(term))))return Math.max(tier,1);
  if(sourceProductHit(r,q.drug)==='group')return 1;
  return q.drug.specific&&r.sourceType!=='product-information'?1:tier;
 }
 if(context.hasContext&&context.diagnoses.length&&!context.defaults&&!sourceContext.showAll&&!pass.match(r).diagnosisHit&&r.sourceType!=='product-information')return Math.max(tier,1);
 const dx=q.dx?.diagnoses||context.diagnoses;
 const has=key=>q.topics.includes(key)||filters.topic===key;
 if(has('osteoporose')||dx.some(d=>diagnosisMatches(d,['M81'],['L95']))){
  if(!/osteoporos/.test(sourceSearchRecord(r).title))return Math.max(tier,1);
 }
 if(has('depresjon')&&!q.words.length&&!/depres|depress/.test(sourceSearchRecord(r).title))return Math.max(tier,1);
 if(q.topics.length===1&&has('lipid')&&!q.words.length&&!q.aspects.length&&r.id!=='hdir-lipid-assessment'&&r.id!=='r156')return Math.max(tier,1);
 if(q.topics.includes('nyre')&&q.topics.every(k=>['nyre','dosering'].includes(k))&&!q.words.length&&!q.qualifiers.length&&!q.criteria?.length){
  if(!q.topics.includes('dosering')&&/^(egfr|gfr|kreatinin|creatinine)$/.test(norm(filters.q).trim()))return ['r214','r017','r215'].includes(r.id)?0:Math.max(tier,1);
  if(q.topics.includes('dosering')&&!context.hasContext&&!['r055','r216','r021','r020'].includes(r.id))return Math.max(tier,1);
  if(r.taxonomy.primary.includes('diabetes'))return Math.max(tier,1);
 }
 return tier;
}
function sourceQueryExplanation(r,q){
 if(q.dx)return sourceCodeLabels(r,q.dx).join(' / ')+(q.requestedAtc?' · ATC '+q.requestedAtc+' · emnekobling, kontroller indikasjonen':'');
 if(q.drug){
  const hit=sourceProductHit(r,q.drug);
  return hit==='group'?'Legemiddelgruppe · sjekk preparat og indikasjon':hit==='product'?'Preparatomtale fra FEST · kontroller styrke og form':hit==='atc'?'Samme ATC-kode · kontroller indikasjon':'Navnet er nevnt i kilden · kontroller indikasjon og målgruppe';
 }
 const labels={indication:'Retningslinje for oppgitt tema · kontroller preparatomtalen for det valgte legemidlet',va:'CHA₂DS₂-VA · se risikovurdering ved atrieflimmer',vasc:'CHA₂DS₂-VASc · en annen skår enn CHA₂DS₂-VA',pregnancy:'Se delanbefalingen om gravide ved akutt cystitt',crcl:'Kreatininclearance · Cockcroft–Gault',egfr:'eGFR · CKD-EPI',hfref:'HFrEF',hfmref:'HFmrEF',hfpef:'HFpEF'};
 if(q.focus)return labels[q.focus]+(q.focus.startsWith('hf')?' · overordnet retningslinje for hjertesvikt':'');
 return '';
}
function sourceLookupPanel(pass,list){
 const {q,context}=pass;
 if(sourceDirectoryMode())return '';
 if(q.dx&&q.dx.diagnoses.length>1&&!q.requestedAtc)return '<p class="smalltext">Koden finnes i to kodeverk. Avgrens til '+q.dx.diagnoses.map(d=>'<button type="button" class="textlink" data-action="source-suggest" data-query="'+esc(d.system+' '+d.code)+'">'+esc(d.system+' '+d.code)+'</button>').join(' eller ')+'.</p>';
 if(!q.drug||context.hasContext||filters.fav||filters.cat||filters.purpose||filters.topic||filters.tags.length||filters.access&&filters.access!=='open'||filters.sourceType&&filters.sourceType!=='product-information')return '';
 const urls=new Set(list.map(r=>r.directUrl||r.url));
 const products=[...q.drug.spcs.values()].filter(m=>!urls.has(m.spc));
 if(!products.length)return '';
 const links=products.map(m=>{
  const names=[...new Set(q.drug.meds.filter(x=>x.spc===m.spc).map(x=>x.name))];
  return '<li>'+external(m.spc,names.join(' / '))+'</li>';
 }).join('');
 return '<details class="source-products"'+(products.length===1||!list.length?' open':'')+'><summary>Preparatomtaler fra FEST ('+products.length+')</summary><p class="smalltext">Velg riktig preparat, styrke og form. Samme dokument kan dekke flere pakninger.</p><ul>'+links+'</ul></details>';
}
function sourceDrugSpelling(){
 const key=norm(filters.q).trim(),names=new Set();
 if(!/^[a-z]{6,28}$/.test(key)||sourceDirectoryMode())return '';
 const index=batchMedicineIndex().names;
 // One extra letter or an adjacent swap. Suggestions never select an ingredient.
 for(let i=0;i<key.length;i++){
  const a=key.slice(0,i),b=key.slice(i+1);
  for(const candidate of [a+b,...(b?[a+b[0]+key[i]+b.slice(1)]:[])]){
   if(key===candidate)continue;
   for(const m of index.get(candidate)||[])if(candidate===batchKey(m.brand))names.add(m.brand);
  }
 }
 if(names.size!==1)return '';
 const name=esc([...names][0]);
 return '<p>Mente du <button class="textlink" data-action="source-suggest" data-query="'+name+'">'+name+'</button>? Kontroller navnet før du velger.</p>';
}
function sourceNoResults(q,suggested=false){
 const advice=q.dx&&!q.dx.diagnoses.length?'Kontroller koden og kodeverket.':q.topics.includes('pediatri')&&!filters.pediatric?'Velg «Vis også pediatri» i Filtre og tilgang. Voksenkilder kan ha andre avgrensninger.':'Kontroller stavemåte og filtre. Behold alder, graviditet og behandlingssted når de har betydning.';
 const externalOptions=['https://www.helsedirektoratet.no/retningslinjer','https://metodebok.no/','https://www.legemiddelhandboka.no/','https://www.legemiddelsok.no/'].map((url,i)=>external(url,['Helsedirektoratet','Metodebok','Legemiddelhåndboka','Legemiddelsøk'][i])).join(' · ');
 const separate=!sourceDirectoryMode()&&q.topics.length>1&&!q.topics.some(k=>['pediatri','graviditet'].includes(k))&&!q.qualifiers.length&&!q.words.length&&!q.aspects.length?'<p>Vil du søke på ett tema om gangen? '+q.topics.map(k=>'<button class="textlink" data-action="source-suggest" data-query="'+esc(DATA.searchTopics[k].terms[0])+'">'+esc(DATA.searchTopics[k].label)+'</button>').join(' · ')+'</p>':'';
 return '<div class="empty">'+(suggested?'':'<h3>Ingen direkte treff</h3><p>'+advice+'</p>'+(sourceSpellingSuggestion()||sourceDrugSpelling())+separate)+'<details><summary>Søk selv hos en fagkilde</summary><p>Åpner fagportalen uten å sende søket ditt. Skriv bare faguttrykk, aldri pasientopplysninger.</p>'+externalOptions+'</details></div>';
}
