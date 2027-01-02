function festDataDate(meta=DATA.catalog.meta){return [meta.festPublication,meta.festExtracted].filter(v=>/^\d{4}-\d{2}-\d{2}/.test(v||'')).map(v=>v.slice(0,10)).sort().at(-1)||'';}
function festDateLabel(meta=DATA.catalog.meta){const date=festDataDate(meta);return date?date.split('-').reverse().join('.'):'Ukjent';}
function festVersionText(){return 'FEST dataversjon '+festDateLabel();}
/* Dated reference catalog and transparent topic matching. No clinical inference. */
const queryParams=new URLSearchParams(location.search);
const resourceOnly=queryParams.get('tool')==='sources';
let sourceContext=resourceOnly?{scope:queryParams.get('scope')||'',indication:queryParams.get('indication')||'',naturalId:queryParams.get('natural')||'',naturalMode:queryParams.get('naturalMode')||'',catalogId:queryParams.get('catalog')||'',atc:queryParams.get('atc')||'',diagnosisSystem:queryParams.get('system')||'',diagnosisCode:queryParams.get('code')||''}:{};
let codeBrowser={kind:'ATC',q:'',parent:''},indicationChoices=[];
const atcIndex=new Map(DATA.catalog.atc.map(x=>[x[0],x]));
const medicineIndex=new Map(DATA.catalog.meds.map(x=>[x.id,x]));
const indexedMedicines=DATA.catalog.meds.map(m=>({m,search:medicineQueryText([m.name,m.brand,m.substance,m.form,m.atc,...(m.ingredients||[]),...(m.ingredientsEn||[])].join(' '))}));
const ABBR={'ICD-10:I10':'HT','ICD-10:I11':'HT','ICD-10:I12':'HT','ICD-10:I13':'HT','ICD-10:I15':'HT','ICPC-2:K86':'HT','ICPC-2:K87':'HT','ICD-10:J45':'Astma','ICD-10:G45':'TIA','ICPC-2:K89':'TIA','ICD-10:N18':'CKD','ICD-10:M05':'RA','ICD-10:M06':'RA','ICD-10:E11':'DM2','ICD-10:E10':'DM1','ICD-10:I48':'AF','ICD-10:J44':'KOLS','ICD-10:K21':'GERD','ICD-10:G35':'MS','ICD-10:I50':'HF','ICD-10:F90':'ADHD','ICD-10:F43.1':'PTSD','ICPC-2:T90':'DM2','ICPC-2:T89':'DM1','ICPC-2:K78':'AF','ICPC-2:R95':'KOLS','ICPC-2:K77':'HF','ICPC-2:N86':'MS'};
const indexedDiagnoses=[],diagnosisAbbreviations=new Map();
const abbreviationEntries=Object.entries(ABBR);
const abbreviationCache=new Map();
function prepareDiagnoses(end=DATA.catalog.diagnoses.length){
 const stop=Math.min(end,DATA.catalog.diagnoses.length);
 for(let i=indexedDiagnoses.length;i<stop;i++){
  const d=DATA.catalog.diagnoses[i],abbr=abbreviation(d).toLowerCase();
  const row={d,i,abbr,search:diagnosisSearchText(d,abbr)};
  indexedDiagnoses.push(row);
  if(!abbr)continue;
  if(!diagnosisAbbreviations.has(abbr))diagnosisAbbreviations.set(abbr,[]);
  diagnosisAbbreviations.get(abbr).push(row);
 }
}
// Idle work is optional. A search always finishes the index before returning results.
if(typeof requestIdleCallback==='function')requestIdleCallback(function warm(deadline){
 while(indexedDiagnoses.length<DATA.catalog.diagnoses.length&&deadline.timeRemaining()>3)prepareDiagnoses(indexedDiagnoses.length+300);
 if(indexedDiagnoses.length<DATA.catalog.diagnoses.length)requestIdleCallback(warm);
});
const nonreportableDiagnoses=new Set(DATA.catalog.diagnoses.filter(d=>d[3]==='nonreportable').map(d=>d[0]+':'+d[1]));
const diagnosisQueryCache=new Map();
let diagnosisCodeIndex;
function validSourceDiagnosis(system,code){
 const dx=String(code||'').trim().toUpperCase().replace(/\./g,'');
 if(!dx)return false;
 diagnosisCodeIndex??=new Set(DATA.catalog.diagnoses.map(d=>d[0]+':'+d[1].toUpperCase().replace(/\./g,'')));
 return diagnosisCodeIndex.has(system+':'+dx)||(system==='ICD-10'&&/^[A-Z][0-9]{2}$/.test(dx)&&DATA.catalog.diagnoses.some(d=>d[0]===system&&d[1].replace(/\./g,'').startsWith(dx)));
}
function sourceContextErrors(){const c=sourceContext,errors=[],atc=(c.atc||'').trim().toUpperCase(),dx=(c.diagnosisCode||'').trim().toUpperCase().replace(/\./g,'');if(atc&&!atcIndex.has(atc))errors.push('ATC-koden finnes ikke i det lokale kodeverket.');if(dx&&!c.diagnosisSystem)errors.push('Velg ICD-10 eller ICPC-2 for diagnosekoden.');else if(dx&&!validSourceDiagnosis(c.diagnosisSystem,dx))errors.push('Diagnosekoden finnes ikke i valgt kodeverk.');return errors;}
function normCatalog(v){const text=String(v??'').toLowerCase();if(!/[^\x00-\x7f]/.test(text))return text;return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o').replace(/æ/g,'ae');}
function abbreviation(d){
 if((d[1].startsWith('I48')||d[1]==='K78')&&!normCatalog(d[2]).includes('atrieflimmer'))return '';
 const key=d[0]+':'+d[1],family=key.slice(0,10);
 // Reuse the result only if every matching prefix covers this entire family.
 if(abbreviationCache.has(family))return abbreviationCache.get(family);
 const value=abbreviationEntries.find(([prefix])=>key.startsWith(prefix))?.[1]||'';
 if(!abbreviationEntries.some(([p])=>p.length>family.length&&p.startsWith(family)))abbreviationCache.set(family,value);
 return value;
}
function atcPath(code){const s=code?.toUpperCase()||'';return [1,3,4,5,7].filter(n=>n<=s.length).map(n=>atcIndex.get(s.slice(0,n))).filter(Boolean).map(x=>`${esc(x[0])} ${esc(x[1])}`).join(' › ')||'Ingen ATC valgt';}
function drugSourceUrl(m,topic=''){const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('tool','sources');if(topic)url.searchParams.set('topic',topic);if(m.name)url.searchParams.set('scope','drug');const term=sourceIndicationTerm(m.indication);if(term)url.searchParams.set('indication',term);if(m.catalogId)url.searchParams.set('catalog',m.catalogId);if(m.atc&&m.atc!=='WITHOUT')url.searchParams.set('atc',m.atc);if(m.naturalId)url.searchParams.set('natural',m.naturalId);if(m.naturalMode==='on'||isNaturalProduct(medicineIndex.get(m.catalogId)))url.searchParams.set('naturalMode','on');if(['ICD-10','ICPC-2'].includes(m.diagnosisSystem)&&m.diagnosisCode){url.searchParams.set('system',m.diagnosisSystem);url.searchParams.set('code',m.diagnosisCode);}return url.href;}
function sourceContextPanel(){const drug=medicineIndex.get(sourceContext.catalogId);return `<details class="panel sectiongap source-context"><summary class="panelhead"><div><h2>Koble fagkilder til legemiddel og indikasjon</h2>${drug||sourceContext.atc||sourceContext.diagnosisCode?`<p class="smalltext muted">${esc([drug?.name,sourceContext.atc,sourceContext.diagnosisSystem,sourceContext.diagnosisCode].filter(Boolean).join(' · '))}</p>`:''}</div>${icon('chevronDown')}</summary><div class="panelbody"><label class="field">Legemiddel / preparat<input id="source-drug" value="${esc(drug?.name||'')}" placeholder="Søk på navn, virkestoff eller ATC" autocomplete="off" role="combobox" aria-controls="source-drug-suggestions" aria-expanded="false"></label><div id="source-drug-suggestions" class="suggestions" role="listbox" aria-label="Legemiddelforslag til fagkilder"></div>${sourceDiagnosisField()}<div class="formgrid three sectiongap"><label class="field">ATC-kode<input id="source-atc" value="${esc(sourceContext.atc||'')}" placeholder="Skriv ATC-kode"></label><label class="field">Diagnosekodeverk<select id="source-system"><option value="">Ikke valgt</option>${['ICD-10','ICPC-2'].map(x=>`<option ${sourceContext.diagnosisSystem===x?'selected':''}>${x}</option>`).join('')}</select></label><div class="field"><label for="source-code">Diagnosekode</label><input id="source-code" value="${esc(sourceContext.diagnosisCode||'')}" placeholder="Skriv diagnosekode" autocomplete="off" role="combobox" aria-controls="source-code-suggestions" aria-expanded="false"><div id="source-code-suggestions" class="suggestions" role="listbox" aria-label="Kodeforslag til fagkilder"></div></div></div><p class="smalltext sectiongap" id="source-atc-path">${atcPath(sourceContext.atc)}</p>${drug?.spc?`<div class="sectiongap">${external(drug.spc,'Preparatomtale for valgt preparat','button')}</div>`:''}<div class="actions sectiongap"><label class="checkline"><input type="checkbox" id="source-all" ${sourceContext.showAll?'checked':''}>Vis også kilder uten emnetreff</label><button class="small" data-action="reset-drug-context">Fjern emnevalg</button></div></div></details>`;}
function selectSourceDrug(id){const m=medicineIndex.get(id);if(!m)return;sourceContext={catalogId:id,atc:m.atc==='WITHOUT'?'':m.atc};render();$('.source-context').open=true;}
function selectedSourceDiagnosis(){return DATA.catalog.diagnoses.find(d=>d[0]===sourceContext.diagnosisSystem&&d[1].replace(/\./g,'').toUpperCase()===String(sourceContext.diagnosisCode||'').replace(/\./g,'').toUpperCase());}
function sourceDiagnosisField(){const d=selectedSourceDiagnosis();return `<label class="field sectiongap">Diagnose / indikasjon<input id="source-diagnosis" value="${esc(d?d[2]+(abbreviation(d)?' ('+abbreviation(d)+')':''):sourceContext.indication||'')}" placeholder="Søk på navn, forkortelse eller kode" autocomplete="off" role="combobox" aria-controls="source-diagnosis-suggestions" aria-expanded="false"></label><div id="source-diagnosis-suggestions" class="suggestions" role="listbox" aria-label="Diagnoseforslag til fagkilder"></div><p class="hint">Velg et forslag for å oppdatere kodeverk, kode og fagkilder. Mens du skriver, beholdes forrige kildeutvalg. Valget avgrenser fagkildene og endrer ikke pasientgrunnlaget.</p>`;}
function closeSourceDiagnosisSuggestions(){for(const id of ['source-diagnosis','source-code']){const list=$('#'+id+'-suggestions');if(list)list.innerHTML='';$('#'+id)?.setAttribute('aria-expanded','false');}}
function showSourceDiagnosisSuggestions(inputId='source-diagnosis',limit=20){
 const input=$('#'+inputId),list=$('#'+inputId+'-suggestions');if(!input||!list)return;
 closeSourceDiagnosisSuggestions();const found=diagnosisSearch(input.value,limit,sourceContext.diagnosisSystem||''),palliative=inputId==='source-diagnosis'&&palliativeSearchMatch(input.value);
 list.innerHTML=(palliative?palliativeSuggestion('source-palliative-select'):'')+found.map(({d,i})=>`<button type="button" role="option" data-action="select-source-diagnosis" data-input="${inputId}" data-index="${i}"><strong>${esc(d[2])}${abbreviation(d)?' ('+esc(abbreviation(d))+')':''}</strong><small>${esc(diagnosisHint(d))}</small></button>`).join('')+diagnosisMore(input.value,limit,'source-diagnosis-more',inputId,sourceContext.diagnosisSystem||'');
 input.setAttribute('aria-expanded',String(found.length>0||palliative));
}
function selectSourceDiagnosis(index,inputId='source-diagnosis'){const d=DATA.catalog.diagnoses[index];if(!d)return;sourceContext.diagnosisSystem=d[0];sourceContext.diagnosisCode=d[1];sourceContext.indication='';sourceContext.showAll=false;render();$('.source-context').open=true;$('#'+inputId)?.focus();closeSourceDiagnosisSuggestions();}
function selectSourcePalliative(){sourceContext.diagnosisSystem='';sourceContext.diagnosisCode='';sourceContext.indication='palliativ behandling';sourceContext.showAll=false;render();$('.source-context').open=true;$('#source-diagnosis')?.focus();closeSourceDiagnosisSuggestions();}
document.addEventListener('input',e=>{if(e.target.id!=='source-diagnosis')return;showSourceDiagnosisSuggestions();if(!e.target.value.trim()){sourceContext.diagnosisCode='';sourceContext.diagnosisSystem='';sourceContext.indication='';$('#source-code').value='';$('#source-system').value='';$('#resource-results').innerHTML=resourceResults();}});
document.addEventListener('focusin',e=>{if(['source-diagnosis','source-code'].includes(e.target.id))showSourceDiagnosisSuggestions(e.target.id);});
document.addEventListener('click',e=>{if(!e.target.closest('#source-diagnosis,#source-diagnosis-suggestions,#source-code,#source-code-suggestions'))closeSourceDiagnosisSuggestions();});
document.addEventListener('keydown',e=>{const inputId=e.target.closest('#source-code,#source-code-suggestions')?'source-code':'source-diagnosis',input=$('#'+inputId),list=$('#'+inputId+'-suggestions');if(!input||!list)return;const choices=[...list.querySelectorAll('[role=option]')],index=choices.indexOf(e.target);if(e.target!==input&&index<0)return;if(e.key==='Escape'){e.preventDefault();input.focus();closeSourceDiagnosisSuggestions();}else if(['ArrowDown','ArrowUp'].includes(e.key)&&choices.length){e.preventDefault();const next=e.target===input?(e.key==='ArrowDown'?0:choices.length-1):(index+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length;choices[next].focus();}});
function sourceRankingTopics(q=sourceQuery()){
 const topics=new Set([...q.topics,...filters.tags,...(filters.topic?[filters.topic]:[])]);
 const diagnoses=sourceContext.diagnosisCode?[{system:sourceContext.diagnosisSystem,code:sourceContext.diagnosisCode}]:patientSourceDefault()?patientSourceDiagnoses():[];
 if(diagnoses.some(d=>diagnosisMatches(d,['J45','J46'],['R96'])))topics.add('astma');
 if(diagnoses.some(d=>diagnosisMatches(d,['J44'],['R95'])))topics.add('kols');
 const term=normCatalog(sourceContext.indication||'');if(term==='astma'||term==='asthma')topics.add('astma');if(term==='kols'||term==='copd')topics.add('kols');
 return topics;
}
function sourceClinicalPriority(r,topics=sourceRankingTopics()){
 if(topics.has('palliasjon')){const rank=['palliative-last-days','palliative-kit-north','palliative-kit-bergen'].indexOf(r.id);if(rank>=0)return -5+rank;}
 if(topics.has('seponering')&&r.url.includes('/praktiske-rad-legemidler-som-bor-trappes-ned-for-seponering'))return -2;
 if(topics.has('astma')&&r.id==='r197'||topics.has('kols')&&r.id==='r218')return -1;
 if(r.taxonomy.purposes.includes('Retningslinje / fagstoff')&&!r.taxonomy.general&&!['book','referral'].includes(r.scope))return 0;
 return 1;
}
function sourceRegion(r){if(r.region==='Norway')return 0;const host=new URL(r.url).hostname.toLowerCase();if(host==='atcddd.fhi.no')return 2;if(host.endsWith('.no'))return 0;if(/\.(uk|dk|se|fi|de|fr|eu|ie|nl|be|at|es|it|pt)$/.test(host)||/nice.org|escardio.org|ema.europa|eular.org|esmo.org|ersnet.org|bnf.nice/.test(host))return 1;return 2;}
function sourcePriority(r){const host=new URL(r.directUrl||r.url).hostname.toLowerCase();if(['helsedirektoratet.no','www.helsedirektoratet.no'].includes(host))return 1;if(host==='metodebok.no'||host.endsWith('.metodebok.no'))return 0;if(host==='legemiddelhandboka.no'||host.endsWith('.legemiddelhandboka.no'))return 2;return 3;}
function sourceDirectoryMode(){return !!(filters.referenceWorks||filters.interactionDatabases);}
function sourceDirectoryControls(){return `<div class="source-directory-options">${[['resource-references','referenceWorks','Oppslagsverk','Samle oppslagsverk og retningslinjeportaler.'],['resource-databases','interactionDatabases','Interaksjonsdatabaser','Sammenlign flere interaksjonsdatabaser.']].map(([id,key,title,hint])=>`<div class="interaction-database-filter"><label class="checkline"><input id="${id}" type="checkbox" ${filters[key]?'checked':''}><strong>${title}</strong></label><p class="hint">${hint}</p></div>`).join('')}</div>`;}
function renderLibrary(){
 const directory=sourceDirectoryMode(),cats=[...new Set(DATA.resources.map(r=>r.category))].sort((a,b)=>a.localeCompare(b,'nb'));
 const panels=directory?'':palliativeSourcePanel()+interactionPanel()+`<div id="lrp-signal-source-context">${lrpSignalSourcePanel()}</div>`+cascadeSourcePanel()+`<div id="sadman-source-context">${sadmanSourcePanel()}</div>`+naturalSourcePanel()+olderSourcePanel();
 const activeContext=sourceContext.catalogId||sourceContext.atc||sourceContext.diagnosisCode||sourceContext.indication||sourceContextErrors().length;
 return heading('Fagkilder','Søk etter diagnose, legemiddel eller tema.')+`
 <div class="source-query">${icon('search')}<label class="searchbox"><span class="screenreader">Søk i fagkilder</span><input id="resource-search" type="search" placeholder="${directory?'Søk i den valgte oversikten …':'Søk på norsk eller engelsk …'}" value="${esc(filters.q)}"></label><a class="source-jump" href="#resource-results">Til treff</a></div>
 ${panels}
 ${directory?'':'<div id="renal-source-context">'+renalSourcePanel()+'</div>'}
 <div class="source-tools">
 ${treatmentOverviewLauncher()}
 <details class="panel sectiongap" data-ui-key="resource-filters"><summary class="panelhead"><h2>Filtre og tilgang</h2>${icon('chevronDown')}</summary>
 <div class="filters">${sourceDirectoryControls()}
 <div class="filterline sectiongap">
 ${directory?'':`<select id="resource-category" aria-label="Kategori"><option value="">Alle kategorier</option>${cats.map(c=>`<option ${filters.cat===c?'selected':''}>${esc(c)}</option>`).join('')}</select>`}
 <select id="resource-access" aria-label="Tilgang"><option value="">Alle tilganger</option><option value="open" ${filters.access==='open'?'selected':''}>Åpne kilder</option><option value="paid" ${filters.access==='paid'?'selected':''}>Skole / arbeidsplass / konto</option><option value="internal" ${filters.access==='internal'?'selected':''}>Interne prosedyrer</option></select></div>
 ${directory?'':`<div class="filterline sectiongap"><label class="field">Tema<select id="resource-topic"><option value="">Alle temaer</option>${Object.entries(DATA.searchTopics).sort((a,b)=>a[1].label.localeCompare(b[1].label,'nb')).map(([k,t])=>`<option value="${k}" ${filters.topic===k?'selected':''}>${esc(t.label)}</option>`).join('')}</select></label><label class="field">Kildetype<select id="resource-type"><option value="">Alle kildetyper</option>${Object.entries(SOURCE_TYPES_META).map(([k,v])=>`<option value="${k}" ${filters.sourceType===k?'selected':''}>${esc(v[1])}</option>`).join('')}</select></label><label class="field">Bruksområde<select id="resource-purpose"><option value="">Alle bruksområder</option>${[...new Set(DATA.resources.flatMap(r=>r.taxonomy.purposes))].sort().map(t=>`<option ${filters.purpose===t?'selected':''}>${esc(t)}</option>`).join('')}</select></label></div>
 <section class="sectiongap"><h3 class="smalltext">Pasienthensyn</h3><div class="filterline sectiongap">${Object.entries(tagLabels).map(([k,l])=>`<button class="chip ${filters.tags.includes(k)?'active':''}" data-action="tag" data-tag="${k}" aria-pressed="${filters.tags.includes(k)}">${l}</button>`).join('')}<select id="resource-mode" aria-label="Kombiner filtre"><option value="any" ${filters.mode==='any'?'selected':''}>Minst ett hensyn</option><option value="all" ${filters.mode==='all'?'selected':''}>Alle valgte hensyn</option></select></div><div class="filterline"><label class="checkline"><input id="resource-related" type="checkbox" ${filters.related?'checked':''}>Ta med kilder som omtaler temaet</label></div></section>`}
 <div class="filterline sectiongap"><label class="checkline"><input id="resource-fav" type="checkbox" ${filters.fav?'checked':''}>Bare favoritter</label>${directory?'':`<label class="checkline"><input id="resource-pediatric" type="checkbox" ${filters.pediatric?'checked':''}>Vis også pediatri</label>`}</div>
 <button class="quiet small sectiongap" data-action="clear-filters">Nullstill søk og filtre</button></div></details>
 <details class="panel sectiongap" data-ui-key="resource-basis" ${activeContext&&!directory?'open':''}><summary class="panelhead"><h2>Pasient og indikasjon</h2>${icon('chevronDown')}</summary>
 <div class="panelbody">${sourceScopePanel()}${directory?'':sourceContextPanel()}</div></details>
 </div><div id="filter-summary" class="filter-summary" aria-live="polite">${filterSummary()}</div><div class="resultbar"><span id="resource-count" aria-live="polite" title="Rangert etter relevans og dokumenttype"></span><button class="textlink" data-action="institution">Tilgang via skole / arbeidsplass</button></div><div id="resource-results" tabindex="-1">${resourceResults()}</div>`+footer();
}
const sourcePhraseIndex=Object.entries(DATA.searchPhrases||{}).sort((a,b)=>b[0].length-a[0].length).map(([phrase,topic])=>[' '+normCatalog(phrase)+' ',topic]);
const sourceWordIndex=new Map();for(const [topic,t] of Object.entries(DATA.searchTopics))for(const term of t.terms){const word=normCatalog(term);if(!sourceWordIndex.has(word))sourceWordIndex.set(word,new Set());sourceWordIndex.get(word).add(topic);}
const sourceTextIndex=new WeakMap();
function sourceSearchRecord(r){if(!sourceTextIndex.has(r))sourceTextIndex.set(r,{text:norm([r.title,r.summary,r.category,r.taxonomy.purpose,...(r.searchTerms||[]),...(r.codes?.atc||[]),...(r.codes?.icd||[]),...(r.codes?.icpc||[])].join(' ')),title:norm(r.title),priority:sourcePriority(r),key:(r.directUrl||r.url).replace(/\/$/,'')+'|'+[...r.taxonomy.primary].sort().join(',')+'|'+r.taxonomy.purpose});return sourceTextIndex.get(r);}
// Local, conservative query interpretation. No external requests or clinical inference.
function sourceQuery(){
 if(filters.referenceWorks)return {topics:[],words:norm(filters.q||'').trim().split(/\s+/).filter(Boolean),qualifiers:[],aspects:[]};
 const lookup=!sourceDirectoryMode()&&sourceLookup(filters.q||'');if(lookup)return lookup;
 let text=' '+sourceLookupText(filters.q||'').replace(/[^a-z0-9.,-]+/g,' ').trim()+' ';
 const topics=new Set(),qualifiers=[],aspects=[],criteria=[];
 text=text.replace(/\b(stoppfrail|stoppfall|stopp|start)\b/g,word=>{criteria.push(word);(sourceWordIndex.get(word)||['alder']).forEach(t=>topics.add(t));return ' ';});
 const qualify=(pattern,key,topic)=>{if(pattern.test(text)){qualifiers.push(key);topics.add(topic);text=text.replace(pattern,' ');}};
 qualify(/\b(?:ckd|chronic kidney disease|kronisk nyresykdom|kronisk nyresvikt)\b/g,'ckd','nyre');
 qualify(/\b(?:aki|acute kidney injury|akutt nyreskade|akutt nyresvikt)\b/g,'aki','nyre');
 qualify(/\b(?:type[ -]*1(?:[ -]*diabetes)?|diabetes[ -]*type[ -]*1|dm1)\b/g,'type1','diabetes');
 qualify(/\b(?:type[ -]*2(?:[ -]*diabetes)?|diabetes[ -]*type[ -]*2|dm2)\b/g,'type2','diabetes');
 for(const [needle,topic] of sourcePhraseIndex)if(text.includes(needle)){topics.add(topic);text=text.split(needle).join(' ');}
 for(const [key,pattern] of [['target',/\b(?:behandlingsmal|mal|target|targets|goal|goals)\b/g],['treatment',/\b(?:behandling|treatment|therapy)\b/g],['diagnosis',/\b(?:diagnostikk|diagnostics)\b/g],['monitoring',/\b(?:monitorering|monitoring)\b/g]])if(!sourceWordIndex.has(text.trim())&&pattern.test(text)){aspects.push(key);text=text.replace(pattern,' ');}
 const ignored=new Set(['og','and','ved','med','hos','of','in','for','the','til','etter','after','function','funksjon','impaired','impairment','nedsatt']);
 const remaining=text.trim().split(/\s+/).filter(Boolean).filter(word=>{const matches=sourceWordIndex.get(word);matches?.forEach(key=>topics.add(key));return !matches?.size&&!ignored.has(word);});
 const modifiers=new Set(['drug','drugs','medication','medications','medicine','medicines','legemiddel','legemidler']);
 return {topics:[...topics],words:topics.size?remaining.filter(w=>!modifiers.has(w)):remaining,qualifiers,aspects,criteria};
}
function sourceQueryTopic(r,t){return topicMatches(r,t)||(r.searchAspects||[]).includes(t);}
function sourceQueryMatches(r,q){
 if(q.only)return q.only.includes(r.id);
 if(q.dx)return sourceCodeLabels(r,q.dx).length>0&&(!q.requestedAtc||(r.codes?.atc||[]).some(p=>p.length>=3&&q.requestedAtc.startsWith(p)));
 if(q.drug)return !!sourceProductHit(r,q.drug);
 if(q.topics.some(t=>!sourceQueryTopic(r,t)))return false;
 if((q.qualifiers||[]).some(t=>!(r.searchQualifiers||[]).includes(t)))return false;
 if((q.criteria||[]).length&&!q.criteria.some(t=>new RegExp('\\b'+t+'\\b').test(sourceSearchRecord(r).title)))return false;
 if((q.aspects||[]).some(t=>!(r.searchAspects||[]).includes(t)&&!(t==='treatment'&&['guidance','reference'].includes(sourceTypeMeta(r)[2]))))return false;
 const text=sourceSearchRecord(r).text;
 return q.words.every(word=>sourceWordMatches(text,word));
}
function sourceWordMatches(text,word){return sourceWordPattern(word).test(text);}
const sourceWordPatterns=new Map();
function sourceWordPattern(word){
 if(sourceWordPatterns.has(word))return sourceWordPatterns.get(word);
 // Short abbreviations and numbers are whole tokens, never AKI in cøliaki or 5 in 2,5.
 const escaped=word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const pattern=new RegExp('(?:^|[^a-z0-9.,])'+escaped+(word.length<=3||/\d/.test(word)?'(?=$|[^a-z0-9.,])':''));
 if(sourceWordPatterns.size>=80)sourceWordPatterns.clear();
 sourceWordPatterns.set(word,pattern);
 return pattern;
}
function sourceWhy(r,q){const explanation=sourceQueryExplanation(r,q);if(explanation)return explanation;const parts=[...q.topics.filter(t=>sourceQueryTopic(r,t)).map(t=>DATA.searchTopics[t]?.label),...(q.qualifiers||[]).map(t=>({aki:'Akutt nyreskade',ckd:'Kronisk nyresykdom',type1:'Type 1-diabetes',type2:'Type 2-diabetes'}[t])),...(q.aspects||[]).map(t=>({target:'Behandlingsmål',treatment:'Behandling',diagnosis:'Diagnostikk',monitoring:'Monitorering'}[t]))].filter(Boolean);return parts.length?'Treff i kuraterte emner: '+[...new Set(parts)].join(' · '):q.words.length?'Treff i tittel, sammendrag eller registrerte søkeord':'Kuratert kildeoversikt';}
function sourceSpellingSuggestion(){const q=norm(filters.q||'').trim();if(!/^[a-z]{6,}$/.test(q))return '';const close=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,n=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++n>1)return false;if(a.length>=b.length)i++;if(b.length>=a.length)j++;}return n+(i<a.length||j<b.length?1:0)<=1;};const candidate=[...sourceWordIndex.keys()].filter(w=>/^[a-z]{6,}$/.test(w)&&w!==q&&close(q,w));return candidate.length===1?`<p>Mente du <button class="textlink" data-action="source-suggest" data-query="${esc(candidate[0])}">${esc(candidate[0])}</button>? Søket endres først når du velger forslaget.</p>`:'';}
function resourceRelevance(r,q=sourceQuery(),context=sourceMatchingContext(),match=()=>sourceMatch(r,context)){
 const t=r.taxonomy,primary=t.primary,requested=[...new Set([...q.topics,...filters.tags,...(filters.topic?[filters.topic]:[])])];
 const direct=requested.filter(k=>primary.includes(k)).length;
 const scopePenalty=t.general?30:r.scope==='book'?15:0;
 return direct*100-scopePenalty+(sourceContext.priority==='dose'&&r.id==='r021'?50:0)+(context.hasContext?match().score*20:0)+(q.words.length&&sourceSearchRecord(r).title.includes(sourceLookupText(filters.q))?40:0);
}
function topicMatches(r,topic){const t=r.taxonomy;return t.primary.includes(topic)||!!filters.related&&t.related.includes(topic)&&(!t.general||!!filters.general)||!!filters.general&&t.general&&t.related.includes(topic);}
function sourceSearchPass(){const context=sourceMatchingContext(),matches=new Map();const q=sourceQuery();return {q,rankingTopics:sourceRankingTopics(q),context,match(r){if(!matches.has(r))matches.set(r,sourceMatch(r,context));return matches.get(r);}};}
function filteredResources(pass=sourceSearchPass()){const {q,context,match}=pass,hasContext=context.hasContext&&!sourceDirectoryMode();if(hasContext&&!sourceContext.showAll&&sourceContextErrors().length)return [];const rankTopics=sourceDirectoryMode()?new Set():sourceRankingTopics(q);const selected=DATA.resources.filter(r=>{
 if(filters.interactionDatabases&&!r.interactionDatabase)return false;
 if(filters.referenceWorks&&!r.referenceWork)return false;
 if(r.pediatric&&!filters.pediatric&&!filters.referenceWorks&&!(q.topics.includes('pediatri')&&q.topics.length>1))return false;if(filters.cat&&r.category!==filters.cat)return false;if(filters.purpose&&!r.taxonomy.purposes.includes(filters.purpose))return false;if(filters.fav&&!favorites.has(r.id))return false;
 if(filters.access==='open'&&r.access!=='Åpen')return false;if(filters.access==='paid'&&(r.access==='Åpen'||r.access==='Internt'))return false;if(filters.access==='internal'&&r.access!=='Internt')return false;
 if(filters.topic&&!topicMatches(r,filters.topic))return false;
 if(filters.tags.length&&!(filters.mode==='all'?filters.tags.every(t=>topicMatches(r,t)):filters.tags.some(t=>topicMatches(r,t))))return false;
 if(filters.sourceType&&r.sourceType!==filters.sourceType)return false;
 if(hasContext&&!sourceContext.showAll&&!match(r).score)return false;
 return sourceQueryMatches(r,q);
 }).sort((a,b)=>compareSourceRank(a,b,pass));
 const seen=new Set();return selected.filter(r=>{const {key}=sourceSearchRecord(r);if(seen.has(key))return false;seen.add(key);return true;});
}
function filterSummary(q=sourceQuery()){const parts=[q.drug&&q.drug.codes[0]&&('ATC '+q.drug.codes[0]),filters.referenceWorks&&'Oppslagsverk',filters.interactionDatabases&&'Interaksjonsdatabaser',...q.topics.map(k=>DATA.searchTopics[k].label),...(filters.topic?[DATA.searchTopics[filters.topic].label]:[]),...filters.tags.map(k=>tagLabels[k]),filters.cat,filters.purpose,filters.sourceType&&SOURCE_TYPES_META[filters.sourceType]?.[1],filters.access&&({open:'Åpne kilder',paid:'Skole / arbeidsplass / konto',internal:'Interne prosedyrer'}[filters.access]),filters.fav&&'Bare favoritter',!sourceDirectoryMode()&&filters.pediatric&&'Også pediatri',!sourceDirectoryMode()&&patientSourceDefault()&&'Pasientgrunnlag',!sourceDirectoryMode()&&sourceContext.indication,!sourceDirectoryMode()&&sourceContext.atc&&('ATC '+sourceContext.atc),!sourceDirectoryMode()&&sourceContext.diagnosisCode&&(sourceContext.diagnosisSystem+' '+sourceContext.diagnosisCode)].filter(Boolean);return [...new Set(parts)].map(s=>`<span class="tag">${esc(s)}</span>`).join('')+(sourceDirectoryMode()?'':sourceContextErrors().map(s=>`<span class="notice">${esc(s)}</span>`).join(''));}
function interactionDatabaseNote(){return filters.interactionDatabases?`<div class="notice info sectiongap"><strong>Sammenlign datagrunnlag</strong><p>DMP og Felleskatalogen bruker samme interaksjonsdata fra DMP/FEST. Suppler med en annen database, for eksempel Janusmed, Interaktionsdatabasen eller UpToDate Lexidrug. Dekning og klassifisering kan variere.</p></div>`:'';}
let sourceSearchTimer=null;
function cancelSourceSearch(){if(sourceSearchTimer!==null)clearTimeout(sourceSearchTimer);sourceSearchTimer=null;}
function queueSourceSearch(input){cancelSourceSearch();const value=input.value;sourceSearchTimer=setTimeout(()=>{sourceSearchTimer=null;if($('#resource-search')!==input||filters.q!==value)return;const results=$('#resource-results');if(results)results.innerHTML=resourceResults();},35);}
// Explicit completions only. Do not treat e.g. ACE, ARB or codes as prefixes.
const sourceCompletions=['Diabetes','Diabetes type 2','Diabetes type 1','Hjertesvikt','Hjerteinfarkt','Hypertensjon','Hyperlipidemi','Astma','KOLS','Atrieflimmer','Kronisk nyresykdom','Nyresvikt','Osteoporose','Depresjon','Metformin','Eliquis','Ramipril','Paracetamol','Atorvastatin','Simvastatin','Ibuprofen','Apiksaban','Warfarin','Insulin','Antibiotika','Antikoagulasjon','Migrene','Pneumoni','Epilepsi','Refluks','Hypotyreose','NORRISK 2'];
document.addEventListener('keydown',e=>{
 if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
 if(e.target.id==='resource-search'&&e.key==='ArrowDown'){
  const first=$('.source-completions button');
  if(first&&e.target.value===filters.q&&sourceSearchTimer===null){e.preventDefault();first.focus();}
 }else if(e.target.closest?.('.source-completions')){
  const next=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling;
  e.preventDefault();(next?.matches('button')?next:$('#resource-search'))?.focus();
 }
});
function sourceCompletionsHtml(){
 const q=normCatalog(filters.q).trim();
 if(sourceDirectoryMode()||!/^[a-z]{3,5}$/.test(q)||sourceWordIndex.has(q))return '';
 const matches=sourceCompletions.filter(s=>normCatalog(s).startsWith(q)&&s.length>q.length).slice(0,4);
 return matches.length?'<div class="actions source-completions" role="group" aria-label="Søkeforslag"><strong>Søk etter</strong>'+matches.map(s=>'<button type="button" class="small" data-action="source-suggest" data-query="'+esc(s)+'">'+esc(s)+'</button>').join('')+'</div>':'';
}
function resourceResults(){cancelSourceSearch();if($('#lrp-signal-source-context'))$('#lrp-signal-source-context').innerHTML=lrpSignalSourcePanel();if($('#source-scope-panel'))$('#source-scope-panel').outerHTML=sourceScopePanel();if($('#renal-source-context'))$('#renal-source-context').innerHTML=renalSourcePanel();const pass=sourceSearchPass(),list=filteredResources(pass);if($('#filter-summary'))$('#filter-summary').innerHTML=filterSummary(pass.q);const extra=sourceLookupPanel(pass,list),hasProducts=extra.includes('source-products');
 const suggestions=sourceCompletionsHtml();
 setTimeout(()=>{if($('#resource-count'))$('#resource-count').textContent=list.length?list.length+(list.length===1?' kilde':' kilder'):hasProducts?'Preparatomtaler fra FEST':suggestions?'Søkeforslag':'Ingen treff';},0);
 return suggestions+interactionDatabaseNote()+extra+(list.length?sourceGroupedResults(list,pass):hasProducts?'':sourceNoResults(pass.q,!!suggestions));
}
function resourceRow(r,pass=sourceSearchPass()){const c=r.codes||{},showMatch=pass.context.hasContext&&!sourceDirectoryMode(),match=showMatch?pass.match(r):null;return `<article class="resourcerow"><button class="star ${favorites.has(r.id)?'active':''}" data-action="favorite" data-id="${r.id}" aria-label="${favorites.has(r.id)?'Fjern':'Legg til'} favoritt: ${esc(r.title)}">${favorites.has(r.id)?'★':'☆'}</button><div>${external(r.directUrl||r.url,r.title,'resourcetitle')}<p>${esc(r.summary)}</p>${sourceMetadataHtml(r)}<p class="smalltext muted">${esc(sourceWhy(r,pass.q))}</p>${filters.interactionDatabases&&r.interactionDataSource?`<p class="smalltext"><strong>Datagrunnlag:</strong> ${esc(r.interactionDataSource)}</p>`:''}<div class="tagrow"><span class="tag neutral">${esc(sourceTypeMeta(r)[1])}</span><span class="tag neutral">${esc(r.category)}</span><span class="tag neutral">${['Norge','EU / UK / Europa','Internasjonalt'][sourceRegion(r)]}</span>${showMatch?`<span class="tag">${esc(match.label)}</span>`:''}</div><details class="resource-meta"><summary>Tema og emnekoder</summary><p>${esc(r.taxonomy.primary.map(k=>DATA.searchTopics[k].label).join(' · ')||'Generelt oppslagsverk')}</p><p>ATC: ${esc(c.atc?.join(', ')||'Ikke avgrenset')}<br>ICD-10: ${esc(c.icd?.join(', ')||'Ikke avgrenset')}<br>ICPC-2: ${esc(c.icpc?.join(', ')||'Ikke avgrenset')}</p></details></div><div class="resourceactions"><span class="access">${esc(r.access==='Innlogging / lisens'?'Skole / arbeidsplass / konto':r.access)}</span>${isWeb(r.directUrl||r.url)?external(r.directUrl||r.url,'Åpne kilde ↗','button small'):''}${r.directUrl&&r.url!==r.directUrl?external(r.url,'Tilgangsinformasjon'):''}${!resourceOnly?`<button class="quiet small" data-action="source-lrp" data-id="${r.id}">Bruk i LRP</button>`:''}</div></article>`;}
const medicineSearchCache=new Map();
function medicineQueryText(v){return normCatalog(v).replace(/(\d),(?=\d)/g,'$1.').replace(/(\d)(mg|mcg|mikrogram|ml|g|ie)\b/g,'$1 $2').trim();}
function searchMedicines(value,limit=18){
 const q=medicineQueryText(value),words=q.split(/\s+/);if(q.length<2)return [];
 const other=!!$('#include-other-meds')?.checked,key=q+'|'+other;
 if(!medicineSearchCache.has(key)){
  const score=m=>{const brand=medicineQueryText(m.brand),ingredients=(m.ingredients||[]).map(medicineQueryText);return medicineQueryText(m.name)===q||medicineQueryText(m.atc)===q?0:brand===q?1:ingredients.includes(q)?(ingredients.length===1?2:3):brand.startsWith(words[0])?4:5;};
  const matchers=words.map(w=>/\d/.test(w)?sourceWordPattern(w):w);
  const rows=indexedMedicines.filter(x=>(other||x.m.ordinary)&&x.m.type!=='16'&&matchers.every(w=>typeof w==='string'?x.search.includes(w):w.test(x.search))).map(x=>({m:x.m,rank:score(x.m)})).sort((a,b)=>a.rank-b.rank||Number(a.m.withdrawn)-Number(b.m.withdrawn)||SOURCE_TITLE_COLLATOR.compare(a.m.name,b.m.name)||a.m.id.localeCompare(b.m.id)).map(x=>x.m);
  if(medicineSearchCache.size>=40)medicineSearchCache.delete(medicineSearchCache.keys().next().value);medicineSearchCache.set(key,rows);
 }
 return medicineSearchCache.get(key).slice(0,limit);
}
function showMedicineSuggestions(limit=18){const input=$('#med-form [name=name]'),all=searchMedicines(input.value,limit+1),list=all.slice(0,limit);$('#drug-suggestions').innerHTML=list.map(m=>`<button type="button" role="option" data-action="select-drug" data-id="${m.id}"><strong>${esc(m.name)}</strong><small>${esc(m.atc)} · ${esc(m.producer||m.typeLabel)}${m.withdrawn?' · Avregistrert pakning':''}</small></button>`).join('')+(all.length>limit?`<button type="button" data-action="medicine-more" data-limit="${limit+18}">Vis flere legemidler</button>`:'');input.setAttribute('aria-expanded',String(list.length>0));}
document.addEventListener('keydown',e=>{const input=$('#med-form [name=name]'),list=$('#drug-suggestions');if(!input||!list)return;const choices=[...list.querySelectorAll('[role=option]')],i=choices.indexOf(e.target);if(e.target!==input&&i<0)return;if(e.key==='Escape'){e.preventDefault();list.innerHTML='';input.setAttribute('aria-expanded','false');input.focus();}else if(['ArrowDown','ArrowUp'].includes(e.key)&&choices.length){e.preventDefault();choices[e.target===input?(e.key==='ArrowDown'?0:choices.length-1):(i+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length].focus();}});
function selectDrug(id){const m=medicineIndex.get(id),f=$('#med-form');if(!m||!f)return;if(f.elements.catalogId.value!==m.id){for(const key of ['indication','diagnosisSystem','diagnosisCode','treatmentPurpose'])if(f.elements[key])f.elements[key].value='';}for(const [k,v] of Object.entries({name:m.name,form:m.form,atc:m.atc==='WITHOUT'?'':m.atc,naturalId:'',catalogId:m.id,ingredients:(m.ingredients||[]).join('\n'),ingredientsEn:(m.ingredientsEn||[]).join('\n'),doseUnit:IMMDose.inferUnit(m.form)}))if(f.elements[k])f.elements[k].value=v;$('#drug-suggestions').innerHTML='';f.elements.name.setAttribute('aria-expanded','false');$('#med-atc-path').innerHTML=atcPath(m.atc);for(const input of f.querySelectorAll('[data-dose]'))refreshDoseInput(input);showIndications();captureDraft(f.elements.name);}
// A patient diagnosis or adverse event is not evidence of an indication for a product.
// Defaults use product-specific sources; equivalent FEST fallback requires identical presentation and SPC.
// Manual diagnosis search is a separate, explicitly unverified registration aid.
function therapeuticUseLabel(label){return /(^|\s)MOT\s|^FOREBYGGER\s|^VED\s|^(NØDPREVENSJON|TIL PREVENSJON|TIL MENSFORSKYVNING|TIL TARMTØMMING|TIL ALKOHOLAVVENNING)$/i.test(String(label||'').trim());}
function indicationOptions(product,query,diagnoses=patientDiagnoses(),limit=20){
 const q=norm(query||'').trim(),out=[],seen=new Set();
 const add=d=>{const key=d.system&&d.code?d.system+':'+d.code+(d.system==='ICPC-2'?':'+norm(d.text):''):norm(d.text);if(!seen.has(key)){seen.add(key);out.push(d);}};
 for(const d of defaultIndicationOptions(product))if(!q||norm(d.text).includes(q))add(d);
 if(q.length<2)return out;
 for(const {d} of diagnosisSearch(query,limit)){const abbr=abbreviation(d);add({text:d[2]+(abbr?' ('+abbr+')':''),system:d[0],code:d[1],origin:'diagnosis',hint:diagnosisHint(d)+' · ikke kontrollert legemiddelindikasjon'});}
 for(const d of diagnoses){const words=normCatalog(q).split(/\s+/);if(diagnosisQueryWordsMatch(diagnosisSearchEntry([d.system||'',d.code||'',d.text],0,''),words))add({text:d.text,system:d.system,code:d.code,origin:'diagnosis',hint:'Pasientgrunnlag'+(d.system?' · '+d.system+' '+d.code:' · fritekst')+' · ikke bekreftet indikasjon for preparatet'});}
 return out;
}
function showIndications(limit=20){
 const f=$('#med-form');if(!f)return;
 const q=f.elements.indication.value.trim(),record=medicineIndex.get(f.elements.catalogId.value),product=record&&record.atc===f.elements.atc.value?record:null;
 indicationChoices=indicationOptions(product,q,patientDiagnoses(),limit);
 const group=(origin,title,note)=>{const rows=indicationChoices.map((d,i)=>({d,i})).filter(x=>x.d.origin===origin);return rows.length?`<div class="indication-group-label" role="presentation"><strong>${title}</strong><p>${note}</p></div>${rows.map(({d,i})=>`<button type="button" role="option" data-action="select-indication" data-index="${i}">${esc(d.text)}<small>${esc(d.hint)}</small></button>`).join('')}`:'';};
 $('#indication-suggestions').innerHTML=group('spc','Indikasjoner fra produktinformasjonen','Korte, kontrollerte forslag for dette preparatet og denne legemiddelformen. Velg den faktiske behandlingsårsaken.')+group('product','Bruksområder for valgt preparat','Bruksområde fra FEST, ikke en diagnosekode. Registrer den faktiske behandlingsårsaken; kontroller preparatomtalen.')+group('shared-fest','Bruksområder fra tilsvarende preparat','Samme styrke, form, virkestoff, ATC og preparatomtale. Etikettene er registreringshjelp; kontroller full indikasjon.')+group('diagnosis','Manuelt diagnosesøk','Søket viser diagnoser, ikke hvilke sykdommer preparatet behandler. Velg bare den faktiske behandlingsårsaken.')||(!q?'<p class="indication-empty">Ingen ferdige indikasjonsforslag for dette preparatet. Skriv minst to tegn for å søke i diagnosene, eller registrer behandlingsårsaken som fritekst. Kontroller preparatomtalens punkt 4.1.</p>':'<p class="indication-empty">Ingen treff. Behandlingsårsaken kan skrives som fritekst.</p>');
 $('#indication-suggestions').innerHTML+=diagnosisMore(q,limit,'indication-more');
 const source=$('#indication-source'),evidence=evidenceIndicationOptions(product),classInfo=antithromboticClass(product);if(source)source.innerHTML=(classInfo?`<p><strong>${esc(classInfo.label)}.</strong> ${esc(classInfo.description)} ${external('https://atcddd.fhi.no/atc_ddd_index/?code='+classInfo.code,'WHO ATC – legemiddelklasse')}</p>`:'')+(product?.spc?external(product.spc,'Kontroller indikasjon i preparatomtalen (punkt 4.1)','textlink'):'')+(evidence.length&&evidence[0].source!==product.spc?'<br>'+external(evidence[0].source,'Produktinformasjonen brukt for forslagene','textlink'):'');
}
document.addEventListener('focusin',e=>{if(e.target.matches('#med-form [name=indication]')&&!e.target.value.trim())showIndications();});
function selectIndication(i){const d=indicationChoices[i],f=$('#med-form');if(!d)return;f.elements.indication.value=d.text;const coded=['ICD-10','ICPC-2'].includes(d.system);f.elements.diagnosisSystem.value=coded?d.system:'';f.elements.diagnosisCode.value=coded?d.code:'';$('#indication-suggestions').innerHTML='';captureDraft(f.elements.indication);}
function renderCodes(){return heading('Kodeverk og legemiddeldata','Søk i ATC, ICD-10 og ICPC-2 fra det lokale datagrunnlaget.')+`<div class="filters"><div class="filterline"><select id="code-kind" aria-label="Kodeverk">${['ATC','ICD-10','ICPC-2'].map(k=>`<option ${codeBrowser.kind===k?'selected':''}>${k}</option>`).join('')}</select><input id="code-search" type="search" placeholder="Søk etter kode, navn eller forkortelse" value="${esc(codeBrowser.q)}"></div></div><div id="code-results" class="sectiongap">${codeResults()}</div><details class="panel sectiongap"><summary class="panelhead"><h2>Datagrunnlag og avgrensning</h2>${icon('chevronDown')}</summary><div class="panelbody"><p>${esc(DATA.catalog.meta.coverage)}</p><p>${esc(festVersionText())}. Lastet ned ${esc(DATA.catalog.meta.downloaded)}. ICD-10 og ICPC-2: ${DATA.catalog.meta.diagnosisYear}. ICD-hierarkiet fra FinnKode ble kontrollert ${esc(DATA.catalog.meta.diagnosisReference?.checked||'ikke angitt')}. ICPC-2B ble kontrollert ${esc(DATA.catalog.meta.diagnosisReference?.icpcChecked||DATA.catalog.meta.diagnosisReference?.checked||'ikke angitt')}.</p><p>${DATA.catalog.meds.length} preparatoppføringer, ${DATA.catalog.atc.length} humane ATC-koder og ${DATA.catalog.diagnoses.length} diagnosetermer. ICD-10 / ICPC-2 er diagnosekodeverk, ikke en komplett liste over godkjente legemiddelindikasjoner.</p><p>Nettsiden kontrollerer i bakgrunnen om nye referansedata er publisert. En åpen fane beholder sin dataversjon til oppdateringen tas i bruk. Kontroller gjeldende produktinformasjon på nett.</p><div class="actions sectiongap">${external('https://finnkode.helsedirektoratet.no/','FinnKode ↗','button')}${external('https://www.legemiddelsok.no/','Legemiddelsøk ↗','button')}${external('https://atcddd.fhi.no/atc_ddd_index/','WHO ATC/DDD-indeks ↗','button')}</div></div></details>`+footer();}
function codeResults(limit=100){const q=norm(codeBrowser.q).trim();if(codeBrowser.kind==='ATC'){const rows=DATA.catalog.atc.filter(x=>q?norm(x[0]+' '+x[1]).includes(q):x[2]===codeBrowser.parent);return `${codeBrowser.parent&&!q?`<button class="small" data-action="code-branch" data-code="${esc(atcIndex.get(codeBrowser.parent)?.[2]||'')}">${icon('back')} Til overordnet nivå</button><p class="sectiongap">${atcPath(codeBrowser.parent)}</p>`:''}<p class="smalltext muted sectiongap">${rows.length} treff${rows.length>150?' · viser de første 150':''}</p><div class="code-list">${rows.slice(0,150).map(x=>`<button data-action="code-branch" data-code="${esc(x[0])}"><span class="code">${esc(x[0])}</span>${esc(x[1])}<span>${icon('arrow')}</span></button>`).join('')||'<p>Ingen underkoder eller treff. Søk etter en annen kode.</p>'}</div>`;}
 const rows=q.length>=2?diagnosisSearch(q,Infinity,codeBrowser.kind):[];
 return q.length<2?'<div class="empty">Skriv minst to tegn for å søke.</div>':`<p class="smalltext muted">${rows.length} treff · ${codeBrowser.kind}</p><div class="code-list">${rows.slice(0,limit).map(({d})=>`<div><span class="code">${esc(d[1])}</span>${esc(d[2])}${abbreviation(d)?' ('+esc(abbreviation(d))+')':''}${d[3]?`<small>${esc(diagnosisHint(d))}</small>`:''}</div>`).join('')}</div>${rows.length>limit?`<button class="sectiongap" data-action="diagnosis-code-more" data-limit="${limit+100}">Vis flere treff</button>`:''}`;
}
document.addEventListener('input',e=>{const t=e.target,f=t.closest('#med-form');if(f){if(t.name==='name'){if(f.elements.catalogId.value||f.elements.naturalId.value){f.elements.atc.value='';f.elements.ingredients.value='';f.elements.ingredientsEn.value='';f.elements.form.value='';f.elements.indication.value='';f.elements.diagnosisCode.value='';f.elements.diagnosisSystem.value='';if(f.elements.treatmentPurpose)f.elements.treatmentPurpose.value='';$('#med-atc-path').textContent='Ingen ATC valgt';}f.elements.catalogId.value='';f.elements.naturalId.value='';showMedicineSuggestions();showIndications();captureDraft(t);}if(t.name==='atc'){$('#med-atc-path').innerHTML=atcPath(t.value);f.elements.catalogId.value='';showIndications();captureDraft(t);}if(t.name==='indication'){f.elements.diagnosisSystem.value='';f.elements.diagnosisCode.value='';showIndications();captureDraft(t);}}
 if(t.id==='source-drug'){if(sourceContext.catalogId){sourceContext.catalogId='';sourceContext.atc='';$('#source-atc').value='';$('#source-atc-path').innerHTML=atcPath('');$('#resource-results').innerHTML=resourceResults();}const items=searchMedicines(t.value);$('#source-drug-suggestions').innerHTML=items.map(m=>`<button role="option" data-action="select-source-drug" data-id="${esc(m.id)}"><strong>${esc(m.name)}</strong><small>${esc(m.atc)} · ${esc(m.producer)}</small></button>`).join('');t.setAttribute('aria-expanded',String(items.length>0));}
 if(t.id==='source-atc'||t.id==='source-code'){if(t.id==='source-code'){sourceContext.indication='';if($('#source-diagnosis'))$('#source-diagnosis').value='';closeSourceDiagnosisSuggestions();}sourceContext[t.id==='source-atc'?'atc':'diagnosisCode']=t.value;if(t.id==='source-code')showSourceDiagnosisSuggestions('source-code');if(t.id==='source-atc'&&medicineIndex.get(sourceContext.catalogId)?.atc!==t.value.toUpperCase()){sourceContext.catalogId='';$('#source-drug').value='';}$('#source-atc-path').innerHTML=atcPath(sourceContext.atc);$('#resource-results').innerHTML=resourceResults();}
 if(t.id==='code-search'){codeBrowser.q=t.value;$('#code-results').innerHTML=codeResults();}
});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='include-other-meds')showMedicineSuggestions();if(t.id==='source-system'){sourceContext.diagnosisSystem=t.value;sourceContext.diagnosisCode='';sourceContext.indication='';$('#source-code').value='';$('#source-diagnosis').value='';closeSourceDiagnosisSuggestions();$('#resource-results').innerHTML=resourceResults();}if(t.id==='source-all'){sourceContext.showAll=t.checked;$('#resource-results').innerHTML=resourceResults();}if(t.id==='code-kind'){codeBrowser.kind=t.value;codeBrowser.parent='';$('#code-results').innerHTML=codeResults();}});

// Keep the original search on the temporary directory state, so reset/review changes
// discard it naturally. Switching directories does not overwrite the original search.
function setSourceDirectory(key,enabled){
 if(enabled){const previous=sourceDirectoryMode()?filters.previousSearch:{...filters,tags:[...filters.tags]};filters={q:'',cat:'',tags:[],mode:'any',fav:false,pediatric:false,access:'',[key]:true,previousSearch:previous};}
 else if(filters[key])filters=filters.previousSearch||{q:'',cat:'',tags:[],mode:'any',fav:false,pediatric:false,access:''};
}
function setInteractionDatabaseFilter(enabled){setSourceDirectory('interactionDatabases',enabled);}
function setReferenceWorkFilter(enabled){setSourceDirectory('referenceWorks',enabled);}
document.addEventListener('change',e=>{const key={'resource-databases':'interactionDatabases','resource-references':'referenceWorks'}[e.target.id];if(key){const id=e.target.id;setSourceDirectory(key,e.target.checked);render();$('#'+id)?.focus();}});

document.addEventListener('change',e=>{const keys={'resource-topic':'topic','resource-purpose':'purpose','resource-type':'sourceType','resource-general':'general','resource-related':'related'},key=keys[e.target.id];if(key){filters[key]=e.target.type==='checkbox'?e.target.checked:e.target.value;$('#resource-results').innerHTML=resourceResults();}});

function renalSourcePanel(){
 if(!(filters.topic==='nyre'||filters.tags.includes('nyre')||sourceQuery().topics.includes('nyre'))||!sourceContext.atc)return '';
 const drug=medicineIndex.get(sourceContext.catalogId),rule=window.IMMRenal.crclRules[sourceContext.atc];
 return `<section class="panel sectiongap"><div class="panelbody"><h2>Nyrefunksjon og valgt legemiddel</h2><p class="sectiongap">Kontroller riktig nyremetode, administrasjonsform, indikasjon og dosering. Denne kildefanen inneholder ikke pasientens verdier.</p><div class="actions sectiongap">${drug?.spc?external(drug.spc,'Preparatomtale for '+drug.brand,'button'):''}${rule?external(rule.source,'Grunnlag for CrCl-kontrollpunktet','button'):''}${external(window.IMMRenal.sources.method,'eGFR eller CrCl – metodevalg','button')}</div></div></section>`;
}

document.addEventListener('click',e=>{const t=e.target.closest('[data-action]');if(!t)return;if(t.dataset.action==='indication-more')showIndications(Number(t.dataset.limit));if(t.dataset.action==='source-diagnosis-more')showSourceDiagnosisSuggestions(t.dataset.input,Number(t.dataset.limit));if(t.dataset.action==='diagnosis-code-more')$('#code-results').innerHTML=codeResults(Number(t.dataset.limit));});
