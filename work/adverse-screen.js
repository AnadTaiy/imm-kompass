/* Adult symptom screening. Keys pin the reviewed SPC (SHA-256 prefix, unique in
 * the catalogue of reviewed texts). No ATC inference or free-text NLP.
 * [frequency, registered symptoms, qualifier, source term if related]. */
const ADVERSE_LABELS={very:'Svært vanlig',common:'Vanlig',less:'Mindre vanlig',rare:'Sjelden',veryRare:'Svært sjelden',unknown:'Ikke kjent',ungraded:'Ikke entydig angitt'};
const SPC_LEVELS=['','Svært vanlig','Vanlig','Mindre vanlig','Sjelden','Svært sjelden','Ikke kjent'];
const ADVERSE_TERMS={
 'Svimmelhet':['dizziness','svimmel'], 'Tretthet':['trøtthet','tiredness'],
 'Uro':['rastløshet','restlessness'],'Døsighet':['søvnighet','somnolens','somnolence','drowsiness'],
 'Hodepine':['headache'],'Munntørrhet':['dry mouth'],'Kvalme':['nausea'],'Oppkast':['vomiting','brekninger'],
 'Forstoppelse':['constipation','obstipasjon'],'Diaré':['diarrhea','diarrhoea','løs avføring'],
 'Hjertebank':['palpitasjoner','palpitations'],'Tungpust':['dyspné','dyspnoea','dyspnea'],
 'Besvimelse':['synkope','syncope'],'Muskelsmerter':['myalgi','myalgia'],'Leddsmerter':['artralgi','arthralgia'],
 'Skjelving':['tremor'],'Søvnvansker':['insomni','søvnløshet','insomnia'],'Svette':['svetting','sweating'],
 'Kløe':['pruritus','itching'],'Hudutslett':['utslett','rash'],'Hoste':['cough'],'Tørrhoste':['dry cough'],
 'Ødem':['edema','oedema'],'Hevelse i beina':['hevelse i bena','ankelhevelse','leggødem','benødem'],
 'Nedsatt matlyst':['nedsatt appetitt'],'Neseblod':['neseblødning','epistakse'],'Tåkesyn':['sløret syn','blurred vision'],
 'Svelgevansker':['dysfagi'],'Vektøkning':['weight gain'],'Magesmerter':['abdominal pain'],'Utmattelse':['exhaustion','fatigue'],
 'Smaksforstyrrelser':['dysgeusi'],'Langsom puls':['bradykardi'],'Rask puls':['takykardi'],'Svimmelhet ved oppreisning':['ortostatisk svimmelhet']
};
const ADVERSE_SYMPTOMS={
 '892658678e88':[['very','Ødem'],['common','Hodepine|Svimmelhet|Hjertebank|Kvalme|Magesmerter|Tretthet'],['common','Hevelse i beina','','Ankelhevelse']],
 '614739aeb7b5':[['very','Dehydrering']],
 '50a10f091198':[['common','Døsighet|Tretthet|Hodepine|Kvalme|Diaré']],
 '76411985e99c':[['common','Tørrhoste|Svimmelhet|Hodepine|Kvalme|Diaré|Hudutslett'],['common','Hoste','','Tørrhoste']],
 '1f9f719e39e0':[['ungraded','Svimmelhet|Hodepine','Hos voksne er begge vanlige ved hypertensjon og svært sjeldne ved hjertesvikt. Avklar indikasjonen.']],
 '1ae3d70d8d07':[['very','Tretthet'],['common','Svimmelhet|Hodepine|Langsom puls|Hjertebank|Tungpust ved aktivitet|Kvalme']],
 '7ff6fc7409a3':[['common','Muskelsmerter|Muskelkramper|Leddsmerter|Hodepine|Kvalme|Forstoppelse|Diaré']],
 'd1db14f34d87':[['rare','Hodepine|Svimmelhet|Tåkesyn|Forstoppelse|Magesmerter|Diaré|Kvalme|Oppkast|Hudutslett|Kløe|Muskelsmerter|Muskelkramper'],['veryRare','Søvnvansker|Hukommelsesvansker']],
 '071279c64f0c':[['common','Blødning|Kvalme|Blåmerker'],['common','Neseblod','Ved atrieflimmer eller behandling og sekundærforebygging av DVT/lungeemboli. Kontroller indikasjonen.'],['common','Hudutslett','Ved behandling eller sekundærforebygging av DVT/lungeemboli. Kontroller indikasjonen.']],
 '6985119a7de7':[['very','Blødning']],
 'e70c3f58c843':[['common','Blødning','','Økt blødningstendens']],
 '56c61f247617':[['common','Blåmerker|Neseblod|Diaré|Magesmerter']],
 'd4ccb6f37858':[['very','Kvalme|Oppkast|Diaré|Magesmerter|Nedsatt matlyst','Særlig ved behandlingsstart.'],['common','Smaksforstyrrelser']],
 '4cc185905c34':[['common','Tørste|Forstoppelse|Kløe|Hudutslett'],['common','Hyppig vannlating','','Økt vannlating']],
 'b3543a2bd779':[['common','Svimmelhet|Ryggsmerter|Hudutslett'],['common','Hyppig vannlating','','Økt vannlating']],
 '2474db171a71':[['common','Hodepine','Gjelder sitagliptin alene.']],
 '8838a57791dd':[['common','Hodepine|Magesmerter|Forstoppelse|Diaré|Kvalme|Oppkast']],
 '492601ef9d01':[['less','Hodepine|Svimmelhet|Diaré|Kvalme']],
 'fc3a57205a51':[['common','Forstoppelse|Kvalme'],['ungraded','Hodepine','Vanlig ved akutt diaré og mindre vanlig ved kronisk diaré.'],['ungraded','Svimmelhet','Mindre vanlig ved akutt diaré og vanlig ved kronisk diaré.']],
 '674e7202efd0':[['very','Døsighet|Svimmelhet|Ustøhet|Tretthet'],['common','Vektøkning|Kvalme|Oppkast|Synsforstyrrelser|Hodepine'],['common','Ødem|Hevelse i beina','','Perifert ødem']],
 '65e100950a25':[['very','Svimmelhet|Døsighet|Hodepine'],['common','Vektøkning|Ustøhet|Munntørrhet|Kvalme|Forstoppelse|Tåkesyn|Tretthet'],['common','Ødem|Hevelse i beina','','Perifert ødem']],
 'af2ebed16d93':[['very','Forstoppelse|Kvalme|Oppkast|Døsighet|Svimmelhet|Hodepine|Kløe'],['common','Munntørrhet|Nedsatt matlyst|Forvirring|Søvnvansker|Svette|Tretthet']],
 '0848ca9753aa':[['very','Kvalme|Svimmelhet'],['common','Forstoppelse|Munntørrhet|Oppkast|Hodepine|Døsighet|Svette|Tretthet'],['rare','Skjelving|Besvimelse|Hallusinasjoner|Forvirring|Angst']],
 '865223c25b7d':[['very','Kvalme|Diaré|Munntørrhet|Søvnvansker|Svimmelhet|Døsighet|Hodepine|Tretthet'],['common','Skjelving|Forstoppelse|Svette|Vektøkning']],
 '762ac9e60fc5':[['very','Kvalme|Munntørrhet|Hodepine|Døsighet'],['common','Svimmelhet|Forstoppelse|Diaré|Svette|Søvnvansker']],
 '33e294ea01fe':[['very','Munntørrhet|Forstoppelse|Kvalme|Døsighet|Svimmelhet|Skjelving|Hjertebank|Vektøkning|Svette'],['common','Forvirring|Tretthet']],
 '1b37d70786f1':[['common','Døsighet|Munntørrhet'],['common','Tretthet','Tretthet om morgenen.'],['common','Smaksforstyrrelser','Bitter smak.'],['less','Svimmelhet|Hodepine|Kvalme|Oppkast|Utmattelse'],['rare','Forvirring|Hallusinasjoner|Angst|Tungpust|Hudutslett|Kløe'],['rare','Fall','Hovedsakelig hos eldre.'],['unknown','Muskelsvakhet|Hukommelsesvansker'],['unknown','Uro','','Rastløshet']],
 'df462bcb37fc':[['ungraded','Døsighet','Teksten angir 10–15 %, mens tabellen angir vanlig. Kontroller punkt 4.8.']],
 'e0762c49b562':[['very','Diaré|Kvalme|Hodepine'],['common','Oppkast|Muskelkramper|Søvnvansker|Svimmelhet|Besvimelse|Urininkontinens|Tretthet']],
 '3c0fa99fa581':[['common','Kvalme|Munntørrhet|Hallusinasjoner|Forvirring|Døsighet']],
 '574479587b81':[['common','Magesmerter|Kvalme|Oppkast|Diaré|Forstoppelse|Hodepine|Svimmelhet|Hudutslett']],
 'f899a71621d4':[['very','Muskelsmerter|Leddsmerter','','Smerter i muskler, ledd eller skjelett'],['common','Magesmerter|Forstoppelse|Diaré|Svelgevansker|Hodepine|Svimmelhet'],['common','Halsbrann','','Sure oppstøt']],
 '983fbcd71453':[['common','Ødem','Risiko avhenger blant annet av dose og varighet.']],
 'ee71cf4907bd':[['common','Magesmerter|Diaré|Forstoppelse']],
 'c3f5a71ea40d':[['common','Skjelving|Hodepine|Svimmelhet|Rask puls']],
 'f3b1c04ae25c':[['common','Hoste|Svelgevansker']],
 'c1d6f353657e':[['ungraded','Hjertebank|Skjelving|Svette|Søvnvansker|Diaré','Ved for høy dose eller for rask doseøkning. Frekvens er ikke tallfestet.']],
 '29263f3ba5c9':[['common','Diaré|Kvalme|Hudutslett']],
 '5846076eef28':[['common','Diaré|Kvalme|Oppkast|Magesmerter|Smaksforstyrrelser|Hodepine|Søvnvansker|Hudutslett|Svette','Gjelder gjennomgåtte orale formuleringer.']]
};

function reviewedSymptomPage(source,symptom){
 // Where a specific row has been checked visually, go to it directly.
 // Otherwise open the beginning of the adverse reaction section.
 switch(source.sha256.slice(0,12)){
  case '1b37d70786f1':return 6; // Imovane
  case '0848ca9753aa':return ['Tretthet','Svette','Forstoppelse','Munntørrhet','Oppkast','Kvalme'].includes(symptom)?7:6;
  case 'd1db14f34d87':return 13; // Simvastatin Bluefish
  case '492601ef9d01':return 6; // Pantoprazol Actavis
  case 'e0762c49b562':if(['Diaré','Kvalme','Svimmelhet','Oppkast','Besvimelse','Søvnvansker'].includes(symptom))return 5;break;
 }
 return source.pages[0];
}
function symptomKey(text){return norm(text).trim().replace(/\s+/g,' ');}
function symptomSearchTerms(name){return (ADVERSE_TERMS[name]||[]).join(' ');}
let adverseDictionary,activeAdverseSources;
function adverseFresh(date){
 const days=(Date.now()-Date.parse(date+'T00:00:00Z'))/86400000;
 return days>=-1&&days<35;
}
function symptomScreen(items){
 if(!adverseDictionary){
  adverseDictionary=new Map();
  for(const x of PATIENT_SYMPTOMS){
   const name=x.split('|')[0];
   for(const term of [name,...(ADVERSE_TERMS[name]||[])])adverseDictionary.set(symptomKey(term),name);
  }
 }
 const selected=new Set(),manual=[];
 for(const item of items){
  const name=adverseDictionary.get(symptomKey(item));
  if(name)selected.add(name);else manual.push(item);
 }
 const result={selected,manual,hits:[],texts:[],scanned:0,other:[],count:0,covered:0};
 const age=String(state.profile.age??'').trim();
 if(!/^\d{1,3}$/.test(age)||+age<18||+age>120){result.ageMissing=!age;result.outside=true;return result;}
 if(!selected.size)return result;
 if(!activeAdverseSources)activeAdverseSources=new Set(DATA.catalog.meds.filter(p=>!p.withdrawn&&p.spc).map(p=>p.spc));
 for(const m of state.meds){
  const dose=String(actualUse(m).dose||'').trim();
  if(!window.IMMLrpSignals.active({...m,actualDose:dose})||/^(?:ikke i bruk|ikke tatt|ikke startet|pause|tar ikke|bruker ikke lenger|avventer|0+(?:[,.]0+)?(?:\s*\+\s*0+)*|0+(?:[,.]0+)?\s*[x×]\s*\d+)$/i.test(dose))continue;
  const product=medicineIndex.get(m.catalogId);
  const name=m.name||'Ukjent legemiddel';
  const skip=reason=>result.other.push({name,reason,url:product?.spc});
  result.count++;
  if(!product||product.atc!==m.atc||norm(product.name)!==norm(name)||norm(product.form)!==norm(m.form)||
     (m.spc&&m.spc!==product.spc)||(Array.isArray(m.ingredients)&&m.ingredients.length&&
      m.ingredients.map(norm).sort().join('|')!==product.ingredients.map(norm).sort().join('|'))){
   result.other.push({name,reason:'Velg et entydig FEST-preparat og kontroller formen.'});continue;
  }
  if(product.withdrawn){skip('Alle kjente pakninger er merket avregistrert i FEST.');continue;}
  const index=DATA.adverseIndex;
  const doc=index?.documents[index.byUrl[product.spc]];
  const used=!!currentMedicineProduct(m);
  const match=reviewedAdverse(m);
  const source=match?.exact?match:null;
  const validDate=!DATA.adverseDates||adverseFresh(DATA.adverseDates[source?.sha256]);
  const usable=source?.exact&&validDate&&(!DATA.adverseChecks||DATA.adverseChecks[source.sha256]==='verified');
  if(index&&!adverseFresh(index.date)){skip('Indeksen må oppdateres før nytt oppslag.');continue;}
  const prior=result.texts.length;
  if(doc&&adverseFresh(doc[0])){
   result.scanned++;
   for(const [id,level,...pages] of doc[2]){
    const symptom=index.names[id];
    if(!selected.has(symptom)||!pages.length)continue;
    if(usable&&ADVERSE_SYMPTOMS[source.sha256.slice(0,12)]?.some(rule=>rule[1].split('|').includes(symptom)))continue;
    const candidate=doc[1]===1&&pages.length===1&&Number.isInteger(level)&&SPC_LEVELS[level]&&
     (!source||usable)&&index.candidates===true?level:0;
    result.texts.push({name,symptom,used,url:product.spc,pages,date:doc[0],multiple:doc[1]>1,candidate});
   }
  }
  const found=result.texts.length>prior;
  if(!source||!activeAdverseSources.has(source.url)){if(!found)skip(doc&&adverseFresh(doc[0])?'Ingen ordtreff i utvalget.':'Preparatet er ikke dekket av dette utvalget.');continue;}
  const status=DATA.adverseChecks?.[source.sha256];
  if(!validDate||(DATA.adverseChecks&&status!=='verified')){
   if(!found)skip(status==='changed'?'Preparatomtalen er endret. Ny fagkontroll kreves.':'Kilden kunne ikke bekreftes ved siste kontroll.');continue;
  }
  const rules=ADVERSE_SYMPTOMS[source.sha256.slice(0,12)];
  if(!rules){skip('Mangler symptomkoblinger.');continue;}
  result.covered++;
  const before=result.hits.length;
  for(const [frequency,terms,condition,related] of rules){
   for(const symptom of terms.split('|'))if(selected.has(symptom)){
    const entry=doc&&adverseFresh(doc[0])&&doc[1]===1&&doc[2].find(([id])=>index.names[id]===symptom);
    result.hits.push({symptom,frequency,condition,related,source,name,used,product,page:entry?.length===3?entry[2]:reviewedSymptomPage(source,symptom)});
   }
  }
  if(!found&&result.hits.length===before)skip('Ingen treff i utvalget.');
 }
 result.texts.sort((a,b)=>(a.candidate||7)-(b.candidate||7)||a.name.localeCompare(b.name,'nb'));
 const ranks=Object.keys(ADVERSE_LABELS);
 result.hits.sort((a,b)=>ranks.indexOf(a.frequency)-ranks.indexOf(b.frequency)||a.name.localeCompare(b.name,'nb'));
 return result;
}

function adverseScreenHtml(items){
 // The public screen has only the existing reviewed selection. Extra data are local.
 if(!items.length||!state.meds.length)return '';
 if(DATA.adverseIndex&&!DATA.adverseChecks)return '<p class="hint">Bivirkningsindeksen mangler kildekontroll.</p>';
 const r=symptomScreen(items);
 if(r.outside)return '<p class="hint">Bivirkningssøk for voksne · '+(r.ageMissing?'Registrer alder for å se mulige sammenhenger.':'Alderen er utenfor det vurderte området (18–120 år).')+'</p>';
 const manual=r.manual.length?'<p class="hint">Ikke tolket automatisk: '+r.manual.map(esc).join(' · ')+'. Velg et symptom fra listen.</p>':'';
 if(!r.selected.size)return manual;
 if(!r.count)return '<p class="hint">Ingen aktuelle legemidler å sammenligne med.</p>'+manual;
 const confirmed=r.hits.filter(h=>h.used);
 const pending=r.hits.filter(h=>!h.used);
 const textRow=h=>`<li><strong>${esc(h.symptom)}</strong> · ${esc(h.name)}${h.used?'':' · Bruk uavklart'}
  <div>${h.candidate?'<strong>Maskinlest frekvens · '+SPC_LEVELS[h.candidate]+'</strong>':'Frekvens ikke fastslått'}</div>
  <div class="smalltext">${h.multiple?'Flere omtaler i PDF-en. ':''}${h.pages.map(n=>external(h.url+'#page='+n,'Punkt 4.8 · side '+n)).join(' · ')} · Kontrollert for endringer ${esc(h.date)}</div></li>`;
 const row=h=>`<li><div class="reaction-title"><strong>${esc(h.symptom)}</strong><span>${ADVERSE_LABELS[h.frequency]}</span></div>
  <div>${esc(h.name)}${h.used?'':' · <strong>Bruk uavklart</strong>'}</div>
  ${h.related?'<div>Beslektet funn i kilden: '+esc(h.related)+'</div>':''}
  ${h.condition?'<div>'+esc(h.condition)+'</div>':''}
  <div class="smalltext">${external(h.source.url+'#page='+h.page,'Preparatomtale 4.8 · side '+h.page)}</div></li>`;
 return `<section class="symptom-screen${confirmed.length?' has-reactions':''}" aria-label="Mulige bivirkninger">
  <h4>${confirmed.length?'Mulige bivirkninger · '+confirmed.length+' treff':'Bivirkningssøk'}</h4>
  <p class="smalltext">Voksne · ${r.covered} av ${r.count} legemidler har et kildeutvalg. ${DATA.adverseIndex?'Punkt 4.8 søkt for '+r.scanned+' av '+r.count+' legemidler. ':'Avgrenset til 39 preparatomtaler kontrollert mot kildefilene 13.12.2026. '} Et treff viser en mulig sammenheng. Manglende treff utelukker ikke bivirkning.</p>
  ${confirmed.length?'<ul>'+confirmed.map(row).join('')+'</ul>':''}
  ${pending.length?'<details><summary>Avklar bruk · '+pending.length+' mulige treff</summary><ul>'+pending.map(row).join('')+'</ul></details>':''}
  ${r.texts.length?`<details${confirmed.length&&r.texts.length>2?'':' open'}><summary>Automatiske teksttreff · ${r.texts.length}</summary>
   <p class="smalltext">Kontroller maskinleste treff i punkt 4.8. Les fotnotene og sjekk styrke, indikasjon, pasientgruppe og eventuell seponering.</p>
   <ul>${r.texts.map(textRow).join('')}</ul></details>`:''}
  ${manual}
  ${r.other.length?'<details><summary>Uten treff eller grunnlag · '+r.other.length+'</summary><ul>'+r.other.map(o=>'<li><strong>'+esc(o.name)+'</strong> · '+esc(o.reason)+(o.url?' '+external(o.url,'Preparatomtale'):'')+'</li>').join('')+'</ul></details>':''}
  <details><summary>Om frekvens og videre vurdering</summary><p>«Ikke kjent» er kildens frekvenskategori. Ved ulike frekvenser må du avklare hvilken gruppe som gjelder. Hyppigheten gjelder den angitte gruppen i preparatomtalen. Den sier ikke hvor sannsynlig det er at legemidlet forklarer symptomet hos denne personen.</p>
  <p>Kontroller tidsforløp, doseendringer, andre årsaker og punkt 4.8. Bare utvalgte bivirkninger er med. Symptomer ved seponering må vurderes separat.</p>
  ${external('https://www.dmp.no/bivirkninger-og-sikkerhet/meld-bivirkninger/bivirkningsmelding-helsepersonell','DMP · meld mistenkt bivirkning')}</details></section>`;
}
function refreshAdverseScreen(){
 const node=document.querySelector('[data-adverse-screen]');
 if(node)node.innerHTML=adverseScreenHtml(patientEntryItems('symptoms'));
}
