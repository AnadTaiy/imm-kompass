const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const DATA=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8'));
for(const [k,f] of [['catalog','catalog/catalog.json'],['clinical','clinical-rules.json'],['natural','natural-products.json']])DATA[k]=JSON.parse(fs.readFileSync(__dirname+'/'+f,'utf8'));
DATA.older.translations={...JSON.parse(fs.readFileSync(__dirname+'/start-nb.json','utf8')),...JSON.parse(fs.readFileSync(__dirname+'/stopp-nb.json','utf8'))};DATA.older.parameters=JSON.parse(fs.readFileSync(__dirname+'/criteria-parameters.json','utf8'));
const context={DATA,URL,URLSearchParams,console,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},location:{href:'http://localhost/',search:''},localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:{dataset:{}}},window:{addEventListener(){}}};vm.createContext(context);
let app=JSON.parse(fs.readFileSync(__dirname+'/app-files.json','utf8')).map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');vm.runInContext(app.slice(0,app.lastIndexOf("if(resourceOnly){page='library'")),context);context.IMMCalc=context.window.IMMCalc;context.IMMDose=context.window.IMMDose;
const run=s=>vm.runInContext(s,context);let checks=0;
function check(name,s){assert.equal(run(s),true,name);checks++;}
// A first search may arrive before any idle callback, between batches, or after completion.
const probes=['dia','diab','diabetes type 2','ødem','hypertensjon','hjertesvikt','pneumoni','brudd','astma','åre','blå','zzzikkefinnes'];
function diagnosticHits(){
 run('diagnosisQueryCache.clear()');
 return probes.map(q=>run('diagnosisSearch('+JSON.stringify(q)+',Infinity).map(x=>x.i).join(",")'));
}
run("diagnosisSearch('dia',1,'ICD-10')");
const coldHits=diagnosticHits();
run('prepareDiagnoses(3107);diagnosisPrefixHits=null');
assert.deepEqual(diagnosticHits(),coldHits,'partially built search gives identical matches and order');
run('prepareDiagnoses()');
assert.deepEqual(diagnosticHits(),coldHits,'complete index gives identical matches and order');
checks+=2;
run(`state=blank();state.profile.age='78';state.diagnosisList=[{text:'Lokalisert ødem',system:'ICD-10',code:'R60.0'},{text:'Essensiell hypertensjon (HT)',system:'ICD-10',code:'I10'},{text:'Diaré',system:'ICD-10',code:'R19.7'},{text:'Tørrhoste',system:'',code:''},{text:'Urininkontinens',system:'ICD-10',code:'R32'}];var norvasc=DATA.catalog.meds.find(m=>m.atc==='C08CA01'&&m.uses.length);`);
check('amlodipine does not inherit edema from patient background',`indicationOptions(norvasc,'').every(x=>x.origin==='product'&&!/ødem/i.test(x.text))`);

const catalogBefore=JSON.stringify(DATA.catalog.diagnoses);
check('current ICPC parent on a precise 2B search',"diagnosisSearch('A041.0001',10,'ICPC-2')[0].d[1]==='A041'");
check('ME term no longer belongs to A04',"diagnosisSearch('myalgisk encefalomyelopati',Infinity,'ICPC-2').every(x=>x.d[1]==='A041')");
check('ICD 2027 expression',"diagnosisSearch('hornhinnetørrhet',Infinity,'ICD-10').some(x=>x.d[1]==='E50.2')");
check('broad edema starts with a general code',"diagnosisSearch('ødem')[0].d[1]==='R60'");
check('unspecified edema precedes organ-specific diagnoses',"diagnosisSearch('ødem').findIndex(x=>x.d[1]==='R60.9')<diagnosisSearch('ødem',Infinity).findIndex(x=>x.d[1]==='G93.6')");
check('general heart failure precedes hypertensive disease',"diagnosisSearch('hjertesvikt').slice(0,4).every(x=>['I50','I50.9','K77'].includes(x.d[1]))");
check('type 2 has general entries before complications',"diagnosisSearch('diabetes type 2').slice(0,3).every(x=>['E11','T90'].includes(x.d[1])&&!/komplik/.test(x.d[2]))");
check('clinical number cannot match a code digit',"diagnosisSearch('diabetes type 2',Infinity).every(x=>!/type 1/.test(x.d[2]))");
check('specific diabetes query excludes other types',"diagnosisSearch('diabetes type 2 med nyrekomplikasjon',Infinity).every(x=>/type 2/.test(x.d[2])&&/nyrekomplikasjon/.test(x.d[2]))");
check('type 1 remains searchable',"diagnosisSearch('diabetes type 1',Infinity).some(x=>x.d[1]==='E10')&&diagnosisSearch('diabetes type 1',Infinity).every(x=>!/type 2/.test(x.d[2]))");
check('general hypertension is early',"diagnosisSearch('hypertensjon').slice(0,3).some(x=>x.d[1]==='I10')");
check('specific pulmonary edema stays specific',"diagnosisSearch('lungeødem')[0].d[1]==='J81'&&!diagnosisSearch('lungeødem',Infinity).some(x=>x.d[1]==='R60')");
check('localized edema is not replaced by unspecified edema',"diagnosisSearch('lokalisert ødem')[0].d[1]==='R60.0'");
check('asthma includes both code systems',"['ICD-10','ICPC-2'].every(s=>diagnosisSearch('astma',Infinity).some(x=>x.d[0]===s))");
check('abbreviation prioritizes parent entries',"diagnosisSearch('DM2').slice(0,2).every(x=>['E11','T90'].includes(x.d[1]))");
check('exact and compact code retain priority',"['I50.9','I509'].every(q=>diagnosisSearch(q)[0].d[1]==='I50.9')");
check('extended ICPC ID keeps the parent code',"diagnosisSearch('T90.0003')[0].d[1]==='T90'&&diagnosisSearch('T900003')[0].d[3].includes('T90.0003')");
check('explicit system respected even for colliding codes',"diagnosisSearch('R60',20,'ICPC-2').every(x=>x.d[0]==='ICPC-2')&&diagnosisSearch('R60',20,'ICD-10')[0].d[0]==='ICD-10'");
check('category reporting caveat preserved',"diagnosisHint(diagnosisSearch('R60',20,'ICD-10')[0].d).includes('velg underkode ved rapportering')");
check('short unknown and blank queries remain safe',"diagnosisSearch('').length===0&&diagnosisSearch('ø').length===0&&diagnosisSearch('zzunknown diagnosis').length===0");
check('pagination preserves all edema candidates',"diagnosisSearch('ødem',Infinity).length===indexedDiagnoses.filter(x=>x.search.includes('odem')).length&&diagnosisSearch('ødem',40).length>diagnosisSearch('ødem').length");
check('result identity and original index retained',"diagnosisSearch('ødem',Infinity).every(x=>DATA.catalog.diagnoses[x.i]===x.d)");
check('manual medicine diagnosis search uses same order',"indicationOptions(null,'ødem',[])[0].code===diagnosisSearch('ødem')[0].d[1]");
check('patient background cannot overtake exact code',"indicationOptions(null,'I50',[{text:'Hypertensiv hjertesykdom',system:'ICD-10',code:'I50.9'}])[0].code==='I50'");
check('source/code/patient fields retain shared search',"typeof showPatientDiagnosisSuggestions==='function'&&typeof showSourceDiagnosisSuggestions==='function'&&typeof codeResults==='function'");
check('absence wording is not promoted as the disease',"diagnosisSearch('hjertesvikt',Infinity).findIndex(x=>x.d[1]==='I50.0')<diagnosisSearch('hjertesvikt',Infinity).findIndex(x=>/uten hjertesykdom/.test(x.d[2]))");
check('patient background cannot reintroduce wrong diabetes type',"!indicationOptions(null,'diabetes type 2',[{text:'Diabetes mellitus type 1 med nyrekomplikasjon',system:'ICD-10',code:'E10.2'}]).some(x=>x.code==='E10.2')");
// Simulate a future official catalog entry: no curated code whitelist or fixed array position.
check('future rows get ranking from their current label',"(()=>{const row=diagnosisSearchEntry(['ICD-10','Z99.9','Uspesifisert fiktivtilstand'],9,'');return diagnosisSearchRank(row,'fiktivtilstand')[2]===1&&row.d[2]==='Uspesifisert fiktivtilstand';})()");
assert.equal(JSON.stringify(DATA.catalog.diagnoses),catalogBefore,'official reference rows unchanged');checks++;
console.log('Diagnosis search: '+checks+' checks passed.');
