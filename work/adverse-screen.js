/* Adult symptom screening. Keys pin the reviewed SPC (SHA-256 prefix, unique in
 * the catalogue of reviewed texts). No ATC inference or free-text NLP.
 * [frequency, registered symptoms, qualifier, source term if related]. */
const ADVERSE_LABELS={very:'Svært vanlig',common:'Vanlig',less:'Mindre vanlig',rare:'Sjelden',veryRare:'Svært sjelden',unknown:'Ikke kjent',ungraded:'Ikke entydig angitt'};
const SPC_LEVELS=['','Svært vanlig','Vanlig','Mindre vanlig','Sjelden','Svært sjelden','Ikke kjent'];
const ADVERSE_TERMS={
 'Svimmelhet':['dizziness','svimmel'], 'Tretthet':['trøtthet','tiredness'],
 'Uro':['rastløshet','restlessness'],'Døsighet':['søvnighet','somnolens','somnolence','drowsiness'],
 'Hodepine':['headache'],'Munntørrhet':['dry mouth'],'Kvalme':['nausea'],'Oppkast':['vomiting','brekninger'],
 'Forstoppelse':['constipation','obstipasjon'],'Diaré':['diarrhea','diarrhoea','løs avføring'],
 'Hjertebank':['palpitasjoner','palpitations'],'Tungpust':['dyspné','dyspnoea','dyspnea'],
 'Besvimelse':['synkope','syncope'],'Muskelsmerter':['myalgi','myalgia'],'Leddsmerter':['artralgi','arthralgia'],
 'Skjelving':['tremor'],'Søvnvansker':['insomni','søvnløshet','insomnia'],'Svette':['svetting','sweating'],
 'Kløe':['pruritus','itching'],'Hudutslett':['utslett','rash'],'Hoste':['cough'],'Tørrhoste':['dry cough'],
 'Ødem':['edema','oedema'],'Hevelse i beina':['hevelse i bena','ankelhevelse','leggødem','benødem'],
 'Nedsatt matlyst':['nedsatt appetitt'],'Neseblod':['neseblødning','epistakse'],'Tåkesyn':['sløret syn','blurred vision'],
 'Svelgevansker':['dysfagi'],'Vektøkning':['weight gain'],'Magesmerter':['abdominal pain'],'Utmattelse':['exhaustion','fatigue'],
 'Smaksforstyrrelser':['dysgeusi'],'Langsom puls':['bradykardi'],'Rask puls':['takykardi'],'Svimmelhet ved oppreisning':['ortostatisk svimmelhet']
};
const ADVERSE_SYMPTOMS={
 '6c28de3c3049':[["common", "Hodepine"], ["less", "Oppkast|Tretthet"]],
 '9b3232e6e875':[["less", "Synsforstyrrelser"]],
 'ac2235dfd10a':[["common", "Hodepine"], ["less", "Oppkast"]],
 '3e087029ee79':[["common", "Urininkontinens"]],
 '3005c7792583':[["ungraded", "Tungpust", "Ulike frekvenser for de to kildeordene."]],
 '892658678e88':[['very','Ødem'],['common','Hodepine|Svimmelhet|Hjertebank|Kvalme|Magesmerter|Tretthet'],['common','Hevelse i beina','','Ankelhevelse']],
 '614739aeb7b5':[['very','Dehydrering']],
 '50a10f091198':[['common','Døsighet|Tretthet|Hodepine|Kvalme|Diaré']],
 '76411985e99c':[['common','Tørrhoste|Svimmelhet|Hodepine|Kvalme|Diaré|Hudutslett'],['common','Hoste','','Tørrhoste']],
 '1f9f719e39e0':[['ungraded','Svimmelhet|Hodepine','Hos voksne er svimmelhet og hodepine vanlige ved hypertensjon og svært sjeldne ved hjertesvikt. Avklar indikasjonen.']],
 '1ae3d70d8d07':[['very','Tretthet'],['common','Svimmelhet|Hodepine|Langsom puls|Hjertebank|Tungpust ved aktivitet|Kvalme']],
 '7ff6fc7409a3':[['common','Muskelsmerter|Muskelkramper|Leddsmerter|Hodepine|Kvalme|Forstoppelse|Diaré']],
 'd1db14f34d87':[['rare','Hodepine|Svimmelhet|Tåkesyn|Forstoppelse|Magesmerter|Diaré|Kvalme|Oppkast|Hudutslett|Kløe|Muskelsmerter|Muskelkramper'],['veryRare','Søvnvansker|Hukommelsesvansker']],
 '071279c64f0c':[['common','Blødning|Kvalme|Blåmerker'],['common','Neseblod','Ved atrieflimmer eller behandling og sekundærforebygging av DVT/lungeemboli. Kontroller indikasjonen.'],['common','Hudutslett','Ved behandling eller sekundærforebygging av DVT/lungeemboli. Kontroller indikasjonen.']],
 '6985119a7de7':[['very','Blødning']],
 'e70c3f58c843':[['common','Blødning','','Økt blødningstendens']],
 '56c61f247617':[['common','Blåmerker|Neseblod|Diaré|Magesmerter']],
 'd4ccb6f37858':[['very','Kvalme|Oppkast|Diaré|Magesmerter|Nedsatt matlyst','Særlig ved behandlingsstart.'],['common','Smaksforstyrrelser']],
 '4cc185905c34':[['common','Tørste|Forstoppelse|Kløe|Hudutslett'],['common','Hyppig vannlating','','Økt vannlating']],
 'b3543a2bd779':[['common','Svimmelhet|Ryggsmerter|Hudutslett'],['common','Hyppig vannlating','','Økt vannlating']],
 '2474db171a71':[['common','Hodepine','Gjelder sitagliptin alene.']],
 '8838a57791dd':[['common','Hodepine|Magesmerter|Forstoppelse|Diaré|Kvalme|Oppkast']],
 '492601ef9d01':[['less','Hodepine|Svimmelhet|Diaré|Kvalme']],
 'fc3a57205a51':[['common','Forstoppelse|Kvalme'],['ungraded','Hodepine','Vanlig ved akutt diaré og mindre vanlig ved kronisk diaré.'],['ungraded','Svimmelhet','Mindre vanlig ved akutt diaré og vanlig ved kronisk diaré.']],
 '674e7202efd0':[['very','Døsighet|Svimmelhet|Ustøhet|Tretthet'],['common','Vektøkning|Kvalme|Oppkast|Synsforstyrrelser|Hodepine'],['common','Ødem|Hevelse i beina','','Perifert ødem']],
 '65e100950a25':[['very','Svimmelhet|Døsighet|Hodepine'],['common','Vektøkning|Ustøhet|Munntørrhet|Kvalme|Forstoppelse|Tåkesyn|Tretthet'],['common','Ødem|Hevelse i beina','','Perifert ødem']],
 'af2ebed16d93':[['very','Forstoppelse|Kvalme|Oppkast|Døsighet|Svimmelhet|Hodepine|Kløe'],['common','Munntørrhet|Nedsatt matlyst|Forvirring|Søvnvansker|Svette|Tretthet']],
 '0848ca9753aa':[['very','Kvalme|Svimmelhet'],['common','Forstoppelse|Munntørrhet|Oppkast|Hodepine|Døsighet|Svette|Tretthet'],['rare','Skjelving|Besvimelse|Hallusinasjoner|Forvirring|Angst']],
 '865223c25b7d':[['very','Kvalme|Diaré|Munntørrhet|Søvnvansker|Svimmelhet|Døsighet|Hodepine|Tretthet'],['common','Skjelving|Forstoppelse|Svette|Vektøkning']],
 '762ac9e60fc5':[['very','Kvalme|Munntørrhet|Hodepine|Døsighet'],['common','Svimmelhet|Forstoppelse|Diaré|Svette|Søvnvansker']],
 '33e294ea01fe':[['very','Munntørrhet|Forstoppelse|Kvalme|Døsighet|Svimmelhet|Skjelving|Hjertebank|Vektøkning|Svette'],['common','Forvirring|Tretthet']],
 '1b37d70786f1':[['common','Døsighet|Munntørrhet'],['common','Tretthet','Tretthet om morgenen.'],['common','Smaksforstyrrelser','Bitter smak.'],['less','Svimmelhet|Hodepine|Kvalme|Oppkast|Utmattelse'],['rare','Forvirring|Hallusinasjoner|Angst|Tungpust|Hudutslett|Kløe'],['rare','Fall','Hovedsakelig hos eldre.'],['unknown','Muskelsvakhet|Hukommelsesvansker'],['unknown','Uro','','Rastløshet']],
 'df462bcb37fc':[['ungraded','Døsighet','Teksten angir 10–15 %, mens tabellen angir vanlig. Kontroller punkt 4.8.']],
 'e0762c49b562':[['very','Diaré|Kvalme|Hodepine'],['common','Oppkast|Muskelkramper|Søvnvansker|Svimmelhet|Besvimelse|Urininkontinens|Tretthet']],
 '3c0fa99fa581':[['common','Kvalme|Munntørrhet|Hallusinasjoner|Forvirring|Døsighet']],
 '574479587b81':[['common','Magesmerter|Kvalme|Oppkast|Diaré|Forstoppelse|Hodepine|Svimmelhet|Hudutslett']],
 'f899a71621d4':[['very','Muskelsmerter|Leddsmerter','','Smerter i muskler, ledd eller skjelett'],['common','Magesmerter|Forstoppelse|Diaré|Svelgevansker|Hodepine|Svimmelhet'],['common','Halsbrann','','Sure oppstøt']],
 '983fbcd71453':[['common','Ødem','Risiko avhenger blant annet av dose og varighet.']],
 'ee71cf4907bd':[['common','Magesmerter|Diaré|Forstoppelse']],
 'c3f5a71ea40d':[['common','Skjelving|Hodepine|Svimmelhet|Rask puls']],
 'f3b1c04ae25c':[['common','Hoste|Svelgevansker']],
 'c1d6f353657e':[['ungraded','Hjertebank|Skjelving|Svette|Søvnvansker|Diaré','Ved for høy dose eller for rask doseøkning. Frekvens er ikke tallfestet.']],
 '29263f3ba5c9':[['common','Diaré|Kvalme|Hudutslett']],
 '5846076eef28':[['common','Diaré|Kvalme|Oppkast|Magesmerter|Smaksforstyrrelser|Hodepine|Søvnvansker|Hudutslett|Svette','Gjelder gjennomgåtte orale formuleringer.']]
};

function reviewedSymptomPage(source,symptom){
 // Where a specific row has been checked visually, go to it directly.
 // Otherwise open the beginning of the adverse reaction section.
 switch(source.sha256.slice(0,12)){
  case '1b37d70786f1':return 6; // Imovane
  case '0848ca9753aa':return ['Tretthet','Svette','Forstoppelse','Munntørrhet','Oppkast','Kvalme'].includes(symptom)?7:6;
  case 'd1db14f34d87':return 13; // Simvastatin Bluefish
  case '492601ef9d01':return 6; // Pantoprazol Actavis
  case 'e0762c49b562':if(['Diaré','Kvalme','Svimmelhet','Oppkast','Besvimelse','Søvnvansker'].includes(symptom))return 5;break;
 }
 return source.pages[0];
}
function symptomKey(text){return norm(text).trim().replace(/\s+/g,' ');}
function symptomSearchTerms(name){return (ADVERSE_TERMS[name]||[]).join(' ');}
let adverseDictionary,activeAdverseSources;
function adverseFresh(date){
 const days=(Date.now()-Date.parse(date+'T00:00:00Z'))/86400000;
 return days>=-1&&days<35;
}
function unavailableAdverseSource(index,product,name){
 const url=product.spc;
 if(!url)return {name,reason:'FEST mangler lenke til preparatomtalen.'};
 const [code,day]=index.unavailable[url]||[];
 if(code==='notFound')return {name,reason:'Lenken ga «ikke funnet» (404) den '+day+'. Kontroller gjeldende preparatomtale.'};
 if(code==='form')return {name,reason:'Preparatomtalen er hentet, men styrke og legemiddelform må kontrolleres.',url};
 if(code==='leaflet')return {name,reason:'Lenken viste et pakningsvedlegg. Punkt 4.8 er ikke undersøkt.',url,link:'Pakningsvedlegg'};
 if(code==='english')return {name,reason:'Engelsk preparatomtale. Kontroller punkt 4.8 manuelt.',url,link:'Åpne engelsk SPC'};
 if(code==='boundary')return {name,reason:'Overgangen fra punkt 4.8 til 4.9 er uklar i tekstuttrekket. Kontroller manuelt.',url};
 return {name,url,link:'Åpne kilde',reason:code?'Kilden må kontrolleres før søk.':'Kilden mangler i den lokale indeksen. Kontroller punkt 4.8 manuelt.'};
}

// Preserve distinct source terms even when the user selects a broader symptom.
function respiratorySelection(items){
 if(DATA.adverseIndex&&!DATA.adverseIndex.respiratoryRows)return null;
 const keys=new Set(items.map(symptomKey));
 const broad=['tungpust','dyspnea','dyspnoea'].some(k=>keys.has(k));
 return {dyspnea:broad||keys.has('dyspne'),long:broad||keys.has('tungpustethet')};
}
function respiratoryFindings(product,selection,entry,proof){
 const fallback={...entry,candidate:0};
 if(!entry.candidate)return [fallback];
 const [url,name,form,rows]=proof||[];
 if(url!==product.spc||name!==product.name||form!==product.form||
    rows?.[0]?.[1]!==entry.candidate||rows[0][2]!==entry.pages[0])return [fallback];
 if(rows.length===1&&!selection.dyspnea)return [{...fallback,sourceTerm:rows[0][0],relatedOnly:true}];
 const different=rows.length===2&&rows[1][1]>0&&rows[1][1]!==rows[0][1];
 return rows.filter((r,i)=>i?selection.long:selection.dyspnea).map(([sourceTerm,candidate,page,wordScope])=>
  ({...entry,sourceTerm,candidate,pages:[page],wordScope,different,sourceChecked:rows.length===2}));
}
function symptomScreen(items){
 if(!adverseDictionary){
  adverseDictionary=new Map();
  for(const x of PATIENT_SYMPTOMS){
   const name=x.split('|')[0];
   for(const term of [name,...(ADVERSE_TERMS[name]||[])])adverseDictionary.set(symptomKey(term),name);
  }
 }
 const respiratory=respiratorySelection(items);
 const selected=new Set(),manual=[];
 for(const item of items){
  const name=respiratory&&symptomKey(item)==='tungpustethet'?'Tungpust':adverseDictionary.get(symptomKey(item));
  if(name)selected.add(name);else manual.push(item);
 }
 const result={selected,manual,hits:[],texts:[],scanned:0,other:[],count:0,covered:0};
 const age=String(state.profile.age??'').trim();
 if(!/^\d{1,3}$/.test(age)||+age<18||+age>120){result.ageMissing=!age;result.outside=true;return result;}
 if(!selected.size)return result;
 if(!activeAdverseSources)activeAdverseSources=new Set(DATA.catalog.meds.filter(p=>!p.withdrawn&&p.spc).map(p=>p.spc));
 for(const m of state.meds){
  if(!spcUseActive(m))continue;
  const product=medicineIndex.get(m.catalogId);
  const name=m.name||'Ukjent legemiddel';
  const skip=(reason,noHit=false)=>result.other.push({name,reason,noHit,url:product?.spc});
  result.count++;
  if(!product||product.atc!==m.atc||norm(product.name)!==norm(name)||norm(product.form)!==norm(m.form)||
     (m.spc&&m.spc!==product.spc)||(Array.isArray(m.ingredients)&&m.ingredients.length&&
      m.ingredients.map(norm).sort().join('|')!==product.ingredients.map(norm).sort().join('|'))){
   result.other.push({name,reason:'Velg et entydig FEST-preparat og kontroller formen.'});continue;
  }
  if(product.withdrawn){skip('Alle kjente pakninger er merket avregistrert i FEST.');continue;}
  const index=DATA.adverseIndex;
  const base=index?.documents[index.byUrl[product.spc]];
  const scoped=index?.byProduct?.[product.id];
  const doc=base?.[1]>1&&index.candidates===true&&scoped?.[0]===product.spc&&
   scoped[1]===product.name&&scoped[2]===product.form&&scoped[3]?.[0]===base[0]&&scoped[3][1]===1
   ?scoped[3]:index?.unavailable?.[product.spc]?.[0]==='form'?null:base;
  const used=!!currentMedicineProduct(m);
  const match=reviewedAdverse(m);
  const source=match?.exact?match:null;
  if(source&&DATA.spcBlocked?.includes(source.sha256)){skip('Preparatomtalen er endret. Kontroller den gjeldende originalen.');continue;}
  const validDate=!DATA.adverseDates||adverseFresh(DATA.adverseDates[source?.sha256]);
  const usable=source?.exact&&validDate&&(!DATA.adverseChecks||DATA.adverseChecks[source.sha256]==='verified');
  if(index&&!adverseFresh(index.date)){skip('Indeksen må oppdateres før nytt oppslag.');continue;}
  const prior=result.texts.length;
  if(doc&&adverseFresh(doc[0])){
   result.scanned++;
   for(const [id,level,...pages] of doc[2]){
    const symptom=index.names[id];
    if(!selected.has(symptom)||!pages.length)continue;
    const breathing=respiratory&&symptom==='Tungpust';
    const longOnly=breathing&&!respiratory.dyspnea;
    if(usable&&(!longOnly||source.respiratoryTerms)&&ADVERSE_SYMPTOMS[source.sha256.slice(0,12)]?.some(rule=>rule[1].split('|').includes(symptom)))continue;
    const detail=doc[1]===1&&(!source||usable)&&index.candidates===true&&doc[3]?.[id];
    if(!longOnly&&Array.isArray(detail)&&Number.isInteger(detail[0])&&detail[0]>=0&&detail[0]<=6&&pages.includes(detail[1])){
     const [candidate,page,condition,extra]=detail;
     result.texts.push({name,symptom,used,url:product.spc,pages:extra?[page,extra]:[page],date:doc[0],candidate,condition,qualified:true});
     continue;
    }
    const candidate=doc[1]===1&&pages.length===1&&Number.isInteger(level)&&SPC_LEVELS[level]&&
     (!source||usable)&&index.candidates===true?level:0;
    const wordScope=!candidate&&doc===base&&doc[1]===1&&index.wordScopes?.[product.spc]?.[id];
    const entry={name,symptom,used,url:product.spc,pages,date:doc[0],multiple:doc[1]>1,candidate,wordScope};
    if(breathing&&wordScope){
     entry.sourceTerm='tungpustethet';
     entry.relatedOnly=!respiratory.long;
    }
    if(breathing&&candidate)result.texts.push(...respiratoryFindings(product,respiratory,entry,index.respiratoryRows[product.id]));
    else result.texts.push(entry);
   }
  }
  const found=result.texts.length>prior;
  if(!source||!activeAdverseSources.has(source.url)){
   if(!found){
    if(!doc&&index?.unavailable)result.other.push(unavailableAdverseSource(index,product,name));
    else if(!doc||!adverseFresh(doc[0]))skip('Ingen oppdatert preparatomtale i utvalget.');
    else if(doc[1]!==1)skip('Flere preparatomtaler i samme fil. Kontroller formen.');
    else skip('Ingen av de valgte symptomene ble funnet i ordindeksen.',true);
   }
   continue;}
  const status=DATA.adverseChecks?.[source.sha256];
  if(!validDate||(DATA.adverseChecks&&status!=='verified')){
   if(!found)skip(status==='conflict'?'Kildene gir ulike frekvenser.':status==='changed'?'Preparatomtalen er endret. Ny fagkontroll kreves.':'Kilden kunne ikke bekreftes ved siste kontroll.');continue;
  }
  const rules=ADVERSE_SYMPTOMS[source.sha256.slice(0,12)];
  if(!rules){skip('Mangler symptomkoblinger.');continue;}
  result.covered++;
  const before=result.hits.length;
  for(const [frequency,terms,condition,related] of rules){
   for(const symptom of terms.split('|'))if(selected.has(symptom)){
    if(symptom==='Tungpust'&&respiratory&&source.respiratoryTerms){
     for(const [sourceTerm,grade] of source.respiratoryTerms){
      if(symptomKey(sourceTerm)==='dyspne'?respiratory.dyspnea:respiratory.long)
       result.hits.push({symptom,sourceTerm,frequency:grade,different:true,source,name,used,product,page:source.pages[0]});
     }
     continue;
    }
    if(symptom==='Tungpust'&&respiratory&&!respiratory.dyspnea)continue;
    const entry=doc&&adverseFresh(doc[0])&&doc[1]===1&&doc[2].find(([id])=>index.names[id]===symptom);
    const proof=entry&&doc!==base&&doc[3]?.[entry[0]];
    const rowPage=proof&&SPC_LEVELS[proof[0]]===ADVERSE_LABELS[frequency]&&entry.slice(2).includes(proof[1])?proof[1]:null;
    result.hits.push({symptom,frequency,condition,related,source,name,used,product,pages:frequency==='ungraded'&&entry?.length>3?entry.slice(2):undefined,page:rowPage??(entry?.length===3?entry[2]:reviewedSymptomPage(source,symptom))});
   }
  }
  if(!found&&result.hits.length===before)skip('Ingen av de valgte symptomene ble funnet i kildeutvalget.',true);
 }
 result.texts.sort((a,b)=>(a.candidate||7)-(b.candidate||7)||a.name.localeCompare(b.name,'nb'));
 const ranks=Object.keys(ADVERSE_LABELS);
 result.hits.sort((a,b)=>ranks.indexOf(a.frequency)-ranks.indexOf(b.frequency)||a.name.localeCompare(b.name,'nb'));
 return result;
}

function reactionGroups(selected,entries,wordOnly=false){
 const groups=new Map([...selected].map(symptom=>[symptom,[]]));
 for(const hit of entries)groups.get(hit.symptom).push(hit);
 const rank=hit=>hit.frequency?Object.keys(ADVERSE_LABELS).indexOf(hit.frequency)+1:(hit.candidate||8);
 const row=hit=>{
  const label=hit.frequency?ADVERSE_LABELS[hit.frequency]:SPC_LEVELS[hit.candidate];
  const machine=hit.candidate&&!hit.qualified&&!hit.sourceChecked;
  const pages=hit.pages||[hit.page];
  const notes=[wordOnly&&'Kun ordtreff',hit.relatedOnly&&'Beslektet ord',hit.different&&'Ulike frekvenser i samme SPC',wordOnly&&hit.wordScope,!hit.used&&'Bruk uavklart',machine&&'Maskinlest frekvens',
   (hit.condition||hit.related)&&'Med forbehold'].filter(Boolean);
  return `<li><details class="reaction-info">
   <summary><span class="reaction-product">${esc(hit.name)}${hit.sourceTerm?' · <strong>'+esc(hit.sourceTerm)+'</strong>':''}${notes.length?'<small>'+notes.join(' · ')+'</small>':''}</span>
    ${label?'<span class="reaction-frequency"><span>'+esc(label)+'</span></span>':''}</summary>
   <div class="reaction-source">
    ${hit.different?'<p>Dyspné og tungpustethet står i ulike frekvenskolonner. Kategorien gjelder bare ordet på denne raden.</p>':''}
    ${hit.related?'<p>Beslektet funn i kilden: '+esc(hit.related)+'</p>':''}
    ${hit.condition?'<p>'+esc(hit.condition)+'</p>':''}
    ${hit.multiple?'<p>PDF-en inneholder flere preparatomtaler. Kontroller preparat og form.</p>':''}
    ${pages.map(n=>external((hit.url||hit.source.url)+'#page='+n,'SPC 4.8 · side '+n)).join(' · ')}
    ${hit.date?' · Kontrollert for endringer '+esc(hit.date):''}
   </div></details></li>`;
 };
 return [...groups].filter(([,hits])=>hits.length).map(([symptom,hits])=>{
  hits.sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name,'nb'));
  return '<section class="reaction-group"><h5>'+esc(symptom)+'</h5><ul>'+hits.map(row).join('')+'</ul></section>';
 }).join('');
}

function adverseScreenHtml(items,lookup=false){
 // The public screen has only the existing reviewed selection. Extra data are local.
 if(!items.length||!state.meds.length)return '';
 if(DATA.adverseIndex&&!DATA.adverseChecks)return '<p class="hint">Bivirkningsindeksen mangler kildekontroll.</p>';
 const r=symptomScreen(items);
 if(r.outside)return '<p class="hint">Bivirkningssøk for voksne · '+(r.ageMissing?'Registrer alder for å se mulige sammenhenger.':'Alderen er utenfor det vurderte området (18–120 år).')+'</p>';
 const manual=r.manual.length?'<p class="hint">Ikke tolket automatisk: '+r.manual.map(esc).join(' · ')+'. Velg et symptom fra listen.</p>':'';
 if(!r.selected.size)return lookup?'':manual;
 if(!r.count)return '<p class="hint">Ingen aktuelle legemidler å sammenligne med.</p>'+manual;
 const graded=r.texts.filter(h=>h.candidate);
 const withdrawal=r.texts.filter(h=>h.qualified&&!h.candidate);
 const unresolved=r.texts.filter(h=>!h.qualified&&!h.candidate);
 const missing=r.other.filter(x=>!x.noHit);
 const negative=r.other.filter(x=>x.noHit);
 const found=[...r.hits,...graded];
 const otherGroup=(title,rows)=>rows.length?'<details><summary>'+title+' · '+rows.length+'</summary><ul>'+
  rows.map(o=>'<li><strong>'+esc(o.name)+'</strong> · '+esc(o.reason)+(o.url?' '+external(o.url,o.link||'Preparatomtale'):'')+'</li>').join('')+'</ul></details>':'';
 return `<section class="symptom-screen${found.length?' has-reactions':''}" aria-label="Mulige bivirkninger">
  <h4>${lookup?'Oppslag i legemiddellisten':'Bivirkningssøk'}</h4>
  <p class="smalltext">Voksne · ${DATA.adverseIndex?'Punkt 4.8 søkt for '+r.scanned+' av '+r.count+' legemidler.':r.covered+' av '+r.count+' legemidler har et kildeutvalg. Avgrenset til 44 preparatomtaler med utvalgte symptomer.'}
   ${unresolved.length?'Ordtreff viser bare at symptomet er nevnt i teksten. ':found.length||withdrawal.length?'Et treff viser en mulig sammenheng. ':''}Manglende treff utelukker ikke bivirkning.</p>
  ${found.length||withdrawal.length?'<p class="smalltext">Åpne preparatraden for kilde og forbehold.</p>':''}
  ${reactionGroups(r.selected,found)}
  ${withdrawal.length?'<h4 class="reaction-withdrawal">Ved seponering</h4>'+reactionGroups(r.selected,withdrawal):''}
  ${unresolved.length?'<details><summary>Usikre ordtreff · '+unresolved.length+'</summary><p class="smalltext">Frekvens ikke fastslått. Ordet kan gjelde andre situasjoner enn vanlig bruk.</p>'+reactionGroups(r.selected,unresolved,true)+'</details>':''}
  ${otherGroup(lookup?'Mangler grunnlag for søk i de 44 kildeutvalgene':'Mangler grunnlag for søk',missing)}
  ${otherGroup(DATA.adverseIndex?.unavailable?'Ingen treff i undersøkt kilde':'Ingen treff i utvalget',negative)}
  ${manual}
  <details><summary>Om frekvens og videre vurdering</summary><p>«Ikke kjent» er kildens frekvenskategori. Ved ulike frekvenser må du avklare hvilken gruppe som gjelder. Hyppigheten gjelder den angitte gruppen i preparatomtalen. Den sier ikke hvor sannsynlig det er at legemidlet forklarer symptomet hos denne personen.</p>
  <p>Kontroller tidsforløp, doseendringer, andre årsaker og punkt 4.8. Bare utvalgte bivirkninger er med. Symptomer ved seponering må vurderes separat.</p>
  ${external('https://www.dmp.no/bivirkninger-og-sikkerhet/meld-bivirkninger/bivirkningsmelding-helsepersonell','DMP · meld mistenkt bivirkning')}</details></section>`;
}
function refreshAdverseScreen(){
 const node=document.querySelector('[data-adverse-screen]');
 if(node)node.innerHTML=adverseScreenHtml(patientEntryItems('symptoms'));
 const panel=document.querySelector('[data-adverse-lookup]');
 if(panel)refreshAdverseLookup(panel,0,true);
}

// This query belongs to the visible panel only. Never write it to the review,
// turn a suggestion into a registered symptom or bypass the existing checks.
function adverseLookupView(value,all=false,filter='',issuer=''){
 const term=value.trim();
 const suggest=spcSuggest(term,all,filter,issuer).map(s=>
  `<button type="button" class="small" data-adverse-term="${esc(s)}">${esc(s)}</button>`
 ).join('');
 const message=text=>'<p class="smalltext muted">'+text+'</p>';
 if(all)return {suggest,result:''};
 let result='';
 if(!state.meds.length)result=message('Legg til et legemiddel fra katalogen for å søke i listen.');
 else if(term)result=adverseScreenHtml([term],true)||message(suggest?'Velg et forslag eller skriv hele symptomet.':'Ingen treff i symptomlisten. Manglende treff utelukker ikke bivirkning.');
 return {suggest,result};
}
function adverseLookupPanel(){
 const {suggest,result}=adverseLookupView('');
 return `<section class="panel sectiongap adverse-lookup" data-adverse-lookup aria-labelledby="adverse-title">
  <div class="panelbody">
   <div><h2 id="adverse-title">Bivirkningssøk</h2>
   <p class="smalltext muted" id="adverse-hint">Søk i legemiddellisten for voksne. Søket registreres ikke som et symptom.</p>
   <div class="spc-mode" role="group" aria-label="Søkeområde">
    <button type="button" data-spc-scope="list" aria-pressed="true">I listen</button>
    <button type="button" data-spc-scope="all" aria-pressed="false">Alle SPC-er</button>
   </div></div>
   <div class="adverse-query">
    <div><input type="search" data-adverse-query aria-label="Søk etter symptom eller ord" aria-describedby="adverse-hint" aria-controls="adverse-options adverse-result" placeholder="Skriv et symptom eller ord" maxlength="80" autocomplete="off" spellcheck="false">
    <button type="button" class="small" data-adverse-clear disabled>Tøm</button></div>
    <div id="adverse-options" role="group" aria-label="Søkeforslag" aria-live="polite">${suggest}</div>
    <div data-spc-filters hidden><select data-spc-issuer aria-label="Utgiver"><option value="">Alle kilder</option><option value="ema">EMA</option><option value="dmp">DMP</option></select>
    <input type="search" data-spc-name hidden aria-label="Filtrer på preparatnavn eller dokumentnummer" placeholder="Filtrer på navn eller nummer" maxlength="80" autocomplete="off" spellcheck="false"></div>
   </div>
   <div data-spc-registered>${spcRegistered()}</div>
   <div id="adverse-result" aria-live="polite">${result}</div>
  </div>
 </section>`;
}
function refreshAdverseLookup(panel,offset=0,updateSymptoms=false){
 const input=panel.querySelector('[data-adverse-query]');
 const filter=panel.querySelector('[data-spc-name]');
 const all=panel.querySelector('[data-spc-scope="all"]').getAttribute('aria-pressed')==='true';
 if(!input.value.trim())delete panel.dataset.grades;
 const issuer=panel.querySelector('[data-spc-issuer]');
 const {suggest,result}=adverseLookupView(input.value,all,filter.value,issuer.value);
 filter.hidden=!all;
 panel.querySelector('[data-spc-filters]').hidden=!all;
 const registered=panel.querySelector('[data-spc-registered]');
 registered.hidden=all;
 if(updateSymptoms){
  const registeredHtml=spcRegistered();
  if(registered.innerHTML!==registeredHtml)registered.innerHTML=registeredHtml;
 }
 panel.querySelector('#adverse-hint').textContent=all?'Søk etter hele ord i punkt 4.8. Synonymer vises med kildeord. Flere ord må stå på samme side.':'Søk i legemiddellisten for voksne. Søket registreres ikke som et symptom.';
 panel.querySelector('[data-adverse-clear]').disabled=!input.value&&(!all||!filter.value&&!issuer.value);
 // Do not replace the focused option when the page index finishes loading.
 const options=panel.querySelector('#adverse-options');
 if(options.innerHTML!==suggest)options.innerHTML=suggest;
 const refs=spcResultHtml(input.value,filter.value,all,offset,issuer.value,panel.dataset.grades==='graded');
 const extra=refs&&result.startsWith('<p class="smalltext muted">')?'':result;
 const other=refs&&extra.includes('class="symptom-screen')&&!extra.includes('has-reactions');
 panel.querySelector('#adverse-result').innerHTML=refs+(other?'<details class="spc-other"><summary>Se også de 44 kildeutvalgene</summary>'+extra+'</details>':extra);
}
document.addEventListener('input',e=>{
 if(e.target.matches?.('[data-adverse-query],[data-spc-name],[data-spc-issuer]'))refreshAdverseLookup(e.target.closest('[data-adverse-lookup]'));
});
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-adverse-term],[data-adverse-clear],[data-spc-scope],[data-spc-offset],[data-spc-grade],[data-spc-retry]');
 if(!button)return;
 const panel=button.closest('[data-adverse-lookup]'),input=panel.querySelector('[data-adverse-query]');
 if(button.hasAttribute('data-spc-retry')){spcLoadFailed=false;refreshAdverseLookup(panel);return;}
 if(button.hasAttribute('data-spc-offset')){
  refreshAdverseLookup(panel,Number(button.dataset.spcOffset));
  panel.querySelector('.spc-refs h3')?.focus();
  return;
 }
 if(button.dataset.spcGrade){
  panel.dataset.grades=button.dataset.spcGrade;
  refreshAdverseLookup(panel);
  panel.querySelector('[data-spc-grade][aria-pressed="true"]')?.focus();
  return;
 }
 delete panel.dataset.grades;
 if(button.dataset.spcScope){
  for(const b of panel.querySelectorAll('[data-spc-scope]'))b.setAttribute('aria-pressed',String(button===b));
  refreshAdverseLookup(panel);
  return;
 }
 input.value=button.dataset.adverseTerm||'';
 if(!input.value){panel.querySelector('[data-spc-name]').value='';panel.querySelector('[data-spc-issuer]').value='';}
 refreshAdverseLookup(panel);
 input.focus({preventScroll:true});
});
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 const option=e.target.closest?.('[data-adverse-term]');
 if(option){
  const input=option.closest('[data-adverse-lookup]').querySelector('[data-adverse-query]');
  if(['ArrowUp','ArrowDown','Escape'].includes(e.key)){
   e.preventDefault();
   const next=e.key==='ArrowUp'?option.previousElementSibling:e.key==='ArrowDown'?option.nextElementSibling||option:null;
   (next||input).focus();
  }
  return;
 }
 if(!e.target.matches?.('[data-adverse-query],[data-spc-name],[data-spc-issuer]'))return;
 const panel=e.target.closest('[data-adverse-lookup]');
 if(e.key==='Escape'){
  e.preventDefault();e.target.value='';refreshAdverseLookup(panel);
 }else if(e.key==='ArrowDown'&&e.target.matches('[data-adverse-query]')){
  const first=panel.querySelector('[data-adverse-term]');
  if(first){e.preventDefault();first.focus();}
 }
});
