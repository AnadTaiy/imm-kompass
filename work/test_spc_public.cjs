'use strict';
// Compare every published pointer to the raw indexes without executing the app.
// Run after building: node work/test_spc_public.cjs [project-root]
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync, readdirSync } = require('node:fs');
const path = require('node:path');
const { gunzipSync } = require('node:zlib');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const read = name => readFileSync(path.join(root, name));

function decode(text) {
  const bytes = Buffer.from(text, 'base64');
  assert.equal(bytes.toString('base64'), text, 'Invalid base64');
  const result = [];
  let value = 0, delta = 0, factor = 1;
  for (const byte of bytes) {
    delta += (byte & 127) * factor;
    if (byte & 128) {
      factor *= 128;
      assert(factor <= docs.length * 512, 'Overlong delta');
    } else {
      value += delta;
      assert(byte > 0 && value < docs.length * 512, 'Invalid or noncanonical delta');
      result.push(value);
      delta = 0;
      factor = 1;
    }
  }
  assert.equal(factor, 1, 'Incomplete delta');
  return result;
}

const html = read('site/index.html').toString('utf8');
const entries = [...html.matchAll(/window\.IMM_SPC_PAGES\s*=\s*(\[[^;]+\]);/g)];
assert.equal(entries.length, 1, 'Expected one SPC manifest');
const manifest = JSON.parse(entries[0][1]);
const files = new Set(), docs = [], words = new Map();
for (const [i, row] of manifest.entries()) {
  assert.equal(row.length, 2);
  const [file, integrity] = row;
  assert.match(file, /^assets\/spc-pages-[a-f0-9]{20}\.js$/);
  assert(!files.has(file), file);
  files.add(file);
  const bytes = read('site/' + file);
  const sha = createHash('sha256').update(bytes).digest();
  assert.equal(file, 'assets/spc-pages-' + sha.toString('hex').slice(0,20) + '.js');
  assert.equal(integrity, 'sha256-' + sha.toString('base64'), file);
  const script = bytes.toString('utf8');
  const prefix = "window.IMM_SPC_SHARDS[" + i + "]=JSON.parse('";
  assert(script.startsWith(prefix) && script.endsWith("');"), file);
  const [type, chunk] = JSON.parse(script.slice(prefix.length, -3).replace(/\\(['\\])/g, '$1'));
  assert(Array.isArray(chunk) && chunk.length, file);
  if (type === 'documents') {
    assert.equal(words.size, 0, file);
    docs.push(...chunk);
  } else {
    assert.equal(type, 'words');
    for (const [term, encoded] of chunk) {
      assert(!words.has(term), 'Duplicate term ' + term);
      words.set(term, encoded);
    }
  }
}
const onDisk = readdirSync(path.join(root, 'site/assets')).filter(f => /^spc-.*\.js$/.test(f));
assert.deepEqual(new Set(onDisk.map(name => 'assets/' + name)), files, 'Stale SPC asset');

const expected = new Map(), urls = new Set(), blocked = new Set();
const wording=JSON.parse(read('work/spc-wording.json'));
const wordingLeft=new Set(Object.values(wording).flatMap(w=>Object.keys(w.urls)));
assert.equal(Object.values(wording).reduce((n,w)=>n+w.rows.length,0),65);
const ageTables=JSON.parse(read('work/spc-ages.json'));
const agesLeft=new Set(Object.values(ageTables).flatMap(s=>Object.keys(s.urls)));
assert.equal(agesLeft.size,16);
const tables = JSON.parse(read('work/spc-rows.json'));
const exclusions = new Map(Object.entries(JSON.parse(read('work/spc-unavailable.json'))));
const reported = new Map(Object.entries(JSON.parse(read('work/spc-reported.json'))));
const summaries=JSON.parse(read('work/spc-summaries.json'));
const summariesLeft=new Set(Object.values(summaries).flatMap(s=>Object.keys(s.urls)));
const bound = new Set();
let rowCount = 0;
const conflicts = JSON.parse(read('work/spc-conflicts.json'));
const replaced = new Set(), manual = new Set(), reconciled = new Set();
const rechecks = new Map([
  ['48912',['Ayvakyt',790356,[[10,18]],942]],
  ['25415',['Cosentyx',1833710,[[7,10],[33,36],[72,75]],1342]],
  ['44058',['Erleada',1783433,[[8,10],[28,30]],788]],
  ['4010',['Tepadina',1935227,[[8,13],[26,30]],1144]],
  ['13200',['Xeljanz',1672678,[[15,24],[64,71],[102,109]],3130]]
]);
const pageCounts = new Map();
let offset = 0, omitted = 0, references = 0;
for (const file of ['spc-pages.json', 'spc-ema.json.gz', 'spc-dmp.json.gz']) {
  const bytes = read('work/' + file);
  const source = JSON.parse(file.endsWith('.gz') ? gunzipSync(bytes) : bytes);
  for (const [i, d] of source.documents.entries()) {
    const url = d.url || 'https://www.ema.europa.eu/no/documents/product-information/' + d.slug + '_no.pdf';
    assert(!urls.has(url) && !d.changed, url);
    urls.add(url);
    assert.match(d.sha256, /^[a-f0-9]{64}$/);
    if (d.linkOnly) assert(!('page' in d || 'last' in d), url);
    else assert(Number.isInteger(d.page) && Number.isInteger(d.last) && 1 <= d.page && d.page <= d.last && d.last < 512, url);
    const built = docs[offset + i], target = { ...d };
    delete target.receipt;
    if ('replaces' in d) {
      assert(d.manualNote && !d.ema && d.replaces && !d.receipt);
      assert.equal(d.replaces,conflicts[url],url);
      assert.notEqual(d.replaces,d.sha256,url);
      replaced.add(url);
      delete target.replaces;
    }
    if (d.manualNote || d.spans) {
      manual.add(url);
      assert(d.manualNote.trim() && !d.linkOnly && !built.bindings && !built.table);
      assert(d.ema ? !d.catalog && !d.catalogs : replaced.has(url));
      assert.equal(d.spans[0][0],d.page);
      assert.equal(d.spans.at(-1)[1],d.last);
      let end=0;
      for (const span of d.spans) {
        assert(span.length===2 && span.every(Number.isInteger) && end<span[0] && span[0]<=span[1]);
        end=span[1];
      }
      if (d.ema==='36249') {
        assert.deepEqual(d.spans,[[6,8],[18,20],[30,32]]);
        assert.match(d.manualNote,/75 mg.*150 mg.*300 mg.*C09CA04.*C09DA04/);
      }
      if (d.ema==='21324') {
        assert.deepEqual(d.spans,[[9,11]]);
        assert.match(d.manualNote,/10 mg.*L04AA40.*L01BB04/);
      }
      if (url.endsWith('/0000-07417.pdf')) {
        assert.deepEqual(d.spans,[[7,11]]);
        assert.match(d.manualNote,/Cymevene 500 mg/);
      }
      if (url.endsWith('/13-9714.pdf')) {
        assert.deepEqual(d.spans,[[11,17]]);
        assert(d.manualNote.includes('Methotrexat Accord 100 mg/ml'));
      }
      if (url.endsWith('/1995-02113.pdf')) {
        assert.deepEqual(d.spans,[[5,7]]);
        assert.match(d.manualNote,/Xanor Depot 0,5 mg og 3 mg.*gjelder 3 mg/);
      }
      if (d.title==='Cimzia') assert.deepEqual(d.spans,[[10,14],[43,47]]);
    }
    if (d.conflictNote) assert(built.changed && built.linkOnly && !built.table && !built.page);
    if (exclusions.has(url)) {
      const {edition, reason, archived, unsafe} = exclusions.get(url);
      assert.equal(d.sha256,edition);
      assert(d.linkOnly && reason && typeof archived==='boolean' && typeof unsafe==='boolean');
      Object.assign(target,{reason, archived, unsafe});
      exclusions.delete(url);
    }
    if (d.ema==='21985' && d.slug==='pemetrexed-accord-epar-product-information') {
      assert.match(d.title,/Kun 25 mg\/ml konsentrat til infusjonsvæske, oppløsning\. Pulverformene er utelatt/);
      assert.deepEqual([d.page,d.last],[8,11]);
      assert(!built.catalog && !built.catalogs && !built.bindings && !built.table);
    }
    if (d.pageCheck) {
      const [title,size,intervals] = rechecks.get(d.ema);
      assert.equal(d.title,title);
      assert.equal(conflicts[url],d.sha256);
      assert.equal(d.pageCheck.bytes,size);
      assert.deepEqual(d.spans,intervals);
      assert.equal(d.pageCheck.checked,'2026-12-27');
      assert(d.pageCheck.previousDate < d.pageCheck.checked);
      assert.match(d.pageCheck.previousSha256,/^[0-9a-f]{64}$/);
      assert.notEqual(d.pageCheck.previousSha256,d.sha256);
      assert(!d.receipt && !built.bindings && !built.catalog && !built.catalogs && !built.table && !built.reported);
      if (!built.changed) assert(built.checked >= d.pageCheck.checked && !built.linkOnly && built.manualNote);
      reconciled.add(url);
      delete target.pageCheck;
    } else if (conflicts[url] === d.sha256) {
      assert.equal(built.changed, true, url);
      blocked.add(url);
    }
    // A sync can add locks or a newer successful check to an unchanged edition.
    if (built.changed) {
      Object.assign(target, { changed:true, linkOnly:true });
      delete target.bindings;
      delete target.page;
      delete target.last;
      delete target.spans;
      delete target.manualNote;
    } else if (built.checked) {
      assert.match(built.checked, /^\d{4}-\d\d-\d\d$/);
      assert.equal(new Date(built.checked).toISOString().slice(0,10), built.checked);
      target.checked = built.checked;
    }
    const table = tables[d.sha256], checked = table?.urls[url];
    if (checked) {
      bound.add(url);
      if (!built.linkOnly) {
        target.table = {edition:d.sha256,origin:url,date:built.checked > checked ? built.checked : checked,
          rows:table.rows,note:table.note};
        if (table.lookupOnly) {
          assert.equal(table.lookupOnly,true);
          if(typeof table.note==='string')assert(table.note.trim());
          else {
            assert(!d.bindings&&!table.lines&&!table.sections&&!table.pairedPages);
            assert(!Array.isArray(table.note));
            const pages=new Set(table.rows.map(row=>String(row[1])));
            assert(pages.size>=1);
            assert.deepEqual(new Set(Object.keys(table.note)),pages);
            const labels=Object.values(table.note).map(text=>text.trim());
            assert(labels.every(Boolean)&&new Set(labels).size===pages.size);
          }
          target.table.lookupOnly=true;
        }
        if (table.footnotePage!==undefined) {
          assert(url.endsWith('/1996-02608.pdf') && table.lookupOnly);
          assert.equal(table.footnotePage,21);
          assert(Object.values(table.note).every(t=>t.includes('fotnote 2')&&t.includes('side 21')));
          target.table.footnotePage=table.footnotePage;
        }
        if (table.lines) target.table.lines = table.lines;
        const terms = new Set(table.rows.map(r=>r[0]));
        assert.deepEqual(table.phrases||[],table.rows.filter(r=>r[0].includes(' ')).map(r=>r[0]));
        if (table.pairedPages) {
          assert(table.lookupOnly && !table.sections && !table.lines && !d.bindings);
          assert.equal(table.pairedPages.length,2);
          assert(table.pairedPages[0]<table.pairedPages[1]);
          target.table.pairedPages=table.pairedPages;
          for (const word of terms) {
            assert.deepEqual(source.words[word].filter(([j])=>j===i).map(([,p])=>p).sort((a,b)=>a-b),table.pairedPages);
          }
        }
        const spans = table.sections || table.pairedPages?.map(p=>[p,p]) || [[d.page,d.last]];
        assert.equal(terms.size*spans.length,table.rows.length);
        for (const term of terms) {
          const rows = table.rows.filter(r=>r[0]===term);
          assert.equal(new Set(rows.map(r=>JSON.stringify(r.slice(2)))).size,1);
          for(const [lo,hi] of spans)assert.equal(rows.filter(r=>lo<=r[1] && r[1]<=hi).length,1);
        }
        for (const [term, pg, grade, soc] of table.rows) {
          if (grade==='sjelden') {
            assert(table.lookupOnly && table.note.includes('Fotnote 1') && table.note.includes('«sjelden»'));
            assert(url.endsWith('/14-10100.pdf') && term==='ryggsmerter' && pg===11);
          } else if (grade==='sjeldne'||grade==='mindre vanlige') {
            assert(url.endsWith('/16-11455.pdf') && pg===11 && table.phrases.includes(term));
            assert(table.note.includes('Tabell 6') && table.note.includes('voksne'));
            assert.equal(grade,term==='hardhet på infusjonsstedet'?'sjeldne':'mindre vanlige');
          } else if (grade==='Ukjent frekvens') {
            assert(table.lookupOnly && table.note.includes('«Ukjent frekvens»'));
            assert.equal(built.table.rows.find(r=>r[0]===term)?.[2],grade);
          } else {
            assert(['Svært vanlige','Vanlige','Mindre vanlige','Sjeldne','Svært sjeldne','Ikke kjent'].includes(grade));
          }
          assert(soc);
          if (term.includes(' ')) {
            assert(table.lookupOnly && !d.bindings && !table.sections && !table.lines && !table.pairedPages);
            const tokens=term.split(' ');
            assert(tokens.every(t=>!terms.has(t)) && !source.words[term]);
            const pages=tokens.map(t=>source.words[t].filter(([j])=>j===i).map(([,p])=>p));
            assert.deepEqual(pages[0].filter(p=>pages.every(list=>list.includes(p))),[pg]);
          } else if(typeof table.note!=='string'){
            assert(table.lookupOnly);
            assert.deepEqual(source.words[term].filter(([j])=>i===j).map(([,p])=>p),[pg]);
          } else assert(source.words[term].some(([j,p])=>i===j && pg===p));
          rowCount++;
        }
      }
    }
    if(table?.lookup&&checked&&!built.linkOnly){
      const x=table.lookup;
      assert(!table.lookupOnly && x.lookupOnly===true && x.note===table.note && x.note.trim());
      assert.deepEqual(x.urls,table.urls);
      assert(!d.spans&&!d.bindings?.some(([,lo,hi,n])=>lo!==d.page||hi!==d.last||n!==1));
      target.lookup={edition:d.sha256,origin:url,date:target.table.date,note:x.note,rows:x.rows,lookupOnly:true};
      if(x.lines)target.lookup.lines=x.lines;
      const old=new Set(table.rows.map(r=>r[0]));
      assert.equal(new Set(x.rows.map(r=>r[0])).size,x.rows.length);
      for(const [term,pg,grade,system] of x.rows){
        assert(pg>=d.page&&pg<=d.last&&system);
        assert(['Svært vanlige','Vanlige','Mindre vanlige','Sjeldne','Svært sjeldne','Ikke kjent'].includes(grade));
        const tokens=term.split(' ');
        assert(tokens.every(t=>!old.has(t)));
        if(tokens.length>1)assert(!d.bindings&&!x.lines&&x.phrases.includes(term));
        const pages=tokens.map(t=>source.words[t].filter(([j])=>j===i).map(([,p])=>p));
        assert.deepEqual(pages[0].filter(p=>pages.every(list=>list.includes(p))),[pg]);
        rowCount++;
      }
    }
    const observed=reported.get(d.sha256);
    if(observed?.origin===url){
      reported.delete(d.sha256);
      assert(!table&&!d.manualNote&&observed.lookupOnly===true&&observed.note.trim());
      assert(['trial','summary','comparison'].includes(observed.kind));
      if(observed.kind==='comparison'){
        assert.equal(d.slug,'symkevi-epar-product-information');
        assert.equal(observed.page,9);
        assert.match(observed.note,/ivakaftor.*fra 12 år.*placebo/);
        assert.deepEqual(observed.values,{hodepine:['14 %','11 %'],nasofaryngitt:['12 %','10 %']});
      }
      for(const [term,rates] of Object.entries(observed.values)){
        assert.deepEqual(source.words[term].filter(([j])=>i===j).map(([,p])=>p),[observed.page]);
        assert.equal(rates.length,observed.kind==='summary'?1:2);
        for(const value of rates)assert.match(value,observed.kind==='comparison'?/^[1-9][0-9]? %$/:/^(?:[0-9]|[1-9][0-9]),[0-9] %$/);
      }
      if(!built.linkOnly){
        target.reported={...observed,edition:d.sha256,date:built.checked>observed.date?built.checked:observed.date};
      }
    }
    const summary=summaries[d.sha256];
    if(summary?.urls[url]){
      assert(summariesLeft.delete(url));
      const {groups,matches,lookupOnly}=summary,date=summary.urls[url];
      assert(!table&&!observed&&!d.manualNote&&lookupOnly===true);
      assert(!d.bindings?.some(([,lo,hi,n])=>lo!==d.page||hi!==d.last||n!==1));
      for(const [term,pages] of Object.entries(matches)){
        assert(pages.length>1);
        assert.deepEqual(source.words[term].filter(([j])=>i===j).map(([,p])=>p),pages);
        for(const g of groups)assert(g.note.trim()&&g.values[term]&&pages.includes(g.page));
      }
      if(d.ema==='26427'){
        assert.deepEqual(matches,{nasofaryngitt:[6,7]});
        assert.equal(groups[0].page,6);
        assert.equal(groups[0].values.nasofaryngitt,'9 %');
        assert(groups[0].note.includes('høyere doser'));
      }else if(d.ema==='8314'){
        assert.equal(groups[0].page,8);
        assert.equal(groups[0].values.dyskinesier,'ca. 19 %');
        assert.equal(groups[0].values.kromaturi,'ca. 10 %');
        assert.equal(groups[0].values.kvalme,'Kvalme og diaré, henholdsvis ca. 15 % og 12 %');
        assert.equal(groups[0].values.kvalme,groups[0].values['diaré']);
      }else if(url.endsWith('/05-3718.pdf')||url.endsWith('/07-5209.pdf')){
        assert.deepEqual(matches,{svimmelhet:[9,10,12]});
        assert.equal(groups.length,1);
        assert.equal(groups[0].page,9);
        assert.equal(groups[0].values.svimmelhet,'1 % eller mer');
        assert.match(groups[0].note,/losartan og hydroklortiazid.*essensiell hypertensjon.*høyere forekomst enn ved placebo/);
      }else if(url.endsWith('/21-14255.pdf')){
        assert.equal(groups[0].page,5);
        assert.equal(groups[0].values.somnolens,'≥5 %');
        assert.match(groups[0].note,/133 kvinner.*placebo .128/);
      }else{
        assert.match(url,/\/22-1521[789]\.pdf$/);
        assert.deepEqual(groups.map(g=>g.page),[10,12]);
        assert.match(groups[0].note,/Voksne.*1 372/);
        assert.match(groups[1].note,/Barn fra 1 år.*55 barn.*BCHILD/);
        assert.deepEqual(groups.map(g=>g.values),[{hodepine:'20,3 %',pyreksi:'23,4 %'},{hodepine:'33 %',pyreksi:'33 %'}]);
      }
      if(!built.linkOnly)target.summary={edition:d.sha256,origin:url,date:built.checked>date?built.checked:date,
        groups,matches,lookupOnly};
    }
    const age=ageTables[d.sha256];
    if(age){
      const {checked:date,product}=age.urls[url];
      assert(agesLeft.delete(url)&&!table&&!summary&&!observed&&!d.spans&&!d.bindings&&!d.manualNote);
      assert.equal(age.lookupOnly,true);
      assert.equal(new Set(age.rows.map(r=>r[0])).size,age.rows.length);
      for(const [word,page,grades,organ,literal] of age.rows){
        assert.equal(word,literal.toLowerCase());
        assert(organ.trim());
        assert.deepEqual(Object.keys(grades).sort(),['Barn (6 til 12 år)','Ungdom (13 til 17 år)','Voksne']);
        assert(Object.values(grades).every(g=>['Svært vanlige','Vanlige','Mindre vanlige','Ikke kjent','Frekvens ikke kjent'].includes(g)));
        const hits=word.split(' ').map(w=>source.words[w].filter(([j])=>j===i).map(([,p])=>p));
        assert.deepEqual(hits[0].filter(p=>hits.every(set=>set.includes(p))),[page]);
      }
      if(!built.linkOnly&&!built.changed&&!built.archived)target.ageTable={
        edition:d.sha256,origin:url,product,lookupOnly:true,date:built.checked>date?built.checked:date,rows:age.rows
      };
    }
    const text=wording[d.sha256];
    if(text){
      assert(text.lookupOnly===true&&text.note&&text.statement&&!age&&!summary&&!table&&!observed);
      assert(!d.bindings&&!d.spans&&!d.manualNote&&wordingLeft.delete(url));
      assert.equal(new Set(text.rows.map(r=>r[1])).size,1);
      for(const row of text.rows){
        assert.equal(row.length,3);
        const [word,page,group]=row;
        assert(group.trim());
        const hits=word.split(' ').map(w=>source.words[w].filter(([j])=>j===i).map(([,p])=>p));
        assert.deepEqual(hits[0].filter(p=>hits.every(list=>list.includes(p))),[page]);
      }
      const date=text.urls[url];
      if(!built.linkOnly&&!built.changed&&!built.archived)target.wording={
        edition:d.sha256,origin:url,lookupOnly:true,rows:text.rows,date:built.checked>date?built.checked:date,
        note:text.note,statement:text.statement
      };
    }
    assert.deepEqual(built, target, url);
  }
  for (const [term, refs] of Object.entries(source.words)) {
    for (const [i, page] of refs) {
      const d = source.documents[i];
      assert(Number.isInteger(i) && d && !d.linkOnly && Number.isInteger(page) && d.page <= page && page <= d.last, term);
      if (d.manualNote) assert(d.spans.some(([lo,hi])=>lo<=page && page<=hi),term);
      if (d.pageCheck) {
        pageCounts.set(d.ema,(pageCounts.get(d.ema)||0)+1);
        assert(!['hypotyreosea','sykdomb','hjertesykdomd','krampeanfallc','lungesykdome','hudutslettf','frakturg','aminaser'].includes(term));
      }
      if (docs[offset+i].changed) { omitted++; continue; }
      if (!expected.has(term)) expected.set(term, []);
      expected.get(term).push((offset+i)*512 + page);
      references++;
    }
  }
  offset += source.documents.length;
}
assert.equal(exclusions.size,0);
assert.equal(wordingLeft.size,0);
assert.equal(agesLeft.size,0);
assert.equal(bound.size,Object.values(tables).reduce((n,t)=>n+Object.keys(t.urls).length,0));
assert.equal(reported.size,0);
assert.equal(summariesLeft.size,0);
assert.equal(docs.length, offset);
assert.equal(manual.size,45);
for(const [id,expected] of rechecks) assert.equal(pageCounts.get(id),expected[3],id);
assert.equal(reconciled.size,5);
assert.equal(replaced.size,35);
assert.equal(blocked.size,1);
assert(blocked.has('https://produktinformasjon.legemiddelsok.no/preparatomtaler/22-14684.pdf'));
const priorLevopidon = '3994c8690c846636566e4f789a2e8fa2d3250a87be1a8119708e0b095f388eb9';
const priorDolcontin = '3ba57fd1929bf10483373c4289698ff3eeb415bb73f190c94b6d247150b6e285';
assert(!docs.some(d=>d.sha256===priorLevopidon || d.sha256===priorDolcontin));
const checkedStrengths = [
  ['17-12046',5], ['17-12047',15], ['17-11967',55], ['17-11969',65],
  ['17-12068',10], ['17-12069',20], ['17-12070',25], ['16-11328',30], ['16-11329',35],
  ['16-11330',40], ['17-11965',45], ['17-11966',50], ['17-11968',60], ['17-11970',70],
  ['17-11971',75], ['0000-07940',5], ['0000-07070',10], ['0000-07071',30],
  ['0000-07561',60], ['0000-07912',200], ['0000-07072',100]
];
for (const [number,dose] of checkedStrengths) {
  const url='https://produktinformasjon.legemiddelsok.no/preparatomtaler/'+number+'.pdf';
  const dolcontin=number.startsWith('0000-');
  assert(replaced.has(url) && manual.has(url));
  assert.equal(conflicts[url],dolcontin ? priorDolcontin : priorLevopidon);
  const i=docs.findIndex(doc=>doc.url===url), d=docs[i];
  assert.equal(d.title,(dolcontin ? 'Dolcontin depottab ' : 'Levopidon mikst oppl ')+dose+' mg');
  assert.equal(d.sha256,dolcontin ? '3631625a8faf69f44bbdf1a0819a5dd2e634f7d1d0256e4c325e0dee897cff29'
    : '9b3054ef03b3dd63e5c2708f36a2e2c79675cd034b8fe0d15698249f69022d1f');
  assert(!d.table && !d.reported && !d.bindings);
  const pages=term=>(expected.get(term)||[]).filter(ref=>Math.floor(ref/512)===i).map(ref=>ref%512).sort((a,b)=>a-b);
  assert.deepEqual(pages('overdosering'),[]);
  if (d.changed) {
    assert(d.linkOnly && !d.page && !d.last && !d.spans && !d.manualNote);
    assert.deepEqual(pages('kvalme'),[]);
  } else {
    assert(!d.linkOnly && d.manualNote.includes(dolcontin ? 'styrken' : 'endose'));
    assert.deepEqual(d.spans,dolcontin ? [[6,8]] : [[10,11]]);
    assert.deepEqual(pages('kvalme'),dolcontin ? [6,7,8] : [10,11]);
    // Some complete words cross paint operations in the PDF.
    assert.deepEqual(pages(dolcontin ? 'synssvekkelse' : 'bradykardi'),[dolcontin ? 7 : 10]);
    assert.deepEqual(pages(dolcontin ? 'anafylaktoide' : 'xerostomi'),[dolcontin ? 6 : 11]);
    assert.deepEqual(pages('valme'),[]);
  }
}
// Verify the new editions independently. No old hash, grade, or patient binding.
for (const [path,[previous,current,spans,term,pages,count]] of Object.entries({
  "0000-06987.pdf": [
    "a5ca54fcf6fc4e9fd54059d9f715afa64215e7258d322049d211adaa8a7e4d43",
    "d7b688d7c3f72297bcb4c695794445a63a0055c118ac486fbb716cc2e735c510",
    [
      [
        4,
        5
      ]
    ],
    "kvalme",
    [
      4
    ],
    212
  ],
  "0000-08029.pdf": [
    "cab8f992c72d92e16b70bf0f86dee3c7d85c6b6c4b020fa7f52d14625344f261",
    "4fbd831f18b1bbffccd7092cc15de3e08c32f02dcdbf4cc7589ba7a0fdb3f03e",
    [
      [
        5,
        7
      ]
    ],
    "sedasjon",
    [
      6
    ],
    285
  ],
  "12-8858.pdf": [
    "e5e6267c189ef28ac9d2f319fb9e9d08c0ba56537ac364ddacff492eb528de50",
    "8ad62549dea27f5f00bea9dac71dd6ade0d6d6d829fc06127a0e92efe73b4aa6",
    [
      [
        11,
        16
      ]
    ],
    "anemi",
    [
      12,
      15
    ],
    1039
  ],
  "14-10009.pdf": [
    "c996847d2fdac89d63abc2d0fcb70d116e3f818484620578c16eb3efc57b6e89",
    "5fb45444d76d1251f88b724e9b3b61608efa67bcd0beb2f22baa83cdda08f246",
    [
      [
        5,
        7
      ]
    ],
    "hyperestesi",
    [
      6
    ],
    280
  ],
  "23-15504.pdf": [
    "d7c4bbe0010c16a4ea3c19a270d108661171a4138c73a00b17e8c3ef88fcf5b5",
    "07714c3e216bf40d01b7fee418a2f270b7aa9c7a9f6c499dc5cef3c8fcfbdd30",
    [
      [
        6,
        8
      ]
    ],
    "dariers",
    [
      7
    ],
    212
  ]
})) {
  const url = 'https://produktinformasjon.legemiddelsok.no/preparatomtaler/' + path;
  assert.equal(conflicts[url], previous);
  assert(replaced.has(url) && manual.has(url));
  assert(!docs.some(d=>d.sha256===previous) && !tables[previous]);
  const i = docs.findIndex(d=>d.url===url), d = docs[i];
  assert.equal(d.sha256,current);
  for (const name of ['bindings','table','lookup','ageTable','wording','summary','reported']) {
    assert(!Object.hasOwn(d,name), path+' '+name);
  }
  if (d.changed) {
    assert(d.linkOnly && !d.page && !d.last && !d.spans);
    continue;
  }
  assert(d.manualNote.includes('02.01.2027') && !d.linkOnly);
  assert.deepEqual(d.spans,spans);
  assert.deepEqual(expected.get(term).filter(r=>Math.floor(r/512)===i).map(r=>r%512),pages);
  let hits=0;
  for (const entries of expected.values()) for(const r of entries) if(Math.floor(r/512)===i) hits++;
  assert.equal(hits,count);
}
assert.deepEqual(new Set([...blocked,...replaced,...reconciled]), new Set(Object.keys(conflicts)), 'Stale or unaccounted conflict');
assert.equal(words.size, expected.size);
for (const [term, refs] of expected) {
  assert(words.has(term), 'Missing term ' + term);
  assert.deepEqual(decode(words.get(term)), refs.sort((a,b) => a-b), term);
}
console.log({files:files.size, docs:docs.length, linkOnly:docs.filter(d=>d.linkOnly).length,
  changed:docs.filter(d=>d.changed).length, terms:words.size, rowCount, references, omitted});
