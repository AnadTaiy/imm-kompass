const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const DATA=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8'));DATA.catalog=JSON.parse(fs.readFileSync(__dirname+'/catalog/catalog.json','utf8'));DATA.older.translations=JSON.parse(fs.readFileSync(__dirname+'/start-nb.json','utf8'));Object.assign(DATA.older.translations,JSON.parse(fs.readFileSync(__dirname+'/stopp-nb.json','utf8')));DATA.older.translationNotes=JSON.parse(fs.readFileSync(__dirname+'/stopp-notes-nb.json','utf8'));DATA.older.parameters=JSON.parse(fs.readFileSync(__dirname+'/criteria-parameters.json','utf8'));
DATA.natural=JSON.parse(fs.readFileSync(__dirname+'/natural-products.json','utf8'));
const context={IMMCalc:require('./calculators.js'),DATA,URLSearchParams,URL,console,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},location:{href:'http://localhost/index.html',search:''},localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:{dataset:{}}},window:{addEventListener(){}}};
vm.createContext(context);
const files=JSON.parse(fs.readFileSync(__dirname+'/app-files.json','utf8'));
let app=files.map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');app=app.slice(0,app.lastIndexOf("if(resourceOnly){page='library'"));vm.runInContext(app,context);context.IMMDose=context.window.IMMDose;
let count=0;const check=(name,script)=>{assert.equal(vm.runInContext(script,context),true,name);count++;};
const run=s=>vm.runInContext(s,context);


function search(q){context.query=q;return run(`state=blank();sourceContext={};filters={q:query,cat:'',tags:[],mode:'any',fav:false,pediatric:false,access:''};filteredResources().map(r=>r.id)`);}
let ids=search('hjertesvikt');
assert.equal(ids[0],'r217','current ESC heart failure guideline precedes drug monographs');count++;
check('heart failure reference precedes monographs',`(()=>{const rs=filteredResources();return rs.findIndex(r=>r.sourceType==='clinical-reference')<rs.findIndex(r=>r.sourceType==='drug-monograph');})()`);
for(const query of ['NORRISK','NORRISK2','NORRISK 2']){assert.ok(search(query).includes('norrisk-hdir'),query);count++;}
check('NORRISK is direct official reference, not an invented calculator',`(()=>{const r=DATA.resources.find(r=>r.id==='norrisk-hdir');return r.sourceType==='national-guideline'&&r.url.startsWith('https://www.helsedirektoratet.no/retningslinjer/')&&!r.general;})()`);
search('hjertesvikt');
run(`globalThis.sample=DATA.resources.find(r=>r.id==='r217');globalThis.rankPair=(a,b)=>compareSourceRank({...sample,id:'a',...a},{...sample,id:'b',...b},sourceSearchPass());`);
check('current international precedes superseded national',`rankPair({sourceType:'international-guideline',versionStatus:'current'},{sourceType:'national-guideline',versionStatus:'superseded'})<0`);
check('current national precedes current local for same relevance',`rankPair({sourceType:'national-guideline',versionStatus:'current'},{sourceType:'local-procedure',versionStatus:'current'})<0`);
check('direct guidance precedes a portal',`rankPair({sourceType:'international-guideline'},{sourceType:'portal',scope:'book'})<0`);
check('favourite cannot promote drug monograph above guideline',`favorites.add('b');rankPair({sourceType:'international-guideline'},{sourceType:'drug-monograph'})<0`);
check('link verification is not clinical revision',`rankPair({title:'Identisk',lastLinkCheckedAt:'2026-12-11'},{title:'Identisk',lastLinkCheckedAt:'2020-01-01'})===1`);
run(`favorites.clear()`);
check('link date alone cannot alter ranking',`rankPair({title:'Identisk',lastLinkCheckedAt:'2026-12-11'},{title:'Identisk',lastLinkCheckedAt:'2020-01-01'})===0`);
check('clinical revision date is used only after relevance/type/version',`rankPair({reviewedAt:'2026-01-01'},{reviewedAt:'2024-01-01'})<0`);
check('missing metadata honestly labelled',`sourceMetadataHtml({}).includes('Kildetype ikke avklart')&&sourceMetadataHtml({}).includes('Versjonsstatus ikke avklart')&&sourceMetadataHtml({}).includes('ikke oppgitt')`);
check('metadata escaped',`!sourceMetadataHtml({issuer:'<script>',audience:'<img>'}).includes('<script>')&&!sourceMetadataHtml({issuer:'<script>',audience:'<img>'}).includes('<img>')`);
check('guidance and clinical reference have separate groups',`(()=>{const html=resourceResults();return html.indexOf('Retningslinjer og faglige anbefalinger')<html.indexOf('Kliniske oppslagsverk');})()`);
search('kols');
check('new GOLD kept alongside explicitly old edition',`(()=>{const ids=filteredResources().map(r=>r.id);return ids.includes('gold-2027')&&ids.includes('r218')&&ids.indexOf('gold-2027')<ids.indexOf('r218')&&DATA.resources.find(r=>r.id==='r218').supersededBy==='gold-2027';})()`);
check('old edition isolated in visible old-edition group',`resourceResults().includes('Eldre utgaver og utkast')`);
check('all source identities unique and metadata finite',`new Set(DATA.resources.map(r=>r.id)).size===DATA.resources.length&&DATA.resources.every(r=>SOURCE_TYPES_META[r.sourceType]&&['current','unknown','archived','superseded','draft'].includes(r.versionStatus))`);

for(const [q,id] of [['antikoagulasjon ved atrieflimmer og nyresvikt','r151'],['LDL mål etter TIA','stroke-lipid-hdir'],['hjertesvikt behandling eGFR','r217'],['CKD','kdigo-ckd-2024'],['AKI','folder-26ba697f712a'],['type 2 diabetes HbA1c mål','course-hdir-diabetes'],['sepsis antibiotika','folder-95e9f7e87efe'],['venlafaksin nedtrapping','r023'],['apiksaban dosering ved AF','eliquis-ema-spc']]){assert.ok(search(q).includes(id),q);count++;}
assert.deepEqual(search('CKD'),search('kronisk nyresykdom'));count++;
assert.deepEqual(search('AKI'),search('akutt nyreskade'));count++;
assert.deepEqual(search('STOPPFrail'),['r010']);count++;
assert.ok(!search('STOPP START').includes('r010')&&!search('STOPP START').includes('r011'));count++;
assert.ok(!search('AKI').includes('kdigo-ckd-2024')&&!search('CKD').includes('folder-26ba697f712a'));count++;
assert.ok(!search('type 1 diabetes HbA1c mål').includes('course-hdir-diabetes'));count++;
assert.ok(!search('LDL mål etter TIA').includes('norrisk-hdir'));count++;
search('hjertesvkt');check('typo gives explicit opt-in suggestion, no automatic result',`filteredResources().length===0&&sourceSpellingSuggestion().includes('hjertesvikt')`);
search('J449');check('codes never fuzzy matched',`sourceSpellingSuggestion()===''`);
search('totaltukjentsoekeord');check('unknown word remains no results',`filteredResources().length===0`);
search('apiksaban dosering ved AF');check('official product and guidelines separate',`resourceResults().includes('Preparatomtaler og doseringskilder')&&resourceResults().includes('Retningslinjer og faglige anbefalinger')`);
run(`filters.sourceType='product-information'`);check('explicit type filter enforced',`filteredResources().every(r=>r.sourceType==='product-information')&&filteredResources().some(r=>r.id==='eliquis-ema-spc')`);
for(const q of ['Eliquis 5 mg','Eliquis 2,5 mg','apiksaban 2.5 mg']){context.mq=q;check('exact strength retained '+q,`(()=>{const ms=searchMedicines(mq,100);return ms.length>0&&ms.every(m=>sourceWordMatches(medicineQueryText(m.name),mq.includes('5 mg')&&!mq.includes('2')?'5':'2.5'));})()`);}
check('medicine paging retains exact identities and order',`(()=>{const a=searchMedicines('metformin',18),b=searchMedicines('metformin',500);return b.length>a.length&&a.every((m,i)=>m.id===b[i].id)&&new Set(b.map(m=>m.id)).size===b.length;})()`);
for(const [q,sys,code] of [['J449','ICD-10','J44.9'],['J44','ICD-10','J44'],['R95','ICPC-2','R95']]){context.dxq=q;context.dxsys=sys;context.dxcode=code;check('exact diagnosis '+q,`diagnosisSearch(dxq,20,dxsys)[0]?.d[1]===dxcode`);}
check('no fuzzy substitution for ATC',`searchMedicines('B01AF02',100).every(m=>m.atc==='B01AF02')&&searchMedicines('B01AF0X').length===0`);

// Version 2. Use the real registers, never inferred drug use or patient data.
for(const [q,id] of [
 ['HFrEF','r217'],['HFpEF','r217'],['I50.9','r217'],['I509','r217'],['E11.9','course-hdir-diabetes'],['M81.0','r174'],['J44.9','r200'],
 ['diabetes mellitus type 2','course-hdir-diabetes'],['diabetes type 2 nyresykdom','hdir-diabetes-nyre'],['T2D','course-hdir-diabetes'],
 ['T1D','folder-8f239e834b77'],['diabetes og hjertesvikt','course-hdir-diabetes'],['høgt blodtrykk','hdir-hypertension'],
 ['osteoporose','r174'],['depresjon','r184'],['ødem','edema-msd'],['LDL','hdir-lipid-assessment'],
 ['CrCl','r054'],['Cockcroft-Gault','r054'],['eGFR','r214'],['eGFR dosering','r055'],['CKD-EPI','r214'],
 ['CHA₂DS₂-VA','r151'],['CHA2DS2-VA','r151'],['CHA2DS2-VASc','r153'],['UVI gravid','folder-3612ecd1c548'],
 ['UVI sykehus','hdir-uvi-hospital'],['lungebetennelse primærhelsetjenesten','folder-06817da8a791'],
 ['Forxiga hjertesvikt','r217'],['Jardiance CKD','kdigo-ckd-2024'],['Eliquis 5 mg','eliquis-ema-spc'],['apiksaban 2,5 mg','eliquis-ema-spc']
]){assert.equal(search(q)[0],id,q);count++;}
for(const [a,b] of [['CHA₂DS₂-VA','CHA2DS2-VA'],['K77','ICPC-2 K77'],['UVI','urinveisinfeksjon'],['pneumoni','lungebetennelse'],['SGLT2-hemmer','SGLT2'],['høyt blodtrykk','hypertensjon']]){assert.deepEqual(search(a),search(b),a);count++;}
for(const q of ['Forxiga diabetes type 1','Eliquis 25 mg','Eliquis 0,5 mg','I50.999','ICD-10 K77','ICPC-2 I50.9','Eliquis barn']){assert.equal(search(q).length,0,q);count++;}
search('I50.9');check('show parent code', "resourceResults().includes('overordnet kode I50')");
search('K77');check('ambiguous code allows explicit code system', "resourceResults().includes('ICD-10 K77')&&resourceResults().includes('ICPC-2 K77')");
search('CHA₂DS₂-VA');check('VA never becomes VASc', "!filteredResources().some(r=>r.id==='r153')");
search('astma barn');check('child chapters only', 'filteredResources().length===2&&filteredResources().every(r=>r.pediatric)');
search('astma');check('child chapters not mixed into default', 'filteredResources().every(r=>!r.pediatric)');
search('pneumoni sykehus');check('both hospital scenarios, no primary care', "filteredResources().length===2&&filteredResources().every(r=>r.url.includes('/antibiotika-i-sykehus/'))");
for(const q of ['paracet','ibuprofen','Forxiga','Jardiance','atorvastatin']){
 search(q);check('exact local product documents '+q,"resourceResults().includes('source-products')&&sourceQuery().drug.spcs.size>0&&!state.meds.length");
 check('respect filters '+q,"filters.access='internal';!resourceResults().includes('source-products')");
}
search('Eliquis 5 mg');check('no 2.5 mg mixed into 5 mg', "sourceQuery().drug.meds.every(m=>m.name.includes(' 5 mg'))");
search('xxprivatsokxx');check('external options do not contain search text or context', "!resourceResults().includes('xxprivatsokxx')&&resourceResults().includes('noreferrer')&&!resourceResults().includes('google.com')");
for(const [code,first] of [['I50.9','r217'],['E11.9','course-hdir-diabetes'],['N18.3','kdigo-ckd-2024']]){
 search('');context.caseCode=code;context.firstId=first;
 check('indication before diabetes ATC '+code,"sourceContext={atc:'A10BK01',diagnosisSystem:'ICD-10',diagnosisCode:caseCode};filteredResources()[0].id===firstId");
}
check('footer version and existing data status', "footer().includes('Versjon 2')&&footer().includes('sync-details')");
for(const q of ['elqiuis','Eliquiss']){search(q);check('voluntary brand correction '+q,"!filteredResources().length&&resourceResults().includes('data-query=\"Eliquis\"')");}
for(const [q,id] of [['hjertesvikt Forxiga','r217'],['I50.9 Forxiga','r217'],['metformin E11.9','course-hdir-diabetes']]){assert.equal(search(q)[0],id,q);count++;}
assert.equal(search('Eliquis J44.9').length,0);count++;
for(const q of ['dia','diab']){
 search(q);check('completions for '+q,`resourceResults().includes('data-query="Diabetes type 2"')&&!resourceResults().includes('Ingen direkte treff')&&filters.q===query`);
}
for(const q of ['di','ACE','ARB','AKI','E11','K77','XYZ']){
 search(q);check('preserve short query '+q,"!sourceCompletionsHtml()");
}
for(const term of run("sourceCompletions")){
 const ids=search(term);
 assert(ids.length||run("resourceResults().includes('source-products')"),term);count++;
}
console.log(`PASS: ${count} source ranking, version, metadata and NORRISK regression checks.`);
