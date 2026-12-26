// Local names only. Keep every exact candidate until the ATC and composition agree.
let batchNames;
function batchKey(value){
 return medicineQueryText(value).replace(/[‐‑–-]/g,' ').replace(/,\s+/g,' ').replace(/\s+/g,' ').trim();
}
// Prepare the same exact name index in short idle batches. Searches finish it
// synchronously if necessary, so a partial list can never affect matching.
let batchCursor;
if(typeof requestIdleCallback==='function')requestIdleCallback(function warmNames(deadline){
 if(batchNames)return;
 while(!batchNames&&deadline.timeRemaining()>4)batchMedicineIndex(150);
 if(!batchNames)requestIdleCallback(warmNames);
});
function batchMedicineIndex(limit=Infinity){
 if(batchNames)return batchNames;
 batchCursor??={names:new Map(),width:1,remaining:medicineIndex.values()};
 const {names,remaining}=batchCursor;
 let width=batchCursor.width;
 function add(label,m){
  const key=batchKey(label);
  if(key.length<2||!/\p{L}/u.test(key))return;
  width=Math.max(width,key.split(' ').length);
  if(!names.has(key))names.set(key,new Set());
  names.get(key).add(m);
 }
 while(limit-->0){
  const {value:m,done}=remaining.next();
  if(done){batchCursor=null;return batchNames={names,width};}
  visitBatchNames(m,add);
 }
 batchCursor.width=width;
}
// While the full paste index is warming, locate exact names by testing the
// same labels on a superset of candidates. A letter run survives batchKey.
function exactBatchProducts(key){
 if(batchNames)return batchNames.names.get(key);
 const anchor=key.match(/[a-z]{2,}/)?.[0];
 if(!anchor)return batchMedicineIndex().names.get(key);
 const products=new Set();
 for(const {m,search} of indexedMedicines){
  if(!search.includes(anchor))continue;
  visitBatchNames(m,label=>{if(batchKey(label)===key)products.add(m);});
 }
 return products;
}
function visitBatchNames(m,add){
 if(!m.ordinary||m.withdrawn||m.type==='16'||!m.ingredients?.length||m.ingredients.some(x=>!x.trim()))return;
 add(m.name,m);add(m.brand,m);
 if(m.ingredients.length===1){
  add(m.ingredients[0],m);
  if(m.ingredientsEn?.length===1)add(m.ingredientsEn[0],m);
 }
}
function batchComposition(names){
 return names.map(batchKey).sort().join('|');
}
function batchOptions(matches){
 const options=new Map();
 for(const m of matches){
  const key=batchComposition(m.ingredients),atc=/^[A-Z]\d\d[A-Z]{2}\d\d$/.test(m.atc)?m.atc:'';
  const id=key+':'+atc;
  if(!options.has(id))options.set(id,{key,name:m.ingredients.join(' + '),atc,ingredients:m.ingredients.join('\n'),ingredientsEn:(m.ingredientsEn||[]).join('\n'),forms:new Set()});
  if(m.form)options.get(id).forms.add(m.form);
 }
 return [...options.values()];
}
function batchMedicineRows(text,meds){
 const {names,width}=batchMedicineIndex(),rows=[],seen=new Set();
 for(const m of meds){
  const names=m.ingredients?.trim().split('\n')||[];
  seen.add(names.length?batchComposition(names):batchKey(m.name));
 }
 // Keep decimal commas and catalogue form abbreviations together, e.g. «inj, oppl».
 for(const part of text.replace(/\b(inj|inf|kons),\s+(?=oppl|væske|pulv)/gi,'$1 ').split(/[\r\n;]+|(?<!\d),|,(?!\d)/)){
  const words=part.trim().split(/\s+/).filter(Boolean);
  let previous;
  for(let i=0;i<words.length;){
   let end=Math.min(i+width,words.length),label,matches;
   for(;end>i;end--){
    label=words.slice(i,end).join(' ');
    matches=names.get(batchKey(label));
    if(matches)break;
   }
   if(!matches){
    if(previous?.options.length){previous.check=true;previous.selected=false;}
    if(previous&&!previous.options.length)previous.label+=' '+words[i];
    else{previous={label:words[i],options:[],selected:false};rows.push(previous);}
    i++;continue;
   }
   const options=batchOptions(matches),choice=options.length===1?options[0]:null;
   const duplicate=options.some(x=>seen.has(x.key));
   previous={label,options,choice,duplicate,selected:!!choice?.atc&&!duplicate};
   rows.push(previous);
   for(const o of options)seen.add(o.key);
   i=end;
  }
 }
 return rows;
}
function batchMedication(choice){
 const {name,atc,ingredients,ingredientsEn}=choice;
 return saveMedication({id:uid(),name,atc,ingredients,ingredientsEn,form:'',catalogId:'',schedule:'',indication:'',entryBasis:'list',doseUnit:'enhet',dose_entry:'',quickEntry:true});
}
function batchRowHtml(row,i){
 const {options,choice,duplicate,check}=row;
 if(!options.length)return '<div class="batch-row"><strong>'+esc(row.label)+'</strong> · Ikke gjenkjent. Hoppes over.</div>';
 const title=x=>esc(x.name+' · '+(x.atc||'uten ATC'));
 const select=options.length===1?'<strong>'+title(choice)+'</strong>':
  '<select aria-label="Velg treff for '+esc(row.label)+'"><option value="">Velg virkestoff og ATC</option>'+options.map((x,j)=>'<option value="'+j+'">'+title(x)+' · '+esc([...x.forms].join(', '))+'</option>').join('')+'</select>';
 const note=[duplicate?'Mulig dublett': '',check?'Kontroller navnet før valg':'',choice&&!choice.atc?'Uten ATC kan varsler mangle':''].filter(Boolean).join(' · ');
 return '<div class="batch-row" data-batch-row="'+i+'"><label><input type="checkbox" '+(row.selected?'checked ':'')+(choice?'':'disabled')+'>'+esc(row.label)+'</label>'+select+(note?'<small>'+note+'</small>':'')+'</div>';
}
function showBatchMedicines(){
 modal('Lim inn legemidler',
  '<div class="modalbody"><label class="field">Legemiddelnavn eller virkestoff<textarea id="batch-names" rows="4" autocomplete="off" spellcheck="false" placeholder="Skriv eller lim inn legemiddelnavn" aria-describedby="batch-help"></textarea></label>'+
  '<p id="batch-help" class="smalltext">Skill navn med komma, mellomrom eller linjeskift. Utelat personopplysninger. Bare virkestoff og eventuell ATC-kode registreres. Velg preparat og dose senere for mer presise varsler. Faktisk bruk er uavklart.</p>'+
  '<p id="batch-status" role="status"></p><div id="batch-results"></div></div>',
  '<div class="modalfoot"><button data-action="close-modal">Avbryt</button><button class="primary" id="batch-add" disabled>Legg til</button></div>');
 const dialog=$('#modal'),input=$('#batch-names'),results=$('#batch-results'),status=$('#batch-status'),add=$('#batch-add');
 let rows=[],timer;
 function update(){
  const count=rows.filter(r=>r.selected).length,remaining=500-state.meds.length;
  add.disabled=!count||count>remaining;
  add.textContent='Legg til '+count;
  status.textContent=count>remaining?'Velg maksimalt '+remaining+' nye legemidler.':rows.length?count+' av '+rows.length+' valgt. Kontroller treffene før du legger dem til.':'';
 }
 input.oninput=()=>{
  clearTimeout(timer);rows=[];results.replaceChildren();update();
  if(input.value.length>20000){status.textContent='Del listen i mindre deler (maks 20 000 tegn).';return;}
  timer=setTimeout(()=>{
   rows=batchMedicineRows(input.value,state.meds);
   results.innerHTML=rows.map(batchRowHtml).join('');
   update();
  },150);
 };
 results.onchange=e=>{
  const el=e.target.closest('[data-batch-row]'),row=rows[el.dataset.batchRow],box=el.querySelector('input');
  if(e.target.matches('select')){
   row.choice=row.options[e.target.value];
   box.disabled=!row.choice;box.checked=!!row.choice&&!row.duplicate&&!row.check;
  }
  row.selected=box.checked;update();
 };
 add.onclick=()=>{
  const entries=rows.filter(r=>r.selected&&r.choice);
  if(!entries.length||entries.length+state.meds.length>500)return;
  const view=captureWorkView(),items=entries.map(r=>batchMedication(r.choice));
  add.disabled=true;
  state.meds.push(...items);state.lms.confirmed=false;
  markChanged();dialog.close();render({view});
  toast(saveError||items.length+' lagt til i legemiddellisten.',!saveError);
 };
 dialog.addEventListener('close',()=>{clearTimeout(timer);input.value='';results.replaceChildren();rows=[];},{once:true});
 input.focus();
}
