'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/theme.js','utf8');
const mode='imm-theme-v1', palette=mode+'-palette';
const fixture='imm-review-v1:test';
function mount(store,blocked=false){
 const label={},buttons=['classic','fjord','clinic'].map(value=>({dataset:{paletteChoice:value},setAttribute(k,v){this[k]=v;},addEventListener(k,fn){this[k]=fn;}}));
 const toggle={querySelector:()=>label,addEventListener(k,fn){this[k]=fn;},setAttribute(k,v){this[k]=v;}};
 const menu={querySelector:()=>({focus(){},setAttribute(){}})};
 const root={dataset:{}};
 const events={};
 vm.runInNewContext(source,{
  document:{documentElement:root,getElementById:id=>id==='theme-toggle'?toggle:menu,
   querySelectorAll:()=>buttons,addEventListener(k,fn){events[k]=fn;}},
  window:{addEventListener(k,fn){events[k]=fn;}},
  localStorage:{getItem:k=>{if(blocked)throw Error('blocked');return store[k]??null;},
   setItem:(k,v)=>{if(blocked)throw Error('blocked');assert([mode,palette].includes(k));store[k]=v;}}
 });
 const first=root.dataset.theme;
 events.DOMContentLoaded();
 return {first,colors:root.dataset,buttons,toggle,label,events};
}
const store={[fixture]:'untouched'};
const a=mount(store);
assert.equal(a.first,'light');
assert.equal(a.colors.palette,'classic');
assert.deepEqual(Object.keys(store),[fixture]);
a.toggle.click();
assert.equal(a.colors.theme,'dark');
assert.equal(a.label.textContent,'Lys');
assert.equal(store[mode],'dark');
const b=mount(store);
assert.equal(b.first,'dark');
b.toggle.click();assert.equal(b.colors.theme,'light');
b.buttons[0].click();assert.equal(b.colors.theme,'light');
b.toggle.click();const c=mount(store);
assert.equal(c.first,'dark');assert.equal(c.colors.palette,'classic');
c.buttons[1].click();assert.equal(c.colors.theme,'dark');
c.toggle.click();assert.equal(c.colors.theme,'fjord');
assert.equal(store[mode],'light');assert.equal(store[fixture],'untouched');
assert.equal(mount({[mode]:'light'}).first,'light');
assert.equal(mount({[mode]:'dark'}).first,'dark');
assert.equal(mount({[mode]:'unexpected'}).first,'light');
assert.equal(mount({[palette]:'unknown'}).first,'light');
const saved={[palette]:'fjord'},tab=mount(saved);
assert.equal(tab.first,'fjord');
saved[palette]='clinic';
tab.events.storage({key:palette});
assert.equal(tab.colors.theme,'clinic');
assert.equal(tab.buttons[2]['aria-pressed'],'true');
assert.equal(tab.buttons[1]['aria-pressed'],'false');
const temporary=mount({},true);
temporary.toggle.click();assert.equal(temporary.colors.theme,'dark');
temporary.buttons[0].click();temporary.toggle.click();assert.equal(temporary.colors.theme,'light');
const css=fs.readFileSync(__dirname+'/style-v2.css','utf8');
assert.match(css,/@media\s*\(prefers-reduced-motion:\s*no-preference\)/);
assert.doesNotMatch(css,/data-theme=dark\]\[data-palette=fjord/);
for(const name of ['index','about']){
 const html=fs.readFileSync(__dirname+'/'+name+'.template.html','utf8');
 assert.equal(html.split('id="theme-toggle"').length,2);
 assert(html.includes('/*THEME*/'));
}
for(const [button,expected] of [[0,'light'],[1,'fjord'],[2,'clinic']]){
 const preferences={};
 let ui=mount(preferences);
 ui.buttons[button].click();assert.equal(ui.colors.theme,expected);
 ui.toggle.click();assert.equal(ui.colors.theme,'dark');
 ui.toggle.click();assert.equal(ui.colors.theme,expected);
 ui.toggle.click();ui=mount(preferences);assert.equal(ui.first,'dark');
 ui.toggle.click();assert.equal(ui.colors.theme,expected);
}
// All light choices share the original dark palette.
const dark=css.match(/:root\[data-theme=dark\]\{([^}]+)\}/)[1];
assert.match(dark,/--bg:#0b0e14;--surface:#11151c;/);
assert.match(dark,/--accent:#e6b450;/);
assert.doesNotMatch(css,/data-palette=(?:fjord|classic|clinic)\]/);
console.log('PASS: shared theme, legacy keys, independent palette and mode, blocked storage and reduced motion.');
