/* Independent renal reference values and integration checks for dose-source navigation. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=require('./calculators.js');
let count=0;const near=(a,b)=>{assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);count++;};
const p={bsaMethod:'mosteller',age:'50',sex:'female',weight:'90',height:'170',creatinine:'250',scrUnit:'umol',cystatin:'',stability:'stable',cgWeightType:'actual',cgWeight:'',labEgfr:'20',labMethod:'EKFC 2021',doseDrug:'Fiktivt testpreparat',doseIndication:'Test · IV',doseMetric:'cg'};
near(c.body(p).bsa,Math.sqrt(4.25));near(c.body(p).ideal,61.064);near(c.body(p).adjusted,72.6384);
near(c.evaluate(p).values.cg,33.813);near(c.evaluate({...p,cgWeightType:'ousAdjusted'}).values.cg,27.29024688);
near(c.renalBasis(p,'labAbsolute'),20*Math.sqrt(4.25)/1.73);
near(c.renalBasis({...p,labEgfr:'77',height:'169',weight:'120'},'labAbsolute'),77*Math.sqrt(169*120/3600)/1.73);
near(c.renalBasis(p,'cgIndexed')*c.body(p).bsa/1.73,c.renalBasis(p,'cg'));
near(c.renalBasis({...p,creatinine:String(250/88.4),scrUnit:'mgdl'},'cg'),33.813);
near(c.renalBasis({...p,labEgfr:'20,5'},'labIndexed'),20.5);
for(const kind of ['cr','combined','cys']){
 const q={...p,cystatin:'2.3'};
 near(c.renalBasis(q,kind+'Absolute'),c.renalBasis(q,kind+'Indexed')*Math.sqrt(4.25)/1.73);
}
// No substitution of CKD-EPI, laboratory eGFR or creatinine clearance.
assert.equal(c.renalBasis({...p,cgWeightType:''},'cg'),null);count++;
assert.equal(c.renalBasis({...p,labEgfr:'>90'},'labAbsolute'),null);count++;
assert.equal(c.renalBasis({...p,height:''},'labAbsolute'),null);count++;
near(c.renalBasis({...p,height:'',weight:'',sex:'',creatinine:''},'labIndexed'),20);
for(const delta of [{stability:''},{stability:'unstable'},{dialysis:true},{pregnant:true},{age:'17'},{age:''},{age:'140'}]){
 for(const key of ['cg','cgIndexed','crIndexed','combinedAbsolute','cysAbsolute','labIndexed','labAbsolute']){assert.equal(c.renalBasis({...p,...delta},key),null,JSON.stringify({delta,key}));count++;}
}
for(const key of ['', 'incorrect','combinedAbsolute','cysIndexed']){assert.equal(c.renalBasis(p,key),null);count++;}
assert.equal(c.renalBasis({...p,labMethod:''},'labIndexed'),null);count++;
assert.equal(c.body({...p,height:'140'}).ideal,null);assert.equal(c.body({...p,weight:'40'}).adjusted,null);count+=2;
// MDRD-IDMS (175), without ethnicity adjustment. Fixed independent reference cases.
const male={...p,sex:'male',creatinine:'88.4',height:'180',weight:'80'};
near(c.renalBasis(male,'mdrdIndexed'),79.09465531827084);
near(c.renalBasis({...male,sex:'female',scrUnit:'mgdl',creatinine:'1'},'mdrdIndexed'),58.68823424615696);
near(c.renalBasis(male,'mdrdAbsolute'),79.09465531827084*2/1.73);
for(const kind of ['mdrd','cr','combined','cys']){
 const a={...male,cystatin:'1,3'},b={...a,height:'',weight:'',cgWeightType:''};
 near(c.renalBasis(a,kind+'Indexed'),c.renalBasis(b,kind+'Indexed'));
 assert.equal(c.renalBasis(b,kind+'Absolute'),null);count++;
}
for(const change of [{age:'17'},{stability:''},{stability:'unstable'},{dialysis:true},{pregnant:true},{creatinine:''},{sex:''}]){
 for(const metric of ['mdrdIndexed','mdrdAbsolute']){assert.equal(c.renalBasis({...male,...change},metric),null);count++;}
}
// NKF web calculator, 12 Dec 2026. NKF prints whole numbers and uses Du Bois, not Mosteller.
const nkfCases=[
 [{"age":71,"sex":"female","creatinine":110,"scrUnit":"umol","cystatin":1.4,"height":168,"weight":70,"stability":"stable"},[46,47,44],[48,48,46]],
 [{"age":50,"sex":"male","creatinine":1,"scrUnit":"mgdl","cystatin":1,"height":180,"weight":80,"stability":"stable"},[92,88,81],[106,102,93]],
 [{"age":85,"sex":"female","creatinine":90,"scrUnit":"umol","cystatin":1.7,"height":155,"weight":45,"stability":"stable"},[54,42,32],[44,34,26]],
 [{"age":62,"sex":"male","creatinine":2.5,"scrUnit":"mgdl","cystatin":2.1,"height":169,"weight":120,"stability":"stable"},[28,29,29],[37,38,38]]
];
for(const [data,indexed,absolute] of nkfCases){
 const db=.007184*data.height**.725*data.weight**.425;
 for(const [i,kind] of ['cr','combined','cys'].entries()){
  const gfr=c.renalBasis(data,kind+'Indexed');
  assert.equal(Math.round(gfr),indexed[i]);count++;
  assert.equal(Math.round(gfr*db/1.73),absolute[i]);count++;
  assert.equal(Math.round(c.renalBasis(data,kind+'Absolute')),absolute[i]);count++;
  near(c.renalBasis({...data,bsaMethod:'mosteller'},kind+'Absolute'),gfr*Math.sqrt(data.height*data.weight/3600)/1.73);
 }
}
// Integration uses the real application modules and state migration.
const DATA=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8'));DATA.catalog=JSON.parse(fs.readFileSync(__dirname+'/catalog/catalog.json','utf8'));DATA.clinical=JSON.parse(fs.readFileSync(__dirname+'/clinical-rules.json','utf8'));DATA.natural=JSON.parse(fs.readFileSync(__dirname+'/natural-products.json','utf8'));DATA.older.translations={...JSON.parse(fs.readFileSync(__dirname+'/start-nb.json','utf8')),...JSON.parse(fs.readFileSync(__dirname+'/stopp-nb.json','utf8'))};DATA.older.parameters=JSON.parse(fs.readFileSync(__dirname+'/criteria-parameters.json','utf8'));
const context={IMMCalc:c,DATA,URLSearchParams,URL,console,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},location:{href:'http://localhost/index.html',search:''},localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:{dataset:{}}},window:{addEventListener(){}}};vm.createContext(context);
const files=JSON.parse(fs.readFileSync(__dirname+'/app-files.json','utf8'));
let app=files.map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');app=app.slice(0,app.lastIndexOf("if(resourceOnly){page='library'"));vm.runInContext(app,context);context.IMMDose=context.window.IMMDose;
const check=(name,script)=>{assert.equal(vm.runInContext(script,context),true,name);count++;};
vm.runInContext('state.profile={...profileBlank(),...'+JSON.stringify(p)+'};',context);
check('lab transfer persists and is indexed',`state.profile.egfrMode='lab';syncRenal();state.profile.egfr==='20'&&state.profile.egfrMethod.includes('EKFC')`);
check('creatinine recalculation cannot overwrite lab mode',`state.profile.creatinine='125';syncRenal();state.profile.egfr==='20'`);
check('auto CKD-EPI transfer still works',`state.profile.egfrMode='auto';syncRenal();Number(state.profile.egfr)>20&&state.profile.egfrMethod.includes('CKD-EPI')`);
check('reload retains laboratory mode and source context',`state.profile.egfrMode='lab';const restored=cleanImported({format:'IMM-Kompass',version:3,state},true);restored.profile.labEgfr==='20'&&restored.profile.labMethod==='EKFC 2021'&&restored.profile.egfrMode==='lab'&&restored.profile.doseDrug==='Fiktivt testpreparat'`);
check('import retains valid optional weight method',`state.profile.cgWeightType='ousAdjusted';cleanImported({format:'IMM-Kompass',version:3,state}).profile.cgWeightType==='ousAdjusted'`);
check('dose worksheet and sample date are absent in rendered calculator',`const html=renderRenal();!html.includes('Regn ut dose fra kilden')&&!html.includes('profile.labDate')&&html.includes('Legemiddel og dosekilder')`);
check('sample date absent in reconciliation',`!renderLms().includes('profile.labDate')`);
// Fictional round-number cases: CrCl needs neither height nor cystatin C.
check('four-input CrCl uses actual weight without height or cystatin',`state.profile={...profileBlank(),age:'50',sex:'male',weight:'80',creatinine:'88.4',stability:'stable',cgWeightType:'actual'};IMMCalc.evaluate(state.profile).values.cg===100&&renalResults().includes('100,0')`);
check('CrCl result is distinct from optional eGFR results',`!renalResults().includes('data-result="cr"')&&!renalOtherResults().includes('data-result="cg"')&&renalOtherResults().includes('data-result="cr"')`);
check('four-input female coefficient and comma decimal',`state.profile.sex='female';state.profile.creatinine='88,4';IMMCalc.evaluate(state.profile).values.cg===85`);
check('simple view preserves unknown stability',`state.profile.stability='';IMMCalc.evaluate(state.profile).values.cg===null&&renalResults().includes('Avklar om nyrefunksjonen er stabil')`);
check('weight is still an explicit choice',`state.profile.stability='stable';state.profile.cgWeightType='';IMMCalc.evaluate(state.profile).values.cg===null&&renalResults().includes('Beregn CrCl med faktisk vekt')`);
check('metric inputs retained without lb and inch converter',`(()=>{const html=renderRenal();return html.includes('renal.weight')&&html.includes('renal.height')&&html.includes('renal.cgWeightType')&&!html.includes('convert-body')})()`);
check('weight help shows the three weights with the OUS formula and sources',`(()=>{const h=renalWeightHelp();return ['TBW','IBW','AdjBW','0,4 ×','Metodebok','OUS – vektformler','Winter mfl.','Normalisert eGFR beregnes uten vekt'].every(x=>h.includes(x))})()`);
check('weight precautions also appear before dose adjustment',`[renalDosePanel(),renalWeightHelp()].every(h=>h.includes('ødemer')&&h.includes('muskelmasse')&&h.includes('mg/kg'))&&renalDosePanel().includes('dosegrense')`);
check('live OUS weight estimates do not select a weight or change eGFR',`(()=>{const old=state.profile;try{state.profile={...old,age:'50',sex:'female',height:'170',weight:'90',cgWeightType:''};const h=renalBodyHelp();return h.includes('90,0 kg')&&h.includes('61,1 kg')&&h.includes('72,6 kg')&&!state.profile.cgWeightType&&IMMCalc.body({...state.profile,cgWeightType:'ousAdjusted'}).bsa===IMMCalc.body(state.profile).bsa}finally{state.profile=old}})()`);
check('no misleading adjusted weight below IBW or without height',`(()=>{const old=state.profile;try{state.profile={...old,age:'50',sex:'female',height:'170',weight:'45'};const low=renalBodyHelp();state.profile.height='';const missing=renalBodyHelp();return low.includes('61,1 kg')&&low.includes('AdjBW) · —')&&missing.includes('IBW) · —')&&missing.includes('AdjBW) · —')}finally{state.profile=old}})()`);
check('opening calculator never changes saved alternative weight',`state.profile.cgWeightType='ideal';state.profile.cgWeight='60';const before=JSON.stringify(state.profile);renderRenal();JSON.stringify(state.profile)===before&&IMMCalc.evaluate(state.profile).values.cg===63.75`);
check('missing creatinine explains missing CrCl',`state.profile.creatinine='';IMMCalc.evaluate(state.profile).values.cg===null&&renalResults().includes('Oppgi kreatinin')`);
check('invalid context retains source access but no numeric basis',`state.profile.dialysis=true;state.profile.doseMetric='cg';renalDoseBasis().includes('Verdien kan ikke beregnes')&&renalDrugLinks().includes('UpToDate')`);
check('no private sample data in source URL',`state.profile.doseDrug='Test';state.profile.doseAtc='J05AB01';!drugSourceUrl(renalDoseDrug(),'nyre').includes('50')`);
check('selected FEST medicine supplies its exact SPC link',`const med=DATA.catalog.meds.find(m=>m.spc&&m.atc==='J05AB01');state.profile.doseCatalogId=med.id;state.profile.doseAtc=med.atc;renalDrugLinks().includes(esc(med.spc))&&renalDrugLinks().includes(RENAL_GUIDES.ous)`);
check('non-antiinfective does not get an antibiotic-only source',`state.profile.doseCatalogId='';state.profile.doseAtc='C08CA01';!renalDrugLinks().includes(RENAL_GUIDES.ous)`);

check('CrCl help is neutral at any value, no universal 90 cutoff',`[20,89,90,120].every(v=>renalBadge(v,'cg').includes('renal-cg-info')&&!renalBadge(v,'cg').includes('renal-warning'))`);
check('renal help no generic CrCl range or MedlinePlus',`!renalReferenceContent().includes('MedlinePlus')&&!renalReferenceContent().includes('97–137')&&!crclReferenceHelp().includes('<table')&&renalReferenceContent().indexOf('GFR-kategorier')<renalReferenceContent().indexOf('CrCl og dosering')`);
check('absolute first, CrCl below, no embedded calibration or patient bindings',`(()=>{const h=renderRenal();return h.indexOf('id="renal-egfr-result"')>0&&h.indexOf('id="renal-egfr-result"')<h.indexOf('id="renal-results"')&&['renal-egfr','renal-weight-options','renal-preview','renal-display','renal-method','MDRD','renal.cystatin'].every(x=>h.includes(x))&&!/calibration|test-case|kontrolltilfeller|data-bind="profile\\./i.test(h)})()`);
check('absolute eGFR uses the original selected lab and actual weight only',`state.profile={...profileBlank(),age:'50',sex:'female',bsaMethod:'mosteller',stability:'stable',height:'170',weight:'90',cgWeight:'48',cgWeightType:'ideal',creatinine:'250',labEgfr:'20',labMethod:'EKFC 2021',egfrMode:'lab'};syncRenal();(()=>{const h=renalEgfrResult();return h.includes('170 cm × 90 kg')&&h.includes('20 × 2,062 ÷ 1,73')&&h.includes('23,8 ml/min')&&!h.includes('48 kg')})()`);
check('normalized display never uses BSA',`state.profile.height='';state.profile.weight='';!renalEgfrResult().includes('data-absolute-substitution')&&renalEgfrResult('review','indexed').includes('20,0 ml/min/1,73 m²')&&!/√|÷| × /.test(renalEgfrResult('review','indexed'))`);
check('direct manual indexed input supports conversion without lab substitution',`Object.assign(state.profile,{egfrMode:'manual',egfr:'50',weight:'80',height:'180'});renalEgfrResult().includes('57,8 ml/min')&&renalEgfrResult().includes('Manuelt registrert')`);
check('Du Bois and Mosteller affect absolute eGFR only',`state.profile.bsaMethod='dubois';renalEgfrResult().includes('57,7 ml/min')&&renalEgfrResult().includes('0,007184')&&renalEgfrResult('review','indexed').includes('50,0 ml/min/1,73 m²')`);
check('explicit Mosteller choice survives import',`state.profile.bsaMethod='mosteller';cleanImported({format:'IMM-Kompass',version:3,state},true).profile.bsaMethod==='mosteller'`);
check('bound edits and source navigation cannot mutate patient',`page='renal';startRenalDraft();globalThis.beforeRenal=JSON.stringify(state);updateBound({dataset:{bind:'renal.age'},type:'text',value:'67'});updateBound({dataset:{bind:'renal.sex'},type:'select-one',value:'male'});updateBound({dataset:{bind:'renal.doseIndication'},type:'text',value:'Fiktivt'});JSON.stringify(state)===beforeRenal&&renalProfile().age==='67'&&renalProfile().sex==='male'`);
check('preview is read-only, no absolute result or drug search is transferred',`renalDraft.method='mdrd';(()=>{const plan=renalCopyPlan();return plan.profile.egfrMode==='mdrd'&&Number(plan.profile.egfr)===Math.round(IMMCalc.renalBasis(renalProfile(),'mdrdIndexed')*10)/10&&!plan.changes.includes('doseIndication')&&JSON.stringify(state)===beforeRenal})()`);
check('empty calculator neither inherits nor clears a review',`startRenalDraft(true);!renalProfile().age&&!renalProfile().creatinine&&!renalProfile().egfr&&!renalCopyPlan()&&JSON.stringify(state)===beforeRenal`);
check('transfer is bound to the original review',`startRenalDraft();state=blank();!renalCopyPlan()`);
check('MDRD mode retained after import, changing creatinine recalculates',`renalDraft=null;page='workspace';Object.assign(state.profile,{age:'50',sex:'male',creatinine:'88.4',stability:'stable',egfrMode:'mdrd'});syncRenal();state=cleanImported({format:'IMM-Kompass',version:3,state},true);state.profile.egfrMode==='mdrd'&&state.profile.egfr==='79.1'&&(state.profile.creatinine='176.8',syncRenal(),Number(state.profile.egfr)<40)`);
check('formula uses current values, exact umol conversion and selected weight',`state.profile={...profileBlank(),age:'85',sex:'female',weight:'45',creatinine:'90',scrUnit:'umol',stability:'stable',cgWeightType:'actual'};const result=renalResults();result.includes('(140 − 85) × 45')&&result.includes('72 × (90 ÷ 88,4)')&&result.includes('× 0,85')&&result.includes('28,7 ml/min')`);
check('formula mgdl has no conversion',`state.profile.creatinine='1';state.profile.scrUnit='mgdl';renalResults().includes('72 × 1')&&!renalResults().includes('÷ 88,4')`);
check('male formula omits female multiplier in substitution',`state.profile.sex='male';!renalResults().includes('× 0,85')&&renalResults().includes('34,4 ml/min')`);
check('formula honors user-entered alternative weight',`state.profile.cgWeightType='ideal';state.profile.cgWeight='40';renalResults().includes('(140 − 85) × 40')&&!renalResults().includes('(140 − 85) × 45')`);
check('formula honors computed OUS adjusted weight',`state.profile.weight='100';state.profile.height='170';state.profile.cgWeightType='ousAdjusted';renalResults().includes(String(IMMCalc.body(state.profile).adjusted).replace('.',','))`);
for(const delta of [{stability:''},{stability:'unstable'},{pregnant:true},{dialysis:true},{creatinine:''},{sex:''},{age:'15'},{cgWeightType:''}])check('no substituted result with invalid clinical context '+JSON.stringify(delta),`state.profile={...profileBlank(),age:'50',sex:'male',weight:'80',creatinine:'88.4',stability:'stable',cgWeightType:'actual',...${JSON.stringify(delta)}};!renalResults().includes('data-cg-substitution')`);
check('optional cystatin cards appear only when entered',`state.profile={...profileBlank(),age:'50',sex:'male',weight:'80',creatinine:'88.4',stability:'stable',cgWeightType:'actual'};!renalOtherResults().includes('data-result="cys"')&&(state.profile.cystatin='1',renalOtherResults().includes('data-result="cys"'))`);
console.log('Renal estimates and dose sources: '+count+' checks passed');
