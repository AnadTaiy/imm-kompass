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
