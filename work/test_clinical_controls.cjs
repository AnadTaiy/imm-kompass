const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const DATA=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8'));DATA.catalog=JSON.parse(fs.readFileSync(__dirname+'/catalog/catalog.json','utf8'));DATA.older.translations=JSON.parse(fs.readFileSync(__dirname+'/start-nb.json','utf8'));Object.assign(DATA.older.translations,JSON.parse(fs.readFileSync(__dirname+'/stopp-nb.json','utf8')));DATA.older.translationNotes=JSON.parse(fs.readFileSync(__dirname+'/stopp-notes-nb.json','utf8'));DATA.older.parameters=JSON.parse(fs.readFileSync(__dirname+'/criteria-parameters.json','utf8'));
DATA.clinical=JSON.parse(fs.readFileSync(__dirname+'/clinical-rules.json','utf8'));
DATA.natural=JSON.parse(fs.readFileSync(__dirname+'/natural-products.json','utf8'));
const context={IMMCalc:require('./calculators.js'),DATA,URLSearchParams,URL,console,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},location:{href:'http://localhost/index.html',search:''},localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:{dataset:{}}},window:{addEventListener(){}}};
vm.createContext(context);
const files=JSON.parse(fs.readFileSync(__dirname+'/app-files.json','utf8'));
let app=files.map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');app=app.slice(0,app.lastIndexOf("if(resourceOnly){page='library'"));vm.runInContext(app,context);context.IMMDose=context.window.IMMDose;
let count=0;const check=(name,script)=>{assert.equal(vm.runInContext(script,context),true,name);count++;};
const run=s=>vm.runInContext(s,context);




run(`state=blank();state.profile.age='78';const make=(atc,id)=>{const p=DATA.catalog.meds.find(m=>m.atc===atc&&/tablett/i.test(m.form)&&m.status!=='Avregistrert');if(!p)throw Error(atc);return {id,name:p.name,atc:p.atc,form:p.form,catalogId:p.id,status:'Uendret',schedule:'Fast',actualUses:{patient:{dose:'1'}},observations:{}};};state.meds=[make('M01AE01','nsaid'),make('C09CA01','arb'),make('C03CA01','diuretic')];`);
check('signal adapter preserves every rule and medication identity',`(()=>{const old=lrpSignalFindings(),adapted=controlSignalRecords();return old.length===adapted.length&&old.every(f=>adapted.some(c=>c.ruleId===f.rule&&JSON.stringify([...f.medIds].sort())===JSON.stringify(c.medIds)));})()`);
check('interaction adapter preserves every FEST record including conditions',`(()=>{const pairs=interactionPairs(),adapted=controlInteractionRecords();return adapted.length===pairs.reduce((n,p)=>n+p.ids.length,0)&&pairs.every(p=>p.ids.every(id=>adapted.some(c=>c.ruleId===id&&c.medIds.includes(p.a)&&c.medIds.includes(p.b))));})()`);
check('triple combination retained',`clinicalControls().some(c=>c.ruleId==='mc-triple-renal'&&c.medIds.length===3)`);
run(`globalThis.triple=clinicalControls().find(c=>c.ruleId==='mc-triple-renal');state.lrps=[{id:'l1',title:'Eget problem',action:'Egen tekst',medIds:[]}];saveControlReview(triple.key,'irrelevant','Egen begrunnelse');`);
check('review persists without changing finding',`controlStatus(triple)==='irrelevant'&&clinicalControls().some(c=>c.key===triple.key)`);
check('irrelevant patient number cannot invalidate review',`state.profile.patientNumber='123';!controlChanged(triple.key)`);
check('multiple links deduplicate and preserve own text',`linkControl(triple.key,'l1');linkControl(triple.key,'l1');state.lrps[0].controlKeys.length===1&&state.lrps[0].action==='Egen tekst'&&state.lrps[0].medIds.length===3`);
check('changed related dose needs review without erasing note',`state.meds[0].actualUses.patient.dose='2';controlChanged(triple.key)&&linkedControlsNeedReview(state.lrps[0])&&controlReview(triple.key).note==='Egen begrunnelse'`);
check('acknowledge new basis preserves clinical text',`saveControlReview(triple.key,'reviewed','Vurdert på nytt');!controlChanged(triple.key)&&state.lrps[0].action==='Egen tekst'`);
check('stopped medicine removes active-only signal but preserves interaction',`state.meds[0].status='Seponert';!clinicalControls().some(c=>c.key===triple.key)&&controlInteractionRecords().some(c=>c.medIds.includes('nsaid'))&&controlChanged(triple.key)`);
check('vanished finding remains visible and link survives',`controlAll().some(c=>c.key===triple.key&&c.historical)&&state.lrps[0].controlKeys.includes(triple.key)&&prioritizedLrpText().includes('Må revurderes')`);
check('vanished finding can be explicitly reassessed',`saveControlReview(triple.key,'reviewed','Avsluttet behandling');!controlChanged(triple.key)`);
check('reappearing finding prompts review',`state.meds[0].status='Uendret';controlChanged(triple.key)`);
run(`saveControlReview(triple.key,'clarify','Avklar samtidig bruk');`);
check('local reopen preserves reviews and references',`(()=>{const b=cleanImported({format:'IMM-Kompass',version:3,state},true);return b.controlReviews[triple.key].note==='Avklar samtidig bruk'&&b.lrps[0].controlKeys[0]===triple.key&&JSON.stringify(b.controlReviews)===JSON.stringify(state.controlReviews);})()`);
check('new import remaps control snapshot, LRP and pending draft together',`(()=>{const b=prepareImportedReview({format:'IMM-Kompass',version:3,state,drafts:{a:{kind:'lrp',id:'l1',values:{controlKeysJson:JSON.stringify([triple.key])}}}}),key=b.state.lrps[0].controlKeys[0],r=b.state.controlReviews[key];return key!==triple.key&&r.imported&&r.snapshot.medIds.every(id=>b.state.meds.some(m=>m.id===id))&&r.snapshot.basis.meds.every(m=>b.state.meds.some(n=>n.id===m.id))&&JSON.parse(b.drafts['lrp:'+b.state.lrps[0].id].values.controlKeysJson)[0]===key;})()`);
check('multiple different controls can share one LRP',`(()=>{const c=clinicalControls().find(c=>c.key!==triple.key);linkControl(c.key,'l1');return state.lrps[0].controlKeys.length===2&&linkedControlsHtml(state.lrps[0]).includes(c.title.replace(/&/g,'&amp;'));})()`);
check('source changes require reassessment',`(()=>{const c=clinicalControls().find(c=>c.key===triple.key);const updated={...c,basis:{...c.basis,rule:'new-version'}};return controlChanged(triple.key,updated);})()`);
check('record title and review notes are escaped',`(()=>{const r=controlReview(triple.key);r.snapshot.title='<script>alert(1)</script>';state.meds[0].status='Seponert';return !linkedControlsHtml(state.lrps[0]).includes('<script>')&&controlResults().includes('&lt;script&gt;');})()`);
check('empty input never claims clinical completeness',`state=blank();clinicalControls().length===0&&controlsPanel().includes('Null treff betyr ikke')`);

run(`function fixture(atc,form=''){const p=DATA.catalog.meds.find(m=>m.atc===atc&&(!form||m.form===form));if(!p)throw Error(atc);return {...p,id:atc,catalogId:p.id,ingredients:(p.ingredients||[]).join('; '),schedule:'Fast',status:'Uendret',actualUses:{patient:{dose:'1'}},observations:{}};}function setup(){state=blank();state.profile.age='78';}`);
check('renal adapter same medicines, explicit missing CrCl and sources',`setup();Object.assign(state.profile,{egfr:'25',egfrMode:'manual',stability:'stable'});state.meds=[fixture('B01AF02','Tablett, filmdrasjert'),fixture('A02BC02'),fixture('N02BF01')];(()=>{const old=state.meds.filter(m=>renalMedicineAssessment(m)),adapted=controlOtherRecords().filter(c=>c.group==='Nyrefunksjon og dosering');return adapted.length===old.length&&adapted.every(c=>old.some(m=>m.id===c.medIds[0]))&&adapted.every(c=>c.links.length)&&!adapted.some(c=>c.medIds.includes('A02BC02'));})()`);
check('renal weight change prompts review',`Object.assign(state.profile,{sex:'female',weight:'55',creatinine:'140',scrUnit:'umol',cgWeightType:'actual'});(()=>{const c=clinicalControls().find(c=>c.medIds.includes('B01AF02')&&c.group==='Nyrefunksjon og dosering');if(!c)return false;saveControlReview(c.key,'reviewed','');state.profile.weight='50';return controlChanged(c.key);})()`);
check('SADMAN is lookup and matches original coverage',`(()=>{const expected=state.meds.reduce((n,m)=>n+window.IMMSadman.forMedicine({...m,actualDose:actualUse(m).dose},state.profile).length,0),actual=clinicalControls().filter(c=>c.group==='SADMAN');return actual.length===expected&&actual.every(c=>c.mode==='lookup');})()`);
check('no renal finding invented for unknown product',`setup();state.profile.egfr='20';state.profile.stability='stable';state.meds=[{id:'u',name:'Fiktivt okänt',actualUses:{patient:{dose:'1'}}}];!clinicalControls().some(c=>c.group==='Nyrefunksjon og dosering')`);
check('STOPP matched and pending are kept distinct',`setup();state.profile.endOfLife='no';state.meds=[fixture('C10AA05')];state.profile.age='85';state.profile.frail=true;state.clinicalFacts.prognosisUnder3='yes';state.meds[0].treatmentPurpose='primary';(()=>{const matched=olderHits(state.meds[0]).filter(r=>r.tool==='STOPP'),all=clinicalControls().filter(c=>c.group==='STOPP');return matched.some(r=>r.id==='STOPP-B16')&&matched.every(r=>all.some(c=>c.ruleId===r.id&&c.mode==='finding'));})()`);
check('unknown STOPP prerequisite is not automatic finding',`state.clinicalFacts.prognosisUnder3='';!clinicalControls().some(c=>c.ruleId==='STOPP-B16'&&c.mode==='finding')`);
check('STOPPFrail requires all three original conditions',`setup();state.meds=[fixture('C10AA05')];state.profile.frailAdl='yes';state.profile.frailIrreversible='yes';!clinicalControls().some(c=>c.group==='STOPPFrail')`);
check('STOPPFrail lookup matches original extra criteria',`state.profile.frailPrognosis='yes';(()=>{const old=olderHits(state.meds[0]).filter(r=>r.tool==='STOPPFrail'),adapted=clinicalControls().filter(c=>c.group==='STOPPFrail');return old.length>0&&old.length===adapted.length&&adapted.every(c=>c.mode==='lookup');})()`);
check('START not activated before end-of-life clarification',`setup();state.meds=[fixture('N02AA01')];!clinicalControls().some(c=>c.group==='START')`);
check('START candidates kept as unconfirmed until all prerequisites verified',`state.profile.endOfLife='no';(()=>{const old=startCandidates(),adapted=clinicalControls().filter(c=>c.group==='START');return old.length>0&&old.length===adapted.length&&adapted.every(c=>c.mode===(criterionApplicability(olderCriteria.get(c.ruleId)).status==='matched'?'finding':'pending'));})()`);
check('target goals not inferred before confirmation',`setup();state.diagnosisList=[{system:'ICD-10',code:'E11.9'}];Object.assign(state.profile,{ldl:'3.5',ldlGoal:'diabetes-hd',hba1c:'65',hba1cGoal:'53'});state.meds=[fixture('C10AA05'),fixture('A10BA02')];!clinicalControls().some(c=>c.group==='Behandlingsmål')`);
check('target findings match old module after explicit goal confirmation',`state.profile.ldlConfirmed=targetFingerprint('ldl');state.profile.hba1cConfirmed=targetFingerprint('hba1c');(()=>{const all=clinicalControls().filter(c=>c.group==='Behandlingsmål');return all.length===2&&['ldl','hba1c'].every(kind=>JSON.stringify(all.find(c=>c.ruleId==='target-'+kind).medIds)===JSON.stringify(targetFindings(kind).map(m=>m.id).sort()));})()`);
check('unconfirmed use is not promoted by control adapter',`state.meds.forEach(m=>{m.actualUses={};m.entryDose='1';m.entryBasis='list';});!clinicalControls().some(c=>c.group==='Behandlingsmål')`);
check('BMI remains restricted to existing exact product/form matches',`setup();Object.assign(state.profile,{weight:'120',height:'200'});state.meds=[fixture('N05AH03','Tablett'),fixture('A10BA02')];(()=>{const before=bmiFindings(),adapted=clinicalControls().filter(c=>c.group==='BMI og legemidler');return before.length===1&&adapted.length===1&&adapted[0].medIds[0]===before[0].m.id;})()`);
check('normal BMI does not create warning',`state.profile.weight='90';!clinicalControls().some(c=>c.group==='BMI og legemidler')`);
check('BP clinical thresholds and medication scope unchanged',`setup();Object.assign(state.profile,{bpSystolic:'185',bpDiastolic:'115',bpUnit:'mmHg',bpMethod:'office'});state.meds=[fixture('C09CA01'),fixture('A10BA02')];(()=>{const c=clinicalControls().find(c=>c.group==='Blodtrykk');return c.title===bpAssessment().label&&c.medIds.join()==='C09CA01';})()`);
check('normal BP does not produce a warning',`state.profile.bpSystolic='115';state.profile.bpDiastolic='65';!clinicalControls().some(c=>c.group==='Blodtrykk')`);
check('palliation is not inferred from opioids alone',`setup();state.meds=[fixture('N02AA01')];!clinicalControls().some(c=>c.group==='Palliasjon')`);
check('explicit palliative context retains matched medicines',`state.profile.endOfLife='yes';clinicalControls().some(c=>c.group==='Palliasjon'&&c.medIds.includes('N02AA01'))`);
check('cascade identical to existing directional rules',`setup();state.meds=[fixture('C08CA01'),fixture('C03CA01')];state.meds[1].indication='Nye hovne ankler og ødem';(()=>{const before=cascadeFindings(),after=clinicalControls().filter(c=>c.group==='Forskrivningskaskader');return before.length>0&&before.length===after.length&&before.every(f=>after.some(c=>c.ruleId===f.rule&&c.medIds.includes(f.a)&&c.medIds.includes(f.b)));})()`);
check('cascade disappears with explicit different treatment indication',`state.meds[1].indication='Hjertesvikt';!clinicalControls().some(c=>c.group==='Forskrivningskaskader')`);
check('CHA lookup is explicit and not inferred from anticoagulant alone',`setup();state.meds=[fixture('B01AF02')];!clinicalControls().some(c=>c.group==='Slagrisiko ved atrieflimmer')`);
check('CHA uses the existing AF relevance and no automatic diagnosis',`state.diagnosisList=[{system:'ICD-10',code:'I48.0'}];clinicalControls().some(c=>c.group==='Slagrisiko ved atrieflimmer'&&c.mode==='pending')&&state.chaReview.clinicalAF!=='yes'`);
check('presentation mode cannot alter controls or underlying input',`(()=>{const before=JSON.stringify(state);const a=JSON.stringify(clinicalControls());controlOtherRecords();if(JSON.stringify(state)!==before)return false;state.lms.registrationMode='extended';return JSON.stringify(clinicalControls())===a;})()`);

check('administrative review number cannot invalidate manual criterion confirmation',`setup();state.meds=[fixture('N05BA01')];state.criterionChecks['N05BA01:STOPP-D8']={value:'yes',fingerprint:criterionFingerprint()};state.profile.patientNumber='123';state.profile.doseDrug='Fiktivt navigasjonsvalg';criterionConfirmed(olderCriteria.get('STOPP-D8'),state.meds[0])`);
check('older criterion fingerprints remain compatible',`(()=>{const old=JSON.parse(criterionFingerprint());old.profile.patientNumber='456';old.profile.doseDrug='Tidligere valg';return criterionFingerprintMatches(JSON.stringify(old));})()`);
check('earlier reviews without new measurements keep confirmations until data are supplied',`(()=>{
 const old=JSON.parse(criterionFingerprint());delete old.profile.hemoglobin;delete old.profile.afCourse;
 const saved=JSON.stringify(old);if(!criterionFingerprintMatches(saved))return false;
 state.profile.hemoglobin='13';const changed=!criterionFingerprintMatches(saved);state.profile.hemoglobin='';
 return changed&&criterionFingerprintMatches(saved);
})()`);
check('clinical change still invalidates original criterion review',`state.meds[0].durationWeeks='20';!criterionConfirmed(olderCriteria.get('STOPP-D8'),state.meds[0])`);
check('control identities use stable namespace and rule, not headings',`JSON.parse(controlKey('Interaksjoner','test-rule',['b','a']))[0]==='fest'&&controlKey('fest','test-rule',['a','b'])===controlKey('Interaksjoner','test-rule',['b','a'])`);
run(`function fluidTest(choice='care',p={}){
 state=blank();Object.assign(state.profile,{age:'72',dehydrationSituation:choice},p);
 state.diagnosisList=[{id:'d',system:'ICD-10',code:'E86',text:'Dehydrering'}];
 state.meds=[make('M01AE01','nsaid'),make('C09CA01','arb'),make('C03CA01','diuretic')];
}
function linkedTo(id='dehydration'){const links=[];treatmentCaseRows(id,links);return links;}
fluidTest('now');`);
check('acute message retained with original SADMAN lookups and triple control',`treatmentCaseRows('dehydration')[0].text.includes('113')&&linkedTo().filter(c=>c.group==='SADMAN'&&c.mode==='lookup').length===3&&linkedTo().some(c=>c.ruleId==='mc-triple-renal')&&linkedTo().every(c=>clinicalControls().includes(c))&&!state.lrps.length`);
check('no historical or implicit dehydration links',`['past',''].every(v=>{fluidTest(v);return !linkedTo().length})`);
check('adult guard and competing risks',`[{age:'17'},{age:''},{pregnant:true},{dialysis:true}].every(p=>{fluidTest('now',p);return !linkedTo().length})`);
check('an existing review follows relevant changed context only',`fluidTest('past');globalThis.sick=clinicalControls().find(c=>c.group==='SADMAN');saveControlReview(sick.key,'reviewed','Fiktivt');state.profile.dehydrationSituation='care';linkedTo().some(c=>c.key===sick.key&&controlStatus(c)==='changed'&&c.evidence.includes('Dehydrering'))`);
check('removed diagnosis drops link and reverts lookup context',`state.diagnosisList=[];!linkedTo().length&&controlStatus(clinicalControls().find(c=>c.key===sick.key))==='reviewed'`);
check('exclude stopped, zero, paused, not used and unrelated',`fluidTest();state.meds=[{...make('C09CA01','a'),status:'Seponert'},{...make('C09CA01','b'),status:'Pausert'},{...make('A10BA02','m'),actualUses:{patient:{dose:'0'}}},{...make('C03CA01','d'),schedule:'Bruker ikke'},make('N02BE01','p')];!linkedTo().length`);
check('potassium direction and no extrapolation to AKI or past events',`fluidTest();state.diagnosisList=[{system:'ICD-10',code:'E87.5'}];Object.assign(state.profile,{highPotassiumSituation:'care',potassium:'6,2'});linkedTo('highPotassium').some(c=>c.ruleId==='high-k')&&!linkedTo('aki').length&&!linkedTo('lowPotassium').length&&!(state.profile.highPotassiumSituation='past',linkedTo('highPotassium').length)`);
check('only documented fluid loss links GI disease to SADMAN',`['gastroenteritis','nausea'].every((id,i)=>{
 fluidTest();state.diagnosisList=[{system:'ICD-10',code:i?'R11':'A09.0'}];
 return ['','drink','danger','loss'].every(s=>{state.profile[id+'Situation']=s;return linkedTo(id).some(c=>c.group==='SADMAN')===(s==='loss')})&&!linkedTo().length;
})`);
check('combination preserves both original distinct classes',`fluidTest();state.meds=[make('A10BD15','both')];linkedTo().filter(c=>c.group==='SADMAN').length===2`);
check('edema links only a corresponding current cascade',`fluidTest();state.profile.edemaSituation='both';state.profile.coughSituation='persistent';
state.diagnosisList=[{system:'ICD-10',code:'R60.0',text:'Lokalisert ødem'},{system:'ICD-10',code:'R05',text:'Hoste'}];
state.meds=[make('C08CA01','ccb'),{...make('C03CA01','loop'),indication:'Ankelødem'}];
linkedTo('edema').length===1&&linkedTo('edema')[0].group==='Forskrivningskaskader'&&!linkedTo('cough').length`);
check('age, emergencies and current medicine gate cascade links',`state.profile.age='64';!linkedTo('edema').length&&(state.profile.age='73',state.profile.edemaSituation='danger',!linkedTo('edema').length)&&(state.profile.edemaSituation='both',state.meds.pop(),!linkedTo('edema').length)`);
check('low BP link uses the existing reading, not a new postural calculation',`setup();state.diagnosisList=[{system:'ICD-10',code:'I95.1'}];state.meds=[fixture('C09CA01')];
Object.assign(state.profile,{orthostaticSituation:'symptoms',lyingSys:'120',stand1Sys:'78',bpUnit:'mmHg',bpMethod:'office',bpSystolic:'120',bpDiastolic:'74'});
!linkedTo('orthostatic').length&&(state.profile.bpSystolic='83',linkedTo('orthostatic').some(c=>c.ruleId==='bp-reading'))`);
for(const [id,code,choice,atc,lab,value,rule] of [
 ['sodiumLow','E87.1','care','N06AB06','sodium','128','low-na'],
 ['sodiumHigh','E87.0','care','N05AN01','sodium','154','high-na-lithium'],
 ['lowPotassium','E87.6','now','C03CA01','potassium','2,9','low-k-diuretic'],
 ['lowPotassium','E87.6','care','C01AA05','potassium','2,9','low-k-digoxin']
])check(id+' '+rule+' requires relevant lab and medicine',`setup();state.diagnosisList=[{system:'ICD-10',code:'${code}'}];state.meds=[fixture('${atc}')];state.profile.${id}Situation='${choice}';
!linkedTo('${id}').length&&(state.profile.${lab}='${value}',linkedTo('${id}').some(c=>c.ruleId==='${rule}'))&&(state.meds=[],!linkedTo('${id}').length)`);
check('AKI links original triple only, never assumes dehydration',`fluidTest();state.diagnosisList=[{system:'ICD-10',code:'N17.9'}];state.profile.akiSituation='care';linkedTo('aki').length===1&&linkedTo('aki')[0].ruleId==='mc-triple-renal'`);
for(const [id,code,choice,a,b,reason] of [
 ['dizziness','R42','stand','C09AA05','R06AE05','Svimmelhet'],['orthostatic','I95.1','symptoms','C09AA05','R06AE05','Svimmelhet'],
 ['nausea','R11','drink','C01AA05','A03FA01','Kvalme'],['gastroenteritis','A09.0','drink','A10BA02','A07DA03','Diaré'],
 ['cough','R05','persistent','C09AA05','R05DA04','Tørrhoste']
])check('existing symptom-specific cascade '+id,`setup();state.diagnosisList=[{system:'ICD-10',code:'${code}'}];state.profile.${id}Situation='${choice}';
state.meds=[fixture('${a}'),{...fixture('${b}'),indication:'${reason}'}];linkedTo('${id}').some(c=>c.group==='Forskrivningskaskader')&&(state.meds.pop(),!linkedTo('${id}').length)`);
check('falls do not set high risk or bypass STOPPFall age guard',`setup();state.meds=[fixture('N05BA04')];state.diagnosisList=[{system:'ICD-10',code:'R29.6'}];state.profile.fallsSituation='repeated';!linkedTo('falls').length&&!state.profile.fall&&(state.profile.fall=true,linkedTo('falls').some(c=>c.group==='STOPPFall'))&&(state.profile.age='64',!linkedTo('falls').length)`);
check('dyspnea links existing respiratory risk without assuming lung disease',`setup();state.meds=[fixture('N02AA05')];state.diagnosisList=[{system:'ICD-10',code:'R06.0'}];state.profile.dyspneaSituation='activity';!linkedTo('dyspnea').length&&(state.meds.push(fixture('N05BA04')),linkedTo('dyspnea').some(c=>c.ruleId==='resp-opioid-benzo'))&&(state.profile.dyspneaSituation='danger',!linkedTo('dyspnea').length)`);
check('syncope links low BP only, no presumptive fall risk',`setup();state.meds=[fixture('N05BA04')];state.diagnosisList=[{system:'ICD-10',code:'R55'}];Object.assign(state.profile,{fall:true,bpSystolic:'84',bpDiastolic:'56',bpUnit:'mmHg',bpMethod:'office',syncopeSituation:'recovered'});linkedTo('syncope').length===1&&linkedTo('syncope')[0].ruleId==='bp-reading'`);
check('weight gain links only relevant existing controls during actual use',`setup();state.profile.weightGainSituation='fluid';state.diagnosisList=[{system:'ICD-10',code:'R63.5'}];state.meds=[make('C03CA01','loop')];linkedTo('weightGain').some(c=>c.ruleId==='mc-loop-monitor')&&(state.meds[0].actualUses={},!linkedTo('weightGain').length)`);
check('dysphagia respects presentation and urgent situation',`setup();state.profile.dysphagiaSituation='tablet';state.diagnosisList=[{system:'ICD-10',code:'R13'}];state.meds=[fixture('A10BJ06','Tablett')];linkedTo('dysphagia').some(c=>c.ruleId==='mc-rybelsus-use')&&(state.profile.dysphagiaSituation='unsafe',!linkedTo('dysphagia').length)&&(state.profile.dysphagiaSituation='tablet',state.meds=[make('C03CA01','loop')],!linkedTo('dysphagia').length)`);
// Medicine-linked fields depend on a specific existing control, verified product and reported use.
run(`function labCase(...codes){state=blank();state.profile.age='69';state.meds=codes.map((code,i)=>make(code,'lab'+i));}
function labGroups(){return patientMeasurementGroups().filter(g=>g.medicines);}
function labIds(){return labGroups().map(g=>g.id).sort().join(',');}
function labKeys(){return labGroups().flatMap(g=>[...g.shared,...g.fields.map(f=>f[0])]);}`);
for(const [code,rule,fields,absent] of [
 ['C10AA05','statin','alat creatineKinase ldl','inr'],['C10BA06','statin','creatineKinase','vitB12'],
 ['C09AA05','raas','creatinine potassium egfr bpSystolic','alat'],['C09CA01','raas','potassium','lithiumLevel'],
 ['C09DX04','arni','potassium egfr bpSystolic','vitB12'],
 ['C03CA02','loop','sodium potassium magnesium weight creatinine','alat'],
 ['C03AA03','hctz','magnesium sodium potassium','lithiumLevel'],
 ['C03DA01','spironolactone','potassium egfr','sodium'],['C03DA04','eplerenone','potassium egfr','sodium'],
 ['C03DA05','finerenone','potassium egfr','sodium'],
 ['B01AA03','warfarin','inr','creatineKinase'],['B01AF02','doac','hemoglobin platelets alat bilirubin creatinine weight','inr'],
 ['A10BA02','metformin-b12','vitB12 egfr','alat'],['A10BD07','metformin-b12','vitB12 egfr','inr'],
 ['N05AN01','lithium','lithiumLevel tsh freeT4 serumCalcium egfr sodium','inr']
]){
 const id='mc-'+rule+(rule==='metformin-b12'?'':'-monitor');
 check('labs and control for '+code,`labCase('${code}');labIds()==='${id}'&&'${fields}'.split(' ').every(k=>labKeys().includes(k))&&!labKeys().includes('${absent}')&&labGroups()[0].medicines.every(m=>clinicalControls().some(c=>c.key===m.key))&&patientBackground().includes('data-ui-key="medicine-labs"')&&!measurementGroups().length&&!state.lrps.length`);
 check('paused '+code,`state.meds[0].status='Pausert';!labGroups().length`);
}
for(const code of ['B01AC06','B01AC04','C10AX09','A10BH01','C08CA01','N02BE01'])check('unrelated drug '+code,`labCase('${code}');!labIds()&&!patientBackground().includes('data-ui-key="medicine-labs"')`);
for(const dose of ['','0','0+0','S','eo','ukjent','ukjent dose','0x1','ikke i bruk','pause','ikke startet','bruker ikke','?','seponert'])check('unknown or inactive '+dose,`labCase('C10AA05');state.meds[0].actualUses.patient.dose='${dose}';!labIds()`);
for(const age of ['17','','121'])check('age outside adult scope '+age,`labCase('A10BA02');state.profile.age='${age}';!labIds()`);
check('FEST, actual use and combination exclusions',`labCase('C09DA01');labIds()==='mc-hctz-monitor,mc-raas-monitor'&&(state.meds[0].catalogId='missing',!labIds())`);
check('source list, stopped, wrong product and wrong route',`labCase('A10BA02');[{status:'Seponert'},{entryBasis:'list',entryDose:'1',actualUses:{}},{atc:'N05AN01'},{schedule:'Bruker ikke'}].every(delta=>{labCase('A10BA02');Object.assign(state.meds[0],delta);return !labIds()})&&(state.meds=[fixture('C03CA01','Injeksjonsvæske, oppløsning')],!labIds())`);
check('coexisting diagnoses and medicines share a single field',`labCase('C10AA05','C10AA05','A10BA02','N05AN01','B01AF02','C03CA01','C09AA05');state.diagnosisList=['I50.9','I48.9','F31.9','E11.9','E78.0'].map(code=>({system:'ICD-10',code}));(()=>{const html=patientBackground();return ['alat','lithiumLevel','vitB12','hemoglobin','creatinine','egfr','potassium','sodium','creatineKinase','ldl','magnesium'].every(key=>html.split('data-bind="profile.'+key+'"').length===2)&&labGroups().find(g=>g.id==='mc-statin-monitor').medicines.length===2})()`);
check('labs roundtrip and previously entered values after stopping',`labCase('C10AA05');Object.assign(state.profile,{alat:'29',creatineKinase:'120'});state=cleanImported({format:'IMM-Kompass',version:3,state},true);diagnosisMeasurementNote().includes('CK (U/L) – 120')&&(state.meds=[],!labIds()&&state.profile.alat==='29'&&patientBackground().includes('Tidligere målinger')&&!diagnosisMeasurementNote().includes('CK (U/L)'))`);
check('conditional tests, specific electrolyte labels and sources',`labCase('C03DA01','C10AA05','C03CA01','C03AA03','N05AN01');(()=>{const h=patientBackground();return h.includes('Spironolakton (kalium)')&&h.includes('Statin (lipider)')&&h.includes('Magnesium ved behov · Furosemid / bumetanid · Hydroklortiazid')&&h.includes('Legemiddelhåndboka – litium')&&h.includes('CK ved muskelsymptomer')})()`);
check('actual-use reporter and alternate oral form',`setup();state.meds=[fixture('B01AE07','Kapsel, hard')];labIds()==='mc-doac-monitor'&&(state.lms.sourceList.push({id:'carer',type:'PR'}),!labIds())&&(state.meds[0].actualUses.carer={dose:'1+1'},labIds()==='mc-doac-monitor')`);
for(const [code,keys,changes={}] of [
 ['H03AA01','tsh freeT4'],['C01BD01','tsh alat potassium magnesium'],['C01AA05','digoxinLevel potassium creatinine'],
 ['L04AX03','leukocytes neutrophils platelets alat egfr',{actualUses:{patient:{dose:'1 ukentlig'}}}],
 ['N05AH02','neutrophils hba1c ldl weight'],['N05AX08','waistCm hba1c triglycerides'],
 ['N03AG01','platelets alat inr'],['N03AF01','sodium egfr leukocytes'],
 ['A02BC02','magnesium vitB12',{durationWeeks:'13'}],['H02AB06','glucose hba1c bpSystolic boneDxa',{durationWeeks:'14'}],
 ['M05BA04','vitD25 serumCalcium egfr']
]){
 check('selected drug measurements '+code,`labCase('${code}');Object.assign(state.meds[0],${JSON.stringify(changes)});'${keys}'.split(' ').every(k=>labKeys().includes(k))&&labGroups().every(g=>g.references.every(r=>r[1].startsWith('https://')))&&patientBackground().includes('medicine-labs')&&!measurementGroups().length`);
 check('unknown use '+code,`state.meds[0].actualUses.patient.dose='';!labGroups().length`);
}
for(const code of ['L04AX03','H02AB06','A02BC02','N03AX14','N05AN01']){
 check('no inappropriate follow-up '+code,`labCase('${code}');state.meds[0].durationWeeks='12';!labGroups().some(g=>g.id!=='mc-lithium-monitor')`);
}
for(const [code,id,key] of [['A10BD19','lab-sglt','egfr'],['A10BD15','lab-sglt','vitB12'],['A10BK03','lab-sglt','creatinine'],['A10BB12','lab-su','glucoseTiming']]){
 check('actual exposure '+code,`labCase('${code}');labIds().includes('${id}')&&labKeys().includes('${key}')`);
 check('no exposure '+code,`state.meds[0].actualUses={};!labGroups().length`);
}
check('insulin and SU share glucose',`labCase('A10BB12');state.meds.push(fixture('A10AE04'));labIds()==='lab-insulin,lab-su'&&patientBackground().split('data-bind="profile.glucose"').length===2`);
check('Prolia and Xgeva differ',`['Prolia','Xgeva'].every(n=>{setup();const p=DATA.catalog.meds.find(x=>x.name.startsWith(n+' '));state.meds=[{...fixture('M05BX04'),catalogId:p.id,name:p.name,form:p.form}];return labIds()===(n==='Prolia'?'lab-prolia':'')})`);
check('Aclasta only',`setup();state.meds=[fixture('M05BA08')];labIds()==='lab-aclasta'&&labKeys().includes('creatinine')`);
check('no oncology infusion',`state.meds=[fixture('M05BA08','Konsentrat til infusjonsvæske, oppløsning')];!labIds()`);
check('no adult monitoring for child or missing age',`labCase('N05AX08');['17','','121'].every(age=>{state.profile.age=age;return !labIds()})`);
check('one ECG, one pulse and single shared fields',`labCase('C01AA05','C01BD01','H03AA01','N05AX08');(()=>{const h=patientBackground();return ['profile.ecgStatus','clinicalFacts.pulse','profile.tsh','profile.magnesium','profile.hba1c','profile.ldl'].every(k=>h.split('data-bind="'+k+'"').length===2)})()`);
check('serum result remains editable after removal',`state.profile.digoxinLevel='0,8';state.meds=[];patientBackground().includes('profile.digoxinLevel')`);
run(`function resultCases(){return clinicalControls().filter(c=>c.ruleId.startsWith('result-'))}`);
for(const [code,key,extra,below,hit,id] of [
 ['N05AN01','lithiumLevel',{},'1,49','1,5','lithium'],
 ['C01AA05','digoxinLevel',{digoxinSample:'maintenance'},'1,2','1,3','digoxin'],
 ['C01AA05','magnesium',{},'0,71','0,7','digoxin-mg'],
 ['A02BC02','magnesium',{},'0.71','0.69','ppi-mg'],
 ['C10AA05','alat',{alatUpper:'40'},'120','121','statin-alat'],
 ['C10BA06','creatineKinase',{ckUpper:'200'},'1000','1001','statin-creatineKinase']
]){
 check('result boundary '+id,`labCase('${code}');state.meds[0].durationWeeks='15';Object.assign(state.profile,${JSON.stringify(extra)});['','-1','x','${below}'].every(v=>{state.profile.${key}=v;return !resultCases().length})`);
 check('result source and evidence '+id,`state.profile.${key}='${hit}';(()=>{const a=resultCases();return a.length===1&&a[0].ruleId==='result-${id}'&&a[0].links.length>0&&a[0].medIds[0]==='lab0'&&a[0].evidence.includes('${hit.replace('.',',')}')&&patientBackground().includes('Vis kontroll og kilder')&&!state.lrps.length})()`);
 check('result changed '+id,`(()=>{const r=resultCases()[0];saveControlReview(r.key,'reviewed','');state.profile.${key}='${below}';return !resultCases().length&&controlChanged(r.key)})()`);
 check('inactive result '+id,`state.profile.${key}='${hit}';state.meds[0].status='Pausert';!resultCases().length`);
}
check('unresolved timing, missing or zero limits, short PPI exposure',`labCase('C01AA05','C10AA05','A02BC02');Object.assign(state.profile,{digoxinLevel:'1,8',alat:'160',creatineKinase:'1800',ckUpper:'0'});!resultCases().length`);
check('different reporter invalidates active result cache',`labCase('N05AN01');state.profile.lithiumLevel='1.6';resultCases().length===1&&!!state.lms.sourceList.push({type:'PR',id:'relative'})&&!resultCases().length`);
// Test actual catalogue identities, including different products sharing N02AJ07.
run(`state=blank();Object.assign(state.profile,{age:'68',egfr:'38',egfrMode:'manual',stability:'stable'});
 const clinicalProduct=p=>({id:'fixture',name:p.name,catalogId:p.id,form:p.form,atc:p.atc,status:'Uendret',schedule:'Fast',actualUses:{patient:{dose:'1'}}});
 const productSignals=(p,overrides={})=>{const s=medicationSignals({...clinicalProduct(p),...overrides});return [...s.taper,...s.renal].map(r=>r.id)};
 const clinicalExamples=code=>DATA.catalog.meds.filter(p=>p.atc===code);
 const codeineMix=clinicalExamples('N02AJ07');`);
check('codeine with magnesium and without it are separate products',`[true,false].every(has=>codeineMix.some(p=>p.ingredients.includes('Magnesiumoksid')===has))&&codeineMix.every(p=>{const ids=productSignals(p);return ids.includes('renal-40')&&ids.includes('renal-33')===p.ingredients.includes('Magnesiumoksid')})`);
check('ingredient rules require confirmed product and matching form',`codeineMix.every(p=>[{catalogId:''},{catalogId:'missing'},{name:'Annet preparat'},{form:'Øyedråper'},{atc:'A06AB58'}].every(delta=>!productSignals(p,delta).includes('renal-33')))`);
check('local/diagnostic products and fluids do not inherit systemic labels',`['B05BA01','B05BA10','B05DB','B05XA16','A01A','A01AC01','A01AC03','A07EA01','A07EA02','C05AA04','V04CL','A01AB04','A07AA01','A07AA09','N01AX14'].every(atc=>clinicalExamples(atc).every(p=>{const m=clinicalProduct(p);return !productSignals(p).length&&!renalMedicineAssessment(m)&&!clinicalFlags(m).includes('Seponeringsplan')}))`);
check('retains direct class, relevant combined treatment and excludes unrelated penicillin',`[['H02AB06','taper-9'],['N06AB06','taper-4'],['A10BD07','renal-22'],['A10BD07','renal-25'],['A10BD15','renal-61'],['M01AE52','taper-7'],['J01XA01','renal-14'],['J01DI54','renal-46']].every(([code,id])=>clinicalExamples(code).some(p=>productSignals(p).includes(id)))&&clinicalExamples('J01DI54').every(p=>!productSignals(p).includes('renal-45'))`);
check('Vamin has no seponering card either',`state.meds=[clinicalProduct(clinicalExamples('B05BA01')[0])];!controlSignalRecords().some(x=>x.ruleId==='taper-4')`);
check('every product-specific rule resolves to the product and excludes absent identity',`DATA.clinical.entries.filter(e=>e.productRules).every(e=>
 Object.entries(e.productRules).every(([id,rules])=>{
 const p=renalEliminationIndex.products.get(id);
 return p&&p.atc===e.atc&&rules.every(rule=>productSignals(p).includes(rule)&&!productSignals(p,{catalogId:''}).includes(rule));
 }))`);
check('no spillover between products at same ATC',`DATA.catalog.meds.every(p=>{
 const e=clinicalIndex.get(p.atc);if(!e?.productRules)return true;
 return productSignals(p).every(rule=>e.rules.includes(rule)||(e.productRules[p.id]||[]).includes(rule));
})`);
check('renal references distinguish class evidence and product-specific advice',`clinicalRules.get('renal-16').detail.includes('tabell 26')&&clinicalRules.get('renal-33').source.endsWith('T23#page=32')&&clinicalRules.get('renal-32').detail.includes('kaliumtilskudd')&&clinicalRules.get('renal-51').detail.includes('tenofoviralafenamid')`);
console.log('PASS: '+count+' control adapter parity, status, references, import, re-evaluation and safety checks.');
