const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const DATA=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8'));DATA.catalog=JSON.parse(fs.readFileSync(__dirname+'/catalog/catalog.json','utf8'));DATA.older.translations=JSON.parse(fs.readFileSync(__dirname+'/start-nb.json','utf8'));Object.assign(DATA.older.translations,JSON.parse(fs.readFileSync(__dirname+'/stopp-nb.json','utf8')));DATA.older.translationNotes=JSON.parse(fs.readFileSync(__dirname+'/stopp-notes-nb.json','utf8'));DATA.older.parameters=JSON.parse(fs.readFileSync(__dirname+'/criteria-parameters.json','utf8'));
DATA.natural=JSON.parse(fs.readFileSync(__dirname+'/natural-products.json','utf8'));
const context={IMMCalc:require('./calculators.js'),DATA,URLSearchParams,URL,console,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},location:{href:'http://localhost/index.html',search:''},localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:{dataset:{}}},window:{addEventListener(){}}};
vm.createContext(context);
const files=JSON.parse(fs.readFileSync(__dirname+'/app-files.json','utf8'));
let app=files.map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');app=app.slice(0,app.lastIndexOf("if(resourceOnly){page='library'"));vm.runInContext(app,context);context.IMMDose=context.window.IMMDose;
let count=0;const check=(name,script)=>{assert.equal(vm.runInContext(script,context),true,name);count++;};
const run=s=>vm.runInContext(s,context);

for(const [form,unit] of [['Øyedråper, oppløsning','dråpe'],['Øyedråper, suspensjon 1 mg/ml','dråpe'],['Øye- og øredråper','dråpe'],['Inhalasjonsaerosol','dose'],['Inhalasjonspulver, harde kapsler','dose'],['Inhalasjonsvæske til nebulisator','dose'],['Injeksjonsvæske, oppløsning i ferdigfylt sprøyte','enhet'],['Pulver til infusjonsvæske','enhet'],['Tablett','tablett'],['Kapsel, hard','kapsel'],['Øyesalve','enhet'],['Øyegel','enhet'],['','enhet']])check('form-specific shorthand unit '+form,`IMMDose.inferUnit(${JSON.stringify(form)})===${JSON.stringify(unit)}`);
check('eye drop code uses drops morning and evening',`IMMDose.parse('1+1',IMMDose.inferUnit('Øyedråper')).text==='1 dråpe morgen, 1 dråpe kveld'`);
check('inhalation and injection plural',`IMMDose.parse('2+2','dose').text==='2 doser morgen, 2 doser kveld'&&IMMDose.parse('2+2','enhet').text==='2 enheter morgen, 2 enheter kveld'`);
check('explicit saved unit is preserved',`doseText('1+1',{form:'Injeksjonsvæske',doseUnit:'ml'})==='1 ml morgen, 1 ml kveld'`);
check('copy buttons include all sources and actual reporter',`(()=>{const html=doseSourceGrid([{name:'dose_baseline',label:'Utgangsliste',dose:'1+1'},{name:'dose_kj',label:'KJ',dose:''}],{dose:''},'dråpe');return (html.match(/data-dose-copy="next"/g)||[]).length===2&&(html.match(/data-dose-copy="all"/g)||[]).length===1&&html.includes('data-to="dose_actual"')&&html.includes('1 dråpe morgen, 1 dråpe kveld');})()`);
check('copy all only on the baseline source',`!doseSourceGrid([{name:'dose_other',label:'Annen',dose:''}],{dose:''},'enhet').includes('data-dose-copy="all"')`);
check('copy next/all updates entire draft without mutating saved medicine or reporter history',`(()=>{
 const oldRefresh=refreshDoseInput,oldCapture=captureDraft,oldToast=toast;let captured=0,refreshed=0;refreshDoseInput=()=>refreshed++;captureDraft=()=>captured++;toast=()=>{};
 try{
 const saved=JSON.stringify(state),fields={},notes={},names=['dose_baseline','dose_kj','dose_actual'];
 for(const name of names){notes[name]={textContent:''};for(const prefix of ['dose_','comment_','initiative_'])fields[name.replace(/^dose_/,prefix)]={name:name.replace(/^dose_/,prefix),value:'',matches:()=>true,closest:()=>({querySelector:()=>notes[name]})};}
 const form={elements:fields,querySelectorAll:()=>names.map(n=>fields[n])},button={dataset:{from:'dose_baseline',to:'dose_kj',doseCopy:'next'},closest:()=>form};
 fields.dose_baseline.value='2u man, tors';fields.comment_baseline.value='Fiktiv kommentar';fields.initiative_baseline.value='patient';fields.dose_actual.value='3x1';
 copyDoseSource(button);if(fields.dose_kj.value!=='2u man, tors'||fields.comment_kj.value!=='Fiktiv kommentar'||fields.initiative_kj.value!=='patient'||fields.dose_actual.value!=='3x1'||captured!==1||refreshed!==1)return false;
 button.dataset.doseCopy='all';fields.comment_baseline.value='';fields.initiative_baseline.value='';copyDoseSource(button);
 if(fields.dose_actual.value!=='2u man, tors'||fields.comment_kj.value!==''||fields.initiative_kj.value!==''||notes.dose_kj.textContent!==''||captured!==2||refreshed!==3)return false;
 fields.dose_baseline.value='';copyDoseSource(button);return fields.dose_kj.value==='2u man, tors'&&captured===2&&JSON.stringify(state)===saved;
 }finally{refreshDoseInput=oldRefresh;captureDraft=oldCapture;toast=oldToast;}
})()`);

check('schema',String.raw`state.version===3 && SOURCE_TYPES.every(s=>s[0]!=='P') && state.lms.sourceList.length===2`);
check('worksheet coverage',String.raw`INTERVIEW.length===15&&REVIEW_SUB[6].length===7&&REVIEW_SUB[7].length===9`);
check('sex specific question',String.raw`state.profile.sex='female';!interviewChecks().includes('Potenslegemidler')`);
check('male question',String.raw`state.profile.sex='male';interviewChecks().includes('Potenslegemidler')`);
for(const [code,text] of [['1x1','1 tablett daglig'],['1+0','1 tablett morgen'],['0+1','1 tablett kveld'],['0+1+0+0','1 tablett formiddag'],['0+0+1+0','1 tablett ettermiddag'],['2+2','2 tabletter morgen, 2 tabletter kveld'],['1+1+2','1 tablett morgen, 1 tablett middag, 2 tabletter kveld'],['1→ x 3','1 tablett inntil 3 ganger daglig'],['1u man','1 tablett ukentlig på mandag'],['0','Pauset (nullet)'],['S','Seponert (avsluttet)']])check('dose '+code,String.raw`IMMDose.parse(${JSON.stringify(code)},'tablett').text===${JSON.stringify(text)}`);
for(const [text,code] of [['1 tablett daglig','1x1'],['2 tabletter morgen og kveld','2+2'],['1 tablett ukentlig på mandag','1u man'],['1 tablett inntil 3 ganger daglig','1→ x 3'],['½+0','0,5+0'],['1 tablett ukentlig på lørdag','1u lør']])check('prose '+text,String.raw`IMMDose.parse(${JSON.stringify(text)},'tablett').code===${JSON.stringify(code)}`);
check('never mg to tablets',String.raw`!IMMDose.parse('10 mg daglig','tablett').recognized && IMMDose.parse('10 mg daglig','mg').code==='10x1'`);
check('complex prose retained',String.raw`IMMDose.parse('1–2 tabletter ved smerter, maks 4 per døgn','tablett').text==='1–2 tabletter ved smerter, maks 4 per døgn'`);
check('weekly unknown day retained',String.raw`!IMMDose.parse('1u feil','tablett').recognized`);
check('two weekdays use dose per day and canonical order',`(()=>{const p=IMMDose.parse('2u tors, man','tablett');return p.code==='2u man, tors'&&p.days.join(',')==='man,tors'&&p.amount===2&&p.text==='2 tabletter hver mandag og torsdag';})()`);
check('weekly prose supports multiple days',`IMMDose.parse('1 tablett ukentlig på mandag og torsdag','tablett').code==='1u man, tors'`);
check('English multiple days does not say once weekly',`IMMDose.english('1u man, tors','tablett').text==='1 tablet on Monday and Thursday each week'`);
for(const raw of ['1u man, feil','1u man, man','1u man 2u tors','1u man,'])check('ambiguous weekly text is retained '+raw,`!IMMDose.parse(${JSON.stringify(raw)},'tablett').recognized`);
check('weekday toggles and amount edit preserve selection',`(()=>{
 const oldRefresh=refreshDoseInput,oldCapture=captureDraft;refreshDoseInput=()=>{};captureDraft=()=>{};
 try{const amount={value:'1'},block={querySelector:()=>amount},form={elements:{doseUnit:{value:'tablett'}}},input={value:'1u',closest:s=>s==='form'?form:block};
 applyWeekday(input,'man');applyWeekday(input,'tors');if(input.value!=='1u man, tors')return false;
 amount.value='2';applyWeekdays(input,IMMDose.parse(input.value).days);if(input.value!=='2u man, tors')return false;
 applyWeekday(input,'man');if(input.value!=='2u tors')return false;applyWeekday(input,'tors');return input.value==='2u';
 }finally{refreshDoseInput=oldRefresh;captureDraft=oldCapture;}
})()`);
check('weekly amount input preserves days and rejects incomplete or invalid amounts',`(()=>{
 const oldRefresh=refreshDoseInput,oldCapture=captureDraft;refreshDoseInput=()=>{};captureDraft=()=>{};
 try{const amount={value:'2',dataset:{target:'dose_baseline'},setCustomValidity(v){this.error=v;}},block={querySelector:()=>amount},form={elements:{doseUnit:{value:'tablett'}}},input={value:'1u man, tors',closest:s=>s==='form'?form:block};form.elements.dose_baseline=input;amount.closest=()=>form;
 updateWeeklyAmount(amount);if(input.value!=='2u man, tors'||amount.error)return false;
 for(const raw of ['','0','-2','2,','abc']){amount.value=raw;updateWeeklyAmount(amount);if(!amount.error||input.value!=='2u man, tors')return false;}
 amount.value='2,50';updateWeeklyAmount(amount);return input.value==='2,5u man, tors'&&amount.value==='2,50'&&!amount.error;
 }finally{refreshDoseInput=oldRefresh;captureDraft=oldCapture;}
})()`);
for(const [code,text] of [
 ['1x1','1 tablet once daily'],['1+0','1 tablet in the morning'],['0+1','1 tablet in the evening'],
 ['0+1+0+0','1 tablet in the late morning'],['0+0+1+0','1 tablet in the afternoon'],
 ['1+1','1 tablet in the morning, 1 tablet in the evening'],['2+2','2 tablets in the morning, 2 tablets in the evening'],
 ['1x3','1 tablet 3 times daily'],['1+1+2','1 tablet in the morning, 1 tablet at midday, 2 tablets in the evening'],
 ['1→ x 3','1 tablet up to 3 times daily'],['1u','1 tablet once weekly (weekday not specified)'],
 ['vb','As needed – specify dose and actual use'],['uregelmessig','Irregular use – specify dose and actual use'],
 ['eo','As prescribed / according to medication chart'],['e.a','As agreed'],['bil','Bilaterally'],
 ['h øye','Right eye'],['v øye','Left eye'],['0','Temporarily withheld'],['S','Discontinued'],
 ['½+0','0.5 tablets in the morning'],['1,5x2','1.5 tablets 2 times daily'],
 ['1 tablett inntil 3 ganger daglig','1 tablet up to 3 times daily'],
 ['10 mg daglig','10 mg once daily'],
 ['1–2 tabletter ved smerter, maks 4 per døgn','1–2 tablets as needed for pain, maximum 4 per day'],
 ['0,5 ml ved behov, maks 2 ml daglig','0.5 mL as needed, maximum 2 mL per day']
])check('English dosage '+code,`IMMDose.english(${JSON.stringify(code)},'tablett').translated&&IMMDose.english(${JSON.stringify(code)},'tablett').text===${JSON.stringify(text)}`);
for(const [day,text] of [['man','Monday'],['tir','Tuesday'],['ons','Wednesday'],['tors','Thursday'],['fre','Friday'],['lør','Saturday'],['søn','Sunday']])check('English weekday '+day,`IMMDose.english('1u ${day}','tablett').text==='1 tablet once weekly on ${text}'`);
for(const [unit,one,two] of [['tablett','tablet','tablets'],['kapsel','capsule','capsules'],['dråpe','drop','drops'],['dose','dose','doses'],['puff','puff','puffs'],['plaster','patch','patches'],['mg','mg','mg'],['µg','microgram','micrograms'],['ml','mL','mL'],['IE','IU','IU'],['enhet','unit','units']])check('English dosage unit '+unit,`IMMDose.english('1x1',${JSON.stringify(unit)}).text==='1 ${one} once daily'&&IMMDose.english('2x1',${JSON.stringify(unit)}).text==='2 ${two} once daily'`);
for(const text of ['1u feil','Ikke ta 1 tablett ved behov','1 tablett hvis blodtrykket er over avtalt grense','2–1 tabletter ved behov','1 tablett ved behov, maks 4 per døgn, ikke ved feber'])check('Unknown English dose retains complete original '+text,`!IMMDose.english(${JSON.stringify(text)},'tablett').translated&&IMMDose.english(${JSON.stringify(text)},'tablett').text===${JSON.stringify(text)}`);
run(String.raw`state=blank();state.meds=[{id:'a',name:'A',atc:'B01AA03',doseUnit:'tablett',observations:{baseline:{dose:'1x1',comment:'EPJ'},kj:{dose:'1 tablett daglig',comment:'KJ'}},actualUses:{patient:{dose:'1 tablett daglig',comment:'Pasient'}}}];`);
check('dose normalization',String.raw`!discrepancy(state.meds[0]).different&&!discrepancy(state.meds[0]).missing`);
check('equivalent source doses have no discrepancy symbol',String.raw`!medTable().includes('class="source-difference-symbol"')`);
check('mismatch',String.raw`state.meds[0].observations.kj.dose='2x1';discrepancy(state.meds[0]).different`);
check('one source mismatch renders one labeled symbol beside its dose',String.raw`const mismatchHtml=medTable();(mismatchHtml.match(/class="source-difference-symbol"/g)||[]).length===1&&mismatchHtml.includes('data-source-id="kj"><div class="source-dose-value"><span class="source-difference-symbol"')&&mismatchHtml.includes('aria-label="Avvik fra oppgitt faktisk bruk"')`);
check('resolution does not hide original source disagreement',String.raw`state.meds[0].reconciliation='Avklart';medTable().includes('class="source-difference-symbol"')`);
check('unequal sources flagged even with missing actual use',String.raw`state.meds[0].actualUses.patient.dose='  ';(medTable().match(/class="source-difference-symbol"/g)||[]).length===2&&discrepancy(state.meds[0]).different&&discrepancy(state.meds[0]).missing&&discrepancy(state.meds[0]).label==='Avvik mellom kilder'`);
check('missing source is not a discrepancy',String.raw`state.meds[0].actualUses.patient.dose='1 tablett daglig';state.meds[0].observations.kj.dose='  ';!medTable().includes('class="source-difference-symbol"')&&discrepancy(state.meds[0]).missing`);
run(String.raw`state.meds[0].observations.kj.dose='2x1';state.meds[0].reconciliation='Ikke avklart';`);
check('actual reporter switch never aliases patient',String.raw`state.lms.sourceList.push({id:'r',type:'PR',name:'Pårørende',relation:'Ektefelle'});actualUse(state.meds[0]).dose===''&&discrepancy(state.meds[0]).missing&&reporterLabel().includes('Ektefelle')`);
check('unreported relative retains source-source discrepancy',String.raw`(medTable().match(/class="source-difference-symbol"/g)||[]).length===2`);
check('relative report isolated',String.raw`state.meds[0].actualUses.r={dose:'2x1'};actualUse(state.meds[0]).dose==='2x1'&&state.meds[0].actualUses.patient.dose==='1 tablett daglig'`);
check('relative actual use is the comparison basis',String.raw`const relativeHtml=medTable();(relativeHtml.match(/class="source-difference-symbol"/g)||[]).length===1&&relativeHtml.includes('data-source-id="baseline"><div class="source-dose-value"><span class="source-difference-symbol"')`);
check('save invalidates reconciliation, preserves other reporter',String.raw`const saved=saveMedication({name:'A',reporterId:'r',doseUnit:'tablett',dose_actual:'3x1',dose_baseline:'3x1',dose_kj:'3x1'},state.meds[0]);saved.reconciliation==='Ikke avklart'&&saved.actualUses.patient.dose==='1 tablett daglig'&&saved.actualUses.r.dose==='3x1'`);
check('v3 import preserves reports and comments',String.raw`const cp=cleanImported({format:'IMM-Kompass',version:3,state},false);cp.meds[0].actualUses.patient.comment==='Pasient'&&cp.meds[0].actualUses[cp.lms.sourceList[2].id].dose==='2x1'&&cp.meds[0].observations[cp.lms.sourceList[0].id].comment==='EPJ'`);
check('v2 patient source migration',String.raw`const old=blank();old.version=2;old.lms.sourceList.push({id:'p',type:'P',name:'Pasient'});old.meds=[{id:'m',name:'A',dose:'2x1',observations:{p:'1x1',baseline:'1x1',kj:'2x1'},reconciliation:'Avklart'}];const migrated=cleanImported({format:'IMM-Kompass',version:2,state:old},true);migrated.lms.sourceList.length===2&&migrated.meds[0].actualUses.patient.dose==='1x1'&&migrated.meds[0].legacyPatient.includes('2x1')&&migrated.meds[0].reconciliation==='Ikke avklart'`);
run(String.raw`state=blank();Object.assign(state.profile,{age:'60',sex:'male',creatinine:'88.4',cystatin:'1',stability:'stable'});syncRenal();`);
check('combined transfer',String.raw`state.profile.egfrMethod.includes('kreatinin/cystatin')&&Number(state.profile.egfr)>80`);
check('manual survives',String.raw`state.profile.egfrMode='manual';state.profile.egfr='42';state.profile.creatinine='200';syncRenal();state.profile.egfr==='42'`);
check('auto invalidation',String.raw`state.profile.egfrMode='auto';state.profile.stability='unstable';syncRenal();state.profile.egfr===''`);
for(const [value,stage] of [[90,'G1'],[89,'G2'],[60,'G2'],[59,'G3a'],[45,'G3a'],[44,'G3b'],[30,'G3b'],[29,'G4'],[15,'G4'],[14,'G5']])check('renal boundary '+value,String.raw`renalCategory(${value}).code==='${stage}'`);
check('invalid kidney values not classed',String.raw`renalCategory(0)===null&&renalCategory('abc')===null`);
check('CrCl not staged',String.raw`!renalBadge(20,'cg').includes('G4')&&renalBadge(20,'cg').includes('kreatininclearance')`);
run(String.raw`state=blank();`);
check('age missing no geriatric alert',String.raw`!olderEligibility().stopp&&!olderEligibility().start`);
check('age64',String.raw`state.profile.age='64';state.profile.fall=true;!olderEligibility().stopp&&!olderEligibility().fall`);
check('age65 STOPP, START excluded as NO wording',String.raw`state.profile.age='65';state.profile.endOfLife='no';olderEligibility().stopp&&olderEligibility().fall&&!olderEligibility().start`);
check('age66 START',String.raw`state.profile.age='66';olderEligibility().start`);
check('end of life excludes START',String.raw`state.profile.endOfLife='yes';!olderEligibility().start`);
check('unknown end of life not assumed no',String.raw`state.profile.endOfLife='';!olderEligibility().start`);
check('frailty alone not sufficient',String.raw`state.profile.frail=true;!olderEligibility().frail`);
check('two frail conditions not sufficient',String.raw`state.profile.frailAdl='yes';state.profile.frailIrreversible='yes';!olderEligibility().frail`);
check('all frail conditions',String.raw`state.profile.frailPrognosis='yes';olderEligibility().frail`);
check('three general STOPP checks manual',String.raw`DATA.older.criteria.filter(r=>r.tool==='STOPP'&&!r.atc.length).map(r=>r.id).join(',')==='STOPP-A1,STOPP-A2,STOPP-A3'`);
check('quetiapine exempt from Parkinson criterion',String.raw`!olderHits({atc:'N05AH04'}).some(r=>r.id==='STOPP-D12')`);
check('lithium not antipsychotic falls class',String.raw`!olderHits({atc:'N05AN01'}).some(r=>r.id==='STOPP-K2')`);
check('manual START selection visible even unassessed',String.raw`state.startChecks['START-L1']='';startCandidates().some(r=>r.id==='START-L1')`);
check('opioid hint generated',String.raw`state.meds=[{atc:'N02AA01',status:'Uendret',schedule:'Fast'}];startCandidates().some(r=>r.id==='START-K2')`);
check('stopped opioids do not trigger new START hint',String.raw`state.meds[0].status='Seponert';!startCandidates().some(r=>r.id==='START-K2')`);
check('ATC does not imply atrial fibrillation',String.raw`state.meds=[{atc:'C07AB02',indication:'ukjent'}];!startCandidates().some(r=>r.id==='START-C1')`);
check('diagnosis code is just a hint',String.raw`state.meds[0].diagnosisSystem='ICD-10';state.meds[0].diagnosisCode='I48.0';startCandidates().some(r=>r.id==='START-C1')&&!state.startChecks['START-C1']`);
run(String.raw`state=blank();const mk=(atc,id)=>({id,name:atc,atc});`);
// Independent expected examples checked against DMP's public interaction search, 22.10.2026.
check('warfarin systemic ibuprofen red',String.raw`state.meds=[mk('B01AA03','w'),mk('M01AE01','i')];interactionPairs().some(p=>p.level===1)`);
check('NSAID topical does not inherit systemic alert',String.raw`state.meds=[mk('B01AA03','w'),mk('M02AA13','i')];interactionPairs().length===0`);
check('apixaban ritonavir red',String.raw`state.meds=[mk('B01AF02','a'),mk('J05AE03','r')];interactionPairs().some(p=>p.level===1)`);
check('symmetry',String.raw`const before=interactionPairs()[0].ids.join(',');state.meds.reverse();interactionPairs()[0].ids.join(',')===before`);
check('methotrexate NSAID context retained',String.raw`state.meds=[mk('L04AX03','m'),mk('M01AE01','i')];interactionPairs().flatMap(p=>p.ids).some(id=>interactionIndex.get(id).condition.includes('høye doser'))`);
check('no green loaded',String.raw`DATA.catalog.interactions.every(r=>r.level===1||r.level===2)`);
check('no fabricated interaction with unknown drug',String.raw`state.meds=[mk('B01AA03','w'),mk('','u')];!interactionPairs().length&&interactionCoverage().includes('kodegrunnlag')`);
check('public ID links no patient input',String.raw`!interactionSourceUrl(['ID_public']).includes('Pasient')&&new URL(interactionSourceUrl(['ID_public'])).searchParams.get('interactions')==='ID_public'`);
check('renal/taper systemic antihistamine supported',String.raw`medicationSignals({atc:'R06AD01'}).taper.length>0`);
check('topical NSAID no systemic renal flag',String.raw`medicationSignals({atc:'M02AA13'}).renal.length===0`);
check('auto flags are not LRP records',String.raw`state.lrps.length===0`);
run(String.raw`state=blank();state.meds=[{id:'1',name:'A',ingredients:'Paracetamol\nKodein',ingredientsEn:'Paracetamol\nCodeine',schedule:'Fast'},{id:'2',name:'B',ingredients:'Paracetamol',ingredientsEn:'Paracetamol',schedule:'Fast'}];`);
check('NO dedup',String.raw`substanceList('no').text==='Paracetamol\nKodein'`);
check('EN dedup',String.raw`substanceList('en').text==='Paracetamol\nCodeine'`);
check('selection',String.raw`substanceList('no',['2']).text==='Paracetamol'`);
check('empty selection empty',String.raw`substanceList('no',[]).text===''`);
check('English missing blocked',String.raw`state.meds[0].ingredientsEn='';!!substanceList('en').error`);
run(String.raw`state=blank();state.meds=[
 {id:'combo',name:'Paralgin forte',ingredients:'Paracetamol\nKodein',ingredientsEn:'Paracetamol\nCodeine',form:'tab 400 mg/30 mg',doseUnit:'tablett',schedule:'Ved behov',observations:{baseline:{dose:'2x3'}},actualUses:{patient:{dose:'1→ x 3'}}},
 {id:'single',name:'Paracet',ingredients:'Paracetamol',ingredientsEn:'Paracetamol',form:'tab 500 mg',doseUnit:'tablett',schedule:'Fast',actualUses:{patient:{dose:'1x1'}}}
];`);
check('dose export keeps combination with its own strength and actual dose',String.raw`substanceList('no',['combo'],true).text==='Paracetamol / Kodein (tab 400 mg/30 mg) — 1 tablett inntil 3 ganger daglig · Ved behov'`);
check('English export translates dosing and schedule while preserving strength',String.raw`substanceList('en',['combo'],true).text==='Paracetamol / Codeine (tab 400 mg/30 mg) — 1 tablet up to 3 times daily · As needed'`);
check('dose export retains separate medicines sharing a substance',String.raw`substanceList('no',null,true).text.split('\n').length===2&&substanceList('no',null,true).text.includes('Paracetamol (tab 500 mg) — 1 tablett daglig')`);
check('plain export remains deduplicated and without doses',String.raw`substanceList('no').text==='Paracetamol\nKodein'`);
check('empty selection has no dose lines',String.raw`substanceList('no',[],true).text===''`);
check('missing actual dose never falls back to source dose',String.raw`state.meds[0].actualUses.patient.dose='';substanceList('no',['combo'],true).text.includes('Dosering ikke registrert')&&!substanceList('no',['combo'],true).text.includes('3 ganger')`);
check('weekly dose expands without calculating a daily dose',String.raw`state.meds[1].actualUses.patient.dose='1u man';substanceList('no',['single'],true).text.endsWith('1 tablett ukentlig på mandag')`);
check('free text stays on one medicine line',String.raw`state.meds[1].actualUses.patient.dose='1–2 tabletter ved smerter,\nmaks 4 per døgn';substanceList('no',['single'],true).text==='Paracetamol (tab 500 mg) — 1–2 tabletter ved smerter, maks 4 per døgn'`);
check('mg dosing keeps its unit and never becomes tablets',String.raw`state.meds[1].doseUnit='mg';state.meds[1].actualUses.patient.dose='10x1';substanceList('no',['single'],true).text.endsWith('10 mg daglig')`);
check('relative dose is used when relative is the actual-use reporter',String.raw`state.lms.sourceList.push({id:'relative',type:'PR',relation:'Ektefelle'});state.meds[1].actualUses.relative={dose:'5x1'};substanceList('no',['single'],true).text.endsWith('5 mg daglig')`);
check('missing relative dose does not use the old patient dose',String.raw`delete state.meds[1].actualUses.relative;substanceList('no',['single'],true).text.endsWith('Dosering ikke registrert')`);
check('stopped medicine excluded by default and labeled when selected',String.raw`state.meds[1].status='Seponert';!substanceList('no',null,true).text.includes('500 mg')&&substanceList('no',['single'],true).text.endsWith('· Seponert')`);
check('dose export still blocks missing English names',String.raw`state.meds[0].ingredientsEn='';!!substanceList('en',['combo'],true).error`);
run(String.raw`state=blank();state.meds=[{id:'fest',name:'Amlodipin Accord tab 10 mg',form:'Tablett',ingredients:'Amlodipin',ingredientsEn:'Amlodipine',doseUnit:'tablett',schedule:'Fast',actualUses:{patient:{dose:'1x1'}}}];`);
check('FEST strength in the product name is preserved without dose inference',String.raw`substanceList('no',null,true).text==='Amlodipin (Amlodipin Accord tab 10 mg) — 1 tablett daglig'`);
check('FEST name-only strength is also preserved with English ingredients',String.raw`substanceList('en',null,true).text==='Amlodipine (Amlodipin Accord tab 10 mg) — 1 tablet once daily'`);
check('manual form and strength retained when present',String.raw`state.meds[0].form='Tablett 10 mg';substanceList('no',null,true).text==='Amlodipin (Tablett 10 mg) — 1 tablett daglig'`);
check('English missing dosage is explicit',String.raw`state.meds[0].actualUses.patient.dose='';substanceList('en',null,true).text.endsWith('Dose not recorded')&&!substanceList('en',null,true).warning`);
check('English weekly schedule is translated',String.raw`state.meds[0].schedule='Ukentlig / periodisk';state.meds[0].actualUses.patient.dose='1u tors';substanceList('en',null,true).text.endsWith('1 tablet once weekly on Thursday · Weekly / periodic use')`);
check('English status is translated for selected stopped medicine',String.raw`state.meds[0].status='Seponert';substanceList('en',['fest'],true).text.endsWith('· Discontinued')`);
check('Unknown free text is preserved and marked in English export',String.raw`state.meds[0].actualUses.patient.dose='Ikke ta ved feber';const unknownDose=substanceList('en',['fest'],true);unknownDose.text.includes('Original dosage (not translated): Ikke ta ved feber')&&!!unknownDose.warning&&!unknownDose.error`);
check('Unselected unknown instructions do not warn',String.raw`!substanceList('en',[],true).warning&&substanceList('en',[],true).text===''`);
check('English as needed code has no duplicate schedule',String.raw`state.meds[0].status='';state.meds[0].schedule='Ved behov';state.meds[0].actualUses.patient.dose='vb';substanceList('en',['fest'],true).text.endsWith('As needed – specify dose and actual use')`);
run(String.raw`state=blank();state.lrps=[{id:'a',title:'A',problem:'Bakgrunn',action:'Forslag',implemented:false,measure:'Skjult',taperPlan:'Avtalt plan',restartPlan:'Ny vurdering ved symptomer'},{id:'b',title:'B',problem:'Bakgrunn B',action:'Forslag B',implemented:true,measure:'Utført'}];`);
check('journal includes plan, excludes unconfirmed measure',String.raw`journalText().includes('Avtalt plan')&&!journalText().includes('Skjult')&&journalText().includes('Utført')&&journalValidation()===''`);
check('journal order',String.raw`state.lrps.reverse();journalText().indexOf('1. B')<journalText().indexOf('2. A')`);
check('incomplete measure blocked',String.raw`state.lrps[0].measure='';journalValidation().includes('Beskriv iverksatt')`);
check('import keeps clinical plans',String.raw`state.startChecks['START-L1']='review';const imp=cleanImported({format:'IMM-Kompass',version:3,state});imp.lrps[1].taperPlan==='Avtalt plan'&&imp.startChecks['START-L1']==='review'`);
check('draft keeps clinical plans',String.raw`cleanDrafts({'lrp:a':{kind:'lrp',id:'a',values:{taperPlan:'plan',agreement:'avtale',unexpected:'no'}}})['lrp:a'].values.taperPlan==='plan'`);
check('catalog hierarchy',String.raw`DATA.catalog.atc.every(x=>!x[2]||atcIndex.has(x[2]))`);
check('ICD and ICPC included',String.raw`DATA.catalog.diagnoses.some(d=>d[0]==='ICPC-2'&&d[1]==='K78')&&DATA.catalog.diagnoses.some(d=>d[0]==='ICD-10'&&d[1]==='I48.9')`);
check('all original links retained',String.raw`DATA.audit.length===241`);
check('render LMS no missing functions',String.raw`state=blank();!renderLms().includes('Målgruppe for eldrekriterier')`);
check('render LMG practical support',String.raw`step=2;renderWorkspace().includes('Praktisk støtte')`);
check('source region order',String.raw`sourceContext={};sourcePriority({title:'Norsk retningslinje',url:'https://www.helsedirektoratet.no',category:''})<sourcePriority({title:'BNF',url:'https://bnf.nice.org.uk',category:''})`);
check('publisher priority also applies to renal shortcut',String.raw`sourceContext={priority:'dose'};sourcePriority({title:'Helsedirektoratet',url:'https://www.helsedirektoratet.no'})<sourcePriority({title:'UpToDate',url:'https://uptodate.com'})`);
check('invalid manual eGFR visibly flagged',String.raw`renalBadge('0').includes('Ugyldig')&&renalBadge('abc').includes('Ugyldig')&&renalBadge('')===''`);
check('invalid ATC warns about coverage',String.raw`state=blank();state.meds=[{name:'Test',atc:'INVALID'}];interactionCoverage().includes('mangler kodegrunnlag')`);
check('not-assessed exact ATC, not all descendants of M',String.raw`state=blank();state.meds=[{name:'Ibux',atc:'M01AE01'}];!interactionCoverage().includes('ikke vurdert')`);

run(`state=blank();state.profile.age='78';`);
check('START activation visible without end-of-life answer',`startPanel().includes('Avklar behandlingsmålet')&&startPanel().includes('profile.endOfLife')`);
check('invalid older age never eligible',`!olderEligibility({age:'140',endOfLife:'no'}).start`);
run(`state.profile.endOfLife='no';state.meds=[{id:'opioid',name:'Dolcontin',atc:'N02AA01',schedule:'Fast',status:'Uendret'}];`);
check('START card opens and gives trigger',`startPanel().includes('<details open>')&&startPanel().includes('START-K2')&&startReason(olderCriteria.get('START-K2')).includes('Dolcontin')`);
check('PRN opioids do not trigger regular-use criterion',`state.meds[0].schedule='Ved behov';!startCandidates().some(r=>r.id==='START-K2')`);
check('PRN actual dose overrides regular schedule',`state.meds[0].schedule='Fast';state.meds[0].actualUses={patient:{dose:'ved behov'}};!startCandidates().some(r=>r.id==='START-K2')`);
check('stopped actual use does not trigger START',`state.meds[0].actualUses.patient.dose='S';!startCandidates().some(r=>r.id==='START-K2')`);
check('paused actual use does not trigger START',`state.meds[0].actualUses.patient.dose='0';!startCandidates().some(r=>r.id==='START-K2')`);
run(`state.meds[0].actualUses.patient.dose='1+1';state.meds.push({id:'lax',name:'Movicol',atc:'A06AD65',schedule:'Fast'});`);
check('existing laxative shown without declaring omission',`startPanel().includes('Registrert innen den brede legemiddelgruppen: Movicol')&&startPanel().includes('Dette er ikke et automatisk funn')`);
check('clinical confirmation required before LRP',`startPanel().includes('data-id="START-K2" disabled')`);
check('confirmed START enables LRP',`state.startChecks['START-K2']='review';state.startReviews['START-K2']=criterionFingerprint();!startPanel().includes('data-id="START-K2" disabled')`);
check('contraindication prevents START LRP action',`state.startChecks['START-K2']='contra';startPanel().includes('data-id="START-K2" disabled')`);
check('all START criteria available manually',`DATA.older.criteria.filter(r=>r.tool==='START').every(r=>startPanel().includes('value="'+r.id+'"'))`);
run(`state.startChecks={};state.meds=[{name:'Prolia',atc:'M05BX04',status:'Uendret',schedule:'Fast'}];`);
check('active denosumab is not discontinued',`!startCandidates().some(r=>r.id==='START-H6')`);
check('discontinued denosumab triggers follow-up criterion',`state.meds[0].status='Seponert';startCandidates().some(r=>r.id==='START-H6')`);
check('paused denosumab is not automatically discontinued',`state.meds[0].status='Pausert';!startCandidates().some(r=>r.id==='START-H6')`);
run(`state.meds=[{name:'Metoprolol',atc:'C07AB02',schedule:'Fast',diagnosisSystem:'ICPC-2',diagnosisCode:' k78 '}];`);
check('ICPC trigger normalized',`startCandidates().some(r=>r.id==='START-C1')`);
check('free-text AF not silently interpreted',`state.meds[0].diagnosisCode='';state.meds[0].indication='Atrieflimmer';state.profile.diagnoses='Atrieflimmer I48';!startCandidates().some(r=>r.id==='START-C1')`);
run(`state=blank();state.profile.age='78';state.profile.stability='stable';`);
check('no renal STOPP without eGFR',`!olderHits({atc:'A10BA02'}).some(r=>r.section==='E')`);
check('no renal STOPP with normal eGFR',`state.profile.egfr='95';!olderHits({atc:'A10BA02'}).some(r=>r.section==='E')`);
check('STOPP E6 metformin below30 only',`state.profile.egfr='29';olderHits({atc:'A10BA02'}).some(r=>r.id==='STOPP-E6')`);
check('STOPP E6 exact boundary',`state.profile.egfr='30';!olderHits({atc:'A10BA02'}).some(r=>r.id==='STOPP-E6')`);
check('metformin combo needs ingredient evidence',`state.profile.egfr='20';!olderHits({atc:'A10BD19',ingredients:'Linagliptin\\nEmpagliflozin'}).some(r=>r.id==='STOPP-E6')`);
check('renal STOPP disabled for unstable function',`state.profile.stability='unstable';!olderHits({atc:'A10BA02'}).some(r=>r.section==='E')`);
check('START sources do not activate deprescribing filter',`queryParams.set('older','START');olderSourceTags().join(',')==='alder'`);
// Shortcut integration: Shift+L is primary; Alt+L remains available.
check('shortcut is discoverable on add buttons',`[renderLms(),renderDischarge()].every(html=>html.includes('aria-keyshortcuts="Shift+L Alt+L"')&&html.includes('Legg til legemiddel · Shift + L')&&!html.includes('Alt + L'))`);
check('Mac shortcut discoverable on both buttons and in Help',`(()=>{let body='';const old=modal;try{modal=(t,b)=>body=b;showHelp();return [renderLms(),renderDischarge(),body].every(html=>html.includes('⇧L')&&html.includes('⌥L')&&html.includes('Option + L'));}finally{modal=old;}})()`);
let shortcutCalls=0,prevented=0,modalOpen=false;context.document.querySelector=selector=>selector==='#modal'?{open:modalOpen}:null;context.shortcutOpened=()=>{shortcutCalls++;};run(`medModal=shortcutOpened;page='workspace'`);
const shortcutEvent=(extra={})=>({altKey:false,ctrlKey:false,metaKey:false,shiftKey:true,key:'L',code:'KeyL',target:{closest:()=>null},preventDefault(){prevented++;},...extra});
for(const modifier of [{shiftKey:true,altKey:false},{shiftKey:false,altKey:true}]){
 context.shortcutEvent=shortcutEvent(modifier);const before=shortcutCalls;assert.equal(run('medicationShortcut(shortcutEvent)'),true);assert.equal(shortcutCalls,before+1);assert.equal(prevented,shortcutCalls);count++;
 for(const extra of [{shiftKey:false,altKey:false},{shiftKey:true,altKey:true},{ctrlKey:true},{metaKey:true},{repeat:true},{isComposing:true},{defaultPrevented:true},{getModifierState:()=>true},{target:{closest:()=>({})}},{key:'n',code:'KeyN'}]){context.shortcutEvent=shortcutEvent({...modifier,...extra});assert.equal(run('medicationShortcut(shortcutEvent)'),false);count++;}
 modalOpen=true;context.shortcutEvent=shortcutEvent(modifier);assert.equal(run('medicationShortcut(shortcutEvent)'),false);modalOpen=false;count++;
 run(`page='library'`);assert.equal(run('medicationShortcut(shortcutEvent)'),false);count++;
 run(`page='discharge'`);assert.equal(run('medicationShortcut(shortcutEvent)'),true);count++;
 run(`page='workspace'`);
}
context.shortcutEvent=shortcutEvent({ctrlKey:true,shiftKey:false,key:'n',code:'KeyN'});assert.equal(run('medicationShortcut(shortcutEvent)'),false,'Ctrl+N remains a browser command');count++;
context.shortcutEvent=shortcutEvent({altKey:true,shiftKey:false,key:'¬'});assert.equal(run('medicationShortcut(shortcutEvent)'),true,'Mac option output uses physical KeyL');count++;
check('renal button opens explanation instead of external generic search',`(()=>{const before=JSON.parse(JSON.stringify(state));try{state.profile={...state.profile,age:'76',egfr:'40',stability:'stable',dialysis:false,pregnant:false};state.diagnosisList=[];state.meds=[];const m={id:'fiction-renal',atc:'A10BA02',name:'Fiktiv',form:'Tablett'};const h=renalFlag(m);return h.includes('data-action="renal-medicine"')&&h.includes('data-id="fiction-renal"')&&!h.includes('target="_blank"');}finally{state=before;}})()`);
check('exact Norwegian SPC precedes other renal sources and dialog preserves review',`(()=>{const before=JSON.stringify(state);try{const product=DATA.catalog.meds.find(p=>p.atc==='A10BA02');const m={...product,id:'fiction-renal',catalogId:product.id};state.profile={...state.profile,age:'76',egfr:'40',stability:'stable',dialysis:false,pregnant:false};state.meds=[m];state.diagnosisList=[];const snapshot=JSON.stringify(state),h=renalMedicineContent(m);return h.indexOf(esc(product.spc))<h.indexOf(RENAL_GUIDES.handbook)&&h.indexOf(RENAL_GUIDES.handbook)<h.indexOf(RENAL_GUIDES.uptodate)&&h.includes('4.2')&&h.includes('5.2')&&h.includes('ikke at dosen allerede er feil')&&JSON.stringify(state)===snapshot;}finally{state=JSON.parse(before);}})()`);
check('renal diagnosis filters unknown codes and inactive medicine indications',`(()=>{const before=JSON.stringify(state);try{state.diagnosisList=[{system:'ICD-10',code:'N18.3'},{system:'ICD-10',code:'N18.123'}];state.meds=[{diagnosisSystem:'ICD-10',diagnosisCode:'N17.9',status:'Seponert'},{diagnosisSystem:'ICPC-2',diagnosisCode:'U891',schedule:'Fast'}];return renalDiagnoses().length===2&&renalDiagnoses().some(d=>d.code==='U891')&&!renalDiagnoses().some(d=>d.code==='N17.9');}finally{state=JSON.parse(before);}})()`);
check('renal unknown and low renal elimination do not imply safety',`(()=>{const before=JSON.stringify(state);try{state.profile={...state.profile,age:'76',egfr:'40',stability:'stable',dialysis:false,pregnant:false};state.diagnosisList=[];state.meds=[];const m={id:'fiction',name:'Fiktiv',atc:'A02BC01',form:'Tablett'};return renalMedicineContent(m).includes('ikke kartlagt')&&renalMedicineContent({...m,atc:'A10BH05'}).includes('utelukker ikke nyretoksisitet')&&renalFlag({...m,atc:'A10BH05'})===''&&renalFlag(m)==='';}finally{state=JSON.parse(before);}})()`);
check('renal diagnosis triggers without inventing eGFR and removal clears markers',`(()=>{const before=JSON.stringify(state);try{state.profile={...state.profile,age:'76',egfr:'',creatinine:'',stability:'',dialysis:false,pregnant:false};state.diagnosisList=[{system:'ICD-10',code:'N18.3'}];state.meds=[];const m={id:'fiction',atc:'A10BA02',form:'Tablett'};if(!renalFlag(m).includes('Mulig akkumulering')||state.profile.egfr!=='')return false;state.diagnosisList=[];return renalFlag(m)==='';}finally{state=JSON.parse(before);}})()`);
check('reported actual use 0 or S suppresses renal accumulation regardless of active status',`(()=>{const before=JSON.stringify(state);try{state.profile={...state.profile,age:'76',egfr:'40',stability:'stable',dialysis:false,pregnant:false};state.diagnosisList=[];state.meds=[];const m={id:'fiction',name:'Fiktiv',atc:'A10BA02',form:'Tablett',status:'Uendret',schedule:'Fast',actualUses:{[reporter().id]:{dose:'0'}}};if(renalFlag(m)!=='')return false;m.actualUses[reporter().id].dose='S';return renalFlag(m)==='';}finally{state=JSON.parse(before);}})()`);
console.log('PASS: '+count+' v3 clinical, migration, dose, source and journal checks.');
