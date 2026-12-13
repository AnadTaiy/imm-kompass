const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const DATA=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8'));DATA.catalog=JSON.parse(fs.readFileSync(__dirname+'/catalog/catalog.json','utf8'));DATA.older.translations=JSON.parse(fs.readFileSync(__dirname+'/start-nb.json','utf8'));Object.assign(DATA.older.translations,JSON.parse(fs.readFileSync(__dirname+'/stopp-nb.json','utf8')));DATA.older.translationNotes=JSON.parse(fs.readFileSync(__dirname+'/stopp-notes-nb.json','utf8'));DATA.older.parameters=JSON.parse(fs.readFileSync(__dirname+'/criteria-parameters.json','utf8'));
DATA.natural=JSON.parse(fs.readFileSync(__dirname+'/natural-products.json','utf8'));
const clickHandlers=[];
const context={clickHandlers,IMMCalc:require('./calculators.js'),DATA,URLSearchParams,URL,console,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},location:{href:'http://localhost/index.html',search:''},localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(type,fn){if(type==='click')clickHandlers.push(fn);},getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],documentElement:{dataset:{}}},window:{addEventListener(){}}};
vm.createContext(context);
const files=JSON.parse(fs.readFileSync(__dirname+'/app-files.json','utf8'));
let app=files.map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');app=app.slice(0,app.lastIndexOf("if(resourceOnly){page='library'"));vm.runInContext(app,context);context.IMMDose=context.window.IMMDose;
const run=s=>vm.runInContext(s,context);let count=0;
function check(name,condition){assert.ok(condition,name);count++;}
function query(q='',extra={},ctx={}){context.testQ=q;context.testExtra=extra;context.testContext=ctx;return run(`filters={q:testQ,cat:'',tags:[],mode:'any',fav:false,pediatric:false,access:'',...testExtra};sourceContext=testContext;filteredResources().map(r=>r.id).join(',')`).split(',').filter(Boolean);}
check('all source records classified',DATA.resources.length>=295&&DATA.resources.every(r=>r.taxonomy&&r.summary&&r.taxonomy.primary.every(k=>DATA.searchTopics[k])));
for(const [k,t] of Object.entries(DATA.searchTopics)){
 check('topic has direct results: '+k,query('',{topic:k,pediatric:true}).length>0);
 for(const word of t.terms){context.term=word;check('synonym recognized: '+word,run(`filters.q=term;sourceQuery().topics.includes(${JSON.stringify(k)})`));}
}
const pairs=[['nyre','kidney'],['nyrefunksjon','renal function'],['lever','liver'],['eldre','elderly'],['vekt','weight'],['fall','falls'],['sonde','feeding tube'],['graviditet','pregnancy'],['seponering','deprescribing'],['interaksjoner','drug interactions'],['infeksjon','infection'],['hjerte','cardiac'],['blodtrykk','blood pressure'],['atrieflimmer','atrial fibrillation'],['antikoagulasjon','anticoagulation'],['smerter','pain'],['palliasjon','palliative'],['osteoporose','osteoporosis'],['depresjon','depression'],['psykose','psychosis'],['rus','addiction'],['nevrologi','neurology'],['epilepsi','epilepsy'],['demens','dementia'],['lunge','pulmonary'],['astma','asthma'],['kols','copd'],['refluks','reflux'],['revmatologi','rheumatology'],['kreft','cancer'],['tdm','therapeutic drug monitoring'],['intravenøs','intravenous'],['administrasjon','drug administration'],['samstemming','medication reconciliation'],['etterlevelse','adherence'],['bivirkning','adverse effects'],['hjertesvikt','heart failure'],['multippel sklerose','multiple sclerosis'],['cystisk fibrose','cystic fibrosis'],['farmakogenetikk','pharmacogenomics'],['antibiotika nyre','antibiotics renal'],['nyre dosering','dose adjustment in renal impairment']];
for(const [no,en] of pairs)check('same results and order: '+no+' / '+en,JSON.stringify(query(no))===JSON.stringify(query(en)));
for(const [q,id] of [['renal','r021'],['liver','r060'],['heart failure','r217'],['asthma','r197'],['depresjon','r184'],['diabetes','r166'],['anticholinergic burden','r051'],['nyre diabetes','r168'],['seponering antidepressiva','r185'],['opioid tapering','r024'],['breastfeeding','r130'],['dose adjustment in renal impairment','r055']])check('expected relevant source: '+q,query(q).includes(id));
for(const [q,id] of [['nyre','r039'],['nyre','r040'],['lever','r217'],['asthma','r200'],['graviditet','r210'],['kols','r197'],['seponering','r026']])check('excludes unrelated source: '+q+' '+id,!query(q).includes(id));
const direct=query('nyre'),related=query('nyre',{related:true}),general=query('nyre',{general:true});
check('primary renal search excludes general portals',!direct.includes('r019')&&!direct.includes('r029'));
check('related explicitly extends results',related.length>direct.length&&direct.every(id=>related.includes(id))&&related.includes('r034'));
check('general explicitly includes subscriptions',general.includes('r019')&&general.includes('r008'));
check('general Norwegian portal only appears when requested',general.includes('r029')&&!direct.includes('r029'));
const doseIds=query('',{tags:['nyre']},{priority:'dose'});context.doseIds=doseIds;
check('document rank is deterministic',run(`const pass=sourceSearchPass(),rs=doseIds.map(id=>DATA.resources.find(r=>r.id===id));rs.every((r,i)=>!i||compareSourceRank(rs[i-1],r,pass)<=0)`));
const all=query('',{tags:['nyre','vekt'],mode:'all'}),any=query('',{tags:['nyre','vekt'],mode:'any'});
check('all/any combination',all.includes('r020')&&all.length<any.length&&all.every(id=>any.includes(id)));
check('topic+patient facet intersection',query('',{topic:'infeksjon',tags:['nyre']}).includes('r020')&&!query('',{topic:'infeksjon',tags:['nyre']}).includes('r055'));
for(const access of ['open','paid','internal']){const rs=query('',{access});check('access facet '+access,rs.length>0&&rs.every(id=>{const a=DATA.resources.find(r=>r.id===id).access;return access==='open'?a==='Åpen':access==='internal'?a==='Internt':!['Åpen','Internt'].includes(a);}));}
check('paid renal source remains',query('nyre',{access:'paid'}).includes('r021'));
check('pediatric hidden by default',!query('MAMBA').length&&query('MAMBA',{pediatric:true}).length>0);
check('pediatric module shares URL but remains distinct',query('Micromedex',{pediatric:true}).includes('r163'));
for(const purpose of [...new Set(DATA.resources.map(r=>r.taxonomy.purpose))])check('purpose filter: '+purpose,query('',{purpose,pediatric:true}).length>0);
for(const cat of [...new Set(DATA.resources.map(r=>r.category))])check('category filter: '+cat,query('',{cat,pediatric:true}).every(id=>DATA.resources.find(r=>r.id===id).category===cat));
run("favorites=new Set(['r021','r197'])");check('favorite plus topic',query('nyre',{fav:true}).join(',')==='r021');
check('ATC context finds anticoagulation sources',query('',{}, {atc:'B01AF02'}).includes('r027'));
check('FEST use code is not sent as an ICD/ICPC diagnosis',run("const link=new URL(drugSourceUrl({atc:'B01AF02',diagnosisSystem:'FEST 7488',diagnosisCode:'123'}));link.searchParams.get('atc')==='B01AF02'&&!link.searchParams.has('system')&&!link.searchParams.has('code')"));
check('actual ICD diagnosis is retained in the source link',run("new URL(drugSourceUrl({atc:'B01AF02',diagnosisSystem:'ICD-10',diagnosisCode:'I48'})).searchParams.get('code')==='I48'"));
check('renal shortcut for warfarin excludes antiinfective dosing',!query('',{tags:['nyre']},{atc:'B01AA03'}).includes('r020')&&query('',{tags:['nyre']},{atc:'B01AA03'}).includes('r055'));
check('diagnosis context excludes unrelated specialty',!query('',{}, {diagnosisSystem:'ICD-10',diagnosisCode:'I48'}).includes('r197'));
check('diagnosis and topic retains atrial guideline',query('atrieflimmer',{}, {diagnosisSystem:'ICPC-2',diagnosisCode:'K78'}).some(id=>['r041','r151'].includes(id)));
check('unrecognized text is not ignored',query('totaltukjentsoekeord').length===0);
check('free words also narrow semantic search',query('nyre uptodate').join(',')==='r021');
check('unknown combination produces no fabricated match',query('asthma myasthenia').length===0);
check('invalid ATC does not silently show generic matches',query('',{},{atc:'XYZ'}).length===0);
check('diagnosis code requires correct code system',query('',{},{diagnosisCode:'I48'}).length===0);
check('ICD mismatch does not show unrelated results',query('',{},{diagnosisSystem:'ICPC-2',diagnosisCode:'I48'}).length===0);
check('drug dosing query handles common modifier',JSON.stringify(query('renal drug dosing'))===JSON.stringify(query('nyre dosering')));
check('administration includes intravenous sources',query('intravenous administration').includes('r033'));
check('multiple purposes preserve research',query('',{purpose:'Forskning'}).includes('r002'));
check('weekly amount retained from prose',run("weeklyAmount('2 uke','tablett')===2&&weeklyAmount('uke','tablett')===1&&weeklyAmount('0,5u man','tablett')===0.5"));
check('complex weekly prose not silently converted',run("weeklyAmount('uke: 2 mandag, 3 fredag','tablett')===null"));
check('young person hides older panel',run("state=blank();state.profile.age='64';!olderProfile().includes('Målgruppe for eldrekriterier')"));
check('65 enables older panel',run("state.profile.age='65';olderProfile().includes('Målgruppe for eldrekriterier')"));
check('dose overview compact, explanation retained',run("doseSummary('1 tablett ukentlig på mandag',{doseUnit:'tablett'}).includes('>1u man</span>')"));
check('dose presets visible for every source',run("doseInput('EPJ','dose_baseline','','','tablett').includes('data-dose-preset')&&doseInput('KJ','dose_kj','','','tablett').includes('Uke – velg ukedag')"));
check('FEST headings separated without changing paragraphs',run("const ss=handlingSections('Dosetilpasning: Første linje.\\nFortsettelse.\\nLegemiddelalternativer: Andre.\\nMonitorering: Tredje.\\nJusteringAvDoseringstidspunkt: Fjerde.');ss.length===4&&ss[0].text==='Første linje.\\nFortsettelse.'&&ss[3].label==='Justering av doseringstidspunkt'"));
check('handling HTML is escaped',run("handlingMarkup('Dosetilpasning: <script>bad</script>').includes('&lt;script&gt;')"));
// DOM stand-ins exercise input handling without accessing any real stored review.
run("markChanged=()=>syncRenal();state=blank();Object.assign(state.profile,{age:'60',sex:'male',creatinine:'88.4',stability:'stable',egfrMode:'manual',egfr:'42'});page='renal';startRenalDraft();updateBound({dataset:{bind:'renal.creatinine'},type:'text',value:'100'});");
check('calculator input leaves patient eGFR and creatinine unchanged',run("renalProfile().creatinine==='100'&&state.profile.creatinine==='88.4'&&state.profile.egfrMode==='manual'&&state.profile.egfr==='42'"));
run("renalDraft=null;page='workspace';updateBound({dataset:{bind:'profile.egfr'},type:'text',value:'45'});state.profile.weight='70';markChanged();");
check('direct eGFR entry remains editable',run("state.profile.egfr==='45'&&state.profile.egfrMode==='manual'"));
console.log(`PASS: ${count} filter taxonomy, bilingual search, ranking and usability checks.`);
check('snapshot date uses publication rather than earlier technical extraction',run("festDateLabel({festPublication:'2026-10-13',festExtracted:'2026-10-08T14:02:49'})==='13.10.2026'"));
check('newer incremental data date replaces older publication date',run("festDateLabel({festPublication:'2026-10-13',festExtracted:'2026-10-26T12:00:00',festIncremental:true})==='26.10.2026'"));
check('a check/download date alone does not change the FEST version',run("festDateLabel({festPublication:'2026-10-13',festExtracted:'2026-10-08',downloaded:'2026-10-23'})==='13.10.2026'"));
check('footer and FEST source panel use the same date',run("footer().includes(festDateLabel())&&festVersionText().includes(festDateLabel())"));
console.log('PASS: 4 dynamic FEST date checks.');
run("document.hidden=false;syncUntouched=true;syncReloading=false;");
context.nextStatus={phase:'updated',revision:'new-test-revision'};
check('new data can load automatically before work starts',run('syncCanApply(nextStatus)'));
check('typing prevents automatic reload',run('syncUntouched=false;!syncCanApply(nextStatus)'));
check('an open dialog prevents automatic reload',run('syncUntouched=true;document.getElementById=()=>({open:true});!syncCanApply(nextStatus)'));
check('background tabs never automatically reload',run('document.getElementById=()=>null;document.hidden=true;!syncCanApply(nextStatus)'));
check('an incomplete or failed update never automatically loads',run("document.hidden=false;['checking','validating','error'].every(phase=>!syncCanApply({...nextStatus,phase}))"));
check('same version does not reload',run("!syncCanApply({phase:'current',revision:DATA.catalog.meta.syncRevision})"));
run("globalThis.modalText='';modal=(title,body)=>{globalThis.modalText=body;};syncDetails();");
check('Datastatus and footer agree on the loaded data date',run('modalText.includes(festDateLabel())&&footer().includes(festDateLabel())'));
console.log('PASS: 7 startup update and date consistency checks.');

run("filters={q:'',topic:'',tags:['nyre']};sourceContext={atc:'N03AX16'};");
check('renal icon deep link exposes CrCl source',run("renalSourcePanel().includes('Grunnlag for CrCl-kontrollpunktet')"));
check('renal topic exposes source',run("filters.tags=[];filters.topic='nyre';renalSourcePanel().includes('metodevalg')"));
check('renal query exposes source',run("filters.topic='';filters.q='kidney';renalSourcePanel().includes('metodevalg')"));
check('clearing renal context removes method panel',run("filters.q='';renalSourcePanel()===''"));
check('failure never advertised as available update',run("!syncUpdateAvailable({phase:'error',revision:'different'})"));
check('unknown update phase is never applied',run("!syncUpdateAvailable({phase:'unknown',revision:'different'})"));
console.log('PASS: 6 renal source and sync-error presentation checks.');

check('parent diagnosis I48 reaches actual AF resources',query('',{},{diagnosisSystem:'ICD-10',diagnosisCode:'I48'}).some(id=>['r041','r151'].includes(id)));
check('invalid partial diagnoses still rejected',query('',{},{diagnosisSystem:'ICD-10',diagnosisCode:'I4'}).length===0&&query('',{},{diagnosisSystem:'ICD-10',diagnosisCode:'J45.999'}).length===0);
check('source code case and punctuation normalized',query('',{},{diagnosisSystem:'ICD-10',diagnosisCode:'j450'}).includes('r197'));
check('GINA retained for coded asthma after preferred publishers',query('',{},{diagnosisSystem:'ICD-10',diagnosisCode:'J45.0'}).includes('r197'));
check('GINA retained for ICPC and bilingual text',query('',{},{diagnosisSystem:'ICPC-2',diagnosisCode:'R96'}).includes('r197')&&query('asthma').includes('r197'));
check('national guideline first for COPD; no asthma guideline',query('',{},{diagnosisSystem:'ICD-10',diagnosisCode:'J44.9'})[0]==='r200'&&!query('',{},{diagnosisSystem:'ICD-10',diagnosisCode:'J44.9'}).includes('r197'));
check('national COPD guideline first for ICPC and text; GOLD retained',query('',{},{diagnosisSystem:'ICPC-2',diagnosisCode:'R95'})[0]==='r200'&&query('kols')[0]==='r200'&&query('kols').includes('r218'));
check('practical tapering source retained from medicine shortcut',query('',{tags:['seponering']},{atc:'N05BA01'}).includes('r228'));
check('palliative terms produce relevant guideline sources',query('',{},{indication:'palliativ behandling'}).includes('palliative-goals')&&query('',{topic:'palliasjon'}).includes('palliative-handbook'));
check('National advice precedes local palliation procedures; kit sources retained',query('',{topic:'palliasjon'})[0]==='palliative-last-days'&&['palliative-last-days','palliative-kit-north','palliative-kit-bergen'].every(id=>query('',{topic:'palliasjon'}).includes(id)));
check('unrelated filters continue to narrow preferred sources',!query('asthma',{purpose:'Interaksjonssøk'}).includes('r197'));
check('diagnosis suggestions offer actual codes and abbreviations',run(`diagnosisSearch('astma').some(x=>x.d[1]==='J45.0')&&diagnosisSearch('AF').some(x=>x.d[1]==='I48.0')&&sourceDiagnosisField().includes('Diagnoseforslag til fagkilder')`));
check('control point view no longer offers a JSON download',!fs.readFileSync(__dirname+'/clinical-ui.js','utf8').includes('risk-export')&&!fs.readFileSync(__dirname+'/workflow.js','utf8').includes('risk-export'));
console.log('PASS: diagnosis group routes, guideline priority, palliative sources and download removal.');

// Both diagnosis entry points render real suggestions and retain keyboard semantics.
run(`var oldQuery=document.querySelector,dxInput={value:'astma',setAttribute(k,v){this[k]=v;}},codeInput={value:'j45',setAttribute(k,v){this[k]=v;}},dxList={innerHTML:''},codeList={innerHTML:''};document.querySelector=s=>({'#source-diagnosis':dxInput,'#source-code':codeInput,'#source-diagnosis-suggestions':dxList,'#source-code-suggestions':codeList}[s]||null);showSourceDiagnosisSuggestions('source-code');`);
check('code field shows coded asthma choices',run(`codeList.innerHTML.includes('J45.0')&&codeList.innerHTML.includes('data-input="source-code"')&&codeInput['aria-expanded']==='true'`));
check('switching to name field closes code choices',run(`showSourceDiagnosisSuggestions('source-diagnosis');dxList.innerHTML.includes('allergisk astma')&&codeList.innerHTML===''&&codeInput['aria-expanded']==='false'`));
check('ICPC code resolves even before selecting a coding system',run(`codeInput.value='K78';showSourceDiagnosisSuggestions('source-code');codeList.innerHTML.includes('ICPC-2 K78')`));
check('short or invalid input never leaves stale diagnosis options',run(`codeInput.value='x';showSourceDiagnosisSuggestions('source-code');codeList.innerHTML===''&&codeInput['aria-expanded']==='false'`));
run('document.querySelector=oldQuery;');
// Pending typing must not overwrite newer filters or a different page.
check('source search coalesces input and ignores detached inputs',run(`(()=>{
 const oldSet=setTimeout,oldClear=clearTimeout,oldQuery=document.querySelector,oldResults=resourceResults;
 const jobs=new Map();let id=0,renders=0,input={value:'n'},visible=input;
 try{
  setTimeout=fn=>{jobs.set(++id,fn);return id;};clearTimeout=id=>jobs.delete(id);
  document.querySelector=s=>s==='#resource-search'?visible:s==='#resource-results'?{innerHTML:''}:null;
  resourceResults=()=>{renders++;return '';};
  filters.q='n';queueSourceSearch(input);input.value='nyre';filters.q='nyre';queueSourceSearch(input);
  if(jobs.size!==1||renders)return false;[...jobs.values()][0]();jobs.clear();if(renders!==1)return false;
  queueSourceSearch(input);visible={value:'nyre'};[...jobs.values()][0]();jobs.clear();if(renders!==1)return false;
  visible=input;queueSourceSearch(input);filters.q='astma';[...jobs.values()][0]();jobs.clear();if(renders!==1)return false;
  queueSourceSearch(input);cancelSourceSearch();return jobs.size===0;
 }finally{setTimeout=oldSet;clearTimeout=oldClear;document.querySelector=oldQuery;resourceResults=oldResults;sourceSearchTimer=null;}
})()`));
check('patient context is refreshed between searches',run(`(()=>{
 state=blank();filters={q:'',tags:[],mode:'any'};sourceContext={};
 state.diagnosisList=[{system:'ICD-10',code:'J45.0',text:'Astma'}];const asthma=filteredResources().map(r=>r.id);
 state.diagnosisList=[{system:'ICD-10',code:'J44',text:'KOLS'}];const copd=filteredResources().map(r=>r.id);
 return asthma.includes('r197')&&copd[0]==='r200'&&!copd.includes('r197');
})()`));
check('source matching work grows linearly per render',run(`(()=>{
 const old=sourceMatch;let calls=0;sourceMatch=(...args)=>{calls++;return old(...args);};
 try{filters={q:'n',tags:[],mode:'any'};sourceContext={atc:'C09AA05'};resourceResults();return calls<=DATA.resources.length;}
 finally{sourceMatch=old;}
})()`));
console.log('PASS: typing coalescing, stale search exclusion, fresh patient context and linear source matching.');


// Strict publisher order is a user requirement, including formerly boosted topics.
const orderedPublishers=ids=>{context.orderedIds=ids;return run(`(()=>{const pass=sourceSearchPass(),rs=orderedIds.map(id=>DATA.resources.find(r=>r.id===id));return rs.every((r,i)=>!i||compareSourceRank(rs[i-1],r,pass)<=0);})()`);};
for(const ctx of [{atc:'B01AF02',diagnosisSystem:'ICD-10',diagnosisCode:'I48'},{atc:'B01AF02',diagnosisSystem:'ICPC-2',diagnosisCode:'K78'},{atc:'B01AF02',indication:'Atrieflimmer'}]){
 const ids=query('',{},ctx);
 check('Eliquis + AF opens the requested current Metodebok chapter first',ids[0]==='af-metodebok-bergen'&&ids.indexOf('apixaban-handbook')>ids.indexOf('r151')&&orderedPublishers(ids));
 check('stroke-specific national guideline not implied by AF or apixaban',!ids.includes('stroke-antithrombotic-hdir')&&!ids.includes('r155'));
 check('older NSTH PDF is visibly dated and ranked below current AF sources',ids.indexOf('r027')>ids.indexOf('r151')&&run("resourceRow(DATA.resources.find(r=>r.id==='r027')).includes('Eldre 2020-utgave')"));
}
check('apixaban alone does not infer AF',!query('',{},{atc:'B01AF02'}).includes('af-metodebok-bergen'));
check('other anticoagulants cannot borrow apixaban monograph',!query('',{},{atc:'B01AA03',diagnosisSystem:'ICD-10',diagnosisCode:'I48'}).includes('apixaban-handbook'));
check('recorded stroke reaches national secondary prevention guidance',query('',{},{diagnosisSystem:'ICD-10',diagnosisCode:'I63.9'}).includes('stroke-antithrombotic-hdir'));
check('AF Metodebok source exposes population, date and actual dose caveat',run("(()=>{const html=resourceRow(DATA.resources.find(r=>r.id==='af-metodebok-bergen'));return html.includes('Gjelder sykehjem')&&html.includes('02.02.2026')&&html.includes('preparatomtale');})()"));
check('publisher uses real destination and rejects look-alike hosts',run("sourcePriority({url:'https://example.org',directUrl:'https://metodebok.no/emne/test'})===0&&sourcePriority({url:'https://falskmetodebok.no'})===3&&sourcePriority({url:'https://finnkode.helsedirektoratet.no'})===3"));
for(const topic of Object.keys(DATA.searchTopics))check('document-type priority across all topics: '+topic,orderedPublishers(query('',{topic})));
run("favorites=new Set(['r197','r218','r027'])");
for(const topic of ['astma','kols','palliasjon','seponering','af'])check('favorites preserve document ranking: '+topic,orderedPublishers(query('',{topic})));
console.log('PASS: '+count+' filter/source checks including document-type order, AF route and negative clinical contexts.');

check('main Eliquis search reaches the verified Metodebok chapter',query('Eliquis')[0]==='af-metodebok-bergen');
check('substance spellings reach the same Metodebok chapter',query('apiksaban').includes('af-metodebok-bergen')&&query('apixaban').includes('af-metodebok-bergen'));
check('Eliquis plus AF search retains strict order',query('Eliquis atrieflimmer',{}, {atc:'B01AF02',diagnosisSystem:'ICD-10',diagnosisCode:'I48'})[0]==='af-metodebok-bergen');
check('unrelated medicine and condition do not gain AF source',!query('metformin').includes('af-metodebok-bergen')&&!query('Eliquis kols').includes('af-metodebok-bergen'));

// Curated document links: precise code matches and no inferred diagnoses.
run('state=blank();favorites=new Set();');
const folderId=part=>{const r=DATA.resources.find(r=>r.id.startsWith('folder-')&&r.url.includes(part));assert.ok(r,'curated source exists: '+part);return r.id;};
const dxSources=code=>query('',{},{diagnosisSystem:'ICD-10',diagnosisCode:code});
const drugSources=atc=>query('',{},{atc});
check('publisher order is explicitly Metodebok, national, handbook, other',run("['https://metodebok.no/emne/x','https://www.helsedirektoratet.no/retningslinjer/x','https://www.legemiddelhandboka.no/x','https://www.ema.europa.eu/x'].map(url=>sourcePriority({url})).join(',')==='0,1,2,3'"));
check('hypothyroidism source follows its diagnosis, not hyperthyroidism',dxSources('E03.9').includes(folderId('/hypotyreose'))&&!dxSources('E05.9').includes(folderId('/hypotyreose')));
check('sepsis and endocarditis sources stay distinct',dxSources('A41.9').includes(folderId('/antibiotika-i-sykehus/sepsis'))&&!dxSources('A41.9').includes(folderId('/antibiotika-i-sykehus/endokarditt')));
check('unspecified endocarditis does not establish infective endocarditis',!dxSources('I38').includes(folderId('/antibiotika-i-sykehus/endokarditt')));
check('CKD-MBD source matches renal osteodystrophy but not ordinary osteoporosis',dxSources('N25.0').includes(folderId('KDIGO-2017-CKD-MBD'))&&!dxSources('M81.9').includes(folderId('KDIGO-2017-CKD-MBD')));
check('chronic kidney disease alone does not establish CKD-MBD',!dxSources('N18.3').includes(folderId('KDIGO-2017-CKD-MBD')));
check('renal drug chapter is not presented as a CKD-MBD guideline',!dxSources('N25.0').includes(folderId('/noen-midler-til-bruk-ved-nyresykdommer')));
check('erythropoietin monograph matches darbepoetin but not roxadustat',drugSources('B03XA02').includes(folderId('/erytropoietin-og-derivater'))&&!drugSources('B03XA05').includes(folderId('/erytropoietin-og-derivater')));
check('ciclesonide SPC matches its substance, not salbutamol',drugSources('R03BA08').includes(folderId('/04-2871.pdf'))&&!drugSources('R03AC02').includes(folderId('/04-2871.pdf')));
check('duloxetine SPC matches duloxetine, not sertraline',drugSources('N06AX21').includes(folderId('/cymbalta-epar-'))&&!drugSources('N06AB06').includes(folderId('/cymbalta-epar-')));
check('depression alone does not imply Cymbalta treatment',!dxSources('F32.9').includes(folderId('/cymbalta-epar-')));
check('valproate safety source matches substance, not all antiepileptics',drugSources('N03AG01').includes(folderId('/nytt-om-legemidler-nr.-9-2026'))&&!drugSources('N03AX14').includes(folderId('/nytt-om-legemidler-nr.-9-2026')));
check('insomnia recommendation matches insomnia, not sleep apnoea',dxSources('G47.0').includes(folderId('/sovn-1-2025_'))&&!dxSources('G47.3').includes(folderId('/sovn-1-2025_')));
check('constipation chapter follows constipation, not diarrhoea',dxSources('K59.0').includes(folderId('/obstipasjon'))&&!dxSources('R19.7').includes(folderId('/obstipasjon')));
check('brand searches expose exact new SPC links',query('Alvesco').includes(folderId('/04-2871.pdf'))&&query('Cymbalta').includes(folderId('/cymbalta-epar-')));
check('broad calcium disorder does not decide hypo versus hypercalcaemia',!dxSources('E83.5').includes(folderId('/hypokalsemi-terapi'))&&!dxSources('E83.5').includes(folderId('/hyperkalsemi')));
console.log('PASS: curated document links with positive and negative code, substance and text contexts.');

// The actual delegated menu click must retain a user's source question.
run("filters={q:'artrose',tags:['alder'],access:'paid',interactionDatabases:true};sourceContext={scope:'all',atc:'M01AE01'};var savedFilters=JSON.stringify(filters),savedContext=JSON.stringify(sourceContext);route=to=>{page=to;};");
run("clickHandlers.find(fn=>fn.toString().includes('await workflowAction'))({target:{closest:()=>({dataset:{action:'route',page:'library'}})}})").then(()=>{
 check('returning to sources retains filters and context',run("page==='library'&&JSON.stringify(filters)===savedFilters&&JSON.stringify(sourceContext)===savedContext"));
 run('resetWorkViews()');
 check('new review restores default patient source scope',run("filters.q===''&&!filters.tags.length&&!filters.interactionDatabases&&!Object.keys(sourceContext).length"));
 console.log('PASS: 2 source navigation and review isolation checks.');
}).catch(error=>{console.error(error);process.exitCode=1;});

