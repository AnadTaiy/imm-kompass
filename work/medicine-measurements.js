/* Display only. Use the existing control's ingredient/form match and the selected
 * reporter's actual use. These groups never enter diagnosis or treatment routing. */
const MEDICINE_MEASUREMENTS={
 'lab-sglt':['Dapagliflozin / empagliflozin',[],['creatinine','egfr','bpSystolic'],'Kontroller nyrefunksjon, blodtrykk og væskestatus. Avklar faktisk indikasjon, kombinasjonspreparat og plan ved akutt sykdom.','dmKidney','sgKidney','dapagliflozin'],
 'lab-insulin':['Insulin',['glucose','glucoseTiming'],['hba1c'],'Se glukosemønster, måltider, hypoglykemier og individuelt HbA1c-mål i sammenheng. Kontroller injeksjons- eller pumpebruk.','insulin','diabetes'],
 'lab-su':['Sulfonylurea',['glucose','glucoseTiming'],['hba1c','creatinine','egfr'],'Avklar hypoglykemier, måltider, nyrefunksjon og individuelt HbA1c-mål.','diabetes','dmKidney'],
 'lab-prolia':['Denosumab · Prolia',['serumCalcium','vitD25'],['creatinine','egfr'],'Kontroller kalsium før hver dose. Avklar tilførsel av kalsium og vitamin D og behov for tettere oppfølging ved nedsatt nyrefunksjon.','proliaMonitor'],
 'mc-statin-monitor':['Statin',['alat','alatUpper','creatineKinase','ckUpper'],['ldl'],'Følg lipidrespons og ALAT. CK er aktuelt ved nye muskelsmerter eller svakhet.','htTargets','lipidSecondary'],
 'mc-raas-monitor':['ACE-hemmer / ARB',[],['bpSystolic','creatinine','egfr','potassium','sodium'],'Følg blodtrykk, nyrefunksjon, kalium og natrium ved oppstart og doseendring.','mcRaas'],
 'mc-arni-monitor':['Sakubitril / valsartan',[],['bpSystolic','creatinine','egfr','potassium'],'Avklar blodtrykk, kalium og nyrefunksjon.','mcArni'],
 'mc-finerenone-monitor':['Finerenon',[],['egfr','potassium'],'Følg kalium og eGFR etter indikasjonen og preparatomtalen.','mcFinerenone'],
 'mc-loop-monitor':['Furosemid / bumetanid',['magnesium'],['weight','bpSystolic','creatinine','egfr','potassium','sodium'],'Avklar væskestatus, vekt, blodtrykk, nyrefunksjon og elektrolytter.','mcLoop'],
 'mc-hctz-monitor':['Hydroklortiazid',['magnesium'],['bpSystolic','creatinine','egfr','potassium','sodium'],'Følg blodtrykk, nyrefunksjon og elektrolytter. Vurder magnesium ved risiko for tap.','mcThiazide'],
 'mc-spironolactone-monitor':['Spironolakton',[],['creatinine','egfr','potassium'],'Kontroller kalium og nyrefunksjon. Tilpass oppfølgingen til indikasjonen.','mcSpironolactone'],
 'mc-eplerenone-monitor':['Eplerenon',[],['creatinine','egfr','potassium'],'Kontroller kalium og nyrefunksjon ved oppstart og doseendring.','mcEplerenone'],
 'mc-doac-monitor':['DOAK',['hemoglobin','platelets','alat','bilirubin'],['creatinine','egfr','weight'],'Vurder blodstatus, blødning, lever- og nyrefunksjon. Bruk nyrekalkulatoren for CrCl etter Cockcroft–Gault og sjekk preparatomtalen.','mcDoac'],
 'mc-warfarin-monitor':['Warfarin',['inr'],[],'Sammenlign INR med pasientens avtalte mål for indikasjonen.','mcWarfarin'],
 'mc-metformin-b12':['Metformin',['vitB12'],['creatinine','egfr'],'Følg nyrefunksjon. Vurder B12 ved mistanke om mangel, for eksempel ved anemi eller nevropati, og ved økt risiko.','mcMetformin'],
 'mc-lithium-monitor':['Litium',['lithiumLevel','tsh','freeT4','serumCalcium'],['weight','creatinine','egfr','sodium','potassium'],'Kontroller prøvetidspunkt for S-litium, vanligvis 12 timer etter kveldsdosen. Følg nyre, elektrolytter, stoffskifte og kalsium.','mcLithium'],
 'mc-levothyroxine-use':['Levotyroksin',['tsh','freeT4'],[],'Avklar TSH og eventuelt fritt T4, tidspunkt for inntak, doseendring og biotin. Ved hypofysesykdom kreves særskilt tolkning.','mcLevothyroxine'],
 'mc-amiodarone-monitor':['Amiodaron',['tsh','freeT4','freeT3','alat','asat','magnesium'],['potassium','creatinine','egfr'],'Følg stoffskifte, lever, elektrolytter, puls og EKG. Avklar nye luftveissymptomer raskt.','cordarone','mcAmiodarone'],
 'mc-digoxin-monitor':['Digoksin',['digoxinLevel','digoxinSample','magnesium','serumCalcium'],['creatinine','egfr','potassium'],'Avklar puls, elektrolytter, nyrefunksjon og EKG ved mistanke om påvirkning. Konsentrasjon vurderes etter indikasjon og tid siden siste dose.','digoxin','mcDigoxin'],
 'mc-mtx-monitor':['Ukentlig metotreksat',['hemoglobin','leukocytes','neutrophils','platelets','alat','asat','albumin'],['creatinine','egfr'],'Bekreft ukentlig behandling ved inflammatorisk sykdom. Følg blodstatus, lever og nyrefunksjon etter spesialistens plan. Egne protokoller gjelder ved kreft.','mcMtx','mcMtxMonitor'],
 'mc-clozapine-safety':['Klozapin',['neutrophils'],[],'Kontroller absolutt nøytrofiltall etter gjeldende kontrollplan.','mcClozapineAnc'],
 'mc-ppi-review':['Langvarig PPI',['magnesium','vitB12'],[],'Vurder magnesium ved langvarig bruk, særlig sammen med diuretika eller digoksin. Vurder B12 ved symptomer eller risiko for mangel.','mcMg','mcB12'],
 'mc-steroid-bone':['Langvarig glukokortikoid',['glucose','glucoseTiming','boneDxa','vitD25'],['bpSystolic','weight','hba1c'],'Følg glukose, blodtrykk og vekt. Vurder bruddrisiko, behov for DXA og vitamin D-status.','mcSteroid','steroids'],
 'lab-psych':['Antipsykotika',['waistCm','hdl','triglycerides','prolactin'],['weight','bpSystolic','hba1c','ldl'],'Følg vekt, BMI, midjemål, blodtrykk, blodsukker og lipider. Vurder prolaktin etter preparat og symptomer. EKG ved kardiovaskulær risiko eller krav i preparatomtalen.','psych','psychLab'],
 'lab-carbamazepine':['Karbamazepin',['hemoglobin','leukocytes','platelets','alat','asat'],['sodium','creatinine','egfr'],'Avklar blodstatus, lever, nyrefunksjon og særlig natrium ved risiko for hyponatremi.','carbamazepine'],
 'lab-valproate':['Valproat',['hemoglobin','leukocytes','platelets','alat','asat','inr'],['weight'],'Avklar blodstatus, leverfunksjon og ved behov koagulasjon. Kontroller særskilte sikkerhetskrav ved graviditet og familieplanlegging.','valproate'],
 'lab-alendronate':['Alendronat',['serumCalcium','vitD25'],['creatinine','egfr'],'Avklar nyrefunksjon, kalsium og eventuell vitamin D-mangel før behandling.','alendronate','boneLabs'],
 'lab-aclasta':['Zoledronsyre · Aclasta',['serumCalcium','vitD25'],['weight','creatinine'],'Kontroller væskestatus og CrCl etter Cockcroft–Gault med faktisk vekt før hver dose. Avklar kalsium og vitamin D.','aclasta','boneLabs']
};
const MEDICINE_OPTIONAL_LABS={alatUpper:'ALAT · laboratoriets grense',ckUpper:'CK · laboratoriets grense',creatineKinase:'CK ved muskelsymptomer',vitB12:'B12 ved risiko eller symptomer',magnesium:'Magnesium ved behov'};
const MEASUREMENT_FIELDS_BY_KEY=new Map(REGISTERED_MEASUREMENTS.flatMap(g=>g.fields.map(item=>[item[0],item])));
const MEDICINE_LAB_SOURCES={
 proliaMonitor:['EMA – Prolia, punkt 4.4','https://www.ema.europa.eu/en/documents/product-information/prolia-epar-product-information_en.pdf#page=3'],
 glyxambiMonitor:['Felleskatalogen – Glyxambi','https://www.felleskatalogen.no/medisin/glyxambi-boehringer-ingelheim-643491'],
 lithiumPoison:['Giftinformasjonen – litium','https://www.helsebiblioteket.no/forgiftninger/legemidler/litium-behandlingsanbefaling-ved-forgiftning'],
 digoxinGuide:['Legemiddelhåndboka – digoksin','https://www.legemiddelhandboka.no/extended/virkestoff/digoksin'],
 mgRef:['Fürst – S-magnesium','https://furst.no/analyse-og-klinikk/alfabetisk-analyseliste/magnesium'],
 cordarone:['Felleskatalogen – Cordarone','https://www.felleskatalogen.no/medisin/cordarone-sanofi-aventis-547653'],
 digoxin:['Felleskatalogen – Digoxin Orifarm','https://www.felleskatalogen.no/ir/medisin/digoxin-orifarm-orifarm-healthcare-575240'],
 psych:['Helsedirektoratet – antipsykotika','https://www.helsedirektoratet.no/retningslinjer/psykoselidelser-behandling/behandling-med-legemidler'],
 carbamazepine:['NHS SPS – karbamazepin','https://sps.nhs.uk/monitorings/carbamazepine-monitoring/'],
 valproate:['Felleskatalogen – Orfiril','https://www.felleskatalogen.no/medisin/orfiril-orfiril-retard-orfiril-long-desitin-562472'],
 steroids:['NHS SPS – kortikosteroider','https://sps.nhs.uk/monitorings/corticosteroids-monitoring/'],
 alendronate:['Felleskatalogen – Fosamax','https://www.felleskatalogen.no/medisin/fosamax-organon-559391'],
 aclasta:['EMA – Aclasta, punkt 4.2 og 4.4','https://www.ema.europa.eu/en/documents/product-information/aclasta-epar-product-information_en.pdf']
};
function medicineLabSource(key){
 const topic=TREATMENT_OVERVIEW_SOURCES[key];
 return topic?[topic.title,topic.url]:MEDICINE_LAB_SOURCES[key]||window.IMMMedicineChecks.sources[key];
}
const LAB_ORAL=/^(?:[a-zæøå]*tablett|[a-zæøå]*kapsel)(?:,| |$)/i;
const LAB_PSYCH=['N05AH02','N05AH03','N05AH04','N05AX08','N05AX12','N05AX13','N05AD01','N05AE04','N05AE05'];
function medicineMeasurementGroups(){
 const age=targetNumber(state.profile.age);
 if(!state.meds.length||age===null||age<18||age>120)return [];
 const matches=new Map(),findings=lrpSignalFindings();
 for(const m of state.meds){
  const product=currentMedicineProduct(m);
  if(!product)continue;
  const {atc,form,name}=product;
  const oral=LAB_ORAL.test(form)&&!/vaginal|rektal|inhal|sublingval|bukkal/i.test(form);
  function add(id,f){
   if(!matches.has(id)){
    const [title,keys,shared,advice,...refs]=MEDICINE_MEASUREMENTS[id];
    if(id==='mc-lithium-monitor')refs.unshift('mcLithiumNorway');
    matches.set(id,{id,title,fields:keys.map(k=>MEASUREMENT_FIELDS_BY_KEY.get(k)),shared,advice,
     references:refs.map(medicineLabSource),ecg:['mc-amiodarone-monitor','mc-digoxin-monitor','lab-psych'].includes(id),
     pulse:['mc-amiodarone-monitor','mc-digoxin-monitor','lab-psych'].includes(id),medicines:[]});
   }
   const group=matches.get(id);
   if(!group.medicines.some(r=>r.id===m.id))group.medicines.push({id:m.id,name,key:f?controlKey(lrpSignalLabels[f.kind],f.rule,f.medIds):''});
  }
  if(/^A10A/.test(atc)&&/^Injeksjon/i.test(form))add('lab-insulin');
  if(atc==='M05BX04'&&/^Prolia\b/i.test(name)&&/^Injeksjon/i.test(form))add('lab-prolia');
  if(LAB_PSYCH.includes(atc)&&/^Depotinjeksjon/i.test(form))add('lab-psych');
  if(atc==='M05BA08'&&/^Aclasta\b/i.test(name)&&/^Infusjonsvæske/i.test(form))add('lab-aclasta');
  if(oral){
   const codes=window.IMMLrpSignals.codes(m,lrpSignalIndex);
   if(codes.some(k=>/^A10BK0[13]$/.test(k))){
    add('lab-sglt');
    const refs=matches.get('lab-sglt').references;
    if(atc==='A10BD19'&&!refs.includes(MEDICINE_LAB_SOURCES.glyxambiMonitor))refs.push(medicineLabSource('glyxambiMonitor'));
   }
   if(codes.some(k=>/^A10BB/.test(k)))add('lab-su');
   if(LAB_PSYCH.includes(atc))add('lab-psych');
   if(atc==='N03AF01')add('lab-carbamazepine');
   if(atc==='N03AG01')add('lab-valproate');
   if(atc==='M05BA04')add('lab-alendronate');
  }
  for(const f of findings){
   if(f.medIds[0]!==m.id||!Object.hasOwn(MEDICINE_MEASUREMENTS,f.rule))continue;
   if(f.rule==='mc-mtx-monitor'){
    if(atc!=='L04AX03'||!oral&&!/^Injeksjonsvæske/i.test(form)||!window.IMMMedicineChecks.weekly({actualDose:actualUse(m).dose}))continue;
   }else if(!oral)continue;
   if(atc==='C09DX04'&&f.rule==='mc-raas-monitor')continue;
   if(f.rule==='mc-ppi-review'&&!(targetNumber(m.durationWeeks)>=13))continue;
   add(f.rule,f);
  }
 }
 return [...matches.values()];
}
function patientMeasurementGroups(){return measurementGroups().concat(medicineMeasurementGroups());}
// Results are tied to the selected reporter and the same product/form filters as the fields.
function medicineResultRecords(groups){
 const out=[],p=state.profile,read=k=>targetNumber(p[k]);
 function add(group,ruleId,title,keys,detail,refs){
  const links=refs.map(medicineLabSource).map(([label,url])=>({label,url}));
  out.push(controlRecord({group:'Legemiddel–prøvesvar',ruleId,medIds:group.medicines.map(m=>m.id),title,
   evidence:detail+' Bekreft prøvetidspunkt, enhet og faktisk bruk. Ingen dose endres automatisk.',
   data:controlProfile(['age',...keys]),rule:{ruleId},links}));
 }
 const format=k=>String(p[k]).trim().replace('.',',');
 for(const g of groups){
  if(g.id==='mc-statin-monitor'){
   for(const [k,upper,label,multiple,advice] of [
    ['alat','alatUpper','ALAT',3,'Avklar utvikling, gjentatt prøve og andre leverårsaker med lege. Ett svar viser ikke vedvarende stigning.'],
    ['creatineKinase','ckUpper','CK',5,'Kontakt lege raskt for vurdering. Avklar muskelsmerter, svakhet, mørk urin, nyrefunksjon og nylig hard trening.']
   ]){
    if(read(upper)>0&&read(k)>multiple*read(upper))add(g,'result-statin-'+k,label+' over '+multiple+' ganger øvre grense ved statinbruk',[k,upper],
     label+' '+format(k)+' U/L. Oppgitt øvre referansegrense '+format(upper)+' U/L. '+advice,['lipidSecondary']);
   }
  }
  if(g.id==='mc-lithium-monitor'&&read('lithiumLevel')>=1.5)add(g,'result-lithium','Mulig litiumforgiftning · avklar straks',['lithiumLevel'],
   'S-litium '+format('lithiumLevel')+' mmol/L. Kontakt lege straks for akutt vurdering. Avklar symptomer, væsketap, nyrefunksjon, interaksjoner og tid etter siste dose. Forgiftning kan også forekomme ved lavere nivåer.',['lithiumPoison','mcLithium']);
  if(g.id==='mc-digoxin-monitor'&&p.digoxinSample==='maintenance'&&read('digoxinLevel')>1.2)add(g,'result-digoxin','Digoksin over vanlig referanseområde',['digoxinLevel','digoxinSample'],
   'S-digoksin '+format('digoxinLevel')+' nmol/L. Legemiddelhåndboka angir vanligvis 0,6–1,2 nmol/L. Kontroller individuelt mål, puls, EKG, nyre og elektrolytter med lege. Ved mulig forgiftning trengs akutt vurdering uavhengig av nivå.',['digoxinGuide','digoxin']);
  if(['mc-ppi-review','mc-digoxin-monitor'].includes(g.id)&&read('magnesium')>0&&read('magnesium')<0.71){
   const dig=g.id==='mc-digoxin-monitor';
   add(g,dig?'result-digoxin-mg':'result-ppi-mg','Lavt magnesium ved '+(dig?'digoksinbruk':'langvarig PPI-bruk'),['magnesium'],
    'Magnesium '+format('magnesium')+' mmol/L er under Fürsts nedre referansegrense (0,71 mmol/L). Sjekk lokalt referanseområde. '+
    (dig?'Økt risiko for arytmi. Avklar symptomer, EKG, kalium og nyrefunksjon raskt med lege.':'Langvarig syrehemming kan bidra. Avklar andre årsaker, symptomer, indikasjon og videre kontroll.'),
    [dig?'digoxin':'mcMg','mgLow','mgRef']);
  }
 }
 return out;
}
const MEDICINE_RESULT_FIELDS=['alat','alatUpper','creatineKinase','ckUpper','magnesium','lithiumLevel','digoxinLevel','digoxinSample'];
function medicineResultButtons(groups){
 return medicineResultRecords(groups).map(c=>`<div class="notice sectiongap"><strong>${esc(c.title)}</strong><p>${esc(lrpMedNames(c).join(' · '))}</p><button type="button" class="small" data-action="control-open" data-key="${esc(c.key)}">Vis kontroll og kilder</button></div>`).join('');
}
function medicineMeasurementGuide(groups){
 const meds=groups.filter(g=>g.medicines);
 if(!meds.length)return '';
 return `<div data-medicine-results aria-live="polite">${medicineResultButtons(meds)}</div><details class="plan-details sectiongap" data-ui-key="medicine-labs"><summary>Prøver ved legemiddelbruk · ${meds.length} ${meds.length===1?'gruppe':'grupper'}</summary>
 <p class="hint sectiongap">Prøvene er knyttet til oppgitt faktisk bruk. Avklar indikasjon, tidspunkt og behov for kontroll. Et tomt felt betyr at verdien er ukjent.</p>
 ${meds.map(g=>`<div class="sectiongap"><strong>${esc(g.title)}</strong><p>${esc(g.advice)}</p>
 <p class="hint">${g.references.map(([label,url])=>external(url,label)).join(' · ')}</p>
 <div class="actions sectiongap">${g.medicines.map(m=>m.key?`<button type="button" class="small" data-action="control-open" data-key="${esc(m.key)}">Legemiddelkontroll · ${esc(m.name)}</button>`:esc(m.name)).join(' · ')}</div></div>`).join('')}</details>`;
}
