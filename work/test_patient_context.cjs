const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const DATA=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8'));DATA.catalog=JSON.parse(fs.readFileSync(__dirname+'/catalog/catalog.json','utf8'));DATA.older.translations=JSON.parse(fs.readFileSync(__dirname+'/start-nb.json','utf8'));Object.assign(DATA.older.translations,JSON.parse(fs.readFileSync(__dirname+'/stopp-nb.json','utf8')));DATA.older.translationNotes=JSON.parse(fs.readFileSync(__dirname+'/stopp-notes-nb.json','utf8'));DATA.older.parameters=JSON.parse(fs.readFileSync(__dirname+'/criteria-parameters.json','utf8'));
DATA.natural=JSON.parse(fs.readFileSync(__dirname+'/natural-products.json','utf8'));
const context={IMMCalc:require('./calculators.js'),DATA,URLSearchParams,URL,console,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},location:{href:'http://localhost/index.html',search:''},localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:{dataset:{}}},window:{addEventListener(){}}};
vm.createContext(context);
const files=JSON.parse(fs.readFileSync(__dirname+'/app-files.json','utf8'));
let app=files.map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');app=app.slice(0,app.lastIndexOf("if(resourceOnly){page='library'"));vm.runInContext(app,context);context.IMMDose=context.window.IMMDose;
let count=0;const check=(name,script)=>{assert.equal(vm.runInContext(script,context),true,name);count++;};
const run=s=>vm.runInContext(s,context);
check('all 190 criteria inventoried',`DATA.older.criteria.length===190&&DATA.older.criteria.every(r=>DATA.older.parameters[r.id]?.parameters.includes('alder'))`);
check('all 57 START texts Norwegian',`DATA.older.criteria.filter(r=>r.tool==='START').length===57&&DATA.older.criteria.filter(r=>r.tool==='START').every(r=>DATA.older.translations[r.id]?.length>20)`);
run(`state=blank();state.profile.age='78';state.profile.endOfLife='no';state.meds=[{id:'statin',atc:'C10AA05',name:'Atorvastatin',schedule:'Fast',treatmentPurpose:'primary'}];state.profile.frail=true;state.clinicalFacts.prognosisUnder3='yes';`);
for(const age of [65,78,84,85,90])check('B16 age '+age,`state.profile.age='${age}';olderHits(state.meds[0]).some(r=>r.id==='STOPP-B16')===${age>=85}`);
check('secondary prevention excludes B16',`state.meds[0].treatmentPurpose='secondary';!olderHits(state.meds[0]).some(r=>r.id==='STOPP-B16')`);
check('unknown indication not primary',`state.meds[0].treatmentPurpose='';!olderHits(state.meds[0]).some(r=>r.id==='STOPP-B16')`);
check('unknown prognosis no B16',`state.meds[0].treatmentPurpose='primary';state.clinicalFacts.prognosisUnder3='';!olderHits(state.meds[0]).some(r=>r.id==='STOPP-B16')`);
check('unknown frailty no B16',`state.clinicalFacts.prognosisUnder3='yes';state.profile.frail=false;!olderHits(state.meds[0]).some(r=>r.id==='STOPP-B16')`);
run(`state=blank();state.profile.age='78';state.profile.endOfLife='no';`);
for(const r of DATA.older.criteria.filter(r=>r.tool==='STOPP'&&!['STOPP-B11','STOPP-C6'].includes(r.id))){
 for(const atc of r.atc)check('no unsupported drug-only alert '+r.id+' '+atc,`!olderHits({id:'x',atc:${JSON.stringify(atc)},schedule:'Fast'}).some(r=>r.id===${JSON.stringify(r.id)})`);
}
run(`state.meds=[{id:'x',atc:'N05BA01',schedule:'Fast',name:'Diazepam',durationWeeks:'1'}];`);
check('one week benzodiazepine not D8',`criterionApplicability(olderCriteria.get('STOPP-D8'),state.meds[0]).status==='excluded'`);
check('four weeks is eligible for manual confirmation',`state.meds[0].durationWeeks='4';criterionApplicability(olderCriteria.get('STOPP-D8'),state.meds[0]).status==='pending'`);
check('manual confirmation activates eligible criterion',`state.criterionChecks['x:STOPP-D8']={value:'yes',fingerprint:criterionFingerprint()};olderHits(state.meds[0]).some(r=>r.id==='STOPP-D8')`);
check('changing dose invalidates previous confirmation',`state.meds[0].actualUses={patient:{dose:'2x1'}};!olderHits(state.meds[0]).some(r=>r.id==='STOPP-D8')`);
check('general fall risk not recurrent falls',`state.profile.fall=true;!olderHits(state.meds[0]).some(r=>r.id==='STOPP-K1')`);
check('recurrent falls no blocks criterion',`state.clinicalFacts.recurrentFalls='no';criterionApplicability(olderCriteria.get('STOPP-K1'),state.meds[0]).status==='excluded'`);
run(`state=blank();state.profile.age='78';state.profile.endOfLife='no';state.diagnosisList=[{id:'af',system:'ICD-10',code:'I48.0',text:'Atrieflimmer (AF)'}];`);
check('patient diagnosis activates START without medication indication',`startCandidates().some(r=>r.id==='START-C1')&&chaRelevant()`);
check('free text never silently coded',`state.diagnosisList=[{text:'Atrieflimmer',system:'',code:''}];!chaRelevant()&&!startCandidates().some(r=>r.id==='START-C1')`);
check('HT abbreviation searchable',`diagnosisSearch('HT').some(({d})=>d[0]==='ICD-10'&&d[1]==='I10')`);
check('AF abbreviation searchable',`diagnosisSearch('AF').some(({d})=>d[1]==='I48.0')`);
check('AF needed for score',`state.chaReview={};!chaScore().valid`);
check('unknown factors not zero',`state.chaReview={clinicalAF:'yes'};chaScore().score===2&&!chaScore().complete&&chaScore().max===8`);
for(const age of [18,64,65,74,75,110])for(let combination=0;combination<243;combination++){
 let code=combination,expected=age>=75?2:age>=65?1:0,missing=0,max=expected;
 const facts={clinicalAF:'yes'},keys=['heartFailure','hypertension','diabetes','stroke','vascular'],points=[1,1,1,2,1];
 for(let i=0;i<5;i++){const value=code%3;code=Math.floor(code/3);facts[keys[i]]=['','yes','no'][value];if(value===1){expected+=points[i];max+=points[i];}if(value===0){missing++;max+=points[i];}}
 check('CHA independent combination '+age+'/'+combination,`state.profile.age='${age}';state.chaReview=${JSON.stringify(facts)};(()=>{const s=chaScore();return s.score===${expected}&&s.max===${max}&&s.unknown.length===${missing}&&s.complete===${missing===0};})()`);
}
for(const age of ['',-1,0,16,140,'abc'])check('invalid adult age '+age,`state.profile.age=${JSON.stringify(String(age))};!chaScore().valid`);
run(`state.profile.age='78';state.chaReview={clinicalAF:'yes',heartFailure:'yes',hypertension:'yes',diabetes:'yes',stroke:'no',vascular:'yes'};`);
check('screenshot factors score6 without invented percentage',`chaScore().score===6&&!chaResult().includes('15,5')&&!chaResult().includes('5,4')`);
for(const atc of ['B01AA03','B01AE07','B01AF01','B01AF02','B01AF03'])check('oral anticoagulant '+atc,`state.meds=[{id:'a',atc:'${atc}',schedule:'Fast'}];chaAnticoagulants().length===1`);
for(const atc of ['B01AC06','B01AB05','B01AE03',''])check('not oral anticoagulant '+atc,`state.meds=[{id:'a',atc:'${atc}',schedule:'Fast'}];chaAnticoagulants().length===0`);
check('stopped anticoagulant not treated as present',`state.meds=[{id:'a',atc:'B01AF02',status:'Seponert'}];chaAnticoagulants().length===0`);
check('paused actual anticoagulant not present',`state.meds=[{id:'a',atc:'B01AF02',actualUses:{patient:{dose:'0'}}}];chaAnticoagulants().length===0`);
check('new patient fields survive reload migration',`state.diagnosisList=[{id:'af',system:'ICD-10',code:'I48.0',text:'Atrieflimmer'}];state.clinicalFacts.potassium='4.5';const imported=cleanImported({format:'IMM-Kompass',version:3,state},true);imported.diagnosisList[0].code==='I48.0'&&imported.chaReview.heartFailure==='yes'&&imported.clinicalFacts.potassium==='4.5'`);
check('new med fields survive draft migration',`const draft=cleanDrafts({x:{kind:'med',id:'',values:{durationWeeks:'5',dailyDoseMg:'3000',treatmentPurpose:'primary'}}});draft['med:'].values.durationWeeks==='5'&&draft['med:'].values.dailyDoseMg==='3000'`);
check('START source uses handbook not supplement footer',`queryParams.set('older','START');queryParams.set('criteria','START-K2');const html=olderSourcePanel();html.includes('legemiddelhandboka.no/start-v3')&&!html.includes('Originalvedlegg')&&!html.includes('Laxatives in patients')`);
check('render all patient panels',`renderLms().includes('Diagnoser og sykehistorie')&&chaPanel().includes('CHA₂DS₂-VA')`);
check('new diabetes diagnosis invalidates old negative answer',`state.chaReview.diabetes='no';invalidateChaForDiagnosis({system:'ICD-10',code:'E11'});state.chaReview.diabetes===''`);
check('new flutter/AF code requires renewed AF confirmation',`state.chaReview.clinicalAF='yes';invalidateChaForDiagnosis({system:'ICD-10',code:'I48.9'});state.chaReview.clinicalAF===''`);
check('AF search does not return incidental text matches',`diagnosisSearch('AF').every(({d})=>abbreviation(d)==='AF')`);
check('renin inhibitor not falsely ACE/ARB B12',`state.profile.age='78';state.clinicalFacts.potassium='6';!olderHits({atc:'C09XA02'}).some(r=>r.id==='STOPP-B12')`);
check('no paracetamol L6 on other analgesic combination',`state.profile.liver=true;!olderHits({atc:'N02AJ07',ingredients:'Kodein og Acetylsalisylsyre',dailyDoseMg:'3000'}).some(r=>r.id==='STOPP-L6')`);
check('covered START status expires when therapy changes',`state.startChecks['START-C1']='covered';state.startReviews['START-C1']=criterionFingerprint();const r=olderCriteria.get('START-C1');const before=startStatus(r);state.meds.push({id:'changed',atc:'N02AA01'});before==='covered'&&startStatus(r)===''`);
run(`state=blank();state.profile.age='78';state.meds=[{id:'med-a',name:'Legemiddel A',atc:'C10AA05'},{id:'med-b',name:'Legemiddel B',atc:'C10AA07'}];`);
check('same criterion for different medicines has distinct disclosure identity',`(()=>{const r=olderCriteria.get('STOPP-B16');const a=criterionCheckHtml(r,state.meds[0]),b=criterionCheckHtml(r,state.meds[1]);return a.includes('data-ui-key="criterion:med:med-a:STOPP-B16"')&&b.includes('data-ui-key="criterion:med:med-b:STOPP-B16"');})()`);
check('unscoped criterion keeps stable identity in source and START views',`criterionDetail(olderCriteria.get('START-K2')).includes('data-ui-key="criterion:START-K2"')`);
run(`state=blank();state.profile.age='78';state.diagnosisList=[{system:'ICD-10',code:'I48.0',text:'Paroksysmal atrieflimmer'}];`);
check('CHA risk assessment is a keyboard-operable disclosure',`chaPanel().startsWith('<details ')&&chaPanel().includes('data-ui-key="patient:cha"')&&chaPanel().includes('<summary')`);
run(`state=blank();state.profile.age='78';state.meds=[{id:'oac',name:'Apiksaban',atc:'B01AF02',schedule:'Fast'},{id:'rate',name:'Metoprolol',atc:'C07AB02',diagnosisSystem:'ICD-10',diagnosisCode:'I48.0',schedule:'Fast'},{id:'bp',name:'Amlodipin',atc:'C08CA01',schedule:'Fast'}];`);
check('CHA shortcut only for OAC or coded AF treatment',`chaMedicineRelevant(state.meds[0])&&chaMedicineRelevant(state.meds[1])&&!chaMedicineRelevant(state.meds[2])`);
check('CHA shortcut opens same-page panel without URL clinical data',`chaMedicineFlag(state.meds[0]).includes('data-action="cha-open"')&&chaMedicineFlag(state.meds[0]).includes(chaSymbol())&&!chaMedicineFlag(state.meds[0]).includes('href=')`);
check('no AF means no CHA shortcut even with OAC',`state.meds[1].diagnosisCode='I10';!chaMedicineRelevant(state.meds[0])`);
check('explicitly absent AF suppresses shortcut',`state.diagnosisList=[{system:'ICD-10',code:'I48.0'}];state.chaReview.clinicalAF='no';!chaMedicineRelevant(state.meds[0])`);
check('confirmed AF activates shortcut',`state.chaReview.clinicalAF='yes';chaMedicineRelevant(state.meds[0])`);
for(const age of ['16','140'])check('CHA shortcut adult boundary '+age,`state.profile.age='${age}';!chaMedicineRelevant(state.meds[0])`);
check('unknown age lets user reach incomplete assessment',`state.profile.age='';chaMedicineRelevant(state.meds[0])`);
for(const status of ['Pausert','Seponert'])check('inactive OAC no shortcut '+status,`state.meds[0].status='${status}';!chaMedicineRelevant(state.meds[0])`);
check('paused actual use no shortcut',`state.meds[0].status='';state.meds[0].actualUses={patient:{dose:'0'}};!chaMedicineRelevant(state.meds[0])`);
run(`state=blank();state.profile.age='78';state.diagnosisList=[{system:'ICD-10',code:'I48.0'}];state.meds=[{id:'oac',name:'Apiksaban',atc:'B01AF02',schedule:'Fast'}];`);
let focused=false,scrolled=false;const jumpPanel={tagName:'DETAILS',open:false,parentElement:null,querySelector:()=>({focus(){focused=true;}}),scrollIntoView(){scrolled=true;}};
context.document.querySelector=s=>s==='#cha-panel'?jumpPanel:null;
run(`patientContextAction('cha-open',{dataset:{id:'oac'}})`);assert.ok(jumpPanel.open&&focused&&scrolled,'CHA shortcut expands, focuses and scrolls');count++;
let chaNode;const chaMock=(open=true,tagName='DETAILS')=>({tagName,open,querySelector:()=>({}),set outerHTML(html){chaNode=chaMock(/data-ui-key="patient:cha" open/.test(html),html.startsWith('<details ')?'DETAILS':'DIV');}});
chaNode=chaMock(false);context.document.querySelector=s=>s==='#cha-panel'?chaNode:null;
run('refreshCha(true)');assert.equal(chaNode.open,false,'new diagnosis preserves collapsed CHA panel');count++;
chaNode.open=true;run('refreshCha(true)');assert.equal(chaNode.open,true,'new diagnosis preserves expanded CHA panel');count++;
run('state.diagnosisList=[];refreshCha(true)');assert.equal(chaNode.tagName,'DIV','irrelevant CHA panel removed');count++;
run(`state.diagnosisList=[{system:'ICD-10',code:'I48.0',text:'Atrieflimmer'}];refreshCha(true)`);assert.equal(chaNode.open,false,'new relevant CHA panel stays collapsed until requested');count++;
console.log('PASS: '+count+' patient-context, criterion boundaries, translation and CHA₂DS₂-VA checks.');
const checksBefore=count;
run(`state=blank();`);
check('no palliative inference from cancer, age, morphine or a negative statement',`state.profile.age='89';state.meds=[{id:'m',name:'Morfin',atc:'N02AA01'}];state.diagnosisList=[{system:'ICD-10',code:'C34',text:'Lungekreft'},{text:'Ikke palliativ behandling'}];!palliativeRelevant()`);
check('explicit care context activates review without inventing prognosis',`state.diagnosisList=[{text:'Palliativ behandling',system:'',code:''}];palliativeRelevant()&&state.profile.endOfLife===''&&!state.profile.frail&&palliativeReviewNotice().includes('Palliasjon')`);
check('opioid flagged for symptom review, never prevention even with inconsistent purpose',`palliativeMedicineFlag(state.meds[0]).includes('symptomlindring')&&palliativeMedicineRole({...state.meds[0],treatmentPurpose:'primary'})==='analgesic'`);
check('palliative notice removed when context is removed',`state.diagnosisList=[];!palliativeRelevant()&&!palliativeReviewNotice()`);
check('end-of-life context also enables review',`state.profile.endOfLife='yes';palliativeRelevant()`);
check('palliative URL does not disclose patient information',`!palliativeSourceUrl().includes('89')&&!palliativeSourceUrl().includes('Morfin')&&new URL(palliativeSourceUrl()).searchParams.get('topic')==='palliasjon'`);
check('palliative context distinct from unsupported ICD coding',`palliativeSearchMatch('pallia')&&palliativeSuggestion('x').includes('uten diagnosekode')&&!palliativeDiagnosis({text:'Mistanke om palliasjon'})&&!palliativeDiagnosis({system:'ICD-10',code:'Z51.4'})`);
run(`state=blank();state.profile.age='78';`);
check('blank blood pressure is silent',`bpAssessment()===null&&!bpNotice()`);
check('incomplete blood pressure not a clinical signal',`state.profile.bpSystolic='130';bpAssessment().kind==='incomplete'&&!bpNotice()`);
for(const [s,d,method,kind] of [[140,80,'office','high'],[130,90,'office','high'],[139,89,'office','reference'],[119,69,'office','reference'],[135,80,'home','high'],[130,85,'home','high'],[130,80,'24h','high'],[120,70,'night','high'],[120,70,'day','reference'],[180,80,'','severe'],[170,110,'home','severe'],[89,65,'office','low'],[130,59,'office','low'],[130,80,'standing','context'],[80,90,'office','invalid'],[3500,80,'office','invalid']]){
 check('BP boundary '+[s,d,method,kind].join(' '),`Object.assign(state.profile,{bpSystolic:'${s}',bpDiastolic:'${d}',bpMethod:'${method}',bpUnit:'mmHg'});bpAssessment().kind==='${kind}'`);
}
check('unknown age and pregnancy do not receive routine adult interpretation',`Object.assign(state.profile,{bpSystolic:'140',bpDiastolic:'90',age:''});bpAssessment().kind==='context'&&(state.profile.age='30',state.profile.pregnant=true,bpAssessment().kind==='context')`);
check('kPa and mmHg equivalence',`state.profile.pregnant=false;Object.assign(state.profile,{bpUnit:'kPa',bpSystolic:String(140/BP_KPA),bpDiastolic:String(90/BP_KPA),bpMethod:'office'});bpAssessment().kind==='high'&&Math.abs(bpValues().s-140)<0.0001`);
check('repeated unit switching preserves measurement boundaries and readable numbers',`[60,70,80,85,90,110,120,130,135,140,180].every(n=>{let v=String(n);for(let i=0;i<20;i++)v=bpConvertValue(bpConvertValue(v,'kPa'),'mmHg');return v===String(n);})`);
check('blood pressure marker is selective and does not label unrelated drugs',`state.meds=[{id:'bp',atc:'C08CA01'},{id:'other',atc:'A02BC01'}];bpMedicineFlag(state.meds[0]).includes('Vurder blodtrykk')&&!bpMedicineFlag(state.meds[1])`);
check('BP help distinguishes treatment from diagnosis and has precise references',`bpHelp().includes('8.5.2')&&bpHelp().includes('#page=54')&&bpHelp().includes('9.7.4')&&bpHelp().includes('Helsedirektoratet')`);
console.log('PASS: '+(count-checksBefore)+' palliative context, BP boundaries and source checks.');

run(`state=blank();state.profile.age='78';state.diagnosisList=[{text:'Palliativ behandling'}];state.meds=[{id:'m',name:'Morfin',atc:'N02AA01',form:'Injeksjonsvæske, oppløsning'},{id:'o',name:'OxyNorm',atc:'N02AA05',form:'Kapsel, hard',treatmentPurpose:'primary'},{id:'s',name:'Statin',atc:'C10AA05',treatmentPurpose:'primary'}];`);
check('palliative grouping distinguishes analgesics from recorded prevention',`palliativeMedicineRole(state.meds[0])==='analgesic'&&palliativeMedicineRole(state.meds[1])==='analgesic'&&palliativeMedicineRole(state.meds[2])==='prevention'`);
check('palliative overview lists morphine and oxycodone consistently',`palliativeReviewNotice().includes('Morfin, OxyNorm')&&palliativeReviewNotice().includes('nytte:</strong> Statin')&&!palliativeReviewNotice().includes('nytte:</strong> OxyNorm')`);
check('delete and re-add does not depend on transient id or prevention checkbox',`(()=>{const removed=state.meds.splice(1,1)[0];if(palliativeReviewNotice().includes('OxyNorm'))return false;state.meds.splice(1,0,{...removed,id:'new',treatmentPurpose:''});return palliativeReviewNotice().includes('Morfin, OxyNorm')&&palliativeMedicineFlag(state.meds[1]).includes('symptomlindring');})()`);
check('stopped medicines leave both lists and flags',`state.meds[1].schedule='Bruker ikke';!palliativeReviewNotice().includes('OxyNorm')&&!palliativeMedicineFlag(state.meds[1])`);
check('kit rejects oral, depot, epidural and inhaled products',`!palliativeKitGroup({atc:'N02AA05',form:'Kapsel, hard'})&&!palliativeKitGroup({atc:'N05AD01',form:'Injeksjonsvæske',name:'Haldol Depot'})&&!palliativeKitGroup({atc:'N02AA01',form:'Injeksjonsvæske',name:'Morfin Epidural'})&&!palliativeKitGroup({atc:'R03BB06',form:'Inhalasjon'})`);
check('kit recognises relevant injectable ingredients',`palliativeKitGroup({atc:'N02AA01',form:'Injeksjonsvæske'})==='opioid'&&palliativeKitGroup({atc:'N05CD08',form:'Injeksjons-/infusjonsvæske'})==='midazolam'&&palliativeKitGroup({atc:'A03AB02',form:'Injeksjonsvæske'})==='glycopyrronium'`);
check('generic palliation does not assert end-of-life anticipatory prescribing',`!palliativeReviewNotice().includes('<strong>Lindrende skrin:')&&(state.profile.endOfLife='yes',palliativeReviewNotice().includes('<strong>Lindrende skrin:'))`);
check('kit cites all three requested sources and labels off-label use',`[PALLIATIVE_SOURCES.futureNeeds,PALLIATIVE_SOURCES.kit,PALLIATIVE_SOURCES.north].every(u=>palliativeKitGuide().includes(u))&&palliativeKitGuide().includes('utenfor godkjent indikasjon')`);
console.log('PASS: palliative stable grouping, medicine removal/re-addition, route exclusions and source guide.');

check('kit sources follow provider priority within the kit context',`(()=>{const h=palliativeKitGuide(),keys=['north','futureNeeds','pain','agitation','secretions','terminalMedicines','kit','haldol'];return keys.every((k,i)=>h.includes(PALLIATIVE_SOURCES[k])&&(!i||h.indexOf(PALLIATIVE_SOURCES[keys[i-1]])<h.indexOf(PALLIATIVE_SOURCES[k])));})()`);
check('kit names formulation and disease safety without dosing instructions',`(()=>{const h=palliativeKitGuide();return h.includes('Parkinsons sykdom og demens med Lewy-legemer')&&h.includes('Haldol Depot er ikke et alternativ')&&h.includes('Subkutan bruk av Haldol er utenfor godkjent administrasjonsmåte')&&h.includes('aktive morfinmetabolitter')&&h.includes('sedasjon kan skjule')&&!/\\d+(?:[.,]\\d+)?\\s*mg/.test(h);})()`);
check('palliative guide render leaves recorded treatment unchanged',`(()=>{const before=JSON.stringify(state);palliativeKitGuide();return JSON.stringify(state)===before;})()`);
console.log('PASS: palliative safety guide, provider priority and unchanged treatment. Total checks: '+count);

// Treatment goals: real catalog identity + explicit sample/goal confirmation.
run(`function targetFixture(atc){const p=DATA.catalog.meds.find(m=>m.atc===atc&&m.form);if(!p)throw Error(atc);return {...p,id:atc,catalogId:p.id,ingredients:(p.ingredients||[]).join('; '),schedule:'Fast',status:'Uendret',actualUses:{patient:{dose:'1'}}};}
 function targetSetup(){state=blank();state.profile.age='60';state.profile.ldl='2,5';state.profile.ldlGoal='diabetes-hd';state.profile.hba1c='65';state.profile.hba1cGoal='53';state.diagnosisList=[{system:'ICD-10',code:'E11.9',text:'Fiktiv diabetes'}];state.meds=[targetFixture('C10AA05'),targetFixture('A10BA02'),targetFixture('A10AB01')];}
 function targetConfirm(k){state.profile[k+'Confirmed']=targetFingerprint(k);}
 targetSetup();`);
check('targets require explicit sample confirmation',`targetReading('ldl').status==='pending'&&!targetMedicineFlags(state.meds[0])`);
check('LDL exact threshold is not below goal',`targetConfirm('ldl');targetReading('ldl').status==='high'&&targetFindings('ldl').length===1`);
check('HbA1c linked only to glucose lowering treatment',`targetConfirm('hba1c');targetFindings('hba1c').length===2&&!targetMedicineFlags(state.meds[0]).includes('HbA1c')`);
check('confirmed goals survive full import',`(()=>{const old=JSON.stringify(state.profile);state=cleanImported({format:'IMM-Kompass',version:3,state},true);return JSON.stringify(state.profile)===old&&targetReading('ldl').status==='high';})()`);
check('old exports without goal fields remain blank',`(()=>{const s=blank();for(const k of Object.keys(treatmentTargetBlank()))delete s.profile[k];const b=cleanImported({format:'IMM-Kompass',version:3,state:s},true);return Object.keys(treatmentTargetBlank()).every(k=>b.profile[k]==='');})()`);
for(const [kind,limit] of [['ldl',2.5],['hba1c',53]]){
 for(const [value,expected] of [[limit-0.1,'within'],[limit,kind==='ldl'?'high':'within'],[limit+0.1,'high']])check(kind+' boundary '+value,`state.profile.${kind}='${value}';targetConfirm('${kind}');targetReading('${kind}').status==='${expected}'`);
 for(const raw of ['', 'abc','-1','0','Infinity','1e2','>60'])check(kind+' malformed '+raw,`state.profile.${kind}=${JSON.stringify(raw)};targetConfirm('${kind}');!['high','low','within'].includes(targetReading('${kind}').status)`);
}
check('HbA1c percentage not interpreted as mmol/mol',`state.profile.hba1c='7';targetConfirm('hba1c');targetReading('hba1c').status==='invalid'`);
for(const age of ['',17,121])check('known adult required '+age,`targetSetup();state.profile.age='${age}';targetConfirm('ldl');targetConfirm('hba1c');!targetFindings('ldl').length&&!targetFindings('hba1c').length`);
check('pregnancy excludes generic goals',`targetSetup();state.profile.pregnant=true;targetConfirm('ldl');targetConfirm('hba1c');!targetFindings('ldl').length&&!targetFindings('hba1c').length`);
for(const key of ['ldl','lipidDate','ldlGoal','age','egfr'])check('changed '+key+' invalidates LDL confirmation',`targetSetup();targetConfirm('ldl');state.profile.${key}='${key==='age'?'61':key==='ldl'?'2.7':key==='egfr'?'25':key==='lipidDate'?'2026-12-10':'individual'}';targetReading('ldl').status!=='high'`);
check('new diagnosis invalidates sample goal review',`targetSetup();targetConfirm('ldl');state.diagnosisList.push({system:'ICD-10',code:'I25.1'});targetReading('ldl').status==='context'`);
for(const d of [{system:'',code:'E11.9',text:'Diabetes'},{system:'ICD-10',code:'E1199'},{system:'ICPC-2',code:'T99'},{system:'ICD-10',code:'O24.4'}])check('no inferred diabetes '+JSON.stringify(d),`targetSetup();state.diagnosisList=[${JSON.stringify(d)}];targetConfirm('hba1c');!targetFindings('hba1c').length`);
check('ICPC diabetes supported',`targetSetup();state.diagnosisList=[{system:'ICPC-2',code:'T90'}];targetConfirm('hba1c');targetFindings('hba1c').length===2`);
for(const code of ['I48.0','I50.9','I61.9','G45.4'])check('not atherosclerosis '+code,`targetSetup();state.diagnosisList=[{system:'ICD-10',code:'${code}'}];state.profile.ldlGoal='secondary-lhb';targetConfirm('ldl');!targetFindings('ldl').length`);
for(const [goal,limit] of [['secondary-lhb',1.4],['secondary-hd',1.8]])check('secondary source-specific '+goal,`targetSetup();state.diagnosisList=[{system:'ICD-10',code:'I25.1'}];state.profile.ldlGoal='${goal}';targetConfirm('ldl');targetReading('ldl').goal.limit===${limit}&&targetFindings('ldl').length===1`);
check('type1 does not inherit type2 relaxed preset',`targetSetup();state.diagnosisList=[{system:'ICD-10',code:'E10.9'}];state.profile.hba1cGoal='53-64';targetConfirm('hba1c');!targetFindings('hba1c').length`);
check('low selected range flags insulin only, not metformin',`targetSetup();state.profile.hba1c='50';state.profile.hba1cGoal='53-64';targetConfirm('hba1c');targetFindings('hba1c').length===1&&targetFindings('hba1c')[0].atc==='A10AB01'`);
check('relaxed goal accepts 64 inclusive',`state.profile.hba1c='64';targetConfirm('hba1c');!targetFindings('hba1c').length&&targetReading('hba1c').status==='within'`);
check('no lower threshold invented for point goal',`state.profile.hba1c='45';state.profile.hba1cGoal='53';targetConfirm('hba1c');!targetFindings('hba1c').length`);
for(const [key,value] of [['status','Pausert'],['status','Seponert'],['schedule','Bruker ikke']])check('inactive '+value,`targetSetup();targetConfirm('ldl');state.meds[0].${key}='${value}';!targetFindings('ldl').length`);
for(const value of ['', '0','S'])check('actual use absent or stopped '+value,`targetSetup();targetConfirm('ldl');state.meds[0].actualUses.patient.dose='${value}';!targetFindings('ldl').length`);
check('unconfirmed catalog identity not enough',`targetSetup();targetConfirm('ldl');state.meds[0].catalogId='unknown';!targetFindings('ldl').length`);
for(const atc of ['C10AB05','C10AX06','C08CA01'])check('unrelated therapy no LDL flag '+atc,`targetSetup();targetConfirm('ldl');state.meds=[targetFixture('${atc}')];!targetFindings('ldl').length`);
check('diabetes drug without diabetes is not a diagnosis',`targetSetup();state.diagnosisList=[];targetConfirm('hba1c');!targetFindings('hba1c').length`);
check('combination ingredient mapping retains LDL therapy',`targetSetup();targetConfirm('ldl');state.meds=[targetFixture('C10BA02')];targetFindings('ldl').length===1`);
check('individual primary target supported without fabricated diagnosis',`targetSetup();state.diagnosisList=[];state.profile.ldlGoal='individual';state.profile.ldlGoalCustom='3';state.profile.ldl='3.2';targetConfirm('ldl');targetFindings('ldl').length===1`);
check('total cholesterol never generates LDL goal warning',`targetSetup();state.profile.ldl='';state.profile.totalCholesterol='9';targetConfirm('ldl');!targetFindings('ldl').length`);
check('anemia and low eGFR show interpretation constraints',`targetSetup();state.profile.egfr='25';state.diagnosisList.push({system:'ICD-10',code:'D50.9'});targetContextText('hba1c').includes('misvisende')`);
check('help and findings do not mutate recorded treatment',`(()=>{const before=JSON.stringify(state);lipidHelp();glycemiaHelp();treatmentTargetNotices();targetMedicineFlags(state.meds[0]);return before===JSON.stringify(state);})()`);
check('renal reference separates CrCl and diagnostic criteria',`!crclReferenceHelp().includes('97–137')&&!crclReferenceHelp().includes('<table')&&renalReferenceContent().includes('26,5')&&renalReferenceContent().includes('minst 3 måneder')&&renalReferenceContent().includes('ikke CrCl')`);
check('help sources are static without patient values',`[...lipidHelp().matchAll(/href="([^"]+)"/g)].every(m=>!m[1].includes('65')&&!m[1].includes('E11'))`);

// BMI: real products, derived measurements, narrow matching and explicit context.
run(`function bmiFixture(name,form){const p=DATA.catalog.meds.find(p=>p.name.startsWith(name+' ')&&p.form===form);if(!p)throw Error(name+' '+form);return {...p,id:'bmi-'+name,catalogId:p.id,ingredients:(p.ingredients||[]).join('; '),status:'Uendret',schedule:'Fast',actualUses:{patient:{dose:'1'}}};}
function bmiSetup(){state=blank();state.profile.age='60';state.profile.height='200';state.profile.weight='120';state.meds=[bmiFixture('Zyprexa','Tablett, drasjert'),bmiFixture('Leponex','Tablett'),bmiFixture('Wegovy','Injeksjonsvæske, oppløsning i ferdigfylt penn'),bmiFixture('Saxenda','Injeksjonsvæske, oppløsning i ferdigfylt penn'),targetFixture('C08CA01')];}`);
for(const [v,label] of [[18.499,'Undervekt'],[18.5,'Normalvekt'],[24.999,'Normalvekt'],[25,'Overvekt'],[29.999,'Overvekt'],[30,'Fedme grad 1'],[34.999,'Fedme grad 1'],[35,'Fedme grad 2'],[39.999,'Fedme grad 2'],[40,'Fedme grad 3']])check('BMI boundary '+v,`bmiSetup();state.profile.weight='${v*4}';bmiReading().category==='${label}'`);
check('BMI automatic shared formula and comma inputs',`bmiSetup();state.profile.height='170';state.profile.weight='70,5';Math.abs(bmiReading().value-70.5/2.89)<1e-10&&bmiReading().value===IMMCalc.body(state.profile).bmi`);
check('BMI independent of sex and renal labs',`bmiSetup();state.profile.sex='';state.profile.scr='';state.profile.cys='';bmiReading().value===30&&bmiFindings().length===2`);
for(const [key,v] of [['height',''],['height','1.75'],['height','301'],['height','0'],['height','abc'],['weight',''],['weight','0'],['weight','1001'],['weight','-4'],['weight','NaN']])check('BMI input guard '+key+v,`bmiSetup();state.profile.${key}='${v}';!bmiFindings().length&&bmiReading().value===undefined`);
for(const age of ['',17,121])check('BMI age exclusion '+age,`bmiSetup();state.profile.age='${age}';!bmiFindings().length&&!bmiReading().category`);
check('BMI pregnancy exclusion',`bmiSetup();state.profile.pregnant=true;!bmiFindings().length&&!bmiReading().category`);
check('BMI high exact oral matches only',`bmiSetup();bmiFindings().length===2&&bmiFindings().every(f=>['olanzapine','clozapine'].includes(f.source))`);
check('BMI below high boundary no flags',`bmiSetup();state.profile.weight='119.99';!bmiFindings().length`);
check('weight change uses baseline and current BMI, including high BMI',`bmiSetup();Object.assign(state.profile,{priorWeight:'150',weightPeriod:'6'});state.diagnosisList=[{system:'ICD-10',code:'R63.4'}];weightChange()==='Vekttap 30,0 kg (20,0 %) · 6 måneder'&&bmiResult().includes(weightChange())&&weightChangeText().includes('BMI nå 30,00')`);
check('height is optional for change, comma decimals and no implied interval',`Object.assign(state.profile,{height:'',priorWeight:'80,5',weight:'72,45',weightPeriod:''});weightChangeText().includes('10,0 %')&&weightChangeText().includes('Tidsrom ukjent')&&!weightChangeText().includes('kg/m²')`);
check('invalid, absent or unchanged weights are never reported as loss',`['','0','-1','abc','Infinity','1001','72,45'].every(v=>{state.profile.priorWeight=v;return !weightChange().includes('Vekttap')})&&weightChange().includes('Uendret')`);
check('weight gain positive and shared inputs unique',`state.profile.priorWeight='60';state.diagnosisList.push({system:'ICD-10',code:'R63.0'});weightChange().includes('Vektøkning')&&['priorWeight','weightPeriod','foodIntake','weight','height'].every(k=>patientBackground().split('data-bind="profile.'+k+'"').length===2)&&patientBackground().split('data-weight-change').length===2`);
check('removed symptom hides change context but preserves original weight',`state.diagnosisList=[];!bmiResult().includes('Vektøkning')&&!patientBackground().includes('data-weight-change')&&state.profile.priorWeight==='60'`);
check('BMI drug lookup for low BMI retains exact product and actual use',`bmiSetup();state.diagnosisList=[{system:'ICD-10',code:'R63.4'}];state.profile.weightLossSituation='unplanned';state.profile.weight='72';(()=>{const list=[];treatmentCaseRows('weightLoss',list);return list.length===2&&list.every(c=>['bmi-wegovy','bmi-saxenda'].includes(c.ruleId))})()`);
check('high BMI follow-up for other medicines is separate from weight loss',`state.profile.weight='120';(()=>{const list=[];treatmentCaseRows('weightLoss',list);return bmiFindings().length===2&&!list.length})()`);
check('BMI low exact obesity brands only',`bmiSetup();state.profile.weight='72';bmiFindings().length===2&&bmiFindings().every(f=>['wegovy','saxenda'].includes(f.source))`);
check('BMI underweight boundary is exclusive',`bmiSetup();state.profile.weight='74';!bmiFindings().length`);
for(const name of ['Ozempic','Victoza','Mounjaro'])check('BMI no class-wide GLP1 flag '+name,`bmiSetup();state.profile.weight='68';state.meds=[bmiFixture('${name}','${name==='Victoza'?'Injeksjonsvæske, oppløsning':'Injeksjonsvæske, oppløsning i ferdigfylt penn'}')];!bmiFindings().length`);
for(const atc of ['C03CA01','N06AX11','N05AH04','A10BA02'])for(const weight of [68,140])check('BMI unrelated '+atc+' '+weight,`bmiSetup();state.profile.weight='${weight}';state.meds=[targetFixture('${atc}')];!bmiFindings().length`);
for(const form of ['Pulver til injeksjonsvæske, oppløsning','Pulver og væske til depotinjeksjonsvæske, suspensjon'])check('BMI excludes acute/depot '+form,`bmiSetup();state.meds=[bmiFixture('Zyprexa','${form}')];!bmiFindings().length`);
for(const [k,v] of [['status','Pausert'],['status','Seponert'],['schedule','Bruker ikke'],['catalogId','unknown'],['atc','N05AH04']])check('BMI inactive/mismatch '+k+v,`bmiSetup();state.meds=state.meds.slice(0,1);state.meds[0].${k}='${v}';!bmiFindings().length`);
for(const v of ['', '0','S'])check('BMI actual use required '+v,`bmiSetup();state.meds=state.meds.slice(0,1);state.meds[0].actualUses.patient.dose='${v}';!bmiFindings().length`);
for(const [system,code] of [['ICD-10','F50.0'],['ICPC-2','P86']])check('BMI eating-disorder interpretation suppressed '+code,`bmiSetup();state.diagnosisList=[{system:'${system}',code:'${code}'}];!bmiFindings().length&&!bmiReading().category&&bmiDiagnosisText().includes('spiseforstyrrelse')`);
for(const [system,code] of [['ICD-10','E66.9'],['ICPC-2','T82']])check('BMI obesity context '+code,`bmiSetup();state.diagnosisList=[{system:'${system}',code:'${code}'}];bmiContext().obesity&&bmiDiagnosisText().includes('fedmediagnose')`);
check('BMI nutrition and diabetes context',`bmiSetup();state.diagnosisList=[{system:'ICD-10',code:'E46.00'},{system:'ICD-10',code:'E11.9'}];bmiContext().nutrition&&bmiContext().diabetes&&bmiDiagnosisText().includes('ernæringsrisiko')`);
for(const [system,code] of [['','E66.9'],['ICD-10','T82'],['ICD-10','R63.6'],['ICPC-2','T91'],['ICD-10','E6699']])check('BMI no overbroad code '+system+code,`bmiSetup();state.diagnosisList=[{system:'${system}',code:'${code}'}];!bmiContext().obesity&&!bmiContext().nutrition`);
check('BMI diagnosis alone no measurement warning',`bmiSetup();state.diagnosisList=[{system:'ICD-10',code:'E66.9'}];state.profile.weight='';!bmiFindings().length`);
check('BMI phenotype does not diagnose or mutate renal/treatment state',`bmiSetup();(()=>{const before=JSON.stringify(state);const renal=JSON.stringify(IMMCalc.evaluate(state.profile));bmiReading();bmiHelp();bmiNotices();bmiMedicineFlag(state.meds[0]);return JSON.stringify(state)===before&&JSON.stringify(IMMCalc.evaluate(state.profile))===renal&&!('bmi' in state.profile);})()`);
check('BMI static source URLs, no values in URLs',`bmiSetup();bmiHelp().includes(BMI_SOURCES.olanzapine)&&[...bmiHelp().matchAll(/href="([^"]+)"/g)].every(m=>Object.values(BMI_SOURCES).includes(m[1]))`);
check('BMI relevant guideline before SPC',`bmiSetup();state.diagnosisList=[{system:'ICD-10',code:'F20.0'}];bmiHelp().indexOf(BMI_SOURCES.psychosis)<bmiHelp().indexOf(BMI_SOURCES.olanzapine)`);
check('BMI no psychosis source inferred from medication',`bmiSetup();!bmiHelp().includes(BMI_SOURCES.psychosis)`);
check('BMI height/weight once in measurements, not basic demographics',`bmiSetup();(()=>{const h=renderLms(),b=patientBackground();return (h.match(/data-bind="profile.height"/g)||[]).length===1&&(h.match(/data-bind="profile.weight"/g)||[]).length===1&&b.indexOf('profile.height')<b.indexOf('profile.weight')&&b.includes('body-measurements')&&h.indexOf('Pasientgrunnlag')<h.indexOf('profile.height');})()`);
check('BMI existing height/weight survive export import',`bmiSetup();state=cleanImported({format:'IMM-Kompass',version:3,state},true);state.profile.height==='200'&&state.profile.weight==='120'&&bmiReading().value===30&&!('bmi' in state.profile)`);
run(`state=blank();function measurementSetup(system,code){
 state.diagnosisList=[{id:'fake',system,code,text:'Fiktivt kasus'}];
 return measurementGroups().map(g=>g.id).join(',');
}`);
for(const [system,codes,expected] of [
 ['ICD-10',['I50','I50.0','I50.1','I50.9'],'hf'],
 ['ICD-10',['I11.0','I13.0','I13.2'],'hf,hypertension'],
 ['ICD-10',['I10','I11','I11.9','I12.0','I12.9','I13','I13.1','I13.9','I15.1'],'hypertension'],
 ['ICPC-2',['K86','K87'],'hypertension'],
 ['ICPC-2',['K77'],'hf'],
 ['ICD-10',['E10.9'],'diabetes,type1'],
 ['ICD-10',['E12.1'],'diabetes,glucoseCrisis'],
 ['ICD-10',['E11','E11.9','E13.0','E14.9'],'diabetes'],
 ['ICPC-2',['T89'],'diabetes,type1'],
 ['ICPC-2',['T90'],'diabetes'],
 ['ICD-10',['O10.0','O24.4'],'pregnancy'],
 ['ICD-10',['R60.0','R60.1','R60.9'],'edema'],
 ['ICD-10',['I50.999','R03.0','I27.0','R73.0','K77','T90'],''],
 ['ICPC-2',['K76'],'lipids,coronary'],
 ['ICPC-2',['T93'],'lipids'],
 ['ICD-10',['E78','E78.01','E78.41','E78.5'],'lipids'],
 ['ICD-10',['I69.3'],'lipids,stroke'],
 ['ICD-10',['I70.2'],'lipids,pad'],
 ['ICD-10',['I25.1','I25.2'],'lipids,coronary'],
 ['ICPC-2',['K85','I50','I10','E11','T99'],'']
])for(const code of codes)check('measurements '+system+' '+code,`measurementSetup('${system}','${code}')==='${expected}'`);
check('no inference from medicines or free text',`state=blank();state.meds=[{diagnosisSystem:'ICD-10',diagnosisCode:'E11.9'}];state.diagnosisList=[{text:'Hjertesvikt, diabetes'}];!measurementGroups().length&&!diagnosisPanel().includes('profile.glucose')`);
run(`state=blank();measurementSetup('ICD-10','I50.9');state.diagnosisList.push({system:'ICPC-2',code:'K77',text:'Hjertesvikt'},{system:'ICD-10',code:'E11.9',text:'Diabetes'});`);
check('shared readings, goals and two code systems only once',`(()=>{const h=patientBackground();return ['lvef','ntProBnp','glucose','uAkr','hba1c','hba1cGoal','ldl','ldlGoal','potassium','bpSystolic','egfr'].every(k=>h.split('data-bind="profile.'+k+'"').length===2)&&h.split('id="shared-topics"').length===2&&!state.profile.hba1cGoal&&!state.profile.ldlGoal})()`);
for(const value of ['101','-5','60%','<30','4.5.6'])check('EF format '+value,`state.profile.lvef='${value}';!!measurementError('lvef')`);
for(const value of ['','0','39,5','45.5','100'])check('EF accepted '+value,`state.profile.lvef='${value}';!measurementError('lvef')`);
check('new fields survive import without new goals or LRP',`Object.assign(state.profile,{swallowFood:'solids',painAttacks:'3',freeCalcium:'1,24',creatineKinase:'90',fluidIn24:'1900',fluidOut24:'1300',urea:'6,1',gasSample:'arterial',gasPco2:'5,1',chloride:'102',priorWeight:'84,5',weightPeriod:'3',foodIntake:'less',fatigueWeeks:'4',fallCount:'2',vomitDaily:'2',coughWeeks:'3',lyingSys:'128',lyingDia:'80',stand1Sys:'115',stand1Dia:'71',stand3Sys:'119',stand3Dia:'73',vitB12:'320',phq9:'7',gad7:'9',painNrs:'5',jointNrs:'7',refluxDays:'2',ferritin:'33',giWarning:'clear',hpTest:'negative',urineBlood:'neg',bicarbonate:'23',serumCalcium:'2,3',serumPhosphate:'1',serumPth:'7',temperature:'37',leukocytes:'7',crp:'4',respRate:'14',urineCulture:'sent',rednessCm:'5',abiRight:'1',abiLeft:'1',walkMeters:'200',freeT4:'15',antiTpo:'neg',freeT3:'4',tras:'pos',timeInRange:'80',glucoseLow:'2',waistCm:'93',urate:'301',goutCount:'2',vitD25:'60',boneDxa:'low',esr:'20',das28:'2,7',bowelWeekly:'3',bowelDaily:'1',fecalCal:'34',diarrheaWeeks:'4',folate:'19',ttgIgA:'neg',totalIgA:'2',mcv:'85',tsat:'25',mma:'0,21',albumin:'40',sleepHours:'7',sleepLatency:'25',awakeNight:'17',badNights:'2',lithiumLevel:'0,6',adhdEffect:'same',headDays:'10',rescueDays:'4',seizures30:'1',seizureMinutes:'2',offHours:'2',dyskinesia:'no',dailyFunction:'stable',rhinitisDays:'5',hiveDays:'2',angioSigns:'skin',adrenalinePlan:'trained',nightVoids:'1',residualUrine:'33',psaLevel:'2',leaksDaily:'3',nitrateUse:'no',itchNights:'2',psoriasisArea:'2',skinJoint:'no',acneScar:'no',acneWeeks:'3',eyeRight:'15',eyeLeft:'16',visualField:'stable',eyeIrritation:'daily',bloodKetones:'2',bloodPh:'7,3',magnesium:'0,8',septicSituation:'past',urineSixHours:'400',priorCreatinine:'72',osmPlasma:'290',osmUrine:'350',urineSodium:'43',sampleHemolysis:'no',troponinTrend:'rise',bloodCulture:'taken',lactate:'1',hypoContact:'safe',asat:'30',alp:'73',bilirubin:'10',inr:'1',ascites:'no',tacroLevel:'6',digoxinLevel:'0,8',digoxinSample:'maintenance',alatUpper:'70',ckUpper:'200',neutrophils:'3',nauseaScore:'1',morningCortisol:'390',acth:'9',bleedDays:'6',contraceptiveAim:'daily',uterus:'present',flushDays:'4',gestationWeek:'14',proteinDip:'neg',infantWeeks:'8',prematurity:'no',milkAmount:'some',childForm:'liquid',careGoal:'comfort',breathScore:'2',adlChange:'stable',followPlan:'pending',urineNitrite:'pos',urineLeukocytes:'neg',troponinT:'12',prolactin:'231',caat:'8',mmrc:'1',copdModerate:'0',copdHospital:'0',fevPercent:'85',fevRatio:'0,78',saturation:'97',eosinophils:'0,2',technique:'ok',smoking:'past',pef:'430',feno:'20',hemoglobin:'14',platelets:'245',tsh:'1,2',alat:'20',lvef:'37',hfGoal:'Gå tur',bpGoal:'Kontor etter avtale',hdl:'1',triglycerides:'2',lipidFasting:'fasting',glucose:'6,8',glucoseTiming:'fasting',uAkr:'3',ntProBnp:'310',hba1c:'54'});state=cleanImported({format:'IMM-Kompass',version:3,state},true);Object.values(diagnosisMeasurementBlank()).every(v=>v==='')&&Object.keys(diagnosisMeasurementBlank()).every(k=>state.profile[k])&&state.profile.hba1c==='54'&&!state.lrps.length&&!state.profile.hba1cGoal`);
check('HbA1c first only for diabetes',`(()=>{const h=findingsMeasurements(measurementGroups()),f=treatmentTargetFields();return h.indexOf('profile.hba1c')<h.indexOf('profile.ldl')&&f.indexOf('profile.hba1c')>f.indexOf('profile.ldl')})()`);
check('active measurements in note',`noteText().includes('EF (%) – 37')&&noteText().includes('6,8 (Fastende)')&&!noteText().includes('TI VURDERINGSOMRÅDER')`);
check('removal retains readings with no active group',`state.diagnosisList=[];!measurementPanel(measurementGroups())&&['hba1c','glucose','lvef'].every(k=>patientBackground().split('data-bind="profile.'+k+'"').length===2)&&state.profile.glucose==='6,8'`);
check('old review has empty new fields',`(()=>{const p=cleanImported({format:'IMM-Kompass',version:3,state:{meds:[],lrps:[],profile:{hba1c:'47'}}},true).profile;return p.hba1c==='47'&&Object.keys(diagnosisMeasurementBlank()).every(k=>p[k]==='')})()`);
run(`function bpCase(codes,profile={}){
 state=blank();
 Object.assign(state.profile,profile);
 state.diagnosisList=codes.map((code,i)=>({id:'f'+i,system:/^[KT]/.test(code)?'ICPC-2':'ICD-10',code,text:'Fiktiv'}));
 return patientBackground();
}
function uniqueReadings(h){return ['bpSystolic','bpDiastolic','bpMethod','bpGoal','glucose','glucoseTiming','uAkr','hba1c','ldl','egfr','potassium','sodium','creatinine'].every(k=>h.split('data-bind="profile.'+k+'"').length===2)&&h.split('id="bp-unit"').length===2;}`);
for(const codes of [['I10'],['I10','K86'],['K87'],['I13.2'],['K86','T89'],['I10','E11.9'],['I50','I10'],['I10','E10','E11','K77'],['E11','K77','K86'],['K77','I10','T90'],['K86','K77','T90'],['T90','K86','K77'],['I10','E11','I50'],['E11','I10','I50'],['I50','E11','I10']]){
 check('one editable set for '+codes,`uniqueReadings(bpCase(${JSON.stringify(codes)},{age:'65'}))&&!state.profile.bpGoal&&!state.profile.hba1cGoal&&!state.profile.ldlGoal&&!state.lrps.length`);
}
check('three sections, no obsolete text areas',`bpCase(['I10','I50','E11','E78.5']);(()=>{
 const body=patientBackground();
 return body.split('class="patient-section"').length===4&&['support','conversation','diagnoses','journalInfo','goals','labs'].every(k=>!body.includes('data-bind="profile.'+k+'"')&&!body.includes('data-ui-key="patient:'+k+'"'))&&!body.includes('lms.notes')&&!body.includes('supportChecks')&&!body.includes('<textarea')&&['cave','symptoms','reason'].every(k=>body.includes('data-entry="'+k+'"'))
})()`);
check('no lab fields under history, BP goal in measurements, others in findings',`(()=>{
 const [history,rest]=patientBackground().split('data-ui-key="patient:measurements"'),[measures,findings]=rest.split('data-ui-key="patient:findings"');
 return !history.includes('data-bind="profile.')&&history.includes('measurement-focus')&&['bpGoal','bpMethod','bpSystolic','dialysis','creatinine'].every(k=>measures.includes('profile.'+k))&&['fall','frail','liver','sonde','lvef','ntProBnp','hdl','hba1c','glucose','ecgStatus','uAkr'].every(k=>findings.includes('profile.'+k))&&findings.includes('Diabetes · Hypertensjon')&&findings.includes('Hjertesvikt · Hypertensjon')
})()`);
check('AF gives EKG, EF and pulse',`bpCase(['I48.9']);measurementGroups().some(g=>g.id==='af')&&['profile.ecgStatus','profile.lvef','clinicalFacts.pulse'].every(k=>patientBackground().includes(k))`);
check('no EKG from lipid or diabetes alone',`!bpCase(['E11','E78.5']).includes('profile.ecgStatus')`);
check('EKG kept once and imported',`bpCase(['I50','I10','K78'],{ecgStatus:'pending'});state=cleanImported({format:'IMM-Kompass',version:3,state},true);state.profile.ecgStatus==='pending'&&patientBackground().split('profile.ecgStatus').length===2&&noteText().includes('EKG – Venter på svar')`);
check('EKG retained but not in active note after removal',`state.diagnosisList=[];patientBackground().includes('profile.ecgStatus')&&!noteText().includes('EKG – Venter på svar')`);
check('pregnancy visibility and prior selection',`state=blank();pregnancyField().includes('hidden')&&(state.profile.sex='female',!pregnancyField().includes('hidden'))&&(state.profile.sex='male',pregnancyField().includes('hidden'))&&(state.profile.pregnant=true,!pregnancyField().includes('hidden'))`);
check('symptoms and reasons never create codes',`state=blank();patientEntryMatches('symptoms','dyspne').includes('Tungpust')&&patientEntryMatches('symptoms','obstipasjon').includes('Forstoppelse')&&patientEntryMatches('reason','I50.9').some(x=>/hjertesvikt/i.test(x))&&!patientEntryMatches('symptoms','xyzqz').length&&!state.diagnosisList.length`);
check('CAVE accepts brand and substance without prescribing',`patientEntryMatches('cave','Eliquis').some(x=>/Eliquis/i.test(x))&&patientEntryMatches('cave','apiksaban').some(x=>/apiksaban/i.test(x))&&!state.meds.length`);
check('legacy fields persist, entries are escaped',`Object.assign(state.profile,{symptoms:'Hoste\\n<test>',reason:'Fiktiv',cave:'A – B',labs:'Tidligere prøve',journalInfo:'Historikk'});state=cleanImported({format:'IMM-Kompass',version:3,state},true);patientEntryItems('symptoms').length===2&&patientEntryList('symptoms').includes('&lt;test&gt;')&&state.profile.labs==='Tidligere prøve'&&state.profile.journalInfo==='Historikk'&&state.profile.cave==='A – B'&&state.profile.reason==='Fiktiv'`);
check('not inferred from drug or BP',`bpCase([],{age:'48',bpMethod:'office',bpSystolic:'154',bpDiastolic:'90'});state.meds=[{diagnosisSystem:'ICD-10',diagnosisCode:'I10'}];!measurementGroups().length&&!diagnosisPanel().includes('profile.bpGoal')&&bpAssessment().kind==='high'`);
check('no assumed HF from K87',`bpCase(['K87'],{age:'54'});!patientBackground().includes('profile.lvef')&&bpDiagnosisContext(measurementGroups()).includes('årsak')`);
check('HT alone does not imply DM',`bpCase(['I10'],{age:'44'});!bpDiagnosisContext(measurementGroups())&&!findingsMeasurements(measurementGroups()).includes('Diabetes · Hypertensjon')`);
check('goal and measurement separate',`bpCase(['I11.0','E11.9'],{age:'69',bpMethod:'home',bpSystolic:'131',bpDiastolic:'83',bpGoal:'Kontor etter avtale',uAkr:'2'});bpDiagnosisContext(measurementGroups()).includes('ett samlet mål')&&noteText().includes('131/83 mmHg')&&noteText().includes('Kontor etter avtale')&&noteText().split('U-AKR (mg/mmol)').length===2&&bpAssessment().kind==='reference'`);
check('BP round trip',`state=cleanImported({format:'IMM-Kompass',version:3,state},true);state.profile.bpGoal==='Kontor etter avtale'&&state.profile.bpMethod==='home'&&state.profile.uAkr==='2'`);
check('remove HT',`state.diagnosisList=state.diagnosisList.filter(d=>d.code==='E11.9');uniqueReadings(patientBackground())&&!diagnosisPanel().includes('profile.bpGoal')&&!noteText().includes('Kontor etter avtale')`);
check('glucose first, reason below and separate from U-AKR',`(()=>{
 bpCase(['I10','I25.1'],{});
 const h=findingsMeasurements(measurementGroups()),i=h.indexOf('data-bind="profile.glucose"'),j=h.indexOf('data-bind="profile.uAkr"');
 const block=h.slice(i,j);
 return i>=0&&j>i&&block.includes('Hypertensjon · Koronarsykdom')&&block.includes('ESC 2024, tabell 8')&&block.indexOf('profile.glucoseTiming')<block.indexOf('Hvorfor vises dette?')&&!state.profile.glucose&&!state.profile.glucoseTiming;
})()`);
check('glucose reason limited to hypertension',`!bpCase(['E11'],{}).includes('ESC 2024, tabell 8')&&!bpCase(['I25.1'],{}).includes('ESC 2024, tabell 8')`);
check('keep HT',`uniqueReadings(bpCase(['I10'],{bpGoal:'Avklart',uAkr:'2',glucose:'5'}))&&!diagnosisPanel().includes('profile.glucose')&&findingsMeasurements(measurementGroups()).includes('profile.glucose')`);
check('remove all',`state.diagnosisList=[];uniqueReadings(patientBackground())&&!measurementPanel(measurementGroups())`);
for(const [p,word] of [[{},'alder'],[{age:'17'},'Barn'],[{age:'33',pregnant:true},'svangerskap'],[{age:'81'},'funksjonsnivå'],[{age:'55',frail:true},'funksjonsnivå'],[{age:'52',dialysis:true},'nyrefunksjon'],[{age:'65',endOfLife:'yes'},'behandlingsbyrde']]){
 check('individual context '+word,`bpCase(['I10','E11','I50'],${JSON.stringify(p)});bpDiagnosisContext(measurementGroups()).includes('${word}')&&!state.profile.bpGoal`);
}
check('standing and incomplete',`bpCase(['I10'],{age:'68',bpSystolic:'135',bpMethod:'standing'});bpAssessment().kind==='incomplete'&&bpMeasurementNote().includes('Oppgi både')&&(state.profile.bpDiastolic='84')&&bpAssessment().kind==='context'&&bpMeasurementNote().includes('Stående')`);
check('goals in help',`bpHelp().includes(HT_DIABETES_GOAL)&&bpHelp().includes(TREATMENT_OVERVIEW_SOURCES.htDiabetes.url)&&bpHelp().includes(HT_HF_GOAL)`);
run(`state=blank();state.profile.age='65';
 const nob=DATA.catalog.meds.find(m=>m.name==='Nobligan kaps 50 mg');
 const originalMed={...nob,catalogId:nob.id,id:'m1',schedule:'Fast',actualUses:{[reporter().id]:{dose:'1'}}};
 state.meds=[{...originalMed}];`);
check('public selection strictly curated',`adverseScreenHtml(['Svimmelhet']).includes('44 preparatomtaler')&&!adverseScreenHtml(['Svimmelhet']).includes('Maskinlest frekvens')`);
check('reviewed identifiers',`window.IMMAdverse.records.length===44&&window.IMMAdverse.records.every(s=>ADVERSE_SYMPTOMS[s.sha256.slice(0,12)])`);
check('pinned symptoms, exact page and product',`(()=>{
 const previous=state.meds;
 const screen=(name,items)=>{
  const p=DATA.catalog.meds.find(m=>m.name===name&&!m.withdrawn);
  state.meds=[{...p,catalogId:p.id,id:'pin',schedule:'Fast'}];
  return symptomScreen(items).hits.map(h=>[h.sourceTerm||h.symptom,h.frequency,h.page,h.source.url===p.spc].join('/')).join(',');
 };
 try{
  for(const strength of ['0,5','1','2','3','4'])
   if(screen('Risperidone Grindeks tab '+strength+' mg',['Urininkontinens','Fall'])!=='Urininkontinens/common/13/true')return false;
  const b='Bugnanto depotplaster 5 mikrog/time',one='Dyspné/common/9/true',two='tungpustethet/less/9/true';
  return screen(b,['Tungpust'])===one+','+two&&screen(b,['Dyspné'])===one&&screen(b,['Tungpustethet'])===two&&
   !screen('Bugnanto depotplaster 30 mikrog/time',['Tungpustethet'])&&
   screen('Cerazette tab 75 mikrog',['Hodepine'])==='Hodepine/common/7/true'&&
   screen('Vinelle tab 75 mikrog',['Oppkast'])==='Oppkast/less/7/true'&&
   screen('Femke tab 30 mg',['Synsforstyrrelser'])==='Synsforstyrrelser/less/5/true';
 }finally{state.meds=previous}
})()`);
check('symptom matching and ranking',`symptomScreen(['Tretthet','dizziness','Svimmelhet','Uro']).hits.map(h=>h.frequency).join(',')==='very,common'`);
check('confirmed current use',`symptomScreen(['Svimmelhet']).hits[0].used`);
check('no free text negation',`!symptomScreen(['ikke svimmel']).hits.length`);
check('no age assumption',`state.profile.age='';symptomScreen(['Svimmelhet']).outside`);
check('child excluded',`state.profile.age=17;symptomScreen(['Svimmelhet']).outside`);
check('altered form',`state.profile.age='65';state.meds[0].form='Dråper';!symptomScreen(['Svimmelhet']).hits.length`);
check('paused use',`state.meds=[{...originalMed,actualUses:{[reporter().id]:{dose:'pause'}}}];!symptomScreen(['Svimmelhet']).count`);
check('missing use not confirmed',`state.meds=[{...originalMed,actualUses:{}}];!symptomScreen(['Svimmelhet']).hits[0].used`);
check('withdrawn excluded',`state.meds=[originalMed];nob.withdrawn=true;!symptomScreen(['Svimmelhet']).hits.length`);
check('changed source excluded',`nob.withdrawn=false;const pinned=reviewedAdverse(originalMed).sha256;DATA.adverseChecks={[pinned]:'changed'};!symptomScreen(['Svimmelhet']).hits.length`);
check('word hits separate',`const day=new Date().toISOString().slice(0,10);DATA.adverseIndex={names:['Svimmelhet'],date:day,byUrl:{[nob.spc]:0},documents:[[day,1,[[0,1,6,7]]]]};
 const textOnly=symptomScreen(['Svimmelhet']);textOnly.texts.length===1&&!textOnly.hits.length&&adverseScreenHtml(['Svimmelhet']).includes('#page=7')&&!adverseScreenHtml(['Svimmelhet']).includes('Svært vanlig')`);
check('no duplicates',`DATA.adverseChecks[pinned]='verified';!symptomScreen(['Svimmelhet']).texts.length`);
check('wrong document ignored',`DATA.adverseChecks={};DATA.adverseIndex.byUrl={other:0};!symptomScreen(['Svimmelhet']).texts.length`);
check('expired document ignored',`DATA.adverseIndex.byUrl={[nob.spc]:0};DATA.adverseIndex.documents[0][0]='2001-01-01';!symptomScreen(['Svimmelhet']).texts.length`);
check('stale preview cannot claim verification',`DATA.adverseChecks[pinned]='verified';DATA.adverseIndex.date='2001-01-01';!symptomScreen(['Svimmelhet']).hits.length`);
check('a new preview cannot extend an old hash',`DATA.adverseIndex.date=day;DATA.adverseDates={[pinned]:'2001-01-01'};!symptomScreen(['Svimmelhet']).hits.length`);
check('active hash confirmed',`DATA.adverseDates[pinned]=day;symptomScreen(['Svimmelhet']).hits.length===1`);
check('local combined PDF uses the exact FEST form and only its own row',`
 const mixTest=DATA.catalog.meds.find(m=>m.name==='Lyrica mikst oppl 20 mg/ml'&&m.spc&&!m.withdrawn);
 const capTest=DATA.catalog.meds.find(m=>m.name==='Lyrica kaps 150 mg'&&m.spc===mixTest.spc&&!m.withdrawn);
 const scopedTest=[mixTest.spc,mixTest.name,mixTest.form,[day,1,[[0,0,26,27]],{0:[1,27]}]];
 const sharedTest={names:['Svimmelhet'],date:day,byUrl:{[mixTest.spc]:0},documents:[[day,3,[[0,0,10,26,27]]]],byProduct:{},candidates:true};
 DATA.adverseIndex=sharedTest;
 state.meds=[{...mixTest,id:'test-mix',catalogId:mixTest.id,schedule:'Fast',actualUses:{}}];
 const mixResult=()=>symptomScreen(['Svimmelhet']);
 sharedTest.byProduct[mixTest.id]=scopedTest;
 const correctMix=mixResult();
 !correctMix.hits.length&&correctMix.texts.length===1&&correctMix.texts[0].candidate===1&&correctMix.texts[0].pages.join(',')==='27'&&!correctMix.texts[0].used`);
check('missing form evidence cannot inherit the capsule row',`
 const noGrade=()=>!mixResult().hits.length&&mixResult().texts.every(t=>!t.candidate&&t.multiple);
 sharedTest.byProduct={[capTest.id]:[capTest.spc,capTest.name,capTest.form,[day,1,[[0,0,10]],{0:[1,10]}]]};
 noGrade()&&[sharedTest.byProduct[capTest.id],['other',...scopedTest.slice(1)],
 [mixTest.spc,mixTest.name,capTest.form,scopedTest[3]],[...scopedTest.slice(0,3),['2001-01-01',...scopedTest[3].slice(1)]]]
 .every(bad=>{sharedTest.byProduct[mixTest.id]=bad;return noGrade()})`);
check('no form frequency when candidate mode disabled',`sharedTest.byProduct[mixTest.id]=scopedTest;sharedTest.candidates=false;noGrade()`);
check('separate source columns, independent of selection order',`
 const patchMed=DATA.catalog.meds.find(p=>p.name==='Bugnanto depotplaster 5 mikrog/time'&&!p.withdrawn);
 const realPatchUrl=patchMed.spc;
 patchMed.spc='https://example.org/synthetic-two-terms.pdf';
 state.meds=[{...patchMed,id:'fake',catalogId:patchMed.id,schedule:'Fast',actualUses:{}}];
 const termsProof=[patchMed.spc,patchMed.name,patchMed.form,[['Dyspné',2,9],['tungpustethet',3,9]]];
 const proofMap={[patchMed.id]:termsProof};
 DATA.adverseIndex={names:['Tungpust'],date:day,candidates:true,byUrl:{[patchMed.spc]:0},
  documents:[[day,1,[[0,2,9]],{}]],respiratoryRows:proofMap};
 const categories=(...items)=>symptomScreen(items).texts.map(h=>h.sourceTerm+'='+h.candidate).join('|');
 const dysp='Dyspné=2',longWord='tungpustethet=3',separate=dysp+'|'+longWord;
 categories('dyspné')===dysp&&categories('Tungpustethet')===longWord&&
 categories('Tungpust')===separate&&categories('Tungpustethet','Dyspné')===separate&&
 categories('Dyspné','Tungpustethet')===separate&&adverseScreenHtml(['Tungpust']).includes('Ulike frekvenser')`);
check('alternative word never inherits the exact frequency',`
 termsProof[3].pop();
 categories('Tungpustethet')==='Dyspné=0'&&categories('Dyspné')===dysp&&
 categories('Tungpustethet','Dyspné')===dysp&&categories('Dyspné','Tungpustethet')===dysp`);
check('unverified product, form or page cannot use another proof',`
 [null,['wrong',...termsProof.slice(1)],[termsProof[0],'wrong',...termsProof.slice(2)],
 [...termsProof.slice(0,2),'wrong',termsProof[3]],[...termsProof.slice(0,3),[['Dyspné',2,8]]]]
 .every(x=>{proofMap[patchMed.id]=x;return symptomScreen(['Tungpust']).texts.every(t=>!t.candidate)})`);
run('patchMed.spc=realPatchUrl;state.meds=[originalMed]');
run('delete DATA.adverseChecks;delete DATA.adverseIndex;delete DATA.adverseDates;');
check('Imovane and Nobligan use their own frequencies',`const imo=DATA.catalog.meds.find(p=>p.brand==='Imovane'&&p.spc.endsWith('07999.pdf')&&!p.withdrawn);
state.meds.push({...imo,catalogId:imo.id,id:'imo',schedule:'Fast',actualUses:{[reporter().id]:{dose:'1'}}});
symptomScreen(['Svimmelhet']).hits.map(h=>h.frequency).join(',')==='very,less'&&symptomScreen(['Uro']).hits.length===1&&symptomScreen(['Uro']).hits[0].frequency==='unknown'`);
check('all controlled terms selectable',`Object.values(ADVERSE_SYMPTOMS).flat().every(r=>r[1].split('|').every(s=>PATIENT_SYMPTOMS.some(option=>option.split('|')[0]===s)))`);
check('a single symptom groups both products in frequency order',`const grouped=adverseScreenHtml(['Svimmelhet','dizziness']);
 (grouped.match(/<h5>Svimmelhet<\\/h5>/g)||[]).length===1&&grouped.indexOf(nob.name)<grouped.indexOf(imo.name)&&grouped.includes('Svært vanlig')&&grouped.includes('Mindre vanlig')&&grouped.includes('reaction-source')`);
check('unconfirmed product stays labelled next to its frequency',`const confirmedImo=state.meds[1];state.meds[1]={...confirmedImo,actualUses:{}};
 const pendingScreen=adverseScreenHtml(['Svimmelhet']);state.meds[1]=confirmedImo;
 pendingScreen.includes(imo.name+'<small>Bruk uavklart')&&pendingScreen.includes('Mindre vanlig')`);
check('verified symptom page links',`adverseScreenHtml(['Svimmelhet']).includes('07999.pdf#page=6')&&adverseScreenHtml(['Tretthet']).includes('08268.pdf#page=7')`);
check('exact product required even for the same ingredient',`const savedProduct=medicineIndex.get(nob.id);medicineIndex.set(nob.id,{...nob,spc:'https://example.invalid/other.pdf'});!symptomScreen(['Svimmelhet']).hits.some(h=>h.name===nob.name)`);
run('medicineIndex.set(nob.id,savedProduct);state.meds=[originalMed]');
check('unverified candidate must not appear as reviewed',`DATA.adverseIndex={date:day,names:['Uro'],byUrl:{[nob.spc]:0},documents:[[day,1,[[0,6,7]]]],candidates:true};DATA.adverseChecks={[pinned]:'verified'};
 const candidateHtml=adverseScreenHtml(['Uro']);candidateHtml.includes('Maskinlest frekvens')&&candidateHtml.includes('<span>Ikke kjent</span>')&&!candidateHtml.includes('Mulige bivirkninger · 1 treff')`);
check('multi-section result withheld',`DATA.adverseIndex.documents[0][1]=2;adverseScreenHtml(['Uro']).includes('Frekvens ikke fastslått')`);
check('unresolved terms separate from absent and no hits',`const uncertainScreen=adverseScreenHtml(['Uro']);uncertainScreen.includes('Usikre ordtreff')&&!uncertainScreen.includes('Ingen treff i utvalget')`);
check('an isolated word is not evidence of an adverse reaction',`
 uncertainScreen.includes('Ordtreff viser bare at symptomet er nevnt i teksten.')&&
 !uncertainScreen.includes('Et treff viser en mulig sammenheng.')&&
 uncertainScreen.includes('<small>Kun ordtreff</small>')&&
 !uncertainScreen.includes('class="reaction-frequency"')&&!uncertainScreen.includes('has-reactions')`);
check('source category unknown remains a category',`
 candidateHtml.includes('Ikke kjent')&&!candidateHtml.includes('Kun ordtreff')`);
check('wrong form and valid no hit appear separately',`DATA.adverseIndex.documents[0][1]=1;
 state.meds=[originalMed,{...originalMed,id:'other',form:'Feil form'}];
 const split=adverseScreenHtml(['Tett nese']);split.includes('Mangler grunnlag for søk · 1')&&split.includes('Ingen treff i utvalget · 1')&&!split.includes('Usikre ordtreff')`);
check('local source states never become a negative search or frequency',`
 const gapProduct={...nob,spc:'https://example.invalid/unavailable.pdf'};
 medicineIndex.set(nob.id,gapProduct);
 state.meds=[{...originalMed,spc:gapProduct.spc}];
 DATA.adverseIndex.unavailable={};
 const gapOK=[[null,'lokale indeksen'],['notFound','404'],['english','Engelsk'],['leaflet','Pakningsvedlegg'],['boundary','4.9'],['review','må kontrolleres']].every(([code,text])=>{
   DATA.adverseIndex.unavailable=code?{[gapProduct.spc]:[code,day]}:{};
   const r=symptomScreen(['Uro']),html=adverseScreenHtml(['Uro']);
   return r.scanned===0&&r.other.length===1&&!r.other[0].noHit&&!r.hits.length&&!r.texts.length&&html.includes(text)&&
    !html.includes('Ingen treff i undersøkt kilde')&&!html.includes('class="reaction-frequency"')&&(code!=='notFound'||!html.includes(gapProduct.spc));
 });
 medicineIndex.set(nob.id,nob);state.meds=[originalMed];delete DATA.adverseIndex.unavailable;
 gapOK`);
check('ambiguous product does not get candidate',`state.meds=[{...originalMed,ingredients:['Annet']}];!symptomScreen(['Uro']).texts.length`);
run('delete DATA.adverseIndex;delete DATA.adverseChecks;state.meds=[originalMed]');
check('indication specific frequency never generalized',`const atacand=DATA.catalog.meds.find(p=>p.name==='Atacand tab 16 mg');state.meds=[{...atacand,id:'atac',catalogId:atacand.id,schedule:'Fast'}];symptomScreen(['Svimmelhet']).hits[0].frequency==='ungraded'&&adverseScreenHtml(['Svimmelhet']).includes('hjertesvikt')`);
console.log('PASS: goals, diagnostic exclusions, real catalog drugs, boundaries, import compatibility and renal reference. Total checks: '+count);
