// The page index supports navigation to an official PDF, never clinical decisions.
// No query or list data is added to an outgoing link or a saved review.
// This fixed, same-origin file contains no patient data. Load once on interaction.
let spcLoading=false,spcLoadFailed=false;
function requestSpcPages(){
 if(DATA.spcPages||spcLoading||spcLoadFailed||!window.IMM_SPC_PAGES)return;
 if(!/^assets\/spc-pages-[a-f0-9]{20}\.js$/.test(window.IMM_SPC_PAGES))return;
 spcLoading=true;
 const script=document.createElement('script');
 script.src=window.IMM_SPC_PAGES;
 script.referrerPolicy='no-referrer';
 script.onload=script.onerror=()=>{
  script.remove();
  spcLoading=false;
  spcLoadFailed=!DATA.spcPages;
  const panel=document.querySelector('[data-adverse-lookup]');
  if(panel)refreshAdverseLookup(panel);
 };
 document.head.appendChild(script);
}
document.addEventListener('focusin',e=>{
 if(e.target.matches?.('[data-adverse-query]'))requestSpcPages();
});

// Only offer named search terms. An arbitrary PDF token may include a footnote.
const spcSuggestions='Anafylaksi Allergi Urtikaria Utslett Kvalme Angioødem Erytem Hudutslett Hodepine Hypotensjon Hypertensjon Takykardi Bradykardi Dyspné Pruritus Myalgi Artralgi Pyreksi Feber Anemi Nøytropeni Leukopeni Trombocytopeni Pneumoni Parestesi Hypoglykemi Hyperglykemi Infeksjon Synkope Somnolens Døsighet Diaré Legemiddelreaksjon Palpitasjoner Alopesi Alopeci Allergisk Skjelving Tremor Obstipasjon Oppkast Insomni Fatigue Ødem Blødning Leverskade Svimmelhet Arytmi Nyresvikt Ubehag Rødme Magesmerter Muskelkramper Kramper Dysgeusi Hjertebank Munntørrhet Hodeubehag Hjertesvikt Epistakse Trøtthet Smerter Hypokalemi Hyperkalemi Forvirring Angst Depresjon Forstoppelse Betennelse Fotosensitivitet Tinnitus Svette Asteni Dyspepsi Svakhet Synsforstyrrelser Trombose Pankreatitt Hypersensitivitet Hypoksi Bronkospasme'.split(' ');
let spcNames;
function spcSuggest(term){
 if(!term)return [];
 if(!spcNames)spcNames=Array.from(new Set([...PATIENT_SYMPTOMS.map(x=>x.split('|')[0]),...spcSuggestions]),name=>[name,norm(name)]);
 const key=norm(term.trim());
 const prefixes=[],lower=term.toLocaleLowerCase('nb-NO');
 for(const [name,match] of spcNames){
  if(name.toLocaleLowerCase('nb-NO')===lower)return [];
  if(match.startsWith(key))prefixes.push(name);
 }
 const aliases=key.length<2?[]:patientEntryMatches('symptoms',key);
 return [...new Set([...prefixes,...aliases])].slice(0,5);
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
function spcExtract(d,pages,term){
 const source=spcTables[d.sha256];
 if(!source||source.ema!==d.ema||source.slug!==d.slug||d.linkOnly||DATA.adverseChecks?.[d.sha256]==='changed')return '';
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
 return /^[a-z0-9-]+$/.test(d.slug)?'https://www.ema.europa.eu/no/documents/product-information/'+d.slug+'_no.pdf':'';
}
function spcUseActive(m){
 const dose=String(actualUse(m).dose||'').trim();
 return window.IMMLrpSignals.active({...m,actualDose:dose})&&!/^(?:ikke i bruk|ikke tatt|ikke startet|pause|tar ikke|bruker ikke lenger|avventer|0+(?:[,.]0+)?(?:\s*\+\s*0+)*|0+(?:[,.]0+)?\s*[x×]\s*\d+)$/i.test(dose);
}
function spcListSources(docs){
 const age=String(state.profile.age??'').trim(),matches=new Map();
 if(!/^\d{1,3}$/.test(age)||+age<18||+age>120)return matches;
 const byId=new Map(docs.filter(d=>d.catalog).map(d=>[d.catalog[0],d]));
 const parts=v=>(Array.isArray(v)?v:String(v||'').split('\n')).map(s=>String(s).trim()).filter(Boolean).sort().join('|');
 for(const m of state.meds){
  const d=byId.get(m.catalogId),p=medicineIndex.get(m.catalogId);
  if(!d||!p||p.withdrawn||!spcUseActive(m))continue;
  const [id,name,form,atc,ingredients]=d.catalog;
  if(p.spc!==spcOriginal(d)||p.id!==id||(m.spc&&m.spc!==p.spc))continue;
  if([p,m].some(x=>x.name!==name||x.form!==form||x.atc!==atc||parts(x.ingredients)!==parts(ingredients)))continue;
  matches.set(d,name);
 }
 return matches;
}
function spcPageMatches(value,filter,all){
 const {documents,words}=DATA.spcPages,byPage=new Map();
 const query=value.normalize('NFC').toLocaleLowerCase('nb-NO').trim();
 const terms=[...new Set(query.split(/\s+/))];
 const lists=query?terms.map(t=>Object.hasOwn(words,t)?words[t]:[]):[];
 const name=norm(filter).trim();
 if(lists.length){
  // The words must appear on the same page. Their order and relation are unknown.
  const [first,...rest]=lists.sort((a,b)=>a.length-b.length);
  const required=rest.map(hits=>new Set(hits));
  for(const id of first){
   if(!required.every(other=>other.has(id)))continue;
   const i=Math.floor(id/100),p=id%100;
   if(!byPage.has(i))byPage.set(i,[]);
   byPage.get(i).push(p);
  }
 }
 const eligible=all?null:spcListSources(documents);
 const rows=[];
 let total=0;
 for(const [i,d] of documents.entries()){
  if(!all&&!eligible.has(d))continue;
  if(name&&!norm(d.title+' '+d.ema).includes(name))continue;
  total++;
  if(query&&!byPage.has(i))continue;
  rows.push({d,pages:byPage.get(i)||[d.page],name:eligible?.get(d)||d.title});
 }
 rows.sort((a,b)=>a.name.localeCompare(b.name,'nb'));
 return {rows,total};
}
function spcResultHtml(value,filter,all,offset){
 const query=value.trim();
 if(!all&&(!query||!state.meds.length))return '';
 requestSpcPages();
 if(spcLoading)return '<p class="smalltext muted">Henter dokumentlisten …</p>';
 if(!DATA.spcPages?.words||DATA.spcPages.documents?.length!==228)
  return '<p>Dokumentsøket kunne ikke lastes. <button type="button" data-spc-retry>Prøv igjen</button></p>';
 const {rows,total}=spcPageMatches(query,all?filter:'',all);
 if(!all&&!total)return '';
 const start=Math.min(offset,Math.max(0,Math.floor((rows.length-1)/spcPageSize)*spcPageSize));
 const end=Math.min(start+spcPageSize,rows.length);
 const unit=total===1?'dokument':'dokumenter';
 const count=(query?rows.length+' av ':'')+total+' '+unit;
 const hint=!total?'Ingen dokumenter med dette navnet eller nummeret.':
  !query?'Åpne punkt 4.8 i den norske preparatomtalen hos EMA.':
  'Frekvens vises bare for utvalgte tabellrader. Ordtreff alene sier ingenting om årsak. Kontroller originalen. Manglende treff utelukker ingen bivirkning.';
 const body=rows.slice(start,end).map(({d,pages,name})=>{
  const url=spcOriginal(d);
  const links=pages.map(page=>external(url+'#page='+page,'Side '+page+' ↗')).join('');
  const detail=query?spcExtract(d,pages,query):'';
  return `<li><div><strong>${esc(name)}</strong><span>EMA ${esc(d.ema)} · Norsk PDF</span>${detail}</div><div class="spc-pages">${links}</div></li>`;
 }).join('');
 const pager=rows.length>spcPageSize?`<div class="spc-pager"><button type="button" data-spc-offset="${start-spcPageSize}" ${start?'':'disabled'}>Forrige</button><span>${start+1}–${end} av ${rows.length}</span><button type="button" data-spc-offset="${end}" ${end<rows.length?'':'disabled'}>Neste</button></div>`:'';
 return `<section class="spc-refs" aria-label="Sidetreff i preparatomtaler">
  <h3 tabindex="-1">${query?'Ordtreff i punkt 4.8':'Norske preparatomtaler'} · ${count}</h3>
  <p class="smalltext muted">${hint}</p>
  ${body?'<ul>'+body+'</ul>':''}${pager}
  <p class="smalltext muted">Indeks fra 26.12.2026. EMA kan ha oppdatert dokumentene og sidetallene.</p>
 </section>`;
}
