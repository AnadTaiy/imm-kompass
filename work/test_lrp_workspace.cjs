const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const DATA=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8'));DATA.catalog=JSON.parse(fs.readFileSync(__dirname+'/catalog/catalog.json','utf8'));DATA.older.translations=JSON.parse(fs.readFileSync(__dirname+'/start-nb.json','utf8'));Object.assign(DATA.older.translations,JSON.parse(fs.readFileSync(__dirname+'/stopp-nb.json','utf8')));DATA.older.translationNotes=JSON.parse(fs.readFileSync(__dirname+'/stopp-notes-nb.json','utf8'));DATA.older.parameters=JSON.parse(fs.readFileSync(__dirname+'/criteria-parameters.json','utf8'));
DATA.natural=JSON.parse(fs.readFileSync(__dirname+'/natural-products.json','utf8'));
const context={IMMCalc:require('./calculators.js'),DATA,URLSearchParams,URL,console,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},location:{href:'http://localhost/index.html',search:''},localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:{dataset:{}}},window:{addEventListener(){}}};
vm.createContext(context);
const files=JSON.parse(fs.readFileSync(__dirname+'/app-files.json','utf8'));
let app=files.map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');app=app.slice(0,app.lastIndexOf("if(resourceOnly){page='library'"));vm.runInContext(app,context);context.IMMDose=context.window.IMMDose;
let count=0;const check=(name,script)=>{assert.equal(vm.runInContext(script,context),true,name);count++;};
const run=s=>vm.runInContext(s,context);



check('only two primary sections',`(()=>{const html=workflowNav();return html.includes('Pasientoversikt')&&html.includes('LRP og tiltak')&&!html.includes('Journalutkast')&&!html.includes('data-step="3"');})()`);
run(`state=blank();step=2;state.journal.entries=[{id:'legacy',title:'<script>',lrp:'Gammelt fiktivt notat',suggestion:'Historisk tekst',implemented:false,measure:''}];state.review[3]={checked:true,note:'Fiktivt gammelt notat',sub:[]};`);
check('LRP ends without checklist or archive toolbar',`renderWorkspace().includes('Prioriterte LRP')&&!/data-review=|data-page="(?:archive|discharge)"/.test(renderWorkspace())`);
check('review notes retained without journal mutation',`!renderWorkspace().includes('Fiktivt gammelt notat')&&state.review[3].note==='Fiktivt gammelt notat'&&state.journal.entries[0].id==='legacy'`);
check('registration mode is in medicine form only',`!renderLms().includes('registration-mode')&&registrationModeChoice().includes('registration-mode')`);
check('switching mode cannot submit the medicine form',`registrationModeChoice().split('<button type="button" data-action="registration-mode"').length===3`);
check('registration and reopening use the same priority order',`(()=>{
 const lrps=['low','medium','high','unknown','high','medium'].map((priority,i)=>({id:'x'+i,priority,title:'Test '+i}));
 state.lrps=lrps;
 sortLrpsByPriority(state.lrps);
 const h=lrpCards();
 return state.lrps.map(l=>l.id).join(',')==='x2,x4,x1,x5,x0,x3'&&Object.entries(LRP_PRIORITIES).every(([key,label])=>h.includes('data-priority="'+key+'"')&&h.includes('Prioritet: '+label))&&h.indexOf('data-priority="high"')<h.indexOf('data-priority="low"');
})()`);
check('arrows move peers and crossing a priority requires confirmation',`(()=>{
 const m=markChanged,r=render,dialog=modal;
 let message='',changes=0;
 markChanged=()=>changes++;render=()=>{};modal=(title,body)=>message=title+body;
 try{
  if(!moveLrp('x2',1)||state.lrps[0].id!=='x4'||state.lrps[1].priority!=='high')return false;
  if(moveLrp('x2',2)||!message.includes('Høy')||!message.includes('Middels')||state.lrps[1].id!=='x2'||state.lrps[1].priority!=='high'||changes!==1)return false;
  drafts['lrp:x2']={values:{priority:'high',problem:'Kladd'}};
  if(!moveLrp('x2',2,'medium')||state.lrps[2].priority!=='medium'||state.lrps[1].id!=='x1'||drafts['lrp:x2'].values.priority!=='medium'||drafts['lrp:x2'].values.problem!=='Kladd')return false;
  if(!moveLrp('x3',0,'high')||moveLrp('x3',-1)||moveLrp('x3',0)||moveLrp('x3',6))return false;
  return changes===3&&cleanImported({format:'IMM-Kompass',version:3,state},true).lrps.map(l=>l.id).join(',')==='x3,x4,x1,x2,x5,x0';
 }finally{markChanged=m;render=r;modal=dialog;delete drafts['lrp:x2'];state.lrps=[];}
})()`);
check('remap IDs before sorting imported draft links',`(()=>{
 const raw={format:'IMM-Kompass',version:3,state:{...state,lrps:[{id:'old',title:'Tidligere'},{id:'urgent',title:'Viktig',priority:'high'}]},drafts:{a:{kind:'lrp',id:'old',values:{title:'Utsett'}}}};
 const p=prepareImportedReview(raw),[first,last]=p.state.lrps;
 return first.title==='Viktig'&&last.priority==='unknown'&&p.drafts['lrp:'+last.id].values.title==='Utsett'&&raw.state.lrps[0].id==='old';
})()`);
check('missing values honest',`lrpPatientContext().includes('Ikke registrert')&&lrpPatientContext().includes('Ikke beregnet')`);
assert.doesNotMatch(fs.readFileSync(__dirname+'/index.template.html','utf8'),/data-page="archive"|Tidligere journaldata/);
check('legacy route redirects without losing journal',`(()=>{const rr=render,pp=persistCurrent,cc=closeHeaderMenus;render=()=>{};persistCurrent=()=>{};closeHeaderMenus=()=>{};try{route('journal');return page==='workspace'&&step===2&&state.journal.entries[0].id==='legacy';}finally{render=rr;persistCurrent=pp;closeHeaderMenus=cc;}})()`);
check('legacy journal and all ten checklist fields survive import',`(()=>{const b=cleanImported({format:'IMM-Kompass',version:3,state},true);return b.journal.entries[0].lrp==='Gammelt fiktivt notat'&&b.review.length===10&&b.review[3].note==='Fiktivt gammelt notat';})()`);

run(`state=blank();`);
check('new reviews default to quick mode',`quickRegistration()`);
run(`globalThis.quickList=saveMedication({name:'Fiktiv tablett',doseUnit:'tablett',entryBasis:'list',dose_entry:'1+1',quickEntry:true});quickList.id='m1';state.meds=[quickList];`);
check('listed dose does not confirm actual use',`actualUse(quickList).dose===''&&clinicalDoseBasis(quickList).dose==='1+1'&&clinicalDoseBasis(quickList).certainty==='unconfirmed'&&!state.lms.confirmed`);
check('presentation mode cannot change dose semantics',`(()=>{const before=JSON.stringify(quickList);state.lms.registrationMode='extended';return actualUse(quickList).dose===''&&before===JSON.stringify(quickList);})()`);
run(`globalThis.reported=saveMedication({name:'Fiktiv tablett',doseUnit:'tablett',entryBasis:'actual',dose_entry:'1',quickEntry:true},quickList);`);
check('explicit patient report updates actual use',`actualUse(reported).dose==='1'&&clinicalDoseBasis(reported).certainty==='reported'`);
check('list edit preserves earlier report and source observations',`(()=>{reported.observations.baseline={dose:'2',comment:'Fiktiv kilde'};const next=saveMedication({name:reported.name,doseUnit:'tablett',entryBasis:'list',dose_entry:'3',quickEntry:true},reported);return actualUse(next).dose==='1'&&next.observations.baseline.dose==='2'&&clinicalDoseBasis(next).conflict;})()`);
check('quick mode and dose basis survive import',`(()=>{state.lms.registrationMode='quick';const next=cleanImported({format:'IMM-Kompass',version:3,state},true);return next.lms.registrationMode==='quick'&&next.meds[0].entryDose==='1+1'&&!next.meds[0].actualUses.patient;})()`);
check('older reconciliation opens extended',`(()=>{const old=JSON.parse(JSON.stringify(state));delete old.lms.registrationMode;return cleanImported({format:'IMM-Kompass',version:3,state:old},true).lms.registrationMode==='extended';})()`);
check('quick draft fields preserved',`(()=>{const d=cleanDrafts({x:{kind:'med',id:'',values:{entryBasis:'list',dose_entry:'1+1',comment_entry:'Fiktivt'}}});return d['med:'].values.entryBasis==='list'&&d['med:'].values.dose_entry==='1+1';})()`);

check('registration mode never feeds listed dose into clinical engines',`(()=>{const all=()=>JSON.stringify({signals:lrpSignalFindings(),cascade:cascadeFindings(),renal:state.meds.map(m=>renalMedicineAssessment(m))});state.lms.registrationMode='quick';const a=all();state.lms.registrationMode='extended';return all()===a&&actualUse(state.meds[0]).dose==='';})()`);

check('comparison export separates listed dose from actual use',`(()=>{const e=comparisonExportData(),row=e.rows[0];return e.headers.some(h=>h.includes('Hurtigregistrering'))&&row.some(v=>v.includes('1+1')&&v.includes('faktisk bruk ikke bekreftet'))&&row.at(-1)==='Ikke registrert';})()`);
check('substance copy labels unconfirmed dose in both languages',`substanceDoseLine(state.meds[0],['fiktivt'],'no').includes('faktisk bruk ikke bekreftet')&&substanceDoseLine(state.meds[0],['fictional'],'en').includes('actual use not confirmed')`);
check('work note retains separate reported-use and listed-dose lines',`noteText().includes('Hurtigregistrert doseringsgrunnlag (oppgitt liste – faktisk bruk ikke bekreftet)')`);

run(`state=blank();state.meds=[{id:'med-a',name:'Fiktivt legemiddel'}];state.lrps=[{id:'lrp-a',title:'Fiktivt A',problem:'',kind:'Uavklart',priority:'unknown',medIds:['med-a'],sourceIds:['norrisk-hdir'],clarify:'Avklar grunnlag',source:''},{id:'lrp-b',title:'Fiktivt B',kind:'Reelt',priority:'high',sourceIds:[],medIds:[]}];sortLrpsByPriority(state.lrps);`);
check('cards expose number and unknown priority without inventing a plan',`lrpCards().includes('LRP 1')&&lrpCards().includes('Ikke vurdert')&&prioritizedLrpText().includes('Forslag til tiltak: Ikke registrert')`);
check('collapsed assessment keeps the correct bound fields',`(()=>{const h=lrpCards(),start=h.indexOf('lrp-assessment:lrp-b'),end=h.indexOf('</details>',start),section=h.slice(start,end);return start>0&&section.includes('><summary>Vurdering og tiltak</summary>')&&!section.includes(' open')&&['problem','evidence','clarify','action','monitor','source'].every(k=>section.includes('data-bind="lrps.0.'+k+'"'))&&h.indexOf('Beslutning og oppfølging')>end})()`);
check('copy preserves order, uncertainty and source',`prioritizedLrpText().indexOf('Fiktivt B')<prioritizedLrpText().indexOf('Fiktivt A')&&prioritizedLrpText().includes('Må avklares: Avklar grunnlag')&&prioritizedLrpText().includes('helsedirektoratet.no')`);
check('numbering and notes follow priority',`journalItems()[0].id==='lrp-b'&&prioritizedLrpText('lrp-a').includes('LRP 2')&&prioritizedLrpText('lrp-b').includes('LRP 1')`);
check('local reopen keeps IDs and order',`(()=>{const b=cleanImported({format:'IMM-Kompass',version:3,state},true);return b.lrps[0].id==='lrp-b'&&b.lrps[1].medIds[0]==='med-a'&&b.lrps[1].priority==='unknown';})()`);
check('new import remaps medication references',`(()=>{const b=cleanImported({format:'IMM-Kompass',version:3,state},false);return b.meds[0].id!=='med-a'&&b.lrps[1].medIds[0]===b.meds[0].id&&b.lrps[1].sourceIds[0]==='norrisk-hdir';})()`);
check('source attach deduplicates without overwriting own text',`(()=>{const m=markChanged;markChanged=()=>{};try{attachSourceToLrp('norrisk-hdir','lrp-a');attachSourceToLrp('norrisk-hdir','lrp-a');return state.lrps[1].sourceIds.length===1&&state.lrps[1].clarify==='Avklar grunnlag';}finally{markChanged=m;}})()`);
check('deleted medicine retains history and prompts review',`state.meds=[];lrpNeedsReview(state.lrps[1])&&lrpCards().includes('Fjernet legemiddel')&&state.lrps[1].title==='Fiktivt A'`);
check('unsafe ID/JSON does not enter links',`lrpIdList('["<script>","safe"]' ).join(',')==='safe'&&lrpIdList('not json').length===0`);
check('new import remaps open draft and all source fields with its medication',`(()=>{state=blank();state.meds=[{id:'m-old',name:'Fiktiv',observations:{baseline:{dose:'1'}}}];state.lrps=[{id:'l-old',title:'Fiktivt',medIds:['m-old']}];const raw={format:'IMM-Kompass',version:3,state,drafts:{x:{kind:'med',id:'m-old',values:{dose_baseline:'2',comment_baseline:'Kladd'}},y:{kind:'lrp',id:'l-old',values:{medIdsJson:'["m-old"]',sourceIdsJson:'["norrisk-hdir"]',title:'Egen kladd'}}}};const p=prepareImportedReview(raw),m=p.state.meds[0],l=p.state.lrps[0],src=p.state.lms.sourceList.find(s=>s.type===state.lms.sourceList.find(s=>s.id==='baseline').type);return m.id!=='m-old'&&l.medIds[0]===m.id&&p.drafts['lrp:'+l.id].values.medIdsJson===JSON.stringify([m.id])&&p.drafts['med:'+m.id].values['dose_'+src.id]==='2'&&p.drafts['med:'+m.id].values['comment_'+src.id]==='Kladd'&&p.drafts['lrp:'+l.id].values.sourceIdsJson==='["norrisk-hdir"]';})()`);
check('import never mutates input',`(()=>{const raw={format:'IMM-Kompass',version:3,state};const before=JSON.stringify(raw);prepareImportedReview(raw);return JSON.stringify(raw)===before;})()`);
console.log(`PASS: ${count} navigation, archive, checklist and legacy compatibility checks.`);
