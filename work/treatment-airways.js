/* Only use explicitly registered clinical context. Shared tests are entered once. */
const AIRWAY_FIELDS=[
 ['fevPercent','FEV₁ etter bronkodilatator (% av forventet)','decimal'],
 ['fevRatio','FEV₁/FVC etter bronkodilatator (0–1)','decimal','Oppgi ratio, f.eks. 0,65.'],
 ['saturation','SpO₂ (%)','decimal'],
 ['eosinophils','Eosinofile i blod (10⁹/L)','decimal','0,30 × 10⁹/L tilsvarer 300 celler/µL.'],
 ['technique','Inhalasjonsteknikk','select','',{options:[['','Uavklart'],['ok','Kontrollert og korrekt'],['problem','Behov for opplæring']]}],
 ['smoking','Røyking','select','',{options:[['','Uavklart'],['current','Røyker'],['past','Tidligere røyker'],['never','Aldri røykt']]}]
];
const ASTHMA_GROUP={
 id:'asthma',title:'Astma',icd:['J45','J46'],icpc:['R96'],shared:[],
 fields:[...AIRWAY_FIELDS,['pef','PEF (L/min)','decimal'],['feno','FeNO (ppb)','decimal','Ved relevant utredning.']],
 sources:[['Astmakontroll og lungefunksjon',TREATMENT_OVERVIEW_SOURCES.gina.url],['Alvorlig astma hos voksne',TREATMENT_OVERVIEW_SOURCES.ginaSevere.url]]
};
function airwayAcute(c,add){
 const {p,has}=c;
 const term=(code,re)=>c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code===code&&re.test(d.text));
 if(c.copd&&(p.copdPhase==='acute'||(has(['J44.0','J44.1'])||term('R95',/akutt|pneumoni|lungebetennelse/i))&&p.copdPhase!=='post')){
  add('Avklar KOLS-forverring eller infeksjon','Kontroller endring i tungpust, ekspektorat, oksygenmetning og allmenntilstand. Avklar akutt hjelp straks ved mistanke om respirasjonssvikt. Ring 113 ved alvorlige pustevansker. Ved historisk hendelse, velg stabil oppfølging etter forverring.',['copdAcute']);
 }
 if(c.asthma&&(p.asPhase==='acute'||(has(['J46'])||term('R96',/status asthmaticus/i))&&p.asPhase!=='post')){
  add('Avklar akutt astma','Ved pågående anfall vurder alvorlighetsgrad og behov for akutt hjelp straks. Ring 113 ved alvorlige pustevansker. Er koden historisk, bekreft stabil oppfølging etter anfall.',['asthmaNo','gina']);
 }
}
function airwayLinks(c,add){
 const {p}=c;
 if(c.copd&&copdOverlap(c))add(c.asthma?'Samtidig astma og KOLS':'Avklar astma ved sammensatt ICPC-betegnelse','Bekreft begge diagnoser. Ved samtidig astma skal behandlingen inneholde inhalasjonssteroid. Ikke bruk LABA eller LAMA alene uten ICS.',['copdNo','ginaRisk']);
 if(p.technique==='problem')add('Teknikk må gjennomgås','La pasienten vise bruken av hver inhalator. Kontroller om utstyr og innpust passer før eventuell opptrapping.',[c.asthma?'gina':'copdNo']);
 if(p.smoking==='current')add('Røykeslutt','Tilby støtte til røykeslutt og avklar eksponering hjemme og på jobb.',[c.asthma?'gina':'copdNo']);
 if(c.dm)add('Diabetes og glukokortikoider','Ved forverring og særlig ved systemisk steroidkur, avklar plan for hyppigere glukosemåling under og etter behandlingen.',['steroidDm']);
 if(c.hf||c.af||c.coronary)add('Tungpust og hjertesykdom','Vurder også '+[c.hf?'stuvning ved hjertesvikt':'',c.af?'rytme og frekvens':'',c.coronary?'koronar iskemi':''].filter(Boolean).join(', ')+' før tungpust tilskrives luftveiene.',[c.asthma?'gina':'copdTest',...(c.hf?['hf']:[]),...(c.af?['afEsc']:[]),...(c.coronary?['ccsEsc']:[])]);
 if(c.asthma&&(c.hf||c.af||c.coronary||c.ht))add('Astma og betablokkere','Avklar indikasjon, selektivitet og bronkospasme med lege, også ved øyedråper. En kardiologisk indikasjon krever individuell nytte- og risikovurdering.',['ginaRisk']);
}
function asthmaCase(c,add){
 const {p,has}=c;
 const term=re=>c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='R96'&&re.test(d.text));
 const allergic=has(['J45.0'])||term(/astma allergisk|eksogen/i),non=has(['J45.1'])||term(/ikke-allergisk|endogen/i);
 const type=has(['J45.8'])||term(/blandet/i)||allergic&&non?'Blandet eller uavklart astma':allergic?'Allergisk astma':non?'Ikke-allergisk astma':'Astma';
 add(type,(allergic?'Avklar klinisk relevante allergener og sammenheng med eksponering. ':'')+'Bekreft varierende symptomer og variabel luftstrømsobstruksjon ved spirometri eller PEF-registrering. En diagnosekode avgjør ikke behandlingstrinn.',['asthmaNo','gina']);
 if(!['stable','post'].includes(p.asPhase))return;
 if(term(/aktivitetsutløst/i))add('Aktivitetsutløste plager','Avklar sammenheng med aktivitet, oppvarming og forebyggende behandling. Ved egnet lavdose ICS/formoterol som behovsbehandling kan bruk før aktivitet inngå i avtalt plan.',['gina']);
 if(p.asPhase==='post'||p.asAttack==='yes')add('Etter anfall','Avklar utløsende årsak, steroidkurer, tidligere innleggelser, behovsmedisin og snarlig kontroll. Oppdater skriftlig egenbehandlingsplan.',['gina']);
 if(['saba','noics'].includes(p.asRegimen))add('Avklar manglende steroiddekning','Registrert bruk tyder på behandling uten inhalasjonssteroid. Bekreft faktisk bruk og drøft ICS-holdig behandling med lege.',['gina','ginaRisk']);
 else if(p.asRegimen==='mart')add('MART','Bekreft at samme ICS/formoterol-preparat og styrke er egnet både fast og ved behov. Kontroller samlet bruk og handlingsplan mot preparatomtalen.',['gina']);
 else if(p.asRegimen==='air')add('ICS/formoterol ved behov','Vurder om lavdosebehandling ved behov fortsatt passer med symptomer og anfallsrisiko. Ved behov for vedlikehold vurderes egnet MART-regime.',['gina']);
 else add('Kontroller steroiddekning','Avklar fast behandling, behovsinhalator og faktisk bruk. Behandlingen ved astma skal inneholde inhalasjonssteroid.',['gina']);
 if(p.asControl==='good')add('God symptomkontroll','Vurder anfallsrisiko og lungefunksjon separat. Bekreft varig stabilitet før eventuell trinnvis nedtrapping. Ikke stopp ICS på grunnlag av lite symptomer alene.',['gina']);
 else if(['poor','partial'].includes(p.asControl)){
  add(p.asControl==='poor'?'Ukontrollert astma':'Delvis kontrollert astma','Kontroller diagnose, teknikk, etterlevelse, utløsere og tilleggssykdom før opptrapping. Ved vedvarende plager vurderes neste behandlingstrinn.',['gina']);
  if(p.asRegimen==='high')add('Vanskelig behandlbar astma','Vurder henvisning for fenotyping og tillegg som LAMA eller biologisk behandling. Vurder eosinofile, FeNO, allergi og tidligere steroidbruk. Dårlig kontroll alene bekrefter ikke alvorlig astma.',['ginaSevere','severeAsthma','gina']);
 }else add('Avklar symptomkontroll','Kartlegg dagplager, nattlige oppvåkninger, aktivitetsbegrensning og bruk av behovsmedisin siste fire uker. Målet er god funksjon og færrest mulig anfall.',['gina']);
}

const COPD_EVENT_COUNTS=[['','Uavklart'],['0','Ingen'],['1','Én'],['2','To eller flere']];
const COPD_GROUP={
 id:'copd',title:'KOLS',icd:['J44','J43'],icpc:['R95'],shared:['weight'],
 fields:[...AIRWAY_FIELDS,
  ['caat','CAT / CAAT (0–40)','decimal','Oppgi skår fra utfylt skjema.'],
  ['mmrc','mMRC (0–4)','select','',{options:[['','Uavklart'],...['0','1','2','3','4'].map(n=>[n,n])]}],
  ['copdModerate','Moderate forverringer siste 12 md.','select','Behandlet med prednisolon og/eller antibiotika uten innleggelse.',{options:COPD_EVENT_COUNTS}],
  ['copdHospital','Innleggelser for KOLS siste 12 md.','select','Tell hver forverring bare én gang.',{options:COPD_EVENT_COUNTS}]],
 sources:[['Utredning og gradering av KOLS',TREATMENT_OVERVIEW_SOURCES.copdTest.url]]
};
function copdOverlap(c){
 return c.asthma||c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='R95'&&/astma/i.test(d.text));
}
function copdExacerbations(p){
 const count=key=>COPD_EVENT_COUNTS.some(([value])=>value&&value===p[key])?Number(p[key]):null;
 const moderate=count('copdModerate'),hospital=count('copdHospital');
 return {moderate,hospital,frequent:moderate>=2||hospital>=1,known:moderate!==null&&hospital!==null};
}
// Same symptom and exacerbation criteria for the case text, list check and visual guide.
function copdEntry(p){
 const {frequent,known}=copdExacerbations(p);
 if(frequent||p.copdSymptoms==='daily')return 2;
 return known&&p.copdSymptoms==='occasional'?1:0;
}
function copdOxygenOk(p){
 return !p.saturation||!measurementError('saturation')&&targetNumber(p.saturation)>=92;
}
function copdCaseLadder(c,comparison){
 const {p}=c;
 // Called only after the shared urgency, pregnancy and age checks.
 if(p.copdPhase!=='stable'||copdOverlap(c)||!copdOxygenOk(p)||!c.has(['J44'],['R95']))return '';
 const conflict=comparison.some(r=>r.status==='conflict');
 const initial=p.copdTherapy==='initial';
 const step=conflict?0:initial?copdEntry(p):p.copdTherapy==='one'?2:p.copdTherapy==='dual'?3:0;
 const label=conflict?'Avklar motstrid mellom listen og oppgitt behandling.':step?(initial?'Vurder ved oppstart':'Oppgitt behandling'):'Ingen entydig plassering ut fra opplysningene.';
 return copdLadder(step,label);
}
function copdLadder(step=0,label='',expanded=false){
 const items=[
  ['SABA eller SAMA ved behov','Sporadiske symptomer','Korttidsvirkende bronkodilatator. Kartlegg også forverringer siste år.'],
  ['LAMA eller LABA','Daglige symptomer eller hyppige forverringer','Én langtidsvirkende bronkodilatator. Hyppige forverringer betyr minst to moderate forverringer eller minst én innleggelse siste år.'],
  ['LAMA + LABA','Utilstrekkelig effekt av ett langtidsvirkende middel','Kontroller faktisk bruk og inhalasjonsteknikk. Avklar om problemet er tungpust eller forverringer.'],
  ['Vurder tillegg av ICS','Utilstrekkelig effekt av LAMA + LABA','Vurder FEV₁ under 50 % av forventet, minst to moderate forverringer eller én innleggelse siste år og eosinofile over 0,30 × 10⁹/L i stabil fase. Avklar pneumonirisiko.']
 ];
 return airwayLadder({expanded,title:'Behandlingstrapp · stabil KOLS',step,label,items,refs:['copdNo'],
  intro:'Gjelder ved minst fire uker uten forverring. Ved samtidig astma følges astmarådene. Kontroller bruk og teknikk før opptrapping.'});
}
function asthmaLadder(expanded=false){
 return airwayLadder({expanded,
  title:'Astma hos voksne · GINA spor 1',
  intro:'Kontroller diagnose, inhalasjonsteknikk, faktisk bruk og risiko for anfall før endring. MART alene angir ikke dosetrinn.',
  refs:['gina'],
  items:[
   ['Lavdose ICS/formoterol','Ved behov','Avklar at preparatet og styrken egner seg til behovsbruk. SABA alene gir ikke tilstrekkelig behandling ved astma.','1–2'],
   ['MART · lav vedlikeholdsdose','ICS/formoterol fast og ved behov','Samme inhalator brukes til vedlikehold og ved symptomer. Kontroller preparatomtalen og samlet bruk.','3'],
   ['MART · middels vedlikeholdsdose','ICS/formoterol fast og ved behov','Kontroller behandlingsrespons, bivirkninger og handlingsplan. Andre ICS/LABA-kombinasjoner kan ikke uten videre brukes som MART.','4'],
   ['Spesialistvurdering','Ved vedvarende dårlig kontroll tross optimalisert behandling','Vurder fenotype og eventuelle tillegg som LAMA eller biologisk behandling. Symptomer alene fastslår ikke alvorlig astma.','5']
  ]
 });
}
function caseLadder(id,review){
 if(!review.rows.length||review.priority)return '';
 const {context:c,comparison}=review;
 if(id==='copd')return copdCaseLadder(c,comparison);
 if(id!=='asthma'||c.copd||c.p.asPhase!=='stable'||!['air','mart'].includes(c.p.asRegimen)||
    comparison.some(r=>['conflict','review'].includes(r.status)))return '';
 return asthmaLadder();
}
function airwayLadder({expanded=false,title,intro,refs,items,step=0,label=''}){
 return `<section class="airway-ladder" aria-label="${esc(title)}">
 <h3>${esc(title)}</h3>
 <p>${esc(intro)}</p>
 ${!step&&label?'<p class="hint">'+esc(label)+'</p>':''}
 <ol>${items.map(([title,when,detail,number],i)=>`<li><details class="treatment-card" ${expanded?"open ":""}${i+1===step?'data-step-marked':''}>
 <summary><span class="step-index">${number||i+1}</span><span><strong>${esc(title)}</strong><span class="step-when">${esc(when)}</span></span>
 ${i+1===step?'<span class="step-tag">'+esc(label)+'</span>':''}${icon('chevronDown')}</summary>
 <p>${esc(detail)}</p></details></li>`).join('')}</ol>
 <div class="smalltext">${treatmentOverviewSourceLinks(refs)}</div></section>`;
}
function copdCase(c,add){
 const {p,has}=c;
 if(!['stable','post'].includes(p.copdPhase)){
  add(has(['J43'])?'Emfysem · avklar samtidig KOLS':'Avklar KOLS og sykdomsfase','Kontroller kroniske symptomer og postbronkodilatorisk FEV₁/FVC under nedre normalgrense ved minst to målinger i stabil fase. En enkelt verdi gir ingen automatisk diagnose.',['copdTest']);
  return;
 }
 const valid=key=>measurementError(key)?null:targetNumber(p[key]);
 const fev=valid('fevPercent'),ratio=valid('fevRatio'),sat=valid('saturation'),eos=valid('eosinophils');
 const {moderate,hospital,frequent}=copdExacerbations(p),caat=valid('caat'),mmrc=valid('mmrc');
 const any=moderate>=1||hospital>=1,none=moderate===0&&hospital===0;
 if(sat!==null&&sat<92){add('Lav oksygenmetning','SpO₂ under 92 % gir mistanke om respirasjonssvikt. Kontroller målingen, vanlig nivå og klinisk tilstand raskt. Avklar behov for blodgass og akutt vurdering.',['copdTest','copdAcute']);return;}
 if(p.copdPhase==='post')add('Oppfølging etter forverring','Kontroller restsymptomer, utløsende årsak, legemiddelbruk og plan for kontroll, rehabilitering og nye forverringer.',['copdAcute','copdNo']);
 if(fev!==null&&ratio!==null){
  const grade=fev>=80?'mild':fev>=50?'moderat':fev>=30?'alvorlig':'svært alvorlig';
  add('Luftstrømsobstruksjon','Ved bekreftet obstruksjon under nedre normalgrense tilsvarer oppgitt FEV₁ '+grade+' obstruksjon. Kontroller måleforhold og referanse. Symptomer og forverringer vurderes separat.',['copdTest']);
 }else add('Kontroller spirometrien','Avklar FEV₁ i prosent av forventet og FEV₁/FVC etter bronkodilatator, målt i stabil fase.',['copdTest']);
 if(copdOverlap(c))return;
 if(!p.copdTherapy)add('Avklar vedlikeholdsbehandling','Kartlegg hvilke inhalatorer som er brukt, hva pasienten tar nå og effekten før du velger oppstart eller videre oppfølging.',['copdNo']);
 else if(p.copdTherapy==='initial'){
  const entry=copdEntry(p);
  if(entry===2)add('Norsk retningslinje · oppstart','Daglige symptomer eller hyppige forverringer gir grunn til å vurdere LAMA eller LABA. Avklar teknikk, effektmål og kontroll.',['copdNo']);
  else if(entry===1)add('Norsk retningslinje · sporadiske symptomer','Korttidsvirkende bronkodilatator ved behov kan vurderes. Avklar risiko og oppfølgingsplan.',['copdNo']);
  else add('Norsk retningslinje · avklar symptomer og forverringer','Kartlegg daglige plager, moderate forverringer og innleggelser siste år.',['copdNo']);
  if(any)add('GOLD 2027 · gruppe E','Minst én moderat eller alvorlig forverring siste år. GOLD angir LABA/LAMA ved oppstart.'+(p.eosPhase==='yes'&&eos!==null&&eos>=0.30?' Ved eosinofile ≥ 0,30 × 10⁹/L kan trippelbehandling vurderes etter GOLD. Dette er et annet grunnlag enn det norske opptrappingstrinnet.':''),['gold']);
  else if(none&&caat!==null&&mmrc!==null&&(caat>=10)===(mmrc>=2)){
   if(caat>=10)add('GOLD 2027 · gruppe B','Uten moderate eller alvorlige forverringer siste år og med høyere symptombyrde angir GOLD LABA/LAMA ved oppstart.',['gold']);
   else add('GOLD 2027 · gruppe A','Uten moderate eller alvorlige forverringer siste år og med lavere symptombyrde angir GOLD LAMA ved oppstart.',['gold']);
  }else add('GOLD 2027 · uavklart oppstartsgruppe','Kontroller forverringer, CAT/CAAT og mMRC. Ved manglende eller sprikende symptomskårer velger ikke oppslaget mellom A og B.',['gold']);
 }else if(p.copdTherapy==='one')add('Én langtidsvirkende bronkodilatator','Ved utilstrekkelig effekt og korrekt bruk vurderes LAMA og LABA sammen. Avklar om hovedproblemet er tungpust eller forverringer.',['copdNo']);
 else if(p.copdTherapy==='dual'){
  const all=fev!==null&&fev<50&&ratio!==null&&frequent&&p.eosPhase==='yes'&&eos!==null&&eos>0.30;
  add(all?'Tre norske vurderingskriterier registrert':'Vurder grunnlaget for ICS','Ved utilstrekkelig effekt av LAMA/LABA vurderes tillegg av ICS ut fra FEV₁ under 50 % av forventet, minst to moderate forverringer eller én innleggelse siste år og eosinofile over 0,30 × 10⁹/L i stabil fase. Kontroller faktisk effekt, teknikk og bivirkningsrisiko.',['copdNo']);
 }else add('Oppfølging av etablert behandling','Kontroller indikasjon, effekt på funksjon og forverringer, teknikk og eventuelle bivirkninger. Ved ICS, avklar astma og pneumonirisiko.',['copdNo','gold']);
}
