// Check the files actually published, including data reassembly and UTF-8 byte limits.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const site = path.join(__dirname, 'site');
const html = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
const about = fs.readFileSync(path.join(site, 'om-meg.html'), 'utf8');
const statsSite = (process.env.IMM_GOATCOUNTER_SITE || '').trim().replace(/\/+$/, '');
const visitScript = html.match(/<script defer src="(assets\/visits-[^"]+)"><\/script>/);
if(statsSite){
  assert(html.includes(`<meta name="imm-stats-site" content="${statsSite}">`));
  assert(visitScript,'Configured builds include the local visit counter');
  new vm.Script(fs.readFileSync(path.join(site,visitScript[1]),'utf8'));
  assert(about.includes(visitScript[0]));
  assert(about.includes('En enkel besøksteller hos GoatCounter'));
}else{
  assert(!visitScript,'Unconfigured builds must not load analytics');
  assert(!html.includes('name="imm-stats-site"'));
  assert(!about.includes('En enkel besøksteller hos GoatCounter'));
}
assert(!about.includes('<!--VISIT_PRIVACY-->'));
require('./work/test_visit_counter.cjs');
assert(html.includes('id="startup"') && html.includes('nyrekalkulator'));
const scripts = [...html.matchAll(/<script defer src="(assets\/(?!visits-)[^"]+)"><\/script>/g)].map(m => m[1]);
assert(scripts.length > 4, 'Catalog must be split into bounded scripts');
assert.equal(new Set(scripts).size, scripts.length, 'No duplicate script loads');
assert.match(scripts[0], /\/grunnlag-/);
assert.match(scripts.at(-1), /\/app-/);
const context = vm.createContext({});
for (const [i, file] of scripts.entries()) {
  const buffer = fs.readFileSync(path.join(site, file));
  assert(buffer.length <= 1_500_000, `${file} exceeds the uncompressed byte limit`);
  // Parse every script. Execute the catalog scripts in exactly the order used by the browser.
  const script = new vm.Script(buffer.toString('utf8'), {filename: file});
  if (i < scripts.length - 1) script.runInContext(context, {timeout: 10000});
}
const lazy = html.match(/window\.IMM_SPC_PAGES="(assets\/spc-pages-[0-9a-f]{20}\.js)"/);
assert(lazy && !scripts.includes(lazy[1]));
assert.equal(vm.runInContext('DATA.spcPages', context), undefined);
const payload = fs.readFileSync(path.join(site,lazy[1]));
assert(payload.length < 750000);
new vm.Script(payload.toString('utf8')).runInContext(context);
const pages = JSON.parse(vm.runInContext('JSON.stringify(DATA.spcPages)', context));
for(const [term,ids] of Object.entries(pages.words))pages.words[term]=ids.map(id=>[Math.floor(id/100),id%100]);
assert.equal(pages.documents.length, 228);
assert.deepEqual(pages, JSON.parse(fs.readFileSync(path.join(__dirname, 'work/spc-pages.json'), 'utf8')));
const actual = JSON.parse(vm.runInContext('JSON.stringify(DATA.catalog)', context));
const expected = JSON.parse(fs.readFileSync(path.join(__dirname, 'work/catalog/catalog.json'), 'utf8'));
assert.deepEqual(actual, expected, 'Published catalog must match source, including every record, field and order');
assert.equal(JSON.stringify(actual.interactions),JSON.stringify(expected.interactions),'Saved interaction fingerprints require field order');
const guard = fs.readFileSync(path.join(site, scripts.at(-1)), 'utf8').split('/* IMM_CATALOG_READY */')[0];
vm.runInContext(guard, context); // Complete data allows startup without needing the DOM.
for (const key of ['meds', 'diagnoses', 'interactions']) {
  const panel = {innerHTML: ''};
  const incomplete = {...expected, [key]: expected[key].slice(1)};
  const blocked = vm.createContext({DATA: {catalog: incomplete}, document: {getElementById: () => panel}});
  assert.throws(() => vm.runInContext(guard, blocked), /IMM catalog incomplete/);
  assert.match(panel.innerHTML, /Last siden på nytt/, `Missing ${key} must show a retry action`);
}
const panel = {innerHTML: ''};
assert.throws(() => vm.runInNewContext(guard, {document: {getElementById: () => panel}}), /IMM catalog incomplete/);
console.log(`Published catalog verified: ${actual.meds.length} medicines, ${actual.diagnoses.length} diagnoses, ${actual.interactions.length} interactions; ${scripts.length} scripts under 1.5 MB.`);

// Uploads include unreferenced files. Reject stale assets, fixtures and extra
// files, and check the standalone export as well.
const publishable=new Set(['.nojekyll','index.html','om-meg.html','sitemap.xml','version.json','assets/mohanad.png',
 ...['pdf-lib','fontkit','export-font'].map(s=>'assets/'+s+'-LICENSE.txt'),
 ...html.match(/assets\/[a-z0-9-]+-[a-f0-9]{20}\.(?:js|css|ttf|gz)/g)]);
const deployed=fs.readdirSync(site,{recursive:true,withFileTypes:true}).filter(f=>!f.isDirectory())
 .map(f=>path.relative(site,path.join(f.parentPath,f.name)).split(path.sep).join('/'));
assert.deepEqual(new Set(deployed),publishable,'Only current app assets belong in the published directory');
const fixtures=/\b(?:(?:demo|test|eksempel|fiktiv)[- ]?(?:pasient|preparat|medisin|person|gjennomgang)|(?:Ola|Kari) Nordmann|fixtureMed|test27|fiction\d+|example\.invalid|Fiktiv feil form|Fiktiv tablett|Uspesifisert fiktivtilstand|FIKTIV TEST|Gammelt fiktivt notat)\b/iu;
for(const file of [...deployed,'../outputs/index.html']){
 if(!/\.(?:js|css|html|json)$/i.test(file))continue;
 const text=fs.readFileSync(path.join(site,file),'utf8');
 assert(!/"calibration"\s*:/.test(text)&&!fixtures.test(text),'Unexpected fixture in '+file);
}
for(const key of ['calibration','patients','reviews','state','fixtures','demo','adverseIndex']){
 assert(!vm.runInContext('Object.hasOwn(DATA,'+JSON.stringify(key)+')',context),'Unexpected public data field '+key);
}
require('./work/test_adverse_lookup.cjs');
console.log('PASS: current assets only, no test scenarios, empty new review.');
