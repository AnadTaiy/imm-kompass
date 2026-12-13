/* Explicit diagnoses and risk factors. Free text is retained, never silently coded. */
const CHA_SOURCE='https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/atrial-fibrillation/';
const CHA_FACTORS=[
 ['heartFailure','Hjertesvikt',1,'Symptomer/tegn på hjertesvikt, uansett ejeksjonsfraksjon, eller LVEF ≤ 40 % uten symptomer.',['I50'],['K77']],
 ['hypertension','Hypertensjon (HT)',1,'Diagnostisert hypertensjon eller blodtrykksbehandling for hypertensjon. Ett enkelt høyt blodtrykk er ikke nok.',['I10','I11','I12','I13','I15'],['K86','K87']],
 ['diabetes','Diabetes mellitus (DM)',1,'Diabetes type 1 eller 2. Prediabetes regnes ikke med.',['E10','E11','E12','E13','E14'],['T89','T90']],
 ['stroke','Tidligere iskemisk slag, TIA eller arteriell emboli',2,'Venøs trombose og hjerneblødning alene gir ikke dette poenget.',['I63','I69.3','G45','I74'],['K89','K90']],
 ['vascular','Karsykdom',1,'Koronarsykdom (f.eks. tidligere infarkt, angina eller revaskularisering) eller perifer arteriesykdom / kompleks aortaplaque.',['I20','I21','I22','I25','I70','I73.9'],['K74','K75','K76','K92']]
];
function patientDiagnoses(){return state.diagnosisList||[];}
function invalidateChaForDiagnosis(d){state.chaReview||={};if(diagnosisMatches(d,['I48'],['K78']))state.chaReview.clinicalAF='';for(const [key,,,,icd,icpc] of CHA_FACTORS)if(diagnosisMatches(d,icd,icpc))state.chaReview[key]='';}
function codedDiagnoses(){return [...patientDiagnoses(),...state.meds.filter(m=>m.diagnosisCode).map(m=>({system:m.diagnosisSystem,code:m.diagnosisCode,text:m.indication}))];}
function diagnosisMatches(d,icd=[],icpc=[]){const code=String(d.code||'').trim().toUpperCase().replace(/\./g,'');return (d.system==='ICD-10'?icd:d.system==='ICPC-2'?icpc:[]).some(p=>code.startsWith(p.replace(/\./g,'')));}
function diagnosisSearch(value,limit=20,system=''){
 const q=normCatalog(value).trim();if(q.length<2)return [];
 const key=limit===20&&!system?q:q+'|'+limit+'|'+system;
 if(diagnosisQueryCache.has(key))return diagnosisQueryCache.get(key);
 prepareDiagnoses();
 const abbrRows=diagnosisAbbreviations.get(q),words=q.split(/\s+/);
 const candidates=abbrRows&&q.length<=4?abbrRows:indexedDiagnoses.filter(x=>diagnosisQueryWordsMatch(x,words)||abbrRows?.includes(x));
 const rows=candidates.filter(x=>!system||x.d[0]===system).map(x=>({x,rank:diagnosisSearchRank(x,q)})).sort((a,b)=>compareDiagnosisRanks(a.rank,b.rank)).slice(0,limit).map(({x})=>x);
 if(diagnosisQueryCache.size>=80)diagnosisQueryCache.delete(diagnosisQueryCache.keys().next().value);
 diagnosisQueryCache.set(key,rows);return rows;
}
function diagnosisHint(d){return d[0]+' '+d[1]+(d[3]==='nonreportable'?' · Overordnet kategori – velg underkode ved rapportering':d[0]==='ICPC-2'&&d[3]?' · Beriket term '+d[3]+'; registreres som '+d[1]:'');}
function diagnosisMore(query,limit,action,input='',system=''){return diagnosisSearch(query,limit+1,system).length>limit?`<button type="button" data-action="${action}" data-limit="${limit+20}" data-input="${input}">Vis flere treff</button>`:'';}
function showPatientDiagnosisSuggestions(limit=20){const input=$('#patient-diagnosis-search');if(!input)return;const found=diagnosisSearch(input.value,limit);$('#patient-diagnosis-suggestions').innerHTML=(palliativeSearchMatch(input.value)?palliativeSuggestion('patient-palliative-select'):'')+found.map(({d,i})=>`<button type="button" role="option" data-action="patient-diagnosis-select" data-index="${i}">${esc(d[2])}${abbreviation(d)?' ('+esc(abbreviation(d))+')':''}<small>${esc(diagnosisHint(d))}</small></button>`).join('')+diagnosisMore(input.value,limit,'patient-diagnosis-more');input.setAttribute('aria-expanded',String(found.length>0||palliativeSearchMatch(input.value)));}
function diagnosisPanel(){return `<section class="full diagnosis-panel"><h3>Diagnoser og sykehistorie</h3><p class="hint">Velg en diagnosekode, eller legg til fritekst. Brede søk viser generelle treff først; presise søkeord og eksakte koder prioriteres. En diagnose blir ikke automatisk en indikasjon for et legemiddel. Registrer faktisk behandlingsårsak ved hvert preparat.</p><label class="field sectiongap">Legg til diagnose<input id="patient-diagnosis-search" autocomplete="off" placeholder="F.eks. atrieflimmer, AF eller I48" role="combobox" aria-controls="patient-diagnosis-suggestions" aria-expanded="false"></label><div id="patient-diagnosis-suggestions" class="suggestions" role="listbox" aria-label="Diagnoseforslag"></div><button type="button" class="small sectiongap" data-action="patient-diagnosis-free">Legg til som fritekst</button><div id="patient-diagnosis-list">${diagnosisListHtml()}</div><div id="diagnosis-measurements">${measurementPanel(measurementGroups())}</div></section>`;}
function diagnosisListHtml(){return patientDiagnoses().length?`<ul class="diagnosis-list">${patientDiagnoses().map(d=>`<li><div><strong>${esc(d.text)}</strong><small>${esc(d.system?diagnosisHint([d.system,d.code,d.text,nonreportableDiagnoses.has(d.system+':'+d.code)?'nonreportable':'']):'Fritekst – ingen automatisk kodekobling')}</small></div><div class="actions">${diagnosisOverviewButtons(d)}${palliativeDiagnosis(d)?`<a class="button small" href="${esc(palliativeSourceUrl())}" target="_blank" rel="noopener noreferrer">Fagkilder</a>`:d.system?`<a class="button small" href="${esc(drugSourceUrl({diagnosisSystem:d.system,diagnosisCode:d.code}))}" target="_blank" rel="noopener noreferrer">Fagkilder</a>`:''}<button class="small" data-action="patient-diagnosis-remove" data-id="${esc(d.id)}" aria-label="Fjern diagnose ${esc(d.text)}">${icon('close')}</button></div></li>`).join('')}</ul>`:'<p class="hint sectiongap">Ingen diagnoser lagt til ennå.</p>';}
function refreshPatientContext(){refreshRenalMarkers();if($('#patient-diagnosis-list'))$('#patient-diagnosis-list').innerHTML=diagnosisListHtml();refreshDiagnosisMeasurements();refreshOlder();refreshCascades();refreshPainSafetyFields();refreshLrpSignals();refreshPalliative();refreshBloodPressure();refreshTreatmentTargets();refreshBmi();refreshCha(true);}
function addPatientDiagnosis(d){state.diagnosisList||=[];if(state.diagnosisList.some(x=>d.system?x.system===d.system&&x.code===d.code:norm(x.text)===norm(d.text))){toast('Diagnosen er allerede lagt til.');return;}state.diagnosisList.push({id:uid(),...d});invalidateChaForDiagnosis(d);markChanged();const input=$('#patient-diagnosis-search');if(input){input.value='';input.setAttribute('aria-expanded','false');$('#patient-diagnosis-suggestions').innerHTML='';}refreshPatientContext();}
function chaRelevant(){return state.chaReview?.clinicalAF==='yes'||codedDiagnoses().some(d=>diagnosisMatches(d,['I48'],['K78']));}
function chaScore(profile=state.profile,facts=state.chaReview||{}){const age=IMMCalc.number(profile.age);if(facts.clinicalAF!=='yes'||age===null||age<18||age>=140)return {valid:false};let score=age>=75?2:age>=65?1:0;const agePoints=score,unknown=[];for(const [key,,points] of CHA_FACTORS){if(facts[key]==='yes')score+=points;else if(facts[key]!=='no')unknown.push(key);}return {valid:true,score,agePoints,unknown,complete:unknown.length===0,max:score+CHA_FACTORS.filter(([k])=>unknown.includes(k)).reduce((sum,[,,p])=>sum+p,0)};}
function chaAnticoagulants(){return activeMedicines().filter(m=>/^B01AA\d{2}$|^B01AE07$|^B01AF\d{2}$/.test(String(m.atc||'').trim().toUpperCase()));}
function chaMedicineRelevant(m){
 const age=IMMCalc.number(state.profile.age);
 if(!chaRelevant()||state.chaReview?.clinicalAF==='no'||(age!==null&&(age<18||age>=140))||!activeMedicines().some(x=>x.id===m.id))return false;
 return chaAnticoagulants().some(x=>x.id===m.id)||diagnosisMatches({system:m.diagnosisSystem,code:m.diagnosisCode},['I48'],['K78']);
}
function chaSymbol(){return '<span class="cha-symbol" aria-hidden="true">VA</span>';}
function chaMedicineFlag(m){return chaMedicineRelevant(m)?`<button type="button" class="risk-flag cha-flag" data-action="cha-open" data-id="${esc(m.id)}" aria-controls="cha-panel" aria-label="Åpne CHA₂DS₂-VA-vurderingen for ${esc(m.name)}" title="Åpne vurderingen av slagrisiko ved atrieflimmer">${chaSymbol()}<span>CHA₂DS₂-VA</span>${icon('chevron')}</button>`:'';}
function refreshChaMarkers(){document.querySelectorAll('[data-cha-med]').forEach(el=>{const m=state.meds.find(x=>x.id===el.dataset.chaMed);el.innerHTML=m?chaMedicineFlag(m):'';});if(typeof drawInteractionLines==='function')requestAnimationFrame(drawInteractionLines);}
function openChaPanel(m){
 if(!m||!chaMedicineRelevant(m))return;
 const panel=$('#cha-panel');if(!panel||panel.tagName!=='DETAILS')return;
 for(let n=panel;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
 const summary=panel.querySelector('summary');summary?.focus({preventScroll:true});
 panel.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
}
function chaResult(){const result=chaScore();if(!result.valid)return '<p class="notice info">Bekreft klinisk atrieflimmer og oppgi gyldig alder (voksne) før beregning. Flutter eller en uspesifikk kode alene bekrefter ikke atrieflimmer.</p>';
 const drugs=chaAnticoagulants(),recommendation=result.score>=2?'Ved CHA₂DS₂-VA ≥ 2 anbefaler ESC at egnete pasienter tilbys oral antikoagulasjon.':result.score===1?'Ved CHA₂DS₂-VA = 1 bør oral antikoagulasjon vurderes individuelt.':result.complete?'Skår 0. Vurder også forhold utenfor skåren, som klaffesykdom, nylig ablasjon eller kardioversjon.':'Avklar de resterende risikofaktorene før behandlingsbehovet vurderes.';
 return `<div class="notice ${!drugs.length&&result.score>=1?'':'info'}"><h3>CHA₂DS₂-VA: ${result.complete?result.score:'minst '+result.score+' (mulig '+result.score+'–'+result.max+')'} av 8</h3><p>${result.complete?'Alle risikofaktorene er avklart.':'Skåren er ufullstendig; ukjente opplysninger er ikke telt som fraværende.'} Alder gir ${result.agePoints} poeng.</p><p>${recommendation}</p><p>${drugs.length?'Registrert oral antikoagulasjon: '+esc(drugs.map(m=>m.name).join(', '))+'. Kontroller indikasjon, dose og faktisk bruk.':result.score>=1?'Ingen aktiv oral antikoagulasjon er registrert. Avklar om legemiddellisten er fullstendig og om det finnes en begrunnet årsak til at behandling ikke brukes.':'Ingen aktiv oral antikoagulasjon er registrert.'}</p></div><p class="cha-caution sectiongap"><strong>Viktig ved tolkning:</strong> Skåren oppgir ikke en individuell årlig prosentvis slagrisiko. ASA/andre platehemmere erstatter ikke oral antikoagulasjon ved atrieflimmer. Behandlingsvalg må ta hensyn til blødning, kontraindikasjoner, mekanisk klaff/moderat–alvorlig mitralstenose og pasientens ønsker.</p><div class="actions sectiongap">${external(CHA_SOURCE,'ESC 2024 – atrieflimmer','button')}<a class="button" href="${esc(drugSourceUrl({diagnosisSystem:'ICD-10',diagnosisCode:'I48'}))}" target="_blank" rel="noopener noreferrer">Andre fagkilder</a>${!drugs.length&&result.score>=1?'<button class="primary" data-action="cha-lrp">Registrer spørsmål til lege</button>':''}</div>`;
}
function chaPanel(){if(!chaRelevant())return '<div id="cha-panel"></div>';const options=[['','Ikke avklart'],['yes','Ja'],['no','Nei']];return `<details class="panel sectiongap" id="cha-panel" data-ui-key="patient:cha"><summary class="panelhead"><h2>CHA₂DS₂-VA – slagrisiko ved atrieflimmer</h2><span aria-hidden="true">${icon('chevronDown')}</span></summary><div class="panelbody"><p class="smalltext">Diagnosekodene gir forslag til hva som bør avklares. Bekreft risikofaktorene nedenfor; kjønn inngår ikke i skåren.</p><div class="sectiongap">${field('Klinisk atrieflimmer bekreftet','chaReview.clinicalAF','select','',{options})}</div><div class="formgrid sectiongap">${CHA_FACTORS.map(([key,label,points,hint,icd,icpc])=>{const matches=codedDiagnoses().filter(d=>diagnosisMatches(d,icd,icpc));return field(label+' · '+points+' poeng','chaReview.'+key,'select',hint+(matches.length?' Diagnoseopplysninger: '+matches.map(d=>d.text||d.code).join(', ')+'. Bekreft at definisjonen passer.':''),{options});}).join('')}</div><div id="cha-result" class="sectiongap">${chaResult()}</div></div></details>`;}
function refreshCha(rebuild=false){
 refreshChaMarkers();
 const el=$('#cha-panel');if(!el)return;
 if(rebuild||!el.querySelector('#cha-result')||!chaRelevant()){
  const wasOpen=el.tagName==='DETAILS'?el.open:null;el.outerHTML=chaPanel();
  const next=$('#cha-panel');if(wasOpen!==null&&next?.tagName==='DETAILS')next.open=wasOpen;
 }else $('#cha-result').innerHTML=chaResult();
}
function patientContextAction(a,t){
 if(a==='case-field'&&t.closest('[data-case-id]')){
  const field=$('[data-bind="profile.'+t.dataset.key+'"]');
  if(!field)return true;
  $('#modal').close();
  for(let node=field.parentElement;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
  field.focus({preventScroll:true});field.scrollIntoView({block:'center'});return true;
 }
 if(a==='af-score-focus'){
  if(t.closest('#modal'))$('#modal').close();
  const panel=$('#cha-panel');
  if(panel?.tagName==='DETAILS'){panel.open=true;panel.querySelector('summary')?.focus();panel.scrollIntoView({block:'start'});}
  return true;
 }if(a==='measurement-focus'){focusMeasurement(t.dataset.key);return true;}if(a==='patient-diagnosis-more'){showPatientDiagnosisSuggestions(Number(t.dataset.limit));return true;}if(a==='cha-open'){openChaPanel(state.meds.find(m=>m.id===t.dataset.id));return true;}if(a==='patient-diagnosis-select'){const d=DATA.catalog.diagnoses[Number(t.dataset.index)];if(d)addPatientDiagnosis({system:d[0],code:d[1],text:d[2]+(abbreviation(d)?' ('+abbreviation(d)+')':'')});return true;}if(a==='patient-palliative-select'){addPatientDiagnosis({system:'',code:'',text:'Palliativ behandling'});return true;}if(a==='patient-diagnosis-free'){const text=$('#patient-diagnosis-search').value.trim();if(text)addPatientDiagnosis({system:'',code:'',text});else toast('Skriv diagnosen først.');return true;}if(a==='patient-diagnosis-remove'){const removed=patientDiagnoses().find(d=>d.id===t.dataset.id);if(removed)invalidateChaForDiagnosis(removed);state.diagnosisList=patientDiagnoses().filter(d=>d.id!==t.dataset.id);markChanged();refreshPatientContext();return true;}if(a==='cha-lrp'){const score=chaScore();if(score.valid&&score.score>=1&&!chaAnticoagulants().length)lrpModal('',6,CHA_SOURCE,`Atrieflimmer – CHA₂DS₂-VA ${score.complete?'':'minst '}${score.score}; avklar antikoagulasjon`);return true;}return false;}
document.addEventListener('input',e=>{if(e.target.id==='patient-diagnosis-search')showPatientDiagnosisSuggestions();});
