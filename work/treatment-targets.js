/* Explicit, sample-specific targets. No diagnosis or dose is inferred or changed. */
const TARGET_SOURCES={
 lipids:'https://www.helsedirektoratet.no/retningslinjer/forebygging-av-hjerte-og-karsykdom/oppfolging-og-mal-for-kontroll-ved-forebygging-av-hjerte-og-karsykdom',
 diabetesLipids:'https://www.helsedirektoratet.no/retningslinjer/diabetes/legemidler-til-forebygging-av-makrovaskulaere-senkomplikasjoner-ved-diabetes',
 lhb:'https://www.legemiddelhandboka.no/extended/hjerte-og-karsykdommer/hyperlipidemi'
};
const TARGET_LDL_OPTIONS=[['','Velg avtalt mål'],['secondary-hd','Sekundærforebygging · LDL <1,8 · Helsedirektoratet'],['secondary-lhb','Aterosklerotisk sykdom · LDL <1,4 · LHB'],['diabetes-hd','Diabetes · LDL <2,5 · Helsedirektoratet'],['individual','Annet individuelt LDL-mål']];
const TARGET_HBA_OPTIONS=[['','Velg avtalt mål'],['53','Omkring 53 · vanlig utgangspunkt'],['48','Omkring 48 · individuelt, lav hypoglykemirisiko'],['53-64','53–64 · individuelt, mindre strengt mål'],['75','Omkring 75 · symptomfrihet som hovedmål'],['individual','Annet individuelt HbA1c-mål']];
function treatmentTargetBlank(){return {ldl:'',totalCholesterol:'',lipidDate:'',ldlGoal:'',ldlGoalCustom:'',ldlConfirmed:'',hba1c:'',hba1cDate:'',hba1cGoal:'',hba1cGoalCustom:'',hba1cConfirmed:''};}
function targetNumber(v){return /^\d+(?:[.,]\d+)?$/.test(String(v??'').trim())?Number(String(v).trim().replace(',','.')):null;}
function targetDiagnoses(){return [...patientDiagnoses(),...state.meds.filter(m=>window.IMMLrpSignals.active({...m,actualDose:actualUse(m).dose})).map(m=>({system:m.diagnosisSystem,code:m.diagnosisCode}))].filter(d=>lrpSignalDiagnosisCodes.has(d.system+':'+d.code));}
function targetContext(){
 const ds=targetDiagnoses(),has=(icd,icpc)=>ds.some(d=>diagnosisMatches(d,icd,icpc)),p=state.profile;
 return {ds,type1:has(['E10'],['T89']),type2:has(['E11'],['T90']),diabetes:has(['E10','E11','E12','E13','E14'],['T89','T90']),
  vascular:has(['I20','I21','I22','I24','I25','I63','I69.3','G45.0','G45.1','G45.2','G45.3','G45.8','G45.9','I70'],['K74','K75','K76','K89']),
  // ICPC K90/K92, AF and HF alone do not establish atherosclerosis.
  anemia:has(['D50','D51','D52','D53','D55','D56','D57','D58','D59','D60','D61','D62','D63','D64'],['B80','B81','B82']),
  renal:targetNumber(p.egfr),frail:p.frail||p.endOfLife==='yes'};
}
function targetAdult(){const p=state.profile,a=targetNumber(p.age);return a!==null&&a>=18&&a<=120&&!p.pregnant;}
function activePrevention(){
 const choice=state.profile.lipidPrevention;
 return choice&&measurementGroups().some(g=>g.id==='lipids')?choice:'';
}
function targetDefinition(kind){
 const p=state.profile,c=targetContext(),choice=p[kind+'Goal'];
 if(kind==='ldl'){
  const purpose=activePrevention();
  if(choice!=='individual'&&(purpose==='primary'&&c.vascular||purpose==='secondary'&&!c.vascular))return null;
  if(choice==='secondary-lhb'&&c.vascular)return {limit:1.4,label:'LDL <1,4 mmol/L · Legemiddelhåndboka',source:TARGET_SOURCES.lhb};
  if(choice==='secondary-hd'&&c.vascular)return {limit:1.8,label:'LDL <1,8 mmol/L · Helsedirektoratet',source:TARGET_SOURCES.lipids};
  if(choice==='diabetes-hd'&&c.diabetes&&!c.vascular)return {limit:2.5,label:'LDL <2,5 mmol/L · Helsedirektoratet',source:TARGET_SOURCES.lipids};
  const n=targetNumber(p.ldlGoalCustom);
  if(choice==='individual'&&n!==null&&n>0&&n<=15)return {limit:n,label:'Individuelt LDL <'+fmt(n,2)+' mmol/L',source:TARGET_SOURCES.lipids};
 }else if(c.diabetes){
  const source=c.type1&&!c.type2?GLYCEMIA_SOURCES.type1:GLYCEMIA_SOURCES.type2;
  if(choice==='53'&&c.type1!==c.type2)return {limit:53,label:'HbA1c omkring 53 mmol/mol',source};
  if(c.type2&&!c.type1&&['48','53-64','75'].includes(choice))return {limit:choice==='53-64'?64:Number(choice),lower:choice==='53-64'?53:null,label:'HbA1c '+(choice==='53-64'?'53–64':'omkring '+choice)+' mmol/mol',source};
  const n=targetNumber(p.hba1cGoalCustom);
  if(choice==='individual'&&n!==null&&n>=20&&n<=150)return {limit:n,label:'Individuelt HbA1c-mål '+fmt(n,1)+' mmol/mol',source};
 }
 return null;
}
function targetFingerprint(kind){const p=state.profile,c=targetContext();const purpose=kind==='ldl'&&activePrevention();return JSON.stringify([kind,...(purpose?[purpose]:[]),p[kind],p[kind==='ldl'?'lipidDate':'hba1cDate'],p[kind+'Goal'],p[kind+'GoalCustom'],p.age,p.pregnant,p.frail,p.endOfLife,p.egfr,p.dialysis,c.ds.map(d=>d.system+':'+d.code).sort()]);}
function targetReading(kind){
 const p=state.profile,raw=String(p[kind]??'').trim(),value=targetNumber(raw),name=kind==='ldl'?'LDL':'HbA1c',unit=kind==='ldl'?'mmol/L':'mmol/mol';
 if(!raw)return {status:'missing',message:'Ingen '+name+'-verdi registrert.'};
 if(value===null||value<=0||value>(kind==='ldl'?30:250)||(kind==='hba1c'&&value<20))return {status:'invalid',message:'Kontroller '+name+' og enheten '+unit+'.'+(kind==='hba1c'?' Feltet tar ikke prosent.':'')};
 if(!targetAdult())return {status:'context',message:'Kjent voksen alder og ingen graviditet kreves; barn og gravide følger egne mål.'};
 const goal=targetDefinition(kind);
 if(!goal)return {status:'context',message:kind==='hba1c'&&!targetContext().diabetes?'Ingen kodet diabetesdiagnose. HbA1c alene stiller ikke diagnosen. Se Hjelp.':'Velg et individuelt mål som passer registrerte diagnoser. Primærforebygging og andre situasjoner kan bruke «Annet individuelt mål».'};
 if(p[kind+'Confirmed']!==targetFingerprint(kind))return {status:'pending',message:'Mål/prøve må bekreftes: '+goal.label+'.',goal,value};
 const high=kind==='ldl'?value>=goal.limit:value>goal.limit,low=kind==='hba1c'&&goal.lower!==null&&goal.lower!==undefined&&value<goal.lower;
 return {status:high?'high':low?'low':'within',goal,value,message:name+' '+fmt(value,kind==='ldl'?2:1)+' '+unit+' · '+(high?(kind==='ldl'?'ikke under valgt mål':'over valgt målverdi'):low?'under valgt målområde':'innenfor valgt øvre målgrense')+'. '+goal.label+'.'};
}
function targetMedicines(kind){return state.meds.filter(m=>{
 const dose=actualUse(m).dose,item={...m,actualDose:dose},p=window.IMMLrpSignals.product(m,lrpSignalIndex);
 if(!String(dose||'').trim()||!window.IMMLrpSignals.active(item)||!p||!p.form||window.IMMLrpSignals.route(p)!=='systemic')return false;
 const codes=window.IMMLrpSignals.codes(m,lrpSignalIndex);
 return codes.some(a=>kind==='ldl'?/^C10AA\d{2}$|^C10AC\d{2}$|^C10AX(?:09|12|13|14|15|16)$/.test(a):/^A10[AB][A-Z]\d{2}$/.test(a));
});}
function targetHypoMedicine(m){return window.IMMLrpSignals.codes(m,lrpSignalIndex).some(a=>/^A10A|^A10BB|^A10BX0[23]$/.test(a));}
function targetFindings(kind){const a=targetReading(kind);if(!['high','low'].includes(a.status))return [];return targetMedicines(kind).filter(m=>a.status!=='low'||targetHypoMedicine(m));}
function targetSymbol(){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 7v6m0 3v1"/></svg>';}
function targetHelpButton(kind,label='Mål og kilder'){return `<button type="button" class="small" data-action="target-help" data-kind="${kind}">${targetSymbol()}${label}</button>`;}
function targetContextText(kind){const c=targetContext();if(kind==='ldl'&&activePrevention()==='primary'&&c.vascular)return 'Avklar motstrid mellom primærforebygging og registrert karsykdom før mål velges.';
 if(kind==='ldl'&&activePrevention()==='secondary'&&!c.vascular)return 'Sekundærforebygging er valgt. Bekreft aktuell diagnosekode eller velg et avtalt individuelt mål.';
 if(kind==='ldl')return c.vascular?'Registrert aterosklerotisk/iskemisk diagnose: avklar sekundærforebygging. Kildene angir ulike mål; velg behandlingsplanens mål.':c.diabetes?'Registrert diabetes: avklar hjerte- og karsykdom og samlet risiko før mål velges.':'Ingen sikker diabetes-/aterosklerosekobling. Statinbruk, AF, hjertesvikt eller høyt kolesterol alene fastsetter ikke risikogruppe.';
 return (c.type1?'Registrert type 1-diabetes. ':c.type2?'Registrert type 2-diabetes. ':c.diabetes?'Diabetestype må avklares. ':'Ingen kodet diabetesdiagnose. ')+(c.vascular||c.frail||c.renal!==null&&c.renal<45?'Komorbiditet, skrøpelighet eller nyrefunksjon tilsier individuell vurdering. ':'')+(c.anemia||state.profile.dialysis||c.renal!==null&&c.renal<30?'HbA1c kan være misvisende ved registrert anemi/alvorlig nyresykdom. ':'')+'Avklar også sykdomsvarighet, hypoglykemi, transfusjon og om prøven gjenspeiler dagens behandling.';}
function targetResult(kind){const a=targetReading(kind);return `<p class="hint sectiongap">${esc(targetContextText(kind))}</p><p class="sectiongap" role="status">${esc(a.message)}</p>`;}
function treatmentTargetFields(diabetesFirst=false,only=''){
 const lipids=`<section>
 ${field('LDL-kolesterol (mmol/L)','profile.ldl','decimal')}${field('Totalkolesterol (mmol/L)','profile.totalCholesterol','decimal')}
 ${field('Avtalt LDL-mål','profile.ldlGoal','select','',{options:TARGET_LDL_OPTIONS})}<div data-target-custom="ldl" ${state.profile.ldlGoal==='individual'?'':'hidden'}>${field('Individuelt LDL-mål: under (mmol/L)','profile.ldlGoalCustom','decimal')}</div>
 <div data-target-result="ldl">${targetResult('ldl')}</div><div class="actions sectiongap"><button type="button" class="small" data-action="target-confirm" data-kind="ldl">Bruk LDL-målet for denne prøven</button>${targetHelpButton('ldl')}</div><p class="hint sectiongap" data-total-cholesterol>${totalCholesterolReading()}</p></section>`;
 const glucose=`<section>
 ${field('HbA1c (mmol/mol, ikke %)','profile.hba1c','decimal')}${field('Avtalt HbA1c-mål','profile.hba1cGoal','select','',{options:TARGET_HBA_OPTIONS})}<div data-target-custom="hba1c" ${state.profile.hba1cGoal==='individual'?'':'hidden'}>${field('Individuelt HbA1c-mål (mmol/mol)','profile.hba1cGoalCustom','decimal')}</div>
 <div data-target-result="hba1c">${targetResult('hba1c')}</div><div class="actions sectiongap"><button type="button" class="small" data-action="target-confirm" data-kind="hba1c">Bruk HbA1c-målet for denne prøven</button>${targetHelpButton('hba1c')}</div></section>`;
 return `<section class="sectiongap"><h4>${only==='ldl'?'Lipider':only==='hba1c'?'HbA1c':diabetesFirst?'HbA1c og lipider':'Lipider og HbA1c'} – målinger og avtalt mål</h4><p class="hint">Registrer aktuell prøve og velg mål sammen med behandlingsplanen. «Bruk målet» bekrefter at mål og prøvens tolkbarhet er avklart. Endret prøve, mål eller relevant pasientgrunnlag krever ny bekreftelse.</p><div class="formgrid sectiongap">${only==='ldl'?lipids:only==='hba1c'?glucose:diabetesFirst?glucose+lipids:lipids+glucose}</div></section>`;}
function totalCholesterolReading(){const raw=String(state.profile.totalCholesterol||'').trim(),n=targetNumber(raw);return raw&&(n===null||n<=0||n>40)?'Kontroller totalkolesterol og enheten mmol/L.':'Totalkolesterol inngår i samlet risiko. Det finnes ikke ett felles behandlingsmål; LDL brukes her til målvarsling. Ingen automatisk måloppnåelse utledes fra totalkolesterol.';}
function targetMedicineFlags(m){return ['ldl','hba1c'].filter(kind=>targetFindings(kind).some(x=>x.id===m.id)).map(kind=>`<button type="button" class="risk-flag" data-action="target-help" data-kind="${kind}" title="${esc(targetReading(kind).message)}">${targetSymbol()}${kind==='ldl'?'LDL':'HbA1c'} – vurder mål</button>`).join('');}
function treatmentTargetNotices(){return ['ldl','hba1c'].map(kind=>{const a=targetReading(kind),meds=targetFindings(kind);if(!meds.length)return '';return `<div class="notice sectiongap"><h3>${targetSymbol()}${esc(a.message)}</h3><p>Relevant aktiv behandling: ${esc(meds.map(m=>m.name).join(', '))}.</p><p>${a.status==='low'?'Vurder hypoglykemirisiko ved insulin/insulinfrigjørende behandling. HbA1c alene påviser ikke hypoglykemi.':'Kontroller etterlevelse, faktisk dose, behandlingsvarighet og toleranse før eventuell endring drøftes med lege. Et lite avvik fra et HbA1c-mål angitt som «omkring» er ikke alene behandlingssvikt.'} Ingen automatisk doseendring.</p>${targetHelpButton(kind,'Se mål, grunnlag og fagkilder')}</div>`;}).join('');}
function refreshTreatmentTargets(){
 document.querySelectorAll('[data-target-result]').forEach(el=>{el.innerHTML=targetResult(el.dataset.targetResult);});
 document.querySelectorAll('[data-target-custom]').forEach(el=>{el.hidden=state.profile[el.dataset.targetCustom+'Goal']!=='individual';});
 document.querySelectorAll('[data-total-cholesterol]').forEach(el=>{el.textContent=totalCholesterolReading();});
 document.querySelectorAll('[data-target-notices]').forEach(el=>{el.innerHTML=treatmentTargetNotices();});
 document.querySelectorAll('[data-target-med]').forEach(el=>{const m=state.meds.find(m=>m.id===el.dataset.targetMed);el.innerHTML=m?targetMedicineFlags(m):'';});
}
function treatmentTargetAction(a,t){const kind=t.dataset.kind;if(!['ldl','hba1c'].includes(kind))return false;if(a==='target-help'){showHelp(kind==='ldl'?'lipids':'glycemia');return true;}if(a!=='target-confirm')return false;const r=targetReading(kind);if(!r.goal||!targetAdult()){toast('Avklar verdi, diagnose og passende mål først.');return true;}state.profile[kind+'Confirmed']=targetFingerprint(kind);markChanged();refreshTreatmentTargets();return true;}
function targetCurrentHelp(kind){const a=targetReading(kind);return `<div class="notice info sectiongap"><p>${esc(a.message)}</p><p>${esc(targetContextText(kind))}</p>${a.goal?external(a.goal.source,'Kilden for valgt mål','button small'):''}</div>`;}
function lipidHelp(){return `${targetCurrentHelp('ldl')}<p class="sectiongap"><strong>Referanseområde, behandlingsmål og behandlingsindikasjon er ulike ting.</strong> Mål velges etter risiko og behandlingsplan; en enkelt måling eller legemiddelnavn fastsetter ikke risikoen.</p>
 <div class="tablewrap sectiongap"><table class="datatable target-reference"><thead><tr><th>Situasjon</th><th>LDL (mmol/L)</th><th>Kilde</th></tr></thead><tbody>
 <tr><td>Diabetes uten kjent hjerte- og karsykdom</td><td>&lt;2,5, individuelt</td><td>${external(TARGET_SOURCES.lipids,'Helsedirektoratet – oppfølging ved diabetes')}</td></tr>
 <tr><td>Etablert hjerte- og karsykdom</td><td>&lt;1,8 i nasjonal forebyggingsretningslinje</td><td>${external(TARGET_SOURCES.lipids,'Helsedirektoratet – oppfølging')}</td></tr>
 <tr><td>Annen primærforebygging</td><td>Samlet risiko; ikke ett fast mål for alle</td><td>${external(TARGET_SOURCES.lipids,'Helsedirektoratet – primærforebygging')}</td></tr>
 <tr><td>Etablert aterosklerotisk hjerte- og karsykdom</td><td>&lt;1,4 i Legemiddelhåndboka</td><td>${external(TARGET_SOURCES.lhb,'Legemiddelhåndboka – hyperlipidemi')}</td></tr></tbody></table></div>
 <p class="sectiongap">Kildene er ikke samstemte om sekundærforebygging. Velg målet som gjelder i behandlingsplanen. Familiær hyperkolesterolemi, nyresykdom og andre høyrisikotilstander krever særskilt vurdering; bruk individuelt mål. Appen beregner ikke NORRISK/SCORE eller prosentvis LDL-reduksjon.</p>
 <details class="sectiongap"><summary>Totalkolesterol og referanse</summary><p>Totalkolesterol har ikke et universelt behandlingsmål. LHB omtaler total ≤5 og LDL ≤3 mmol/L som ofte lite utredningskrevende ved lav samlet risiko i primærforebygging. Dette er ikke et mål for pasienter med kjent sykdom. HDL, triglyserider, familiehistorie og øvrig risiko må inngå i vurderingen.</p>${external(TARGET_SOURCES.lhb,'LHB – diagnostikk og samlet risiko')}</details>
 <details class="sectiongap"><summary>Hva utløser legemiddelmarkeringen?</summary><p>Bekreftet, aktuell prøve hos voksen uten graviditet, valgt mål og relevant aktiv behandling med registrert faktisk bruk. LDL ved eller over en «under»-grense gir kontrollpunkt. Statiner, ezetimib, resiner og kartlagte LDL-rettede midler støttes, også kartlagte kombinasjoner. Fibrater og omega-3 får ikke LDL-målvarsel alene. Ukjent grunnlag er ikke normalt funn. Ingen legemidler endres automatisk.</p></details><p class="hint sectiongap">Kildekontroll 10.12.2026. Generelle mål for voksne; spesialistplanen kan avvike.</p>`;}
