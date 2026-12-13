Object.assign(TREATMENT_OVERVIEW_SOURCES,{
 dep:{title:'Helsenorge – depresjon hos voksne',url:'https://www.helsenorge.no/sykdom/psykiske-lidelser/depresjon/depresjon-voksne/',version:'Symptomer og behandling',checkedAt:'2026-12-12'},
 ngDep:{title:'NICE – depresjon hos voksne',url:'https://www.nice.org.uk/guidance/ng222/chapter/Recommendations',version:'NG222 · behandling, tilbakefall og oppfølging',checkedAt:'2026-12-12'},
 su:{title:'Helsenorge – akutt hjelp ved selvmordsfare',url:'https://www.helsenorge.no/selvmordstanker',version:'Hjelp og kontaktpunkter',checkedAt:'2026-12-12'},
 ngAnx:{title:'NICE – generalisert angst og panikk',url:'https://www.nice.org.uk/guidance/cg113/chapter/Recommendations',version:'CG113 · behandling og kontroll',checkedAt:'2026-12-12'},
 anx:{title:'Helsenorge – fobier',url:'https://www.helsenorge.no/sykdom/psykiske-lidelser/fobier/',version:'Agorafobi, sosial og spesifikk fobi',checkedAt:'2026-12-12'},
 social:{title:'NICE – sosial angst',url:'https://www.nice.org.uk/guidance/cg159/chapter/Recommendations',version:'CG159 · individuell kognitiv terapi',checkedAt:'2026-12-12'},
 mhTh:{title:'NICE – stoffskifteprøver',url:'https://www.nice.org.uk/guidance/ng145/chapter/recommendations',version:'NG145 punkt 1.2.3',checkedAt:'2026-12-12'},
 mhHeart:{title:'NHS SPS – antidepressiver ved koronarsykdom',url:'https://sps.nhs.uk/articles/choosing-an-antidepressant-for-people-with-coronary-heart-disease/',version:'Hjerte og blødningsrisiko',checkedAt:'2026-12-12'},
 mhScales:{title:'NHS – PHQ-9 og GAD-7',url:'https://ppn.nhs.uk/attachments/article/53/MeasuringRecoveryinIAPTGuidanceJune2014.pdf#page=7',version:'IAPT 2014 · vedlegg 1, bare skalaenes spenn',checkedAt:'2026-12-12'},
 mhB12:{title:'Metodebok – vitamin B12',url:'https://ab.metodebok.no/index.php?action=topic&item=ypMBvMWp',version:'Utredning av mulig mangel',checkedAt:'2026-12-12'}
});

Object.assign(TREATMENT_OVERVIEW_SOURCES,{
 gadNo:{title:'Helsenorge – generalisert angst',url:'https://www.helsenorge.no/sykdom/psykiske-lidelser/angst/angst-generalisert',version:'Kartlegging og behandling',checkedAt:'2026-12-12'},
 panicNo:{title:'Helsenorge – panikkangst',url:'https://www.helsenorge.no/sykdom/psykiske-lidelser/angst/panikkanfall',version:'Symptomer og behandling',checkedAt:'2026-12-12'},
 refDep:{title:'Helsedirektoratet – depresjon',url:'https://www.helsedirektoratet.no/veiledere/prioriteringsveiledere/psykisk-helsevern-for-voksne/tilstander-for-psykisk-helsevern-for-voksne/depresjon',version:'Prioriteringsveileder for voksne',checkedAt:'2026-12-12'}
});
const MENTAL_FIELDS=[['tsh','TSH (mIE/L)','decimal','Ved mistanke om stoffskifteforstyrrelse.']];
const MOOD_GROUP={
 id:'depression',title:'Depresjon',icd:['F32','F33','F34.1'],icpc:['P76'],
 fields:[['phq9','PHQ-9 (0–27)','decimal','Totalskår fra utfylt skjema. Vurder selvmordstanker separat.'],...MENTAL_FIELDS,['vitB12','Vitamin B12 (pmol/L)','decimal','Total B12 ved mistanke om mangel.']],
 shared:['sodium'],sources:overviewSources('dep','ngDep','mhTh','mhB12','mhScales'),assess:depressionCase
};
const ANXIETY_GROUP={
 id:'anxiety',title:'Angst',icd:['F40','F41'],icpc:['P74','P79'],terms:{P79:/^(?!.*(?:obsessiv|tvang|kompulsiv)).*(?:fobi|høydeskrekk)/i},
 fields:[['gad7','GAD-7 (0–21)','decimal','Følg angstsymptomer over tid. Avgjør ikke type angst.'],...MENTAL_FIELDS],
 shared:['sodium'],sources:overviewSources('anx','ngAnx','mhTh','mhScales'),assess:anxietyCase
};
Object.assign(TREATMENT_CONTEXT_FIELDS,{
 depression:[
  ['moodPhase','Aktuell klinisk vurdering',[['mild','Mild episode'],['moderate','Moderat episode'],['severe','Alvorlig uten psykose'],['psychotic','Psykotiske symptomer'],['remission','Remisjon'],['bipolar','Mulig mani eller bipolaritet']]],
  ['moodRisk','Sikkerhet nå',[['danger','Akutt selvmordsfare'],['concern','Bekymring som må avklares'],['reviewed','Vurdert uten aktuell bekymring']]]
 ],
 anxiety:[
  ['anxType','Bekreftet angstlidelse',[['general','Generalisert angst'],['panic','Panikklidelse'],['social','Sosial angst'],['specific','Spesifikk fobi'],['agora','Agorafobi'],['mixed','Blandet angst og depresjon']]],
  ['anxImpact','Funksjon',[['little','Lite påvirket'],['marked','Tydelig funksjonstap'],['crisis','Krise eller fare for selvskade']]]
 ]
});
TREATMENT_OVERVIEWS.push({
 id:'depression',title:'Depresjon',version:'1',checkedAt:'2026-12-12',
 scope:'Voksne med unipolar depresjon. Skill aktuell episode fra tilbakefall og remisjon.',
 boundary:'Ved akutt selvmordsfare ring 113. Avklar bipolaritet, psykose og barseltid særskilt.',
 introduction:'Vurder funksjon, varighet, tidligere respons og pasientens ønsker. Spør direkte om selvmordstanker. En totalskår kan ikke avklare sikkerhet.',
 rows:[
  overviewCard('dep-low','Mild episode','Vurder veiledet selvhjelp, kognitiv terapi eller atferdsaktivering.','Antidepressiver er vanligvis ikke førstevalg med mindre pasienten selv foretrekker det etter informasjon.','Avtal oppfølging av funksjon og symptomer.','dep','ngDep'),
  overviewCard('dep-high','Moderat eller alvorlig episode','Drøft psykoterapi, antidepressiv behandling eller kombinasjon, for eksempel kognitiv terapi og SSRI.','Vektlegg funksjonstap og tidligere effekt.','Avklar behov for spesialist og tidlig oppfølging av bivirkninger og selvmordstanker.','refDep','dep','ngDep'),
  overviewCard('dep-rem','Tilbakefallsforebygging','Avtal videreføring av virksom behandling, eventuelt tilbakefallsforebyggende samtaler.','Kartlegg tidlige tegn og risiko ved tidligere episoder.','Revurder effekt og bivirkninger. Planlegg eventuell gradvis nedtrapping med forskriver.','ngDep')
 ],
 combined:{title:'Andre mulige forklaringer',paragraphs:['Vurder samtidig angst, kroppslig sykdom og legemiddelbivirkninger. Stoffskifteprøver og B12 kan være aktuelle etter klinisk vurdering.'],sources:['mhTh','mhB12','ngDep']},
 related:['anxiety'],considerations:['Psykotiske symptomer krever rask spesialistvurdering. Avtal hvem som følger opp og når.'],sources:['su','ngDep']
},{
 id:'anxiety',title:'Angst',version:'1',checkedAt:'2026-12-12',
 scope:'Voksne med angstlidelse. Skille mellom bekymring, panikkanfall og situasjonsbetinget frykt.',
 boundary:'Egne forløp for tvangslidelse og PTSD. Avklar nye kroppslige symptomer før de tilskrives angst.',
 introduction:'Kartlegg triggere, unngåelse, funksjon og rusmidler. Følg endring i hverdagsmestring.',
 rows:[
  overviewCard('anx-general','Generalisert angst','Start med informasjon og oppfølging, eventuelt veiledet selvhjelp.','Ved betydelig funksjonstap eller utilstrekkelig effekt vurder kognitiv terapi eller legemiddel, vanligvis SSRI.','Avklar ønsker, oppstartsuro og oppfølging.','gadNo','ngAnx'),
  overviewCard('anx-panic','Panikklidelse','Kognitiv terapi er sentralt. Ved langvarige plager kan et godkjent SSRI vurderes hvis psykologisk behandling ikke hjelper eller ikke ønskes.','Reduser frykt for anfall og unngåelse.','Benzodiazepiner anbefales ikke ved panikklidelse.','panicNo','ngAnx'),
  overviewCard('anx-social','Sosial angst','Tilby individuell kognitiv terapi tilpasset sosial angst.','Gradvis eksponering for sosiale situasjoner kan redusere unngåelse.','Hvis pasienten foretrekker legemidler, drøft SSRI og plan for oppfølging.','anx','social'),
  overviewCard('anx-specific','Spesifikk fobi','Planlegg gradvis eksponering sammen med behandler.','Øv på den konkrete situasjonen.','Hva ønsker pasienten å kunne gjøre igjen?','anx'),
  overviewCard('anx-agora','Agorafobi','Vurder eksponeringsbasert kognitiv terapi.','Kartlegg hvilke situasjoner som unngås.','Avklar samtidig panikklidelse.','anx','ngAnx')
 ],
 combined:{title:'Samtidig depresjon',paragraphs:['Avklar hovedplagen, funksjon og sikkerhet før behandlingsrekkefølgen avtales.'],sources:['ngAnx','ngDep']},
 related:['depression'],considerations:['GAD-7 er et mål på symptomer. Velg oppfølging som passer den konkrete angstlidelsen.'],sources:['ngAnx','mhScales']
});

function mentalUrgency(c,add){
 if(c.active.has('depression')&&['danger','concern'].includes(c.p.moodRisk)||c.active.has('anxiety')&&c.p.anxImpact==='crisis')
  add('Avklar sikkerhet straks','Ved akutt selvmordsfare ring 113 og bli hos personen til hjelp kommer. Kontakt legevakt 116 117 hvis hjelpen ikke kan vente. En totalskår kan ikke utelukke fare.',['su']);
}
function mentalLinks(c,add,key){
 const {p}=c,score=key==='phq9'?'PHQ-9':'GAD-7';
 add('Symptomer og funksjon',(p[key]&&!measurementError(key)?score+' '+p[key]+'. ':'')+'Sammenlign med tidligere skår og avtal et konkret mål for hverdagen. Vurder TSH ved depresjon eller uforklart angst.',['mhScales','mhTh',key==='phq9'?'ngDep':'ngAnx']);
 if(c.active.has('depression')&&c.active.has('anxiety'))add('Angst og depresjon','Avklar hva som gir størst funksjonstap og hvilken tilstand som bør følges opp først.',['ngDep','ngAnx']);
 if(c.af||c.coronary||c.hf)add('Hjerte og legemidler','Ved valg av antidepressivum vurder hjerterisiko, QT-tid og behov for EKG. Ved faktisk bruk av antikoagulant eller platehemmer, vurder økt blødningsrisiko med SSRI.',['mhHeart','ngDep']);
 if(c.age>=65||c.hf||c.ht||c.renal)add('Natrium ved risiko','Avklar tidligere hyponatremi og bruk av diuretika. Ved antidepressiv behandling vurder behov for kontroll av natrium.',['ngDep']);
}
function mentalCaseBoundary(c,add){
 const {p,has}=c;
 const term=re=>c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='P76'&&re.test(d.text));
 if(has(['F30','F31'])||c.active.has('depression')&&p.moodPhase==='bipolar'||term(/postpartum|barsel|bipolar|mani/i)){
  add('Avklar eget behandlingsforløp','Mulig bipolar lidelse, mani eller barseldepresjon krever særskilt vurdering. Avklar sikkerhet og henvisningsbehov.',['ngDep','dep']);
  return true;
 }
 if(c.active.has('depression')&&(p.moodPhase==='psychotic'||(has(['F32.3','F33.3'])||term(/psykotisk|psykose/i))&&p.moodPhase!=='remission')){
  add('Avklar psykosesymptomer','Avklar om opplysningen gjelder nå. Ved aktuell psykose trengs rask spesialistvurdering. Vurder sikkerhet straks.',['refDep','ngDep','su']);
  return true;
 }
 return false;
}
function depressionCase(c,add){
 const {has}=c;
 if(mentalCaseBoundary(c,add))return;
 add(has(['F33'])?'Tilbakevendende depresjon':has(['F34.1'])?'Dystymi eller vedvarende plager':'Depressiv lidelse','Kartlegg tidligere episoder, eventuell oppstemthet, søvn, funksjon og effekt av tidligere tiltak. Spør direkte om selvmordstanker.',['dep','ngDep']);
 depressionPhase(c,add);
 mentalLinks(c,add,'phq9');
}
function depressionPhase(c,add){
 const {p,has}=c;
 const levels=[['mild',['F32.0','F33.0']],['moderate',['F32.1','F33.1']],['severe',['F32.2','F33.2']],['remission',['F33.4']]].filter(([,codes])=>has(codes));
 const phase=p.moodPhase;
 if(levels.length>1||levels.length&&phase&&phase!==levels[0][0]&&phase!=='remission')return add('Ulike opplysninger','Avklar hvilke episoder som er historiske og hva som er aktuelt nå.',['ngDep']);
 if(!phase)return add('Bekreft aktuell fase',(levels.length?'Koden angir '+({mild:'mild episode',moderate:'moderat episode',severe:'alvorlig episode',remission:'remisjon'})[levels[0][0]]+'. ':'')+'Velg klinisk vurdering under behandlingssituasjon. Skår alene avgjør ikke alvorlighetsgrad.',['ngDep']);
 caseCard(add,'depression',phase==='remission'?'dep-rem':phase==='mild'?'dep-low':'dep-high');
 if(phase!=='remission'&&has(['F33']))caseCard(add,'depression','dep-rem');
 if(phase!=='remission'&&c.age<=25)add('Tidlig oppfølging','Ved oppstart eller doseøkning av antidepressivum hos personer 18–25 år anbefaler NICE vurdering av selvmordstanker etter én uke.',['ngDep']);
}
function anxietyCase(c,add){
 if(mentalCaseBoundary(c,add))return;
 anxietyType(c,add);
 mentalLinks(c,add,'gad7');
 if(c.asthma||c.copd||c.af||c.hf||c.coronary||c.dm)add('Avklar kroppslige symptomer',[c.asthma||c.copd?'Vurder endret pust og luftveissykdom.':'',c.af||c.hf||c.coronary?'Avklar hjertebank, brystsmerter eller tungpust.':'',c.dm?'Kontroller glukose ved mistanke om hypoglykemi.':''].filter(Boolean).join(' ')+' Nye symptomer må vurderes selvstendig.',['ngAnx',...(c.asthma?['gina']:[]),...(c.copd?['copdAcute']:[]),...(c.dm?['diabetes']:[]),...(c.af?['afEsc']:[]),...(c.hf?['hf']:[]),...(c.coronary?['acute']:[])]);
}
function anxietyType(c,add){
 const {p,has}=c;
 const codes=[['general','F41.1'],['panic','F41.0'],['agora','F40.0'],['specific','F40.2'],['social','F40.1'],['mixed','F41.2']].filter(([,code])=>has([code])).map(([type])=>type);
 if(has(['F40.01']))codes.push('panic');
 for(const d of c.diagnoses.filter(d=>d.system==='ICPC-2'&&measurementTopicMatches(d,ANXIETY_GROUP))){
  const terms={'Angst generalisert':'general','Panikkangst':'panic','Angst panikklidelse':'panic','Angst sosial fobi':'social','Angst agorafobi':'agora','Angst spesifikk (isolert) fobi':'specific'};
  const type=terms[d.text];
  if(type&&!codes.includes(type))codes.push(type);
 }
 const type=p.anxType||codes[0];
 if(!type||p.anxType&&codes.length&&!codes.includes(type)||!p.anxType&&codes.length>1)return add('Avklar angsttype','Avklar hovedplagen ved ukjent type eller flere mulige diagnoser. Kontroller at valgt type stemmer med aktuell kode.',['ngAnx','anx']);
 if(type==='mixed')return add('Blandet angst og depresjon','Vurder begge symptomgrupper og sikkerhet. Avklar hvilken lidelse som dominerer før valg av behandling.',['ngAnx','ngDep']);
 caseCard(add,'anxiety','anx-'+type);
 if(p.anxImpact==='marked')add('Funksjonstap','Avklar behov for mer intensiv terapi eller henvisning og avtal oppfølging av funksjon.',['ngAnx','social']);
}
