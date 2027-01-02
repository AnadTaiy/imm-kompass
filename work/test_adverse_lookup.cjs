'use strict';
// The temporary lookup must behave like the existing adult symptom screen
// without adding a symptom, creating a finding or changing the saved review.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8');
const DATA=JSON.parse(read('data.json'));
DATA.catalog=JSON.parse(read('catalog/catalog.json'));
const context=vm.createContext({
 DATA,IMMCalc:require('./calculators.js'),URLSearchParams,URL,console,
 location:{href:'https://example.invalid/',search:''},
 document:{addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:{dataset:{}}},
 window:{addEventListener(){}},localStorage:{getItem:()=>null,setItem(){assert.fail('Unexpected write')}},
 crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){}
});
const run=src=>vm.runInContext(src,context);
const app=JSON.parse(read('app-files.json')).map(read).join('\n');
const end=app.lastIndexOf("if(resourceOnly){page='library'");
assert(end>0);
run(app.slice(0,end));
context.IMMDose=context.window.IMMDose;
const view=q=>run('adverseLookupView('+JSON.stringify(q)+')');
const clean=JSON.parse(run('JSON.stringify(blank())'));
for(const key of ['meds','lrps','diagnosisList'])assert.deepEqual(clean[key],[]);
for(const key of ['age','patientNumber','symptoms','weight','height'])assert(!clean.profile[key]);
assert.equal(view('').suggest,'');
run("state=blank();state.profile.symptoms='Hoste'");
assert.match(view('Kvalme').result,/Legg til et legemiddel/);
assert.doesNotMatch(run('adverseLookupPanel()'),/data-bind=|data-entry-input|data-action=|Hoste/);
run("const sourceDrug=DATA.catalog.meds.find(m=>m.name==='Nobligan kaps 50 mg');state.meds=[{...sourceDrug,id:'exercise',catalogId:sourceDrug.id,schedule:'Fast'}]");
assert.match(view('Svimmelhet').result,/Registrer alder/);
run("state.profile.age='17'");
assert.match(view('Svimmelhet').result,/utenfor/);
run("state.profile.age='65'");
const baseline=run('JSON.stringify([state,drafts])');
assert.match(view('svim').suggest,/data-adverse-term="Svimmelhet"/);
assert.doesNotMatch(view('svim').result,/reaction-frequency/);
assert.doesNotMatch(view('ikke svimmel').result,/reaction-frequency/);
assert.doesNotMatch(view('<img src=x>').result,/<img/);
const {result}=view('  SVIMMELHET ');
assert.match(result,/Nobligan kaps 50 mg/);
assert.match(result,/Bruk uavklart/);
assert.match(result,/Svært vanlig/);
assert.match(result,/0000-08268\.pdf#page=6/);
assert.match(result,/44 preparatomtaler/);
assert.doesNotMatch(result,/Hoste|Maskinlest frekvens/);
assert.equal(result,run("adverseScreenHtml(['Svimmelhet'])").replace('<h4>Bivirkningssøk</h4>','<h4>Oppslag i legemiddellisten</h4>'));
assert.equal(view('dizziness').result,result);
assert.equal(view('').result,'');
assert.equal(run('JSON.stringify([state,drafts])'),baseline);
run("state.meds[0].status='Pausert'");
assert.match(view('Svimmelhet').result,/Ingen aktuelle legemidler/);
run("state.meds[0].status='Uendret';state.meds[0].form='Fiktiv feil form'");
assert.match(view('Svimmelhet').result,/Mangler grunnlag for søk/);
run("state.meds[0].form=sourceDrug.form;DATA.adverseChecks={[reviewedAdverse(state.meds[0]).sha256]:'changed'}");
assert.match(view('Svimmelhet').result,/Ny fagkontroll kreves/);
assert.doesNotMatch(view('Svimmelhet').result,/reaction-frequency/);
console.log('PASS: independent symptom lookup, exact source, existing exclusions and unchanged review.');

// An unordered word/page index links to official documents, independently of clinical rules.
const spc=JSON.parse(read('spc-pages.json'));
const docs=spc.documents;
DATA.spcPages=spc;
assert.equal(docs.length,228);
for(const field of ['slug','sha256','ema'])assert.equal(new Set(docs.map(d=>d[field])).size,228);
for(const d of docs){
 assert.match(d.slug,/^[a-z0-9-]+$/);
 assert.match(d.sha256,/^[0-9a-f]{64}$/);
 assert.match(d.ema,/^\d+$/);
 assert(Number.isInteger(d.page)&&d.page>0&&Number.isInteger(d.last)&&d.last>=d.page);
 assert(Object.keys(d).every(k=>['title','slug','ema','page','last','sha256','catalog'].includes(k)));
}
const covered=new Set();
for(const [word,refs] of Object.entries(spc.words)){
 assert(/^\p{L}{2,55}$/u.test(word)&&word===word.toLowerCase());
 const seen=new Set();
 for(const [id,page] of refs){
  assert(Number.isInteger(id)&&docs[id]&&Number.isInteger(page)&&page>=docs[id].page&&page<=docs[id].last);
  const pair=id+'/'+page;
  assert(!seen.has(pair));seen.add(pair);covered.add(id);
 }
}
assert.equal(covered.size,228);
for(const [term,refs] of Object.entries(spc.words))spc.words[term]=refs.map(([i,p])=>i*100+p);
for(const [q,label] of [['kva','Kvalme'],['urt','Urtikaria'],['anafy','Anafylaksi'],['svim','Svimmelhet'],['dia','Diaré'],['dysp','Dyspné']]){
 assert.match(view(q).suggest,new RegExp('data-adverse-term="'+label+'"'));
 assert.match(run('adverseLookupView('+JSON.stringify(q)+',true).suggest'),new RegExp('data-adverse-term="'+label+'"'));
}
assert.equal(view('Urtikaria').suggest,'');
assert.equal(view('<img src=x>').suggest,'');
const matches=(q,f='',all=true)=>JSON.parse(run('JSON.stringify(spcPageMatches('+[q,f,all].map(v=>JSON.stringify(v)).join(',')+'))'));
assert.equal(matches('').rows.length,228);
for(const [term,n] of [['kvalme',170],['SVIMMELHET',119],['Hodepine',176]])assert.equal(matches(term).rows.length,n);
for(const bad of ['constructor','__proto__','<img src=x>','ukjenttestord','kvalm','kvalme ukjenttestord'])assert.equal(matches(bad,'Veklury').rows.length,0);
assert.equal(matches('kvalme hodepine','Veklury').rows[0].pages.join(),'7');
assert.equal(matches('KVALME','48229').rows[0].d.title,'Veklury');
assert.equal(matches('Kvalme','Obizur').rows[0].pages.join(),'6');
assert.equal(matches('Kvalme','Xydalba').rows[0].pages.join(),'5,6');
assert(docs.every(d=>d.catalog?.length===5&&d.catalog.every(Boolean)));
assert.equal(new Set(docs.map(d=>d.catalog[0])).size,228);
for(const d of docs){
 const [id,name,form,atc,ingredients]=d.catalog;
 const current=run('medicineIndex.get('+JSON.stringify(id)+')');
 const url='https://www.ema.europa.eu/no/documents/product-information/'+d.slug+'_no.pdf';
 const expected=current&&!current.withdrawn&&current.spc===url&&current.name===name&&current.form===form&&current.atc===atc&&
   [...current.ingredients].sort().join('|')===[...ingredients].sort().join('|');
 context.fixtureMed={id:'example',catalogId:id,name,form,atc,ingredients,spc:url,schedule:'Fast'};
 const size=run("state.profile.age='65';state.meds=[fixtureMed];spcListSources(DATA.spcPages.documents).size");
 assert.equal(size,expected?1:0,d.title);
}
run("state=blank();state.profile.age='65';const spcMeds=DATA.spcPages.documents.filter(d=>['Veklury','Obizur','Xydalba'].includes(d.title)).map(d=>medicineIndex.get(d.catalog[0]));state.meds=spcMeds.map((m,i)=>({...m,catalogId:m.id,id:'fiction'+i,schedule:'Fast'}))");
// A new checkout still contains the pre-upgrade catalogue without EMA links.
// First prove it produces no matches. Supply the three URL fixtures only in this
// isolated VM. On a normal build the test always exercises the actual FEST URLs.
if(!DATA.catalog.meta.parserVersion){
 assert.equal(matches('kvalme','',false).rows.length,0);
 run("for(const m of spcMeds){if(m.spc)throw Error('Unexpected seed URL');m.spc='https://www.ema.europa.eu/no/documents/product-information/'+m.name.split(' ')[0].toLowerCase()+'-epar-product-information_no.pdf'}");
}
run('delete DATA.adverseChecks');
const stamp=run('JSON.stringify([state,drafts])');
const refs=run("spcResultHtml('Kvalme','',false,0)");
assert.match(refs,/3 av 3 dokumenter/);
assert.match(refs,/veklury-epar-product-information_no\.pdf#page=7/);
assert.match(refs,/noopener noreferrer/);
assert.doesNotMatch(refs,/reaction-frequency|Svært vanlig|[?]q=|HOLD|karantene|Fagkontroll/i);
assert.equal(run('JSON.stringify([state,drafts])'),stamp);
for(const change of ["m.status='Pausert'","m.form='Feil'","m.name='Feil'","m.atc='X'","m.spc='https://example.invalid/'","m.ingredients=['Q']","m.catalogId='X'","m.actualUses={patient:{dose:'ikke tatt'}}"]){
 run("state.meds=JSON.parse("+JSON.stringify(stamp)+")[0].meds;for(const m of state.meds){"+change+"}");
 assert.equal(matches('kvalme','',false).rows.length,0,change);
}
run("state.meds=JSON.parse("+JSON.stringify(stamp)+")[0].meds;state.profile.age='17'");
assert.equal(matches('kvalme','',false).rows.length,0);
assert.equal(matches('kvalme').rows.length,170);
assert.equal(run("spcResultHtml('<img src=x>','',true,0)").includes('<img'),false);
console.log('PASS: 228 EMA documents, exact page links, list boundaries, complete pointer validation and no clinical imports.');
const detail=(title,term)=>{
 const {d,pages}=matches(term,title).rows.find(r=>r.d.title===title);
 context.row={d,pages,term};
 return run('spcExtract(row.d,row.pages,row.term)');
};
assert.match(detail('Veklury','kvalme'),/Vanlige.*Tabell 7.*Side 7/);
assert.match(detail('Veklury','sinusbradykardi'),/Ikke kjent.*etter markedsføring/);
assert.match(detail('Xydalba','kvalme'),/Vanlige.*Tabell 1.*Side 6/);
assert.match(detail('Xydalba','svimmelhet'),/Mindre vanlige/);
assert.match(detail('Obizur','anamnestisk reaksjon'),/Svært vanlige/);
assert.match(detail('Obizur','kvalme'),/uten egen frekvens.*overfølsomhet/);
assert.doesNotMatch(detail('Obizur','hodepine'),/Ikke kjent|vanlige/i);
assert.equal(detail('Xydalba','ototoksisitet'),'');
detail('Veklury','kvalme');
for(const patch of ["{...row.d,sha256:'0'.repeat(64)}","{...row.d,ema:'1'}","{...row.d,slug:'x'}","{...row.d,linkOnly:true}"]){
 assert.equal(run("spcExtract("+patch+",row.pages,row.term)"),'');
}
assert.equal(run("spcExtract(row.d,[8],row.term)"),'');
assert.equal(run("spcExtract(row.d,row.pages,'kvalme hodepine')"),'');
assert.equal(run("DATA.adverseChecks={[row.d.sha256]:'changed'};spcExtract(row.d,row.pages,row.term)"),'');
console.log('PASS: empty new review, exact table rows, qualifiers, negative controls and edition locks.');
run("delete DATA.adverseChecks;state.meds=JSON.parse("+JSON.stringify(stamp)+")[0].meds;state.profile.age='65';state.profile.symptoms='Kvalme\\nEgen fritekst'");
assert.match(run("spcRegistered()"),/Kvalme · 3 med ordtreff/);
assert.doesNotMatch(run("spcRegistered()"),/Egen fritekst/);
assert.match(run("spcResultHtml('kløe','Xydalba',true,0)"),/pruritus/);
assert.doesNotMatch(run("spcResultHtml('kløe','Xydalba',true,0)"),/Mindre vanlige|data-spc-draft/);
assert.doesNotMatch(run("spcResultHtml('nausea','Veklury',true,0)"),/<b>Vanlige/);
assert.match(run("spcResultHtml('Kvalme','',false,0)"),/data-spc-draft/);
assert.doesNotMatch(run("spcResultHtml('Kvalme','',true,0)"),/data-spc-draft/);
assert.equal(run("spcPageMatches('kvalme','',true,'dmp').rows.length"),0);
assert.equal(run("spcPageMatches('kvalme','',true,'ema').rows.length"),170);
assert.equal(run("spcOriginal({url:'https://example.invalid/x.pdf'})"),'');
const target=run("DATA.spcPages.documents.findIndex(d=>d.title==='Veklury')");
context.draftButton={dataset:{spcDraft:target,spcMed:run("state.meds.find(m=>m.name.startsWith('Veklury')).id")},closest:()=>({querySelector:()=>({value:'Kvalme',getAttribute:()=>'true'})})};
const prior=run('JSON.stringify([state,drafts])');
run('let call=null;lrpModal=(...args)=>{call=args};toast=()=>{};spcDraft(draftButton)');
assert.equal(run('call[1]'),1);
assert.match(run('call[2]'),/SPC 4.8.+Veklury.+side 7\nhttps:.*_no.pdf#page=7\nSHA-256 [0-9a-f]{64}/);
assert.equal(run('call[4].medIds[0]'),run("state.meds.find(m=>m.name.startsWith('Veklury')).id"));
assert.equal(run('JSON.stringify([state,drafts])'),prior);
run("call=null;drafts['lrp:']={values:{title:'Behold'}};spcDraft(draftButton)");
assert.equal(run('call'),null);
assert.equal(run("drafts['lrp:'].values.title"),'Behold');
run("delete drafts['lrp:'];state.profile.age='14';spcDraft(draftButton)");
assert.equal(run("call"),null);
assert.equal(run("spcRegistered()"),'');
console.log('PASS: symptom overview, exact source wording, age gate, manual LRP draft and existing draft protection.');

// Use a real attested row, freeze its observation date and mutate the guards individually.
const tableData=JSON.parse(read('spc-rows.json'));
// A document can contain both older rows and a separate lookup-only addition.
{
 const samples=Object.entries(tableData).filter(([,v])=>v.lookup);
 assert(samples.length>0);
 for(const [edition,t] of samples){
  const [origin,date]=Object.entries(t.urls)[0],x=t.lookup;
  const pages=t.rows.concat(x.rows).map(r=>r[1]);
  const src={sha256:edition,url:origin,page:Math.min(...pages),last:Math.max(...pages),
   table:{edition,origin,date,note:t.note,rows:t.rows,lines:t.lines},
   lookup:{edition,origin,date,note:x.note,rows:x.rows,lines:x.lines,lookupOnly:true}};
  if(origin.startsWith('https://www.ema.europa.eu/')){delete src.url;src.slug=origin.split('/').pop().split('_no.pdf')[0]}
  context.isolatedSource=src;
  run("Date.now=()=>Date.parse(isolatedSource.table.date+'T01:00:00Z');DATA.spcBlocked=[]");
  const probe=(patch,word,pg,all)=>{context.testPatch=patch;context.probeTerm=word;context.probePages=pg;
   return run('spcExtract(testPatch,probePages,probeTerm,'+all+')')};
  for(const [word,page,label] of x.rows){
   assert(probe(src,word,[page],true).includes('<b>'+label+'</b>'));
   assert.equal(probe(src,word,[page],false),'');
   assert.equal(probe(src,word,[page],undefined),'');
   assert.equal(probe(src,word,[page,page+1],true),'');
   for(const patch of [{lookupOnly:false},{edition:''},{date:'2000-01-01'},{origin:''},{note:''}])
    assert.equal(probe({...src,lookup:{...src.lookup,...patch}},word,[page],true),'');
   assert.equal(probe({...src,changed:true},word,[page],true),'');
   assert.equal(probe({...src,table:null},word,[page],true),'');
  }
  for(const [word,page] of t.rows)for(const all of [true,false])
   assert.equal(probe(src,word,[page],all),probe({...src,lookup:null},word,[page],all));
 }
 console.log('PASS: unchanged prior rows and independent source-only additions',samples.length);
}
// The separate paediatric table and the injection footnote never supply a patient result.
for(const [ending,approved,withheld] of [
 ['/1996-02608.pdf',['hikke','metabolsk acidose','svimmelhet ved intravenøs administrasjon'],['svimmelhet','krampeanfall','acidose','smerte','ødem','hypotermi']],
 ['/04-2944.pdf',['faryngitt','forsinket vekst','leddsmerter'],['rhinitt','somnolens','vekst','hodepine','dyspepsi','nekrose på injeksjonsstedet']],
 ['/2002-00550.pdf',['gingivitt','leukoderma','forhøyet senkningsrate'],['rhinitt','hirsutisme','astma','depresjon']]
]){
 const [edition,t]=Object.entries(tableData).find(([,t])=>Object.keys(t.urls).some(u=>u.endsWith(ending)));
 const origin=Object.keys(t.urls).find(u=>u.endsWith(ending)),date=t.urls[origin];
 const injection=ending==='/1996-02608.pdf';
 assert(t.lookupOnly && t.rows.length===(injection?5:18));
 context.scopedDoc={sha256:edition,url:origin,page:injection?18:5,last:injection?21:10,table:{...t,origin,edition,date}};
 run("Date.now=()=>Date.parse(scopedDoc.table.date+'T01:00:00Z');DATA.spcBlocked=[]");
 for(const word of approved)assert(t.rows.some(r=>r[0]===word));
 for(const word of withheld)assert(!t.rows.some(r=>r[0]===word));
 for(const [word,pg,grade]of t.rows){
  context.exactWord=word;context.exactPage=pg;
  const out=run("spcExtract(scopedDoc,[exactPage],exactWord,true)");
  const label=injection?'fotnote 2':'Bare barn';
  assert(out.includes(label)&&out.indexOf(label)<out.indexOf('<b>'+grade+'</b>'));
  assert(out.includes('Side '+pg));
  assert.equal(run("spcExtract(scopedDoc,[exactPage],exactWord,false)"),'');
  assert.equal(run("spcExtract(scopedDoc,[exactPage,exactPage+1],exactWord,true)"),'');
  assert.equal(run("spcExtract({...scopedDoc,changed:true},[exactPage],exactWord,true)"),'');
  assert.equal(run("spcExtract({...scopedDoc,table:{...scopedDoc.table,note:{}}},[exactPage],exactWord,true)"),'');
  if(injection){
   assert(!out.includes('Tabell i punkt'));
   assert.equal(run("spcExtract({...scopedDoc,table:{...scopedDoc.table,footnotePage:20}},[exactPage],exactWord,true)"),'');
  }
 }
}
console.log('PASS: injection footnote, separate paediatric scope, full terms and negative controls.');
const [edition,table]=Object.entries(tableData).find(([,t])=>t.note&&Object.keys(t.urls)[0].includes('legemiddelsok.no')&&t.rows.some(([word])=>word==='kvalme'));
const [origin,date]=Object.entries(table.urls)[0];
const [key,pg,category,soc]=table.rows.find(([word])=>word==='kvalme');
context.testRow={url:origin,sha256:edition,page:pg,last:pg,
 table:{edition,origin,date,rows:table.rows,note:table.note}};
context.testPage=pg;
run("Date.now=()=>Date.parse(testRow.table.date+'T01:00:00Z')");
const cell=run("spcExtract(testRow,[testPage],'Kvalme')");
for(const expectedText of [category,soc,table.note,'Side '+pg])assert(cell.includes(expectedText));
for(const patch of ["url:'https://example.invalid/'","changed:true","linkOnly:true","sha256:'0'","last:0",
 "table:{...testRow.table,date:'2000-01-01'}","table:{...testRow.table,date:'invalid'}"]){
 assert.equal(run("spcExtract({...testRow,"+patch+"},[testPage],'Kvalme')"),'');
}
assert.equal(run("spcExtract(testRow,[testPage+1],'Kvalme')"),'');
assert.equal(run("spcExtract(testRow,[testPage],'nausea')"),'');
assert.equal(run("spcExtract(testRow,[testPage],'kvalme og oppkast')"),'');
// Scope-limited results require an explicit document search and a visible qualification.
run("testRow.table.lookupOnly=true");
assert.equal(run("spcExtract(testRow,[testPage],'Kvalme')"),'');
assert.equal(run("spcExtract(testRow,[testPage],'Kvalme',false)"),'');
assert.equal(run("spcExtract(testRow,[testPage],'Kvalme',true)"),cell);
assert.equal(run("spcExtract({...testRow,table:{...testRow.table,note:''}},[testPage],'Kvalme',true)"),'');
run("delete testRow.table.lookupOnly");
assert.equal(run("DATA.spcBlocked=[testRow.sha256];spcExtract(testRow,[testPage],'Kvalme')"),'');
console.log('PASS: literal SPC category, source context, exact word and source version guards.');

// Multi-section results must show only pages in the selected product's scope.
const [multiSha,multi]=Object.entries(tableData).find(([,t])=>t.sections?.length>1);
const [multiUrl,multiDate]=Object.entries(multi.urls)[0], termPair=multi.rows.filter(r=>r[0]===multi.rows[0][0]);
context.multiDoc={slug:multiUrl.split('/').pop().slice(0,-7),sha256:multiSha,page:multi.sections[0][0],last:multi.sections.at(-1)[1],
 table:{edition:multiSha,origin:multiUrl,date:multiDate,rows:multi.rows,note:multi.note}};
context.multiTerm=termPair[0][0];context.multiPages=termPair.map(r=>r[1]);
run("Date.now=()=>Date.parse(multiDoc.table.date+'T03:00:00Z');DATA.spcBlocked=[]");
const onePage=run("spcExtract(multiDoc,multiPages.slice(1,2),multiTerm)");
assert(onePage.includes('Side '+termPair[1][1]+'<'));
assert(!onePage.includes('Side '+termPair[0][1]+'<'));
assert(run("spcExtract(multiDoc,multiPages,multiTerm)").includes('Side '+context.multiPages.join(', ')));
assert.equal(run("multiDoc.table.rows=multiDoc.table.rows.map(r=>r[1]===multiPages[1]?[...r.slice(0,3),'other']:r);spcExtract(multiDoc,multiPages,multiTerm)"),'');

// Nutrineal and the dialysis procedure share a table. No attribution to the solution alone.
{
 const [edition,t]=Object.entries(tableData).find(([,v])=>Object.keys(v.urls).some(u=>u.endsWith('/0000-08254.pdf')));
 const [[url,date]]=Object.entries(t.urls);
 context.dialysis={sha256:edition,url,page:4,last:5,table:{...t,origin:url,date,edition}};
 run("Date.now=()=>Date.parse(dialysis.table.date+'T01:00:00Z');DATA.spcBlocked=[]");
 assert.equal(t.rows.length,14);
 for(const [word,page,label] of t.rows){
  const call=(doc,pages,all)=>run("spcExtract("+doc+","+JSON.stringify(pages)+",'"+word+"',"+all+")");
  const s=call('dialysis',[page],true);
  assert(s.includes(t.note[page])&&s.indexOf(t.note[page])<s.indexOf('<b>'+label+'</b>'));
  assert(s.includes('Nutrineal eller til peritonealdialysen')&&s.includes('Side '+page));
  assert.equal(call('dialysis',[page],false),'');
  assert.equal(call('dialysis',[4,5],true),'');
  for(const patch of ['lookupOnly:false',"note:'Nutrineal'","note:{4:'Nutrineal',5:'Nutrineal'}","edition:''"]){
   assert.equal(call('{...dialysis,table:{...dialysis.table,'+patch+'}}',[page],true),'');
  }
 }
 for(const term of ['peritonitt','ubehag','kvalme','brekninger','hypokalsemi']){
  assert.equal(run("spcExtract(dialysis,[5],'"+term+"',true)"),'');
 }
}

// Look up a regimen only when the original table and its precise scope are present.
{
 const [sha,t]=Object.entries(tableData).find(([,v])=>Object.keys(v.urls).some(u=>u.endsWith('/docetaxel-accord-epar-product-information_no.pdf')));
 const [[url,date]]=Object.entries(t.urls);
 context.regimenDoc={slug:url.split('/').pop().slice(0,-7),sha256:sha,page:12,last:29,table:{...t,edition:sha,origin:url,date}};
 run("Date.now=()=>Date.parse(regimenDoc.table.date+'T03:00:00Z');DATA.spcBlocked=[]");
 for(const [word,page,grade] of t.rows){
  context.rWord=word;context.rPage=page;
  const rendered=run("spcExtract(regimenDoc,[rPage],rWord,true)");
  const contextText=t.note[page];
  assert(rendered.includes(contextText)&&rendered.indexOf(contextText)<rendered.indexOf('<b>'+grade+'</b>'));
  for(const [p,label] of Object.entries(t.note))if(+p!==page)assert(!rendered.includes(label));
  for(const note of [null,{},[],{...t.note,[page]:' '},{[page]:false}]){
   context.rNote=note;
   assert.equal(run("spcExtract({...regimenDoc,table:{...regimenDoc.table,note:rNote}},[rPage],rWord,true)"),'');
  }
  assert.equal(run("spcExtract(regimenDoc,[rPage],rWord,false)"),'');
  assert.equal(run("spcExtract(regimenDoc,[rPage,13],rWord,true)"),'');
  assert.equal(run("spcExtract({...regimenDoc,table:{...regimenDoc.table,lookupOnly:false}},[rPage],rWord,true)"),'');
 }
 assert.match(t.note[14],/100 mg.m² som monoterapi ved brystkreft/);
 assert.match(t.note[18],/100 mg.m² i kombinasjon med trastuzumab/);
 assert.match(t.note[19],/75 mg.m² i kombinasjon med kapecitabin/);
 assert.match(t.note[21],/prednison eller prednisolon og ADT .STAMPEDE/);
 console.log('PASS: exact source page and indication required for each regimen.');
}

{
 const sources=JSON.parse(read('spc-summaries.json'));
 let tested=0;
 for(const [edition,{urls,groups,matches,lookupOnly}] of Object.entries(sources)){
  for(const [origin,date] of Object.entries(urls)){
   const d=origin.includes('legemiddelsok.no')?{url:origin}:
    {slug:origin.split('/').pop().slice(0,-7),ema:origin.includes('stalevo')?'8314':'26427'};
   const [page,last]=d.ema==='8314'?[8,10]:d.ema==='26427'?[6,7]:origin.endsWith('/21-14255.pdf')?[5,7]:
    origin.endsWith('/05-3718.pdf')?[9,12]:origin.endsWith('/07-5209.pdf')?[8,12]:[9,14];
   context.reviewedDoc={...d,sha256:edition,page,last,summary:{origin,edition,date,lookupOnly,groups,matches}};
   run("Date.now=()=>Date.parse(reviewedDoc.summary.date+'T01:00:00Z');DATA.spcBlocked=[]");
   for(const [word,refs] of Object.entries(matches)){
    context.reviewWord=word;context.reviewRefs=refs;
    const call=(patch='',pages='reviewRefs',all='true')=>run(
     'spcExtract({...reviewedDoc,'+patch+'},'+pages+',reviewWord,'+all+')');
    const shown=call();
    for(const g of groups){
     const index=shown.indexOf('<b>'+g.values[word]+'</b>');
     assert(index>shown.indexOf(g.note)&&shown.includes(g.note)&&shown.includes('Side '+g.page));
    }
    assert(!/Vanlige|Sjeldne|Ikke kjent/.test(shown));
    assert.equal(call('','reviewRefs','false'),'');
    for(const pages of ['reviewRefs.slice(1)','reviewRefs.slice(0,-1)','reviewRefs.concat(99)','reviewRefs.slice().reverse()'])
     assert.equal(call('',pages),'');
    for(const patch of ['manualNote:true','table:{}','reported:{}','linkOnly:true','changed:true','bindings:[[[],1,2,2]]',
                       "sha256:''","url:'invalid'"])assert.equal(call(patch),'');
    for(const patch of ['lookupOnly:false',"origin:''","date:'2019-01-01'","edition:''","groups:[]","matches:{}",
       "groups:reviewedDoc.summary.groups.map(g=>({...g,note:' '}))","groups:reviewedDoc.summary.groups.slice(0,-1)",
       "groups:reviewedDoc.summary.groups.map(g=>({...g,values:{}}))"])
     assert.equal(call('summary:{...reviewedDoc.summary,'+patch+'}'),'');
    if(word==='svimmelhet'){
     assert.equal(call("summary:{...reviewedDoc.summary,groups:reviewedDoc.summary.groups.map(g=>({...g,values:{svimmelhet:'1 %'}}))}"),'');
     assert.equal(call("summary:{...reviewedDoc.summary,groups:reviewedDoc.summary.groups.map(g=>({...g,note:g.note.replace('placebo','')}))}"),'');
    }
    if(groups.length===2){
     assert.equal(call('summary:{...reviewedDoc.summary,groups:reviewedDoc.summary.groups.slice().reverse()}'),'');
     assert.equal(call('summary:{...reviewedDoc.summary,groups:reviewedDoc.summary.groups.map(g=>({...g,note:reviewedDoc.summary.groups[0].note}))}'),'');
    }
    if(['kvalme','diaré'].includes(word)){
     assert.equal(call("summary:{...reviewedDoc.summary,groups:reviewedDoc.summary.groups.map(g=>({...g,values:{[reviewWord]:'12 %'}}))}"),'');
    }
    run("DATA.spcBlocked=[reviewedDoc.sha256]");assert.equal(call(),'');run("DATA.spcBlocked=[]");
    context.reviewWord=word==='hodepine'?'headache':word+'x';
    assert.equal(call(),'');tested++;
   }
  }
 }
 assert.equal(tested,14);
 console.log('PASS: exact summary pages, paired observations, populations, dates and scope.');
}

{
 const sources=JSON.parse(read('spc-reported.json'));
 for(const [edition,s]of Object.entries(sources)){
  const d=s.origin.includes('legemiddelsok.no')?{url:s.origin}:{slug:s.origin.split('/').pop().slice(0,-7)};
  context.prop={...d,sha256:edition,page:s.page,last:s.page,reported:{...s,edition}};
  context.propPage=s.page;
  run("Date.now=()=>Date.parse(prop.reported.date+'T01:00:00Z');DATA.spcBlocked=[]");
  for(const [word,values]of Object.entries(s.values)){
   context.propTerm=word;
   const shown=run("spcExtract(prop,[propPage],propTerm,true)");
   assert(shown.includes(s.note)&&values.every(v=>shown.includes('<b>'+v+'</b>')));
   assert(!/Vanlige|Sjeldne|Ikke kjent/.test(shown));
   assert.equal(run("spcExtract(prop,[propPage],propTerm,false)"),'');
   assert.equal(run("spcExtract(prop,[propPage,propPage+1],propTerm,true)"),'');
   assert.equal(run("spcExtract(prop,[propPage],propTerm+'s',true)"),'');
   for(const patch of ['lookupOnly:false',"date:'2000-01-01'","note:''","origin:''","kind:'invalid'","values:{}",
      "values:{[propTerm]:['1.0']}","values:{[propTerm]:['Vanlige']}"]){
    assert.equal(run("spcExtract({...prop,reported:{...prop.reported,"+patch+"}},[propPage],propTerm,true)"),'');
   }
   for(const patch of ["changed:true","linkOnly:true","sha256:'x'","table:{}","manualNote:'x'"]){
    assert.equal(run("spcExtract({...prop,"+patch+"},[propPage],propTerm,true)"),'');
   }
   if(s.kind==='comparison'){
    assert.match(shown,/fra 12 år.*Kombinasjon .*Placebo .*Sikkerhetsprofil/);
    assert(!shown.includes('Tabell 1 ·'));
    assert.equal(run("spcExtract({...prop,reported:{...prop.reported,kind:'trial'}},[propPage],propTerm,true)"),'');
   }
   if(word==='hematuri')assert(shown.includes('Legemiddel <b>2,9 %</b> · Placebo <b>2,1 %</b>'));
   if(word==='monocytopeni')assert(shown.includes('Legemiddel <b>1,4 %</b> · Placebo <b>2,8 %</b>'));
  }
 }
 console.log('PASS: group-specific reported proportions, placebo order, no clinical grade and no list transfer.');
}

// A stale word posting must not bridge two SPCs in one PDF or resurrect
// an edition that only offers its original link. Exercise both query paths.
{
 const prior=DATA.spcPages;
 const src=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/spc-ema.json.gz')));
 const original=src.documents.find(d=>d.title==='Cimzia');
 assert.deepEqual(original.spans,[[10,14],[43,47]]);
 const d={...original};
 try{
  DATA.spcPages={documents:[d],stride:512,words:{utslett:[9,10,15,42,47,48],kløe:[15,42],feber:[15,47]}};
  const result=matches('utslett').rows[0];
  assert.deepEqual(result.pages,[10,47]);
  assert.deepEqual(result.exact,[10,47]);
  assert.deepEqual(matches('hudutslett').rows[0].pages,[10,47]);
  assert.deepEqual(matches('utslett feber').rows[0].pages,[47]);
  assert.equal(matches('kløe').rows.length,0);
  assert.equal(matches('utslett','',false).rows.length,0);
  for(const bad of [{changed:true},{linkOnly:true},{spans:[]},{spans:null}]){
   DATA.spcPages.documents=[{...original,...bad}];
   assert.equal(matches('utslett').rows.length,0);
   assert.equal(matches('hudutslett').rows.length,0);
   assert(!run("spcResultHtml('utslett','Cimzia',true,0)").includes('#page='));
   assert(!run("spcResultHtml('','Cimzia',true,0)").includes('#page='));
  }
 }finally{DATA.spcPages=prior;}
 console.log('PASS: separate SPC intervals, withheld editions, stale links, aliases and multiword hits.');
}

{
 const ages=JSON.parse(read('spc-ages.json'));
 const [sha256,source]=Object.entries(ages).find(([id])=>id.startsWith('57d0d21'));
 const url=Object.keys(source.urls).find(u=>u.endsWith('/11-8762.pdf'));
 const {checked:date,product}=source.urls[url];
 const ageTable={edition:sha256,origin:url,date,product,lookupOnly:true,rows:source.rows};
 const d={sha256,url,title:'Elvanse',page:10,last:11,ageTable};
 const prior=DATA.spcPages;
 DATA.spcPages={documents:[d],stride:512,words:{aggresjon:[10]}};
 const extract=run('spcExtract'),html=run('spcResultHtml'),saved=run('Date.now');
 const blocked=DATA.spcBlocked,checks=DATA.adverseChecks;
 try{
  context.controlDate=date;
  run("Date.now=()=>Date.parse(controlDate+'T12:00:00Z')");
  DATA.spcBlocked=[];DATA.adverseChecks={};
  const word='aggresjon',visible=html(word,'Elvanse',true,0,'dmp',true);
  assert.match(visible,/Elvanse 30 mg kapsler, harde/);
  assert.match(visible,/Barn \(6 til 12 år\) · <b>Vanlige<\/b>.*Ungdom \(13 til 17 år\) · <b>Mindre vanlige<\/b>.*Voksne · <b>Frekvens ikke kjent<\/b>/);
  assert(visible.includes(url+'#page=10'));
  assert(!visible.includes('data-spc-draft'));
  assert.equal(extract(d,[10],word,false),'');
  assert.equal(extract(d,[10],'Raynauds fenomen',true),'');
  assert.equal(extract(d,[10],'hodepine',true),'');
  assert.equal(extract(d,[10,11],word,true),'');
  assert.equal(extract(d,[11],word,true),'');
  for(const patch of [{changed:true},{linkOnly:true},{manualNote:'x'},{archived:true},{url:url+'x'},{sha256:''},{bindings:[]},{spans:[]},{table:{}}])
   assert.equal(extract({...d,...patch},[10],word,true),'');
  const row=source.rows.find(r=>r[0]===word);
  for(const grades of [{...row[2],Voksne:'25 %'},{...row[2],Voksne:null},{...row[2],Andre:'Vanlige'},{Voksne:'Vanlige'}]){
   const bad=[...row];bad[2]=grades;
   assert.equal(extract({...d,ageTable:{...ageTable,rows:[bad]}},[10],word,true),'');
  }
  assert(run("spcVerifiedSuggestions('aggre','elvanse','dmp')").includes('Aggresjon'));
  assert.equal(run("spcVerifiedSuggestions('aggre','elvanse','ema')").length,0);
  assert.equal(run("spcVerifiedSuggestions('aggre','silarosa','dmp')").length,0);
  DATA.spcBlocked=[sha256];assert.equal(extract(d,[10],word,true),'');
  assert.equal(run("spcVerifiedSuggestions('aggre','elvanse','dmp')").length,0);
  DATA.spcBlocked=[];DATA.adverseChecks[sha256]='changed';assert.equal(extract(d,[10],word,true),'');
  DATA.adverseChecks={};
  run('Date.now=()=>Date.parse(controlDate)+35*86400000');
  assert.equal(extract(d,[10],word,true),'');
 }finally{
  DATA.spcPages=prior;DATA.spcBlocked=blocked;DATA.adverseChecks=checks;
  context.clock=saved;run('Date.now=clock');
 }
 console.log('PASS: age columns, product, page, vocabulary, exclusions, stale and patient isolation.');
}

{
 const files=JSON.parse(read('spc-wording.json'));
 const [sha256,row]=Object.entries(files).find(([h])=>h.startsWith('e75e21a'));
 const url=Object.keys(row.urls)[0],date=row.urls[url];
 const wording={edition:sha256,origin:url,date,rows:row.rows,note:row.note,lookupOnly:true,statement:row.statement};
 const d={sha256,url,wording,title:'Provera',page:4,last:4};
 const prior=DATA.spcPages,clock=run('Date.now'),checks=DATA.adverseChecks,blocked=DATA.spcBlocked;
 try{
  DATA.spcPages={documents:[d],stride:512,words:{hodepine:[4]}};
  context.checkDate=date;
  run("Date.now=()=>Date.parse(checkDate+'T12:00:00Z')");
  DATA.spcBlocked=[];DATA.adverseChecks={};
  const html=run('spcResultHtml'),get=run('spcExtract');
  const result=html('hodepine','Provera',true,0);
  assert(result.includes('«det foreligger ikke tilstrekkelige data for å angi frekvens av bivirkningene»'));
  assert(!result.includes('Ikke kjent')&&!result.includes('Med frekvens')&&!result.includes('data-spc-draft'));
  assert(!html('hodepine','Provera',true,0,'',true).includes('Provera 5 mg'));
  assert.equal(get(d,[4],'hodepine',false),'');
  assert.equal(get(d,[4,5],'hodepine',true),'');
  assert.equal(get(d,[4],'hode',true),'');
  for(const patch of [{table:{}},{changed:true},{manualNote:'x'},{linkOnly:true},{bindings:[]},{url:''},{sha256:''}])
   assert.equal(get({...d,...patch},[4],'hodepine',true),'');
  for(const change of [{edition:''},{date:'2001-01-01'},{statement:''},{rows:row.rows.concat(row.rows)},{lookupOnly:false}])
   assert.equal(get({...d,wording:{...wording,...change}},[4],'hodepine',true),'');
  DATA.spcBlocked=[sha256];
  assert.equal(get(d,[4],'hodepine',true),'');
 }finally{
  context.clock=clock;run('Date.now=clock');
  DATA.spcPages=prior;DATA.spcBlocked=blocked;DATA.adverseChecks=checks;
 }
 console.log('PASS: source wording, missing estimates, strict term, scope, expiry and product checks.');
}

{
 const [sha256,data]=Object.entries(JSON.parse(read('spc-rows.json'))).find(([h])=>h.startsWith('383056c2f28b'));
 const url=Object.keys(data.urls)[0],date=data.urls[url];
 const d={sha256,url,table:{...data,edition:sha256,origin:url,date},page:10,last:13};
 const clock=run('Date.now'),checks=DATA.adverseChecks,blocked=DATA.spcBlocked;
 try{
  DATA.spcBlocked=[];DATA.adverseChecks={};context.checkDate=date;
  run("Date.now=()=>Date.parse(checkDate+'T12:00:00Z')");
  const get=run('spcExtract');
  assert.equal(data.rows.length,3);
  for(const [term,p,grade] of [['palpitasjoner',11,'Mindre vanlige'],['hypertensjon',11,'Vanlige'],['reaksjon på infusjonsstedet',12,'Svært vanlige']]){
   const row=get(d,[p],term,true);
   assert(row.includes('fotnote b på side 13')&&row.includes('379 pasienter')&&row.includes('<b>'+grade+'</b>'));
   assert(row.indexOf('fotnote b')<row.indexOf('<b>'));
   assert.equal(get(d,[p],term,false),'');
   assert.equal(get(d,[p,13],term,true),'');
   assert.equal(get({...d,table:{...d.table,note:{}}},[p],term,true),'');
  }
  for(const q of ['flebitt','uregelmessige hjerteslag','hjerteslag','dobbeltsyn','smerter','brystsmerter','reaksjon','infusjonsstedet','infeksjon på infusjonsstedet']){
   for(const p of [10,11,12,13])assert.equal(get(d,[p],q,true),'');
  }
 }finally{
  context.clock=clock;run('Date.now=clock');DATA.adverseChecks=checks;DATA.spcBlocked=blocked;
 }
 console.log('PASS: Produodopa table boundaries, full phrase and Duodopa footnote exclusions.');
}
