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
check('renal reference separates CrCl and diagnostic criteria',`crclReferenceHelp().includes('97–137')&&crclReferenceHelp().includes('88–128')&&crclReferenceHelp().includes('26,5')&&crclReferenceHelp().includes('minst 3 måneder')&&crclReferenceHelp().includes('ikke CrCl')`);
check('help sources are static without patient values',`[...lipidHelp().matchAll(/href="([^"]+)"/g)].every(m=>!m[1].includes('65')&&!m[1].includes('E11'))`);
console.log('PASS: goals, diagnostic exclusions, real catalog drugs, boundaries, import compatibility and renal reference. Total checks: '+count);
