/* Registration only. Codes must exist in the active catalogue. No treatment is inferred.
 * Sources and units reviewed 2026-12-12. Keep goals separate from measured values. */
const GLUCOSE_TIMINGS=[['','Ukjent'],['fasting','Fastende'],['before','Før måltid'],['after','To timer etter måltid'],['other','Annet tidspunkt']];
const METABOLIC_FIELDS=[
   ['glucose','Glukose (mmol/L)','decimal'],
   ['glucoseTiming','Når ble glukose målt?','select','',{options:GLUCOSE_TIMINGS}],
   ['uAkr','U-AKR (mg/mmol)','decimal','Albumin/kreatinin-ratio i urin.']
];
const ADDITIONAL_TOPICS=[
 {...AF_GROUP,assess:afCase},
 {...CORONARY_GROUP,fields:[...CORONARY_GROUP.fields,...METABOLIC_FIELDS.slice(0,2)],assess:coronaryCase},
 {...ASTHMA_GROUP,assess:asthmaCase},
 {...COPD_GROUP,assess:copdCase},
 MOOD_GROUP,ANXIETY_GROUP,
 JOINT_GROUP,PAIN_GROUP,
 REFLUX_GROUP,DYSPEPSIA_GROUP,
 CKD_GROUP,
 ...REVIEW_GROUPS
];
const DIAGNOSIS_MEASUREMENTS=[
 {
  id:'hf',title:'Hjertesvikt',icd:['I50','I11.0','I13.0','I13.2'],icpc:['K77'],
  pulse:true,shared:['weight','bpSystolic','creatinine','egfr','potassium','sodium','ldl','hba1c'],
  fields:[
   ['lvef','EF (%)','decimal','Venstre ventrikkels ejeksjonsfraksjon fra undersøkelsessvaret.'],
   ['ntProBnp','NT-proBNP (ng/L)','decimal','Kontroller at prøvesvaret gjelder NT-proBNP.'],
   REVIEW_LABS.hb,REVIEW_LABS.ferr,ANEMIA_FIELDS.find(([k])=>k==='tsat'),REVIEW_LABS.alat,REVIEW_LABS.tsh,
   ['hfGoal','Avtalt mål ved hjertesvikt','text','F.eks. funksjonsnivå eller symptomer. EF alene fastsetter ikke målet.']
  ],
  sources:[['Veileder for hjertesvikt',TREATMENT_OVERVIEW_SOURCES.hf.url],['ESC · undersøkelser ved hjertesvikt',TREATMENT_OVERVIEW_SOURCES.hfCurrent.url],['NT-proBNP i Metodebok','https://ab.metodebok.no/index.php?action=topic&item=7DYytwyi']]
 },
 {
  id:'diabetes',title:'Diabetes',icd:['E10','E11','E12','E13','E14'],icpc:['T89','T90'],
  shared:['weight','bpSystolic','creatinine','egfr'],
  fields:METABOLIC_FIELDS,
  sources:[['Oppfølging ved diabetes','https://www.helsedirektoratet.no/retningslinjer/diabetes/oppfolging-utredning-og-organisering-av-diabetesomsorgen'],['eGFR og U-AKR','https://www.helsedirektoratet.no/retningslinjer/diabetes/nyresykdom-ved-diabetes/laboratorieprover-for-kontroll-av-nyrefunksjon-egfr-og-u-akr-henvisning-til-spesialisthelsetjenesten-og-forsiktighetsregler-ved-lav-gfr'],['Glukose i Metodebok','https://ab.metodebok.no/index.php?action=topic&item=5mFT9eDh']]
 },
 {
  id:'hypertension',title:'Hypertensjon',...HT_DIAGNOSIS,
  shared:['weight','creatinine','egfr','potassium','sodium','ldl'],
  fields:[['bpGoal','Avtalt blodtrykksmål (mmHg)','text','Angi målemetode og mål fra behandlingsplanen. Feltet omregnes ikke ved bytte av måleenhet.',{full:true}],...METABOLIC_FIELDS],
  sources:[['Norske mål og målemetoder',TREATMENT_OVERVIEW_SOURCES.htTargets.url],['ESC – prøver ved hypertensjon',TREATMENT_OVERVIEW_SOURCES.htEsc.url]]
 },
 {
  id:'lipids',title:'Lipider og forebygging',...LIPID_DIAGNOSIS,
  shared:['weight','bpSystolic','egfr'],
  fields:[
   ['alat','ALAT (U/L)','decimal','Valgfri leverprøve ved utredning av mulige sekundære årsaker eller oppfølging av statinbehandling.'],
   ['hdl','HDL-kolesterol (mmol/L)','decimal'],
   ['triglycerides','Triglyserider (mmol/L)','decimal'],
   ['lipidFasting','Lipidprøve','select','',{options:[['','Uavklart'],['fasting','Fastende'],['nonfasting','Ikke fastende']]}]
  ],
  sources:[['Utredning av lipidverdier',TREATMENT_OVERVIEW_SOURCES.lipidProfile.url],['Oppfølging av statiner',TREATMENT_OVERVIEW_SOURCES.lipidPrimary.url],['Triglyserider i Metodebok',TREATMENT_OVERVIEW_SOURCES.lipidTg.url]]
 },
 ...ADDITIONAL_TOPICS
];
const REGISTERED_MEASUREMENTS=[...DIAGNOSIS_MEASUREMENTS,{id:'medicineOnly',fields:[
 ['digoxinLevel','S-digoksin (nmol/L)','decimal','Kontroller prøvetid og enhet før tolkning.'],
 ['digoxinSample','S-digoksin · prøvegrunnlag','select','Ved mulig forgiftning må lege kontaktes straks uansett måleresultat.',{options:[['','Uavklart'],['maintenance','Vedlikehold, riktig prøvetid og vanlig mål'],['other','Metning, annet mål eller usikker prøvetid']]}],
 ['alatUpper','ALAT · øvre referansegrense (U/L)','decimal','Bruk grensen på det aktuelle prøvesvaret.'],
 ['ckUpper','CK · øvre referansegrense (U/L)','decimal','Bruk grensen på det aktuelle prøvesvaret.']
]}];
const SHARED_MEASUREMENTS={
 ldl:['LDL','mmol/L'],
 weight:['Vekt','kg'],bpSystolic:['Blodtrykk'],creatinine:['Kreatinin'],egfr:['eGFR','ml/min/1,73 m²'],potassium:['Kalium','mmol/L'],sodium:['Natrium','mmol/L']
};
function diagnosisMeasurementBlank(){
 return Object.fromEntries(REGISTERED_MEASUREMENTS.flatMap(g=>g.fields.map(([key])=>[key,''])));
}
function measurementGroups(){
 const diagnoses=patientDiagnoses().filter(d=>lrpSignalDiagnosisCodes.has(d.system+':'+d.code));
 return DIAGNOSIS_MEASUREMENTS.filter(g=>g.when?.(state.profile,diagnoses)||diagnoses.some(d=>measurementTopicMatches(d,g)));
}
function measurementError(key){
 const raw=String(state.profile[key]??'').trim(),n=targetNumber(raw);
 if(!raw)return '';
 const max=REVIEW_BOUNDS[key]??{phq9:27,gad7:21,painNrs:10,jointNrs:10,refluxDays:7}[key];
 if(['alatUpper','ckUpper'].includes(key)&&!(n>0))return 'Bruk en positiv referansegrense fra prøvesvaret.';
 if(key==='priorWeight'&&!(n>0&&n<=1000))return 'Kontroller tidligere vekt i kg.';
 if(key==='painAttacks'&&!Number.isInteger(n))return 'Oppgi et helt antall anfall.';
 if(key==='fallCount'&&!Number.isInteger(n))return 'Oppgi et helt antall fall.';
 if(['sleepHours','offHours'].includes(key)&&!(n!==null&&n<=24))return 'Oppgi timer mellom 0 og 24.';
 if(['timeInRange','glucoseLow'].includes(key)){
  if(n===null||n>100)return 'Oppgi en prosentandel fra 0 til 100.';
  const other=targetNumber(state.profile[key==='timeInRange'?'glucoseLow':'timeInRange']);
  return other!==null&&n+other>100?'Samlet tid i og under området kan ikke overstige 100 %.':'';
 }
 if(['tsat','psoriasisArea'].includes(key))return n===null||n>100?'Oppgi en prosentandel fra 0 til 100.':'';
 if(max&&(!Number.isInteger(n)||n>max))return 'Oppgi en hel skår fra 0 til '+max+'.';
 if(key==='caat'&&(!Number.isInteger(n)||n>40))return 'Oppgi en hel skår fra 0 til 40.';
 if(key==='fevRatio'&&(n===null||n<=0||n>1))return 'Oppgi FEV₁/FVC som ratio over 0 og høyst 1.';
 if(key==='saturation'&&(n===null||n<=0||n>100))return 'Kontroller SpO₂ i prosent.';
 if(['pef','fevPercent','hemoglobin'].includes(key)&&n===0)return 'Kontroller tall og enhet.';
 if(key==='lvef'&&(n===null||n>100))return 'Oppgi EF som et tall mellom 0 og 100 %.';
 if(!Number.isFinite(n)||['glucose','hdl','triglycerides'].includes(key)&&n===0)return 'Kontroller tall og enhet.';
 return '';
}
function sharedMeasurementValue(key){
 const p=state.profile;
 if(key==='bpSystolic')return p.bpSystolic||p.bpDiastolic?(p.bpSystolic||'–')+'/'+(p.bpDiastolic||'–')+' '+(p.bpUnit||'mmHg'):'';
 const unit=key==='creatinine'?(p.scrUnit==='mgdl'?'mg/dL':'µmol/L'):SHARED_MEASUREMENTS[key][1];
 return p[key]?p[key]+' '+unit:'';
}
function measurementEntry([key,label,type,hint,opts]){
 const input=field(label,'profile.'+key,type,hint,opts);
 if(type!=='decimal')return input;
 const error=measurementError(key);
 return `<div>${input.replace('<input ',`<input aria-describedby="error-${key}" aria-invalid="${!!error}" `)}<span class="measurement-error" id="error-${key}" role="status">${esc(error)}</span></div>`;
}
// Resolve shared fields once, including when a diagnosis is removed.
function measurementLayout(groups,previous=false){
 const used=new Set();
 if(previous)for(const g of groups)for(const [key] of g.fields)used.add(key);
 const candidates=previous?REGISTERED_MEASUREMENTS.filter(g=>!groups.includes(g)):groups;
 return candidates.map(g=>{
  const fields=g.fields.filter(([key])=>{
   if(used.has(key)||previous&&!state.profile[key]&&!(key==='glucoseTiming'&&state.profile.glucose))return false;
   used.add(key);
   return true;
  });
  return {...g,fields};
 }).filter(g=>!previous||g.fields.length);
}
function measurementTag(names){
 return names.length?`<span class="measurement-tag">${esc(names.join(' · '))}</span>`:'';
}
function relatedMeasurements(groups,key){
 return measurementTag(groups.filter(g=>g.shared.includes(key)||key==='bpSystolic'&&g.id==='hypertension').map(g=>g.title));
}
function sharedTopics(groups){
 const rows=new Map();
 for(const [key,label] of [['weight','Vekt'],['bpSystolic','Blodtrykk'],['egfr','Nyrefunksjon']]){
  const tag=relatedMeasurements(groups,key);
  if(tag)rows.set(tag,[...(rows.get(tag)||[]),label]);
 }
 return [...rows].map(([tag,labels])=>'<p class="hint">'+labels.join(' · ')+' '+tag+'</p>').join('');
}
function measurementBlock(inputs,tag,reason=''){
 if(!tag)return inputs;
 return `<div class="measurement-block">${inputs}<details class="measurement-why"><summary>Hvorfor vises dette?</summary><p class="hint">Relevant ved ${tag}</p>${reason?'<p class="hint">'+reason+'</p>':''}</details></div>`;
}
function measurementGroupHtml(group,groups,previous=false){
 if(group.medicines&&!group.fields.length)return '';
 const links=[...(group.sources||[])].sort((a,b)=>sourcePriority({url:a[1]})-sourcePriority({url:b[1]})).map(([title,url])=>external(url,title)).join(' · ');
 const fields=group.fields.filter(([k])=>k!=='bpGoal');
 if(!fields.length&&(previous||group.id==='hypertension'))return '';
 const fieldSets=new Map(),advanced=[],optional=[];
 for(const item of fields){
  if(!previous&&group.id==='ckd'&&['serumCalcium','serumPhosphate','serumPth','bicarbonate'].includes(item[0])){advanced.push(item);continue;}
  const names=groups.filter(g=>g.fields.some(([key])=>key===item[0])).map(g=>g.title);
  if(!previous&&names.length===1&&(['dementia','hf','boneLoss','weightLoss','weightGain','fatigue'].includes(group.id))&&['albumin','crp','esr','leukocytes','platelets','vitD25','asat','alp','serumCalcium','serumPhosphate','freeT4','alat','ferritin','tsat','tsh','folate'].includes(item[0])){optional.push(item);continue;}
  if(group.medicines&&MEDICINE_OPTIONAL_LABS[item[0]]){optional.push({item,names});continue;}
  const tag=previous?'':measurementTag(names);
  if(!fieldSets.has(tag))fieldSets.set(tag,{inputs:[],keys:[]});
  fieldSets.get(tag).inputs.push(measurementEntry(item));
  fieldSets.get(tag).keys.push(item[0]);
 }
 const shared=!previous&&group.id==='diabetes'&&groups.some(g=>g.id==='hypertension');
 return `<section class="sectiongap">
  ${[...fieldSets].map(([tag,{inputs,keys}])=>{
   const reason=!previous&&keys.includes('glucose')&&groups.some(g=>g.id==='hypertension')?
    'Ved utredning av høyt blodtrykk kan fastende glukose bidra til å kartlegge hjerte- og karrisiko og samtidig sykdom. Feltet angir ikke en diabetesdiagnose. '+external('https://academic.oup.com/eurheartj/article/45/38/3912/7741010','ESC 2024, tabell 8'):'';
   return measurementBlock('<div class="formgrid three">'+inputs.join('')+'</div>',tag,reason);
  }).join('')}

  ${!previous&&fields.some(([k])=>k==='priorWeight')?`<p class="notice info sectiongap" data-weight-change role="status">${esc(weightChangeText())}</p>`:''}
  ${group.medicines?optional.map(({item,names})=>`<details class="plan-details sectiongap" data-ui-key="drug-test-${item[0]}" ${state.profile[item[0]]?'open':''}><summary>${esc(MEDICINE_OPTIONAL_LABS[item[0]])} · ${esc(names.join(' · '))}</summary>${measurementEntry(item)}</details>`).join(''):optional.length?`<details class="plan-details sectiongap" data-ui-key="extra-labs-${group.id}" ${optional.some(([k])=>state.profile[k])?'open':''}><summary>${esc(group.title)} · tilleggsprøver ved behov</summary><div class="formgrid three sectiongap">${optional.map(measurementEntry).join('')}</div></details>`:''}
  ${advanced.length?`<details class="plan-details sectiongap" data-ui-key="ckd-labs" ${advanced.some(([k])=>state.profile[k])?'open':''}><summary>Kronisk nyresykdom · syre-base og mineralstoffer ved behov</summary><div class="formgrid three sectiongap">${advanced.map(measurementEntry).join('')}</div></details>`:''}
  ${!previous&&group.id==='af'?'<button type="button" class="small sectiongap" data-action="af-score-focus">Åpne CHA₂DS₂-VA</button>':''}
  ${previous||group.medicines?'':`<p class="hint sectiongap">${links}${shared?' · '+external(TREATMENT_OVERVIEW_SOURCES.htEsc.url,'Prøver ved hypertensjon'):''}</p>${group.id==='hypertension'?'':contextFieldsHtml(group)}${group.when?caseTopicButton(group.id,group.title):''}`}
 </section>`;
}
const ECG_STATUS=[['','Uavklart'],['not-taken','Ikke tatt'],['pending','Venter på svar'],['normal','Beskrevet uten avvik'],['abnormal','Beskrevet med avvik']];
function ecgTopics(groups){
 const names=groups.filter(g=>g.ecg||g.id==='hf'||g.id==='hypertension'||g.id==='coronary').map(g=>g.title);
 if(patientDiagnoses().some(d=>lrpSignalDiagnosisCodes.has(d.system+':'+d.code)&&diagnosisMatches(d,['I48'],['K78'])))names.push('Atrieflimmer / atrieflutter');
 return names;
}
function measurementPanel(groups){
 const ecg=ecgTopics(groups),ht=groups.some(g=>g.id==='hypertension');
 if(!groups.length&&!ecg.length)return '';
 const lab=groups.find(g=>g.id!=='hypertension')?.fields[0][0]||(ht?'glucose':'ecgStatus');
 return `<div class="actions sectiongap">
 <button type="button" class="small" data-action="measurement-focus" data-key="${lab}">Gå til relevante prøver og funn</button>
 ${relatedMeasurements(groups,'bpSystolic')?'<button type="button" class="small" data-action="measurement-focus" data-key="bpSystolic">Gå til blodtrykk</button>':''}</div>`;
}
function pulseRelevant(groups){return groups.some(g=>g.pulse||g.id==='af'||g.id==='coronary');}
function findingsMeasurements(groups){
 const previous=measurementLayout(groups,true).filter(g=>g.fields.some(([k])=>k!=='bpGoal'));
 const diabetes=groups.some(g=>g.id==='diabetes'),lipids=groups.some(g=>g.id==='lipids');
 const ecg=ecgTopics(groups);
 const ecgField=()=>field('EKG – status fra undersøkelsen','profile.ecgStatus','select','',{options:ECG_STATUS});
 const electrolytes=measurementTag(groups.filter(g=>g.shared.includes('sodium')||g.shared.includes('potassium')).map(g=>g.medicines&&!g.shared.includes('sodium')?g.title+' (kalium)':g.medicines&&!g.shared.includes('potassium')?g.title+' (natrium)':g.title)),targets=groups.filter(g=>g.shared.includes('ldl')&&(g.area||g.medicines)||g.shared.includes('hba1c')||['diabetes','lipids','af','coronary','ckd'].includes(g.id)).map(g=>g.medicines?g.title+(g.shared.includes('ldl')?g.shared.includes('hba1c')?' (lipider og HbA1c)':' (lipider)':' (HbA1c)'):g.title);
 const includeGlycemia=diabetes||groups.some(g=>g.shared.includes('hba1c'));
 const includeLipids=diabetes||lipids||groups.some(g=>(g.area||g.medicines)&&g.shared.includes('ldl')||g.id==='hf'||g.id==='coronary'||g.id==='ckd');
 const targetFields=(a,b)=>a||b?treatmentTargetFields(a,a&&b?'':a?'hba1c':'ldl'):'';
 const extra=(!electrolytes?electrolyteFields():'')+targetFields(!includeGlycemia,!includeLipids);
 const hasExtra=(!electrolytes&&(state.profile.potassium||state.profile.sodium))||(!includeGlycemia&&(state.profile.hba1c||state.profile.hba1cGoal))||(!includeLipids&&(state.profile.ldl||state.profile.ldlGoal||state.profile.totalCholesterol));
 return medicineMeasurementGuide(groups)+(pulseRelevant(groups)?measurementBlock(field('Hvilepuls (slag/min)','clinicalFacts.pulse','decimal'),measurementTag(groups.filter(g=>pulseRelevant([g])).map(g=>g.title))):'')+measurementLayout(groups).map(g=>measurementGroupHtml(g,groups)).join('')+
 (ecg.length?measurementBlock(ecgField(),measurementTag(ecg)):'')+
 (electrolytes?measurementBlock(electrolyteFields(),electrolytes):'')+
 (targets.length?measurementBlock(targetFields(includeGlycemia,includeLipids),measurementTag(targets)):'')+
 (extra?`<details class="plan-details sectiongap" data-ui-key="other-labs" ${hasExtra?'open':''}><summary>${[!electrolytes?'Kalium og natrium':'',!includeLipids?'Lipider':'',!includeGlycemia?'HbA1c':''].filter(Boolean).join(' · ')}</summary>${extra}</details>`:'')+
 (previous.length||!ecg.length&&state.profile.ecgStatus?'<h4 class="sectiongap">Tidligere målinger og mål</h4>'+previous.map(g=>measurementGroupHtml(g,groups,true)).join('')+(!ecg.length&&state.profile.ecgStatus?ecgField():''):'')+
 `<p class="hint sectiongap">Kontroller enhet og referanseområde hos laboratoriet. ${external('https://labhandbok.unn.no/','UNNs laboratoriehåndbok')}</p>`;
}
function refreshDiagnosisMeasurements(){
 const panel=$('#diagnosis-measurements'),findings=$('#findings-measurements');
 if(!panel||!findings)return;
 const groups=patientMeasurementGroups();
 const bpSlot=$('#bp-measurement-slot');
 if(bpSlot)bpSlot.innerHTML=bpMeasurementSlot(groups);
 const topics=$('#shared-topics');if(topics)topics.innerHTML=sharedTopics(groups);
 panel.innerHTML=measurementPanel(groups.filter(g=>!g.medicines));
 findings.innerHTML=findingsMeasurements(groups);
 const slot=$('#criteria-pulse');if(slot)slot.innerHTML=criteriaPulse();
}
function refreshMeasurementValues(path){
 if(path?.startsWith('profile.')&&MEDICINE_RESULT_FIELDS.includes(path.slice(8))){
  const slot=$('[data-medicine-results]');if(slot)slot.innerHTML=medicineResultButtons(medicineMeasurementGroups());
 }
 if(['profile.priorWeight','profile.weightPeriod','profile.height','profile.weight'].includes(path)){
  const el=$('[data-weight-change]');if(el)el.textContent=weightChangeText();
 }

 if(!path)return;
 if(['profile.age','profile.frail','profile.pregnant','profile.endOfLife','profile.liver','profile.hfCourse'].includes(path)){
  const el=path==='profile.hfCourse'&&$('[data-bind="profile.hfCourse"]');
  const focused=el&&document.activeElement===el;
  refreshDiagnosisMeasurements();
  if(focused)focusMeasurementContext(path);
 }
 if(['profile.age','profile.frail','profile.pregnant','profile.dialysis','profile.endOfLife'].includes(path)){
  const context=$('[data-bp-context]');
  if(context)context.textContent=bpDiagnosisContext(measurementGroups());
 }
 const key=path.slice('profile.'.length);
 if(!REGISTERED_MEASUREMENTS.some(g=>g.fields.some(([k,,type])=>key===k&&type==='decimal')))return;
 if(['timeInRange','glucoseLow'].includes(key)){
  for(const k of ['timeInRange','glucoseLow'])refreshMeasurementError(k);
 }else refreshMeasurementError(key);
}
function focusMeasurementContext(path){
 const el=$('[data-bind="'+path+'"]');
 if(!el)return;
 for(let parent=el.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
 el.focus({preventScroll:true});
}
function refreshMeasurementError(key){
 const path='profile.'+key;
 const error=$('#error-'+key);
 if(!error)return;
 const message=measurementError(key);
 error.textContent=message;
 $('[data-bind="'+path+'"]').setAttribute('aria-invalid',String(!!message));
}
function focusMeasurement(key){
 if(!['hba1c','ecgStatus'].includes(key)&&!Object.hasOwn(SHARED_MEASUREMENTS,key)&&!Object.hasOwn(diagnosisMeasurementBlank(),key))return;
 const el=$('[data-bind="profile.'+key+'"]');
 if(!el)return;
 for(let node=el.parentElement;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
 el.focus({preventScroll:true});
 el.scrollIntoView({block:'center'});
}
function diagnosisMeasurementNote(){
 const p=state.profile,lines=[],groups=patientMeasurementGroups();
 if(pulseRelevant(groups)&&state.clinicalFacts.pulse)lines.push('Hvilepuls (slag/min) – '+state.clinicalFacts.pulse);
 if(p.ecgStatus&&ecgTopics(groups).length)lines.push('EKG – '+ECG_STATUS.find(([v])=>v===p.ecgStatus)?.[1]);
 for(const group of measurementLayout(groups)){
  if(group.id==='hypertension'||group.id==='ckd'&&!groups.some(g=>g.id==='hypertension')){
   const reading=bpMeasurementNote();if(reading)lines.push(reading);
   if(group.id==='ckd'&&p.bpGoal)lines.push('Avtalt blodtrykksmål (mmHg) – '+p.bpGoal);
  }
  for(const [key,label,type,,opts] of group.fields){
   if(type==='select'&&key!=='glucoseTiming'&&key!=='lipidFasting'&&p[key]){const choice=opts.options.find(([v])=>v===p[key]);if(choice)lines.push(label+' – '+choice[1]);}
   if(key==='lipidFasting'&&['fasting','nonfasting'].includes(p[key]))lines.push('Lipidprøve – '+(p[key]==='fasting'?'fastende':'ikke fastende'));
   if(!p[key]||type==='select')continue;
   if(type==='decimal'&&measurementError(key)){lines.push(label+' – kontroller verdi og enhet');continue;}
   const timing=key==='glucose'?GLUCOSE_TIMINGS.find(([id])=>id===p.glucoseTiming)?.[1]:'';
   lines.push(label+' – '+p[key]+(key==='glucose'?' ('+(timing||'Ukjent tidspunkt')+')':''));
  }
 }
 const glycemia=groups.some(g=>g.id==='diabetes'||g.shared.includes('hba1c'));
 const lipids=groups.some(g=>(g.area||g.medicines)&&g.shared.includes('ldl')||['diabetes','hf','lipids','coronary','ckd'].includes(g.id));
 if(glycemia||lipids){
   if(lipids&&p.totalCholesterol){
    const total=targetNumber(p.totalCholesterol);
    lines.push('Totalkolesterol (mmol/L) – '+(total>0&&total<=40?p.totalCholesterol:'kontroller verdi og enhet'));
   }
   for(const kind of [glycemia&&'hba1c',lipids&&'ldl'].filter(Boolean)){
    const r=targetReading(kind);
    if(!p[kind])continue;
    const label=kind==='ldl'?'LDL (mmol/L)':'HbA1c (mmol/mol)';
    lines.push(label+' – '+(r.status==='invalid'?r.message:p[kind]+(r.goal?' · '+r.message:'')));
   }
 }
 return lines.length?lines.join('\n')+'\n':'';
}
