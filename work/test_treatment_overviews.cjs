const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const DATA=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8'));
for(const [k,f] of [['catalog','catalog/catalog.json'],['clinical','clinical-rules.json'],['natural','natural-products.json']])DATA[k]=JSON.parse(fs.readFileSync(__dirname+'/'+f,'utf8'));
DATA.older.translations={...JSON.parse(fs.readFileSync(__dirname+'/start-nb.json','utf8')),...JSON.parse(fs.readFileSync(__dirname+'/stopp-nb.json','utf8'))};DATA.older.parameters=JSON.parse(fs.readFileSync(__dirname+'/criteria-parameters.json','utf8'));
const context={DATA,URL,URLSearchParams,console,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},location:{href:'http://localhost/',search:''},localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:{dataset:{}}},window:{addEventListener(){}}};vm.createContext(context);
let app=JSON.parse(fs.readFileSync(__dirname+'/app-files.json','utf8')).map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');vm.runInContext(app.slice(0,app.lastIndexOf("if(resourceOnly){page='library'")),context);context.IMMCalc=context.window.IMMCalc;context.IMMDose=context.window.IMMDose;
const run=s=>vm.runInContext(s,context);let checks=0;
// Local reference audit only. Neither the catalog nor patient state is exported.
if(process.argv[2]==='--source-index'){
 const refs=run(`(()=>{
  const refs=Object.fromEntries(Object.entries(TREATMENT_OVERVIEW_SOURCES).map(([k,v])=>[k,[v.title,v.url]]));
  for(const [k,v] of Object.entries(MEDICINE_LAB_SOURCES))refs['lab.'+k]=v;
  for(const item of Object.values(MEDICINE_MEASUREMENTS)){
   for(const key of item.slice(4))refs['drug.'+key]=medicineLabSource(key);
  }
  refs['drug.mcLithiumNorway']=medicineLabSource('mcLithiumNorway');
  for(const [id,[url,title]] of Object.entries(PATH_REFERENCES))refs['path.'+id]=[title,url];
  refs['lab.htGlucose']=['ESC 2024, tabell 8','https://academic.oup.com/eurheartj/article/45/38/3912/7741010'];
  return refs;
 })()`);
 for(const [key,value] of Object.entries(refs))assert.ok(value?.[0]&&/^https:\/\//.test(value[1]),key);
 fs.writeFileSync(1,JSON.stringify(refs));
 process.exit(0);
}
function check(name,s){assert.equal(run(s),true,name);checks++;}
run(`state=blank();state.profile.age='78';state.diagnosisList=[{text:'Lokalisert ødem',system:'ICD-10',code:'R60.0'},{text:'Essensiell hypertensjon (HT)',system:'ICD-10',code:'I10'},{text:'Diaré',system:'ICD-10',code:'R19.7'},{text:'Tørrhoste',system:'',code:''},{text:'Urininkontinens',system:'ICD-10',code:'R32'}];var norvasc=DATA.catalog.meds.find(m=>m.atc==='C08CA01'&&m.uses.length);`);
check('amlodipine does not inherit edema from patient background',`indicationOptions(norvasc,'').every(x=>x.origin==='product'&&!/ødem/i.test(x.text))`);

check('scoped topics',"TREATMENT_OVERVIEWS.filter(o=>!o.area).map(o=>o.id).join(',')==='heart-failure,type-2-diabetes,hypertension,lipids,af,coronary,asthma,copd,depression,anxiety,arthrosis,pain,reflux,dyspepsia,ckd'");
check('stable unique topic and row IDs',"new Set(TREATMENT_OVERVIEWS.flatMap(o=>[o.id,...o.rows.map(r=>r.id)])).size===TREATMENT_OVERVIEWS.reduce((n,o)=>n+1+o.rows.length,0)");
check('each statement group has resolvable public references',"TREATMENT_OVERVIEWS.every(o=>o.rows.every(r=>r.sources.length&&r.sources.every(s=>TREATMENT_OVERVIEW_SOURCES[s])))&&Object.values(TREATMENT_OVERVIEW_SOURCES).every(s=>/^https:\\/\\//.test(s.url)&&s.version&&s.checkedAt)");
check('heart failure is explicitly limited',"treatmentOverview('heart-failure').scope.includes('EF ≤ 40 %')&&treatmentOverview('heart-failure').boundary.includes('Ukjent EF')");
check('diabetes is type 2 adults, not type 1 or pregnancy',"treatmentOverview('type-2-diabetes').scope.includes('Voksne')&&treatmentOverview('type-2-diabetes').boundary.includes('type 1-diabetes')");
check('codes open a reference, never infer phenotype',"treatmentOverviewForDiagnosis({system:'ICD-10',code:'I50.9'})==='heart-failure'&&treatmentOverviewForDiagnosis({system:'ICPC-2',code:'K77'})==='heart-failure'");
check('diabetes code routing retains type distinction',"treatmentOverviewForDiagnosis({system:'ICD-10',code:'E11.9'})==='type-2-diabetes'&&treatmentOverviewForDiagnosis({system:'ICPC-2',code:'T90'})==='type-2-diabetes'&&treatmentOverviewForDiagnosis({system:'ICD-10',code:'E10.9'})==='type1'");
check('no fuzzy code or free text routing',"!treatmentOverviewForDiagnosis({system:'ICD-10',code:'I50evil'})&&!treatmentOverviewForDiagnosis({system:'',text:'Hjertesvikt'})&&treatmentOverviewForDiagnosis({system:'ICD-10',code:'R60.9'})==='edema'");
check('unknown topics fail closed',"treatmentOverviewHtml('unknown')===''&&treatmentOverviewButton('unknown')===''");
check('scope and limits visible without expanding details',"treatmentOverviewHtml('heart-failure').indexOf('EF ≤ 40 %')<treatmentOverviewHtml('heart-failure').indexOf('<details')");
check('HF and diabetes explain comorbidity and source it',"TREATMENT_OVERVIEWS.filter(o=>!o.combined).every(o=>treatmentOverviewHtml(o.id).includes(TREATMENT_SHARED_HF_DIABETES.title)&&treatmentOverviewHtml(o.id).includes(TREATMENT_OVERVIEW_SOURCES.dapagliflozin.url))");
check('coded hypertension only',"['I10','I11.9','I12.0','I13.2'].every(code=>treatmentOverviewForDiagnosis({system:'ICD-10',code})==='hypertension')&&['K86','K87'].every(code=>treatmentOverviewForDiagnosis({system:'ICPC-2',code})==='hypertension')");
check('no automatic primary hypertension route',"['I15.0','I10.9','O10.0','I27.0','R03.0','K86'].every(code=>!treatmentOverviewForDiagnosis({system:'ICD-10',code}))&&!treatmentOverviewForDiagnosis({system:'ICPC-2',code:'K85'})&&!treatmentOverviewForDiagnosis({text:'Hypertensjon'})");
check('combined ICD offers both topics',"['I11.0','I13.0','I13.2'].every(code=>diagnosisOverviewButtons({system:'ICD-10',code}).includes('heart-failure')&&diagnosisOverviewButtons({system:'ICD-10',code}).includes('hypertension'))&&!diagnosisOverviewButtons({system:'ICD-10',code:'I13.1'}).includes('heart-failure')");
check('hypertension comorbidity, sources and limits',"(()=>{const html=treatmentOverviewHtml('hypertension');return ['htTherapy','htTargets','htDiabetes','htAlbumin','htEsc','htArni','hf'].every(k=>html.includes(TREATMENT_OVERVIEW_SOURCES[k].url))&&['graviditet','sekundær hypertensjon','albuminuri','Sakubitril/valsartan','120–129','135/85','140/90','heart-failure','type-2-diabetes'].every(t=>html.includes(t))&&!html.includes('<input')})()");
check('hypertension lookup is independent of review',"(()=>{const before=JSON.stringify(state),h=treatmentOverviewHtml('hypertension');return before===JSON.stringify(state)&&!h.includes('Dapagliflozin')})()");
check('sources have real external links',"treatmentOverviewHtml('heart-failure').includes('target=\"_blank\"')&&treatmentOverviewHtml('heart-failure').includes('noopener')");
check('review date does not masquerade as guideline date',"treatmentOverviewHtml('heart-failure').includes('August 2024')&&treatmentOverviewHtml('heart-failure').includes('ikke kildens faglige revisjonsdato')");
check('no claim of independent clinical validation',"TREATMENT_OVERVIEWS.every(o=>treatmentOverviewHtml(o.id).includes('ikke en uavhengig klinisk validering'))");
run("var savedReview=JSON.stringify(state),hfHtml=treatmentOverviewHtml('heart-failure'),dmHtml=treatmentOverviewHtml('type-2-diabetes');treatmentOverviewLauncher();diagnosisListHtml();");
check('rendering never changes the review',"JSON.stringify(state)===savedReview");
run("state.meds.push({id:'fiction-new',name:'Dapagliflozin',atc:'A10BK01'});state.profile.hba1c='52';");
check('no hidden patient matching or goal assignment',"treatmentOverviewHtml('heart-failure')===hfHtml&&treatmentOverviewHtml('type-2-diabetes')===dmHtml&&!/Registrert i listen|Ikke funnet i listen/.test(hfHtml+dmHtml)");
check('launcher does not mutate filters or context',"(()=>{const before=JSON.stringify([filters,sourceContext]);treatmentOverviewLauncher();return JSON.stringify([filters,sourceContext])===before;})()");
check('no form inputs or treatment actions in overview',"!/<input|<textarea|<select|data-action=\"(?:save|add|control|lrp)/.test(hfHtml+dmHtml)");
check('content escaped',"(()=>{const o=treatmentOverview('heart-failure'),old=o.scope;try{o.scope='<img src=x onerror=alert(1)>';return !treatmentOverviewHtml(o.id).includes('<img src=x')&&treatmentOverviewHtml(o.id).includes('&lt;img');}finally{o.scope=old;}})()");
run(`function caseFixture(codes,p={}){
 state=blank();Object.assign(state.profile,{age:'66'},p);
 state.diagnosisList=codes.map((code,i)=>({id:'f'+i,system:/^(?:K(?:74|75|76|77|78|85|86|87|89|90)|T[0-9]+|R9[56]|P[0-9]+|D07|D84|U891|L(?:18|89|90|91))$/.test(code)?'ICPC-2':'ICD-10',code,text:'Fiktiv'}));
}
function caseText(id){const rows=treatmentCaseRows(id);if(rows.some(r=>r.sources.some(k=>!TREATMENT_OVERVIEW_SOURCES[k])))throw Error('missing reference');return rows.map(r=>r.title+' '+r.text).join(' ');}`);
const testCase=(name,id,codes,p,yes,no='NEVER')=>check(name,`(()=>{caseFixture(${JSON.stringify(codes)},${JSON.stringify(p)});const before=JSON.stringify(state),txt=caseText('${id}');return txt.includes('${yes}')&&!txt.includes('${no}')&&before===JSON.stringify(state);})()`);
const hf='heart-failure',dm='type-2-diabetes',ht='hypertension',stable={hfCourse:'stable',dmCourse:'stable'};
testCase('unknown clinical status',hf,['I50.9'],{lvef:'35'},'Avklar hjertesviktforløpet','betablokker');
for(const lvef of ['','0','-2','104','x'])testCase('unknown EF '+lvef,hf,['I50'],{...stable,lvef},'EF må avklares','betablokker');
for(const lvef of ['32','40'])testCase('low EF '+lvef,hf,['K77'],{...stable,lvef},'EF ≤ 40 %','HFpEF');
for(const lvef of ['40,5','41','49'])testCase('intermediate EF '+lvef,hf,['I50'],{...stable,lvef},'ESC 2026','HFpEF');
testCase('no automatic HFpEF',hf,['I50'],{...stable,lvef:'50'},'avklar tidligere','MRA');
testCase('confirmed HFpEF',hf,['I50'],{...stable,lvef:'55',hfHistory:'preserved'},'Dokumentert HFpEF','betablokker');
testCase('contradictory EF',hf,['I50'],{...stable,lvef:'38',hfHistory:'preserved'},'Motstridende','betablokker');
testCase('improved EF',hf,['I50'],{...stable,lvef:'55',hfHistory:'improved'},'bedring','Dokumentert HFpEF');
testCase('congestion',hf,['I50'],{...stable,lvef:'35',hfFluid:'congested'},'Slyngediuretikum');
testCase('possible dehydration',hf,['I50'],{...stable,lvef:'35',hfFluid:'dry'},'væskemangel','Slyngediuretikum');
testCase('acute dominates all',dm,['E11','I50'],{...stable,hfCourse:'acute'},'Akutt eller forverret','Metformin');
testCase('DM1', 'diabetes',['E10'],stable,'Insulin','Metformin');
testCase('DM1 with HF',hf,['K77','T89'],{...stable,lvef:'33'},'skal ikke brukes','er vurdert.');
testCase('conflicting DM',dm,['E10','E11'],stable,'Avklar diabetestype','Metformin');
testCase('DM acute code',dm,['E11.1'],stable,'ketoacidose','Metformin');
testCase('DM renal complication',dm,['E11.2'],stable,'Nyreaffeksjon');
testCase('no CKD from a single measurement',dm,['E11'],{...stable,uAkr:'4',egfr:'42'},'Metformin','Nyreaffeksjon');
testCase('DM and prior infarction',dm,['E11','I25.2'],stable,'aterosklerotisk');
testCase('hypoglycaemia risk',dm,['E11'],{...stable,dmHypo:'high'},'sulfonylurea');
testCase('weight loss goal',dm,['E11'],{...stable,dmWeight:'loss'},'Avtalt vektreduksjon');
testCase('avoid weight loss',dm,['E11'],{...stable,dmWeight:'avoid'},'Unngå ytterligere vekttap','Avtalt vektreduksjon');
testCase('secondary HT',ht,['I15.2'],{},'endokrin','amlodipin');
testCase('resistant HT',ht,['I10'],{htCourse:'resistant'},'behandlingsresistens','amlodipin');
testCase('acute HT',ht,['I10'],{bpSystolic:'180',bpDiastolic:'110'},'rask vurdering','amlodipin');
testCase('elderly',ht,['I10'],{age:'84'},'Individuelt blodtrykksmål','140/90');
testCase('combined conditions',ht,['I13.2','E11'],stable,'Sakubitril','amlodipin');
testCase('no false HT from symptoms',ht,['R60.0','R03.0'],{},'','hypertensjon');
for(const [p,yes] of [[{age:''},'Avklar alder'],[{age:'16'},'Barn'],[{pregnant:true},'Svangerskap'],[{dialysis:true},'Dialyse']])testCase('scope '+yes,dm,['E11'],{...stable,...p},yes,'Metformin');
check('context import retains only valid choices',`caseFixture(['E11','I50'],{dmHypo:'invalid',hfCourse:'stable'});const b=cleanImported({format:'IMM-Kompass',version:3,state},true);b.profile.hfCourse==='stable'&&b.profile.dmHypo===''`);
const lip='lipids',primary={lipidPrevention:'primary'};
testCase('unconfirmed purpose',lip,['E78.5'],{},'Avklar forebyggingsformål','tiltaksgrensen');
testCase('secondary after infarction',lip,['I25.2'],{},'Sekundærforebygging','NORRISK');
testCase('secondary over diabetes',lip,['I25.1','E11.9'],{},'1,8 mmol/L','2,5 mmol/L');
testCase('prevention contradiction',lip,['I70.2'],primary,'motstridende','tiltaksgrensen');
testCase('no secondary from AF',lip,['I48.9','E78.5'],primary,'tiltaksgrensen','Sekundærforebygging');
testCase('no secondary from heart failure',lip,['K77','T93'],primary,'organskade','Sekundærforebygging');
testCase('ambiguous stroke',lip,['K90','T93'],primary,'organskade','tiltaksgrensen');
testCase('diabetic prevention',lip,['E11','E78.2'],primary,'Primærforebygging ved diabetes','tiltaksgrensen');
testCase('renal risk',lip,['N18.3','E78'],primary,'Kronisk nyresykdom','tiltaksgrensen');
testCase('renal support',lip,['T93'],{...primary,dialysis:true},'Dialyse','tiltaksgrensen');
testCase('familial hypercholesterolaemia',lip,['E78.01'],primary,'Heterozygot','tiltaksgrensen');
testCase('homozygous FH',lip,['E78.02'],primary,'Homozygot','tiltaksgrensen');
testCase('familial combined',lip,['E78.40'],primary,'Familiær kombinert','tiltaksgrensen');
testCase('Lp(a)',lip,['E78.41'],primary,'lipoprotein(a)','tiltaksgrensen');
testCase('no implied FH',lip,['E78.0'],primary,'tiltaksgrensen','Heterozygot');
testCase('TG borderline',lip,['E78.1'],{triglycerides:'9,99'},'Triglyserider','pankreatitt');
testCase('TG severe',lip,['E78.1'],{triglycerides:'10'},'pankreatitt');
testCase('statin intolerance',lip,['E78.5'],{statinTolerance:'limited'},'Mulig statinintoleranse');
testCase('acute context',lip,['I21.9','T93'],primary,'tidspunkt','tiltaksgrensen');
for(const [age,expected] of [[44,'Individuell'],[45,'≥ 5 %'],[54,'≥ 5 %'],[55,'≥ 10 %'],[64,'≥ 10 %'],[65,'≥ 15 %'],[74,'≥ 15 %'],[75,'Individuell']])testCase('risk age '+age,lip,['E78.5'],{...primary,age:String(age)},expected);
check('no drug rules or duplicated fields across four topics',`caseFixture(['I10','E11','I50','E78.2','T93'],{triglycerides:'2',hdl:'1',ldl:'2,7',totalCholesterol:'5',lipidFasting:'fasting'});(()=>{const html=patientBackground();return ['bpGoal','ldl','ldlGoal','totalCholesterol','hdl','triglycerides','lipidFasting','hba1c','glucose','uAkr'].every(k=>html.split('data-bind="profile.'+k+'"').length===2)&&!state.profile.ldlGoal&&diagnosisMeasurementNote().split('LDL (mmol/L)').length===2})()`);
check('lipids without diabetes keep HbA1c in findings',`caseFixture(['T93']);!diagnosisPanel().includes('profile.ldl')&&!diagnosisPanel().includes('profile.hba1c')&&findingsMeasurements(measurementGroups()).includes('profile.ldl')&&patientBackground().includes('profile.hba1c')`);
check('lipids from matching diagnoses only',`caseFixture(['I48.9','K77','I10']);!patientBackground().includes('profile.hdl')&&!caseText('lipids')`);
check('general risk calculator link carries no data',`treatmentOverviewHtml('lipids').includes('href="https://hjerterisiko.helsedirektoratet.no/"')`);
check('ICPC nonspecific diabetes is not type two',`caseFixture(['T90'],{dmCourse:'stable'});state.diagnosisList[0].text='Diabetes mellitus INA';caseText('type-2-diabetes').includes('Avklar diabetestype')`);
testCase('TG not fasting',lip,['E78.5'],{triglycerides:'4,1',lipidFasting:'nonfasting'},'fastende kontroll');
testCase('TG equal',lip,['E78.1'],{triglycerides:'4',lipidFasting:'nonfasting'},'prøvetaking','fastende kontroll');
testCase('TG fasting',lip,['E78.1'],{triglycerides:'5',lipidFasting:'fasting'},'prøvetaking','fastende kontroll');
testCase('TG unknown',lip,['E78.1'],{triglycerides:'5'},'Avklar om prøven var fastende');
testCase('unusual subtype',lip,['E78.6'],primary,'lipidforstyrrelse nærmere','tiltaksgrensen');
testCase('marked LDL',lip,['E78.5'],{...primary,ldl:'5,0'},'høye enkeltverdier','tiltaksgrensen');
testCase('marked total',lip,['E78.5'],{...primary,totalCholesterol:'7'},'høye enkeltverdier','tiltaksgrensen');
testCase('marked BP',lip,['E78.5'],{...primary,bpSystolic:'160'},'høye enkeltverdier','tiltaksgrensen');
testCase('below all limits',lip,['E78.5'],{...primary,bpSystolic:'159',bpDiastolic:'99',totalCholesterol:'6,9',ldl:'4.99'},'tiltaksgrensen');
check('changing purpose invalidates previous LDL confirmation only',`caseFixture(['E11','T93'],{ldlGoal:'diabetes-hd',ldl:'3'});(()=>{
 const prior=targetFingerprint('ldl'),hba=targetFingerprint('hba1c');
 if(!targetDefinition('ldl'))return false;
 state.profile.lipidPrevention='secondary';
 return !targetDefinition('ldl')&&prior!==targetFingerprint('ldl')&&hba===targetFingerprint('hba1c')&&state.profile.ldlGoal==='diabetes-hd'
})()`);
check('conflicting prevention cannot use standard secondary target',`caseFixture(['I25.2'],{ldlGoal:'secondary-hd',lipidPrevention:'primary'});!targetDefinition('ldl')&&targetContextText('ldl').includes('Avklar')`);
check('hidden context never changes an unrelated goal',`caseFixture(['E11'],{ldlGoal:'diabetes-hd',lipidPrevention:'secondary'});targetDefinition('ldl').limit===2.5`);
check('invalid sample choices are unknown after import',`caseFixture(['E78.5','E11'],{glucoseTiming:'unverified',lipidFasting:'1',lipidPrevention:'wrong',hdl:'1,2'});(()=>{const p=cleanImported({format:'IMM-Kompass',version:3,state},true).profile;return !p.glucoseTiming&&!p.lipidFasting&&!p.lipidPrevention&&p.hdl==='1,2'})()`);
check('total cholesterol appears once in the note',`caseFixture(['E78.5','E11'],{totalCholesterol:'5,8'});diagnosisMeasurementNote().split('Totalkolesterol (mmol/L) – 5,8').length===2`);
testCase('diabetes stability unknown',dm,['E11','I50'],{hfCourse:'stable'},'diabetessituasjonen','SGLT2-hemmer med egen');
testCase('flutter typical','af',['I48.3'],{},'Typisk atrieflutter','DOAK');
testCase('flutter atypical','af',['I48.4'],{},'Atypisk atrieflutter','CHA₂DS₂-VA ·');
testCase('ambiguous rhythm','af',['K78'],{},'Avklar rytmen','DOAK');
testCase('paroxysmal not confirmed','af',['I48.0'],{},'Paroksysmal','DOAK');
testCase('device','af',['I48'],{afCourse:'device'},'Apparatregistrerte','DOAK');
testCase('not a symptom','af',['R00.2'],{},'','DOAK');
testCase('serious bleeding affects comorbidity',ht,['I48','I10'],{afBleed:'active'},'øyeblikkelig','amlodipin');
run(`function afFixture(p={},f={}){
 caseFixture(['I48.1','I50','E11','I10'],{afState:'stable',...p});
 Object.assign(state.chaReview,{clinicalAF:'yes',...f});
 return caseText('af');
}`);
check('unknown is not negative',`afFixture().includes('ufullstendig')&&!afFixture().includes('foretrekkes vanligvis')`);
check('mechanical valve',`afFixture({afValve:'mechanical'}).includes('vitamin K-antagonist')&&!afFixture({afValve:'stenosis'}).includes('foretrekkes vanligvis')`);
check('EF cutoff and permanent',`afFixture({lvef:'40',afCourse:'permanent'}).includes('skal verapamil og diltiazem unngås')&&caseText('af').includes('fravalgt')&&afFixture({lvef:'41'}).includes('over 40 %')`);
check('CHA shared completed',`afFixture({afValve:'neither'},{heartFailure:'yes',hypertension:'yes',diabetes:'yes',stroke:'no',vascular:'no'}).includes('4 poeng')&&caseText('af').includes('hjertesvikt, hypertensjon, diabetes')`);
check('one set of shared readings for AF and HF',`['clinicalFacts.pulse','profile.hba1c','profile.lvef','profile.potassium','profile.ecgStatus'].every(k=>renderLms().split('data-bind="'+k+'"').length===2)`);
const cad='coronary',stableCad={corCourse:'stable',corOac:'no',corProcedure:'none'};
testCase('angina unknown',cad,['K74'],{},'Avklar forløpet','betablokker');
testCase('stable angina',cad,['I20.9'],stableCad,'nitroglyserin');
testCase('unstable angina',cad,['I20.0'],stableCad,'113','nitroglyserin');
testCase('acute MI',cad,['I21.41'],{},'113','12 måneder');
testCase('MI type 2',cad,['I21.42'],{...stableCad,corCourse:'post'},'Hjerteinfarkt type 2','12 måneder');
testCase('elective PCI',cad,['I25.1'],{...stableCad,corProcedure:'pci'},'6 måneder');
testCase('ACS',cad,['I21.41'],{...stableCad,corProcedure:'acs',corCourse:'post'},'12 måneder');
testCase('MI plus AF',cad,['I25.2','K78'],{...stableCad,corProcedure:'acs'},'ASA erstatter ikke','12 måneder');
testCase('prior MI',cad,['I25.2'],stableCad,'Tidligere hjerteinfarkt');
testCase('CABG',cad,['K76'],{...stableCad,corProcedure:'cabg'},'Etter bypass');
testCase('spasm',cad,['I20.1'],stableCad,'Vasospastisk','Stabil angina');
testCase('microvascular',cad,['I20.8'],{...stableCad,corMechanism:'micro'},'Mikrovaskulær');
testCase('HF and DM',cad,['I25.1','E11','I50'],stableCad,'Ventrikkelfunksjon');
testCase('acute blocks DM advice',dm,['I21.0','E11'],stable,'113','Metformin');
testCase('acute code blocks primary',lip,['E78.5','I20.0'],primary,'113','tiltaksgrensen');
testCase('symptoms alone',cad,['R07.4'],stableCad,'','angina');
check('separate links for MI and lipid prevention',`caseFixture(['I25.2']);['coronary','lipids'].every(id=>diagnosisListHtml().includes('data-overview="'+id+'"'))`);
check('all cardiac topics share measurements and note',`caseFixture(['I25.2','I48','I10','E11','I50'],{hemoglobin:'13',lvef:'34',hba1c:'48'});['hemoglobin','lvef','tsh','ecgStatus','hba1c','ldl','glucose'].every(k=>patientBackground().split('data-bind="profile.'+k+'"').length===2)&&diagnosisMeasurementNote().split('Hemoglobin (g/dL)').length===2`);
const ast='asthma',asStable={asPhase:'stable'};
testCase('asthma allergy',ast,['J45.0'],asStable,'Allergisk astma');
testCase('asthma non-allergic',ast,['J45.1'],asStable,'Ikke-allergisk');
testCase('asthma mixed',ast,['J45.8'],asStable,'Blandet');
testCase('asthma possible',ast,['R96'],{},'Bekreft varierende','MART');
testCase('status asthmaticus',ast,['J46'],asStable,'113','MART');
testCase('asthma attack past',ast,['J46'],{asPhase:'post'},'Etter anfall','113');
testCase('SABA reported',ast,['R96'],{...asStable,asRegimen:'saba'},'Avklar manglende steroiddekning');
testCase('MART',ast,['J45'],{...asStable,asRegimen:'mart',asControl:'good'},'MART','Avklar manglende');
testCase('asthma uncontrolled',ast,['J45'],{...asStable,asControl:'poor',asRegimen:'high'},'Vanskelig behandlbar');
testCase('cardiac asthma link',ast,['J45','I50','I48','I25.2'],asStable,'koronar iskemi');
testCase('medication choice in asthma',ht,['I10','J45'],{},'Betablokkere ved astma');
testCase('diabetes steroid',ast,['R96','E11'],asStable,'glukosemåling');
testCase('child',ast,['J45'],{...asStable,age:'15'},'Barn','MART');
testCase('wheeze only',ast,['R06.2'],{},'','Astma');
check('outside range',`caseFixture(['R96'],{fevRatio:'67',saturation:'105',fevPercent:'112',eosinophils:'0'});!!measurementError('fevRatio')&&!!measurementError('saturation')&&!measurementError('fevPercent')&&!measurementError('eosinophils')`);
const cp='copd',init={copdPhase:'stable',copdTherapy:'initial',copdHospital:'0',copdModerate:'0',mmrc:'1',caat:'9',fevRatio:'0,51',fevPercent:'49'};
testCase('spirometry uncertain',cp,['J44.9'],{},'Avklar KOLS','gruppe A');
testCase('emphysema not confirmed COPD',cp,['J43.9'],{},'Emfysem','gruppe E');
testCase('asthma alone',cp,['J45'],init,'','KOLS');
testCase('infection active',cp,['J44.0'],init,'infeksjon','gruppe A');
testCase('exacerbation current',cp,['J44.1'],init,'forverring','gruppe A');
testCase('exacerbation historical',cp,['J44.1'],{...init,copdPhase:'post',copdHospital:'1'},'Oppfølging etter','gruppe A');
testCase('COPD acute blocks stable HF',hf,['I50','J44.1'],stable,'forverring','betablokker');
testCase('low sat',cp,['J44'],{...init,saturation:'91'},'Lav oksygenmetning');
testCase('sat cutoff',cp,['J44'],{...init,saturation:'92'},'gruppe A','Lav oksygenmetning');
testCase('GOLD A',cp,['R95'],init,'gruppe A','gruppe B');
testCase('GOLD B',cp,['J44'],{...init,mmrc:'2',caat:'10'},'gruppe B','gruppe A');
testCase('GOLD E',cp,['J44'],{...init,copdModerate:'1',copdSymptoms:'occasional'},'gruppe E','gruppe A');
testCase('GOLD risk sufficient',cp,['R95'],{...init,copdModerate:'',copdHospital:'1'},'gruppe E');
testCase('GOLD E relative to national',cp,['J44'],{...init,copdHospital:'1',eosinophils:'0,30',eosPhase:'yes'},'etter GOLD','Tre norske');
testCase('NO exact cut-off',cp,['J44'],{...init,copdTherapy:'dual',copdHospital:'1',eosinophils:'0,30',eosPhase:'yes'},'grunnlaget for ICS','Tre norske');
testCase('NO conditions',cp,['J44'],{...init,copdTherapy:'dual',copdModerate:'2',eosinophils:'0,31',eosPhase:'yes'},'Tre norske','gruppe E');
testCase('NO FEV boundary',cp,['J44'],{...init,copdTherapy:'dual',copdModerate:'2',eosinophils:'0,31',eosPhase:'yes',fevPercent:'50'},'moderat obstruksjon','Tre norske');
testCase('NO unknown sample phase',cp,['J44'],{...init,copdTherapy:'dual',copdModerate:'2',eosinophils:'0,31'},'grunnlaget for ICS','Tre norske');
testCase('unconfirmed zero',cp,['R95'],{...init,copdHospital:''},'uavklart oppstartsgruppe','gruppe A');
testCase('conflicting scores',cp,['R95'],{...init,mmrc:'4'},'uavklart oppstartsgruppe','gruppe B');
testCase('mixed',cp,['J44','R96'],init,'Samtidig astma','gruppe A');
testCase('mixed asthma',ast,['J45','J44'],asStable,'Samtidig astma','gruppe E');
testCase('no COPD from smoking',cp,['Z72.0'],{smoking:'current'},'','KOLS');
for(const [fev,grade] of [[29,'svært alvorlig'],[30,'alvorlig'],[50,'moderat'],[80,'mild']])testCase('obstruction '+fev,cp,['J44'],{...init,fevPercent:String(fev)},grade+' obstruksjon');
check('ICPC mixed term',`caseFixture(['R95'],{copdPhase:'stable',copdTherapy:'initial'});state.diagnosisList[0].text='Astma kronisk obstruktiv';caseText('copd').includes('Avklar astma')&&!caseText('copd').includes('gruppe A')`);
check('zero values and shared airway fields survive import',`caseFixture(['J44.9','R96','E11.9','I50','I10','I48','I25.2','E78.5'],{caat:'0',mmrc:'0',copdHospital:'0',copdModerate:'0',eosinophils:'0',copdPhase:'stable'});state=cleanImported({format:'IMM-Kompass',version:3,state},true);state.profile.mmrc==='0'&&state.profile.copdHospital==='0'&&['lvef','ldl','hemoglobin','glucose','fevPercent','saturation','smoking','pef','eosinophils','ecgStatus'].every(k=>patientBackground().split('data-bind="profile.'+k+'"').length===2)&&diagnosisMeasurementNote().split('Eosinofile i blod').length===2`);
check('AF explicitly permanent, not inferred from chronic',`afFixture({afCourse:'permanent'}).includes('fravalgt')&&afFixture({afCourse:'long'}).includes('12 måneder')&&afFixture({afCourse:'first'}).includes('nyoppdaget')`);
testCase('old type 2 MI lipid caution',lip,['I25.2'],{corCourse:'post',corMechanism:'type2'},'Avklar aterosklerose','1,8 mmol');
testCase('contradictory ACS plan',cad,['I21.42'],{...stableCad,corCourse:'post',corProcedure:'acs'},'motstrid','12 måneder');
testCase('new coronary symptom dominates inhaler advice',ast,['I20.9','J45.0'],{...asStable,corSymptoms:'new'},'113','MART');
testCase('no GOLD for low saturation',cp,['J44'],{...init,saturation:'91'},'Lav oksygenmetning','gruppe A');
testCase('R95 and inhaled steroids',cp,['R95','J45'],{...init,copdTherapy:'one'},'Samtidig astma','gruppe A');
check('ICPC status asthmaticus is not routine asthma',`caseFixture(['R96'],{asPhase:'stable'});state.diagnosisList[0].text='Status asthmaticus';caseText('asthma').includes('113')`);
check('ICPC exercise-induced asthma and symptom considerations',`caseFixture(['R96'],{asPhase:'stable'});state.diagnosisList[0].text='Astma aktivitetsutløst';caseText('asthma').includes('Aktivitetsutløste')`);
check('K74 with unstable descriptor stops stable advice',`caseFixture(['K74'],{corCourse:'stable'});state.diagnosisList[0].text='Ustabil angina';caseText('coronary').includes('113')&&!caseText('coronary').includes('nitroglyserin')`);
check('bad score and unknown import options',`caseFixture(['R95'],{caat:'41',mmrc:'9',copdTherapy:'notChecked'});state=cleanImported({format:'IMM-Kompass',version:3,state},true);!!measurementError('caat')&&!state.profile.mmrc&&!state.profile.copdTherapy`);
check('shared readings persist after last cardiac diagnosis',`caseFixture(['I48.0','I25.2'],{hemoglobin:'14,1',tsh:'1,6'});state.diagnosisList=[];!caseText('af')&&!caseText('coronary')&&patientBackground().includes('14,1')&&!diagnosisMeasurementNote().includes('Hemoglobin')`);
testCase('mild episode','depression',['F32.0'],{moodPhase:'mild'},'selvhjelp','kombinasjon');
testCase('confirm current phase','depression',['F32.1'],{phq9:'27'},'moderat episode','psykoterapi');
testCase('remission','depression',['F33.4'],{moodPhase:'remission'},'Tilbakefall','psykoterapi');
testCase('young adults','depression',['F33.2'],{age:'25',moodPhase:'severe'},'én uke');
testCase('age limit','depression',['F33.2'],{age:'26',moodPhase:'severe'},'psykoterapi','én uke');
testCase('psychosis','depression',['F32.3'],{moodPhase:'severe'},'spesialist','psykoterapi');
testCase('different phase','depression',['F32.0'],{moodPhase:'severe'},'Ulike','psykoterapi');
testCase('bipolar exclusion','depression',['F31','F32'],{moodPhase:'moderate'},'bipolar','SSRI');
testCase('safety across topics','asthma',['F32','J45'],{moodRisk:'danger',asPhase:'stable'},'113','ICS');
testCase('removed risk','anxiety',['F41.1'],{moodRisk:'danger'},'Generalisert','113');
for(const [code,title] of [['F40.1','Sosial angst'],['F40.2','Spesifikk fobi'],['F40.00','Agorafobi'],['F41.0','Panikklidelse'],['F41.1','Generalisert'],['F41.2','Blandet'],['F40.01','Avklar angsttype']])testCase('anxiety '+code,'anxiety',[code],{},title);
testCase('anxiety with other diagnoses','anxiety',['F41.1','E11','I50','I48','I10','J45','F32'],{},'hypoglykemi');
testCase('no symptom routing','anxiety',['P01','P03'],{},'','GAD-7');
testCase('no OCD','anxiety',['P79'],{},'','GAD-7');
testCase('unknown ICPC','anxiety',['P74'],{},'Avklar angsttype','Panikklidelse');
testCase('ICPC depressive illness','depression',['P76'],{},'Bekreft aktuell fase');
for(const [k,max] of [['phq9',27],['gad7',21]])check(k+' range',`[0,${max},-1,2.5,${max+1}].every((v,i)=>{state.profile.${k}=String(v);return !!measurementError('${k}')===(i>1)})`);
check('shared ALAT and TSH',`caseFixture(['F32','F41','I48','E78']);['alat','tsh'].every(key=>measurementLayout(measurementGroups()).flatMap(g=>g.fields).filter(f=>f[0]===key).length===1)`);
check('ALAT on lipid profile',`caseFixture(['E78.0']);findingsMeasurements(measurementGroups()).includes('profile.alat')`);
testCase('knee','arthrosis',['M17'],{jointState:'stable'},'lokalt NSAID');
testCase('hip','arthrosis',['L89'],{jointState:'severe'},'henvisning','lokalt NSAID');
testCase('thumb','arthrosis',['M18'],{jointState:'stable'},'Tommelrot','Kneartrose');
testCase('acute swollen joint','arthrosis',['M17'],{jointState:'hot'},'leddinfeksjon','NSAID');
testCase('avoid indiscriminate oral advice','arthrosis',['M17','I50','I48','J45'],{jointState:'stable'},'luftveisreaksjon','peroralt NSAID');
testCase('polyneuropathy not necessarily painful','pain',['G63.2'],{},'smertefull','amitriptylin');
testCase('diabetic pain','pain',['G63.2','E11','J44'],{painType:'diabetic'},'respirasjonsdepresjon');
testCase('no general gabapentin with sciatica','pain',['M54.4'],{painType:'neuro'},'isjias','pregabalin');
testCase('chronic primary','pain',['M79.7'],{painType:'primary'},'gradvis','amitriptylin');
testCase('new pain','pain',['R52.0'],{painType:'primary'},'hastegrad','fibromyalgi');
testCase('other pain','pain',['R52.2','I50','F32','J44'],{painType:'neuro'},'Flere mulige indikasjoner');
testCase('unknown pain','pain',['R52.2'],{},'Avklar smertekilden','duloksetin');
testCase('nerve unrelated diabetes','pain',['M79.2'],{painType:'diabetic'},'Avklar smertekilden','duloksetin');
testCase('child','arthrosis',['M17'],{jointState:'stable',age:'16'},'Barn','NSAID');
for(const k of ['painNrs','jointNrs'])check(k+' bounds',`[0,10,11,4.5,-1].every((v,i)=>{state.profile[kPlaceholder]=String(v);return !!measurementError(kPlaceholder)===(i>1)})`.replaceAll('kPlaceholder',"'"+k+"'"));
const clearGi={giWarning:'clear'},dys={...clearGi,upperOnset:'other',upperType:'meal'};
testCase('confirm risk first','reflux',['K21.9'],{refluxCourse:'rare'},'alarmsymptomer','alginat');
testCase('occasional reflux','reflux',['K21.9'],{...clearGi,refluxCourse:'rare'},'alginat');
testCase('severe esophagitis','reflux',['K21.0'],{...clearGi,esophagitis:'severe'},'vedlikehold');
testCase('scope conflict','reflux',['K21.9'],{...clearGi,esophagitis:'severe'},'Sammenhold','tilheling');
testCase('bleeding overrides','arthrosis',['M17','K30'],{giWarning:'bleed',jointState:'stable'},'legevakt','lokalt NSAID');
testCase('MI first','dyspepsia',['K30'],{giWarning:'heart'},'113','syrehemmer');
testCase('functional','dyspepsia',['K30'],dys,'Måltidsrelaterte');
testCase('onset after 50','dyspepsia',['D07'],{...dys,upperOnset:'new'},'gastroskopi','syrehemmer');
testCase('NSAID','dyspepsia',['D07'],{...dys,upperType:'nsaid'},'henvisning','syrehemmer');
testCase('positive alone','dyspepsia',['K30'],{...dys,hpTest:'positive'},'positivt svar','eradikasjonskur');
testCase('ulcer','dyspepsia',['D07'],{...dys,hpTest:'positive',upperType:'ulcer'},'eradikasjonskur');
testCase('test uncertainty','dyspepsia',['D07'],{...dys,hpTest:'uncertain'},'falskt negativt','Funksjonell');
testCase('alarm','dyspepsia',['K30'],{...dys,giWarning:'alarm'},'Rask utredning','Funksjonell');
testCase('GI and AF','reflux',['K21','I48'],clearGi,'blødningsrisiko');
check('shared GI warning and Hb',`caseFixture(['K30','K21','I48']);['giWarning','hemoglobin'].every(k=>measurementLayout(measurementGroups()).flatMap(g=>g.fields).filter(f=>f[0]===k).length===1)`);
check('days in week',`[0,7,8,2.5].every((v,i)=>{state.profile.refluxDays=String(v);return !!measurementError('refluxDays')===(i>1)})`);
const kidney={ckdPhase:'stable',acrStatus:'verified',egfr:'46',uAkr:'4'};
for(const [egfr,level] of [['90','G1'],['89,9','G2'],['60','G2'],['59.9','G3a'],['45','G3a'],['44.9','G3b'],['30','G3b'],['29.9','G4'],['15','G4'],['14.9','G5']])testCase('KDIGO '+egfr,'ckd',['N18.9'],{...kidney,egfr},'tilsvarer '+level);
for(const [uAkr,level] of [['0','A1'],['2.9','A1'],['3','A2'],['30','A2'],['30,1','A3']])testCase('albumin '+uAkr,'ckd',['N18'],{...kidney,uAkr},'ligger i '+level);
testCase('no AKI route','ckd',['N17.9'],kidney,'','G3a');
testCase('no CKD from measurements','ckd',['E11','I10'],kidney,'','G3a');
testCase('current AKI','ckd',['N18','N17'],kidney,'akutt nyreskade','G3a');
testCase('do not stage with single eGFR','ckd',['N18'],{egfr:'33'},'varighet','G3b');
testCase('preserved filtration','ckd',['N18.1'],{...kidney,egfr:'91',uAkr:'1'},'krever tegn','ck-raas');
testCase('stage mismatch','ckd',['N18.2'],kidney,'Avklar stadium','ACE-hemmer');
testCase('different 3 substage','ckd',['N18.3'],{...kidney,egfr:'36'},'G3b','Avklar stadium');
testCase('unknown ACR','ckd',['N18'],{...kidney,uAkr:''},'mangler','ACE-hemmer');
testCase('one ACR','ckd',['N18'],{...kidney,acrStatus:'single'},'prøveverdi','ACE-hemmer');
testCase('type 1','ckd',['N18','E10'],{...kidney,uAkr:'22'},'Diabetestype','Vurdering etter');
testCase('type 2 and heart failure','ckd',['N18','E11','I50'],kidney,'Sakubitril','130/80');
testCase('eGFR 20, AKR 20','ckd',['N18'],{...kidney,egfr:'20',uAkr:'20'},'Vurdering etter KDIGO');
testCase('eGFR 19.9','ckd',['N18'],{...kidney,egfr:'19,9',uAkr:'20'},'Lav eGFR','Vurdering etter');
testCase('less albuminuria','ckd',['N18'],{...kidney,egfr:'45',uAkr:'19.9'},'svakere');
testCase('G5','ckd',['N18.5'],{...kidney,egfr:'14'},'G5','ACE-hemmer');
testCase('dialysis','ckd',['N18'],{...kidney,dialysis:true},'Dialyse','G3a');
testCase('transplant','ckd',['N18'],{...kidney,ckdPhase:'transplant'},'transplantasjonsteam','G3a');
testCase('frailty','ckd',['N18'],{...kidney,frail:true},'Individuelle','130/80');
testCase('AF and kidney','ckd',['I48','N18'],kidney,'CrCl');
testCase('removed CKD','asthma',['J45'],{ckdPhase:'acute',asPhase:'stable'},'Astma','nyreskade');
for(const [code,text,id,expected] of [['U891','Nyresvikt akutt','ckd',false],['U891','Nyresvikt','ckd',false],['U891','Nyresvikt kronisk','ckd',true],['U891','Kronisk nyresykdom, stadium 3','ckd',true],['D84','Akalasi','reflux',false],['D84','Refluksøsofagitt','reflux',true],['P79','Angst sosial fobi','anxiety',true],['P79','Tvangslidelse INA','anxiety',false],['L91','Artritt INA','arthrosis',false],['L91','Artrose håndledd','arthrosis',true],['L18','Fibromyalgi','pain',true],['L18','Myalgi','pain',false]]){
 check('ICPC qualified '+text,`(()=>{const d={system:'ICPC-2',code:'${code}',text:'${text}'};state=blank();state.diagnosisList=[d];return DATA.catalog.diagnoses.some(x=>x[0]===d.system&&x[1]===d.code&&x[2]===d.text)&&measurementGroups().some(g=>g.id==='${id}')===${expected}&&(treatmentOverviewForDiagnosis(d)==='${id}')===${expected}})()`);
}
check('all fifteen retain one field per measurement',`caseFixture(['I50','E11','I10','E78','I48','I25','J45','J44','F32','F41','M17','M79.7','K21','K30','N18']);(()=>{const groups=measurementGroups(),keys=measurementLayout(groups).flatMap(g=>g.fields.map(f=>f[0]));return groups.length===15&&new Set(keys).size===keys.length&&['uAkr','alat','giWarning','hemoglobin','tsh'].every(k=>keys.includes(k))})()`);
testCase('bipolar with anxiety','anxiety',['F31','F41.1'],{},'bipolar','SSRI');
testCase('depression with psychosis and anxiety','anxiety',['F32.3','F41'],{},'psykose','SSRI');
testCase('postpartum or bipolar concern','anxiety',['F41','F32'],{moodPhase:'bipolar'},'bipolar','SSRI');
testCase('conflicting anxiety type','anxiety',['F40.2'],{anxType:'general'},'Avklar angsttype','Generalisert angst');
testCase('no treatment from ICPC depression symptom','depression',['P03'],{},'','Depressiv lidelse');
testCase('CKD cause needs clarification','ckd',['N18.3'],{...kidney,ckdCause:'dm'},'Avklar diabetesdiagnose','SGLT2');
testCase('atypical CAD pain','pain',['M79.2','I25','E78'],{painType:'neuro'},'faktisk statinbruk');
testCase('unconfirmed anxiety adult exclusion','anxiety',['F41'],{age:'',anxType:'panic'},'Avklar alder','Panikklidelse');
testCase('pregnancy dyspepsia exclusion','dyspepsia',['K30'],{...dys,pregnant:true},'Svangerskap','syrehemmer');
check('CKD blood pressure notes without HT',`caseFixture(['N18'],{bpGoal:'Testmål',bpSystolic:'125',bpDiastolic:'78'});diagnosisMeasurementNote().includes('Testmål')&&diagnosisMeasurementNote().includes('125/78')`);
check('one blood pressure goal with CKD and HT',`caseFixture(['N18','I10'],{bpGoal:'Testmål'});diagnosisMeasurementNote().split('Testmål').length===2`);
check('hidden previous risk does not block remaining topics',`caseFixture(['F41.0'],{moodRisk:'danger',giWarning:'bleed',ckdPhase:'acute'});caseText('anxiety').includes('Panikklidelse')`);
check('invalid and unknown context values cleared',`caseFixture(['K21','F41','N18','M17'],{anxType:'test',giWarning:'test',ckdPhase:'test',jointGoal:'test'});state=cleanImported({format:'IMM-Kompass',version:3,state},true);['anxType','giWarning','ckdPhase','jointGoal'].every(k=>state.profile[k]==='')`);
check('all registered subgroups have measurements, cases and sources',`ADDITIONAL_TOPICS.every(g=>g.fields.length&&g.sources.length&&treatmentOverview(g.id)&&TREATMENT_CONTEXT_FIELDS[g.id]?.length&&typeof g.assess==='function')`);
check('ICPC specifically recorded panic',`caseFixture(['P74']);state.diagnosisList[0].text='Panikkangst';caseText('anxiety').includes('Panikklidelse')`);
check('ICPC explicitly social',`caseFixture(['P79']);state.diagnosisList[0].text='Angst sosial fobi';caseText('anxiety').includes('Sosial angst')`);
testCase('dialysis code without profile flag','ckd',['N18','Z99.2'],kidney,'Avklar dialysestatus','G3a');
testCase('transplant status code','ckd',['N18','Z94.0'],kidney,'Nyretransplantasjon','G3a');
check('other L18 terms do not become fibromyalgia with R52',`caseFixture(['R52.2','L18'],{painType:'secondary'});state.diagnosisList[1].text='Myalgi';caseText('pain').includes('Nociseptiv')&&!caseText('pain').includes('Fibromyalgi')`);
check('unspecific neuropathy is not diabetic with R52',`caseFixture(['R52.2'],{painType:'neuro'});state.diagnosisList.push({system:'ICPC-2',code:'N94',text:'Perifer nevropati'});caseText('pain').includes('Perifer nevropatisk')&&!caseText('pain').includes('Diabetisk polynevropati')`);
function reviewTest(id,code,choice,yes,no='NEVER',extra={},place=''){
 const p={[id+'Situation']:choice,...extra};
 if(place)Object.assign(p,{[id+'Place']:place,[id+'Safety']:'ordinary'});
 check([id,code,choice,yes].join(' '),`(()=>{state=blank();Object.assign(state.profile,{age:'55'},${JSON.stringify(p)});state.diagnosisList=${JSON.stringify([code].flat())}.map(code=>({system:'ICD-10',code,text:'Fiktivt'}));const before=JSON.stringify(state),s=caseText('${id}');return s.includes(${JSON.stringify(yes)})&&!s.includes(${JSON.stringify(no)})&&JSON.stringify(state)===before})()`);
}
reviewTest('pneumonia','J18.9','cap','Avklar behandlingssted','døgn');
reviewTest('pneumonia','J18.9','cap','benzylpenicillin','fenoksymetylpenicillin',{},'hospital');
reviewTest('pneumonia','J18.9','cap','fenoksymetylpenicillin','benzylpenicillin',{},'primary');
reviewTest('pneumonia',['J18.9','J44.9'],'cap','amoksicillin','fenoksymetylpenicillin',{},'primary');
reviewTest('pneumonia','J18.9','hap','48 timer','fenoksymetylpenicillin',{},'hospital');
reviewTest('pneumonia','J18.9','cap','113','penicillin',{pneumoniaSafety:'acute',pneumoniaPlace:'primary'});
reviewTest('pneumonia','J18.9','cap','særvilkår','5 døgn',{pneumoniaSafety:'special',pneumoniaPlace:'hospital'});
reviewTest('uti','N30.0','lower','3 døgn','ampicillin',{sex:'female',egfr:'90'},'primary');
for(const sex of ['male',''])reviewTest('uti','N30.0','lower','pasientgruppe','3 døgn',{sex,egfr:'90'},'primary');
reviewTest('uti','N10','upper','ampicillin','nitrofurantoin',{egfr:'90',stability:'stable'},'hospital');
reviewTest('uti','N10','upper','Avklar særskilt risiko','gentamicin',{egfr:'90'},'hospital');
reviewTest('uti','N10','upper','Kontroller nyrefunksjon','gentamicin',{egfr:'90',stability:'unstable'},'hospital');
reviewTest('uti',['N10','E11.9'],'upper','Avklar særskilt risiko','gentamicin',{egfr:'90',stability:'stable'},'hospital');
reviewTest('uti',['N30.0','E10.9'],'lower','pasientgruppe','3 døgn',{sex:'female',egfr:'90'},'primary');
reviewTest('pneumonia',['J18.9','J43.9'],'cap','Avklar samtidig KOLS','amoksicillin',{},'primary');
reviewTest('pneumonia',['J18.9','J43.9'],'cap','Avklar samtidig KOLS','KOLS-forverring',{},'primary');
reviewTest('pneumonia',['J18.9','J45.9'],'cap','astmaforverring','KOLS-forverring',{},'primary');
reviewTest('pneumonia',['J18.9','J44.9'],'cap','Avklar samtidig KOLS','penicillin',{copdPhase:'suspected'},'primary');
reviewTest('pneumonia',['J18.9','J43.9'],'cap','amoksicillin','fenoksymetylpenicillin',{copdPhase:'stable'},'primary');
for(const septicSituation of ['','care'])reviewTest('pneumonia',['J18.9','A41.9'],'cap','Avklar sepsisforløpet','penicillin',{septicSituation},'hospital');
reviewTest('pneumonia',['J18.9','A41.9'],'cap','benzylpenicillin','Avklar sepsisforløpet',{septicSituation:'past'},'hospital');
reviewTest('hypoglycemia','E16.2','care','113','hurtigvirkende',{hypoContact:'unsafe'});
reviewTest('hypoglycemia','E16.2','care','hurtigvirkende','113',{hypoContact:'safe'});
reviewTest('hypoglycemia','E16.2','past','gjentakelsesfare','113',{hypoContact:'unsafe'});
for(const [choice,guide] of [['cap','abPH'],['hap','abHAP']])check('specific hospital source '+choice,`caseFixture(['J18.9'],{pneumoniaPlace:'hospital',pneumoniaSituation:'${choice}'});treatmentCaseRows('pneumonia').every(r=>r.sources.length===1&&r.sources[0]==='${guide}')`);
for(const [place,guide] of [['primary','abEarly'],['hospital','abSepsis']])check('acute setting '+place,`caseFixture(['J18.9'],{pneumoniaPlace:'${place}',pneumoniaSafety:'acute'});treatmentCaseRows('pneumonia')[0].sources.join(',')==='${guide},sepsis'`);
for(const sex of ['male','female',''])check('bladder sources '+sex,`caseFixture(['N39.3'],{sex:'${sex}',bladderSituation:'stress'});treatmentCaseRows('bladder').some(r=>r.sources.includes('stressGuide')&&r.sources.includes('incont')===${sex==='female'})`);
check('specific source targets',`(()=>{const s=TREATMENT_OVERVIEW_SOURCES;return !Object.values(s).some(r=>/legemiddelhandboka.no.*pdf|7BJ8QPde|NBK606351|academic.oup.com/.test(r.url))&&s.psychLab.url.toLowerCase().includes('/cg178/chapter/recommendations')&&s.boneGuide.url.includes('/section-6-')&&s.acd.url.endsWith('/anemi-ved-kronisk-nyresvikt')&&s.ironGuide.url.endsWith('/jernmangelanemi')&&s.nitr.url.includes('/viagra-')})()`);
check('direct dated sources and fallback',`(()=>{const s=TREATMENT_OVERVIEW_SOURCES;return ['dry','b12','overdose'].every(k=>!s[k].url.includes('/se/')&&s[k].version.includes('Oppdatert'))&&s.pdTx.url.endsWith('/chapter/Recommendations')&&s.anemiaCkd.url.endsWith('Guideline.pdf')&&s.pillInfo.version.includes('2025')&&s.pillClot.version.includes('uavklart')&&s.norriskCalc.version.includes('uten synlig')&&treatmentOverviewHtml('asthma').includes(s.ginaSevere.url)})()`);
check('clinical recommendations rather than research',`TREATMENT_OVERVIEW_SOURCES.cirGuide.url.endsWith('/Managing-complications')&&TREATMENT_OVERVIEW_SOURCES.cirMonitor.url.endsWith('/Monitoring')`);
check('treatment links by provider and unique address',`treatmentSourceIds(['htEsc','stomach','htTherapy','lipidPrimary','ferr']).join(',')==='ferr,htTherapy,stomach,htEsc'`);
reviewTest('uti',['N10','N18.3'],'upper','nyrefunksjon','gentamicin',{},'hospital');
reviewTest('uti','N10','lower','Avklar kode','3 døgn',{sex:'female'},'primary');
reviewTest('skinInfection','A46','erysipelas','7 døgn','5 døgn',{},'hospital');
reviewTest('skinInfection','A46','erysipelas','5 døgn','7 døgn',{},'primary');
reviewTest('airInfection','J20.9','bronchitis','ingen antibiotika','penicillin',{},'primary');
reviewTest('stroke','G45.9','acute','113','klopidogrel');
reviewTest('stroke','G45.4','other','','klopidogrel');
reviewTest('stroke',['I63.9','I48.0'],'af','antikoagulasjon','klopidogrel');
reviewTest('pad',['I70.2','E11'],'walk','fotstatus');
reviewTest('vte','I26.9','provoked','tre måneder');
reviewTest('hypothyroid','E03.9','sub','anti-TPO');
reviewTest('hypothyroid',['E03.9','I25.1'],'primary','opptrapping av tyroksin');
reviewTest('hyperthyroid',['E05.0','I25.1'],'graves','Avklar puls, rytme og hjertesymptomer','opptrapping av tyroksin');
reviewTest('hyperthyroid','E05.0','graves','tyreostatika','Avklar puls, rytme og hjertesymptomer');
check('H. pylori needs more than a diagnosis code',"treatmentOverviewHtml('hpylori').includes('En kode alene bekrefter ikke aktiv infeksjon')");
reviewTest('hyperthyroid','E05.0','nodular','Avklar kode','operasjon');
reviewTest('type1','E10.9','pump','pumpesvikt','Metformin');
reviewTest('type1',['E10','E11'],'pump','Avklar diabetestype','pumpesvikt');
reviewTest('obesity',['E66','I50'],'base','Væskeretensjon');
reviewTest('gout',['M10','N18'],'flare','NSAID-risiko');
reviewTest('boneLoss','M81','fracture','Avklar kode');
reviewTest('arthritis','M45','axial','fysioterapi');
reviewTest('rheumatoid','M06.9','early','ukedag');
reviewTest('constipation','K59.0','usual','makrogol');
reviewTest('diarrhea','K59.1','functional','Avklar varighet','kosttiltak',{diarrheaWeeks:'3'});
reviewTest('diarrhea','K59.1','functional','kosttiltak','NEVER',{diarrheaWeeks:'4'});
reviewTest('ibd','K50.9','uc','Avklar kode','mesalazin');
reviewTest('ibd','K51.9','uc','mesalazin');
reviewTest('ulcer','K25.0','uncomplicated','komplikasjoner','Kontroller plan',{giWarning:'clear'});
reviewTest('hpylori','B98.0','first','10 døgn','NEVER',{giWarning:'clear',hpTest:'positive'},'hospital');
reviewTest('hpylori','B98.0','first','henvisningspraksis','10 døgn',{giWarning:'clear',hpTest:'positive'},'primary');
reviewTest('hpylori','B98.0','first','Avklar prøvesvar','10 døgn',{giWarning:'clear',hpTest:'negative'},'hospital');
reviewTest('celiac','K90.0','testing','gluteninntak');
reviewTest('ironDef','D64.9','unclear','ferritin','peroralt jern');
reviewTest('vitaminDef','D52.9','fol','folsyre');
reviewTest('chronicAnemia','D63.8','kidney','nyrelege');
reviewTest('insomnia','F51.0','persistent','CBT-I');
reviewTest('bipolar',['F31.1','I10'],'mania','spesialist');
reviewTest('psychosis',['F20','E11'],'stable','vekt');
reviewTest('adhd',['F90','F31'],'start','Avklar mani','metylfenidat',{bipolarSituation:'mania'});
reviewTest('dependence','F11.2','opioid','buprenorfin');
reviewTest('dependence','F10.2','opioid','Avklar kode','buprenorfin');
reviewTest('migraine',['G43.1','I25.2'],'aura','Sumatriptan');
reviewTest('epilepsy','G40.1','focal','levetiracetam');
reviewTest('parkinson','G20','off','dosetider');
reviewTest('dementia','F01','vascular','vaskulære','memantin');
reviewTest('dementia','G30','alzheimer','delirium','kolinesterasehemmer',{dailyFunction:'acute'});
reviewTest('neuralgia','G50.0','face','Karbamazepin','gabapentin');
check('pain and neuropathy available together',`['pain','neuralgia'].every(id=>diagnosisOverviewButtons({system:'ICD-10',code:'G63.2'}).includes('data-overview="'+id+'"'))`);
reviewTest('rhinitis','J30.1','season','antihistamin');
reviewTest('hives','L50.9','acute','H1-antihistamin');
reviewTest('hives','L50.9','acute','113','H1-antihistamin',{angioSigns:'airway'});
reviewTest('anaphylaxis','T78.2','now','113','etter stabilisering',{age:'11'});
reviewTest('anaphylaxis','T78.2','past','beredskap','Ring 113');
reviewTest('prostate','N40','retention','legehjelp','alfablokker');
reviewTest('bladder','N39.3','urge','Avklar lekkasjetype','blæretrening');
reviewTest('erection','N48.4','medicine','kontraindisert','egnet',{nitrateUse:'yes'});
reviewTest('erection','N48.4','medicine','Avklar nitrater','egnet');
reviewTest('eczema','L20.9','flare','kortikosteroid');
reviewTest('psoriasis','L40.0','mild','lokalbehandling');
reviewTest('acne','L70.0','moderate','tre måneder');
reviewTest('glaucoma',['H40.1','J45'],'open','timolol');
reviewTest('glaucoma','H40.2','acute','umiddelbar','øyedråper');
reviewTest('dryEye','H04.1','known','rask legevurdering','tåreerstatning',{eyeIrritation:'red'});
reviewTest('uti','N30.0','lower','Kontroller nyrefunksjon','3 døgn',{sex:'female'},'primary');
reviewTest('uti','N10','upper','Kontroller nyrefunksjon','gentamicin',{egfr:'26'},'hospital');
reviewTest('uti','N30.0','lower','Svangerskap','3 døgn',{sex:'female',egfr:'95',pregnant:true},'primary');
reviewTest('pneumonia','J18.9','hap','Avklar behandlingssted','5 døgn',{},'primary');
reviewTest('pneumonia','J18.9','cap','registrert CAVE','benzylpenicillin',{cave:'Fiktiv reaksjon'},'hospital');
reviewTest('pneumonia','J18.9','cap','Barn og unge','5 døgn',{age:'17'},'primary');
reviewTest('anaphylaxis','T78.2','','113','etter stabilisering',{age:''});
reviewTest('pneumonia',['J18.9','T78.2'],'cap','113','penicillin',{anaphylaxisSituation:'now'},'primary');
reviewTest('pneumonia',['J18.9','T78.2'],'cap','fenoksymetylpenicillin','Ring 113',{anaphylaxisSituation:'past'},'primary');
check('decimal percentages, time and sum',`caseFixture(['E10','G20'],{timeInRange:'98,2',glucoseLow:'2',offHours:'24.5'});!!measurementError('timeInRange')&&!!measurementError('glucoseLow')&&!!measurementError('offHours')`);
check('valid percentages and hours',`caseFixture(['E10','G20'],{timeInRange:'98,2',glucoseLow:'1.8',offHours:'2.5'});!measurementError('timeInRange')&&!measurementError('glucoseLow')&&!measurementError('offHours')`);
check('site-specific guidance',`REVIEW_GROUPS.filter(g=>g.place).every(g=>['primary','hospital'].every(site=>{
 caseFixture([g.icd[0]],{[g.key]:g.branches[0].id,[g.id+'Place']:site,[g.id+'Safety']:'ordinary',giWarning:'clear'});
 const urls=treatmentCaseRows(g.id).flatMap(r=>r.sources.map(k=>TREATMENT_OVERVIEW_SOURCES[k].url)).join(' ');
 return urls.includes('antibiotika-i-'+(site==='primary'?'primaerhelsetjenesten':'sykehus'))&&!urls.includes('antibiotika-i-'+(site==='hospital'?'primaerhelsetjenesten':'sykehus'));
}))`);
reviewTest('gastroenteritis','A09.9','drink','primærhelsetjenesten');
reviewTest('gastroenteritis',['A09.0','I50.9','E11.9'],'loss','stuvning','antibiotika');
reviewTest('nausea',['R11','E11.9'],'drink','kontroller glukose');
reviewTest('nausea','R11','danger','øyeblikkelig hjelp','slurker');
reviewTest('edema','R60.0','one','dyp venetrombose','diuretikabehandling');
reviewTest('edema','R60.9','','Ødem alene','diuretikabehandling');
reviewTest('edema','R60.1','danger','113','diuretikabehandling');
reviewTest('dizziness','R42','stand','liggende');
reviewTest('orthostatic',['I95.1','I10'],'repeat','toleranse');
check('drug induced hypotension is separate',`caseFixture(['I95.2'],{orthostaticSituation:'repeat'});!caseText('orthostatic')`);
reviewTest('cough',['R05.3','J44.9'],'persistent','vanlig symptombilde');
reviewTest('cough','R05','danger','113','spirometri');
check('symptom codes keep system, term and cause separate',`(()=>{const route=(system,code,text)=>treatmentOverviewForDiagnosis({system,code,text});
return route('ICPC-2','N17','Svimmelhet IKA')==='dizziness'&&route('ICD-10','N17')!=='dizziness'&&
route('ICPC-2','W81','Ødem under svangerskap')!=='edema'&&route('ICPC-2','D73','Gastroenteritt hemoragisk INA')!=='gastroenteritis'&&
route('ICPC-2','D10','Oppkast/brekninger psykogen')!=='nausea'&&!route('ICPC-2','K07','Ukjent')&&!route('ICD-10','R60.99');})()`);
reviewTest('dyspnea','R06.0','danger','113','gangdistanse');
reviewTest('dyspnea',['R06.0','I50.9','J44.9'],'activity','stuvning');
reviewTest('dyspnea',['R06.0','J45.9'],'rest','inhalasjonsbehandling');
reviewTest('falls',['R29.6','E11.9'],'repeated','hendelsestidspunktet');
reviewTest('falls','R29.6','danger','113','tilpasset trening');
reviewTest('syncope',['R55','I50.9'],'exertion','kardiovaskulær');
reviewTest('syncope','R55','danger','113','refleksbesvimelse');
reviewTest('fatigue',['R53','R63.4'],'persistent','matinntak');
reviewTest('weightLoss',['R63.4','R60.0'],'unplanned','Ødem og ascites');
reviewTest('appetite','R63.0','swallow','trygg svelging');
reviewTest('weightLoss','R63.4','planned','samsvarer med planen','uforklart vekttap');
check('specific symptom terms and diagnostic systems',`(()=>{const route=(code,text)=>treatmentOverviewForDiagnosis({system:'ICPC-2',code,text});
return route('A06','Besvimelsestendens')!=='syncope'&&route('P03','Tretthet depresjonsfølelse')!=='fatigue'&&route('P03','Vekttap/nedsatt appetitt nedtrykt')!=='weightLoss'&&route('T08','Ukjent')!=='weightLoss'&&route('R02','Dyspné')==='dyspnea'&&route('N29','Falltendens ikke klassifisert annet sted')==='falls';})()`);
check('no adult weight review on unknown age or in pregnancy',`[{age:''},{age:'16'},{pregnant:true}].every(p=>{caseFixture(['R63.4'],{...p,priorWeight:'80',weight:'70',weightLossSituation:'unplanned'});return !caseText('weightLoss').includes('Vektutvikling og BMI')})`);
reviewTest('dysphagia',['R13','I63.9'],'meal','Ved akutt hjerneslag');
reviewTest('dysphagia','R13','unsafe','113','knusing');
reviewTest('dysphagia',['R13','K21.9'],'tablet','knusing','karbamazepin');
reviewTest('weightGain',['R63.5','I50.9'],'fluid','Vektøkning 5,0 kg','fettreduksjon',{priorWeight:'80',weight:'85',height:'170'});
reviewTest('weightGain',['R63.5','E03.9'],'slow','fritt T4');
reviewTest('weightGain','R63.5','danger','113','TSH kan');
reviewTest('neuralgia','G50.0','faceFollow','hyponatremi','gabapentin');
reviewTest('neuralgia','G50.0','faceOther','Avklar årsaken','Karbamazepin er');
testCase('back without sciatica','pain',['M54.5'],{painType:'back'},'uten dokumentert isjias','gabapentinoider');
testCase('coexisting face pain is not peripheral pain','pain',['G50.0','R52.2'],{painType:'neuro'},'ansiktssmerten','duloksetin');
check('distinguish ICPC terms for new symptom codes',`(()=>{const t=(code,text)=>treatmentOverviewForDiagnosis({system:'ICPC-2',code,text});return t('N92','Trigeminusnevralgi')==='neuralgia'&&t('N92','Annen spesifisert sykdom i nervus trigeminus [5.hjernenerve]')!=='neuralgia'&&t('D21','Dysfagi')==='dysphagia'&&t('P75','Dysfagi psykogen')!=='dysphagia'&&t('T07','Vektøkning')==='weightGain'&&t('T10','Vektøkning forsinket/manglende INA')!=='weightGain'})()`);
check('all registered topics',`REVIEW_GROUPS.filter(g=>!g.special).length===59&&new Set(REVIEW_GROUPS.filter(g=>!g.special).map(g=>g.area)).size===12&&new Set(TREATMENT_OVERVIEWS.map(o=>o.id)).size===15+REVIEW_GROUPS.length`);
for(const id of run('REVIEW_GROUPS.filter(g=>g.icd.length).map(g=>g.id)')){
 check(id+' catalog codes and button',`(()=>{const g=REVIEW_GROUPS.find(g=>g.id==='${id}'),button=d=>diagnosisOverviewButtons(d).includes('data-overview="'+g.id+'"');
 return g.icd.every(code=>button({system:'ICD-10',code}))&&g.icpc.every(code=>DATA.catalog.diagnoses.some(([system,k,text])=>system==='ICPC-2'&&k===code&&button({system,code,text})))&&!button({text:g.title})&&button({system:'ICD-10',code:'R60.9'})===(g.id==='edema')})()`);
 check(id+' all choices, import and no side effects',`(()=>{const g=REVIEW_GROUPS.find(g=>g.id==='${id}');return g.branches.every(b=>{
 caseFixture([g.icd[0]],{[g.key]:b.id});const before=JSON.stringify(state),txt=caseText(g.id);
 return txt.length>0&&before===JSON.stringify(state)&&cleanImported({format:'IMM-Kompass',version:3,state},true).profile[g.key]===b.id;
 })})()`);
}
check('shared fields and coexistence across topics',`(()=>{caseFixture([...REVIEW_GROUPS.filter(g=>g.icd.length).map(g=>g.icd[0]),'I50','E11','I10','E78','I48','I25.2','J45','J44','F32','F41','M17','R52','K21','K30','N18']);const html=patientBackground(),groups=measurementGroups();
 return REVIEW_GROUPS.filter(g=>g.icd.length).every(g=>groups.includes(g)&&g.fields.every(([key])=>html.split('data-bind="profile.'+key+'"').length===2)&&caseText(g.id).length>0)
})()`);
for(const [code,text,id] of [['N40','Endoskopi','prostate'],['R75','Bihulebetennelse kronisk','airInfection'],['R76','Halsbyll','airInfection'],['U71','Blærekatarr kronisk','uti'],['U70','Nyrebekkenbetennelse kronisk','uti'],['R97','Rhinitt vasomotorisk','rhinitis'],['N88','Status epileptikus','epilepsy'],['T85','Eksoftalmus INA','hyperthyroid'],['D12','Enterolitt','constipation'],['P98','Barselpsykose','psychosis'],['F93','Glaukom mistenkt','glaucoma']]){
 check('negative ICPC term '+text,`!diagnosisOverviewButtons({system:'ICPC-2',code:'${code}',text:'${text}'}).includes('data-overview="${id}"')`);
}
check('cellulitis cannot trigger erysipelas advice',`caseFixture([],{skinInfectionPlace:'primary',skinInfectionSafety:'ordinary',skinInfectionSituation:'erysipelas'});state.diagnosisList=[{system:'ICPC-2',code:'S76',text:'Cellulitt'}];caseText('skinInfection').includes('Avklar hudinfeksjon')&&!caseText('skinInfection').includes('5 døgn')`);
// A broad code opens a review but cannot confirm direction, treatment or timing.
for(const [id,code,low,high,a,b] of [
 ['calciumDisorder','E83.5','halskirurgi','litium','caLow','caHigh'],
 ['magnesiumDisorder','E83.4','protonpumpehemmere','avføringsmidler','mgLow','mgHigh'],
 ['phosphateDisorder','E83.3','oppstart av ernæring','tumorlyse','phLow','phHigh']
]){
 reviewTest(id,code,'','Koden viser ikke',low);
 reviewTest(id,code,'low',low,high);
 reviewTest(id,code,'high',high,low);
 reviewTest(id,code,'now','113',high);
 reviewTest(id,code,'past','kontrollprøve','113');
 for(const [choice,ref,other] of [['low',a,b],['high',b,a]])check('only selected sources '+id+' '+choice,`caseFixture(['${code}'],{${id}Situation:'${choice}'});treatmentCaseRows('${id}').every(r=>r.sources.includes('${ref}')&&!r.sources.includes('${other}'))`);
}
reviewTest('sodiumHigh','E87.0','care','Bekreft natrium','insulin');
reviewTest('sodiumHigh',['E87.0','E11.9'],'care','hyperglykemi','fastslår');
reviewTest('sodiumHigh','E87.1','care','','Bekreft natrium');
reviewTest('sodiumHigh','E87.0','care','Barn og unge','korreksjon',{age:'13'});
reviewTest('dehydration',['E86','I50.9'],'care','stuvning','113');
reviewTest('fluidExcess','E87.7','care','vektendring','113');
reviewTest('fluidExcess','R60.9','care','','vektendring');
reviewTest('acidBase','E87.2','acid','ketoner','oppkast');
reviewTest('acidBase','E87.3','alkali','klorid','ketoner');
reviewTest('acidBase','E87.2','alkali','Avklar syre-base','oppkast');
reviewTest('acidBase','E87.4','acid','Avklar syre-base','ketoner');
reviewTest('acidBase','E87.4','resp','ventilasjon','ketoner');
reviewTest('pumpShock','R57.0','care','ekkokardiografi','blodprodukter');
reviewTest('volumeShock','R57.1','care','blodprodukter','ekkokardiografi');
reviewTest('septic','R57.2','care','septisk sjokk','blodprodukter');
for(const id of ['volumeShock','pumpShock','septic'])reviewTest(id,'R57.9','care','','Følg');
for(const [id,code] of [['volumeShock','R57.1'],['pumpShock','R57.0'],['septic','R57.2']]){
 reviewTest('pneumonia',['J18.9',code],'cap','113','penicillin',{[id+'Situation']:'now'},'hospital');
 reviewTest('pneumonia',['J18.9',code],'cap','Avklar','penicillin',{[id+'Situation']:'care'},'hospital');
 reviewTest('pneumonia',['J18.9',code],'cap','benzylpenicillin','113',{[id+'Situation']:'past'},'hospital');
}
for(const [code,text,id] of [['T99','Hypernatremi','sodiumHigh'],['T99','Forstyrrelse i kalsiummetabolismen','calciumDisorder'],['K99','Sjokk hypovolemisk','volumeShock'],['K99','Septisk sjokk','septic'],['T11','Dehydrering','dehydration']]){
 check('exact ICPC acute '+text,`caseFixture([]);state.diagnosisList=[{system:'ICPC-2',code:'${code}',text:'${text}'}];measurementGroups().filter(g=>g.area===URGENT_AREA).map(g=>g.id).join()==='${id}'`);
}
check('ICPC respiratory alkalosis is not metabolic',`caseFixture([],{acidBaseSituation:'alkali'});state.diagnosisList=[{system:'ICPC-2',code:'T99',text:'Respiratorisk alkalose'}];caseText('acidBase').includes('Avklar syre-base')&&!caseText('acidBase').includes('oppkast')`);
check('no acute interpretation from unrelated codes or numbers',`caseFixture(['E83','E87','E87.8','E83.9','R60.9'],{magnesium:'0,35',freeCalcium:'1,8',sodium:'160',bloodPh:'7,22'});state.diagnosisList.push({system:'ICPC-2',code:'T99',text:'Annen sykdom'},{system:'ICPC-2',code:'K99',text:'Sjokktilstand INA'});!measurementGroups().some(g=>g.area===URGENT_AREA)`);
check('mixed acute measurements survive import and are shared once',`caseFixture(['E83.4','E83.5','E83.3','E87.2','E87.0','E87.5','N18.3','R57.1','E86','E87.7'],{freeCalcium:'1,2',magnesium:'0,7',gasSample:'venous',fluidIn24:'1550',gasPco2:'4,2'});state=cleanImported({format:'IMM-Kompass',version:3,state},true);(()=>{const p=state.profile,h=patientBackground();return p.freeCalcium==='1,2'&&p.gasSample==='venous'&&p.fluidIn24==='1550'&&p.gasPco2==='4,2'&&['freeCalcium','serumCalcium','magnesium','bloodPh','serumPhosphate','fluidIn24','urineSixHours','osmPlasma','potassium','creatinine'].every(k=>h.split('data-bind="profile.'+k+'"').length===2)})()`);
reviewTest('aki','N17.9','care','væsketap');
reviewTest('highPotassium','E87.5','care','hemolyse','kaliumtilførsel');
reviewTest('lowPotassium','E87.6','care','kaliumtilførsel','kaliumsenkende');
reviewTest('sodiumLow','E87.1','care','osmolalitet');
reviewTest('acuteCor','I21.9','now','113','PCI');
reviewTest('acuteHeart','I50.9','care','pustestøtte','NEVER',{hfCourse:'acute'});
reviewTest('septic','A41.9','care','prehospital');
reviewTest('pneumonia',['J18.9','A41.9'],'cap','113','penicillin',{septicSituation:'now'},'hospital');
reviewTest('glucoseCrisis','E10.1','care','syre-base');
reviewTest('hypoglycemia','E16.2','now','113','hurtigvirkende');
reviewTest('hypoglycemia','E15','now','113','hurtigvirkende');
reviewTest('hypoglycemia','E15','past','gjentakelsesfare','113');
check('stable heart failure no acute fields',`caseFixture(['I50.9'],{hfCourse:'stable'});!measurementGroups().some(g=>g.id==='acuteHeart')`);
reviewTest('liverCare','K76.0','metabolic','fibrosevurdering');
reviewTest('liverCare','B18.1','metabolic','Avklar kode','fibrosevurdering');
reviewTest('cirrhosis','K74.6','acute','113','varicer');
reviewTest('transplant','Z94.1','renal','Avklar kode');
reviewTest('transplant','Z94.0','renal','kreatinin');
reviewTest('oncology','C50.9','chemo','kurdag');
reviewTest('oncology','Z85.3','chemo','','kurdag');
reviewTest('neutropenia','D70','stable','antibiotikabehov');
reviewTest('arteritis','M31.6','suspect','biopsi');
reviewTest('adrenalCare','E27.2','crisis','113','steroidkort');
reviewTest('pneumonia',['J18.9','Z94.0'],'cap','immunsuppresjon','penicillin',{},'primary');
reviewTest('pneumonia',['J18.9','D70'],'cap','nøytropeni','penicillin',{},'primary');
reviewTest('heavyPeriods','N92.0','regular','Hormonspiral');
reviewTest('contraception',['Z30.0','G43.1'],'combined','aura');
reviewTest('menopause','N95.1','systemic','gestagen');
reviewTest('pregnancy','Z34.9','routine','jernstatus');
reviewTest('pregnancy','I10','high','fødeavdeling','NEVER',{pregnant:true,sex:'female'});
reviewTest('nursing','Z39.1','usual','Avklar prematuritet','fullbårent',{prematurity:'yes'});
reviewTest('palliation','I50','last','gjennombruddsplager','NEVER',{endOfLife:'yes'});
reviewTest('frailty','I10','regular','pasientens prioriteringer','NEVER',{frail:true});
reviewTest('deprescribing','E11','plan','nedtrapping','NEVER',{frail:true});
reviewTest('childCare','I10','liquid','doseringssprøyte','voksne',{age:'7'});
for(const age of ['','18','85'])check('age alone no frailty, palliation or child '+age,`caseFixture([],{age:'${age}'});!measurementGroups().length`);
check('no automatic transfer of adult advice to pregnancy',`caseFixture(['Z34','J18.9'],{pneumoniaSituation:'cap',pneumoniaPlace:'primary',pneumoniaSafety:'ordinary'});caseText('pneumonia').includes('Svangerskap')&&!caseText('pneumonia').includes('penicillin')`);
for(const [code,keys] of [['I50',['tsat','ferritin','hemoglobin','tsh','hba1c','ldl']],['M81',['alp','serumPhosphate','vitD25']],['N30.0',['urineNitrite','urineLeukocytes']],['F20',['prolactin','triglycerides','hdl']],['F03',['folate','sodium','vitB12']],['I21',['troponinT','troponinTrend']]]){
 check('measurement audit '+code,`caseFixture(['${code}']);(()=>{const h=patientBackground();return ${JSON.stringify(keys)}.every(k=>h.split('data-bind="profile.'+k+'"').length===2)})()`);
}
check('ICPC acute oedema blocks stable advice pending timing',`caseFixture(['K77'],{hfCourse:'stable',lvef:'32'});state.diagnosisList[0].text='Lungeødem akutt';measurementGroups().some(g=>g.id==='acuteHeart')&&caseText('heart-failure').includes('lungeødem')&&!caseText('heart-failure').includes('EF ≤ 40')`);
check('resolved oedema allows documented stable follow up',`state.profile.acuteHeartSituation='past';caseText('heart-failure').includes('EF ≤ 40')`);
check('unrelated K77 term stays in chronic pathway',`state.diagnosisList[0].text='Hjertesvikt';!measurementGroups().some(g=>g.id==='acuteHeart')`);
for(const term of ['Renovaskulær hypertensjon','Hypertensjon sekundær til endokrin sykdom']){
 check('secondary ICPC '+term,`caseFixture(['K87','E11'],{htCourse:'stable',dmCourse:'stable'});state.diagnosisList[0].text='${term}';caseText('hypertension').includes('sekundær hypertensjon')`);
}
check('K87 without specific cause',`state.diagnosisList[0].text='Hypertensjon med organkomplikasjoner';!caseText('hypertension').includes('kjent sekundær')`);
run(`function listFixture(codes,p,atcs=[]){
 caseFixture(codes,p);
 state.lms.sourceList=[{id:'chart',type:'KJ',name:'Fiktiv'}];
 state.lms.confirmed=true;
 state.meds=atcs.map((atc,i)=>{
  const product=DATA.catalog.meds.find(m=>m.atc===atc&&(/^(Injeksjon|Inhalasjon)/.test(m.form)&&/^(A10A|R03)/.test(atc)||/tablett/i.test(m.form)&&!/^A10A|^R03/.test(atc)));
  if(!product)throw Error(atc);
  return {id:'rx'+i,catalogId:product.id,atc,name:product.name,form:product.form,reconciliation:'Avklart',schedule:'Fast',status:'Uendret',actualUses:{patient:{dose:'1'}},observations:{chart:{dose:'1'}}};
 });
}
function compared(id){
 const a=[],before=JSON.stringify(state);treatmentCaseRows(id,[],a);
 if(before!==JSON.stringify(state)||a.some(r=>r.refs.some(k=>!TREATMENT_OVERVIEW_SOURCES[k])))throw Error('comparison');
 return a;
}
function summaryOf(id){return compared(id).map(r=>r.key+'='+r.status).join(' ')}
`);
const stableHF={hfCourse:'stable',lvef:'40'},confirmedDm={dmCourse:'stable',dmDrugNeed:'yes',stability:'stable',egfr:'45'};
function compareCase(label,id,codes,p,meds,expected){
 check(label,`listFixture(${JSON.stringify(codes)},${JSON.stringify(p)},${JSON.stringify(meds)});summaryOf('${id}')==='${expected}'`);
}
compareCase('one group absent in stable HF',hf,['I50.9'],stableHF,['C09DX04','C07AB02','A10BD15'],'raas=found beta=found mra=review sglt=found');
check('one review deserves attention even with three hits',"treatmentButtonSignal('heart-failure',treatmentCaseContext(),treatmentMedicineList()).level==='review'");
check('unconfirmed is not a gap',`state.lms.confirmed=false;summaryOf('heart-failure').includes('mra=pending')&&!therapyComparisonHtml(compared('heart-failure')).includes('Ikke funnet')`);
compareCase('all groups present with fixed combinations',hf,['K77'],stableHF,['C09DB01','C07AB07','C03DA04','A10BK03'],'raas=found beta=found mra=found sglt=found');
check('all groups found leave button unmarked',"!treatmentButtonSignal('heart-failure',treatmentCaseContext(),treatmentMedicineList())");
check('paused never counted as active',`state.meds[2].status='Pausert';summaryOf('heart-failure').includes('mra=uncertain')`);
check('unknown dose, product and reporter',`state.meds[2].status='Uendret';state.meds[2].actualUses.patient.dose='ukjent';summaryOf('heart-failure').includes('mra=uncertain')`);
check('unknown product cannot establish absence',`state.meds[2].catalogId='not-matched';summaryOf('heart-failure').includes('mra=pending')`);
check('no source is not confirmed',`state.meds=[];state.lms.sourceList=[];compared('heart-failure').every(x=>x.status==='pending')`);
for(const change of [{age:''},{age:'17'},{age:'121'},{frail:true},{endOfLife:'yes'},{pregnant:true},{dialysis:true},{lvef:'41'},{lvef:'0'},{hfHistory:'preserved'},{hfHistory:'improved'},{hfCourse:'acute'},{hfCourse:''},{hfFluid:'dry'},{stability:'unstable'}])
 compareCase('no routine gaps '+JSON.stringify(change),hf,['I50'],{...stableHF,...change},[], '');
compareCase('acute injury suppresses stable comparison',hf,['I50','N17'],stableHF,[],'');
compareCase('no SGLT2 gap in diabetes type 1',hf,['I50','E10'],stableHF,[],'raas=review beta=review mra=review');
compareCase('no metformin from diagnosis alone',dm,['E11'],{dmCourse:'stable'},[],'');
compareCase('metformin only with indication and renal context',dm,['E11'],confirmedDm,[],'metformin=review');
compareCase('no initial metformin at lower eGFR',dm,['E11'],{...confirmedDm,egfr:'44'},[],'');
compareCase('mixed types',dm,['E10','E11'],confirmedDm,[],'');
compareCase('joint HF and type 2 via combination',dm,['I50','T90'],{...stableHF,...confirmedDm},['A10BD15'],'metformin=found sglt=found');
compareCase('insulin via pump', 'type1',['E10'],{type1Situation:'pump'},['A10AB05'],'insulin=found');
compareCase('insulin missing', 'type1',['T89'],{},[],'insulin=review');
compareCase('acute complication', 'type1',['E10.1'],{},[],'');
compareCase('stable plaque', 'coronary',['I25.1'],{corCourse:'stable',corMechanism:'plaque'},[],'statin=review');
compareCase('secondary prevention combination', 'coronary',['I25.1'],{corCourse:'post',corMechanism:'plaque'},['C10BA06'],'statin=found');
compareCase('spasm only', 'coronary',['I20.1'],{corCourse:'stable',corMechanism:'spasm'},[],'');
compareCase('asthma stable inhaler', 'asthma',['J45'],{asPhase:'stable'},['R03AK07'],'ics=found');
compareCase('conflicting asthma regimen', 'asthma',['J45'],{asPhase:'stable',asRegimen:'saba'},['R03AK07'],'ics=conflict');
compareCase('reliever only', 'asthma',['J45'],{asPhase:'stable'},['R03AC02'],'ics=review');
compareCase('COPD alone', 'asthma',['J44'],{asPhase:'stable'},[],'');
compareCase('acute asthma', 'asthma',['J45'],{asPhase:'acute'},[],'');
check('ICPC specific type 2 infarction',`listFixture(['K75'],{corCourse:'post',acuteCorSituation:'past',corMechanism:'plaque',corProcedure:'acs'});state.diagnosisList[0].text='Akutt subendokardialt hjerteinfarkt type 2';caseText('coronary').includes('motstrid')&&measurementGroups().some(g=>g.id==='acuteCor')&&!compared('coronary').length`);
check('ICPC type 1 is distinct',`state.diagnosisList[0].text='Akutt subendokardialt hjerteinfarkt type 1';!caseText('coronary').includes('motstrid')&&summaryOf('coronary')==='statin=review'`);
check('ICPC hypertension serious subtype',`caseFixture(['K87']);state.diagnosisList[0].text='Hypertensiv encefalopati';caseText('hypertension').includes('øyeblikkelig hjelp')&&!caseText('hypertension').includes('140/90')`);
compareCase('low BP holds generic gap comparison',hf,['I50'],{...stableHF,bpSystolic:'84',bpDiastolic:'52'},[],'');
testCase('coma blocks routine thyroid plan','hypothyroid',['E03.5'],{hypothyroidSituation:'primary'},'113','vanlig substitusjon');
testCase('thyroid storm blocks outpatient choice','hyperthyroid',['E05.5'],{hyperthyroidSituation:'graves'},'113','radiojod');
reviewTest('uti','N39.0','asb','bryter slimhinnen','stoppdato',{},'hospital');
reviewTest('skinInfection','L01','impetigo','bulløs','NEVER',{},'primary');
reviewTest('hpylori','B98.0','test','gastritt','10 døgn',{giWarning:'clear',hpTest:'positive'},'hospital');
reviewTest('hpylori','B98.0','test','ventrikkelkreft','gastritt',{giWarning:'clear',hpTest:'positive'},'primary');
const lung33={copdPhase:'stable',copdSymptoms:'daily',copdTherapy:'initial'};
const albumin33={ckdPhase:'stable',dmCourse:'stable',htCourse:'stable',acrStatus:'verified',uAkr:'3',stability:'stable',egfr:'53',potassium:'4,1',bpMethod:'office',bpSystolic:'142',bpDiastolic:'86'};
const triad33=['N18.3','I10','E11.9'];
for(const [label,id,codes,p,meds,expected] of [
 ['manifest primary','hypothyroid',['E03.9'],{hypothyroidSituation:'primary'},[],'thyroxine=review'],
 ['on levothyroxine','hypothyroid',['E89.0'],{hypothyroidSituation:'primary'},['H03AA01'],'thyroxine=found'],
 ['unclear pituitary','hypothyroid',['E03.9'],{hypothyroidSituation:'central'},[],''],
 ['subclinical','hypothyroid',['E03.9'],{hypothyroidSituation:'sub'},[],''],
 ['thyroid coma','hypothyroid',['E03.5'],{hypothyroidSituation:'primary'},[],''],
 ['thyroid conflict','hypothyroid',['E03.9','E05.0'],{hypothyroidSituation:'primary'},[],''],
 ['severe reflux','reflux',['K21.0'],{giWarning:'clear',esophagitis:'severe'},[],'ppi=review'],
 ['severe treated','reflux',['K21.0'],{giWarning:'clear',esophagitis:'severe'},['A02BC02'],'ppi=found'],
 ['no scope','reflux',['K21.0'],{giWarning:'clear'},[],''],
 ['reflux warning','reflux',['K21.0'],{giWarning:'alarm',esophagitis:'severe'},[],''],
 ['contradictory reflux','reflux',['K21.9'],{giWarning:'clear',esophagitis:'severe'},[],''],
 ['PAD','pad',['I70.2'],{padSituation:'walk'},[],'statin=review'],
 ['PAD statin','pad',['I70.2'],{padSituation:'walk'},['C10AA05'],'statin=found'],
 ['rest pain','pad',['I70.2'],{padSituation:'rest'},[],''],
 ['intolerance','pad',['I70.2'],{padSituation:'walk',statinTolerance:'limited'},[],''],
 ['prior coronary intolerance','coronary',['I25.1'],{statinTolerance:'limited',corCourse:'stable',corMechanism:'plaque'},[],''],
 ['secondary lipid','lipids',['E78.0'],{lipidPrevention:'secondary'},[],'statin=review'],
 ['secondary combination','lipids',['E78.0'],{lipidPrevention:'secondary'},['C10BA06'],'statin=found'],
 ['primary not assumed','lipids',['E78.0'],{lipidPrevention:'primary'},[],''],
 ['secondary alternative','lipids',['E78.0'],{lipidPrevention:'secondary'},['C10AX09'],'statin=uncertain'],
 ['daily COPD','copd',['J44.9'],lung33,['R03AC02'],'bronchodilator=review'],
 ['daily COPD dual','copd',['J44.9'],{...lung33,copdTherapy:'dual'},['R03AL03'],'bronchodilator=found'],
 ['COPD LAMA','copd',['J44.9'],{...lung33,copdTherapy:'one'},['R03BB04'],'bronchodilator=found'],
 ['COPD triple','copd',['J44.9'],{...lung33,copdTherapy:'ics'},['R03AL08'],'bronchodilator=found'],
 ['COPD inconsistency','copd',['J44.9'],lung33,['R03AC12'],'bronchodilator=conflict'],
 ['asthma overlap','copd',['J44.9','J45'],lung33,[],''],
 ['COPD acute','copd',['J44.1'],lung33,[],''],
 ['hypoxia','copd',['J44.9'],{...lung33,saturation:'91'},[],''],
 ['occasional symptoms','copd',['J44.9'],{...lung33,copdSymptoms:'occasional'},[],''],
 ['A2 and hypertension','hypertension',triad33,albumin33,[],'aceArb=review'],
 ['A2 other entry','ckd',triad33,{...albumin33,uAkr:'30'},['C09DB01'],'sglt=review aceArb=found'],
 ['A2 ARNI','ckd',triad33,albumin33,['C09DX04'],'sglt=review aceArb=uncertain'],
 ['A2 without DM','ckd',['N18.3','I10'],albumin33,[],''],
 ['A2 hypertension alone','hypertension',['I10'],albumin33,[],''],
 ['A2 concurrent HF','ckd',[...triad33,'I50.9'],albumin33,[],'']
])compareCase(label,id,codes,p,meds,expected);
for(const change of [{acrStatus:'single'},{uAkr:'2,99'},{uAkr:'30,1'},{egfr:'44'},{egfr:'68'},{potassium:''},{potassium:'4,5'},{bpMethod:'standing'},{htCourse:'resistant'},{ckdPhase:'fall'}])compareCase('do not infer A2 plan '+JSON.stringify(change),'ckd',triad33,{...albumin33,...change},[],change.egfr==='68'||change.ckdPhase==='fall'?'':'sglt=review');
run(`function anticoagCase(atcs,profile={},facts={},topic='af',code='I48.0'){
 listFixture(topic==='af'?[code]:[code,'I69.3'],{age:'76',afCourse:'parox',afBleed:'none',afState:'stable',afValve:'neither',...profile},atcs);
 Object.assign(state.chaReview,{clinicalAF:'yes',heartFailure:'no',hypertension:'no',stroke:'no',diabetes:'no',vascular:'no',...facts});return summaryOf(topic);
}`);
check('ASA does not cover oral anticoagulation',`anticoagCase(['B01AC06'])==='anticoagulant=review'`);
check('apixaban and VKA recognized',`['B01AF02','B01AA03'].every(k=>anticoagCase([k])==='anticoagulant=found')`);
check('AF overlap stroke',`anticoagCase(['B01AF02'],{strokeSituation:'af'},{stroke:'yes'},'stroke')==='anticoagulant=found'`);
check('AF stroke mismatch',`!anticoagCase([],{strokeSituation:'af'},{stroke:'no'},'stroke')`);
check('incomplete score, low score and unconfirmed',`!anticoagCase([],{},{stroke:''})&&!anticoagCase([],{age:'74'})&&!anticoagCase([],{},{clinicalAF:''})`);
check('without AF, with flutter or device only',`!anticoagCase([],{afCourse:'device'})&&!anticoagCase([],{},{} , 'af','I48.3')&&!anticoagCase([],{afCourse:'flutter'})`);
check('bleed, unstable or valve risk',`[{afState:'unstable'},{afValve:'mechanical'},{afValve:'stenosis'},{afValve:''},{afBleed:'active'},{afBleed:'prior'},{afBleed:''}].every(p=>!anticoagCase([],p))`);
check('unconfirmed inhalers not a conflict',`listFixture(['J45'],{asPhase:'stable',asRegimen:'mart'});state.lms.confirmed=false;summaryOf('asthma')==='ics=pending'`);
check('direct guidance on the relevant cards',`[['arthritis','spaGuide'],['falls','fallExercise'],['coronary','daptGuide'],['af','afGuide'],['acuteCor','daptGuide']].every(([id,k])=>treatmentOverview(id).rows.some(r=>r.sources.includes(k))&&treatmentOverviewHtml(id).includes(TREATMENT_OVERVIEW_SOURCES[k].url))`);
check('direct sections for LAR and GOLD',`TREATMENT_OVERVIEW_SOURCES.lar.url.endsWith('opioidavhengighet/behandling-ved-opioidavhengighet')&&TREATMENT_OVERVIEW_SOURCES.gold.url.endsWith('#page=29')`);
// Same diagnosis pair, independent gaps and safety flags. All records are fictitious.
run(`function listPanel(id){
 const before=JSON.stringify(state),result=treatmentListReview(id);
 if(JSON.stringify(state)!==before)throw Error('list review changed data');
 return result.html;
}`);
const both60={dmCourse:'stable',copdPhase:'post',copdSymptoms:'occasional',copdHospital:'1',copdModerate:'0',saturation:'91',stability:'stable',egfr:'66'};
check('DM and COPD before reconciliation, low saturation takes precedence',`listFixture(['E11.9','J44.9'],${JSON.stringify(both60)},['C10AA05','C09AA05']);state.lms.confirmed=false;state.meds.forEach(m=>m.reconciliation='');listPanel('type-2-diabetes').includes('Ingen blodsukkersenkende')&&listPanel('copd').includes('Ingen bronkodilaterende')&&treatmentListReview('copd').rows[0].title==='Lav oksygenmetning'&&!listPanel('copd').includes('data-therapy-status')&&listPanel('type-2-diabetes').includes('Samstemming gjenstår')`);
check('treatment not indicated now',`state.profile.dmDrugNeed='no';!listPanel('type-2-diabetes').includes('Ingen blodsukkersenkende')&&listPanel('type-2-diabetes').includes('Ikke aktuelt nå')`);
check('not a general drug gap when metformin combination is listed',`listFixture(['T90'],{dmCourse:'stable'},['A10BD15']);listPanel('type-2-diabetes').includes('Blodsukkersenkende gruppe')&&!listPanel('type-2-diabetes').includes('Ingen blodsukkersenkende')`);
check('unrecognized products do not establish absence',`state.meds[0].catalogId='missing';listPanel('type-2-diabetes').includes('Uidentifiserte preparater')&&!listPanel('type-2-diabetes').includes('Ingen blodsukkersenkende')`);
check('no accidental gap when underlying type is unclear',`listFixture(['E10','E11'],{dmCourse:'stable'});!listPanel('type-2-diabetes').includes('Ingen blodsukkersenkende')`);
check('low oxygen and a bronchodilator',`listFixture(['J44.9'],${JSON.stringify(both60)},['R03AL03']);listPanel('copd').includes('Inhalert bronkodilatator')&&!listPanel('copd').includes('Ingen bronkodilaterende')`);
check('not triggered outside selected diagnoses',`listFixture(['I10'],{});!listPanel('copd')&&!listPanel('type-2-diabetes')`);
check('all FEST links match their reviewed current labels',`Object.entries(TOPIC_FEST_USES).every(([id,items])=>treatmentOverview(id)&&items.every(([key,label])=>DATA.catalog.uses[key]===label))`);
check('FEST use is a possible link, not a diagnosis',`listFixture(['F32'],{},['N06AB06']);listPanel('depression').includes('FEST · mot depresjon')&&!listPanel('depression').includes('Ikke funnet i samstemt')`);
check('stopped drug is not active',`state.meds[0].status='Seponert';listPanel('depression').includes('pausert eller seponert')&&!listPanel('depression').includes('registrert i bruk')`);
check('explicit link without FEST indication, unrelated negative',`listFixture(['F32','J44.9'],{},['C10AA05']);Object.assign(state.meds[0],{diagnosisSystem:'ICD-10',diagnosisCode:'F32'});listPanel('depression').includes('Registrert diagnosekode')&&!listPanel('copd').includes('Registrert diagnosekode')`);
check('missing code in manual session does not use free text',`state.meds[0].diagnosisCode='';state.meds[0].indication='depresjon';!listPanel('depression').includes('Registrert diagnosekode')`);
const stable60={...both60,saturation:'96'},sporadic60={...stable60,copdHospital:'0',copdTherapy:'initial'};
for(const args of [
 ['admission despite occasional symptoms','copd',['J44.9'],stable60,[],'bronchodilator=review'],
 ['moderate exacerbations','copd',['J44.9'],{...stable60,copdHospital:'0',copdModerate:'2'},['R03BB04'],'bronchodilator=found'],
 ['infrequent initial symptoms','copd',['J44.9'],sporadic60,[],'rescue=review'],
 ['SABA','copd',['J44.9'],sporadic60,['R03AC02'],'rescue=found'],
 ['SAMA','copd',['J44.9'],sporadic60,['R03BB01'],'rescue=found'],
 ['unclear counts','copd',['J44.9'],{...sporadic60,copdHospital:''},[],''],
 ['unverified diagnosis','copd',['J44.9'],{...stable60,copdPhase:'suspected'},[],''],
 ['possible asthma','copd',['J44.9','J45'],stable60,[],''],
 ['not an asthma reliever rule','asthma',['J45'],sporadic60,[],'']
])compareCase(...args);
for(const [id,dx,choice,other,atc,key] of [
 ['ironDef','D50.9','iron','unclear','B03AA07','iron'],
 ['vitaminDef','D51.9','b12','fol','B03BA01','b12'],
 ['gout','M10','maintenance','flare','M04AA01','urate'],
 ['epilepsy','G40.1','focal','general','N03AX09','seizure'],
 ['parkinson','G20','early','mental','N04BA02','dopamine'],
 ['adrenalCare','E27.1','stable','crisis','H02AB09','adrenal']
]){
 const profile={[id+'Situation']:choice};
 compareCase(id+' review',id,[dx],profile,[],key+'=review');
 compareCase(id+' in use',id,[dx],profile,[atc],key+'=found');
 compareCase(id+' other situation',id,[dx],{[id+'Situation']:other},[],'');
 compareCase(id+' not adult',id,[dx],{...profile,age:'16'},[],'');
}
// New list rules. Each case specifies the branch, required context, one product
// and a counterexample that keeps the branch but changes one relevant fact.
const courseProfile={Place:'primary',Safety:'ordinary'};
const extraListCases=[
 ['liverCare','B18.1','viral','J05AF10',{},['K76.0']],
 ['heavyPeriods','N92.0','regular','G02BA03',{sex:'female'},['N92.1']],
 ['erection','N48.4','medicine','G04BE03',{sex:'male',nitrateUse:'no'},{nitrateUse:''}],
 ['chronicAnemia','D63.8','kidney','B03XA02',{also:['N18.3'],ckdPhase:'stable'},['D50.9']],
 ['dryEye','H04.1','known','S01XA20',{eyeIrritation:'daily'},{eyeIrritation:'red'}],
 ['obesity','E66.9','more','A10BJ06',{},['E10']],
 ['arthrosis','M17','stable','A02BC02',{},['K25.9'],'M01AE01'],
 ['constipation','K59.0','drug','A06AD11',{},['K59.1'],'N02AA05'],
 ['ulcer','K25.9','uncomplicated','A02BC02',{giWarning:'clear'},['R13']],
 ['boneLoss','M80','fracture','M05BA04',{},['N18.3']],
 ['rheumatoid','M05','early','L04AX03',{},['N10']],
 ['arthritis','L40.5','peripheral','L04AX03',{},['M45']],
 ['ibd','K51.9','uc','A07EC02',{},['K50.9']],
 ['dementia','G30','alzheimer','N06DA02',{dailyFunction:'stable'},['F01']],
 ['psychosis','F20','stable','N05AX12',{},['G20']],
 ['adhd','F90','follow','N06BA04',{},['F29']],
 ['neuralgia','G50.0','faceFollow','N03AF01',{},['G40']],
 ['hives','L50','chronic','R06AE07',{hiveDays:'3',angioSigns:'skin'},{angioSigns:'airway'}],
 ['anaphylaxis','T78.2','past','C01CA24',{adrenalinePlan:'trained'},{adrenalinePlan:'review'}],
 ['menopause','N95.1','systemic','G03DA04',{sex:'female',uterus:'present'},{uterus:'absent'},'G03CA03'],
 ['transplant','Z94.0','renal','L04AD02',{},['N10']],
 ['depression','F32.1','moderate','N06AB06',{moodRisk:'reviewed'},['F31']],
 ['anxiety','F41.0','panic','N06AB06',{anxImpact:'marked'},['F41.1']],
 ['pain','G63.2','diabetic','N06AX21',{also:['E11.4']},['G40']],
 ['vte','I26.9','provoked','B01AF02',{},['I61']],
 ['hyperthyroid','E05.0','graves','H03BB01',{},['E03.9']],
 ['bipolar','F31.7','stable','N05AN01',{},['N18.3']],
 ['dependence','F11.2','opioid','N07BC01',{},['F10.3']],
 ['migraine','G43.0','without','N02CC01',{},['I25.1']],
 ['rhinitis','J30.1','long','R01AD09',{}, {rhinitisSituation:'season'}],
 ['prostate','N40','obstruction','G04CA02',{sex:'male'},['R55']],
 ['bladder','N39.4','urge','G04BD12',{},['H40.1']],
 ['eczema','L20','flare','D07AB02',{},['A46']],
 ['psoriasis','L40.0','mild','D05AX02',{},['A46']],
 ['acne','L70.0','moderate','D10AD01',{},['L70.1'],'J01AA02'],
 ['glaucoma','H40.1','open','S01EE01',{},['H40.2']],
 ['cirrhosis','K74.6','fluid','C03DA01',{ascites:'yes'},['N18.3']],
 ['arteritis','M31.6','follow','H02AB06',{},['A46']],
 ['uti','N10','upper','J01MA02',{...courseProfile,stability:'stable',egfr:'78'},['N18.3']],
 ['pneumonia','J18.9','cap','J01CE02',{...courseProfile},{cave:'Fiktiv CAVE'}],
 ['skinInfection','A46','erysipelas','J01CE02',{...courseProfile},['L03']],
 ['airInfection','J01','sinus','J01CE02',{...courseProfile},{airInfectionSafety:'special'}],
 ['hpylori','B98.0','first','J01CA04',{...courseProfile,hpTest:'positive',giWarning:'clear'},{hpTest:'uncertain'}]
];
run(`function listProduct(atc,index=0,filter=null){
 const product=DATA.catalog.meds.find(m=>m.atc===atc&&(filter?filter(m):atc==='G02BA03'?m.name.startsWith('Mirena '):atc==='G04BE03'?m.name.startsWith('Viagra ')&&m.form.startsWith('Tablett'):atc==='A10BJ06'?m.name.startsWith('Wegovy'):atc==='C01CA24'?m.name.startsWith('EpiPen '):atc==='G03CA03'?m.form==='Depotplaster':['N05AX12','N03AF01','H02AB06'].includes(atc)?m.form==='Tablett':atc==='G03DA04'?m.form.startsWith('Kapsel'):!/^Konsentrat/.test(m.form)));
 if(!product)throw Error(atc);
 return {id:'fake'+index,atc,catalogId:product.id,name:product.name,form:product.form,reconciliation:'Avklart',schedule:atc==='G04BE03'?'Ved behov':'Fast',status:'Uendret',actualUses:{patient:{dose:'1'}},observations:{chart:{dose:'1'}}};
}
function extraListFixture([id,code,situation,atc,opts,negative,base],variation={}){
 const rule=EXTRA_LIST_RULES[id],{also=[],Place,Safety,...p}=opts;
 const profile={...p,[rule.field||id+'Situation']:situation,...(rule.plan?{[id+'ListPlan']:'active'}:{}),...(Place?{[id+'Place']:Place,[id+'Safety']:Safety}:{}),...(!Array.isArray(variation)?variation:{})};
 listFixture([],profile);
 state.diagnosisList=[code,...also,...(Array.isArray(variation)?variation:[])].map(code=>({code,system:'ICD-10',text:'Test'}));
 if(base)state.meds=[listProduct(base,1)];
}
function listStatus(id){return compared(id).map(x=>x.status).join(',')}
`);
assert.deepEqual(extraListCases.map(x=>x[0]).sort(),Array.from(run('Object.keys(EXTRA_LIST_RULES)')).sort());
for(const fixture of extraListCases){
 const [id,,,atc,,negative]=fixture,setup='extraListFixture('+JSON.stringify(fixture)+');',result="listStatus('"+id+"')";
 const badge="treatmentButtonSignal('"+id+"',treatmentCaseContext(),treatmentMedicineList())?.level";
 check(id+' button flags scoped review',setup+badge+"==='review'");
 check(id+' incomplete list is not a gap',setup+"state.lms.confirmed=false;"+badge+"!=='review'");
 check(id+' button neutral when group found',setup+"state.meds.push(listProduct('"+atc+"'));"+badge+"===undefined");
 check(id+' paused treatment requires clarification',setup+"state.meds.push({...listProduct('"+atc+"'),status:'Pausert'});"+badge+"==='clarify'");
 check(id+' blocked context stays neutral','extraListFixture('+JSON.stringify(fixture)+','+JSON.stringify(negative)+');'+badge+"===undefined");
 check(id+' scoped missing',setup+result+"==='review'");
 check(id+' marker without reconciliation',setup+"state.lms.confirmed=false;"+result+"==='pending'");
 check(id+' selected product',setup+"state.meds.push(listProduct('"+atc+"'));"+result+"==='found'");
 check(id+' paused product',setup+"state.meds.push({...listProduct('"+atc+"'),status:'Pausert'});"+result+"==='uncertain'");
 check(id+' contraindication or context','extraListFixture('+JSON.stringify(fixture)+','+JSON.stringify(negative)+');'+result+"===''");
 check(id+' pregnancy',setup+"state.profile.pregnant=true;"+result+"===''");
 check(id+' no adult age',setup+"state.profile.age='';"+result+"===''");
 for(const [label,change] of Object.entries({
  minor:"state.profile.age='17'",dialysis:"state.profile.dialysis=true",
  unstable:"state.profile.stability='unstable'",frail:"state.profile.frail=true",
  removed:"state.diagnosisList=[]",
  acuteKidney:"state.diagnosisList.push({code:'N17.9',system:'ICD-10',text:'Test'});state.profile.akiSituation='now'"
 }))check(id+' safety '+label,setup+change+';'+result+"===''");
 check(id+' unknown subtype',setup+"state.profile[EXTRA_LIST_RULES."+id+".field||'"+id+"Situation']='';"+result+"===''");
 if(run('!!EXTRA_LIST_RULES.'+id+'.plan')){
  for(const status of ['','no'])check(id+' no documented plan '+status,setup+"state.profile."+id+"ListPlan='"+status+"';"+result+"===''");
  check(id+' import plan',setup+'state=cleanImported({format:"IMM-Kompass",version:3,state},true);state.profile.'+id+"ListPlan==='active'");
 }
}
run("function matchesSiteGuide(id,site){const a=compared(id);return a.length===1&&a[0].refs.join()===AB_SITE[id][site==='hospital'?1:0]}");
function additionalCase(label,id,code){
 const fixture=extraListCases.find(r=>r[0]===id);
 check(label,'extraListFixture('+JSON.stringify(fixture)+');'+code);
}
additionalCase('local NSAID does not trigger gastroprotection','arthrosis',"state.meds=[listProduct('M02AA15')];!listStatus('arthrosis')");
additionalCase('opioids only as needed','constipation',"state.meds[0].schedule='Ved behov';!listStatus('constipation')");
additionalCase('age below STOPP scope','constipation',"state.profile.age='64';!listStatus('constipation')");
additionalCase('ulcer alarm','ulcer',"state.profile.giWarning='alarm';!listStatus('ulcer')");
additionalCase('unexplained GI bleed','ulcer',"state.diagnosisList[0].code='K25.4';!listStatus('ulcer')");
additionalCase('infusion at a long interval','boneLoss',"state.meds=[{...listProduct('M05BA08'),schedule:'Ukentlig / periodisk'}];listStatus('boneLoss')==='found'");
additionalCase('RA with immunosuppressive alternative','rheumatoid',"state.meds=[listProduct('L04AD02')];listStatus('rheumatoid')==='uncertain'");
additionalCase('axial disease only','arthritis',"state.diagnosisList[0].code='M45';!listStatus('arthritis')");
additionalCase('rectal mesalazine','ibd',"state.meds=[listProduct('A07EC02',0,m=>/^Stikkpille/.test(m.form))];listStatus('ibd')==='found'");
additionalCase('Alzheimer and acute change','dementia',"state.profile.dailyFunction='acute';!listStatus('dementia')");
additionalCase('patch recognized','dementia',"state.meds=[listProduct('N06DA03',0,m=>/^Depotplaster/.test(m.form))];listStatus('dementia')==='found'");
additionalCase('lithium not antipsychotic','psychosis',"state.meds=[listProduct('N05AN01')];listStatus('psychosis')==='uncertain'");
additionalCase('depot psychosis','psychosis',"state.meds=[{...listProduct('N05AX12',0,m=>/^Depotinjeksjon/.test(m.form)),schedule:'Ukentlig / periodisk'}];listStatus('psychosis')==='found'");
additionalCase('epinephrine ampoule not a pen','anaphylaxis',"state.meds=[listProduct('C01CA24',0,m=>m.name.startsWith('Adrenalin '))];listStatus('anaphylaxis')==='uncertain'");
additionalCase('no symptom days','hives',"state.profile.hiveDays='0';!listStatus('hives')");
additionalCase('vaginal estrogen only','menopause',"state.meds=[listProduct('G03CA03',0,m=>/^Vaginal/.test(m.form))];!listStatus('menopause')");
additionalCase('vaginal capsule not systemic protection','menopause',"state.meds.push(listProduct('G03DA04',2,m=>/^Vaginalkapsel/.test(m.form)));listStatus('menopause')==='uncertain'");
additionalCase('avoid conflating GLP1 brands','obesity',"state.meds=[listProduct('A10BJ06',0,m=>m.name.startsWith('Ozempic'))];listStatus('obesity')==='uncertain'");
additionalCase('antiplatelet does not substitute for VTE anticoagulation','vte',"state.meds=[listProduct('B01AC06')];listStatus('vte')==='review'");
additionalCase('ongoing LMWH','vte',"state.meds=[{...listProduct('B01AB05'),schedule:'Kur'}];listStatus('vte')==='found'");
additionalCase('triptan as needed','migraine',"state.meds=[{...listProduct('N02CC01'),schedule:'Ved behov'}];listStatus('migraine')==='found'");
additionalCase('different indication cannot confirm treatment','depression',"state.meds=[{...listProduct('N06AB06'),diagnosisSystem:'ICD-10',diagnosisCode:'F41.0'}];listStatus('depression')==='uncertain'");
additionalCase('invalid plan ignored after import','depression',"state.profile.depressionListPlan='unknown';state=cleanImported({format:'IMM-Kompass',version:3,state},true);state.profile.depressionListPlan===''&&!listStatus('depression')");
additionalCase('previous format without plan','depression',"delete state.profile.depressionListPlan;state=cleanImported({format:'IMM-Kompass',version:3,state},true);!listStatus('depression')");
additionalCase('unrelated statin does not count for ADHD','adhd',"state.meds=[listProduct('C10AA05')];listStatus('adhd')==='review'");
additionalCase('no acne combination check with paused antibiotic','acne',"state.meds[0].status='Pausert';!listStatus('acne')");
additionalCase('no weight-only alert','obesity',"state.profile.obesityListPlan='';state.profile.weight='130';!listStatus('obesity')");
additionalCase('transplant crisis','transplant',"state.profile.transplantSituation='ill';!listStatus('transplant')");
additionalCase('asymptomatic bacteriuria','uti',"state.profile.utiSituation='asb';!listStatus('uti')");
additionalCase('H pylori test alone','hpylori',"state.profile.hpyloriSituation='test';!listStatus('hpylori')");
additionalCase('no antibiotic alert for common cold','airInfection',"state.profile.airInfectionSituation='viral';!listStatus('airInfection')");
additionalCase('primary care does not cover hospital pneumonia','pneumonia',"state.profile.pneumoniaSituation='hap';!listStatus('pneumonia')");
additionalCase('hospital pneumonia direct source','pneumonia',"Object.assign(state.profile,{pneumoniaPlace:'hospital',pneumoniaSituation:'hap'});compared('pneumonia')[0].refs.join()==='abHAP'");
additionalCase('methenamine not curative antibiotic','uti',"state.meds=[listProduct('J01XX05')];listStatus('uti')==='uncertain'");
for(const id of ['uti','pneumonia','airInfection','skinInfection','hpylori']){
 additionalCase(id+' hospital only',id,"state.profile."+id+"Place='hospital';matchesSiteGuide('"+id+"','hospital')");
 additionalCase(id+' unconfirmed site',id,"state.profile."+id+"Place='';!listStatus('"+id+"')");
 additionalCase(id+' severe infection',id,"state.profile."+id+"Safety='acute';!listStatus('"+id+"')");
 additionalCase(id+' other possible antibiotic use',id,"state.meds=[{...listProduct('J01CE02'),diagnosisSystem:'ICD-10',diagnosisCode:'J00',schedule:'Kur'}];listStatus('"+id+"')==='uncertain'");
}
const matrix=run(`(()=>{
 const ids={'heart-failure':'hf','type-2-diabetes':'diabetes'};
 const topics=TREATMENT_OVERVIEWS.map(o=>{
 const g=DIAGNOSIS_MEASUREMENTS.find(x=>x.id===(ids[o.id]||o.id));
 const {id,rows}=o;
 const refs=[...new Set([...o.sources,...(o.combined||TREATMENT_SHARED_HF_DIABETES).sources,...rows.flatMap(r=>r.sources)])];
 const issues=[];
 function check(ok,item){if(!ok)issues.push(item);}
 check(treatmentOverviewHtml(id).includes('data-overview-id='),'overview');
 check(refs.every(k=>TREATMENT_OVERVIEW_SOURCES[k]?.url?.startsWith('https://')),'sources');
 check(rows.every(r=>r.group&&r.examples&&r.sources.length),'rows');
 check(g.fields.every(f=>f&&f[0]&&f[1]),'fields');
 const codes=g.icd.filter(k=>lrpSignalDiagnosisCodes.has('ICD-10:'+k));
 const icpc=DATA.catalog.diagnoses.filter(([s,k,t])=>s==='ICPC-2'&&g.icpc.includes(k)&&measurementTopicMatches({system:s,code:k,text:t},g));
 if(g.icd.length)check(codes.length===g.icd.length,'icd '+g.icd.filter(x=>!codes.includes(x)));
 if(g.icpc.length)check(g.icpc.every(x=>icpc.some(r=>r[1]===x)),'icpc');
 const attempts=[];
 {
 const d=code=>({system:'ICD-10',code,text:'Test'});
 for(const b of (g.branches||[{id:''}]))for(const add of [[],['E11.9','I50.9','I10','N18.3'],['I50.9','E11.9','I10','N18.3']]){
 state=blank();Object.assign(state.profile,{age:id==='childCare'?'12':'65',frail:id==='frailty'||id==='deprescribing',endOfLife:id==='palliation'?'yes':'',...(g.key?{[g.key]:b.id}:{}),...(g.place?{[g.id+'Place']:'primary',[g.id+'Safety']:'ordinary'}:{})});
 state.diagnosisList=[...new Set([b.only?.find(k=>codes.includes(k))||codes[0],...add])].filter(Boolean).map(d);
 const before=JSON.stringify(state);
 const {rows:rr,html}=treatmentListReview(id);
 check(treatmentButtonSignal(id,treatmentCaseContext(),treatmentMedicineList())?.level!=='review','unconfirmed button '+id);
 check(html.includes("data-list-inventory")&&!html.includes("Ikke funnet i samstemt liste"),"inventory "+id);
 const render=patientBackground();
 const a=measurementGroups().includes(g),unique=g.fields.every(f=>render.split('data-bind="profile.'+f[0]+'"').length===2);
 if(!a||!unique||!rr.length||rr.some(r=>r.sources.some(k=>!TREATMENT_OVERVIEW_SOURCES[k]))||before!==JSON.stringify(state))issues.push([b.id,add.length,a,unique,rr.length]);
 attempts.push(rr.map(r=>r.title).join('|'));
 }
 check(attempts.every((r,i)=>i%3!==2||r===attempts[i-1]),'order');
 }
 return {id,issues,cases:attempts.length};
 });
 return topics
})()`);
for(const topic of matrix){
 assert.ok(topic.cases>0,topic.id);
 assert.equal(topic.issues.length,0,topic.id+' '+JSON.stringify(topic.issues.slice(0,3)));
}
// Check an explicit diagnosis link and an unrelated product in every coded topic.
// Care contexts without diagnosis codes instead cover the whole medicine list.
check('same R05 from another system cannot confirm diagnosis',`listFixture(['R05'],{},['C10AA05']);Object.assign(state.meds[0],{diagnosisSystem:'ICPC-2',diagnosisCode:'R05'});!listPanel('cough').includes('Registrert diagnosekode')`);
// Verify representative alternatives against this build's product catalog.
for(const [id,atc,prefix,expected] of [
 ['boneLoss','M05BX05','Crysvita','uncertain'],['boneLoss','M05BX06','Evenity','found'],
 ['boneLoss','M05BX04','Xgeva','uncertain'],['boneLoss','M05BX04','Prolia','found'],
 ['boneLoss','M05BA08','Zometa','uncertain'],['constipation','A06AB58','Citrafleet','uncertain'],
 ['constipation','A06AD17','Phosphoral','uncertain'],['constipation','A06AD65','Movicol','found'],
 ['menopause','G02BA03','Jaydess','uncertain'],['menopause','G02BA03','Mirena','uncertain'],
 ['menopause','G03DB08','Dienogest','uncertain'],['acne','D10AD51','Zalna','uncertain'],
 ['rheumatoid','L04AK01','Arava','found'],['rheumatoid','L04AC05','Stelara','uncertain'],
 ['cirrhosis','C03EA01','Co-amilozide','uncertain']
])additionalCase(id+' '+prefix,id,"state.meds.push(listProduct('"+atc+"',3,m=>m.name.startsWith('"+prefix+"')));listStatus('"+id+"')==='"+expected+"'");
additionalCase('two infections without a linked indication','pneumonia',"state.diagnosisList.push({code:'N10',system:'ICD-10',text:'Test'});state.meds=[listProduct('J01CE02')];listStatus('pneumonia')==='uncertain'");
check('do not infer epilepsy treatment from another indication',`listFixture(['G40.1','G50.0'],{epilepsySituation:'focal'},['N03AF01']);Object.assign(state.meds[0],{diagnosisSystem:'ICD-10',diagnosisCode:'G50.0'});listStatus('epilepsy')==='uncertain'`);
check('HF explicit indication still works',`listFixture(['I50.9'],{hfCourse:'stable',lvef:'30'},['C03DA01']);Object.assign(state.meds[0],{diagnosisSystem:'ICD-10',diagnosisCode:'I50.9'});summaryOf('heart-failure').includes('mra=found')`);
check('Parkinson transdermal product',`listFixture(['G20'],{parkinsonSituation:'early'});state.meds=[listProduct('N04BC09')];listStatus('parkinson')==='found'`);

for(const row of extraListCases){
 const id=row[0];
 if(!run('!!EXTRA_LIST_RULES.'+id+'.plan'))continue;
 const setup='extraListFixture('+JSON.stringify(row)+');',key='state.profile.'+id+'ListPlan';
 check(id+' unknown plan offers review only',setup+key+"='';listPanel('"+id+"').includes('data-plan-question')&&!listPanel('"+id+"').includes('data-level=\"gap\"')");
 check(id+' declined plan stays quiet',setup+key+"='no';!listPanel('"+id+"').includes('data-plan-question')");
 check(id+' actual plan missing',setup+"listPanel('"+id+"').includes('data-level=\"gap\"')");
 check(id+' pending never escalates',setup+"state.lms.confirmed=false;listPanel('"+id+"').includes('data-level=\"unknown\"')");
}
check('specific field when context missing',`listFixture(['F32.1'],{});listPanel('depression').includes('Utilstrekkelig grunnlag')`);
check('class choice without a plan is advisory',`listFixture(['I50.9'],{hfCourse:'stable',lvef:'35'});listPanel('heart-failure').includes('Bør vurderes')&&!listPanel('heart-failure').includes('data-level="gap"')`);

const cardiorenal={ckdPhase:'stable',dmCourse:'stable',stability:'stable',egfr:'35'};
for(const topic of ['type-2-diabetes','ckd']){
 compareCase(topic+' shared renal indication',topic,['N18.3','E11.9'],cardiorenal,['A10BK03'],'sglt=found');
 compareCase(topic+' cardiorenal 20',topic,['N18.4','E11.9'],{...cardiorenal,egfr:'20'},[],'sglt=review');
 for(const [codes,p] of [
  [['E11.9','N18.4'],{egfr:'19'}],[['E10','N18.3'],{}],[['E11','E10','N18.3'],{}],
  [['N18.4','E11.9'],{}],[['E11.9','N18.3'],{ckdPhase:'fall'}],[['E11.9','N18.3'],{stability:''}],
  [['N18.3','E11.9','N17.9'],{}],[['E11.9','N18.3','I95.1'],{}],[['N18.3','E11.9'],{egfr:''}]
 ])compareCase('avoid renal inference '+topic+JSON.stringify(p),topic,codes,{...cardiorenal,...p},[],'');
}
compareCase('preserved EF documented',hf,['I50.9'],{hfCourse:'stable',hfHistory:'preserved',lvef:'55'},[],'sglt=review');
compareCase('preserved EF unconfirmed',hf,['I50.9'],{hfCourse:'stable',lvef:'55'},[],'');
compareCase('different stable EF',hf,['I50.9'],{hfCourse:'stable',lvef:'42',hfHistory:'other'},[],'sglt=review');
compareCase('hyperkalemia',hf,['I50.9'],{...stableHF,potassium:'5.4'},[],'raas=uncertain beta=review mra=uncertain sglt=review');
compareCase('asthma and HF',hf,['J45','I50.9'],stableHF,[],'raas=review beta=uncertain mra=review sglt=review');
check('mutual indication once only',`listFixture(['I50.9','E11.9','N18.3'],{lvef:'36',hfCourse:'stable',dmCourse:'stable',stability:'stable',egfr:'48',ckdPhase:'stable'},['A10BK01']);summaryOf('type-2-diabetes')==='sglt=found'&&listPanel('type-2-diabetes').includes('Hjertesvikt og nyresykdom')`);
check('orthostasis prompts individualized assessment',`listFixture(['I10','I95.1'],{htCourse:'stable'});caseText('hypertension').includes('Blodtrykksmål ved svimmelhet')`);
check('fall and dementia assessment',`listFixture(['G30.9','F32.1'],{});caseText('dementia').includes('samlet antikolinerg')`);
check('target and matching follow-up',`listFixture(['E11.9'],{dmCourse:'stable',dmDrugNeed:'yes',stability:'stable',egfr:'78',hba1c:'73',hba1cGoal:'53'},['A10BA02']);state.profile.hba1cConfirmed=targetFingerprint('hba1c');listPanel('type-2-diabetes').includes('over valgt målverdi')&&listPanel('type-2-diabetes').includes('data-treatment-labs')`);
check('changed value requires confirmation',`state.profile.hba1c='64';!listPanel('type-2-diabetes').includes('over valgt målverdi')&&listPanel('type-2-diabetes').includes('må bekreftes')`);
check('paused drug removes follow-up',`state.meds[0].status='Pausert';!listPanel('type-2-diabetes').includes('data-treatment-labs')`);
check('shared labs once',`listFixture(['I25.1'],{corCourse:'stable',corMechanism:'plaque',ldl:'2.0',ldlGoal:'secondary-hd'},['C10AA05','C10AA05']);state.profile.ldlConfirmed=targetFingerprint('ldl');listPanel('coronary').includes('ikke under valgt mål')&&listPanel('coronary').split('Følg lipidrespons').length===2`);
additionalCase('active nitrate despite negative field','erection',"state.meds=[listProduct('C01DA02')];!listStatus('erection')");
additionalCase('riociguat','erection',"state.meds=[listProduct('C02KX05')];!listStatus('erection')");
additionalCase('wrong form and indication','erection',"state.meds=[listProduct('G04BE03',2,m=>m.name.startsWith('Revatio'))];listStatus('erection')==='uncertain'");
additionalCase('no routine assumption from liver flag','liverCare',"state.diagnosisList=[];state.profile.liver=true;!listStatus('liverCare')");
additionalCase('different intrauterine device','heavyPeriods',"state.meds=[listProduct('G02BA03',2,m=>m.name.startsWith('Jaydess'))];listStatus('heavyPeriods')==='uncertain'");
// End-to-end patient scenarios in both registration orders. Clinical output is read-only.
const journeys=[
 ['cardiorenal',['I50.9','E11.9','N18.3','I10'],{...albumin33,hfCourse:'stable',lvef:'34'},['C09AA05','C07AB07','A10BK03'],['heart-failure','type-2-diabetes','ckd'],"summaryOf('heart-failure')==='raas=found beta=found mra=review sglt=found'&&summaryOf('ckd')==='sglt=found'"],
 ['ischemia',['I48.0','I25.1'],{age:'78',afCourse:'parox',afState:'stable',afValve:'neither',afBleed:'none',corCourse:'stable',corMechanism:'plaque'},['B01AC06','C10AA05'],['af','coronary'],"summaryOf('af')==='anticoagulant=review'&&summaryOf('coronary')==='statin=found'&&caseText('coronary').includes('antitrombotisk plan')"],
 ['airways',['J44.9','J45','I50.9'],{...stableHF,asPhase:'stable',copdPhase:'stable',copdSymptoms:'daily'},['R03AK07'],['asthma','copd','heart-failure'],"summaryOf('asthma')==='ics=found'&&!summaryOf('copd')&&summaryOf('heart-failure').includes('beta=uncertain')"],
 ['bone',['M80','N18.3'],{...cardiorenal,boneLossSituation:'fracture'},['H02AB06'],['boneLoss','ckd'],"!summaryOf('boneLoss')&&!summaryOf('ckd')"],
 ['cognition',['G30.9','R29.6','F32.1'],{age:'82',dailyFunction:'stable',dementiaSituation:'alzheimer',moodPhase:'moderate',moodRisk:'reviewed'},['N06DA02'],['dementia','falls','depression'],"summaryOf('dementia')==='dementia=found'&&!summaryOf('depression')&&caseText('falls').includes('antikolinerg')"],
 ['orthostasis',['I95.1','N18.3','I10','E11.9'],{...albumin33,age:'79'},['C10AA05'],['hypertension','ckd','orthostatic'],"!summaryOf('hypertension')&&!summaryOf('ckd')&&caseText('hypertension').includes('toleranse')"],
 ['hypoxia',['J18.9','J44.9','E11.9'],{pneumoniaSituation:'cap',pneumoniaPlace:'primary',pneumoniaSafety:'ordinary',pneumoniaListPlan:'active',...lung33,saturation:'89'},[],['pneumonia','copd'],"!summaryOf('pneumonia')&&!summaryOf('copd')"],
 ['volume loss',['I50.9','E11.9','E86'],{...stableHF,...confirmedDm,dehydrationSituation:'now'},['A10BD15'],['heart-failure','type-2-diabetes'],"!summaryOf('heart-failure')&&!summaryOf('type-2-diabetes')"]
];
for(const [label,codes,profile,atcs,topics,assertion] of journeys){
 for(const order of [codes,[...codes].reverse()]){
  const setup="listFixture("+JSON.stringify(order)+","+JSON.stringify(profile)+","+JSON.stringify(atcs)+");"+
   (label==='ischemia'?"Object.assign(state.chaReview,{clinicalAF:'yes',heartFailure:'no',hypertension:'no',stroke:'no',diabetes:'no',vascular:'yes'});":'');
  check(label+' combined '+order.join(' '),setup+assertion);
  check(label+' sources, no mutation or leakage '+order.join(' '),setup+`(()=>{
   const before=JSON.stringify(state);
   const ok=${JSON.stringify(topics)}.every(id=>{
    const review=treatmentListReview(id);
    return review.rows.length&&!review.html.includes('undefined')&&!treatmentOverviewHtml(id).includes('data-list-inventory')
      &&review.comparison.every(row=>row.refs.length&&row.refs.every(k=>TREATMENT_OVERVIEW_SOURCES[k]?.url.startsWith('https://')));
   });
   return ok&&before===JSON.stringify(state)&&!state.lrps.length;
  })()`);
 }
}
// Keep symptom, acute care and context-only topics free from automatic absence claims.
const manualTopics=[
 'dyspepsia','diarrhea','celiac','gastroenteritis','nausea','dysphagia',
 'insomnia','contraception',
 'aki','sodiumLow','highPotassium','lowPotassium','calciumDisorder','magnesiumDisorder','phosphateDisorder','sodiumHigh','acidBase',
 'acuteCor','acuteHeart','septic','glucoseCrisis','hypoglycemia','volumeShock','pumpShock','neutropenia',
 'dehydration','fluidExcess','edema','weightGain',
 'oncology','palliation',
 'pregnancy','nursing','childCare','frailty','deprescribing',
 'dizziness','orthostatic','cough','weightLoss','appetite','dyspnea','falls','syncope','fatigue'
];
for(const id of manualTopics){
 const choices=run("TREATMENT_CONTEXT_FIELDS['"+id+"']?.find(x=>x[0]==='"+id+"Situation')?.[2]?.map(t=>t[0])||[]");
 for(const choice of ['',...choices]){
  const profile={age:id==='childCare'?'12':'65',frail:['frailty','deprescribing'].includes(id),endOfLife:id==='palliation'?'yes':'',[id+'Situation']:choice};
  check(id+' manual review '+choice,`(()=>{
   const g=DIAGNOSIS_MEASUREMENTS.find(t=>t.id==='${id}');
   listFixture([],${JSON.stringify(profile)},['C10AA05']);
   if(g.icd.length)state.diagnosisList=[{system:'ICD-10',code:g.icd[0],text:'Test'}];
   return !compared('${id}').length;
  })()`);
 }
}
const listCoverage=run(`(()=>{
 const counts={coded:0,care:0,fest:0};
 for(const o of TREATMENT_OVERVIEWS){
  const {id}=o;
  const g=DIAGNOSIS_MEASUREMENTS.find(x=>x.id===({'heart-failure':'hf','type-2-diabetes':'diabetes'}[id]||id));
  const p={age:id==='childCare'?'12':'65',frail:['frailty','deprescribing'].includes(id),endOfLife:id==='palliation'?'yes':''};
  listFixture([],p,['C10AA05']);
  if(!g.icd.length){
   if(!listPanel(id).includes('data-context-list'))throw Error('missing context inventory '+id);
   counts.care++;continue;
  }
  const d={system:'ICD-10',code:g.icd[0],text:'Test'};
  state.diagnosisList=[d];
  const m=state.meds[0];
  Object.assign(m,{diagnosisCode:'Z00.0',diagnosisSystem:'ICD-10'});
  if(!listPanel(id).includes('data-list-inventory')||listPanel(id).includes('Registrert diagnosekode'))throw Error('unrelated '+id);
  m.diagnosisCode=d.code;
  if(!listPanel(id).includes('Registrert diagnosekode'))throw Error('explicit match '+id);
  counts.coded++;
  const terms=TOPIC_FEST_USES[id];
  if(!terms)continue;
  const product=DATA.catalog.meds.find(m=>terms.some(([k])=>m.uses?.includes(k)));
  state.meds=[{...m,catalogId:product.id,name:product.name,form:product.form,atc:product.atc,diagnosisCode:''}];
  if(!listPanel(id).includes('Koblinger i listen'))throw Error('use not shown '+id);
  counts.fest++;
 }
 return counts;
})()`);
assert.equal(listCoverage.coded+listCoverage.care,matrix.length);
assert.equal(listCoverage.fest,run('Object.keys(TOPIC_FEST_USES).length'));
console.log('List review coverage',listCoverage);
console.log('Overview matrix: '+matrix.length+' topics / '+matrix.reduce((n,t)=>n+t.cases,0)+' renders.');
check('all topics retain scope, branches and source access',`TREATMENT_OVERVIEWS.every(o=>{
 const h=treatmentOverviewHtml(o.id);
 return h.includes('care-branches')&&h.includes(esc(o.scope))&&o.rows.every(r=>h.includes(esc(r.group))&&h.includes(esc(r.examples))&&r.sources.every(s=>h.includes(esc(TREATMENT_OVERVIEW_SOURCES[s].url))));
})`);
check('each general overview shows every choice before opening notes',`TREATMENT_OVERVIEWS.every(o=>{
 const html=treatmentOverviewHtml(o.id),top=html.split('<details class="path-notes">')[0];
 return html.includes('path-notes')&&(['asthma','copd'].includes(o.id)?top.includes('<details class="treatment-card" open'):top.split('data-path-row=').length-1===o.rows.length&&o.rows.every(r=>top.includes(esc(r.group))&&(BRANCH_STEPS[r.id]?BRANCH_STEPS[r.id].every(t=>top.includes(esc(t))):top.includes(esc(r.examples)))&&top.includes('data-path-row="'+r.id+'"')));
})`);
check('hypertension separates indication from escalation',`(()=>{
 const h=treatmentOverviewHtml('hypertension');
 return h.indexOf('Vanlige førstevalg')<h.indexOf('Kombinasjon ved behov')&&h.includes('ACE-hemmer og ARB skal ikke kombineres')&&h.includes('Mulig resistent')&&h.includes('side-path')&&h.indexOf('Egen indikasjon')<h.indexOf('ht-beta');
})()`);
check('urgent presentations first and no artificial escalation',`['epilepsy','glaucoma','stroke'].every(id=>{
 const h=treatmentOverviewHtml(id);
 return h.includes('urgent-path')&&h.indexOf('urgent-path')<h.indexOf('side-path')&&!h.includes('next-path');
})`);
check('bipolar crisis outside the treatment sequence',`(()=>{
 const h=treatmentOverviewHtml('bipolar');
 return h.includes('urgent-path')&&h.indexOf('bipolar-danger')<h.indexOf('bipolar-mania')&&h.includes('1 · Velg etter fase')&&!h.includes('1 · Akutt fare');
})()`);
check('separate active and historical events',`['aki','highPotassium','acidBase','volumeShock','hypoglycemia'].every(id=>{
 const h=treatmentOverviewHtml(id);
 return h.includes('Under behandling')&&h.includes('Etter hendelsen')&&!h.includes('next-path');
})`);
check('no orphaned stages or subtypes',`Object.keys(GENERAL_ESCALATION).every(id=>treatmentOverview(id)&&generalStages(treatmentOverview(id)).filter(s=>!s[3]).length>=2)&&Object.keys(BRANCH_STEPS).every(id=>TREATMENT_OVERVIEWS.some(o=>o.rows.some(r=>r.id===id)))`);
check('acute exceptions have no step number and HFrEF groups stay together',`(()=>{
 const h=treatmentOverviewHtml('migraine'),hf=treatmentOverviewHtml('heart-failure');
 return h.includes('1 · Kjent migrene')&&h.includes('3 · Ved betydelig')&&!h.includes('1 · Nye nevrologiske')&&hf.indexOf('hf-sglt2')<hf.indexOf('data-path-step="1"')&&hf.indexOf('hf-diuretic')>hf.indexOf('data-path-step="1"');
})()`);
check('subtype ladders stay in scope',`(()=>{
 const e=treatmentOverviewHtml('epilepsy').split('data-path-row="epilepsy-general"'),u=treatmentOverviewHtml('hives');
 return e[0].includes('det andre som monoterapi')&&!e[1].includes('det andre som monoterapi')&&u.indexOf('omalizumab')>u.indexOf('hives-chronic')&&u.includes('xolair-novartis');
})()`);
check('each branch has a source and references are reachable',`Object.entries(PATH_REFERENCES).every(([id,[url,title]])=>{
 const o=TREATMENT_OVERVIEWS.find(o=>o.rows.some(r=>r.id===id));
 return BRANCH_STEPS[id]&&o&&url.startsWith("https://")&&title&&treatmentOverviewHtml(o.id).includes(esc(url));
})&&Object.keys(BRANCH_STEPS).every(id=>TREATMENT_OVERVIEWS.some(o=>o.rows.some(r=>r.id===id&&r.sources.length)))`);
check('independent stroke pathways and emergency first',`(()=>{
 const h=treatmentOverviewHtml("stroke").split('path-notes')[0],sections=h.split('data-path-row="stroke-af"');
 return h.indexOf("Ring 113")<h.indexOf("NIHSS")&&sections[0].includes("21 dager")&&sections[1].includes("antikoagulasjon")&&!sections[1].includes("21 dager");
})()`);
check('urgent cases remain outside escalation even with a subtype plan',`["arteritis","adrenalCare","oncology","cirrhosis","neutropenia","dizziness","falls"].every(id=>{
 const h=treatmentOverviewHtml(id);return h.includes("urgent-path")&&h.includes("branch-steps")&&h.indexOf("urgent-path")<h.indexOf("branch-steps");
})`);
check('conditional treatment is not a default',`treatmentOverviewHtml("orthostatic").includes("autonom dysfunksjon")&&!treatmentOverviewHtml("dizziness").includes("midodrin")&&treatmentOverviewHtml("hypertension").includes("Fagkilder for trinnet")`);
check('dynamic comparison keeps uncertain and found separate',`(()=>{
 const checks=['found','pending','uncertain','review','conflict'].map(status=>({status,title:'Fiktiv',advice:'Avklar',names:[],refs:[]}));
 const h=therapyComparisonHtml(checks);
 return h.includes('therapy-branches')&&checks.every(r=>h.includes('data-therapy-status="'+r.status+'"'))&&h.includes('Samstemming gjenstår')&&h.includes('Motstridende opplysninger');
})()`);
// Check the rendered placement as well as the comparison engine, including safety gates.
run(`function ladderFixture(codes,p={},atcs=[]){
 listFixture(codes,{copdPhase:'stable',copdTherapy:'initial',copdSymptoms:'occasional',copdHospital:'0',copdModerate:'0',...p},atcs);
 const before=JSON.stringify(state),review=treatmentListReview('copd');
 const h=caseLadder('copd',review);
 if(before!==JSON.stringify(state))throw Error('Ladder mutated case');
 return h?Math.max(0,h.split('<li>').findIndex(x=>x.includes('data-step-marked'))):-1;
}`);
for(const [name,codes,p,step,atcs=[]] of [
 ['occasional',['J44.9'],{},1],
 ['daily',['J44.9'],{copdSymptoms:'daily'},2],
 ['frequent',['R95'],{copdModerate:'2'},2],
 ['admission',['J44'],{copdHospital:'1'},2],
 ['missing history',['J44'],{copdHospital:''},0],
 ['no regimen',['J44'],{copdTherapy:''},0],
 ['combination unspecified',['J44'],{copdTherapy:'ics'},0],
 ['reported single',['J44'],{copdTherapy:'one',copdSymptoms:'daily'},2,['R03BB04']],
 ['reported dual',['J44'],{copdTherapy:'dual'},3],
 ['conflict',['J44'],{copdSymptoms:'daily'},0,['R03BB04']],
 ['asthma',['J44','J45'],{},-1],
 ['emphysema only',['J43'],{},-1],
 ['acute code',['J44.1'],{},-1],
 ['recent exacerbation',['J44'],{copdPhase:'post'},-1],
 ['unconfirmed',['J44'],{copdPhase:'suspected'},-1],
 ['low saturation',['J44'],{saturation:'91'},-1],
 ['invalid saturation',['J44'],{saturation:'110'},-1],
 ['child',['J44'],{age:'16'},-1],
 ['unknown age',['J44'],{age:''},-1],
 ['frailty',['J44'],{frail:true},-1],
 ['acute heart failure',['I50','J44'],{hfCourse:'acute'},-1]
])check('COPD steps '+name,`ladderFixture(${JSON.stringify(codes)},${JSON.stringify(p)},${JSON.stringify(atcs)})===${step}`);
check('general guidance does not borrow a marked step',`(()=>{
 ladderFixture(['J44.9']);const h=treatmentOverviewHtml('copd');
 return h.includes('airway-ladder')&&!h.includes('data-step-marked')&&h.includes(TREATMENT_OVERVIEW_SOURCES.copdNo.url)&&!treatmentOverviewHtml('heart-failure').includes('airway-ladder');
})()`);
check('only current findings for matched medicine IDs, excluding existing links',`(()=>{
 listFixture(['E11'],{dmCourse:'stable',dmDrugNeed:'yes',stability:'stable',egfr:'45'},['A10BA02','M01AE01']);
 const checks=compared('type-2-diabetes'),before=JSON.stringify(state);
 const linked=treatmentMedicineControls(checks,[]);
 if(!linked.length||linked.some(c=>c.mode!=='finding'||!c.medIds.includes('rx0'))||before!==JSON.stringify(state))return false;
 if(treatmentMedicineControls(checks,linked).length||treatmentMedicineControls(checks.map(r=>({...r,status:'uncertain'})),[]).length)return false;
 const first=linked[0];saveControlReview(first.key,'reviewed','Fiktiv');
 return !treatmentMedicineControls(checks,[]).some(c=>c.key===first.key);
})()`);
for(const [name,codes,p,expected] of [
 ['MART',['J45'],{},true],['AIR',['J45'],{asRegimen:'air'},true],['missing',['J45'],{asRegimen:''},false],
 ['other track',['J45'],{asRegimen:'regular'},false],['acute',['J45'],{asPhase:'acute'},false],
 ['overlap',['J45','J44'],{},false],['SABA only',['J45'],{asRegimen:'saba'},false]
])check('Asthma steps '+name,`(()=>{
 caseFixture(${JSON.stringify(codes)},{asPhase:'stable',asRegimen:'mart',...${JSON.stringify(p)}});
 const h=caseLadder('asthma',treatmentListReview('asthma'));
 return !!h===${expected}&&!h.includes('data-step-marked')&&(!h||h.includes(TREATMENT_OVERVIEW_SOURCES.gina.url));
})()`);
console.log('Treatment overviews: '+checks+' checks passed.');
