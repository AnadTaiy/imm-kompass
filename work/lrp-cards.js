/* Sort the persisted array at write boundaries so field indices, notes and links agree. */
const LRP_PRIORITY_ORDER=['high','medium','low','unknown'];
function sortLrpsByPriority(lrps){
 // Stable sort preserves manual order within each priority.
 const rank=l=>LRP_PRIORITY_ORDER.includes(l.priority)?LRP_PRIORITY_ORDER.indexOf(l.priority):LRP_PRIORITY_ORDER.length-1;
 lrps.sort((a,b)=>rank(a)-rank(b));
}
const LRP_PRIORITIES={unknown:'Ikke vurdert',high:'Høy',medium:'Middels',low:'Lav'};
function lrpIdList(raw){try{const a=typeof raw==='string'?JSON.parse(raw):raw;return Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&/^[\w-]{1,100}$/.test(x)))].slice(0,500):[];}catch{return [];}}
function lrpMedNames(l){return (l.medIds||[]).map(id=>state.meds.find(m=>m.id===id)?.name||'Fjernet legemiddel – historisk kobling');}
function lrpSourceLinks(l){return (l.sourceIds||[]).map(id=>DATA.resources.find(r=>r.id===id)).filter(Boolean).map(r=>external(r.directUrl||r.url,r.title,'quicklink')).join('');}
function lrpNeedsReview(l){return (l.medIds||[]).some(id=>!state.meds.some(m=>m.id===id))||typeof linkedControlsNeedReview==='function'&&linkedControlsNeedReview(l);}
function lrpMedSelector(l){const ids=lrpIdList(l.medIdsJson??l.medIds);return `<input type="hidden" name="controlKeysJson" value="${esc(JSON.stringify(controlKeyList(l.controlKeysJson??l.controlKeys)))}"><fieldset class="full"><legend>Koble til legemidler</legend><p class="hint">Stabile koblinger. Legemiddel / tema kan fortsatt skrives som fritekst.</p><div class="checklist">${state.meds.map(m=>`<label class="checkline"><input type="checkbox" data-lrp-med value="${esc(m.id)}" ${ids.includes(m.id)?'checked':''}>${esc(m.name)}</label>`).join('')}</div>${ids.some(id=>!state.meds.some(m=>m.id===id))?'<p class="notice">En tidligere legemiddelkobling mangler. Historisk kobling beholdes.</p>':''}<input type="hidden" name="medIdsJson" value="${esc(JSON.stringify(ids))}"><input type="hidden" name="sourceIdsJson" value="${esc(JSON.stringify(lrpIdList(l.sourceIdsJson??l.sourceIds)))}"></fieldset>`;}
function lrpCards(){if(!state.lrps.length)return '<div class="empty"><p>Opprett et kort med en kort problemoverskrift. Begrunnelse og tiltak kan fylles inn senere.</p></div>';return `<div id="lrp-move-status" class="screenreader" role="status" aria-live="polite"></div><div class="lrp-card-list">${orderedLrps().map((l,i)=>`<article class="lrp-work-card" data-priority="${esc(l.priority||'unknown')}" data-lrp-row="${esc(l.id)}"><div class="lrp-order-controls"><button class="small lrp-drag-handle" draggable="true" data-lrp-handle="${esc(l.id)}" aria-label="Flytt LRP ${i+1}. Bruk opp- eller nedpil, eller dra håndtaket." title="Dra for å flytte. Tastatur: pil opp/ned.">⠿<span class="screenreader">Flytt</span></button><button class="small" data-action="lrp-up" data-id="${esc(l.id)}" data-index="${i}" aria-label="Flytt LRP ${i+1} opp" ${i===0?'disabled':''}>↑</button><button class="small" data-action="lrp-down" data-id="${esc(l.id)}" data-index="${i}" aria-label="Flytt LRP ${i+1} ned" ${i===state.lrps.length-1?'disabled':''}>↓</button></div><details data-ui-key="lrp-card:${esc(l.id)}"><summary><span class="lrp-number">LRP ${i+1}</span><span><strong data-lrp-title>${esc(l.title||l.drug||'Uten tittel')}</strong><small>${esc([...new Set([...lrpMedNames(l),l.drug].filter(Boolean))].join(' · '))}</small><small>${esc(REVIEW[+l.type]?.title||'Uavklart område')} · ${esc(l.kind||'Uavklart')} · <span class="lrp-priority">Prioritet: ${esc(LRP_PRIORITIES[l.priority]||'Ikke vurdert')}</span> · ${esc(l.status||'Til drøfting')}</small><span data-lrp-review="${esc(l.id)}">${lrpNeedsReview(l)?'<span class="badge warn">Må revurderes – grunnlaget er endret</span>':''}</span></span>${icon('chevronDown')}</summary><div class="panelbody stack"><details class="plan-details lrp-assessment" data-ui-key="lrp-assessment:${esc(l.id)}"><summary>Vurdering og tiltak</summary><div class="stack sectiongap">${[['Problem','problem'],['Begrunnelse','evidence'],['Må avklares','clarify'],['Forslag til tiltak','action'],['Monitorering og behandlingsmål','monitor']].map(([label,key])=>field(label,`lrps.${i}.${key}`,'textarea')).join('')}<div><h3>Fagkilder</h3>${lrpSourceLinks(l)}<div class="actions sectiongap">${(l.medIds||[]).map(id=>state.meds.find(m=>m.id===id)).filter(Boolean).map(m=>external(drugSourceUrl(m),'Søk fagkilder: '+m.name,'quicklink')).join('')}<button class="small" data-action="route" data-page="library">Søk i alle fagkilder</button></div>${field('Egne kildehenvisninger',`lrps.${i}.source`,'textarea')}</div></div></details><details class="plan-details"><summary>Beslutning og oppfølging</summary><div class="formgrid sectiongap">${field('Status',`lrps.${i}.status`,'select','',{options:['Til drøfting','Avtalt','Iverksatt','Avklart / fulgt opp','Ikke gjennomført'].map(s=>[s,s])})}${field('Resultat / beslutning',`lrps.${i}.result`,'textarea')}${field('Ansvarlig funksjon',`lrps.${i}.owner`)}${field('Tidspunkt / frist',`lrps.${i}.when`)}${toggle('Lege konsultert og tiltak iverksatt',`lrps.${i}.implemented`)}<div class="journal-measure" ${l.implemented?'':'hidden'}>${field('Iverksatt tiltak',`lrps.${i}.measure`,'textarea')}</div></div>${changePlanText(l)?`<p class="preserve sectiongap">${esc(changePlanText(l))}</p>`:''}</details>${typeof linkedControlsHtml==='function'?linkedControlsHtml(l):''}<div class="actions"><button class="small" data-action="edit-lrp" data-id="${esc(l.id)}">Rediger detaljer og koblinger</button><button class="small" data-action="copy-lrp" data-id="${esc(l.id)}">Kopier LRP</button><button class="small quiet" data-action="remove-lrp" data-id="${esc(l.id)}">Fjern LRP</button></div></div></details></article>`).join('')}</div>`;}
function prioritizedLrpText(id=''){return orderedLrps().map((l,i)=>({l,i})).filter(({l})=>!id||l.id===id).map(({l,i})=>[
 `LRP ${i+1}. ${l.title||l.drug||'Uten tittel'}`,`${l.kind||'Uavklart'} · Prioritet: ${LRP_PRIORITIES[l.priority]||'Ikke vurdert'} · ${l.status||'Til drøfting'}`,lrpNeedsReview(l)?'MÅ REVURDERES – grunnlaget er endret.':'',
 ['Legemidler / tema',[...lrpMedNames(l),l.drug].filter(Boolean).join(' · ')],['Problem',l.problem],['Begrunnelse',l.evidence],['Må avklares',l.clarify||(!l.evidence?'Begrunnelse / vurderingsgrunnlag er ikke registrert.':'')],['Forslag til tiltak',l.action],['Monitorering og behandlingsmål',l.monitor],['Beslutning',l.result],['Ansvar og frist',[l.owner,l.when].filter(Boolean).join(' · ')],l.implemented?['Iverksatt tiltak',l.measure]:null,changePlanText(l),['Tilknyttede kontrollpunkter',(l.controlKeys||[]).map(key=>{const r=controlReview(key);return r?r.snapshot.title+' — '+CONTROL_STATUS[controlStatus(clinicalControls().find(c=>c.key===key)||{...r.snapshot,historical:true})]+'\n'+r.snapshot.evidence+'\n'+r.snapshot.links.map(s=>s.label+' — '+s.url).join('\n'):'Historisk kontrollpunkt – grunnlag må avklares';}).join('\n\n')],['Fagkilder',[(l.sourceIds||[]).map(id=>DATA.resources.find(r=>r.id===id)).filter(Boolean).map(r=>r.title+' — '+(r.directUrl||r.url)).join('\n'),l.source].filter(Boolean).join('\n')]
 ].filter(Boolean).map(x=>Array.isArray(x)?x[0]+': '+(x[1]||'Ikke registrert'):x).join('\n')).join('\n\n');}
function moveLrp(id,to,confirmedPriority=''){
 const from=state.lrps.findIndex(l=>l.id===id),target=state.lrps[to];
 if(from<0||!target||to===from)return false;
 const card=state.lrps[from],priority=target.priority;
 const changesPriority=card.priority!==priority;
 if(changesPriority){
  if(confirmedPriority!==priority){
   const next=LRP_PRIORITIES[priority];
   modal(`Flytte LRP ${from+1} til plass ${to+1}?`,
    `<div class="modalbody"><p><strong>${esc(card.title||card.drug||'Uten tittel')}</strong></p><p class="sectiongap">Flyttingen endrer prioriteten fra «${esc(LRP_PRIORITIES[card.priority])}» til «${esc(next)}». De andre kortene beholder sin prioritet.</p></div>`,
    `<div class="modalfoot"><button data-action="close-modal">Avbryt</button><button class="primary" data-action="confirm-lrp-move" data-id="${esc(id)}" data-target="${esc(target.id)}" data-priority="${esc(priority)}">Endre til «${esc(next)}» og flytt</button></div>`);
   return false;
  }
  card.priority=priority;
  const draft=drafts['lrp:'+id]?.values;
  if(draft)draft.priority=priority;
 }
 state.lrps.splice(from,1);
 state.lrps.splice(to,0,card);
 markChanged();
 render();
 requestAnimationFrame(()=>{
  const handle=document.querySelector(`[data-lrp-handle="${CSS.escape(id)}"]`);
  handle?.focus({preventScroll:true});
  handle?.scrollIntoView({block:'nearest'});
  const live=$('#lrp-move-status');
  if(live)live.textContent=`LRP flyttet til plass ${to+1}. Prioritet ${LRP_PRIORITIES[priority]}.`;
 });
 return true;
}
function sourceToLrpDialog(sourceId){const r=DATA.resources.find(r=>r.id===sourceId);if(!r)return;modal('Bruk fagkilde i LRP',`<div class="modalbody"><p>${esc(r.title)}</p><p class="hint">En kildekobling bekrefter ikke et tiltak. Velg LRP, eller legg kilden i et nytt/åpent utkast.</p><label class="field sectiongap">Eksisterende LRP<select id="source-lrp-target"><option value="">Nytt / åpent LRP-utkast</option>${state.lrps.map((l,i)=>`<option value="${esc(l.id)}">LRP ${i+1}: ${esc(l.title||l.drug)}</option>`).join('')}</select></label></div>`,`<div class="modalfoot"><button data-action="close-modal">Avbryt</button><button class="primary" data-action="attach-source-lrp" data-id="${esc(sourceId)}">Knytt fagkilde</button></div>`);}
function attachSourceToLrp(sourceId,targetId){if(!DATA.resources.some(r=>r.id===sourceId))return false;const l=state.lrps.find(l=>l.id===targetId);if(l){l.sourceIds=[...new Set([...(l.sourceIds||[]),sourceId])];markChanged();return true;}const d=drafts['lrp:']||{kind:'lrp',id:'',values:{}};d.values.sourceIdsJson=JSON.stringify([...new Set([...lrpIdList(d.values.sourceIdsJson),sourceId])]);drafts['lrp:']=d;markChanged();return false;}
function lrpCardAction(a,t){
 if(a==='confirm-lrp-move'){
  const {id,target,priority}=t.dataset;
  $('#modal').close();
  moveLrp(id,state.lrps.findIndex(l=>l.id===target),priority);
  return true;
 }
 if(a==='copy-lrp'){copyText(prioritizedLrpText(t.dataset.id),'LRP-tekst er kopiert.');return true;}if(a==='copy-lrps'){copyText(prioritizedLrpText(),'Prioriterte LRP er kopiert.');return true;}if(a==='source-lrp'){sourceToLrpDialog(t.dataset.id);return true;}if(a==='attach-source-lrp'){const existing=attachSourceToLrp(t.dataset.id,$('#source-lrp-target').value);if(saveError){showModalSaveError();return true;}$('#modal').close();if(existing){render();toast('Fagkilden er knyttet til LRP.');}else lrpModal('',9);return true;}return false;}
let lrpDragging='',lrpTouch=null;
document.addEventListener('dragstart',e=>{const h=e.target.closest('[data-lrp-handle]');if(!h)return;lrpDragging=h.dataset.lrpHandle;e.dataTransfer.setData('text/plain',lrpDragging);e.dataTransfer.effectAllowed='move';});
document.addEventListener('dragover',e=>{const row=e.target.closest('[data-lrp-row]');if(lrpDragging&&row){e.preventDefault();document.querySelectorAll('.lrp-drop-target').forEach(el=>el.classList.remove('lrp-drop-target'));row.classList.add('lrp-drop-target');}});
document.addEventListener('drop',e=>{const row=e.target.closest('[data-lrp-row]');if(lrpDragging&&row){e.preventDefault();const id=lrpDragging;lrpDragging='';moveLrp(id,state.lrps.findIndex(l=>l.id===row.dataset.lrpRow));}});
document.addEventListener('dragend',()=>{lrpDragging='';document.querySelectorAll('.lrp-drop-target').forEach(el=>el.classList.remove('lrp-drop-target'));});
document.addEventListener('keydown',e=>{const h=e.target.closest('[data-lrp-handle]');if(h&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();const i=state.lrps.findIndex(l=>l.id===h.dataset.lrpHandle);moveLrp(h.dataset.lrpHandle,i+(e.key==='ArrowUp'?-1:1));}});
document.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-lrp-handle]');if(h&&e.pointerType!=='mouse'){lrpTouch={id:h.dataset.lrpHandle,pointerId:e.pointerId};h.setPointerCapture(e.pointerId);}});
document.addEventListener('pointerup',e=>{if(!lrpTouch||lrpTouch.pointerId!==e.pointerId)return;const row=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-lrp-row]'),id=lrpTouch.id;lrpTouch=null;document.querySelectorAll('.lrp-drop-target').forEach(el=>el.classList.remove('lrp-drop-target'));if(row)moveLrp(id,state.lrps.findIndex(l=>l.id===row.dataset.lrpRow));});
document.addEventListener('pointermove',e=>{if(!lrpTouch||lrpTouch.pointerId!==e.pointerId)return;const row=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-lrp-row]');document.querySelectorAll('.lrp-drop-target').forEach(el=>el.classList.remove('lrp-drop-target'));row?.classList.add('lrp-drop-target');});
document.addEventListener('pointercancel',()=>{lrpTouch=null;document.querySelectorAll('.lrp-drop-target').forEach(el=>el.classList.remove('lrp-drop-target'));});
document.addEventListener('change',e=>{if(!e.target.matches('[data-lrp-med]'))return;const form=e.target.closest('form'),old=lrpIdList(form.elements.medIdsJson.value).filter(id=>!state.meds.some(m=>m.id===id));form.elements.medIdsJson.value=JSON.stringify([...old,...[...form.querySelectorAll('[data-lrp-med]:checked')].map(x=>x.value)]);captureDraft(form.elements.medIdsJson);});
