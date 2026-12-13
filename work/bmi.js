/* Derived from the existing shared height/weight. No stored BMI, diagnosis or dose change. */
const BMI_SOURCES={
 reference:'https://www.helsedirektoratet.no/forebygging-diagnose-og-behandling/diagnose-og-behandling/overvekt-og-fedme/kmi-kalkulator',
 nutrition:'https://www.helsedirektoratet.no/retningslinjer/forebygging-og-behandling-av-underernaering/individuell-kartlegging',
 psychosis:'https://www.helsedirektoratet.no/retningslinjer/psykoselidelser-behandling/behandling-med-legemidler',
 adults:'https://www.nhs.uk/health-assessment-tools/calculate-your-body-mass-index/calculate-bmi-for-adults',
 olanzapine:'https://www.felleskatalogen.no/medisin/zyprexa-zyprexa-velotab-cheplapharm-565738',
 clozapine:'https://www.felleskatalogen.no/medisin/leponex-viatris-560891',
 wegovy:'https://www.felleskatalogen.no/medisin/wegovy-novo-nordisk-721953',
 saxenda:'https://www.felleskatalogen.no/medisin/saxenda-novo-nordisk-658699'
};
function bmiContext(){
 const ds=targetDiagnoses(),has=(icd,icpc)=>ds.some(d=>diagnosisMatches(d,icd,icpc));
 return {obesity:has(['E66'],['T82']),overweight:has([],['T83']),nutrition:has(['E40','E41','E42','E43','E44','E45','E46'],[]),eating:has(['F50'],['P86']),diabetes:has(['E10','E11','E12','E13','E14'],['T89','T90']),psychosis:has(['F20','F21','F22','F23','F24','F25','F28','F29'],['P72'])};
}
function bmiReading(){
 const p=state.profile,h=targetNumber(p.height),w=targetNumber(p.weight);
 if(!String(p.height||'').trim()||!String(p.weight||'').trim())return {status:'missing',message:'Fyll inn høyde og vekt.'};
 // Input guard against metres in the cm field, not a clinical reference interval.
 if(h===null||h<30||h>300||w===null||w<=0||w>1000)return {status:'invalid',message:'Kontroller høyde i cm og vekt i kg.'};
 const value=IMMCalc.body(p).bmi,c=bmiContext();
 if(!targetAdult()||c.eating)return {status:'context',value,message:c.eating?'Registrert spiseforstyrrelse: BMI alene er ikke egnet til klinisk vurdering.':'Voksenreferansen brukes ikke ved ukjent alder, alder under 18 år eller graviditet.'};
 const category=value<18.5?'Undervekt':value<25?'Normalvekt':value<30?'Overvekt':value<35?'Fedme grad 1':value<40?'Fedme grad 2':'Fedme grad 3';
 return {status:value<18.5?'low':value>=30?'high':'within',value,category,message:category+' · voksenreferanse, ikke diagnose.'};
}
function bmiSymbol(){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 9a6 6 0 0 1 10 0M12 11l3-4"/></svg>';}
function bmiHelpButton(label='BMI – hjelp og kilder'){return `<button type="button" class="small" data-action="bmi-help">${bmiSymbol()}${label}</button>`;}
// Use the same current weight as BMI and renal estimates. Never infer intent or store derived values.
function weightPeriods(){return [['1','1 måned'],['3','3 måneder'],['6','6 måneder'],['12','12 måneder'],['other','Annet tidsrom']];}
function weightChange(){
 const p=state.profile,now=targetNumber(p.weight),before=targetNumber(p.priorWeight);
 if(!String(p.priorWeight??'').trim()||!String(p.weight??'').trim())return '';
 if(!(now>0&&now<=1000&&before>0&&before<=1000))return 'Kontroller begge vektene i kg.';
 const delta=now-before,period=weightPeriods().find(([v])=>v===p.weightPeriod)?.[1]||'Tidsrom ukjent';
 const magnitude=n=>n<0.1?'<0,1':fmt(n,1);
 const change=delta===0?'Uendret vekt':(delta<0?'Vekttap ':'Vektøkning ')+magnitude(Math.abs(delta))+' kg ('+magnitude(Math.abs(delta)*100/before)+' %)';
 return change+' · '+period;
}
function weightChangeText(){
 const b=bmiReading(),bmi=b.value===undefined?b.message:'BMI nå '+fmt(b.value,2)+' kg/m²'+(b.status==='context'?' · '+b.message:'');
 return (weightChange()||'Oppgi tidligere og aktuell vekt for å se endringen.')+' · '+bmi;
}
function bmiResult(){
 const r=bmiReading(),change=state.profile.priorWeight&&measurementGroups().some(g=>['weightLoss','appetite','weightGain'].includes(g.id))?weightChange():'';
 return `<strong>${r.value!==undefined?fmt(r.value,2)+' kg/m²':'—'}</strong><p class="hint">${esc(r.message)}</p>${change?`<p class="hint">${esc(change)}</p>`:''}`;
}
function bmiField(){return `<div class="field bmi-field"><span>BMI / KMI (automatisk)</span><div data-bmi-result role="status" aria-live="polite">${bmiResult()}</div>${bmiHelpButton('Tolkning og kilder')}</div>`;}
function bmiDiagnosisText(){const c=bmiContext();return [c.obesity?'Registrert fedmediagnose: vurder vektutvikling og behandlingsplan.':c.overweight?'Registrert overvekt: vurder samlet risiko og vektutvikling.':'',c.nutrition?'Registrert underernæring eller ernæringsrisiko: kartlegg matinntak, vekttap og funksjon uansett BMI.':'',c.diabetes?'Registrert diabetes: se også individuelt HbA1c- og lipidmål.':'',c.eating?'Registrert spiseforstyrrelse krever særskilt vurdering; generelle BMI-kategorier og BMI-legemiddelvarsler er deaktivert.':''].filter(Boolean).join(' ');}
function bmiFindings(){
 const r=bmiReading();if(!['low','high'].includes(r.status))return [];
 return state.meds.flatMap(m=>{
  const dose=actualUse(m).dose,p=window.IMMLrpSignals.product(m,lrpSignalIndex);
  if(!String(dose||'').trim()||!window.IMMLrpSignals.active({...m,actualDose:dose})||!p)return [];
  if(r.status==='high'&&['Tablett','Tablett, filmdrasjert','Tablett, drasjert','Smeltetablett'].includes(p.form)&&['N05AH03','N05AH02'].includes(p.atc))return [{m,kind:'high',source:p.atc==='N05AH03'?'olanzapine':'clozapine',title:'Høy BMI – vurder metabolsk oppfølging'}];
  if(r.status==='low'&&p.form==='Injeksjonsvæske, oppløsning i ferdigfylt penn'){
   const source=p.atc==='A10BJ06'&&/^Wegovy /i.test(p.name)?'wegovy':p.atc==='A10BJ02'&&/^Saxenda /i.test(p.name)?'saxenda':null;
   if(source)return [{m,kind:'low',source,title:'Lav BMI ved vektreduserende behandling'}];
  }
  return [];
 });
}
function bmiMedicineFlag(m){const f=bmiFindings().find(f=>f.m.id===m.id);return f?`<button type="button" class="risk-flag" data-action="bmi-help" title="${esc(f.title)}">${bmiSymbol()}BMI – vurder ${f.kind==='high'?'vekt/metabolisme':'ernæring'}</button>`:'';}
function bmiNotices(){return bmiFindings().map(f=>`<div class="notice sectiongap"><strong>${esc(f.m.name)}: ${esc(f.title)}</strong><p>${f.kind==='high'?'Legemidlet kan gi vektøkning og metabolske forandringer. Avklar vektutvikling, livvidde, glukose/HbA1c og lipider. Høy BMI alene viser ikke at legemidlet er årsaken.':'Avklar aktuell vekt, utilsiktet vekttap, matinntak, toleranse og videre behandlingsplan med lege. Oppstartsgrenser for BMI er ikke automatiske stoppgrenser ved vedlikeholdsbehandling.'}</p><p class="hint">Kontroller at målingene er aktuelle og tolkbare. Ingen automatisk doseendring eller seponering.</p>${bmiHelpButton('Grunnlag og fagkilder')}</div>`).join('');}
function refreshBmi(){
 document.querySelectorAll('[data-bmi-result]').forEach(el=>el.innerHTML=bmiResult());
 document.querySelectorAll('[data-bmi-notices]').forEach(el=>el.innerHTML=bmiNotices());
 document.querySelectorAll('[data-bmi-med]').forEach(el=>{const m=state.meds.find(m=>m.id===el.dataset.bmiMed);el.innerHTML=m?bmiMedicineFlag(m):'';});
}
function bmiHelp(){const findings=bmiFindings(),c=bmiContext();return `<div class="notice info sectiongap">${bmiResult()}<p>${esc(bmiDiagnosisText())}</p></div>
 ${findings.map(f=>`<section class="sectiongap"><h3>${esc(f.m.name)} – ${esc(f.title)}</h3><p>${f.kind==='high'?'Vurder vektforløp og metabolsk oppfølging, også ved uendret dose. BMI ≥30 brukes bare som en avgrensning av appens kontrollpunkt; dette er ingen dosegrense. Oppfølging kan være nødvendig også ved lavere BMI.':'BMI <18,5 utløser et ernæringskontrollpunkt i appen, ikke en SPC-basert kontraindikasjon eller stoppregel. Avklar videre behandlingsmål og faktisk bruk. En tidligere fedmediagnose eller lavere BMI etter vellykket vektreduksjon avgjør ikke alene om behandlingen skal fortsette.'}</p><div class="actions sectiongap">${f.kind==='high'?(c.psychosis?external(BMI_SOURCES.psychosis,'Helsedirektoratet – psykosebehandling','button small'):''):external(BMI_SOURCES.nutrition,'Helsedirektoratet – ernæringskartlegging','button small')}${external(BMI_SOURCES[f.source],'Felleskatalogen – '+({olanzapine:'olanzapin',clozapine:'klozapin',wegovy:'Wegovy',saxenda:'Saxenda'}[f.source])+' / SPC','button small')}</div></section>`).join('')}
 <h3 class="sectiongap">Hva er BMI / KMI?</h3><p>Kroppsmasseindeks = vekt (kg) / høyde (m)². BMI og KMI betyr det samme. Høyde og faktisk vekt deles med nyrekalkulatoren; BMI velger ikke dosevekt eller CrCl-formel.</p>
 <div class="tablewrap sectiongap"><table class="datatable target-reference"><thead><tr><th>BMI (kg/m²), voksne</th><th>Referansekategori</th></tr></thead><tbody>${[['<18,5','Undervekt'],['18,5 til <25','Normalvekt'],['25 til <30','Overvekt'],['30 til <35','Fedme grad 1'],['35 til <40','Fedme grad 2'],['≥40','Fedme grad 3']].map(([v,t])=>`<tr><td>${esc(v)}</td><td>${t}</td></tr>`).join('')}</tbody></table></div><p class="hint">Kategori beregnes før avrunding av tallet som vises. Kategorien er ikke et individuelt behandlingsmål eller en automatisk diagnose.</p>
 <h3 class="sectiongap">Når er BMI et svakt klinisk grunnlag?</h3><p>BMI skiller ikke fett fra muskler eller beskriver fettfordeling. Stor muskelmasse kan gi høy BMI uten tilsvarende fettmasse. Lav muskelmasse, høy alder og skrøpelighet krever vurdering av funksjon og ernæring. Ødem og ascites kan skjule vekttap, og unøyaktig høyde gir feil resultat. Vektutvikling, matinntak, livvidde og kliniske funn må inngå. Normal eller høy BMI utelukker ikke underernæring.</p><p>Generelle voksenkategorier brukes ikke for barn eller gravide her. Ved graviditet trengs blant annet vekt før graviditeten. Ved spiseforstyrrelser eller avvikende kroppsbygning er generell BMI-tolkning utilstrekkelig. Individuell risiko kan variere med blant annet etnisk bakgrunn.</p>
 <div class="actions sectiongap">${external(BMI_SOURCES.reference,'Helsedirektoratet – KMI og midjemål','button small')}${external(BMI_SOURCES.nutrition,'Helsedirektoratet – ernæringskartlegging','button small')}${external(BMI_SOURCES.adults,'NHS – avgrensning av voksen-BMI','button small')}</div>
 <details class="sectiongap"><summary>Hvilke legemidler får BMI-varsel?</summary><p>Bare bekreftet katalogpreparat, kjent voksen alder, registrert faktisk bruk og aktiv behandling. Høy BMI (≥30): orale tabletter/smeltetabletter med olanzapin eller klozapin. Lav BMI (&lt;18,5): Wegovy eller Saxenda i ferdigfylt penn. Ozempic, Rybelsus, Victoza, Mounjaro, andre legemidler og injiserbare antipsykotika får ikke denne markeringen. Fravær av varsel betyr ikke fravær av vektrelatert risiko. Diagnoser kobles bare fra registrerte koder; BMI eller legemiddelnavn oppretter ingen diagnose.</p></details>`;}
