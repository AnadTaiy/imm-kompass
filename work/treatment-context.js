/* Scoped reading aid opened from a registered diagnosis. Selected comparisons run only after the safety gates. */
const TREATMENT_CONTEXT_FIELDS={
 copd:[
  ['copdPhase','KOLS-situasjon',[['suspected','Under utredning'],['stable','Spirometribekreftet KOLS i stabil fase'],['acute','Forverring nå'],['post','Bekreftet KOLS, stabil etter forverring']]],
  ['copdSymptoms','Symptomer i stabil fase',[['occasional','Av og til'],['daily','Daglig']]],
  ['copdTherapy','Vedlikeholdsbehandling',[['initial','Har ikke brukt vedlikeholdsbehandling'],['one','LAMA eller LABA alene'],['dual','LAMA og LABA'],['ics','ICS-holdig kombinasjon'],['other','Annen eller tidligere behandling']]],
  ['eosPhase','Eosinofilprøve tatt i stabil fase',[['yes','Ja'],['no','Nei']]]
 ],
 asthma:[
  ['asPhase','Astmasituasjon',[['suspected','Diagnose under utredning'],['stable','Bekreftet astma, stabil fase'],['acute','Anfall eller tydelig forverring nå'],['post','Stabil oppfølging etter anfall']]],
  ['asControl','Vurdert symptomkontroll siste fire uker',[['good','God'],['partial','Delvis'],['poor','Ukontrollert']]],
  ['asRegimen','Faktisk inhalasjonsbehandling',[['saba','Bare SABA ved behov'],['air','Bare ICS/formoterol ved behov'],['mart','ICS/formoterol fast og ved behov (MART)'],['regular','Annen fast ICS-holdig behandling'],['high','Høydose ICS/LABA'],['noics','LABA eller LAMA uten ICS']]],
  ['asAttack','Alvorlig anfall siste 12 måneder',[['yes','Ja'],['no','Nei']]]
 ],
 coronary:[
  ['corCourse','Koronarsykdom nå',[['stable','Bekreftet stabil'],['post','Stabil oppfølging etter hendelse'],['acute','Mistanke om akutt koronarsyndrom']]],
  ['corMechanism','Dokumentert mekanisme',[['plaque','Aterosklerotisk koronarsykdom'],['spasm','Koronarspasme'],['micro','Mikrovaskulær angina'],['type2','Type 2-infarkt']]],
  ['corSymptoms','Anginaplager',[['effort','Stabile anstrengelsesplager'],['none','Ingen aktuelle plager'],['new','Nye eller tiltagende plager i hvile']]],
  ['corProcedure','Hendelse eller inngrep',[['acs','Nylig aterotrombotisk AKS, med eller uten PCI'],['pci','Nylig planlagt PCI'],['cabg','Bypassoperasjon'],['remote','Mer enn ett år siden hendelse eller PCI'],['none','Ingen av disse']]],
  ['corOac','Indikasjon for langvarig antikoagulasjon',[['yes','Bekreftet'],['no','Avkreftet']]]
 ],
 af:[
  ['afCourse','Rytme og forløp',[['first','Først diagnostisert atrieflimmer'],['parox','Paroksysmal atrieflimmer'],['persistent','Persisterende atrieflimmer'],['long','Langvarig persisterende atrieflimmer'],['permanent','Permanent atrieflimmer'],['flutter','Atrieflutter'],['device','Kun apparatregistrerte episoder']]],
  ['afState','Situasjon nå',[['stable','Stabil'],['unstable','Ny alvorlig påvirkning eller ustabilitet']]],
  ['afValve','Klaffeforhold',[['mechanical','Mekanisk klaff'],['stenosis','Moderat eller alvorlig mitralstenose'],['neither','Ingen av disse er påvist']]],
  ['afBleed','Blødning',[['active','Pågående alvorlig blødning'],['prior','Tidligere relevant blødning'],['none','Ingen kjent blødning']]]
 ],
 lipids:[
  ['lipidPrevention','Forebyggingsformål',[['primary','Primær · ingen kjent aterosklerotisk sykdom'],['secondary','Sekundær · bekreftet aterosklerotisk sykdom']]],
  ['lipidFamily','Arvelig lipidforstyrrelse',[['suspected','Mistenkt eller under utredning'],['none','Ingen kjent mistanke']]],
  ['statinTolerance','Statintoleranse',[['limited','Mulig intoleranse'],['tolerated','Tolerert behandling']]]
 ],
 hf:[
  ['hfCourse','Hjertesvikt nå',[['stable','Stabil, symptomatisk kronisk'],['acute','Akutt eller forverret'],['other','Annet forløp']]],
  ['hfHistory','Dokumentert EF-forløp',[['improved','Bedret etter redusert EF'],['preserved','Bekreftet HFpEF uten tidligere redusert EF'],['other','Annet dokumentert forløp']]],
  ['hfFluid','Væskestatus',[['congested','Stuvning'],['dry','Mulig væskemangel'],['neutral','Ingen tegn til stuvning']]]
 ],
 diabetes:[
  ['dmCourse','Diabetessituasjon',[['stable','Stabil oppfølging'],['acute','Akutt sykdom eller dehydrering']]],
  ['dmDrugNeed','Behov for blodsukkersenkende legemiddel ved type 2',[['yes','Behov bekreftet'],['no','Ikke aktuelt nå']]],
  ['dmHypo','Risiko for hypoglykemi',[['high','Økt risiko eller gjentatte episoder'],['usual','Ingen kjent økt risiko']]],
  ['dmWeight','Vekthensyn',[['loss','Vektreduksjon er et avtalt mål'],['avoid','Unngå ytterligere vekttap'],['neutral','Ingen særskilte vekthensyn']]]
 ],
 hypertension:[
  ['htCourse','Blodtrykkssituasjon',[['stable','Bekreftet, stabil hypertensjon'],['secondary','Mulig sekundær årsak'],['resistant','Mulig behandlingsresistens'],['acute','Mistanke om akutt organskade']]]
 ]
};
function treatmentContextBlank(){
 return Object.fromEntries(Object.values(TREATMENT_CONTEXT_FIELDS).flat().map(([key])=>[key,'']));
}
function contextFieldsHtml(group){
 const fields=TREATMENT_CONTEXT_FIELDS[group.id]?.filter(([key])=>key!=='dmDrugNeed'||patientDiagnoses().some(d=>diagnosisMatches(d,['E11'],['T90']))&&!treatmentCaseContext().unclearType);
 if(!fields)return '';
 return `<details class="plan-details sectiongap" data-ui-key="treatment-context:${group.id}"><summary>Behandlingssituasjon · ${esc(group.title)}</summary>
 <p class="hint sectiongap">Velg dokumenterte opplysninger. Åpne behandlingsoversikten ved diagnosen for å se relevante hensyn.</p>
 <div class="formgrid three sectiongap">${fields.map(([key,label,choices])=>listPlanField(group.id,key,field(label,'profile.'+key,'select','',{options:[['','Uavklart'],...choices]}))).join('')}</div></details>`;
}
function treatmentCaseContext(){
 const diagnoses=patientDiagnoses().filter(d=>lrpSignalDiagnosisCodes.has(d.system+':'+d.code));
 const has=(icd,icpc=[])=>diagnoses.some(d=>diagnosisMatches(d,icd,icpc));
 const active=new Set(measurementGroups().map(g=>g.id));
 const p=state.profile;
 const type1=has(['E10'],['T89']),type2=has(['E11'],['T90']);
 return {p,has,diagnoses,active,asthma:active.has('asthma'),copd:active.has('copd'),af:active.has('af'),coronary:active.has('coronary'),lipids:active.has('lipids'),age:targetNumber(p.age),hf:active.has('hf'),dm:active.has('diabetes'),ht:active.has('hypertension'),
  secondaryHt:has(['I15'])||diagnoses.some(d=>measurementTopicMatches(d,{icd:[],icpc:['K87'],terms:{K87:/sekundær|renovaskulær/i}})),
  type1,type2,unclearType:type1&&type2||has(['E12','E13','E14'])||diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='T90'&&/uspesifisert|underernæringsrelatert|annen spesifisert|mellitus INA/i.test(d.text)),
  renal:active.has('ckd')||has(['N18','I12','I13','E10.2','E11.2','E12.2','E13.2','E14.2']),
  vascular:has(['I20','I21','I22','I25','I63','I69.3','I70'],['K74','K75','K76']),
  pregnant:p.pregnant||active.has('pregnancy')||has(['O10','O11','O12','O13','O14','O15','O16','O24'])};
}
// Use exactly the case gates and statuses behind the dialog. No inference from
// a diagnosis, free text, an unanswered plan or lack of a FEST link alone.
function treatmentButtonSignal(id,c,list){
 const checks=[];
 treatmentCaseRows(id,null,checks,list,c);
 if(!list.routine||!checks.length)return null;
 const review=checks.filter(r=>r.status==='review');
 if(list.complete&&review.length)return {level:'review',label:'Ikke i listen',detail:'Ikke funnet i samstemt liste. Vurder '+review.map(r=>r.title).join(', ')+'. Avklar årsak før eventuell endring.'};
 if(checks.some(r=>r.status==='conflict'))return {level:'clarify',label:'Avklar opplysninger',detail:'Opplysningene om behandlingen og listen stemmer ikke overens.'};
 if(checks.some(r=>r.status==='uncertain'&&r.names.length))return {level:'clarify',label:'Avklar bruk',detail:'Mulig treff. Avklar preparat, form, indikasjon og faktisk bruk.'};
 if(checks.some(r=>r.status==='pending')&&list.medicines.length)return {level:'pending',label:'Samstem listen',detail:'Listen er uavklart. Fravær kan ikke vurderes ennå.'};
 return null;
}
let treatmentButtonFrame;
function refreshTreatmentButtons(){
 const buttons=document.querySelectorAll('#main [data-case-overview]');
 if(!buttons.length)return;
 const c=treatmentCaseContext(),base=treatmentMedicineList(),signals=new Map();
 for(const b of buttons){
  const id=b.dataset.overview;
  if(!signals.has(id))signals.set(id,treatmentButtonSignal(id,c,{...base}));
  const signal=signals.get(id);
  if((b.title||'')===(signal?.detail||''))continue;
  b.querySelector('.case-signal')?.remove();
  b.setAttribute('aria-label',b.dataset.label+(signal?' · '+signal.detail:''));
  if(signal){
   b.dataset.signal=signal.level;b.title=signal.detail;
   const note=document.createElement('span');
   note.className='case-signal';note.textContent=signal.label;b.append(note);
  }else{delete b.dataset.signal;b.removeAttribute('title');}
 }
}
function scheduleTreatmentButtons(){
 if(treatmentButtonFrame)return;
 treatmentButtonFrame=requestAnimationFrame(()=>{treatmentButtonFrame=null;refreshTreatmentButtons();});
}
function caseTopicButton(topic,label='Behandlingsoversikt'){
 return `<button type="button" class="small" data-action="treatment-overview" data-overview="${esc(topic)}" data-case-overview="true" data-label="${esc(label+' – '+(treatmentOverview(topic)?.title||'Diabetes'))}" aria-label="${esc(label+' – '+(treatmentOverview(topic)?.title||'Diabetes'))}">${esc(label)}</button>`;
}
function heartFailureCase(c,add){
 const {p}=c,ef=targetNumber(p.lvef);
 const avoidSglt=c.dm&&(c.type1||c.unclearType);
 if(p.hfCourse!=='stable'){
  add('Avklar hjertesviktforløpet','Velg behandlingssituasjon under «Symptomer og laboratoriefunn». Bekreft om det gjelder stabil, symptomatisk kronisk hjertesvikt, akutt forverring eller et annet forløp. Avklar EF og tidligere ekkofunn før valg av behandlingsgruppe.',['hf','hfCurrent']);
 }else if(ef===null||ef<=0||ef>100){
  add('EF må avklares','Kontroller venstre ventrikkels EF i undersøkelsessvaret. Symptomer, tidligere forløp og ekkofunn må vurderes samlet.',['hfCurrent']);
 }else if(p.hfHistory==='improved'&&ef<=40){
  add('Avklar tidligere og aktuell EF','Kontroller måletidspunkt og tidligere EF før forløpet tolkes som bedret.',['hfCurrent']);
 }else if(p.hfHistory==='improved'){
  add('Tidligere redusert EF med bedring','Sammenhold tidligere EF, nåværende EF og årsaken til bedringen. Revurder videreføring av prognosebehandling med behandlende lege. En bedret EF alene er ikke grunn til seponering eller omklassifisering til HFpEF.',['hf','hfCurrent']);
 }else if(p.hfHistory==='preserved'&&ef<50){
  add('Motstridende EF-opplysninger','Registrert EF er under 50 % og det er valgt HFpEF. Kontroller dato, ekkofunn og tidligere forløp før du bruker en behandlingsoversikt.',['hfCurrent']);
 }else if(ef>=50&&p.hfHistory!=='preserved'){
  add('EF ≥ 50 % · avklar tidligere forløp','Bekreft om HFpEF er dokumentert med symptomer eller tegn og objektive hjertefunn. Undersøk om EF tidligere var redusert. EF alene bekrefter ikke HFpEF.',['hfCurrent']);
 }else{
  const shared=avoidSglt?'Avklar diabetestype og preparatets begrensninger før SGLT2-hemming vurderes.':'Undersøk om SGLT2-hemmer med hjertesviktindikasjon er vurdert.';
  if(ef<50){
   const distinction=ef>40?'Den norske veilederen fra 2024 omtaler dette området som lett til moderat redusert EF. ESC 2026 inkluderer symptomatisk hjertesvikt med EF under 50 % i HFrEF. Dokumentasjonen varierer med EF og preparat. ':'';
   add(ef<=40?'Stabil symptomatisk hjertesvikt · EF ≤ 40 %':'Stabil symptomatisk hjertesvikt · EF over 40 og under 50 %',
    distinction+'Gjennomgå hemming av renin-angiotensinsystemet (ACE-hemmer, ARNI eller eventuelt ARB), betablokker og mineralokortikoidreseptorantagonist (MRA). '+shared+' Avklar toleranse, blodtrykk, puls, kalium og nyrefunksjon.',['hf','hfCurrent']);
  }else{
   add('Dokumentert HFpEF · EF ≥ 50 %',shared+' Vurder også MRA etter ESC 2026 med kontroll av preparatets indikasjon, kalium og nyrefunksjon. Behandle tilleggssykdommer som hypertensjon og atrieflimmer.',['hf','hfCurrent']);
  }
 }
 if(p.hfCourse!=='stable')return;
 if(p.hfFluid==='congested')add('Stuvning','Slyngediuretikum kan lindre symptomer ved væskeopphopning. Følg vekt, symptomer, nyrefunksjon og elektrolytter.',['hf']);
 else if(p.hfFluid==='dry')add('Mulig væskemangel','Avklar væskeinntak, blodtrykk, nyrefunksjon og faktisk bruk av vanndrivende legemidler før videre vurdering.',['hf','hfCurrent']);
 else if(p.hfFluid!=='neutral')add('Uavklart væskestatus','Undersøk vektutvikling, tungpust og tegn til stuvning før behovet for vanndrivende behandling vurderes.',['hf']);
}
function diabetesCase(c,add){
 const {p}=c;
 if(c.unclearType||!c.type1&&!c.type2){
  add('Avklar diabetestype','Kontroller diagnose og sykehistorie. Type 2-behandling kan ikke velges sikkert fra disse kodene.',['dmOne','diabetes']);
  return;
 }
 if(c.type1){
  add('Diabetes type 1 · eget behandlingsløp','Insulin er grunnbehandlingen. Kontroller basal- og måltidsinsulin eller pumpebehandling, glukosemålinger og risiko for hypoglykemi. Se retningslinjen for individuell oppfølging.',['dmOne']);
  return;
 }
 if(p.dmCourse!=='stable'){
  add('Avklar situasjonen ved diabetes type 2','Er dette stabil oppfølging eller foreligger akutt sykdom? Velg behandlingssituasjon under diabetes. Vurder individuelt HbA1c-mål, glukosemønster, nyrefunksjon og hypoglykemier.',['diabetes']);
  return;
 }
 add('Stabil diabetes type 2','Vurder levevaner, avtalt HbA1c-mål og toleranse. Metformin er vanlig førstevalg når blodsukkersenkende legemiddel trengs og nyrefunksjon og øvrige vilkår tillater det.',['diabetes']);
 if(c.vascular)add('Samtidig hjerte- og karsykdom','Bekreft etablert aterosklerotisk sykdom. Ved valg av tillegg er SGLT2-hemmer eller GLP-1-reseptoragonist med dokumentert hjerte- og karbeskyttelse aktuelt å vurdere.',['diabetes']);
 if(c.renal)add('Nyreaffeksjon','Avklar årsak, om nyresykdommen er kronisk og utviklingen i eGFR og U-AKR. Ved bekreftet nyresykdom bør nyrebeskyttende behandling vurderes, blant annet SGLT2-hemmer der indikasjon og nyrefunksjon tillater det.',['dmKidney','diabetes']);
 if(p.dmHypo==='high'||p.frail||c.age>80)add('Hypoglykemi og behandlingsbyrde','Undersøk episoder, matinntak og bruk av insulin eller sulfonylurea. Vurder om et mindre strengt mål eller alternativer med lavere hypoglykemirisiko er relevant. Alder alene avgjør ikke målet.',['diabetes']);
 if(p.dmWeight==='loss')add('Avtalt vektreduksjon','Vurder vekteffekt ved valg av tillegg. GLP-1-reseptoragonister og SGLT2-hemmere kan bidra til vektreduksjon. Kontroller individuell egnethet.',['diabetes']);
 if(p.dmWeight==='avoid')add('Unngå ytterligere vekttap','Kartlegg ernæring og vektutvikling. Vurder om appetittreduksjon eller vekttap under behandlingen er uønsket.',['diabetes']);
}
function hypertensionCase(c,add){
 const {p,has}=c;
 if(c.secondaryHt||p.htCourse==='secondary'){
  const cause=has(['I15.0'])?'renovaskulær årsak':has(['I15.1'])?'underliggende nyresykdom':has(['I15.2'])?'endokrin årsak':'underliggende årsak';
  add('Mulig eller kjent sekundær hypertensjon','Avklar '+cause+', legemiddelbidrag og behov for spesialistutredning. Behandlingen må også rettes mot årsaken.',['htWorkup','htEsc']);
  return;
 }
 if(p.htCourse==='resistant'){
  add('Mulig behandlingsresistens','Bekreft målemetode, hjemme- eller døgntrykk, faktisk bruk og doser. Vurder legemidler som øker trykket, sekundære årsaker og behov for spesialist.',['htWorkup','htEsc']);
  return;
 }
 if(has([],['K87'])&&p.htCourse!=='stable'){
  add('Hypertensjon med komplikasjon','K87 spesifiserer ikke årsak eller hvilket organ som er rammet. Avklar forløp, organskade og sekundære årsaker før behandling vurderes.',['htWorkup']);
  return;
 }
 if(c.hf||c.renal||has(['I11','I12','I13'],['K87'])){
  add('Hypertensjon og organaffeksjon','Avklar hvilke hjerte- eller nyrefunn som er dokumentert, samt toleranse og eksisterende behandling. Legemidler kan ha egne indikasjoner ved organskade.',['htTherapy','htWorkup']);
 }else{
  add('Hypertensjon · valg av behandling','Bekreft trykk med gjentatte målinger. Vurder levevaner, samlet risiko og indikasjon. Vanlige alternativer er ACE-hemmer eller ARB, dihydropyridin som amlodipin og tiazid eller tiazidlignende diuretikum.',['htTherapy','htEsc']);
 }
 if(c.age>80||p.frail||palliativeRelevant()||p.bpMethod==='standing'){
  add('Individuelt blodtrykksmål','Avklar funksjonsnivå, symptomer ved oppreisning og toleranse. Sammenhold stående og sittende eller liggende målinger. Vurder om målet bør være mindre strengt.',['htTargets','htEsc']);
 }else if(!c.hf&&!c.dm&&!c.renal){
  add('Målemetode og mål','I generell norsk forebygging er vanlig mål under 140/90 mmHg på kontoret, under 135/85 hjemme og under 130/80 som døgnmiddel. Avklar avtalt mål.',['htTargets']);
 }
}
function lipidCase(c,add){
 const {p,has}=c;
 const confirmed=has(['I25.1','I25.2','I70.2']);
 const familial=has(['E78.01','E78.02','E78.40']);
 const secondary=confirmed||p.lipidPrevention==='secondary';
 const tg=targetNumber(p.triglycerides);
 if(tg!==null&&Number.isFinite(tg)&&tg>=10){
  add('Svært høye triglyserider','Kontroller verdi og enhet. Ved triglyserider ≥ 10 mmol/L er risikoen for pankreatitt økt. Helsedirektoratet anbefaler fortrinnsvis henvisning til spesialist.',['lipidProfile','lipidTg']);
 }else if(has(['E78.1','E78.2','E78.3','E78.40'])||tg!==null&&tg>4){
  const followUp=tg<=4||p.lipidFasting==='fasting'?'':p.lipidFasting==='nonfasting'?' Ved ikke-fastende triglyserider over 4 mmol/L anbefales fastende kontroll.':' Avklar om prøven var fastende. Ved ikke-fastende verdi over 4 mmol/L anbefales fastende kontroll.';
  add('Triglyserider og prøvetaking','Kontroller prøvetaking, glukosekontroll, alkohol og legemidler.'+followUp,['lipidProfile','lipidTg']);
 }
 if(familial||p.lipidFamily==='suspected'){
  const title=has(['E78.02'])?'Homozygot familiær hyperkolesterolemi':has(['E78.01'])?'Heterozygot familiær hyperkolesterolemi':has(['E78.40'])?'Familiær kombinert hyperlipidemi':'Mistanke om arvelig lipidforstyrrelse';
  add(title,'Avklar ubehandlet LDL, familiehistorie, eventuell genetisk utredning og oppfølging ved lipidklinikk. Ved påvist familiær hyperlipidemi vurderes lipidsenkende behandling uavhengig av vanlig risikoskår.',['lipidProfile','lipidFh','lipidPrimary']);
 }
 if(has(['E78.41']))add('Forhøyet lipoprotein(a)','Vurder samlet risiko og andre påvirkbare risikofaktorer, særlig LDL. Kontroller analyse og enhet i prøvesvaret.',['lipidLpa']);
 if(has(['I63'])||has(['I21','I22','I24','I20.0'])&&p.corCourse!=='post'){
  add('Avklar tidspunkt og hendelse','Skille mellom aktuell akutt sykdom og tidligere hendelse er nødvendig. Avklar akuttbehandling, årsak og videre plan før den stabile forebyggingsoversikten brukes.',['lipidSecondary']);
  return;
 }
 if(p.lipidPrevention==='primary'&&(c.vascular||has(['I20','I69.3','G45'],['K89']))){
  add('Avklar motstridende opplysninger','Primærforebygging er valgt, men en kode kan tyde på tidligere karhendelse eller etablert sykdom. Kontroller sykehistorien før valg av mål.',['lipidSecondary','norrisk']);
  return;
 }
 if(c.coronary&&typeTwoInfarct(c)&&!has(['I25.1','I70.2'])&&p.lipidPrevention!=='secondary'){
  add('Avklar aterosklerose etter type 2-infarkt','Avklar årsaken til infarktet og om det også er dokumentert aterosklerose før valg av lipidmål.',['acsEsc','lipidSecondary']);return;
 }
 if(secondary){
  add('Sekundærforebygging','Undersøk intensiv statinbehandling etter toleranse. '+LIPID_SECONDARY_GOALS+' Ezetimib kan være aktuelt ved intoleranse eller utilstrekkelig effekt.',['lipidSecondary','lipidLhb']);
 }else if(p.lipidPrevention!=='primary'){
  add('Avklar forebyggingsformål','Er aterosklerotisk sykdom dokumentert? Velg bekreftet formål under «Behandlingssituasjon». Manglende diagnosekode utelukker ikke tidligere hendelser.',['norrisk','lipidSecondary']);
 }else if(has(['E78.6','E78.8','E78.9'])){
  add('Avklar type lipidforstyrrelse nærmere','Kontroller årsak og lipidprofil før ordinære prinsipper for primærforebygging anvendes.',['lipidProfile']);
 }else if(c.dm){
  if(c.unclearType||!c.type1&&!c.type2)add('Avklar diabetestype','Kontroller diabetestype og samlet risiko før valg av primærforebyggende behandling.',['lipidDm']);
  else add('Primærforebygging ved diabetes',(c.age>=40&&c.age<=80?'Ved diabetes type 1 eller 2 i alderen 40–80 år uten kjent hjerte- og karsykdom anbefaler diabetesretningslinjen statin ved LDL over 2,5 mmol/L eller høy samlet risiko.':'Vurder indikasjon individuelt ut fra alder og samlet risiko.')+' Den norske forebyggingsretningslinjen angir LDL under 2,5 mmol/L som veiledende mål ved diabetes uten kjent karsykdom.',['lipidDm','htTargets']);
 }else if(!familial&&p.lipidFamily!=='suspected'&&!has(['E78.3','E78.41'])){
  const bp=bpValues(p);
  if(c.renal||c.hf||has(['I11','I13'],['K87','K90','K92']))add('Avklar organskade og samlet risiko','Kartlegg hjerte- og nyresykdom og tidligere hendelser særskilt. Hjertesvikt alene bekrefter ikke aterosklerose.',['norrisk','lipidPrimary']);
  else if(targetNumber(p.ldl)>=5||targetNumber(p.totalCholesterol)>=7||bp.s>=160||bp.d>=100||tg>=10)add('Avklar høye enkeltverdier','Kontroller målemetode, gjentatte målinger og ubehandlede verdier. Vurder risiko særskilt før vanlig risikoberegning. Ved høyt kolesterol har alder, debut etter overgangsalder og andre risikofaktorer betydning.',['norrisk','lipidPrimary','lipidProfile']);
  else if(c.age<45||c.age>=75||p.frail||palliativeRelevant())add('Individuell primærforebygging','Avklar samlet risiko, funksjonsnivå, behandlingsbyrde og forventet nytte. De ordinære aldersgrensene for NORRISK 2 kan ikke alene avgjøre behandling.',['lipidPrimary','norrisk']);
  else add('Primærforebygging · samlet risiko','Avklar først om svært høye verdier, arvelig sykdom eller organskade krever egen vurdering. Hvis ordinær risikovurdering passer, er tiltaksgrensen for aldersgruppen '+(c.age<55?'45–54 år ≥ 5 %':c.age<65?'55–64 år ≥ 10 %':'65–74 år ≥ 15 %')+' risiko over ti år. Vurder legemidler etter levevanetiltak. Appen beregner ikke risikoen.',['norrisk','lipidPrimary','norriskCalc']);
 }
 if(c.active.has('ckd'))add('Kronisk nyresykdom','Vurder egen statinindikasjon ved kronisk nyresykdom. Kontroller nyrefunksjon, interaksjoner og preparatets dosevilkår.',['lipidPrimary']);
 if(p.statinTolerance==='limited')add('Mulig statinintoleranse','Avklar tidsforløp, andre årsaker til symptomene, interaksjoner og hva som tidligere er forsøkt. Vurder alternativt statin eller ezetimib ut fra indikasjon.',['lipidPrimary','lipidSecondary']);
}
// Link the current control records only. An old review is never a new finding.
function currentFluidLoss(){
 const p=state.profile;
 if(!['now','care'].includes(p.dehydrationSituation)&&p.gastroenteritisSituation!=='loss'&&p.nauseaSituation!=='loss')return [];
 return measurementGroups().filter(g=>g.id==='dehydration'&&['now','care'].includes(p[g.key])||
  ['gastroenteritis','nausea'].includes(g.id)&&p[g.key]==='loss');
}
function treatmentControlLinks(id){
 const situation=state.profile[id+'Situation'];
 if(!situation||situation==='danger')return [];
 const loss=id==='dehydration'&&['now','care'].includes(situation)||['gastroenteritis','nausea'].includes(id)&&situation==='loss';
 const renal=loss||id==='aki'&&['now','care'].includes(situation);
 const lab={highPotassium:['high-k'],lowPotassium:['low-k-diuretic','low-k-digoxin'],sodiumLow:['low-na'],sodiumHigh:['high-na-lithium']}[id];
 const event={edema:'edema',nausea:'nausea',gastroenteritis:'diarrhea',cough:'cough',dizziness:'dizzy',orthostatic:'dizzy'}[id];
 const fall=id==='falls',pressure=event==='dizzy'||fall||id==='syncope';
 const nutrition=id==='weightLoss'||id==='appetite';
 const gain=id==='weightGain'&&['fluid','slow'].includes(situation);
 const swallow=id==='dysphagia'&&['meal','tablet','stuck'].includes(situation);
 if(!swallow&&!gain&&!renal&&!event&&!pressure&&!nutrition&&id!=='dyspnea'&&!(lab&&['now','care'].includes(situation)))return [];
 return clinicalControls().filter(c=>{
  if(gain||swallow){
   const allowed=swallow?['mc-duroferon-review','mc-kaleorid-review','mc-rybelsus-use']:
    situation==='slow'?['bmi-olanzapine','bmi-clozapine']:['mc-pioglitazone-monitor','mc-loop-monitor'];
   return allowed.includes(c.ruleId)&&state.meds.some(m=>c.medIds.includes(m.id)&&currentMedicineProduct(m));
  }
  if(c.group==='SADMAN')return loss;
  if(c.ruleId==='mc-triple-renal')return renal;
  if(c.group==='Forskrivningskaskader')return !!event&&window.IMMCascade.rules.some(r=>r.id===c.ruleId&&r.event===event);
  if(c.group==='STOPPFall')return fall;
  if(c.group==='Respirasjonsrisiko')return id==='dyspnea';
  if(c.group==='BMI og legemidler')return nutrition&&['bmi-wegovy','bmi-saxenda'].includes(c.ruleId);
  if(c.ruleId==='bp-reading')return pressure&&bpAssessment()?.kind==='low';
  return lab?.includes(c.ruleId);
 });
}
function treatmentControlSection(controls){
 if(!controls.length)return '';
 const sick=controls.some(c=>c.group==='SADMAN');
 return `<section class="treatment-scope" data-case-controls><h3>${sick?'SADMAN ved væsketap':'Aktuelle legemiddelkontroller'}</h3>
 <p>${sick?'Bekreft faktisk bruk, væsketap og evne til å drikke. Avtal eventuell pause og gjenoppstart med lege. Ved hjertesvikt må også stuvning vurderes.':'Kontroller faktisk bruk og om opplysningene fortsatt gjelder.'}</p>
 ${treatmentControlButtons(controls)}
 </section>`;
}
function treatmentCaseRows(id,controls,comparison,list,c=treatmentCaseContext()){
 const {p,has}=c,rows=[];
 const add=(title,text,sources)=>rows.push({title,text,sources});
 const hf=id==='heart-failure',dm=id==='type-2-diabetes'||id==='diabetes',ht=id==='hypertension';
 const topic=ADDITIONAL_TOPICS.find(g=>g.id===id&&c.active.has(id));
 if(!(topic||hf&&c.hf||dm&&c.dm||ht&&c.ht||id==='lipids'&&c.lipids))return rows;
 if(id==='hypothyroid'&&has(['E03.5'])||id==='hyperthyroid'&&has(['E05.5'])){
  const low=id==='hypothyroid';
  add(low?'Avklar mulig myksødemkoma':'Avklar mulig tyreotoksisk krise','Avklar straks om koden gjelder en tidligere hendelse. Ved mistanke om pågående krise ring 113. Ikke vent på prøvesvar. Avklar videre oppfølging etter stabilisering med behandlende team.',[low?'myx':'storm']);
 }
 reviewUrgency(c,add);
 kidneyUrgency(c,add);
 mentalUrgency(c,add);
 giUrgency(c,add);
 airwayAcute(c,add);
 if(id!=='acuteCor'&&c.coronary&&(p.corCourse==='acute'||p.corSymptoms==='new'||acuteCoronaryCode(c)&&p.corCourse!=='post'))add('Avklar tidspunkt og akutt koronarsykdom','Ved mulig pågående akutt koronarsyndrom, ring 113. En tidligere kode kan gjelde en avsluttet hendelse. Bekreft stabil oppfølging etter hendelse før bruk av den ordinære oversikten.',['acute','acsEsc']);
 if(c.af&&(p.afState==='unstable'||p.afBleed==='active'))add('Ustabil rytmesituasjon eller alvorlig blødning','Ved pågående alvorlig påvirkning eller alvorlig blødning trengs øyeblikkelig hjelp. Ring 113. Avklar aktuell antikoagulasjon.',['afHel','afEsc']);
 if(id!=='acuteHeart'&&c.active.has('acuteHeart')&&p.hfCourse!=='acute'&&!['past','now'].includes(p.acuteHeartSituation))add('Avklar tidspunkt for lungeødem','Avklar om lungeødemet er aktuelt eller en tidligere hendelse før vurdering av stabil behandling. Ved akutt alvorlig tungpust eller mulig pågående lungeødem ring 113.',['hfEmergency','lungFluid']);
 if(id!=='acuteHeart'&&c.hf&&p.hfCourse==='acute')add('Akutt eller forverret hjertesvikt','Avklar alvorlighetsgrad og behov for akutt hjelp straks. Vurder stuvning, sirkulasjon og utløsende årsak. Oversikten for stabil behandling gjelder ikke her.',['hf','hfCurrent']);
 if(c.ht&&p.htCourse!=='stable'&&c.diagnoses.some(d=>measurementTopicMatches(d,{icd:[],icpc:['K87'],terms:{K87:/malign|encefalopati/i}})))add('Avklar tidspunkt og mulig akutt organskade','Koden kan gjelde en tidligere hendelse. Ved mistanke om aktuell hypertensiv encefalopati eller malign hypertensjon trengs øyeblikkelig hjelp. Bekreft stabil oppfølging før ordinære råd brukes.',['htEsc']);
 if((c.ht&&p.htCourse==='acute')||((c.ht||c.af||c.coronary)&&bpAssessment()?.kind==='severe'))add('Blodtrykk krever rask vurdering','Avklar symptomer og tegn til akutt organskade straks. En måling alene påviser ikke en hypertensiv krise.',['htEsc']);
 if(id!=='glucoseCrisis'&&c.dm&&(p.dmCourse==='acute'||c.diagnoses.some(d=>d.system==='ICPC-2'&&['T89','T90'].includes(d.code)&&/koma|ketoacidose/i.test(d.text))||has(['E10.0','E10.1','E11.0','E11.1','E12.0','E12.1','E13.0','E13.1','E14.0','E14.1'])))add('Avklar akutt sykdom eller historisk komplikasjon','Ved aktuell mistanke om ketoacidose eller koma kreves øyeblikkelig hjelp. Ved annen akutt sykdom eller dehydrering må legemidler og glukoseoppfølging vurderes særskilt. En historisk kode viser ikke at tilstanden pågår.',['dmAcute','diabetes']);
 if(c.pregnant&&id!=='pregnancy'&&id!=='childCare')add('Svangerskap eller barseltid','Avklar om svangerskapsopplysningene er aktuelle. Bruk egne behandlingsråd og avklar legemiddelsikkerhet.',['pregnancyBp','htEsc']);
 if(id!=='childCare'&&(c.age===null||c.age<18||c.age>120))add(c.age!==null&&c.age<18?'Barn og unge':'Avklar alder','Disse behandlingsoversiktene er avgrenset til voksne. Kontroller alder og relevant veileder før videre vurdering.',[]);
 if(p.dialysis||id!=='ckd'&&c.active.has('ckd')&&(ckdStages(c).includes('G5')||targetNumber(p.egfr)>0&&targetNumber(p.egfr)<15))add(p.dialysis?'Dialyse':'Avansert nyresykdom','Avklar dialyseform, væskebalanse og behandlingsplan med nyreteamet. Generelle mål og legemiddelvalg kan ikke overføres direkte.',['htEsc','dmKidney']);
 if(c.dm&&(id==='copd'||id==='asthma')&&rows.length&&!c.pregnant&&c.age>=18&&c.age<=120&&((c.asthma&&p.asPhase==='acute')||(c.copd&&p.copdPhase==='acute')))add('Glukose under akutt sykdom','Avklar glukoseoppfølging med lege ved akutt sykdom og eventuell systemisk steroidbehandling.',['steroidDm']);
 if(rows.length){
  if(rows.length===1&&topic?.urgent?.[p[topic.key]])controls?.push(...treatmentControlLinks(id));
  return rows;
 }
 if(comparison)comparison.push(...compareTherapy(id,c,list));
 if(['ckd','type-2-diabetes','heart-failure'].includes(id)&&c.active.has('ckd')&&c.type2&&!c.unclearType&&p.dmCourse==='stable'&&p.ckdPhase==='stable')
  add('Diabetes type 2 og kronisk nyresykdom','Avklar stabil eGFR og U-AKR, tidligere ketoacidose, væskestatus og eventuell pause før vurdering av nyrebeskyttende behandling. Nyreeffekt og blodsukkereffekt er ulike behandlingsmål.',['dmKidney','kdigo24','sgKidney']);
 if(['hypertension','heart-failure','orthostatic','falls'].includes(id)&&c.ht&&(c.active.has('orthostatic')||c.active.has('falls')))
  add('Blodtrykksmål ved svimmelhet eller fall','Sammenhold stående og sittende eller liggende blodtrykk, symptomer og legemiddelbruk. Avklar individuelt mål og toleranse, særlig hos eldre.',['posturalFall','orthoNo']);
 if(['dementia','depression','falls','bladder'].includes(id)&&c.active.has('dementia')&&
    ['depression','falls','bladder'].some(k=>c.active.has(k)))
  add('Kognisjon og samtidig medisinering','Se etter samlet antikolinerg belastning, sedasjon og fall. Gjennomgå også antidepressiver og blærelegemidler, og avklar endringer i funksjon.',['dem','fallGuide']);
 if(c.coronary&&['af','coronary'].includes(id)&&c.af)add('Koronarsykdom og antitrombotisk plan','Avklar indikasjon, tidspunkt for PCI eller akutt hendelse og planlagt varighet av platehemmer ved samtidig antikoagulasjon.',['afEsc','ccsEsc']);
 if(c.asthma&&(hf||ht||id==='af'||id==='coronary'))add('Betablokkere ved astma','Vurder indikasjon, selektivitet og bronkospasmerisiko med lege. Behandling for hjertesykdom skal ikke endres automatisk.',['ginaRisk']);
 if(topic){
  topic.assess(c,add);
  controls?.push(...treatmentControlLinks(id));
  if(id==='asthma'||id==='copd')airwayLinks(c,add);
  return rows;
 }
 if(id==='lipids'){lipidCase(c,add);return rows;}
 if(hf)heartFailureCase(c,add);
 if(dm)diabetesCase(c,add);
 if(ht)hypertensionCase(c,add);
 const type2=c.type2&&!c.unclearType;
 if(c.hf&&c.dm){
  if(type2&&p.hfCourse==='stable'&&p.dmCourse==='stable')add('Hjertesvikt og diabetes type 2','Undersøk om SGLT2-hemmer med egen hjertesviktindikasjon er vurdert ved stabil symptomatisk hjertesvikt. Dette kan være relevant også ved oppnådd HbA1c-mål. Kontroller nyrefunksjon, væskestatus og ketoacidoserisiko.',['diabetes','dapagliflozin','hf']);
  else if(type2)add('Hjertesvikt og diabetes type 2','Avklar om hjertesvikten er stabil og symptomatisk, og om diabetessituasjonen er stabil. Det kan påvirke valget av behandling uavhengig av HbA1c.',['hf','diabetes']);
  else add('Diabetestype og hjertesvikt','Avklar diabetestypen før vurdering av SGLT2-hemmer. Dapagliflozin skal ikke brukes ved diabetes type 1.',['dmDapa']);
 }
 if(c.ht&&c.hf)add('Blodtrykk ved hjertesvikt','Vurder EF, toleranse og prognosebehandling samlet. Sakubitril/valsartan inneholder valsartan og skal ikke kombineres med ACE-hemmer eller ytterligere ARB.',['hf','htEsc','htArni']);
 if(c.ht&&c.dm&&!c.unclearType&&!c.secondaryHt&&p.htCourse!=='secondary'){
  const diabetesGoal=c.hf||p.frail||c.age>80||palliativeRelevant()||p.bpMethod==='standing'?'Avtal ett individuelt blodtrykksmål ut fra målemetode, toleranse og tilleggssykdom.':HT_DIABETES_GOAL;
  add('Blodtrykk ved diabetes',diabetesGoal+' Kontroller utviklingen i eGFR og U-AKR. En enkelt forhøyet U-AKR bekrefter ikke vedvarende albuminuri.'+(type2&&!c.hf?' Ved type 2-diabetes med hypertensjon og bekreftet moderat albuminuri anbefales ACE-hemmer eller ARB. Kontroller kalium og nyrefunksjon.':''),['htDiabetes','dmKidney','htAlbumin']);
 }
 if(c.renal&&!dm)add('Nyreaffeksjon','Se eGFR, albuminuri, elektrolytter og væskestatus i sammenheng med formål og preparat. Avklar om nyrefunksjonen er stabil.',['htEsc',...(c.dm?['dmKidney']:[]),...(c.hf?['hf']:[])]);
 if(palliativeRelevant()||p.frail)add('Funksjon og behandlingsbyrde','Avklar behandlingsmål, forventet nytte og bivirkninger med pasienten og behandlende lege.',['htEsc',...(c.dm?['diabetes']:[]),...(c.hf?['hf']:[])]);
 return rows;
}
function treatmentShortcuts(id){
 const topic=({'heart-failure':'hf','type-2-diabetes':'diabetes'})[id]||id;
 const keys=({asthma:['asPhase','asRegimen','asControl'],copd:['copdPhase','copdTherapy','copdSymptoms'],hf:['hfCourse','lvef'],diabetes:['dmCourse','hba1c'],hypertension:['htCourse','bpSystolic'],lipids:['lipidPrevention','ldl'],af:['afState','ecgStatus']})[topic]||[];
 const labels={asRegimen:'Inhalatorbruk',asControl:'Kontroll siste 4 uker',copdTherapy:'Vedlikehold',copdSymptoms:'Symptomer',lvef:'EF',hba1c:'HbA1c (mmol/mol)',bpSystolic:'Systolisk BT (mmHg)',ldl:'LDL (mmol/l)',ecgStatus:'EKG'};
 const fields=TREATMENT_CONTEXT_FIELDS[topic]||[];
 if(!keys.length&&fields.length)keys.push(fields[0][0]);
 const links=keys.map(k=>{
  const el=$('[data-bind="profile.'+k+'"]');
  if(!el)return '';
  const label=labels[k]||fields.find(f=>f[0]===k)?.[1]||'Behandlingssituasjon';
  // Mirror the selected option or the raw measurement. Clinical interpretation stays in treatmentCaseRows.
  const value=el.value?(el.selectedOptions?.[0]?.textContent||el.value+(k==='lvef'?' %':'')):'Ikke oppgitt';
  return `<button type="button" data-action="case-field" data-key="${esc(k)}" title="Gå til feltet"><span>${esc(label)}</span><strong>${esc(value)}</strong></button>`;
 }).filter(Boolean);
 return links.length?'<div class="case-shortcuts" role="group" aria-label="Gå til feltene i pasientoversikten">'+links.join('')+'</div>':'';

}
// Only when opening the modal. An exact medicine match is not an indication.
function treatmentMedicineControls(comparison,controls){
 const ids=new Set(comparison.filter(r=>r.status==='found').flatMap(r=>r.medIds).filter(Boolean));
 if(!ids.size)return [];
 const seen=new Set(controls.map(c=>c.key));
 return clinicalControls().filter(c=>c.mode==='finding'&&c.medIds.some(id=>ids.has(id))&&
  !seen.has(c.key)&&['new','changed','clarify'].includes(controlStatus(c)));
}
function treatmentControlButtons(controls){
 return controls.map(c=>`<button type="button" data-action="case-control" data-key="${esc(c.key)}"><span><strong>${c.group==='Forskrivningskaskader'?'Mulig kaskade · ':''}${esc(c.title)}</strong><span class="smalltext">${esc(c.group)}${c.group==='Interaksjoner'?'':' · '+esc(lrpMedNames(c).join(' · '))}</span></span><span>${esc(CONTROL_STATUS[controlStatus(c)])}</span>${icon('arrow')}</button>`).join('');
}
function caseControlsHtml(controls,more){
 if(!controls.length&&!more.length)return '';
 return `<div class="case-checks">${treatmentControlSection(controls)}
 ${more.length?`<section data-medicine-controls><h3>Åpne kontrollpunkter for legemidler i bruk</h3>
 <p>Gjelder legemidler funnet i sammenligningen. Kontrollpunktet kan ha en annen årsak enn diagnosen.</p>
 ${treatmentControlButtons(more)}</section>`:''}</div>`;
}
function caseNavigation(comparison,count,ladder,extra){
 const reviews=comparison.filter(r=>r.status==='review').length;
 const conflicts=comparison.filter(r=>r.status==='conflict').length;
 const info=[reviews&&reviews+' å vurdere',conflicts&&conflicts+' motstrid'].filter(Boolean).join(' · ');
 const jump=(key,label,note='')=>`<button type="button" data-action="case-jump" data-section="${key}">${esc(label)}${note?'<strong>'+esc(note)+'</strong>':''}${icon('down')}</button>`;
 return '<nav aria-label="Gå til i behandlingsoversikten" class="case-nav">'+
 (ladder?jump('airway-ladder','Trapp'):'')+jump('case-list','Legemidler',info)+
 (count?jump('case-checks','Kontrollpunkter',String(count)):'')+
 (extra?jump('case-analysis','Vurderinger'):'')+'</nav>';
}
function treatmentCaseNode(r){
 return `<section class="treatment-scope case-node"><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p><details class="treatment-row-source"><summary>Fagkilder</summary><p class="smalltext">${treatmentOverviewSourceLinks(r.sources)}</p></details></section>`;
}
function showTreatmentCase(id){
 const review=treatmentListReview(id);
 const {controls,comparison,rows,html,priority,planRefs}=review;
 if(!rows.length)return;
 const sources=treatmentSourceIds([...rows.flatMap(r=>r.sources),...comparison.flatMap(r=>r.refs),...planRefs]);
 const title=treatmentOverview(id)?.title||'Diabetes';
 const ladder=caseLadder(id,review);
 const more=priority?[]:treatmentMedicineControls(comparison,controls);
 const extra=priority?[]:rows.slice(ladder?0:1);
 modal('Behandlingsoversikt · '+title,`<div class="modalbody treatment-overview" data-case-id="${esc(id)}">
 <p class="hint">Pasientens situasjon · Kontroller opplysningene og vurder behandlingen individuelt.</p>
 ${priority?'':caseNavigation(comparison,controls.length+more.length,ladder,extra.length)}
 ${priority?'':treatmentShortcuts(id)}
 ${id==='af'&&rows.some(r=>r.sources.includes('afEsc'))&&state.profile.afBleed!=='active'&&state.profile.afState!=='unstable'&&state.profile.afCourse!=='device'?'<button type="button" class="small" data-action="af-score-focus">Gå til CHA₂DS₂-VA</button>':''}
 ${priority?rows.map(treatmentCaseNode).join(''):ladder}
 ${!priority&&!ladder?treatmentCaseNode(rows[0]):''}
 <div class="case-list">${html}</div>
 ${caseControlsHtml(controls,more)}
 ${extra.length?'<section class="case-analysis"><h3>Vurderinger for pasienten</h3>'+extra.map(treatmentCaseNode).join('')+'</section>':''}
 <p class="hint">Endre «Behandlingssituasjon» under blodtrykk eller laboratoriefunn ved behov. Ingen behandling eller mål endres av oppslaget.</p>
 ${sources.length?`<details class="treatment-source-details sectiongap"><summary>Kilder og avgrensning</summary><p>Utvalgte vurderingspunkter for læring. Ingen uavhengig klinisk validering.</p>${sources.map(k=>{const s=TREATMENT_OVERVIEW_SOURCES[k];return `<p>${external(s.url,s.title)}<br>${esc(s.version)} · Oppslått ${esc(s.checkedAt)}</p>`;}).join('')}</details>`:''}
 </div>`,`<div class="modalfoot">${treatmentOverview(id)?treatmentOverviewButton(id,id==='childCare'?'Generelt oppslag for barn':'Generelt oppslag for voksne'):''}<button type="button" data-action="close-modal">Lukk</button></div>`);
}
