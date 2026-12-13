/* Compare a small, source-bound set of groups in the patient overview only.
 * Called after the same safety gates as routine treatment advice. Never create an LRP. */
const THERAPY_CLASSES={
 rescue:['Korttidsvirkende bronkodilatator ved behov (SABA eller SAMA)',/^R03(AC0[234]|BB01|AL0[12])$/, /^R03/,'Ved sporadiske symptomer, avklar tilgang til behovsmedisin, teknikk, effekt og plan ved forverring.'],
 iron:['Jernpreparat',/^B03A/,/^B03/,'Avklar årsak, avtalt kur, reseptfri bruk, tidligere infusjon og kontrollprøver.'],
 b12:['Vitamin B12',/^B03BA/,/^(B03B|A11)/,'Kontroller reseptfrie tilskudd, injeksjoner utenfor listen, årsak og videre plan.'],
 seizure:['Anfallsforebyggende legemiddel (N03)',/^N03A/,/^(N03|N05BA)/,'Avklar nevrologens plan, anfallstype, annen indikasjon og eventuelt avtalt nedtrapping. Anfallsmedisin alene bekrefter ikke vedlikeholdsbehandling.'],
 dopamine:['Dopaminerg behandling',/^N04B/,/^N04/,'Avklar funksjon, spesialistplan, formulering og faktiske dosetider. Kontroller også pumpe og plaster.'],
 adrenal:['Glukokortikoid til substitusjon',/^H02AB(06|09|10)$/, /^H02/,'Avklar straks faktisk substitusjon, forsyning, sykdomsplan og beredskap. Et steroid kan være gitt for en annen indikasjon.'],
 urate:['Uratsenkende behandling',/^M04A[AB]/,/^M04A[AB]/,'Avklar om langtidsbehandling er indisert, avtalt uratmål og tidligere intoleranse. Kolkisin alene er ikke uratsenkende behandling.'],
 aceArb:['ACE-hemmer eller ARB',/^C09[AC]A\d\d$/, /^C09/,'Ved bekreftet albuminuri, gjennomgå kalium, nyrefunksjon, ortostatisme og tidligere reaksjoner. Unngå dobbel blokkade.'],
 anticoagulant:['Oral antikoagulasjon',/^B01(AA\d\d|AE07|AF0[123])$/, /^B01(A[AEBF]|AX)/,'Kontroller slagrisiko, blødning, nyrefunksjon, klaffer og avtalt plan. Platehemmere som ASA erstatter ikke antikoagulasjon ved atrieflimmer.'],
 bronchodilator:['Langtidsvirkende bronkodilatator (LAMA eller LABA)',/^R03(BB0[4-7]|AC1[238]|AK(0[678]|1[01])|AL(0[3-9]|1[12]))$/, /^R03(AK|AL(?!02)|AC1|BB(?!01))/,'Ved daglige symptomer eller hyppige forverringer, avklar tidligere effekt, inhalasjonsteknikk, kombinasjonsinhalator og oppfølgingsplan.'],
 thyroxine:['Levotyroksin',/^H03AA01$/, /^H03A/,'Avklar substitusjon ved manifest primær hypotyreose. Kontroller inntak, opptak, TSH, fritt T4 og individuell plan.'],
 ppi:['Protonpumpehemmer (PPI)',/^A02BC\d\d$/, /^A02B/,'Ved alvorlig øsofagitt, kontroller plan for tilheling og vedlikehold, toleranse og tidligere vurdering hos spesialist.'],
 raas:['ACE-hemmer, ARB eller ARNI',/^(C09[AC]A\d\d|C09DX04)$/, /^C09/,'Avklar blodtrykk, nyrefunksjon, kalium og toleranse. Dette er alternativer.'],
 beta:['Betablokker ved hjertesvikt',/^C07(AB02|AB07|AG02)$/, /^C07/,'Sjekk metoprolol depot, bisoprolol eller karvedilol, puls og toleranse.'],
 mra:['Spironolakton eller eplerenon',/^C03DA0[14]$/, /^C03DA/,'Vurder særlig kalium, nyrefunksjon og tidligere bivirkninger.'],
 sglt:['Dapagliflozin eller empagliflozin',/^A10BK0[13]$/, /^A10(BK|BD)/,'Avklar indikasjon, nyrefunksjon, væskestatus og risiko for ketoacidose.'],
 statin:['Statin',/^C10AA\d\d$/, /^C10/,'Kontroller LDL-mål, tidligere intoleranse og eventuell annen lipidsenkende behandling.'],
 insulin:['Insulin',/^A10A[B-EX]\d\d$/, /^A10A/,'Avklar tilgang til insulin og faktisk tilførsel, også via pumpe. Mulig avbrudd må avklares straks.'],
 metformin:['Metformin',/^A10BA02$/, /^A10BD/,'Vanlig førstevalg ved behov for blodsukkersenkende legemiddel. Avklar toleranse, nyrefunksjon og grunn til andre valg.'],
 ics:['Inhalasjonssteroid (ICS)',/^R03BA\d\d$/, /^R03(AK|AL|BA)/,'Sjekk også kombinasjonsinhalatorer, bruk ved behov og inhalasjonsteknikk.']
};
function treatmentMedicineList(){
 const medicines=state.meds.map(m=>{
  const S=window.IMMLrpSignals,product=S.product(m,lrpSignalIndex);
  return {m,product,used:!!currentMedicineProduct(m),codes:product?S.codes(m,lrpSignalIndex):[]};
 });
 const complete=state.lms.confirmed===true&&comparisonSources().length>0&&medicines.every(({m,product,used})=>
  product&&m.reconciliation==='Avklart'&&!discrepancy(m).missing&&(used||['Pausert','Seponert'].includes(m.status)));
 return {medicines,complete,routine:false};
}
function compareTherapy(id,c,list=treatmentMedicineList()){
 const {p,active}=c,checks=[];
 if(id!=='transplant'&&c.has(['Z94.0'])||c.has(['E03.5','E05.5','Z99.2','Z49.1','Z49.2','T86.1'])||p.frail||LIFE_END(p)||p.stability==='unstable'||currentFluidLoss().length||
  c.hf&&p.hfFluid==='dry'||[...active].some(k=>REVIEW_GROUPS.some(g=>g.id===k&&g.area===URGENT_AREA&&p[g.key]!=='past')))return checks;
 const ef=targetNumber(p.lvef),egfr=targetNumber(p.egfr);
 const hf=!['low','severe'].includes(bpAssessment()?.kind)&&c.hf&&p.hfCourse==='stable'&&ef>0&&ef<=40&&!['improved','preserved'].includes(p.hfHistory);
 const dm=c.type2&&!c.unclearType&&p.dmCourse==='stable';
 const stableHf=c.hf&&p.hfCourse==='stable'&&!['low','severe'].includes(bpAssessment()?.kind);
 const otherEf=stableHf&&ef>40&&ef<=100&&(ef<50?p.hfHistory==='other':p.hfHistory==='preserved');
 const stages=active.has('ckd')?ckdStages(c):[],stage=renalCategory(p.egfr)?.code;
 const stageOk=stages.length<=1&&stages.every(s=>stage?.startsWith(s));
 const kidneyKnown=p.stability==='stable'&&egfr>=20&&stageOk;
 const renalPlan=dm&&active.has('ckd')&&p.ckdPhase==='stable'&&kidneyKnown&&
  (egfr<60||p.acrStatus==='verified'&&targetNumber(p.uAkr)>=3)&&(!c.hf||stableHf);
 const sgltHf=(hf||otherEf)&&(!c.dm||dm);
 const sgltSafe=!active.has('glucoseCrisis')&&!active.has('dehydration')&&!active.has('orthostatic')&&
  (!p.egfr||egfr>=20)&&(!c.renal||kidneyKnown)&&(!active.has('ckd')||p.ckdPhase==='stable');
 const kProblem=!!p.potassium&&(targetNumber(p.potassium)>=5||window.IMMLrpSignals.labValue(p.potassium,'potassium').state!=='within');
 list.routine=true;
 const {medicines,complete}=list;
 const topicId=({'heart-failure':'hf','type-2-diabetes':'diabetes'})[id]||id;
 const topic=DIAGNOSIS_MEASUREMENTS.find(g=>g.id===topicId);
 function check(key,refs,rule,questionOnly=false){
  const [title,pattern,related,advice]=rule?[rule.title,rule.pattern,rule.related,rule.advice]:THERAPY_CLASSES[key];
  const found=[],uncertain=[],otherUses=[],medIds=[];
  for(const {m,product,used,codes} of medicines){
   if(!product)continue;
   const {atc,form,name}=product;
   const route=rule?.route?rule.route(product):['ics','bronchodilator','rescue'].includes(key)?/^Inhalasjon/i.test(form):
    key==='insulin'?/^Injeksjon/i.test(form):
    key==='dopamine'&&atc==='N04BC09'&&/^Depotplaster/i.test(form)||
    LAB_ORAL.test(form)&&!/vaginal|rektal|inhal/i.test(form)||['iron','b12'].includes(key)&&/^(Injeksjon|Infusjon)/i.test(form);
   const matches=codes.some(code=>pattern.test(code))&&!(key==='aceArb'&&atc==='C09DX04');
   const schedule=rule?.schedule?rule.schedule(m):['ics','insulin','rescue'].includes(key)||m.schedule==='Fast';
   // A product can serve several purposes. A different recorded indication needs review.
   const elsewhere=matches&&m.diagnosisCode&&(!topic||!c.diagnoses.some(d=>
    d.code===m.diagnosisCode&&d.system===m.diagnosisSystem&&measurementTopicMatches(d,topic)));
   const competing=rule?.infectionCourse&&!m.diagnosisCode&&
    Object.keys(AB_SITE).some(other=>other!==id&&active.has(other));
   if(elsewhere||matches&&competing)otherUses.push(name);
   if(matches&&!elsewhere&&!competing&&route&&used&&schedule&&!(key==='beta'&&codes.includes('C07AB02')&&!/depot/i.test(form))){found.push(name);medIds.push(m.id);}
   else if(matches||related.test(atc)&&!(key==='sglt'&&/^A10BD/.test(atc)&&codes.length>1&&!codes.some(x=>/^A10BK/.test(x))))uncertain.push(name);
  }
  const conflict=key==='ics'&&(found.length?['saba','noics'].includes(p.asRegimen):complete&&!uncertain.length&&['air','mart','regular','high'].includes(p.asRegimen))||
    key==='bronchodilator'&&(found.length?p.copdTherapy==='initial':complete&&!uncertain.length&&['one','dual','ics'].includes(p.copdTherapy));
  const caution=['raas','mra'].includes(key)&&(kProblem||c.renal&&(!kidneyKnown||egfr<30||!p.potassium))?
    'Avklar kalium, nyrefunksjon og toleranse med lege før videre vurdering.':
    key==='beta'&&c.asthma?'Avklar astma, selektivitet og toleranse.':
    otherUses.length?'Mulig annen eller delt indikasjon. Kontroller hva '+otherUses.join(', ')+' brukes for.':'';
  const status=conflict?'conflict':found.length?'found':uncertain.length||caution?'uncertain':complete?'review':'pending';
  const item={key,title,status,refs,advice,caution,medIds,names:found.length?found:uncertain,plan:rule?.plan,infectionCourse:rule?.infectionCourse};
  if(questionOnly)return item;
  checks.push(item);
 }
 if(id==='heart-failure'&&hf){
  for(const k of ['raas','beta','mra'])check(k,['hf','hfCurrent']);
 }
 if(id==='type-2-diabetes'&&dm){
  if(p.dmDrugNeed==='yes'&&p.stability==='stable'&&egfr>=45&&!c.renal&&!p.liver)check('metformin',['diabetes','dmKidney']);
 }
 if(sgltSafe&&((id==='heart-failure'||id==='type-2-diabetes'&&dm)&&sgltHf||
   (id==='type-2-diabetes'||id==='ckd')&&renalPlan)){
  const refs=[...(sgltHf?['hf','hfSglt']:[]),...(renalPlan?['dmKidney','kdigo24']:[]),'dapagliflozin','sgKidney'];
  check('sglt',refs);
  checks.at(-1).purpose=sgltHf&&renalPlan?'Hjertesvikt og nyresykdom ved diabetes type 2':
    sgltHf?'Stabil symptomatisk hjertesvikt':'Kronisk nyresykdom ved diabetes type 2';
 }
 if(id==='type1'&&c.type1&&!c.unclearType)check('insulin',['insulin','dmAcute']);
 if(id==='coronary'&&p.statinTolerance!=='limited'&&!c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='K74'&&/spasm|prinzmetal/i.test(d.text))&&['stable','post'].includes(p.corCourse)&&p.corMechanism==='plaque'&&!typeTwoInfarct(c)&&!c.has(['I20.1'])&&p.lipidPrevention!=='primary'&&!p.liver)check('statin',['lipidSecondary','ccsEsc']);
 if(id==='asthma'&&['stable','post'].includes(p.asPhase))check('ics',['asthmaNo','gina']);
 const statinOk=!p.liver&&p.lipidPrevention!=='primary'&&p.statinTolerance!=='limited'&&!c.has(['I63']);
 if(id==='lipids'&&statinOk&&p.lipidPrevention==='secondary'&&(!c.coronary||!typeTwoInfarct(c)||c.has(['I25.1','I70.2'])))check('statin',['lipidSecondary']);
 if(id==='pad'&&statinOk&&p.padSituation==='walk'&&c.has(['I70.2']))check('statin',['pad','lipidSecondary']);
 if(id==='hypothyroid'&&p.hypothyroidSituation==='primary'&&!c.has(['E03.0','E03.1','E03.2','E03.3','E23'])&&!active.has('hyperthyroid')&&!active.has('adrenalCare'))check('thyroxine',['hypo','thyLow']);
 if(id==='reflux'&&p.giWarning==='clear'&&p.esophagitis==='severe'&&!c.has(['K21.9'])&&!active.has('dysphagia'))check('ppi',['gord','refGuide']);
 if(id==='ironDef'&&p.ironDefSituation==='iron'&&c.has(['D50','E61.1'],['B80']))check('iron',['iron','ironGuide']);
 if(id==='vitaminDef'&&p.vitaminDefSituation==='b12'&&c.has(['D51'])&&!c.has(['D52']))check('b12',['b12Adult','b12']);
 if(id==='gout'&&p.goutSituation==='maintenance')check('urate',['urateGuide','ur']);
 if(id==='adrenalCare'&&p.adrenalCareSituation==='stable'&&c.has(['E27.1'])&&!c.has(['E27.2']))check('adrenal',['adrenal']);
 if(id==='parkinson'&&['early','off'].includes(p.parkinsonSituation))check('dopamine',['park','pdTx']);
 if(id==='epilepsy'&&['focal','general'].includes(p.epilepsySituation)){
  const focal=c.has(['G40.0','G40.1','G40.2']),general=c.has(['G40.3','G40.4']);
  if(!((focal&&p.epilepsySituation!=='focal')||(general&&p.epilepsySituation!=='general')))check('seizure',['ep','epTx']);
 }
 if(id==='copd'&&['stable','post'].includes(p.copdPhase)&&!copdOverlap(c)&&
  (!p.saturation||!measurementError('saturation')&&targetNumber(p.saturation)>=92)){
  const {frequent,known}=copdExacerbations(p);
  if(p.copdSymptoms==='daily'||frequent)check('bronchodilator',['copdNo']);
  else if(known&&p.copdSymptoms==='occasional'&&p.copdTherapy==='initial')check('rescue',['copdNo']);
 }
 if((id==='af'||id==='stroke'&&p.strokeSituation==='af')&&c.af&&p.afState==='stable'&&p.afValve==='neither'&&p.afBleed==='none'&&
  ['parox','persistent','long','permanent'].includes(p.afCourse)&&!c.has(['I48.3','I48.4','I60','I61','I62'])&&
  !c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='K78'&&/flutter/i.test(d.text)&&!/flimmer/i.test(d.text))&&
  (!active.has('stroke')||p.strokeSituation==='af')&&!p.liver){
  const score=chaScore();
  if(score.complete&&score.score>=2&&(!active.has('stroke')||state.chaReview.stroke==='yes'))check('anticoagulant',id==='stroke'?['stroke','afGuide','afEsc']:['afGuide','afEsc']);
 }
 // Show the same review in both topics only for their documented overlap.
 if((id==='ckd'||id==='hypertension')&&active.has('ckd')&&p.ckdPhase==='stable'&&p.acrStatus==='verified'&&
  dm&&c.ht&&p.htCourse==='stable'&&!c.secondaryHt&&!c.hf&&p.stability==='stable'&&c.age<=80&&
  ['reference','high'].includes(bpAssessment()?.kind)&&egfr>=45&&p.urineBlood!=='pos'){
  const acr=targetNumber(p.uAkr),k=targetNumber(p.potassium);
  if(acr>=3&&acr<=30&&k>0&&k<4.5&&window.IMMLrpSignals.labValue(p.potassium,'potassium').state==='within'&&stage&&stageOk&&!active.has('orthostatic'))check('aceArb',['htAlbumin','kdigo24']);
 }
 extraListCheck(id,c,list,check);
 return checks;
}
// An unanswered plan is a question about the list, never a confirmed omission.
function treatmentPlanQuestion(r){
 if(!r)return '';
 const identified=r.status==='found',unclear=r.status==='uncertain';
 const planOnly=['heavyPeriods','liverCare','erection'].includes(r.key);
 const question=identified?'Gruppen finnes i listen. Avklar om den brukes for denne tilstanden.':
  unclear?'Mulig treff. Avklar form, indikasjon, pause og faktisk bruk.':
  planOnly?'Avklar først om dette er pasientens avtalte behandling.':
  r.infectionCourse?'Avklar om det faktisk er avtalt en kur og om den fortsatt pågår.':
  'Ingen sikkert gjenkjent behandling i denne gruppen. Er den vurdert, fravalgt eller gitt utenfor listen?';
 const heading=r.status==='review'&&!r.infectionCourse&&!planOnly?'Bør vurderes':'Utilstrekkelig grunnlag';
 return `<div class="therapy-state sectiongap" data-plan-question>
 <strong>${heading} · ${esc(r.title)}</strong>
 <p>${esc(question)}${r.names.length?' '+esc(r.names.join(' · ')):''}</p>
 <p>Under Behandlingssituasjon kan du avklare «${esc(r.plan)}». Uavklart plan gir ingen konklusjon om behandlingsmangel.</p>
 <p class="smalltext">${treatmentOverviewSourceLinks(r.refs)}</p></div>`;
}
function therapyLevel(r){
 if(r.status==='found')return 'found';
 if(r.status==='review')return r.plan?'gap':'consider';
 return 'unknown';
}
function therapyMissingContext(id,c){
 const topic=({'heart-failure':'hf','type-2-diabetes':'diabetes'})[id]||id;
 const fields=TREATMENT_CONTEXT_FIELDS[topic]||[];
 const situation=EXTRA_LIST_RULES[id]?.field||id+'Situation';
 const key=({hf:'hfCourse',diabetes:'dmCourse',asthma:'asPhase',copd:'copdPhase',af:'afState',
  coronary:'corCourse',lipids:'lipidPrevention',hypertension:'htCourse',ckd:'ckdPhase',reflux:'esophagitis'})[topic]||situation;
 const field=fields.find(f=>f[0]===key);
 if(!field||c.p[key]||!(EXTRA_LIST_RULES[id]||['hf','diabetes','asthma','copd','af','coronary','lipids','hypertension','ckd','reflux','stroke','pad','hypothyroid','gout','ironDef','vitaminDef','epilepsy','parkinson','adrenalCare'].includes(topic)))return '';
 return 'Utilstrekkelig grunnlag. Avklar «'+field[1]+'» under Behandlingssituasjon.';
}
function therapyComparisonHtml(checks,inventory=''){
 if(!checks.length)return '';
 const labels={pending:'Utilstrekkelig grunnlag · Samstemming gjenstår',found:'Registrert i bruk',uncertain:'Avklar preparat, form eller bruk',conflict:'Motstridende opplysninger'};
 const heading=r=>r.status==='review'?(r.plan?'Mulig behandlingsmangel':'Bør vurderes')+' · Ikke funnet i samstemt liste':labels[r.status];
 return `<section class="treatment-scope" data-therapy-comparison><h3>${icon('down')}Legemiddellisten mot behandlingsoversikten</h3>
 <p>Utvalgte grupper. Et treff sier ingenting om riktig dose eller indikasjon.</p>
 ${checks.some(r=>r.status==='pending')?'<p>Avklar faktisk bruk og fullfør Samstemmingssjekk før fravær vurderes.</p>':''}
 <div class="care-branches therapy-branches">${[...checks].sort((a,b)=>Number(b.status==='review')-Number(a.status==='review')).map(r=>`<div class="therapy-state sectiongap" data-therapy-status="${r.status}" data-level="${therapyLevel(r)}"><strong>${esc(r.title)}</strong><span class="therapy-outcome">${icon('arrow')}${heading(r)}</span>
 ${r.purpose?'<p>'+esc(r.purpose)+'. Avklar samlet indikasjon. Ett middel kan ha flere formål.</p>':''}
 ${r.caution?'<p>'+esc(r.caution)+'</p>':''}
 ${r.names.length?'<p class="therapy-names">'+esc(r.names.join(' · '))+'</p>':''}
 ${r.status==='found'?(r.infectionCourse?'<p>Antibiotikatreff alene bekrefter verken infeksjon, legemiddelvalg eller fullstendig kur.</p>':''):'<p>'+esc(r.advice)+'</p>'}</div>`).join('')}
 </div>
 ${checks.some(r=>r.status==='review')?'<p>Undersøk om behandlingen er vurdert, fravalgt, kontraindisert eller registrert utenfor listen. Drøft med lege før eventuell endring.</p>':''}
 ${inventory}<p class="smalltext">${treatmentOverviewSourceLinks(checks.flatMap(r=>r.refs))}</p></section>`;
}

// These FEST 7488 terms describe possible product uses, never a confirmed indication.
// Require both code and label so a catalog change cannot silently reassign a term.
const TOPIC_FEST_USES={
 "heart-failure":[["495","MOT HJERTESVIKT"]],
 "type-2-diabetes":[["335","MOT DIABETES"]],
 "hypertension":[["50","MOT HØYT BLODTRYKK"]],
 "lipids":[["1399","MOT HØYT KOLESTEROL"]],
 "af":[["1398","MOT ATRIEFLIMMER"],["494","MOT HJERTEFLIMMER"]],
 "coronary":[["205","MOT HJERTEKRAMPE"],["1440","MOT ANGINA"]],
 "asthma":[["230","MOT ASTMA"],["15","ASTMAMEDISIN"]],
 "copd":[["1395","MOT KOLS"]],
 "depression":[["330","MOT DEPRESJON"]],
 "anxiety":[["210","MOT ANGST OG URO"],["638","MOT PANIKKANGST"]],
 "arthrosis":[["1446","MOT ARTROSE"],["1375","MOT SLITASJEGIKT"]],
 "pain":[["730","MOT SMERTER"],["770","MOT STERKE SMERTER"],["1225","VED SMERTER"],["630","MOT NERVESMERTER"]],
 "reflux":[["82","MOT SURE OPPSTØT"],["669","MOT REFLUKSØSOFAGITT"]],
 "ckd":[["1462","MOT KRONISK NYRESYKDOM"]],
 "uti":[["840","MOT URINVEISINFEKSJON"]],
 "pneumonia":[["1366","MOT LUNGEBETENNELSE"]],
 "skinInfection":[["503","MOT HUDINFEKSJON"],["1384","MOT BRENNKOPPER"]],
 "airInfection":[["260","MOT BIHULEBETENNELSE"],["440","MOT HALSINFEKSJON"],["585","MOT LUFTVEISINFEKSJON"]],
 "stroke":[["1403","FOREBYGGER HJERNESLAG"]],
 "hypothyroid":[["575","MOT LAVT STOFFSKIFTE"]],
 "hyperthyroid":[["1436","MOT HØYT STOFFSKIFTE"]],
 "obesity":[["1463","MOT OVERVEKT"]],
 "gout":[["650","MOT PODAGRA"],["830","MOT URINSYREGIKT"],["1422","MOT AKUTT URINSYREGIKT"]],
 "boneLoss":[["235","MOT BENSKJØRHET"]],
 "arthritis":[["234","MOT BEKHTEREV"],["1393","MOT PSORIASISARTRITT"]],
 "rheumatoid":[["578","MOT LEDDGIKT"]],
 "constipation":[["412","MOT FORSTOPPELSE"],["1408","VED KRONISK FORSTOPPELSE"]],
 "diarrhea":[["340","MOT DIARÉ"]],
 "ulcer":[["590","MOT MAGESÅR"],["345","MOT DUODENALSÅR"]],
 "ibd":[["1363","MOT ULCERØS KOLITT"],["1418","MOT CROHNS SYKDOM"],["1461","MOT ULCERØS PROKTITT"]],
 "ironDef":[["1420","MOT JERNMANGEL"]],
 "vitaminDef":[["1415","MOT VITAMIN B-12-MANGEL"]],
 "chronicAnemia":[["199","MOT ANEMI/BLODMANGEL"]],
 "insomnia":[["1197","VED SØVNVANSKER"]],
 "bipolar":[["1450","MOT BIPOLAR LIDELSE"],["1451","MOT MANISKE EPISODER"]],
 "psychosis":[["656","MOT PSYKOSE"],["657","MOT SCHIZOFRENI"]],
 "adhd":[["1411","MOT ADHD"]],
 "dependence":[["1474","MOT OPIOIDAVHENGIGHET"],["1388","VED RØYKEAVVENNING"]],
 "migraine":[["610","MOT MIGRENE"],["100","FOREBYGGER MIGRENE"],["1194","VED MIGRENEANFALL"]],
 "epilepsy":[["370","MOT EPILEPSI"]],
 "parkinson":[["641","MOT PARKINSONS SYKDOM"]],
 "dementia":[["198","MOT ALZHEIMERS SYKDOM"],["328","MOT DEMENS"]],
 "neuralgia":[["630","MOT NERVESMERTER"]],
 "rhinitis":[["520","MOT HØYSNUE"]],
 "prostate":[["655","MOT PROSTATAPLAGER"]],
 "bladder":[["827","MOT URININKONTINENS"],["828","MOT URINLEKKASJE"],["1443","MOT OVERAKTIV URINBLÆRE"]],
 "erection":[["371","MOT EREKSJONSSVIKT"]],
 "eczema":[["350","MOT EKSEM"],["1401","MOT HÅNDEKSEM"],["1406","MOT ATOPISK EKSEM"],["1467","MOT ATOPISK DERMATITT"]],
 "psoriasis":[["660","MOT PSORIASIS"],["1396","MOT PLAKKPSORIASIS"]],
 "acne":[["180","MOT AKNE"],["570","MOT KVISER"]],
 "glaucoma":[["430","MOT GRØNN STÆR"]],
 "dryEye":[["1365","MOT TØRRE ØYNE"]],
 "liverCare":[["1372","MOT HEPATITT C"],["1381","MOT HEPATITT B"]],
 "menopause":[["480","MOT HETETOKTER"],["639","MOT OVERGANGSPLAGER"],["1210","MOT TØRRHET I SKJEDEN"]],
 "nausea":[["560","MOT KVALME"]],
 "edema":[["858","MOT ØDEM"]],
 "dizziness":[["800","MOT SVIMMELHET"]],
 "cough":[["500","MOT HOSTE"],["760","MOT STERK HOSTE"],["821","MOT TØRRHOSTE"]],
 "dyspnea":[["1200","MOT TUNG PUST"]]
};
function treatmentListLinks(id,c,list){
 const group=DIAGNOSIS_MEASUREMENTS.find(g=>g.id===({'heart-failure':'hf','type-2-diabetes':'diabetes'}[id]||id));
 const diagnoses=c.diagnoses.filter(d=>group&&measurementTopicMatches(d,group));
 const terms=TOPIC_FEST_USES[id]||[];
 const hits=[];
 for(const {m,product,used,codes} of list.medicines){
  const explicit=diagnoses.some(d=>m.diagnosisSystem===d.system&&m.diagnosisCode===d.code&&
    (d.system!=='ICPC-2'||!group.terms?.[d.code]||m.indication===d.text));
  const use=terms.find(([k,label])=>product?.uses?.includes(k)&&DATA.catalog.uses[k]===label);
  const diabetes=id==='type-2-diabetes'&&codes.some(k=>/^A10[AB]/.test(k));
  const inhaler=id==='copd'&&/^Inhalasjon/i.test(product?.form)&&codes.some(k=>/^R03(A[CKL]|BB)/.test(k));
  if(!explicit&&!use&&!diabetes&&!inhaler)continue;
  const match=explicit?'Registrert diagnosekode':diabetes?'Blodsukkersenkende gruppe':inhaler?'Inhalert bronkodilatator':'FEST · '+use[1].toLocaleLowerCase('nb');
  hits.push({match,groupMatch:diabetes||inhaler,name:product?.name||m.name||'Ukjent preparat',used,paused:['Pausert','Seponert'].includes(m.status)});
 }
 return hits;
}
function treatmentInventoryHtml(id,c,list,checks){
 const hits=treatmentListLinks(id,c,list),{p}=c;
 const unknown=list.medicines.some(r=>!r.product);
 const dm=id==='type-2-diabetes'&&c.type2&&!c.unclearType;
 const copd=id==='copd'&&['stable','post'].includes(p.copdPhase)&&!copdOverlap(c);
 const scoped=dm||copd;
 const noDrug=dm&&p.dmDrugNeed==='no';
 const contextOnly=['childCare','frailty','palliation','deprescribing'].includes(id);
 const matched=hits.map(h=>'<li>'+esc(h.name)+' · '+esc(h.match)+' · '+(h.paused?'pausert eller seponert':h.used?'registrert i bruk':'avklar faktisk bruk')+'</li>').join('');
 let info='',highlight=false;
 if(!checks.length){
  if(noDrug)info='Behov for blodsukkersenkende legemiddel er registrert som «Ikke aktuelt nå». Kontroller at planen fortsatt gjelder.';
  else if(scoped){
   if(!hits.some(h=>h.groupMatch)){
    info=unknown?'Uidentifiserte preparater i listen. Kontroller manuelt før fravær vurderes.':
     dm?'Ingen blodsukkersenkende legemidler gjenkjent i registrert liste.':'Ingen bronkodilaterende inhalator gjenkjent i registrert liste.';
    highlight=!unknown&&c.age>=18&&c.age<=120&&!c.pregnant;
   }
   if(!list.routine)info+=' Avklar pasientsituasjonen først. Her vises bare hva som er registrert.';
   else if(dm&&!p.dmDrugNeed)info+=' Avklar om levevanetiltak er tilstrekkelig, eller om legemiddelbehov er bekreftet. Sjekk HbA1c og individuelt mål. Velg «Behov for blodsukkersenkende legemiddel» under Behandlingssituasjon.';
   else if(dm)info+=' Avklar sykdomsforløp, nyrefunksjon og individuell behandlingsplan før vurdering av legemiddelvalg.';
   else if(p.saturation&&(measurementError('saturation')||targetNumber(p.saturation)<92))info+=' Avklar oksygenmetning og klinisk tilstand først. Vedlikeholdsbehandling er ikke vurdert.';
   else info+=' Avklar behovsmedisin, vedlikeholdsbehandling og forverringer siste 12 måneder.';
  }else if(!hits.length){
   info=TOPIC_FEST_USES[id]?'Ingen direkte kobling funnet via registrert diagnosekode eller valgte bruksområder i FEST.':'Ingen direkte kobling til registrert diagnosekode funnet.';
   if(contextOnly)info='Gjennomgå hele listen i lys av pasientens situasjon.';
   info+=' Kontroller indikasjoner og behandlingsplan manuelt. Ingen konklusjon om manglende behandling.';
  }
 }
 if(list.planQuestion)info='';
 else if(!checks.length&&list.routine&&!noDrug){
  const prompt=therapyMissingContext(id,c);
  if(prompt)info=(info?info+' ':'')+prompt;
 }
 const inventory=info?'<p class="'+(highlight?'notice ':'')+'sectiongap" data-list-note>'+esc(info.trim())+'</p>':'';
 const fullList=contextOnly&&list.medicines.length?'<details class="plan-details sectiongap" data-context-list><summary>Hele legemiddellisten ('+list.medicines.length+')</summary><ul>'+list.medicines.map(({m,product,used})=>'<li>'+esc(product?.name||m.name||'Ukjent preparat')+' · '+esc(['Pausert','Seponert'].includes(m.status)?m.status:used?'registrert i bruk':'avklar faktisk bruk')+'</li>').join('')+'</ul></details>':'';
 const summary=matched?'<details class="plan-details sectiongap"'+(!checks.length?' open':'')+'><summary>Koblinger i listen ('+hits.length+')</summary><ul>'+matched+'</ul><p class="hint">Et mulig bruksområde bekrefter ikke hvorfor preparatet brukes.</p></details>':'';
 const pending=!list.complete&&!checks.length?'<p class="hint">Samstemming gjenstår. Bekreft kilder og faktisk bruk før du vurderer fravær.</p>':'';
 return '<div data-list-inventory>'+treatmentPlanQuestion(list.planQuestion)+inventory+summary+fullList+pending+'</div>';
}
function treatmentFollowUpHtml(id,c,checks){
 const targets=[];
 if(['type1','type-2-diabetes','ckd','heart-failure'].includes(id)&&c.dm&&!c.unclearType)targets.push('hba1c');
 if(['lipids','coronary','pad','stroke'].includes(id))targets.push('ldl');
 const readings=targets.map(k=>targetReading(k)).filter(r=>r.status!=='missing');
 const ids=new Set(checks.flatMap(r=>r.medIds));
 const labs=ids.size?medicineMeasurementGroups().filter(g=>g.medicines.some(m=>ids.has(m.id))):[];
 if(!labs.length&&!readings.length)return '';
 const goal=readings.map(r=>'<p class="'+(['high','low'].includes(r.status)?'notice':'hint')+'">'+esc(r.message)+'</p>').join('');
 const notes=labs.map(g=>`<p><strong>${esc(g.title)}</strong> · ${esc(g.advice)}<br><span class="smalltext">${g.references.map(([title,url])=>external(url,title)).join(' · ')}</span></p>`).join('');
 return goal+(notes?'<details class="plan-details sectiongap" data-treatment-labs><summary>Prøver og oppfølging ved registrert bruk ('+labs.length+')</summary>'+notes+'</details>':'');
}
function treatmentListReview(id){
 const c=treatmentCaseContext(),list=treatmentMedicineList(),controls=[],comparison=[];
 const rows=treatmentCaseRows(id,controls,comparison,list,c);
 if(!rows.length)return {rows,controls,comparison,html:''};
 const inventory=treatmentInventoryHtml(id,c,list,comparison)+(list.routine?treatmentFollowUpHtml(id,c,comparison):'');
 const html=comparison.length?therapyComparisonHtml(comparison,inventory):
  '<section class="treatment-scope"><h3>Legemiddellisten</h3>'+inventory+'</section>';
 return {rows,controls,comparison,html,priority:!list.routine,planRefs:list.planQuestion?.refs||[]};
}
