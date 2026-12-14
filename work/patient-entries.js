/* Local suggestions only. Keep one entry per line in the existing profile strings. */
const PATIENT_ENTRY_TYPES={
 reason:['Innleggelsesårsak','Søk etter årsak eller skriv selv'],
 cave:['CAVE','Søk etter legemiddel, virkestoff eller skriv selv'],
 symptoms:['Symptomer og aktuelle funn','Søk etter symptom eller skriv selv']
};
const PATIENT_SYMPTOMS=[
 'Utmattelse|exhaustion fatigue','Smaksforstyrrelser|dysgeusi','Langsom puls|bradykardi','Rask puls|takykardi','Dehydrering|væskemangel',
 'Tungpust|dyspné kortpustet pustevansker','Tungpust ved aktivitet|anstrengelsesdyspné','Tungpust i liggende stilling|ortopné','Brystsmerter|brysttrykk','Hjertebank|palpitasjoner','Uregelmessig puls','Hevelse i beina|hevelse i bena ødem benødem leggødem hovne bein','Ødem','Vektøkning','Vekttap','Svimmelhet','Svimmelhet ved oppreisning|ortostatisk','Besvimelse|synkope','Fall','Ustøhet|balanseproblemer','Tretthet|trøtthet slapphet','Nedsatt allmenntilstand|redusert','Feber','Frysninger','Svette','Tørste','Hyppig vannlating|polyuri','Nattlig vannlating|nokturi','Redusert urinmengde|oliguri','Svie ved vannlating|dysuri','Urinretensjon','Urininkontinens|urinlekkasje','Blod i urinen|hematuri',
 'Hoste','Tørrhoste','Slimhoste','Pipende pust','Sår hals','Tett nese','Rennende nese|rhinoré','Munntørrhet','Svelgevansker|dysfagi','Nedsatt matlyst|appetitt','Kvalme','Oppkast|brekninger','Magesmerter','Halsbrann|sure oppstøt','Oppblåsthet','Diaré|løs avføring','Forstoppelse|obstipasjon treg mage','Blod i avføring','Svart avføring|melena','Blødning','Neseblod','Blåmerker','Hudutslett','Kløe','Elveblest|urtikaria','Sår','Tørr hud',
 'Hodepine','Synsforstyrrelser','Tåkesyn','Øresus|tinnitus','Nedsatt hørsel','Forvirring','Hukommelsesvansker','Konsentrasjonsvansker','Døsighet|søvnighet sedasjon','Søvnvansker|insomni','Uro','Angst','Nedstemthet','Hallusinasjoner','Skjelving|tremor','Nummenhet','Prikking','Kramper','Muskelsmerter|myalgi','Muskelsvakhet','Muskelkramper','Leddsmerter|artralgi','Ryggsmerter','Smerter','Stivhet','Nedsatt funksjonsnivå','Redusert fysisk kapasitet'
];
const ADMISSION_REASONS=['Fall','Brystsmerter','Tungpust','Akutte magesmerter','Nedsatt allmenntilstand','Infeksjon','Feber','Forverring av kjent sykdom','Planlagt inngrep','Utredning','Mistanke om bivirkning','Mistanke om forgiftning','Legemiddelgjennomgang','Dehydrering','Blødning','Akutt forvirring','Besvimelse','Smerter','Brudd','Rehabilitering'];
function patientEntryMatches(key,value){
 const q=norm(value).trim(),rows=[],seen=new Set();
 const add=name=>{
  if(!name||seen.has(norm(name))||rows.length>=10)return;
  seen.add(norm(name));rows.push(name);
 };
 const options=key==='cave'?['Penicillin','Lateks','Kontrastmiddel','Klorheksidin']:key==='reason'?ADMISSION_REASONS:PATIENT_SYMPTOMS;
 const matches=options.filter(x=>{
  const aliases=key==='symptoms'?symptomSearchTerms(x.split('|')[0]):'';
  const terms=norm(x+' '+aliases);
  return q.split(/\s+/).every(w=>terms.includes(w));
 });
 if(q)matches.sort((a,b)=>Number(norm(b).startsWith(q))-Number(norm(a).startsWith(q)));
 if(key==='symptoms'&&(!DATA.adverseIndex||DATA.adverseIndex.respiratoryRows)&&q.length>=3){
  for(const term of ['Dyspné','Tungpustethet'])if(norm(term).startsWith(q)&&!'tungpust'.startsWith(q))add(term);
 }
 for(const x of matches)add(x.split('|')[0]);
 if(q.length>=2&&key==='cave'){
  for(const m of searchMedicines(q,30)){
   for(const ingredient of m.ingredients||[])if(norm(ingredient).includes(q))add(ingredient);
   add(m.name);
   if(norm(m.brand).startsWith(q)&&m.ingredients?.length===1)add(m.ingredients[0]);
  }
 }
 if(q.length>=2&&key==='reason')for(const {d} of diagnosisSearch(q,15))add(d[2]);
 return rows;
}
function patientEntryItems(key){
 return (state.profile[key]||'').split(/\r?\n/).filter(x=>x.trim());
}
function patientEntryList(key){
 const entries=patientEntryItems(key);
 return entries.length?`<span class="hint">Registrert</span><ul class="patient-values">${entries.map((item,i)=>`<li>${esc(item)}<button type="button" class="small" data-entry-remove="${i}" aria-label="Fjern ${esc(item)}">${icon('close')}</button></li>`).join('')}</ul>`:'';
}
function patientEntryField(key){
 const [label,hint]=PATIENT_ENTRY_TYPES[key],cave=key==='cave';
 return `<section class="patient-entry" data-entry="${key}">
 <div class="entry-row"><label class="field">${label}<input data-entry-input autocomplete="off" placeholder="${hint}" aria-controls="matches-${key}" maxlength="500"></label>
 ${cave?`<label class="field">Reaksjonstype<input data-reaction list="reaction-types" placeholder="Velg eller skriv selv" autocomplete="off" maxlength="300"></label><datalist id="reaction-types">${['Uavklart reaksjon','Hudutslett','Kløe','Urtikaria','Angioødem','Pustevansker','Anafylaksi','Kvalme','Oppkast','Diaré'].map(x=>`<option value="${x}"></option>`).join('')}</datalist>`:''}
 <button type="button" class="small" data-entry-add aria-label="Legg til ${label.toLowerCase()}">Legg til</button></div>
 <div class="entry-options" id="matches-${key}"></div>
 <div data-entry-list aria-live="polite">${patientEntryList(key)}</div>
 ${key==='symptoms'?'<div data-adverse-screen aria-live="polite">'+adverseScreenHtml(patientEntryItems(key))+'</div>':''}</section>`;
}
function patientEntryOptions(input){
 const area=input.closest('[data-entry]'),key=area.dataset.entry;
 const matches=patientEntryMatches(key,input.value);
 area.querySelector('.entry-options').innerHTML=matches.length?'<span class="hint">Forslag</span>'+matches.map(x=>`<button type="button" class="small" data-entry-pick="${esc(x)}">${esc(x)}</button>`).join(''):'<span class="hint">Ingen treff. Velg «Legg til» for å bruke egen tekst.</span>';
}
function changePatientEntry(area,removeIndex){
 const key=area.dataset.entry,input=area.querySelector('[data-entry-input]'),reaction=area.querySelector('[data-reaction]');
 const entries=patientEntryItems(key);
 if(removeIndex!==undefined)entries.splice(removeIndex,1);
 else{
  if(!input.value.trim()){input.focus();toast('Velg et treff eller skriv inn tekst først.');return;}
  const item=[input.value.trim(),reaction?.value.trim()].filter(Boolean).join(' – ');
  if(entries.some(x=>norm(x.trim())===norm(item))){toast('Allerede registrert.');return;}
  if(entries.join('\n').length+item.length+1>30000){toast('Feltet er fullt.');return;}
  entries.push(item);
  input.value='';
  if(reaction)reaction.value='';
 }
 updateBound({dataset:{bind:'profile.'+key},value:entries.join('\n')});
 area.querySelector('[data-entry-list]').innerHTML=patientEntryList(key);
 input.focus({preventScroll:true});
 area.querySelector('.entry-options').innerHTML='';
}
document.addEventListener('input',e=>{if(e.target.matches?.('[data-entry-input]'))patientEntryOptions(e.target);});
document.addEventListener('focusin',e=>{if(e.target.matches?.('[data-entry-input]'))patientEntryOptions(e.target);});
// Keep the search input focused until selection, including browsers that don't focus buttons on click.
document.addEventListener('mousedown',e=>{if(e.target.closest?.('[data-entry-pick]'))e.preventDefault();});
document.addEventListener('focusout',e=>{
 const area=e.target.closest?.('[data-entry]');
 if(area&&(!area.contains(e.relatedTarget)||e.relatedTarget?.hasAttribute('data-reaction')))area.querySelector('.entry-options').innerHTML='';
});
document.addEventListener('click',e=>{
 const area=e.target.closest?.('[data-entry]');
 if(!area)return;
 const t=e.target.closest('button'),input=area.querySelector('[data-entry-input]');
 if(!t){if(input===e.target&&!area.querySelector('.entry-options').children.length)patientEntryOptions(input);return;}
 if(t.hasAttribute('data-entry-remove'))return changePatientEntry(area,Number(t.dataset.entryRemove));
 if(t.hasAttribute('data-entry-pick')){
  input.value=t.dataset.entryPick;
  area.querySelector('.entry-options').innerHTML='';
  if(area.dataset.entry==='cave'){area.querySelector('[data-reaction]').focus();return;}
 }else if(!t.hasAttribute('data-entry-add'))return;
 changePatientEntry(area);
});
document.addEventListener('keydown',e=>{
 const area=e.target.closest?.('[data-entry]');
 if(!area||e.isComposing)return;
 const input=area.querySelector('[data-entry-input]'),options=area.querySelector('.entry-options');
 if(e.key==='Escape'&&options.children.length){input.focus();options.innerHTML='';e.preventDefault();}
 else if(e.target.hasAttribute('data-entry-pick')&&['ArrowDown','ArrowUp'].includes(e.key)){
  const next=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling;
  (next?.matches('button')?next:input).focus();e.preventDefault();
 }
 else if(e.key==='ArrowDown'&&input===e.target){if(!options.children.length)patientEntryOptions(input);options.querySelector('button')?.focus();e.preventDefault();}
 else if(e.key==='Enter'&&input===e.target){e.preventDefault();if(area.dataset.entry==='cave')area.querySelector('[data-reaction]').focus();else changePatientEntry(area);}
});
