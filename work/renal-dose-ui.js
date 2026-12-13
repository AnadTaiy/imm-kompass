/* Renal estimates and medicine-specific source navigation. Values remain in the local review. */
const RENAL_GUIDES={
  creatinine:'https://ab.metodebok.no/index.php?action=topic&item=3a8ea3b21c9df1acf399&paragraph=762ed917',
  weightStudy:'https://pubmed.ncbi.nlm.nih.gov/22576791/',
  absolute:'https://ab.metodebok.no/index.php?action=topic&item=33352d78614e1031a2e6',
  cystatin:'https://ab.metodebok.no/index.php?action=topic&item=gyrA4dMN',
  mdrd:'https://pathlabs.rlbuht.nhs.uk/mdrd_serum_c.htm',
  uptodate:'https://kidneydosing.uptodate.com/uptodate',
  handbook:'https://www.legemiddelhandboka.no/extended/spesielle-pasientgrupper/legemiddelbruk-og-dosering-ved-nedsatt-nyrefunksjon/nedsatt-nyrefunksjon',
  ous:'https://ehandboken.ous-hf.no/document/133140',
  weights:'https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus/luftveisinfeksjoner-nedre/pneumoni-samfunnservervet/pneumoni-samfunnservervet-alvorlig-ukjent-agens/_/attachment/inline/dcceac49-f004-4cab-9333-3c5eebcb6666%3Ac6c5f9fb36d68bbae1c60d47c30580b2217fa2cc/Tabell%20dosering%20av%20antiinfektiva%20ved%20kronisk%20nyresykdom%20inkludert%20dialyse%20og%20overvekt_fedme%20v7.pdf',
  ekfc:'https://www.unn.no/fag-og-forskning/fastlegenytt/ny-egfr-formel/'
};
const RENAL_METRICS=[['','Velg mål fra doseringskilden'],['labAbsolute','Laboratoriets eGFR → absolutt · ml/min'],['combinedAbsolute','CKD-EPI kreatinin/cystatin C → absolutt · ml/min'],['crAbsolute','CKD-EPI kreatinin → absolutt · ml/min'],['cysAbsolute','CKD-EPI cystatin C → absolutt · ml/min'],['mdrdAbsolute','MDRD → absolutt · ml/min'],['cg','CrCl · Cockcroft–Gault · ml/min'],['mdrdIndexed','MDRD · ml/min/1,73 m²'],['labIndexed','Laboratoriets eGFR · ml/min/1,73 m²'],['combinedIndexed','CKD-EPI kreatinin/cystatin C · ml/min/1,73 m²'],['crIndexed','CKD-EPI kreatinin · ml/min/1,73 m²'],['cysIndexed','CKD-EPI cystatin C · ml/min/1,73 m²'],['cgIndexed','CrCl overflatejustert · ml/min/1,73 m² (kun når kilden krever det)']];
function renalAreaName(p){return p.bsaMethod==='mosteller'?'Mosteller':'Du Bois';}
function renalDoseBlank(){return {bsaMethod:'dubois',labEgfr:'',labMethod:'',doseDrug:'',doseCatalogId:'',doseMedId:'',doseAtc:'',doseIndication:'',doseMetric:''};}
// A disposable copy, never part of a session, undo history or export.
let renalDraft=null;
const RENAL_COPY_KEYS=['bsaMethod','age','sex','weight','height','creatinine','scrUnit','stability','dialysis','pregnant','cystatin','cgWeightType','cgWeight','labEgfr','labMethod','egfr','egfrMode','egfrMethod'];
function startRenalDraft(empty=false){
 const source=empty?profileBlank():state.profile;
 const profile={...Object.fromEntries(Object.keys(renalDoseBlank()).map(k=>[k,source[k]])),...Object.fromEntries(RENAL_COPY_KEYS.map(k=>[k,source[k]]))};
 renalDraft={owner:state,empty,profile,display:'absolute',method:profile.egfrMode==='mdrd'?'mdrd':['manual','lab'].includes(profile.egfrMode)?'review':'ckd'};
}
function renalProfile(){return renalDraft?.profile||state.profile;}
function renalMedicines(){return renalDraft?.empty?[]:state.meds;}
function updateRenalDraft(target){
 if(!renalDraft||renalDraft.owner!==state)return;
 const p=renalDraft.profile,key=target.dataset.bind.slice(6);
 if(!Object.hasOwn(p,key))return;
 if(key==='scrUnit'&&p.scrUnit!==target.value){
  const value=IMMCalc.number(p.creatinine);
  if(value>0){
   p.creatinine=String(p.scrUnit==='umol'?value/88.4:value*88.4);
   const input=$('[data-bind="renal.creatinine"]');if(input)input.value=p.creatinine;
  }
 }
 p[key]=target.type==='checkbox'?target.checked:target.value;
 const box=$('[data-pregnancy]');if(box)box.hidden=p.sex!=='female'&&!p.pregnant;
 const badge=$('#creatinine-badge');if(badge)badge.innerHTML=renalBadge(p.creatinine,'creatinine',p);
 const cg=$('#renal-results'),other=$('#renal-other-results');
 if(cg)cg.innerHTML=renalResults();
 if(other)other.innerHTML=renalOtherResults();
 refreshRenalDose();
}
function renalCopyPlan(){
 if(!renalDraft||renalDraft.owner!==state||page!=='renal')return null;
 const p={...renalDraft.profile};
 if(renalDraft.method!=='review')p.egfrMode=renalDraft.method==='mdrd'?'mdrd':'auto';
 syncRenal(p);
 const calc=IMMCalc.evaluate(p);
 if(!calc.valid||(!p.egfr&&(calc.values.cg===null||p.egfrMode!=='auto'))||p.egfrMode==='lab'&&!p.labMethod)return null;
 const labels={bsaMethod:'Kroppsoverflate',age:'Alder (år)',sex:'Kjønn',weight:'Vekt (kg)',height:'Høyde (cm)',creatinine:'Kreatinin',scrUnit:'Kreatininenhet',stability:'Nyrefunksjon',dialysis:'Dialyse',pregnant:'Graviditet',cystatin:'Cystatin C (mg/L)',cgWeightType:'Vektgrunnlag for CrCl',cgWeight:'Oppgitt beregningsvekt (kg)',labEgfr:'Laboratoriets eGFR',labMethod:'Laboratoriemetode',egfr:'Normalisert eGFR (ml/min/1,73 m²)',egfrMethod:'eGFR-metode',egfrMode:'eGFR-kilde'};
 const values={dubois:'Du Bois',mosteller:'Mosteller',male:'Mann',female:'Kvinne',umol:'µmol/L',mgdl:'mg/dL',stable:'Stabil',unstable:'Skiftende',actual:'Faktisk vekt',ideal:'Idealvekt',adjusted:'Justert vekt',ousIdeal:'Idealvekt (OUS)',ousAdjusted:'Justert vekt (OUS)',other:'Annen vekt',lab:'Laboratoriet',manual:'Manuell',auto:'CKD-EPI',mdrd:'MDRD',true:'Ja',false:'Ikke markert'};
 const show=v=>v===''||v==null?'Tomt':Object.hasOwn(values,v)?values[v]:v;
 const changes=RENAL_COPY_KEYS.filter(k=>state.profile[k]!==p[k]);
 return {profile:p,changes,rows:changes.map(k=>`<tr><th scope="row">${esc(labels[k])}</th><td>${esc(show(state.profile[k]))}</td><td>${esc(show(p[k]))}</td></tr>`).join('')};
}
function previewRenalCopy(){
 const plan=renalCopyPlan();
 if(!plan){toast('Kontroller inndata og stabilitet. Beregn eGFR eller CrCl før overføring.');return;}
 if(!plan.changes.length){toast('Pasientoversikten har allerede disse verdiene.');return;}
 const patient=state.profile.patientNumber;
 renalDraft.pending=plan;
 modal('Overfør til pasientoversikt',`<div class="modalbody"><p>Kontroller at tallene gjelder ${patient?'pasient '+esc(patient):'den aktive pasientoversikten'}. Tomme felt i høyre kolonne tømmer tidligere verdier.</p>
 <div class="tablewrap sectiongap"><table class="datatable"><thead><tr><th>Felt</th><th>Nå</th><th>Etter overføring</th></tr></thead><tbody>${plan.rows}</tbody></table></div>
 <p class="hint sectiongap">Normalisert eGFR etter overføring · ${esc(plan.profile.egfr||'—')} ml/min/1,73 m² ${esc(plan.profile.egfrMethod||'')}. Målinger, BMI og kontrollpunkter kan bli beregnet på nytt. Legemiddellisten er uendret.</p></div>`,
 `<div class="modalfoot"><button data-action="close-modal">Avbryt</button><button class="primary" data-action="renal-confirm-copy">Bekreft overføring</button></div>`);
}
function confirmRenalCopy(){
 const plan=renalDraft?.pending;
 if(!plan||page!=='renal'||renalDraft.owner!==state)return;
 if(renalCopyPlan()?.rows!==plan.rows){$('#modal').close();toast('Verdiene har endret seg. Kontroller overføringen på nytt.');return;}
 delete renalDraft.pending;
 for(const k of plan.changes)state.profile[k]=plan.profile[k];
 markChanged();$('#modal').close();step=1;route('workspace');toast('Pasientoversikten er oppdatert.');
}
function renalLabPanel(){return `<details class="renal-lab sectiongap" ${renalProfile().labEgfr?'open':''}><summary>Bruk eGFR fra laboratoriet (for eksempel EKFC)</summary><div class="formgrid sectiongap">${field('Rapportert eGFR (ml/min/1,73 m²)','renal.labEgfr','decimal','Oppgi eksakt tall. Et svar som «>90» kan ikke omregnes som en eksakt verdi.')}${field('Metode på prøvesvaret','renal.labMethod','select','',{options:[['','Velg metode'],['EKFC 2021','EKFC 2021'],['CKD-EPI 2021','CKD-EPI 2021'],['CKD-EPI 2009','CKD-EPI 2009'],['MDRD','MDRD'],['Annen / ikke angitt','Annen / ikke angitt']]})}</div><div id="renal-lab-value">${renalLabValue()}</div><p class="hint sectiongap">${external(RENAL_GUIDES.ekfc,'UNN: overgang til EKFC')} · Et metodebytte kan endre estimatet uten at nyrefunksjonen har endret seg.</p></details>`;}
function renalLabValue(){const p=renalProfile(),lab=IMMCalc.number(p.labEgfr);return p.egfrMode==='lab'&&renalDraft?.method==='review'?'<p class="hint">Laboratorieverdien er valgt.</p>':`<button class="small sectiongap" data-action="renal-use-lab" ${lab>0&&p.labMethod?'':'disabled'}>Bruk laboratorieverdien her</button>`;}
function renalWeightCaution(){
 return `<strong>Vekt ved Cockcroft–Gault.</strong> Kreatinin dannes hovedsakelig i musklene. Ved fedme eller uttalte ødemer kan faktisk vekt gi for høy CrCl. Ved lav muskelmasse kan lavt kreatinin gi et for høyt estimat av nyrefunksjonen.`;
}
function renalBodyHelp(){
 const p=renalProfile(),b=IMMCalc.body(p),kg=v=>!(v>0&&v<=1000)?'—':fmt(v)+' kg';
 return `<p>KMI <strong>${fmt(b.bmi)}</strong></p>
 <ul class="bulletlist sectiongap">
 <li><strong>Faktisk vekt (TBW) · ${kg(IMMCalc.number(p.weight))}</strong><br>Målt vekt, inkludert eventuell ekstra væske. Kan være aktuell ved normalvekt og undervekt. Ved undervekt kan en høyere idealvekt gi for høy CrCl.</li>
 <li><strong>Idealvekt (IBW) · ${kg(b.ideal)}</strong><br>Beregnet fra høyde og kjønn. Ved fedme kan idealvekt gi for lav CrCl.</li>
 <li><strong>Justert vekt (AdjBW) · ${kg(b.adjusted)}</strong><br>Et alternativ ved fedme når kilden støtter det. OUS-formelen legger til 40 % av vekten over idealvekt. Den korrigerer ikke spesifikt for ødem.</li>
 </ul>`;
}
function renalWeightHelp(){
 return `<p class="smalltext sectiongap">${renalWeightCaution()}</p>
 <details class="sectiongap renal-principles"><summary>Vekthjelp · faktisk vekt, idealvekt og justert vekt</summary>
 <div class="sectiongap" id="renal-body-help">${renalBodyHelp()}</div>
 <p class="sectiongap"><strong>Justert vekt</strong> = idealvekt + 0,4 × (faktisk vekt − idealvekt)</p>
 <p class="hint sectiongap">Idealvekt etter OUS = grunnverdi + 0,89 × (høyde i cm − 152,4). Grunnverdien er 49,9 for menn og 45,4 for kvinner. Kalkulatoren viser beregnet idealvekt for voksne fra 152,4 cm og justert vekt når faktisk vekt er minst lik idealvekten.</p>
 <p class="smalltext sectiongap">Velg vekt for CrCl og for dosering i mg/kg hver for seg etter doseringskilden. Normalisert eGFR beregnes uten vekt. For absolutt eGFR brukes høyde og faktisk vekt til å beregne kroppsoverflaten.</p>
 <p class="hint sectiongap">${external(RENAL_GUIDES.creatinine,'Metodebok – kreatinin')} · ${external(RENAL_GUIDES.weights,'OUS – vektformler, side 1')} · ${external(calcSources.sps,'NHS SPS – vektvalg')} · ${external(RENAL_GUIDES.weightStudy,'Winter mfl. – vekt og CrCl')}</p></details>`;
}

// A local comparison must never replace the indexed value in the review.
function renalEgfrResult(method,display='absolute'){
 const p={...renalProfile(),cgWeightType:''},r=IMMCalc.evaluate(p),v=r.values;
 const indexed=display==='indexed',lab=p.egfrMode==='lab',manual=p.egfrMode==='manual';
 const useReview=(lab||manual)&&(!method||method==='review');
 const key=useReview?(lab?'lab':'manual'):method==='mdrd'?'mdrd':v.combined!==null?'combined':v.cys!==null?'cys':'cr';
 const names={lab:'Laboratoriet · '+(p.labMethod||'velg metode'),manual:'Manuelt registrert eGFR',mdrd:'MDRD · standardisert kreatinin',combined:'CKD-EPI 2021 · kreatinin og cystatin C',cys:'CKD-EPI 2012 · cystatin C',cr:'CKD-EPI 2021 · kreatinin'};
 const base=IMMCalc.renalBasis(p,key+'Indexed'),area=IMMCalc.body(p).bsa;
 const value=indexed?base:IMMCalc.renalBasis(p,key+'Absolute');
 const unit=indexed?'ml/min/1,73 m²':'ml/min';
 const n=x=>Number(x).toLocaleString('nb-NO',{maximumFractionDigits:3,useGrouping:false});
 const title=indexed?'Normalisert eGFR':'Absolutt eGFR';
 let missing='';
 if(value===null){
  const age=IMMCalc.number(p.age);
  if(p.dialysis||p.pregnant||p.stability==='unstable')missing='Standardestimatet brukes ikke ved dialyse, graviditet eller akutt endring i nyrefunksjonen.';
  else if(!(age>=18&&age<140))missing='Oppgi alder. eGFR beregnes her for voksne fra 18 år.';
  else if(p.stability!=='stable')missing='Avklar om nyrefunksjonen er stabil.';
  else if(base===null&&useReview)missing=lab?'Oppgi en eksakt eGFR og velg laboratoriets metode.':'Kontroller at eGFR i gjennomgangen er et eksakt, positivt tall.';
  else if(base===null)missing=r.messages.join(' ')||(key==='mdrd'?'Oppgi kreatinin.':'Oppgi kreatinin eller cystatin C.');
  else missing='Oppgi høyde i cm og faktisk vekt i kg for å beregne absolutt eGFR.';
 }
 const height=n(IMMCalc.number(p.height)),weight=n(IMMCalc.number(p.weight));
 const result=`<strong data-result="egfr-${display}">${fmt(value)} ${unit}</strong>`;
 return `<section class="renal-formula sectiongap"><h3>${title}</h3>
 <p class="hint">${esc(names[key])}${!indexed&&base!==null?' · Normalisert '+fmt(base)+' ml/min/1,73 m²':''}${base!==null?renalBadge(base):''}</p>
 ${indexed?`<p class="renal-equation" data-normalized-formula>Normalisert eGFR = ${result}</p>
 <p class="hint">Verdien brukes direkte. Høyde og vekt inngår ikke i denne beregningen.</p>`:
 `<p class="renal-equation">Normalisert eGFR × kroppsoverflate ÷ 1,73</p>
 ${value!==null?`<div data-absolute-substitution><p class="smalltext">Kroppsoverflate (${renalAreaName(p)}) = ${p.bsaMethod==='mosteller'?`√(${height} cm × ${weight} kg ÷ 3600)`:`0,007184 × (${height} cm)<sup>0,725</sup> × (${weight} kg)<sup>0,425</sup>`} ≈ ${fmt(area,3)} m²</p>
 <p class="renal-equation">${n(base)} × ${n(area)} ÷ 1,73 ≈ ${result}</p></div>`:''}`}
 ${missing?`<p class="hint">${esc(missing)}</p>`:''}</section>
 <p class="hint sectiongap"><strong>Normalisert</strong> gjelder en standard kroppsoverflate på 1,73 m². <strong>Absolutt</strong> gjelder pasientens faktiske kroppsoverflate.</p>
 ${key==='mdrd'?'<p class="hint">MDRD er en eldre formel. Her brukes standardisert kreatinin uten etnisitetsfaktor.</p>':''}
 <p class="hint">${external(RENAL_GUIDES.absolute,'Metodebok · eGFR og dosering')}${key==='mdrd'?' · '+external(RENAL_GUIDES.mdrd,'MDRD-formelen'):''}</p>`;
}
function refreshRenalEgfr(){
 const el=$('#renal-egfr-result');
 if(!el)return;
 const method=$('#renal-method');
 $('#renal-area-choice').hidden=renalDraft?.display==='indexed';
 const lab=$('#renal-lab-value');if(lab)lab.innerHTML=renalLabValue();
 el.innerHTML=renalEgfrResult(method.value,$('[name="renal-display"]:checked')?.value);
}
function renalCgFormula(p,r){
 const female=p.sex==='female',knownSex=['male','female'].includes(p.sex),factor=female?' × 0,85':'',valid=r.values.cg!==null;
 const n=v=>Number(v).toLocaleString('nb-NO',{maximumFractionDigits:6,useGrouping:false});
 const fraction=(top,bottom)=>`<span class="renal-fraction"><span>${top}</span><span>${bottom}</span></span>`;
 const scr=IMMCalc.number(p.creatinine),denominator=p.scrUnit==='umol'?`72 × (${n(scr)} ÷ 88,4)`:`72 × ${n(scr)}`;
 return `<section class="renal-formula sectiongap"><h3>Kreatininclearance ${valid?renalBadge(r.values.cg,'cg'):''}</h3><div class="renal-equation"><span>CrCl =</span>${fraction('(140 − alder) × vekt','72 × S-kreatinin')}${knownSex?`<span>${factor}</span>`:''}</div><p class="hint">Alder i år · vekt i kg · kreatinin i mg/dL.${knownSex?(female?' Kvinne: faktor 0,85.':' Mann: faktor 1.'):' Multipliser med 0,85 for kvinne, 1 for mann.'}</p>
 ${valid?`<h4 class="sectiongap">Med dine verdier</h4><div class="renal-equation" data-cg-substitution><span>CrCl =</span>${fraction(`(140 − ${n(IMMCalc.number(p.age))}) × ${n(r.cgWeight)}`,denominator)}<span>${factor} = <strong data-result="cg">${fmt(r.values.cg)} ml/min</strong></span></div>${p.scrUnit==='umol'?`<p class="hint">Kreatinin ${n(scr)} µmol/L deles på 88,4 for å få mg/dL.</p>`:''}`:''}
 </section>`;
}
function renalDoseDrug(){const p=renalProfile(),c=medicineIndex.get(p.doseCatalogId);return {name:p.doseDrug,catalogId:c?.id||'',atc:p.doseAtc||c?.atc||''};}
function renalDrugLinks(){const d=renalDoseDrug(),c=medicineIndex.get(d.catalogId),m=renalMedicines().find(x=>x.id===renalProfile().doseMedId);return `${m?`<p class="smalltext sectiongap"><strong>Registrert bruk:</strong> ${esc(doseText(actualUse(m).dose,m)||'Ikke angitt')} · ${esc(m.status||m.schedule||'')}</p>`:''}<div class="actions sectiongap">${c?.spc?external(c.spc,'Preparatomtale','button small'):''}${external(RENAL_GUIDES.handbook,'Legemiddelhåndboka','button small')}${/^(J|P)/.test(d.atc)?external(RENAL_GUIDES.ous,'OUS: antiinfektiva','button small'):''}${external(RENAL_GUIDES.uptodate,'UpToDate Kidney Dosing','button small')}${d.name?external(drugSourceUrl(d,'nyre'),'Flere dosekilder for legemidlet','button small'):''}</div>`;}
function renalDosePanel(){const p=renalProfile();return `<section class="panel sectiongap renal-dose-panel"><div class="panelhead"><div><h3>Finn doseringsgrunnlaget</h3><p class="smalltext muted">Velg legemiddel og sammenlign riktig nyrefunksjonsmål med doseringsrådet i kilden.</p></div></div><div class="panelbody"><div class="formgrid">${renalMedicines().length?`<label class="field">Velg fra legemiddellisten<select id="renal-review-drug"><option value="">Velg legemiddel</option>${renalMedicines().map(m=>`<option value="${esc(m.id)}" ${m.id===p.doseMedId?'selected':''}>${esc(m.name)}</option>`).join('')}</select></label>`:''}<label class="field">Legemiddel / formulering<input id="renal-drug" value="${esc(p.doseDrug)}" autocomplete="off" placeholder="Søk i FEST eller skriv selv" aria-controls="renal-drug-suggestions" aria-expanded="false"></label></div><div id="renal-drug-suggestions" class="suggestions"></div><div id="renal-drug-links">${renalDrugLinks()}</div><div class="formgrid sectiongap">${field('Indikasjon og administrasjonsvei','renal.doseIndication','text','For eksempel herpesencefalitt · intravenøst.')}${field('Nyrefunksjonsmål som kilden bruker','renal.doseMetric','select','Kontroller både metode og enhet i den konkrete tabellen.',{options:RENAL_METRICS})}</div><div id="renal-dose-basis" class="notice info sectiongap">${renalDoseBasis()}</div><details class="sectiongap renal-principles"><summary>Hva må vurderes ved dosejustering?</summary><ul class="bulletlist sectiongap"><li>${renalWeightCaution()}</li>
 <li><strong>Før du endrer dosen.</strong> Sjekk hvilken vekt kilden bruker for CrCl og hvilken den bruker for en eventuell dose i mg/kg. De kan være ulike. Avklar vektgrunnlaget hvis valg av faktisk vekt, idealvekt eller justert vekt flytter CrCl over eller under en dosegrense.</li>
 <li><strong>Vedlikehold:</strong> redusert dose, lengre intervall eller begge deler – etter legemidlets egenskaper og kilde. Nyrefunksjon alene gir ingen universell doseprosent.</li><li><strong>Metningsdose:</strong> bestemmes blant annet av distribusjonsvolum og behov for rask effekt. Den skal vurderes separat fra vedlikeholdsdosen.</li><li><strong>Akkumulering:</strong> ta med aktive metabolitter, terapeutisk vindu og øvrige risikofaktorer.</li><li><strong>Nær en dosegrense:</strong> kontroller prøvetrend og metode. Kombinert kreatinin/cystatin C eller målt GFR kan være aktuelt.</li><li><strong>Akutt nyreskade eller dialyse:</strong> bruk egne råd for situasjonen, dialyseform og tidspunkt. Standardestimatene brukes ikke i disse situasjonene.</li></ul><p class="hint sectiongap">${external(RENAL_GUIDES.creatinine,'Metodebok – kreatinin')} · ${external(RENAL_GUIDES.handbook,'Legemiddelhåndboka – doseringsprinsipper')} · ${external(calcSources.dosing,'NIDDK – valg av estimat og kroppsoverflate')} · ${external(calcSources.sps,'NHS SPS – metode og vekt')} · ${external(RENAL_GUIDES.ous,'OUS – nyresykdom, dialyse og overvekt')}</p></details></div></section>`;}
function renalDoseBasis(){const p=renalProfile(),v=IMMCalc.renalBasis(p,p.doseMetric),label=RENAL_METRICS.find(x=>x[0]===p.doseMetric)?.[1];return p.doseMetric?`<strong>${esc(label||'Ukjent metode')}: ${fmt(v)}</strong>${/Absolute$|^cgIndexed$/.test(p.doseMetric)?` · Kroppsoverflate (${renalAreaName(p)})`:''}<p class="smalltext">${v===null?'Verdien kan ikke beregnes med nåværende inndata. Kontroller alder, stabilitet, prøver og eventuelt høyde/vekt.':'Sammenlign med grenseverdiene i doseringskilden. Andre vilkår som alder, indikasjon og kroppsvekt kan også bestemme dosen.'}</p>`:'Velg nyrefunksjonsmål etter at du har åpnet doseringskilden.';}
function refreshRenalDose(){refreshRenalEgfr();for(const [id,fn]of [['renal-body-help',renalBodyHelp],['renal-dose-basis',renalDoseBasis]]){const el=$('#'+id);if(el)el.innerHTML=fn();}}
function selectRenalDrug(m,medId=''){if(!renalDraft)return;Object.assign(renalProfile(),{doseDrug:m.name||'',doseCatalogId:m.catalogId||m.id||'',doseMedId:medId,doseAtc:m.atc||'',doseIndication:m.indication||'',doseMetric:''});preserveWorkView(()=>render());}
document.addEventListener('input',e=>{if(!renalDraft||e.target.id!=='renal-drug')return;const p=renalProfile();Object.assign(p,{doseDrug:e.target.value,doseCatalogId:'',doseMedId:'',doseAtc:''});const list=searchMedicines(e.target.value);$('#renal-drug-suggestions').innerHTML=list.map(m=>`<button type="button" data-action="renal-select-drug" data-id="${esc(m.id)}"><strong>${esc(m.name)}</strong><small>${esc(m.atc)} · ${esc(m.producer||'')}</small></button>`).join('');e.target.setAttribute('aria-expanded',String(list.length>0));const selected=$('#renal-review-drug');if(selected)selected.value='';$('#renal-drug-links').innerHTML=renalDrugLinks();refreshRenalDose();});
document.addEventListener('change',e=>{if(e.target.id==='renal-review-drug'){const m=renalMedicines().find(m=>m.id===e.target.value);if(m)selectRenalDrug(m,m.id);}});
document.addEventListener('click',e=>{const t=e.target.closest('[data-action]');if(!t)return;const a=t.dataset.action;
 if(!renalDraft||page!=='renal')return;
 if(a==='renal-clear'||a==='renal-reload'){startRenalDraft(a==='renal-clear');preserveWorkView(()=>render());return;}
 if(a==='renal-preview'){previewRenalCopy();return;}
 if(a==='renal-confirm-copy'){confirmRenalCopy();return;}
 if(a==='renal-select-drug'){const m=medicineIndex.get(t.dataset.id);if(m)selectRenalDrug(m);}
 if(a==='renal-use-lab'){if(!(IMMCalc.number(renalProfile().labEgfr)>0)||!renalProfile().labMethod)return;renalProfile().egfrMode='lab';renalDraft.method='review';preserveWorkView(()=>render());toast('Laboratoriets eGFR brukes i kalkulatoren.');}
});
