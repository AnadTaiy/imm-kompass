/* Worksheet SJ16799: full reconciliation and review workflow. */
const SOURCE_TYPES=[['EPJ','EPJ – Journal'],['KJ','KJ – Kjernejournal'],['PR','PR – Pårørende'],['PLO','PLO – Liste fra PLO-melding'],['KHT','KHT – Kommunehelsetjeneste (telefon)'],['L','L – Medbrakt liste'],['MD','MD – Multidose'],['F','F – Fastlege'],['PLL','PLL – Pasientens legemiddelliste'],['MV','MV – MetaVision'],['K','K – Kurve / kardex'],['Annet','Annen kilde']];
const INTERVIEW=['Legemidler som ikke tas daglig','Øyedråper / nesespray / krem / inhalasjon','Injeksjoner / infusjoner','Reseptfrie legemidler','Kosttilskudd / naturmidler','Kurlegemidler','Forstoppelse / diaré / refluks','Søvn / beroligende','Potenslegemidler','Allergimedisin','Hormoner','Smerte','Bivirkninger / allergi','Håndteringsproblemer','Etterlevelse'];
const SUPPORT=['Ingen hjelp','Pårørende','Hjemmetjeneste (delansvar)','Hjemmetjeneste (fullt ansvar)','Sykehjem','Multidose','Dosett','Annet'];
const REVIEW_SUB={6:['Tromboseprofylakse','Ulcusprofylakse','Smerte','Kvalme','Obstipasjon','Osteoporose','Anemi'],7:['Svelgevansker','Inhalasjonsteknikk','Åpne beholder / pakning','Sonde / PEG','Dialyse','Fjernet del av tarm: gastric bypass, sleeve, stomi eller korttarmsyndrom','PVK / SVK','Forlikelighet: flere legemidler intravenøst i samme løp','Etterlevelse']};
function newWorkflowState(){return {version:3,startChecks:{},startReviews:{},diagnosisList:[],clinicalFacts:{},criterionChecks:{},chaReview:{},profile:profileBlank(),journal:journalBlank(),lms:{registrationMode:'quick',checks:[],interview:[],confirmed:false,sources:'',discrepancies:'',notes:'',supportChecks:[],reporterId:'',sourceList:[{id:'baseline',type:'EPJ',name:'Utgangsliste',date:'',note:''},{id:'kj',type:'KJ',name:'Kjernejournal',date:'',note:''}]},review:Array.from({length:10},()=>({checked:false,note:'',sub:[]})),meds:[],lrps:[],discharge:{checks:[],recipient:'',education:'',followup:'',notes:''}};}
function workflowNav(){const active=page==='workspace'?step:0;return `<nav class="workflow-nav" aria-label="Arbeidsflyt">${[[1,'Pasientoversikt'],[2,'LRP og tiltak']].map(([n,label])=>`<button data-action="step" data-step="${n}" class="${n===active?'active':''}" ${n===active?'aria-current="step"':''}><span>0${n}</span>${label}</button>`).join('')}</nav>`;}
function render(options={}){
 if(page!=='renal')renalDraft=null;
 else if(renalDraft?.owner!==state)startRenalDraft();
 cancelSourceSearch();
 const viewPlan=prepareWorkRender(options);
 $('#workflow-nav').innerHTML=workflowNav();
 const views={sessions:renderSessions,workspace:renderWorkspace,library:renderLibrary,renal:renderRenal,lrp:()=>renderWorkspace(),discharge:renderDischarge,sources:renderSources,codes:renderCodes};
 $('#main').innerHTML=(!resourceOnly&&['workspace','journal'].includes(page)?workStatusHtml():'')+(!resourceOnly&&page!=='sessions'?renderDrafts():'')+(views[page]||renderWorkspace)();
 document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));updateSaveStatus();renderSyncStatus();refreshTreatmentButtons();restoreWorkRender(viewPlan);
}
function route(to){page=to;if(['lrp','journal','lmg'].includes(page)){page='workspace';step=2;}if(activeReview&&!dirty&&!saveError&&!resourceOnly)persistCurrent();closeHeaderMenus();render({resetScroll:true});}
function statsAdminUrl(){const site=document.querySelector('meta[name="imm-stats-site"]')?.content||'';return /^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.goatcounter\.com$/.test(site)?site+'/':'https://www.goatcounter.com/';}
function footer(){return `<footer class="footnote"><span>Laget av <a href="./om-meg.html" title="Om verktøyet og Mohanad Taiy">Mohanad Taiy</a> · Til eget bruk · Versjon 2.4 · 2026 | FEST: ${esc(festDateLabel())} <button class="small" data-action="sync-details">Datastatus</button></span><span id="sync-status" aria-live="polite"></span></footer>`;}
function panelDetails(title,content,sub=''){return `<details class="panel sectiongap" data-ui-key="panel:${esc(title)}"><summary class="panelhead"><div><h2>${title}</h2>${sub?`<p class="smalltext muted">${sub}</p>`:''}</div><span aria-hidden="true">${icon('chevronDown')}</span></summary><div class="panelbody">${content}</div></details>`;}
function patientSection(key,title,content){return `<details class="patient-section" data-ui-key="patient:${key}"><summary><h3>${title}</h3><span aria-hidden="true">${icon('chevronDown')}</span></summary><div class="patient-section-body">${content}</div></details>`;}
function pregnancyField(prefix='profile'){
 return `<div data-pregnancy ${get(prefix+'.sex')==='female'||get(prefix+'.pregnant')?'':'hidden'}>${toggle('Graviditet',prefix+'.pregnant')}</div>`;
}
function patientBackground(){
 const groups=patientMeasurementGroups();
 return `<p class="formintro">Bruk bare fiktive opplysninger. Målefelt er merket med relevante diagnoser eller legemiddelgrupper ved oppgitt faktisk bruk.</p><div class="patient-sections">`+
 patientSection('history','Diagnoser og journalopplysninger',`${patientEntryField('reason')}${patientEntryField('cave')}${diagnosisPanel()}`)+
 patientSection('measurements','Målinger og nyrefunksjon',`
 <div id="shared-topics">${sharedTopics(groups)}</div><div class="formgrid three body-measurements">${field('Høyde (cm)','profile.height','decimal')}${field('Vekt (kg)','profile.weight','decimal')}${bmiField()}</div>
 <div id="bp-measurement-slot" class="sectiongap">${bpMeasurementSlot(groups)}</div>
 <h4 class="sectiongap">Nyrefunksjon</h4>

 <div class="formgrid three sectiongap">${creatinineField()}${egfrField()}${field('Er nyrefunksjonen stabil?','profile.stability','select','',{options:[['','Ikke avklart'],['stable','Stabil'],['unstable','Akutt / skiftende']]})}
 ${toggle('Dialyse','profile.dialysis')}<div><button data-action="route" data-page="renal">Åpne nyrekalkulator</button></div></div>
 <details class="plan-details sectiongap" data-ui-key="other-results" ${state.profile.gfr||state.profile.cyp?'open':''}><summary>GFR og CYP-test</summary><div class="formgrid sectiongap">${field('GFR – verdi, metode og enhet','profile.gfr')}<div>${field('CYP-test','profile.cyp')}${cypInfoLink()}</div></div></details>`)+
 patientSection('findings','Symptomer og laboratoriefunn',`${patientEntryField('symptoms')}
 <div class="formgrid patient-checks sectiongap">${toggle('Fallrisiko','profile.fall')}${toggle('Skrøpelighet','profile.frail')}${toggle('Sonde / svelgevansker','profile.sonde')}${toggle('Leversykdom','profile.liver')}</div>
 <div id="headache-use-context">${painSafetyFields()}</div><div id="findings-measurements">${findingsMeasurements(groups)}</div>`)+
 '</div>';
}
function renderLms(){
 const p=state.profile;
 return `<aside class="spc-notice" role="note">${icon('warning')}<div><strong>Bivirkningssøket er under utprøving.</strong> Ordtreff alene bekrefter ingen bivirkning. Kontroller punkt 4.8 i originalen før du bruker opplysningene.</div></aside>`+
 heading('Pasientoversikt','Fra pasientopplysninger til prioriterte LRP')+
 `<section class="panel"><div class="panelbody formgrid three">${field('Pasientnummer','profile.patientNumber','text','Bruk et fiktivt løpenummer, ikke journal- eller fødselsnummer.',{maxlength:6,inputmode:'numeric'})}${field('Alder (år)','profile.age','decimal')}${field('Kjønn','profile.sex','select','',{options:[['','Ikke valgt'],['female','Kvinne'],['male','Mann']]})}${pregnancyField()}</div></section>`+
 adverseLookupPanel()+
 panelDetails('Pasientgrunnlag',patientBackground(),'Diagnoser, målinger, symptomer og prøvesvar.')+
 `<details class="panel sectiongap" data-ui-key="reconciliation-sources" ${quickRegistration()?'':'open'}><summary class="panelhead"><h2>Kilder og legemiddelsamstemming</h2>${icon('chevronDown')}</summary><div class="panelbody source-list"><button class="small" data-action="add-source">${icon('plus')}Legg til kilde</button>${sourceRows()}${reporterChoice()}${state.lms.sources?`<div class="notice info">Tidligere kildenotat: ${esc(state.lms.sources)}</div>`:''}</div></details>`+
 `<section class="panel sectiongap"><div class="panelhead"><div><h2>Legemiddelliste</h2><p class="smalltext muted">Registrer preparat, dose og doseringsgrunnlag. Utvidet samstemming viser alle kildene.</p></div><div class="actions"><button data-action="substance-preview">${icon('copy')}Virkestoffliste</button><button data-action="paste-medicines">Lim inn liste</button><button class="primary" data-action="add-med" title="Legg til legemiddel · Shift + L · Mac: ⇧L eller ⌥L (Option + L)" aria-keyshortcuts="Shift+L Alt+L">${icon('plus')}Legg til legemiddel</button></div></div><div data-renal-review-note>${renalReviewNotice()}</div><div data-palliative-review>${palliativeReviewNotice()}</div><div data-bp-notice>${bpNotice()}</div><div data-target-notices>${treatmentTargetNotices()}</div><div data-bmi-notices>${bmiNotices()}</div><div id="med-comparison">${medTable()}</div></section>`+
 olderProfile()+criteriaReviewPanel()+chaPanel()+startPanel()+panelDetails('Samstemmingssjekk',`<p class="smalltext muted">Kryss av når temaet er avklart. Manglende avkrysning betyr ikke at legemidlet er fraværende.</p><div class="checklist sectiongap" id="interview-checks">${interviewChecks()}</div><hr class="divider">${checks(LMS_CHECKS,'lms.checks')}<div class="sectiongap">${field('Uavklarte forhold og hvem som følger opp','lms.discrepancies','textarea')}</div><label class="checkline sectiongap"><input type="checkbox" data-bind="lms.confirmed" ${state.lms.confirmed?'checked':''}><strong>Samstemming gjennomgått, relevante avvik avklart med lege og legemiddellisten oppdatert</strong></label>`,'Reseptfrie midler, behovsmedisin, etterlevelse og de øvrige punktene i skjemaet.')+
 `<div class="toolbarbottom end"><button class="primary" data-action="step" data-step="2">Se LRP og tiltak ${icon('arrow')}</button></div>`+footer();
}
function interviewChecks(){return INTERVIEW.map((t,i)=>i===8&&state.profile.sex!=='male'?'':`<label class="checkline"><input type="checkbox" data-list="lms.interview" data-index="${i}" ${state.lms.interview.includes(i)?'checked':''}><span>${esc(t)}</span></label>`).join('');}

function lrpPatientContext(){const r=IMMCalc.evaluate(state.profile);return `<div class="context-strip"><span>Alder <strong>${esc(state.profile.age||'Ikke registrert')}</strong>${state.profile.age?' år':''}</span><span>Vekt <strong>${esc(state.profile.weight||'Ikke registrert')}</strong>${state.profile.weight?' kg':''}</span><span>eGFR <strong>${esc(state.profile.egfr||'Ikke registrert')}</strong>${state.profile.egfr?' ml/min/1,73 m²':''}</span><span>CrCl <strong>${r.values.cg===null?'Ikke beregnet':fmt(r.values.cg)+' ml/min'}</strong></span><button class="small" data-action="step" data-step="1">Pasientoversikt</button><button class="small" data-action="route" data-page="renal">Nyrekalkulator</button></div>`;}
function renderWorkspace(){if(step===1)return renderLms();return heading('LRP og tiltak','Vurder kontrollpunkter og prioriter problemene. Du kan gå tilbake til pasientoversikten når som helst.')+lrpPatientContext()+`<section class="panel sectiongap"><div class="panelhead"><h2>Prioriterte LRP</h2><div class="actions"><button data-action="copy-lrps" ${state.lrps.length?'':'disabled'}>Kopier prioriterte LRP</button><button class="primary" data-action="add-lrp">${icon('plus')}Ny LRP</button></div></div>${lrpTable()}</section>${controlsPanel()}<div data-renal-review-note>${renalReviewNotice()}</div><div data-palliative-review>${palliativeReviewNotice()}</div><div data-bp-notice>${bpNotice()}</div><div data-target-notices>${treatmentTargetNotices()}</div><div data-bmi-notices>${bmiNotices()}</div>${practicalSupport()}${criteriaReviewPanel()}${chaPanel()}${startPanel()}`+footer();}

function lrpTable(){return lrpCards();}
function lrpModal(id='',type=9,source='',drug='',initial={}){
 const l={id:'',type:String(type),title:'',date:'',drug,kind:'Uavklart',priority:'unknown',problem:'',evidence:'',action:'',monitor:'',owner:'',when:'',status:'Til drøfting',result:'',source,implemented:false,measure:'',...initial,...(state.lrps.find(x=>x.id===id)||{}),...(drafts[`lrp:${id}`]?.values||{})};
 const implemented=l.implemented===true||l.implemented==='on';
 modal(id?'Rediger problem og oppfølging':'Registrer legemiddelrelatert problem',`<form id="lrp-form" data-id="${esc(id)}"><div class="modalbody"><div class="formgrid">${modalField('Tittel / kort problemoverskrift','title',l.title)}${modalField('Dato','date',l.date,'date')}${modalField('Vurderingsområde','type',String(l.type),'select',REVIEW.map((r,i)=>[String(i),r.title]))}${modalField('Legemiddel / tema','drug',l.drug)}${lrpMedSelector(l)}${modalField('Problemtype','kind',l.kind,'select',['Uavklart','Potensielt','Reelt'])}${modalField('Prioritet','priority',l.priority,'select',[['unknown','Ikke vurdert'],['high','Høy'],['medium','Middels'],['low','Lav']])}<details class="full plan-details lrp-assessment"><summary>Vurdering og tiltak</summary><div class="formgrid sectiongap">${modalField('Problem – utfyllende beskrivelse','problem',l.problem,'textarea')}${modalField('Begrunnelse / symptomer / prøvesvar','evidence',l.evidence,'textarea')}${modalField('Må avklares','clarify',l.clarify||'','textarea')}${modalField('Forslag til tiltak','action',l.action,'textarea')}${modalField('Resultat / beslutning','result',l.result,'textarea')}${modalField('Mål og monitorering','monitor',l.monitor,'textarea')}</div><div class="sectiongap">${modalField('Fagkilde / referanse','source',l.source,'textarea')}</div></details>${modalField('Status','status',l.status,'select',['Til drøfting','Avtalt','Iverksatt','Avklart / fulgt opp','Ikke gjennomført'])}${modalField('Ansvarlig funksjon','owner',l.owner)}${modalField('Tidspunkt / frist','when',l.when)}</div><label class="checkline sectiongap"><input name="implemented" type="checkbox" ${implemented?'checked':''}><strong>Lege konsultert og tiltak iverksatt</strong></label><div id="lrp-measure" class="sectiongap" ${implemented?'':'hidden'}>${modalField('Tiltak som er iverksatt','measure',l.measure,'textarea')}</div>${deprescribingFields(l)}</div><div class="modalfoot"><button type="button" data-action="discard-draft" data-id="lrp:${esc(id)}">Forkast kladd</button><button type="button" data-action="close-modal">Lukk</button><button type="submit" class="primary">Lagre problem</button></div></form>`);$('#lrp-form [name=title]').required=true;$('#lrp-form [name=title]').focus();
}
function submitWorkflowForm(e){
 if(!['med-form','lrp-form'].includes(e.target.id))return;e.preventDefault();
 const form=e.target;let data=Object.fromEntries(new FormData(form));Object.keys(data).forEach(k=>data[k]=data[k].trim());
 const key=form.id==='med-form'?'meds':'lrps',existing=form.dataset.id,id=existing||uid();
 if(key==='meds'){
  data.quickEntry=form.dataset.registrationMode==='quick';
  if(!data.name){toast('Skriv et legemiddelnavn.');return;}
  if(needsDoseUnitCheck(data)&&!confirm('Er «enheter» riktig for dette preparatet? Kontroller mot ordinasjonen. Velg Avbryt for å endre til for eksempel ml, mg eller IE.')){
   form.elements.doseUnit.focus();return;
  }
  const prior=state.meds.find(m=>m.id===id)||{};if(data.diagnosisCode!==prior.diagnosisCode||data.diagnosisSystem!==prior.diagnosisSystem){invalidateChaForDiagnosis({system:prior.diagnosisSystem,code:prior.diagnosisCode});invalidateChaForDiagnosis({system:data.diagnosisSystem,code:data.diagnosisCode});}data=saveMedication(data,prior);
  state.lms.confirmed=false;
 }else{
  if(data.title.length<2){toast('Skriv en kort problemoverskrift (minst to tegn).');return;}data.implemented=data.implemented==='on';
  data.controlKeys=controlKeyList(data.controlKeysJson);delete data.controlKeysJson;data.medIds=lrpIdList(data.medIdsJson);data.sourceIds=lrpIdList(data.sourceIdsJson);delete data.medIdsJson;delete data.sourceIdsJson;
  if(data.implemented&&!data.measure){toast('Beskriv tiltaket som er iverksatt.');return;}
 }
 const index=state[key].findIndex(x=>x.id===id),item={...(state[key][index]||{}),...data,id};if(index>=0)state[key][index]=item;else state[key].push(item);
 if(key==='lrps')sortLrpsByPriority(state.lrps);
 delete drafts[`${key==='meds'?'med':'lrp'}:${existing}`];markChanged();if(saveError){form.dataset.id=id;const kind=key==='meds'?'med':'lrp';drafts[kind+':'+id]={kind,id,values:Object.fromEntries(new FormData(form))};showModalSaveError();return;}const view=takeEditReturn();$('#modal').close();render({view,changed:{type:key==='meds'?'med':'lrp',id}});toast(key==='meds'?'Legemiddelet er lagret.':'LRP er lagret.',true);
}
async function workflowAction(a,t){
 if(controlAction(a,t)||lrpCardAction(a,t)||patientContextAction(a,t)||olderAction(a,t))return true;
 if(a==='registration-mode'){registrationModeAction(t);return true;}
 if(a==='dose-day'){applyWeekday($('#med-form').elements[t.dataset.target],t.dataset.day);return true;}
 if(a==='help'){showHelp();return true;}
 if(a==='home'){if(resourceOnly){location.href=location.href.split('?')[0];return true;}step=1;route('workspace');return true;}
 if(a==='bmi-help'){showHelp('bmi');return true;}
 if(treatmentTargetAction(a,t))return true;
 if(a==='bp-help'){showHelp('bp');return true;}if(a==='risk-coverage'){riskCoverage();return true;}
 if(a==='renal-reference'){renalReference();return true;}

 if(a==='select-source-diagnosis'){selectSourceDiagnosis(Number(t.dataset.index),t.dataset.input);return true;}if(a==='source-palliative-select'){selectSourcePalliative();return true;}if(a==='select-source-drug'){selectSourceDrug(t.dataset.id);return true;}

 if(a==='paste-medicines'){showBatchMedicines();return true;}
 if(a==='substance-preview'){substancePreview();return true;}
 if(a==='copy-substances'){await copySubstanceSelection(t.dataset.lang||'no');return true;}
 if(a==='lrp-up'||a==='lrp-down'){const i=t.dataset.id?state.lrps.findIndex(l=>l.id===t.dataset.id):Number(t.dataset.index);if(state.lrps[i])moveLrp(state.lrps[i].id,i+(a==='lrp-up'?-1:1));return true;}
 if(a==='step'){step=Number(t.dataset.step)===1?1:2;route('workspace');return true;}
 if(a==='add-source'){for(const m of state.meds)m.reconciliation='Ikke avklart';state.lms.sourceList.push({id:uid(),type:'Annet',name:'Ny kilde',date:'',note:''});state.lms.confirmed=false;markChanged();render();return true;}
 if(a==='remove-source'){
  const s=state.lms.sourceList.find(x=>x.id===t.dataset.id);if(!s)return true;
  modal('Fjern kilde?',`<div class="modalbody">${esc(s.name)} og opplysningene fra denne kilden fjernes fra sammenligningen.</div>`,`<div class="modalfoot"><button data-action="close-modal">Avbryt</button><button class="danger" data-action="confirm-remove-source" data-id="${esc(s.id)}">Fjern kilde</button></div>`);return true;
 }
 if(a==='confirm-remove-source'){const id=t.dataset.id;if(state.lms.reporterId===id)state.lms.reporterId='';for(const d of Object.values(drafts))if(d.values?.reporterId===id){d.values.retiredReporter='Opplysningene kom fra en fjernet kilde. Kontroller kilden før lagring.';}state.lms.sourceList=state.lms.sourceList.filter(s=>s.id!==id);for(const m of state.meds){delete m.observations?.[id];delete m.actualUses?.[id];m.reconciliation='Ikke avklart';}for(const d of Object.values(drafts))for(const pre of ['obs_','dose_','comment_'])delete d.values?.[pre+id];state.lms.confirmed=false;markChanged();$('#modal').close();render();toast('Kilden er fjernet.',true);return true;}
 if(a==='remove-med'){modal('Fjern legemiddel?',`<div class="modalbody">Legemiddelet og kildeopplysningene fjernes fra listen. Registrerte problemer beholdes.</div>`,`<div class="modalfoot"><button data-action="close-modal">Avbryt</button><button class="danger" data-action="confirm-remove-med" data-id="${esc(t.dataset.id)}">Fjern legemiddel</button></div>`);return true;}
 if(a==='confirm-remove-med'){state.meds=state.meds.filter(x=>x.id!==t.dataset.id);delete drafts['med:'+t.dataset.id];state.lms.confirmed=false;markChanged();$('#modal').close();render();toast('Legemiddelet er fjernet.',true);return true;}
 if(a==='med-lrp'){const m=state.meds.find(x=>x.id===t.dataset.id);if(!m)return true;const d=drafts['lrp:']||{kind:'lrp',id:'',values:{}};d.values.medIdsJson=JSON.stringify([...new Set([...lrpIdList(d.values.medIdsJson),m.id])]);d.values.drug=d.values.drug||m.name;drafts['lrp:']=d;lrpModal('',9,'',m?.name||'');return true;}
 if(a==='medicine-more'){showMedicineSuggestions(Number(t.dataset.limit)||36);return true;}
 if(a==='select-drug'){selectDrug(t.dataset.id);return true;}
 if(a==='select-indication'){selectIndication(Number(t.dataset.index));return true;}
 if(a==='code-branch'){codeBrowser.parent=t.dataset.code;codeBrowser.q='';render();return true;}
 if(a==='reset-drug-context'){sourceContext={};render();return true;}
 return false;
}

// Only active in the review workspace, outside text editing and modal dialogs.
function medicationShortcut(e){
 const shortcutModifier=(e.shiftKey&&!e.altKey)||(e.altKey&&!e.shiftKey);
 if(e.defaultPrevented||e.repeat||e.isComposing||!shortcutModifier||e.ctrlKey||e.metaKey||e.getModifierState?.('AltGraph'))return false;
 if(e.code!=='KeyL'&&String(e.key||'').toLowerCase()!=='l')return false;
 if(resourceOnly||!['workspace','discharge'].includes(page)||$('#modal')?.open)return false;
 if(e.target?.closest?.('input,textarea,select,[contenteditable="true"],[contenteditable=""],[role="textbox"]'))return false;
 e.preventDefault();medModal();return true;
}
document.addEventListener('keydown',medicationShortcut);
