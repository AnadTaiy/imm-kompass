/* Read-only educational UI: never reads medicine lists, sets goals, or creates findings. */
/* Common format for general reading and the matching case cards. */
function overviewCard(id,group,examples,purpose,question,...sources){
 return {id,group,examples,purpose,question,sources};
}
function caseCard(add,topic,key){
 const r=treatmentOverview(topic).rows.find(row=>row.id===key);
 add(r.group,[r.examples,r.purpose,r.question].join(' '),r.sources);
}
function overviewSources(...ids){
 return ids.map(id=>{const {title,url}=TREATMENT_OVERVIEW_SOURCES[id];return [title,url];});
}
function measurementTopicMatches(d,g){
 if(!diagnosisMatches(d,g.icd,g.icpc))return false;
 if(d.system!=='ICPC-2')return true;
 // Some ICPC codes also describe unrelated conditions. Require an exact term from the catalogue.
 if(!g.terms?.[d.code])return g.icpc.includes(d.code);
 return g.terms[d.code].test(d.text)&&DATA.catalog.diagnoses.some(r=>r[0]===d.system&&r[1]===d.code&&r[2]===d.text);
}
function treatmentOverview(id){return TREATMENT_OVERVIEWS.find(x=>x.id===id);}
const LIPID_DIAGNOSIS={icd:['E78','I25.1','I25.2','I70.2','I69.3'],icpc:['T93','K76']};
const HT_DIAGNOSIS={icd:['I10','I11','I12','I13','I15'],icpc:['K86','K87']};
function hypertensionDiagnosis(d){
 return lrpSignalDiagnosisCodes.has(d.system+':'+d.code)&&diagnosisMatches(d,HT_DIAGNOSIS.icd,HT_DIAGNOSIS.icpc);
}
function treatmentOverviewForDiagnosis(d){
 if(lrpSignalDiagnosisCodes.has(d.system+':'+d.code)){
  const topic=ADDITIONAL_TOPICS.find(g=>!g.special&&measurementTopicMatches(d,g));
  if(topic)return topic.id;
 }
 if(lrpSignalDiagnosisCodes.has(d.system+':'+d.code)&&diagnosisMatches(d,LIPID_DIAGNOSIS.icd,LIPID_DIAGNOSIS.icpc))return 'lipids';
 if(hypertensionDiagnosis(d)&&!diagnosisMatches(d,['I15']))return 'hypertension';
 const code=String(d.code||'').toUpperCase().replace(/\./g,'');
 if(d.system==='ICD-10'&&/^I50(?:\d+)?$/.test(code)||d.system==='ICPC-2'&&code==='K77')return 'heart-failure';
 if(d.system==='ICD-10'&&/^E11(?:\d+)?$/.test(code)||d.system==='ICPC-2'&&code==='T90')return 'type-2-diabetes';
 return '';
}
function diagnosisOverviewButtons(d){
 const base=baseDiagnosisOverviewButtons(d);
 if(!lrpSignalDiagnosisCodes.has(d.system+':'+d.code))return base;
 const extra=REVIEW_GROUPS.filter(g=>g.special&&measurementTopicMatches(d,g));
 return base+extra.map(g=>caseTopicButton(g.id,base||extra.length>1?g.title:'Behandlingsoversikt')).join('');
}
function baseDiagnosisOverviewButtons(d){
 if(!lrpSignalDiagnosisCodes.has(d.system+':'+d.code))return '';
 if(diagnosisMatches(d,['I15']))return caseTopicButton('hypertension');
 if(diagnosisMatches(d,['E12','E13','E14']))return caseTopicButton('diabetes');
 const id=treatmentOverviewForDiagnosis(d);
 if(id==='arthritis'&&diagnosisMatches(d,['L40.5']))return caseTopicButton(id,'Ledd')+caseTopicButton('psoriasis','Psoriasis');
 if(id==='pain'&&measurementTopicMatches(d,REVIEW_GROUPS.find(g=>g.id==='neuralgia')))return caseTopicButton(id,'Smerter')+caseTopicButton('neuralgia','Nevropatisk smerte');
 if(['coronary','pad','stroke'].includes(id)&&diagnosisMatches(d,LIPID_DIAGNOSIS.icd,LIPID_DIAGNOSIS.icpc))return caseTopicButton(id,treatmentOverview(id).title)+caseTopicButton('lipids','Lipider');
 if(id==='hypertension'&&diagnosisMatches(d,['I11.0','I13.0','I13.2']))return caseTopicButton(id,'Hypertensjon')+caseTopicButton('heart-failure','Hjertesvikt');
 return id?caseTopicButton(id):'';
}
function treatmentOverviewButton(id,label='Behandlingsoversikt'){
 const overview=treatmentOverview(id);return overview?`<button type="button" class="small" data-action="treatment-overview" data-overview="${esc(id)}" aria-label="${esc(label+' – '+overview.title)}">${esc(label)}</button>`:'';
}
function reviewLauncherSections(){
 const areas=[...new Set(REVIEW_GROUPS.map(g=>g.area))];
 return areas.map(area=>'<details class="plan-details sectiongap"><summary>'+esc(area)+'</summary><div class="actions sectiongap">'+REVIEW_GROUPS.filter(g=>g.area===area).map(g=>treatmentOverviewButton(g.id,g.title)).join('')+'</div></details>').join('');
}
function treatmentOverviewLauncher(){return `<details class="panel sectiongap overview-directory"><summary class="panelhead"><h2>Behandlingsoversikter</h2>${icon('chevronDown')}</summary><div class="panelbody"><p>Korte faglige oppslag med behandlingsgrupper og spørsmål til videre vurdering.</p><div class="actions sectiongap">${TREATMENT_OVERVIEWS.filter(o=>!o.area).map(o=>treatmentOverviewButton(o.id,o.title)).join('')}</div>${reviewLauncherSections()}<p class="hint sectiongap">Oppslagene endrer ikke gjennomgangen.</p></div></details>`;}
function treatmentSourceIds(ids){
 const sources=TREATMENT_OVERVIEW_SOURCES,seen=new Set();
 return ids.filter(id=>{
  const url=sources[id]?.url;
  if(!url||seen.has(url))return false;
  seen.add(url);
  return true;
 }).sort((a,b)=>sourcePriority(sources[a])-sourcePriority(sources[b]));
}
function treatmentOverviewSourceLinks(ids){return treatmentSourceIds(ids).map(id=>TREATMENT_OVERVIEW_SOURCES[id]).map(s=>external(s.url,s.title)).join(' · ');}
function treatmentOverviewHtml(id){
 const o=treatmentOverview(id);if(!o)return '';
 const combined=o.combined||TREATMENT_SHARED_HF_DIABETES,sourceIds=treatmentSourceIds([...o.sources,...o.rows.flatMap(r=>r.sources),...combined.sources]);
 return `<div class="modalbody treatment-overview" data-overview-id="${esc(o.id)}"><p class="hint">Generelt oppslag · ingen automatisk pasientvurdering</p><div class="treatment-scope flow-scope"><h3>Hvem gjelder oversikten for?</h3><p>${esc(o.scope)}</p><p class="smalltext">${esc(o.boundary)}</p></div><p>${esc(o.introduction)}</p>${id==='copd'?copdLadder():id==='asthma'?asthmaLadder():''}<div class="flow-root">${icon('down')}<h3>${['copd','asthma'].includes(id)?'Utdyping og fagkilder':'Behandling å undersøke'}</h3></div><p class="flow-note">Åpne en gren for detaljer og kilder. Grenene viser vurderinger, ikke en fast rekkefølge.</p><div class="treatment-cards care-branches">${o.rows.map(r=>`<details class="treatment-card" ${o.area?'open':''}><summary><span class="branch-arrow">${icon('arrow')}</span><strong>${esc(r.group)}</strong>${icon('chevronDown')}</summary>${o.area?'<p>'+esc(r.examples)+'</p>':`<dl><div><dt>Eksempler</dt><dd>${esc(r.examples)}</dd></div><div><dt>Formål / plass</dt><dd>${esc(r.purpose)}</dd></div><div><dt>Spørsmål til videre vurdering</dt><dd>${esc(r.question)}</dd></div></dl>`}<details class="treatment-row-source"><summary>Fagkilder</summary><p>${treatmentOverviewSourceLinks(r.sources)}</p></details></details>`).join('')}</div><section class="treatment-comorbidity"><h3>${esc(combined.title)}</h3>${combined.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}<p class="smalltext">${treatmentOverviewSourceLinks(combined.sources)}</p><div class="actions sectiongap">${[o.related].flat().map(id=>treatmentOverviewButton(id,'Åpne '+treatmentOverview(id).title)).join('')}</div></section>${o.combined?'':'<div class="sectiongap">'+treatmentOverviewButton('hypertension','Ved samtidig hypertensjon')+'</div>'}<section class="sectiongap"><h3>Andre hensyn</h3><ul class="bulletlist">${o.considerations.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><p class="smalltext">${treatmentOverviewSourceLinks(o.sources)}</p></section><details class="treatment-source-details sectiongap"><summary>Kilder, versjon og avgrensning</summary><p>Oversiktsversjon ${esc(o.version)}. Kildeinnhold kontrollert ${esc(o.checkedAt)}. Dette er ikke en uavhengig klinisk validering eller en fullstendig behandlingsveileder. Datoen nedenfor er oppslagsdato, ikke kildens faglige revisjonsdato.</p>${sourceIds.map(id=>{const s=TREATMENT_OVERVIEW_SOURCES[id];return `<p>${external(s.url,s.title)}<br><span class="smalltext muted">${esc(s.version)} · Oppslått ${esc(s.checkedAt)}</span></p>`;}).join('')}<p>Bruk kildene for fullstendige vilkår, dosering, oppfølging og nyere anbefalinger. Oversikten fastsetter ikke individuelle mål og oppretter ikke kontrollpunkter eller LRP.</p></details></div>`;
}
// Retain position and disclosure state, never a second copy of patient data.
let overviewTrail=[];
const overviewActions='[data-action="treatment-overview"],[data-action="case-control"]';
function overviewReturn(){
 const last=overviewTrail.pop();
 if(!last){$('#modal').close();return;}
 const d=$('#modal');
 if(last.caseId)showTreatmentCase(last.caseId);
 else showTreatmentOverview(last.id);
 const body=d.querySelector('.treatment-overview');
 body.querySelectorAll('details').forEach((el,i)=>el.open=last.open[i]);
 const target=body.parentNode.querySelectorAll(overviewActions)[last.index];
 requestAnimationFrame(()=>{
  if(!body.isConnected)return;
  (target||d.querySelector('button')).focus({preventScroll:true});
  d.scrollTop=last.top;
 });
}
function showTreatmentOverview(id){
 const o=treatmentOverview(id);if(!o)return;
 modal('Behandlingsoversikt: '+o.title,treatmentOverviewHtml(id),'<div class="modalfoot"><button type="button" data-action="close-modal">Lukk</button></div>');
 overviewBackButton();
}
function overviewBackButton(){
 const head=$('#modal .modalhead');
 if(!head)return;
 head.insertAdjacentHTML('afterbegin','<button type="button" class="small overview-return" data-action="overview-return">'+icon('back')+'Tilbake</button>');
 head.firstElementChild.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-action="overview-return"]')){overviewReturn();return;}
 const jump=e.target.closest('[data-action="case-jump"]');
 if(jump){
  const d=$('#modal'),section=d.querySelector('.'+jump.dataset.section);
  if(!section)return;
  const target=section.querySelector('h3')||section;
  target.tabIndex=-1;
  target.focus({preventScroll:true});
  d.scrollTop+=target.getBoundingClientRect().top-d.querySelector('.modalhead').getBoundingClientRect().bottom-12;
  return;
 }
 const b=e.target.closest(overviewActions);

 if(!b)return;
 const d=b.closest('#modal'),body=d?.querySelector('.treatment-overview');
 if(!body||b.dataset.caseOverview)overviewTrail=[];
 else overviewTrail.push({caseId:body.dataset.caseId,id:body.dataset.overviewId,top:d.scrollTop,
  open:[...body.querySelectorAll('details')].map(el=>el.open),
  index:[...d.querySelectorAll(overviewActions)].indexOf(b)});
 if(b.dataset.action==='case-control'){
  controlDialog(b.dataset.key);
  const note=$('#control-note'),decision=$('#control-decision');
  if(!note||!decision){overviewTrail.pop();return;}
  const initialNote=note.value,initialDecision=decision.value;
  overviewBackButton();
  $('#modal .overview-return').addEventListener('click',ev=>{
   if((note.value!==initialNote||decision.value!==initialDecision)&&!confirm('Gå tilbake uten å lagre vurderingen?'))ev.stopPropagation();
  });
  return;
 }
 if(b.dataset.caseOverview)showTreatmentCase(b.dataset.overview);
 else showTreatmentOverview(b.dataset.overview);
});
