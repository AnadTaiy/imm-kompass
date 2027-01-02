// On demand only. Every search loads the same immutable resources, never a
// term, identifier or medicine-specific URL. Reject incomplete/changed sets.
let spcLoading=false,spcLoadFailed=false;
function requestSpcPages(){
 const files=window.IMM_SPC_PAGES;
 if(DATA.spcPages||spcLoading||spcLoadFailed||!files)return;
 if(!Array.isArray(files)||!files.length||files.some(([path,digest])=>
  !/^assets\/spc-pages-[a-f0-9]{20}\.js$/.test(path)||!/^sha256-[A-Za-z0-9+/]{43}=$/.test(digest)))return;
 spcLoading=true;
 const parts=window.IMM_SPC_SHARDS=[];
 const tasks=files.map(([path,digest])=>new Promise(resolve=>{
  const script=document.createElement('script');
  script.src=path;
  script.integrity=digest;
  script.referrerPolicy='no-referrer';
  script.onload=script.onerror=e=>{script.remove();resolve(e.type==='load')};
  document.head.appendChild(script);
 }));
 Promise.all(tasks).then(ok=>{
  if(!ok.every(Boolean)||parts.length!==files.length)return;
  const documents=[],words=Object.create(null);
  for(const [kind,chunk] of parts){
   if(kind==='documents')documents.push(...chunk);
   else if(kind==='words')for(const [term,value] of chunk)words[term]=value;
   else return;
  }
  if(documents.length&&Object.keys(words).length)DATA.spcPages={documents,words,stride:512};
 }).catch(()=>{spcLoadFailed=true}).finally(()=>{
  delete window.IMM_SPC_SHARDS;
  spcLoading=false;
  spcLoadFailed=!DATA.spcPages;
  const panel=document.querySelector('[data-adverse-lookup]');
  if(panel)refreshAdverseLookup(panel,0,true);
 });
}
document.addEventListener('focusin',e=>{
 if(e.target.matches?.('[data-adverse-query]'))requestSpcPages();
});


// Only offer named search terms. An arbitrary PDF token may include a footnote.
const spcSuggestions='Sinusbradykardi Overfølsomhet Anafylaksi Allergi Urtikaria Utslett Kvalme Angioødem Erytem Hudutslett Hodepine Hypotensjon Hypertensjon Takykardi Bradykardi Dyspné Pruritus Myalgi Artralgi Pyreksi Feber Anemi Nøytropeni Leukopeni Trombocytopeni Pneumoni Parestesi Hypoglykemi Hyperglykemi Infeksjon Synkope Somnolens Døsighet Diaré Legemiddelreaksjon Palpitasjoner Alopesi Alopeci Allergisk Skjelving Tremor Obstipasjon Oppkast Insomni Fatigue Ødem Blødning Leverskade Svimmelhet Arytmi Nyresvikt Ubehag Rødme Magesmerter Muskelkramper Kramper Dysgeusi Hjertebank Munntørrhet Hodeubehag Hjertesvikt Epistakse Trøtthet Smerter Hypokalemi Hyperkalemi Forvirring Angst Depresjon Forstoppelse Betennelse Fotosensitivitet Tinnitus Svette Asteni Dyspepsi Svakhet Synsforstyrrelser Trombose Pankreatitt Hypersensitivitet Hypoksi Bronkospasme Abdominalsmerter Blåmerker Brekninger Brystsmerter Dehydrering Dysfagi Ekkymose Eksem Flatulens Hallusinasjoner Hematuri Hjerteinfarkt Hoste Hyperhidrose Hørselstap Konstipasjon Migrene Nesetetthet Oppblåsthet Pollakisuri Rastløshet Ryggsmerter Smaksforstyrrelser Svetting Søvnighet Søvnløshet Søvnvansker Tretthet Tåkesyn Tørste Urinretensjon Uro Vektreduksjon Vektøkning'.split(' ');
let spcNames;
// Build the prefix index only after the user has opened the SPC search.
// A suggestion never selects a product, a frequency or a patient symptom.
function spcVerifiedSuggestions(key,filter,issuer){
 const docs=DATA.spcPages?.documents;
 if(key.length<3||!docs?.length)return [];
 const directory=spcDirectory(docs);
 if(!directory.prefixes){
  const prefixes=new Map();
  for(const i of directory.order){
   const d=docs[i];
   for(const t of [d.ageTable,d.table,d.lookup,d.wording]){
    if(t?.lookupOnly!==true||!Array.isArray(t.rows))continue;
    for(const [word,page] of t.rows){
     const match=norm(word),bucket=match.slice(0,3);
     if(!prefixes.has(bucket))prefixes.set(bucket,[]);
     prefixes.get(bucket).push({i,word,page,match});
    }
   }
  }
  directory.prefixes=prefixes;
 }
 const out=new Set(),name=norm(filter).trim();
 for(const {i,word,page,match} of directory.prefixes.get(key.slice(0,3))||[]){
  const d=docs[i];
  if(!match.startsWith(key)||match===key||name&&!directory.names[i].includes(name)||
     d.archived||issuer&&issuer!==(d.ema?'ema':'dmp'))continue;
  const label=word[0].toLocaleUpperCase('nb-NO')+word.slice(1);
  if(!out.has(label)&&spcExtract(d,[page],word,true))out.add(label);
  if(out.size===5)break;
 }
 return [...out];
}
function spcSuggest(term,all=false,filter='',issuer=''){
 if(!term)return [];
 if(!spcNames)spcNames=Array.from(new Set([...PATIENT_SYMPTOMS.map(x=>x.split('|')[0]),...spcSuggestions]),name=>[name,norm(name)]);
 const key=norm(term.trim());
 const prefixes=[],lower=term.toLocaleLowerCase('nb-NO');
 for(const [name,match] of spcNames){
  if(name.toLocaleLowerCase('nb-NO')===lower)return [];
  if(match.startsWith(key))prefixes.push(name);
 }
 const aliases=key.length<2?[]:patientEntryMatches('symptoms',key);
 const grades=all===true?spcVerifiedSuggestions(key,filter,issuer):[];
 return [...new Set([...grades,...prefixes,...aliases])].slice(0,5);
}

// Small, edition-bound extracts for navigating the source. A match in prose
// or on another page cannot inherit a frequency from a table.
const spcTables={
 cd8659bbbead118800d7c4fed188ae5bc8433e414a73865c1abc1007419b9a70:{
  ema:'48229',slug:'veklury-epar-product-information',page:7,table:'Tabell 7',
  groups:[
   ['Svært vanlige','forhøyede transaminaser|forlenget protrombintid'],
   ['Vanlige','hodepine|kvalme|utslett'],
   ['Sjeldne','overfølsomhet|infusjonsrelatert reaksjon'],
   ['Ikke kjent','anafylaktisk reaksjon|anafylaktisk sjokk'],
   ['Ikke kjent','sinusbradykardi','Rapportert etter markedsføring. Normaliseres vanligvis innen fire dager etter siste administrasjon av remdesivir uten ytterligere tiltak.']
  ]
 },
 a67bfecb8485173af47f382423fb0cb70bbe7ff304c13f7abfe60f24dbe63043:{
  ema:'37515',slug:'obizur-epar-product-information',page:7,table:'Bivirkningstabell',
  groups:[
   ['Svært vanlige','anamnestisk reaksjon','Grunnlaget er 29 vurderbare pasienter med ervervet hemofili. Se også side 6.'],
   ['Vanlige','positiv test for hemmende antistoffer mot svinefaktor viii','Ervervet hemofili. Se også punkt 4.4 og grunnlaget på side 6.']
  ],
  prose:['kvalme','hodepine','urtikaria','hypotensjon','takykardi','uro','brekninger','frysninger','hetetokter']
 },
 '2cd2eb43a721532a137de916e674d839dde5c66f9305970f5ff2f0bdf69a84e2':{
  ema:'22575',slug:'xydalba-epar-product-information',page:6,table:'Tabell 1',
  groups:[
   ['Vanlige','hodepine|kvalme|diaré'],
   ['Mindre vanlige','nedsatt matlyst|søvnløshet|dysgeusi|svimmelhet|hoste|obstipasjon|oppkast|pruritus|urtikaria|utslett'],
   ['Sjeldne','bronkospasme|anafylaktiske reaksjoner']
  ]
 }
};
// The summary is a separate source. All exact pages must still be present,
// including those for which we make no statement about a frequency.
function spcSummary(d,t,pages,key,all){
 if(all!==true||t.lookupOnly!==true||d.table||d.reported||d.spans||
    d.bindings?.some(([,lo,hi,n])=>lo!==d.page||hi!==d.last||n!==1)||
    !Object.hasOwn(t.matches||{},key))return '';
 const exact=t.matches[key],groups=t.groups;
 if(!Array.isArray(exact)||exact.length<2||pages.length!==exact.length||
    !exact.every((pg,i)=>spcPageAllowed(d,pg)&&pages[i]===pg&&(!i||pg>exact[i-1]))||
    !Array.isArray(groups)||groups.length!==(/\/22-1521[789]\.pdf$/.test(t.origin)?2:1))return '';
 const pair='Kvalme og diaré, henholdsvis ca. 15 % og 12 %';
 let html='',last=0;
 for(const g of groups){
  if(!g||typeof g.note!=='string'||!g.note.trim()||!exact.includes(g.page)||g.page<=last||
     !Object.hasOwn(g.values||{},key))return '';
  const rate=g.values[key],paired=rate===pair;
  if(d.ema==='8314'&&['kvalme','diaré'].includes(key)&&!paired)return '';
  if(groups.length===2){
   if((!last&&(g.page!==10||!g.note.startsWith('Voksne med leukemi.')))||
      (last&&(g.page!==12||!g.note.startsWith('Barn fra 1 år.'))))return '';
  }
  if(t.origin.endsWith('/05-3718.pdf')||t.origin.endsWith('/07-5209.pdf')){
   if(key!=='svimmelhet'||g.page!==9||rate!=='1 % eller mer'||
      !g.note.includes('essensiell hypertensjon')||!g.note.includes('høyere forekomst enn ved placebo'))return '';
  }else if(paired){
   if(d.ema!=='8314'||!['kvalme','diaré'].includes(key)||g.values.kvalme!==pair||g.values['diaré']!==pair)return '';
  }else if(typeof rate!=='string'||!/^(?:ca[.] |≥)?[1-9][0-9]?(?:,[0-9])? %$/.test(rate))return '';
  last=g.page;
  html+='<p>'+esc(g.note)+'</p>'+(paired?'Rapporterte andeler · ':'Rapportert andel ')+
    '<b>'+esc(rate)+'</b><span>Punkt 4.8 · Side '+g.page+'</span>';
 }
 return '<div class="spc-context">'+html+'</div>';
}
// Literal categories describe the matching source statement. Search aliases,
// other pages and old or changed editions receive no category.
function spcTableRow(d,pages,key,all=false){
 let t=d.summary||d.table||d.reported;
 if(all===true&&d.lookup&&t===d.table&&t&&!d.reported&&!d.spans){
  const extra=d.lookup;
  if(extra.lookupOnly===true&&Array.isArray(extra.rows)&&extra.rows.some(r=>r[0]===key)){
   if(t.lookupOnly||pages.length!==1||t.rows.some(r=>r[0]===key)||t.note!==extra.note||
      t.origin!==extra.origin||t.edition!==extra.edition||t.date!==extra.date||
      d.bindings?.some(([,lo,hi,n])=>lo!==d.page||hi!==d.last||n!==1))return '';
   t=extra;
  }
 }
 if(d.manualNote||!t||(t.lookupOnly&&all!==true)||d.linkOnly||d.changed||t.edition!==d.sha256||!t.origin||t.origin!==spcOriginal(d)||
    !adverseFresh(t.date)||DATA.spcBlocked?.includes(d.sha256)||
    (Object.hasOwn(DATA.adverseChecks||{},d.sha256)&&DATA.adverseChecks[d.sha256]!=='verified'))return '';
 if(d.summary)return spcSummary(d,t,pages,key,all);
 if(d.reported){
  if(d.table||all!==true||t.lookupOnly!==true||pages.length!==1||pages[0]!==t.page||
     !Number.isInteger(t.page)||!(t.page>=d.page&&t.page<=d.last)||
     d.bindings?.some(([,lo,hi,n])=>lo!==d.page||hi!==d.last||n!==1)||
     typeof t.note!=='string'||!t.note.trim()||!Object.hasOwn(t.values||{},key))return '';
  const values=t.values[key],trial=t.kind==='trial',comparison=t.kind==='comparison';
  const format=comparison?/^(?:[0-9]|[1-9][0-9]) %$/:/^(?:[0-9]|[1-9][0-9]),[0-9] %$/;
  if(!Array.isArray(values)||(!trial&&!comparison&&t.kind!=='summary')||values.length!==(trial||comparison?2:1)||
     !values.every(v=>typeof v==='string'&&format.test(v)))return '';
  const result=trial||comparison?(comparison?'Kombinasjon':'Legemiddel')+' <b>'+esc(values[0])+'</b> · Placebo <b>'+esc(values[1])+'</b>':
   'Rapportert andel <b>'+esc(values[0])+'</b>';
  return '<div class="spc-context"><p>'+esc(t.note)+'</p>'+result+
   '<span>'+(trial?'Studie i tabell 1':'Sikkerhetsprofil')+' · Punkt 4.8 · Side '+t.page+'</span></div>';
 }
 const matches=t.rows.filter(([word,pg])=>word===key&&pages.includes(pg)&&pg>=d.page&&pg<=d.last);
 const row=matches[0];
 if(!row)return '';
 const scoped=typeof t.note!=='string'&&t.note!=null;
 if(scoped&&(!all||t.lookupOnly!==true||pages.length!==1||matches.length!==1||
    d.bindings||t.pairedPages||t.lines||Array.isArray(t.note)||!Object.hasOwn(t.note,row[1])))return '';
 const note=scoped?t.note[row[1]]:t.note;
 if(t.lookupOnly&&(typeof note!=='string'||!note.trim()))return '';
 if(t.origin.endsWith('/0000-08254.pdf')&&(!scoped||all!==true||
    !note.includes('Nutrineal eller til peritonealdialysen')||d.page!==4||d.last!==5))return '';
 if(key.includes(' ')&&(!t.lookupOnly||pages.length!==1||matches.length!==1||d.bindings))return '';
 if(t.pairedPages){
  const pair=t.pairedPages;
  if(!all||!t.lookupOnly||!Array.isArray(pair)||pair.length!==2||pair[0]>=pair[1]||
     pages.length!==2||matches.length!==2||!pair.every(pg=>matches.some(r=>r[1]===pg)))return '';
 }
 const [,,grade,system]=row;
 if(matches.some(r=>r[2]!==grade||r[3]!==system))return '';
 const footnote=t.footnotePage;
 if(footnote!==undefined&&(!scoped||!Number.isInteger(footnote)||footnote!==d.last||
    !t.rows.every(([,page])=>page<footnote)||!note.includes('side '+footnote+' ')))return '';
 const location=footnote||t.lines?.includes(key)?'Punkt 4.8':'Tabell i punkt 4.8';
 const where=matches.map(r=>r[1]).join(', ');
 return '<div class="spc-context">'+(scoped?'<p>'+esc(note)+'</p>':'')+'<b>'+esc(grade)+'</b> · '+location+' · Side '+where+
  '<span>'+esc(system)+'</span>'+(!scoped&&note?'<p>'+esc(note)+'</p>':'')+'</div>';
}
const spcAgeGroups=['Barn (6 til 12 år)','Ungdom (13 til 17 år)','Voksne'];
const spcAgeGrades=new Set(['Svært vanlige','Vanlige','Mindre vanlige','Sjeldne','Svært sjeldne','Ikke kjent','Frekvens ikke kjent']);
function spcAgeRow(d,pages,key,all){
 const t=d.ageTable;
 if(all!==true||t.lookupOnly!==true||d.table||d.lookup||d.manualNote||d.reported||d.summary||d.bindings||d.spans||
    d.archived||pages.length!==1||!spcPageAllowed(d,pages[0])||!d.url||!t.origin||spcOriginal(d)!==t.origin||
    !t.product||!d.sha256||t.edition!==d.sha256||!adverseFresh(t.date)||DATA.spcBlocked?.includes(d.sha256)||
    (Object.hasOwn(DATA.adverseChecks||{},d.sha256)&&DATA.adverseChecks[d.sha256]!=='verified')||!Array.isArray(t.rows))return '';
 const rows=t.rows.filter(row=>Array.isArray(row)&&row[0]===key);
 if(rows.length!==1)return '';
 const [,page,grades,organ,literal]=rows[0];
 if(page!==pages[0]||typeof literal!=='string'||literal.toLowerCase()!==key||!organ||
    !grades||Object.keys(grades).length!==spcAgeGroups.length||
    !spcAgeGroups.every(g=>Object.hasOwn(grades,g)&&spcAgeGrades.has(grades[g])))return '';
 return '<div class="spc-context"><strong>'+esc(literal)+'</strong> · '+esc(t.product)+
  '<p>Kliniske studier og spontanrapportering</p>'+
  spcAgeGroups.map(g=>'<p>'+esc(g)+' · <b>'+esc(grades[g])+'</b></p>').join('')+
  '<p>'+esc(organ)+' · Punkt 4.8 · Side '+page+'</p></div>';
}

// A statement about limitations of the evidence is never a calculated rate.
function spcFrequencyStatement(d,pages,key,all){
 const t=d.wording;
 if(all!==true||t.lookupOnly!==true||d.ageTable||d.table||d.lookup||d.summary||d.reported||d.spans||d.bindings||
    d.archived||d.manualNote||!t.origin||!d.url||!d.sha256||t.origin!==spcOriginal(d)||t.edition!==d.sha256||
    !adverseFresh(t.date)||!Array.isArray(t.rows)||!t.note||!t.statement||pages.length!==1||
    !spcPageAllowed(d,pages[0])||DATA.spcBlocked?.includes(d.sha256)||
    (Object.hasOwn(DATA.adverseChecks||{},d.sha256)&&DATA.adverseChecks[d.sha256]!=='verified'))return '';
 const found=t.rows.filter(r=>Array.isArray(r)&&r[0]===key);
 if(found.length!==1||found[0].length!==3||found[0][1]!==pages[0]||!found[0][2])return '';
 return '<div class="spc-context"><p>'+esc(t.note)+'</p><b>«'+esc(t.statement)+'»</b>'+
  '<p>'+esc(found[0][2])+' · Punkt 4.8 · Side '+pages[0]+'</p></div>';
}

function spcExtract(d,pages,term,all=false){
 if(d.wording)return spcFrequencyStatement(d,pages,term.trim().normalize('NFC').toLowerCase(),all);
 if(d.ageTable)return spcAgeRow(d,pages,term.trim().normalize('NFC').toLowerCase(),all);
 if(d.manualNote)return '';
 if(d.table||d.reported||d.summary)return spcTableRow(d,pages,term.trim().normalize('NFC').toLowerCase(),all);
 const source=spcTables[d.sha256];
 if(!Object.hasOwn(spcTables,d.sha256)||source.ema!==d.ema||source.slug!==d.slug||d.linkOnly||DATA.spcBlocked?.includes(d.sha256)||(DATA.adverseChecks&&DATA.adverseChecks[d.sha256]!=='verified'))return '';
 const key=term.trim().normalize('NFC').toLowerCase();
 if(source.prose?.includes(key)&&pages.includes(6)){
  return '<div class="spc-context"><b>Omtale uten egen frekvens</b> · Side 6<p>Mulig symptom ved overfølsomhet eller allergisk reaksjon. Reaksjonen kan utvikle seg til alvorlig anafylaksi med sjokk. Se også punkt 4.4.</p></div>';
 }
 if(!pages.includes(source.page))return '';
 const group=source.groups.find(([,words])=>words.split('|').includes(key));
 if(!group)return '';
 const [label,,note]=group;
 return '<div class="spc-context"><b>'+esc(label)+'</b> · '+source.table+' · Side '+source.page+(note?'<p>'+esc(note)+'</p>':'')+'</div>';
}

const spcPageSize=8;
function spcOriginal(d){
 if(d.url)return /^https:\/\/produktinformasjon\.legemiddelsok\.no\/preparatomtaler\/[0-9-]+\.pdf$/.test(d.url)?d.url:'';
 return d.slug&&/^[a-z0-9-]+$/.test(d.slug)?'https://www.ema.europa.eu/no/documents/product-information/'+d.slug+'_no.pdf':'';
}
function spcUseActive(m){
 const dose=String(actualUse(m).dose||'').trim();
 return window.IMMLrpSignals.active({...m,actualDose:dose})&&!/^(?:ikke i bruk|ikke tatt|ikke startet|pause|tar ikke|bruker ikke lenger|avventer|0+(?:[,.]0+)?(?:\s*\+\s*0+)*|0+(?:[,.]0+)?\s*[x×]\s*\d+)$/i.test(dose);
}

const spcMaps=new WeakMap();
function spcDirectory(docs){
 if(spcMaps.has(docs))return spcMaps.get(docs);
 const byId=new Map(),byDoc=new Map(),order=[],names=[],sorter=new Intl.Collator('nb');
 for(const [i,d] of docs.entries()){
  const products=d.catalogs||(d.catalog?[d.catalog]:[]);
  const sections=d.bindings||[];
  for(const [fields,first,last] of sections){
   const id=fields[0];
   const valid=Number.isInteger(first)&&Number.isInteger(last)&&d.page<=first&&first<=last&&last<=d.last;
   byId.set(id,byId.has(id)||!valid||d.linkOnly?null:{d,fields,first,last});
  }
  for(const fields of products){
   const id=fields[0];
   byId.set(id,byId.has(id)?null:{d,fields});
  }
  byDoc.set(d,i);
  order.push(i);
  names.push(norm([d.title,d.ema||d.url?.split('/').pop(),...products.map(p=>p[1]),...sections.map(([p])=>p[1])].join(' ')));
 }
 order.sort((a,b)=>sorter.compare(docs[a].title,docs[b].title));
 const data={byId,byDoc,order,names,decoded:new Map()};
 spcMaps.set(docs,data);
 return data;
}
function spcListSources(docs){
 const age=String(state.profile.age??'').trim(),matches=new Map();
 if(!/^\d{1,3}$/.test(age)||+age<18||+age>120)return matches;
 const {byId}=spcDirectory(docs);
 const parts=v=>(Array.isArray(v)?v:String(v||'').split('\n')).map(s=>String(s).trim()).filter(Boolean).sort().join('|');
 for(const m of state.meds){
  const mapped=byId.get(m.catalogId),p=medicineIndex.get(m.catalogId);
  if(!mapped||!p||p.withdrawn||!spcUseActive(m))continue;
  const {d,fields:[id,name,form,atc,ingredients]}=mapped;
  if(!p.spc||p.spc!==spcOriginal(d)||p.id!==id||(m.spc&&m.spc!==p.spc))continue;
  if([p,m].some(x=>x.name!==name||x.form!==form||x.atc!==atc||parts(x.ingredients)!==parts(ingredients)))continue;
  if(!matches.has(d))matches.set(d,[]);
  matches.get(d).push(m);
 }
 return matches;
}
// Search alternative spelling or a named synonym only for a complete term.
// Keep the exact source term so a category is never assigned to an alias.
const spcVariants=[
 ['diaré','diare'],['tungpust','dyspné','dyspne'],['kløe','pruritus'],
 ['elveblest','urtikaria','urticaria'],['hudutslett','utslett'],['hjertebank','palpitasjoner'],
 ['forstoppelse','obstipasjon','konstipasjon'],['tretthet','trøtthet'],
 ['døsighet','somnolens','søvnighet'],['hårtap','alopesi','alopeci'],
 ['feber','pyreksi'],['muskelsmerter','myalgi'],['leddsmerter','artralgi'],
 ['skjelving','tremor'],['neseblod','epistakse'],['besvimelse','synkope'],
 ['overfølsomhet','hypersensitivitet'],['blåmerker','ekkymose'],
 ['magesmerter','abdominalsmerter'],['blod i urinen','hematuri'],
 ['lavt blodsukker','hypoglykemi'],['høyt blodsukker','hyperglykemi'],
 ['langsom puls','bradykardi'],['rask puls','takykardi'],
 ['smaksforstyrrelser','dysgeusi'],['søvnløshet','insomni']
];
function spcDecode(term){
 const {words,documents}=DATA.spcPages;
 if(!Object.hasOwn(words,term))return [];
 const value=words[term];
 if(Array.isArray(value))return value;
 const {decoded}=spcDirectory(documents);
 if(decoded.has(term))return decoded.get(term);
 let id=0,n=0,bits=0;
 const bytes=atob(value),hits=[];
 for(let i=0;i<bytes.length;i++){
  const b=bytes.charCodeAt(i);
  n|=(b&127)<<bits;
  if(b&128){bits+=7;continue;}
  id+=n;hits.push(id);n=0;bits=0;
 }
 if(decoded.size>=64)decoded.delete(decoded.keys().next().value);
 decoded.set(term,hits);
 return hits;
}
function spcPageAllowed(d,page){
 if(!d||d.linkOnly||d.changed||!Number.isInteger(page)||page<1||!(d.page<=page&&page<=d.last))return false;
 if(!d.manualNote&&!d.spans)return true;
 return !!d.manualNote&&Array.isArray(d.spans)&&d.spans.some(span=>
  Array.isArray(span)&&span.length===2&&span.every(Number.isInteger)&&span[0]<=page&&page<=span[1]);
}
function spcPageMatches(value,filter,all,issuer=''){
 const {documents, stride=100}=DATA.spcPages;
 const {byId,byDoc,order,names}=spcDirectory(documents);
 const query=value.normalize('NFC').toLocaleLowerCase('nb-NO').trim().replace(/\s+/g,' ');
 const name=norm(filter).trim();
 const eligible=all?null:spcListSources(documents);
 const translated=new Map([['nausea','kvalme'],['dizziness','svimmelhet'],['headache','hodepine']]);
 const byPage=new Map(),variants=spcVariants.find(group=>group.includes(query))||[translated.get(query)||query];
 if(query)for(const variant of variants){
  const lists=[...new Set(variant.split(' '))].map(spcDecode).sort((a,b)=>a.length-b.length);
  if(!lists[0].length)continue;
  const required=lists.slice(1).map(hits=>new Set(hits));
  for(const id of lists[0]){
   const i=Math.floor(id/stride),d=documents[i],page=id%stride;
   if(!spcPageAllowed(d,page)||(!all&&(d.manualNote||!eligible.has(d))))continue;
   if(!required.every(other=>other.has(id)))continue;
   if(!byPage.has(i))byPage.set(i,{pages:new Set(),terms:new Set(),exact:[]});
   const hit=byPage.get(i);
   hit.pages.add(page);hit.terms.add(variant);
   if(!all&&d.bindings){
    if(!hit.byTerm)hit.byTerm=new Map();
    if(!hit.byTerm.has(variant))hit.byTerm.set(variant,[]);
    hit.byTerm.get(variant).push(page);
   }
   if(variant===query)hit.exact.push(page);
  }
 }
 const rows=[],skipped=[];
 let total=0,links=0;
 const ids=all?order:[...eligible.keys()].map(d=>byDoc.get(d));
 for(const i of ids){
  const d=documents[i];
  if(issuer&&issuer!==(d.ema?'ema':'dmp')||name&&!names[i].includes(name))continue;
  if(d.archived&&!name)continue;
  if(!all&&d.manualNote){links++;continue;}
  if(d.linkOnly||d.changed){
   links++;
   if(query){
    if((name||!all)&&skipped.length<spcPageSize)skipped.push(d);
    continue;
   }
  }
  const hit=byPage.get(i);
  const meds=eligible?.get(d);
  // Several products may share an EPAR. Restrict every term, alias, link
  // and draft to the exact 4.8 interval of the selected FEST product.
  if(meds&&d.bindings&&!d.changed&&!d.linkOnly){
   for(const med of meds){
    const {first,last}=byId.get(med.catalogId);
    const within=p=>first<=p&&p<=last;
    total++;
    const pages=query?[...(hit?.pages||[])].filter(within).sort((a,b)=>a-b):[first];
    if(!pages.length)continue;
    const terms=[...(hit?.byTerm||[])].filter(([,list])=>list.some(within)).map(([term])=>term);
    rows.push({d,i,meds:[med],name:med.name,pages,terms,exact:hit?.exact.filter(within)||[]});
   }
   continue;
  }
  total++;
  if(query&&!hit)continue;
  rows.push({d,i,meds,pages:hit?[...hit.pages].sort((a,b)=>a-b):spcPageAllowed(d,d.page)?[d.page]:[],
   terms:hit?[...hit.terms]:[],exact:hit?.exact||[],name:meds?[...new Set(meds.map(m=>m.name))].join(' / '):d.title});
 }
 if(!all)rows.sort((a,b)=>a.name.localeCompare(b.name,'nb'));
 return {rows,total,links,skipped};
}
function spcUnavailableReason(d){
 if(d.changed)return d.conflictNote||(d.ema
  ?'Versjonsavvik. Den norske EMA-filen må kontrolleres på nytt før det kan søkes i punkt 4.8.'
  :'Versjonsavvik · kun lenke');
 return d.reason||'Mangler sikre sidetall';
}
function spcResultHtml(value,filter,all,offset,issuer='',gradedOnly=false){
 const query=value.trim();
 if(!all&&(!query||!state.meds.length))return '';
 requestSpcPages();
 if(spcLoading)return '<p class="smalltext muted">Henter dokumentlisten …</p>';
 if(!DATA.spcPages?.words||!DATA.spcPages.documents?.length)
  return '<p>Dokumentsøket kunne ikke lastes. <button type="button" data-spc-retry>Prøv igjen</button></p>';
 const {rows:matches,total,links,skipped}=spcPageMatches(query,all?filter:'',all,all?issuer:'');
 const graded=[];
 if(query)for(const hit of matches){
  if(!hit.exact.length||(!hit.d.wording&&!hit.d.ageTable&&!hit.d.table&&!hit.d.reported&&!hit.d.summary&&!Object.hasOwn(spcTables,hit.d.sha256)))continue;
  hit.detail=spcExtract(hit.d,hit.exact,query,all);
  const prose=spcTables[hit.d.sha256]?.prose;
  if(hit.detail&&!hit.d.wording&&!prose?.includes(query.normalize('NFC').toLowerCase()))graded.push(hit);
 }
 const only=gradedOnly&&!!query&&all;
 const rows=only?graded:matches;
 const controls=all&&query&&(graded.length||only)?'<div class="spc-mode" role="group" aria-label="Filtrer ordtreff">'+
  '<button type="button" data-spc-grade="all" aria-pressed="'+!only+'">Alle treff ('+matches.length+')</button>'+
  '<button type="button" data-spc-grade="graded" aria-pressed="'+only+'">Med frekvens ('+graded.length+')</button></div>':'';
 const empty=only&&!graded.length?'<p>Ingen treff med dokumentert frekvens i utvalget. Velg «Alle treff» for å se andre kildehenvisninger.</p>':'';
 if(!all&&!total&&!links)return '';
 const linkUnit=links===1?'lenke':'lenker';
 const start=Math.min(offset,Math.max(0,Math.floor((rows.length-1)/spcPageSize)*spcPageSize));
 const end=Math.min(start+spcPageSize,rows.length);
 const unit=!all&&matches.some(h=>h.d.bindings)?'oppslag':total===1?'dokument':'dokumenter';
 const count=(query?rows.length+' av ':'')+total+' '+unit;
 const hint=!total&&links?'Punkt 4.8 er ikke søkt i. Det mangler sikre sidehenvisninger.':
  !total?'Ingen dokumenter med dette navnet eller nummeret.':
  !query?'Se dokumentstatus før du åpner kilden hos EMA eller DMP. Flere adresser kan vise til samme PDF.':
  'Frekvensen gjelder gruppen og vilkårene i kilden. Bare utvalgte treff med nøyaktig søkeord har frekvens. Ord kan gjelde andre preparater eller grupper. Flere lenker kan vise til samme PDF. Manglende treff utelukker ingen bivirkning.';
 const body=rows.slice(start,end).map(({d,i,pages,name,terms,exact,meds,detail=''})=>{
  const url=spcOriginal(d);
  const anchors=d.unsafe?'':pages.length?pages.map(page=>external(url+'#page='+page,'Side '+page+' ↗')).join(''):external(url,d.reason?'Se kilde ↗':'Åpne original ↗');
  const label=d.ema?'EMA '+d.ema:'DMP';
  const what=d.changed||d.linkOnly?spcUnavailableReason(d):d.checked?'Fil kontrollert '+d.checked:(d.wording||d.ageTable||d.table||d.reported||d.summary)?'Fil kontrollert '+(d.wording||d.ageTable||d.table||d.reported||d.summary).date:'Norsk PDF';
  const words=terms.length?(terms.length===1&&(!terms[0].includes(' ')||(detail&&(d.table||d.ageTable||d.wording)))?' · «'+esc(terms[0])+'»':' · '+terms.map(t=>esc(t.split(' ').join(' + '))).join(' / ')):'';
  const action=meds?.length===1&&exact.length&&spcCanDraft(query)?'<button type="button" class="small" data-spc-draft="'+i+'" data-spc-med="'+esc(meds[0].id)+'">Vurder i LRP</button>':'';
  const use=meds?.some(m=>!currentMedicineProduct(m))?' · Bruk uavklart':'';
  return '<li><div><strong>'+esc(name)+'</strong><span>'+esc(label)+' · '+esc(what)+words+use+'</span>'+(!d.linkOnly&&!d.changed&&d.manualNote?'<span>'+esc(d.manualNote)+'</span>':'')+(detail||(all&&query?'<span>Ordtreff · frekvens ikke verifisert for søket</span>':''))+'</div><div class="spc-pages">'+anchors+action+'</div></li>';
 }).join('');
 const pager=rows.length>spcPageSize?'<div class="spc-pager"><button type="button" data-spc-offset="'+(start-spcPageSize)+'" '+(start?'':'disabled')+'>Forrige</button><span>'+(start+1)+'–'+end+' av '+rows.length+'</span><button type="button" data-spc-offset="'+end+'" '+(end<rows.length?'':'disabled')+'>Neste</button></div>':'';
 const reasons=skipped.map(d=>'<li><div><strong>'+esc(d.title)+'</strong><span>'+
  esc(spcUnavailableReason(d))+'</span></div>'+
  (d.unsafe?'':'<div class="spc-pages">'+external(spcOriginal(d),'Se kilde ↗')+'</div>')+'</li>').join('');
 const omitted=links&&query?'<p class="smalltext muted">'+links+' '+linkUnit+' uten sikre sidetall er utelatt fra ordsøket.</p>'+
  (reasons?'<details'+(!total?' open':'')+'><summary>Ikke søkt i punkt 4.8'+(links>skipped.length?' · viser '+skipped.length+' av '+links:'')+'</summary><ul>'+reasons+'</ul></details>':''):'';
 return '<section class="spc-refs" aria-label="Sidetreff i preparatomtaler"><h3 tabindex="-1">'+
  (query?'Ordtreff i punkt 4.8':'Norske preparatomtaler')+' · '+count+'</h3><p class="smalltext muted">'+hint+'</p>'+
  controls+empty+(body?'<ul>'+body+'</ul>':'')+pager+omitted+
  '<p class="smalltext muted">Sideindeks fra 29.12.2026. Frekvensutvalget ble utvidet 02.01.2027. Kontroller preparat, styrke, form og side i originalen. Dokumentet kan være endret.</p></section>';
}

function spcCanDraft(term){
 const key=term.trim().toLowerCase();
 return [...PATIENT_SYMPTOMS.map(x=>x.split('|')[0]),...spcSuggestions].some(t=>t.toLowerCase()===key);
}
// Registered symptoms are hints for a local lookup. Free text is never
// interpreted as a diagnosis, saved again or sent to the source.
function spcRegistered(){
 if(!state.meds.length)return '';
 const original=patientEntryItems('symptoms');
 if(!original.length)return '';
 const items=[...new Set(original.filter(spcCanDraft))];
 if(!items.length)return '';
 const age=String(state.profile.age||'').trim();
 if(!/^\d{1,3}$/.test(age)||+age<18||+age>120)return '';
 return '<strong>Registrerte symptomer</strong>'+items.map(term=>{
  const matches=DATA.spcPages?spcPageMatches(term,'',false):null;
  const count=matches?.total?matches.rows.length:null;
  return '<button class="small" type="button" data-adverse-term="'+esc(term)+'">'+esc(term)+(count===null?'':' · '+count+' med ordtreff')+'</button>';
 }).join('');
}
function spcDraft(button){
 const panel=button.closest('[data-adverse-lookup]');
 if(!panel||!DATA.spcPages||panel.querySelector('[data-spc-scope="list"]').getAttribute('aria-pressed')!=='true')return;
 const term=panel.querySelector('[data-adverse-query]').value.trim();
 if(!spcCanDraft(term))return;
 const row=spcPageMatches(term,'',false).rows.find(r=>r.i===Number(button.dataset.spcDraft)&&r.meds?.[0]?.id===button.dataset.spcMed);
 if(!row||row.d.manualNote||row.meds?.length!==1||row.meds[0].id!==button.dataset.spcMed||!row.exact.length)return;
 if(drafts['lrp:']){toast('Du har allerede en åpen LRP-kladd. Fullfør eller forkast den først.');return;}
 const {name,d,meds:[med],exact}=row;
 const source='Norsk SPC 4.8 · '+name+' · side '+exact.join(', ')+'\n'+spcOriginal(d)+'#page='+exact[0]+'\nSHA-256 '+d.sha256;
 const values={title:'Vurder '+term.toLowerCase()+' ved bruk av '+name,medIds:[med.id],
  evidence:'Ordtreff i punkt 4.8. Kontroller sammenheng, forbehold og faktisk bruk. Årsak er ikke fastslått.'};
 lrpModal('',1,source,name,values);
}
document.addEventListener('click',e=>{
 const button=e.target.closest?.('[data-spc-draft]');
 if(button)spcDraft(button);
});
