/* Short, source-linked reviews. A code opens the topic. A documented clinical
 * situation, never the presence of a medicine, selects the applicable card. */
const REVIEW_GROUPS=[];
const REVIEW_BOUNDS={};
function registerReviewSources(entries){
 for(const [id,title,url,version=title] of entries){
  if(Object.hasOwn(TREATMENT_OVERVIEW_SOURCES,id))throw Error('Duplicate treatment reference '+id);
  const host=new URL(url).hostname.replace(/^www\./,'');
  const owner={'helsedirektoratet.no':'Helsedirektoratet','helsenorge.no':'Helsenorge','nice.org.uk':'NICE','nhs.uk':'NHS','nephro.no':'Norsk nyremedisinsk forening','ab.metodebok.no':'Metodebok','felleskatalogen.no':'Felleskatalogen','legemiddelhandboka.no':'Legemiddelhåndboka'}[host]||host;
  TREATMENT_OVERVIEW_SOURCES[id]={title:owner+' – '+title,url,version,checkedAt:'2026-12-12'};
 }
}
function reviewNumber(key,label,max=null,hint=''){
 if(max!==null)REVIEW_BOUNDS[key]=max;
 return [key,label,'decimal',hint];
}
function reviewSelect(key,label,...options){
 return [key,label,'select','',{options:[['','Uavklart'],...options]}];
}
const REVIEW_LABS={
 hb:['hemoglobin','Hemoglobin (g/dL)','decimal'],plt:['platelets','Trombocytter (10⁹/L)','decimal'],
 wbc:reviewNumber('leukocytes','Leukocytter (10⁹/L)'),crp:reviewNumber('crp','CRP (mg/L)'),
 tsh:['tsh','TSH (mIE/L)','decimal'],ft4:reviewNumber('freeT4','Fritt T4 (pmol/L)'),
 alat:['alat','ALAT (U/L)','decimal'],ca:['serumCalcium','Totalkalsium (mmol/L)','decimal','Ikke ionisert kalsium.'],
 vitD:reviewNumber('vitD25','25-OH-vitamin D (nmol/L)'),b12:['vitB12','Total B12 (pmol/L)','decimal'],
 ferr:['ferritin','Ferritin (µg/L)','decimal'],fol:reviewNumber('folate','Folat (nmol/L)'),
 albumin:reviewNumber('albumin','Albumin (g/L)'),temp:reviewNumber('temperature','Temperatur (°C)'),
 resp:reviewNumber('respRate','Respirasjonsfrekvens per minutt'),sat:['saturation','SpO₂ (%)','decimal'],
 glucose:['glucose','Glukose (mmol/L)','decimal'],pain:['painNrs','Annen smerte nå (NRS 0–10)','decimal'],
 smoke:AIRWAY_FIELDS.find(([k])=>k==='smoking')
};
const REVIEW_RENAL=['egfr','creatinine'], REVIEW_BP=['bpSystolic'], REVIEW_METABOLIC=['weight','bpSystolic','ldl','hba1c'];
function reviewBranch(id,label,advice,only=[]){return {id,label,advice,only};}
function reviewLink(topics,text,...refs){return {topics,text,refs};}
function reviewChoiceMismatch(group,c,choice){
 const matches=c.diagnoses.filter(d=>measurementTopicMatches(d,group));
 const relevant=group.branches.filter(b=>b.only.length&&matches.some(d=>diagnosisMatches(d,b.only,b.only)));
 return group.branches.some(b=>b.id===choice&&b.only.length)&&relevant.length>0&&!relevant.some(b=>b.id===choice);
}
function registerReview({id,title,area,icd,icpc=[],terms={},fields,shared=[],refs,goal,boundary,branches,links=[],related=[],extra=[],check,urgent,special=false,when,scope,place=false,ecg=false,pulse=false}){
 const key=id+'Situation';
 const group={id,title,icd,icpc,terms,special,when,shared,ecg,pulse,urgent,place,key,branches,refs,area,
  fields:fields.map(f=>typeof f==='string'?REVIEW_LABS[f]:f),sources:overviewSources(...refs)};
 TREATMENT_CONTEXT_FIELDS[id]=[[key,'Aktuell situasjon',branches.map(b=>[b.id,b.label])],...extra];
 group.assess=(c,add)=>{
  const chosen=branches.find(b=>b.id===c.p[key]);
  const mismatch=reviewChoiceMismatch(group,c,chosen?.id);
  if(place){
   const site=c.p[id+'Place'],append=add,guide=infectionGuide(id,chosen?.id,site);
   add=(heading,text,ids)=>append(heading,text,ids===refs&&chosen&&site?(guide?[guide]:[]):ids.filter(k=>infectionSourceMatches(k,site)));
  }
  if(id==='bladder'&&c.p.sex!=='female'){
   const append=add;
   add=(heading,text,ids)=>append(heading,text,ids.filter(k=>k!=='stress'&&k!=='incont'));
  }
  if(check?.(c,add,chosen))return;
  if(mismatch)add('Avklar kode og valgt situasjon','Valget samsvarer ikke med registrert undergruppe. Kontroller hvilken opplysning som er aktuell.',refs);
  else if(!chosen)add('Avklar situasjonen',boundary+' Velg dokumentert situasjon under «Behandlingssituasjon · '+title+'».',refs);
  else if(place)infectionReview(c,add,group,chosen);
  else add(chosen.label,chosen.advice,chosen.refs||refs);
  add('Mål og oppfølging',goal,!mismatch&&chosen?.refs||refs);
  for(const {topics,text,refs:sources} of links){
   const active=topics.filter(t=>c.active.has(t)&&(!place||t!=='copd'||infectionCopdConfirmed(c)));
   if(active.length)add(DIAGNOSIS_MEASUREMENTS.filter(g=>active.includes(g.id)).map(g=>g.title).join(' · '),text,sources);
  }
 };
 REVIEW_GROUPS.push(group);
 const sources=[...new Set([...refs,...links.flatMap(l=>l.refs)])];
 TREATMENT_OVERVIEWS.push({id,title,area,version:'1',checkedAt:'2026-12-12',scope:scope||'Voksne · '+title,boundary,introduction:goal,
  rows:branches.map(b=>overviewCard(id+'-'+b.id,b.label,b.advice,b.purpose||goal,b.question||boundary,...(b.refs||refs))),
  combined:{title:'Ved tilleggssykdom',paragraphs:links.length?links.map(l=>l.text):[boundary],sources},
  related,considerations:[boundary],sources:refs});
}
function reviewUrgency(c,add){
 if(c.active.has('anaphylaxis')&&!c.p.anaphylaxisSituation)add('Avklar om reaksjonen pågår',ANAPHYLAXIS_HELP+' En historisk kode alene betyr ikke at reaksjonen pågår.', ['ana']);
 if(c.active.has('hives')&&c.p.angioSigns==='airway')add('Mulig anafylaksi',ANAPHYLAXIS_HELP,['ana']);
 if(c.active.has('hypoglycemia')&&c.p.hypoContact==='unsafe'&&!['now','past'].includes(c.p.hypoglycemiaSituation))add('Avklar bevissthet og svelging','Ved mulig pågående alvorlig føling med nedsatt bevissthet eller utrygg svelging, ring 113. Ikke gi mat eller drikke ved utrygg svelging.',['lowGlucose']);
 for(const g of REVIEW_GROUPS)if(g.place&&c.active.has(g.id)&&c.p[g.id+'Safety']==='acute'){
  const site=c.p[g.id+'Place'];
  add('Alvorlig infeksjon',AB_DANGER,['abEarly','abSepsis','sepsis'].filter(k=>infectionSourceMatches(k,site)));
  break;
 }
 for(const g of REVIEW_GROUPS)if(c.active.has(g.id)&&g.urgent){
  const msg=g.urgent[c.p[g.key]];
  if(msg)add(g.title+' · rask avklaring',msg,g.refs);
 }
}
