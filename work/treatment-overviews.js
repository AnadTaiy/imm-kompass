/* Read-only educational UI: never reads medicine lists, sets goals, or creates findings. */
/* Common format for general reading and the matching case cards. */
function overviewCard(id,group,examples,purpose,question,...sources){
 return {id,group,examples,purpose,question,sources};
}
function caseCard(add,topic,key){
 const r=treatmentOverview(topic).rows.find(row=>row.id===key);
 add(r.group,[r.examples,r.purpose,r.question].join(' '),r.sources);
}
function overviewSources(...ids){
 return ids.map(id=>{const {title,url}=TREATMENT_OVERVIEW_SOURCES[id];return [title,url];});
}
function measurementTopicMatches(d,g){
 if(!diagnosisMatches(d,g.icd,g.icpc))return false;
 if(d.system!=='ICPC-2')return true;
 // Some ICPC codes also describe unrelated conditions. Require an exact term from the catalogue.
 if(!g.terms?.[d.code])return g.icpc.includes(d.code);
 return g.terms[d.code].test(d.text)&&DATA.catalog.diagnoses.some(r=>r[0]===d.system&&r[1]===d.code&&r[2]===d.text);
}
function treatmentOverview(id){return TREATMENT_OVERVIEWS.find(x=>x.id===id);}
const LIPID_DIAGNOSIS={icd:['E78','I25.1','I25.2','I70.2','I69.3'],icpc:['T93','K76']};
const HT_DIAGNOSIS={icd:['I10','I11','I12','I13','I15'],icpc:['K86','K87']};
function hypertensionDiagnosis(d){
 return lrpSignalDiagnosisCodes.has(d.system+':'+d.code)&&diagnosisMatches(d,HT_DIAGNOSIS.icd,HT_DIAGNOSIS.icpc);
}
function treatmentOverviewForDiagnosis(d){
 if(lrpSignalDiagnosisCodes.has(d.system+':'+d.code)){
  const topic=ADDITIONAL_TOPICS.find(g=>!g.special&&measurementTopicMatches(d,g));
  if(topic)return topic.id;
 }
 if(lrpSignalDiagnosisCodes.has(d.system+':'+d.code)&&diagnosisMatches(d,LIPID_DIAGNOSIS.icd,LIPID_DIAGNOSIS.icpc))return 'lipids';
 if(hypertensionDiagnosis(d)&&!diagnosisMatches(d,['I15']))return 'hypertension';
 const code=String(d.code||'').toUpperCase().replace(/\./g,'');
 if(d.system==='ICD-10'&&/^I50(?:\d+)?$/.test(code)||d.system==='ICPC-2'&&code==='K77')return 'heart-failure';
 if(d.system==='ICD-10'&&/^E11(?:\d+)?$/.test(code)||d.system==='ICPC-2'&&code==='T90')return 'type-2-diabetes';
 return '';
}
function diagnosisOverviewButtons(d){
 const base=baseDiagnosisOverviewButtons(d);
 if(!lrpSignalDiagnosisCodes.has(d.system+':'+d.code))return base;
 const extra=REVIEW_GROUPS.filter(g=>g.special&&measurementTopicMatches(d,g));
 return base+extra.map(g=>caseTopicButton(g.id,base||extra.length>1?g.title:'Behandlingsoversikt')).join('');
}
function baseDiagnosisOverviewButtons(d){
 if(!lrpSignalDiagnosisCodes.has(d.system+':'+d.code))return '';
 if(diagnosisMatches(d,['I15']))return caseTopicButton('hypertension');
 if(diagnosisMatches(d,['E12','E13','E14']))return caseTopicButton('diabetes');
 const id=treatmentOverviewForDiagnosis(d);
 if(id==='arthritis'&&diagnosisMatches(d,['L40.5']))return caseTopicButton(id,'Ledd')+caseTopicButton('psoriasis','Psoriasis');
 if(id==='pain'&&measurementTopicMatches(d,REVIEW_GROUPS.find(g=>g.id==='neuralgia')))return caseTopicButton(id,'Smerter')+caseTopicButton('neuralgia','Nevropatisk smerte');
 if(['coronary','pad','stroke'].includes(id)&&diagnosisMatches(d,LIPID_DIAGNOSIS.icd,LIPID_DIAGNOSIS.icpc))return caseTopicButton(id,treatmentOverview(id).title)+caseTopicButton('lipids','Lipider');
 if(id==='hypertension'&&diagnosisMatches(d,['I11.0','I13.0','I13.2']))return caseTopicButton(id,'Hypertensjon')+caseTopicButton('heart-failure','Hjertesvikt');
 return id?caseTopicButton(id):'';
}
function treatmentOverviewButton(id,label='Behandlingsoversikt'){
 const overview=treatmentOverview(id);return overview?`<button type="button" class="small" data-action="treatment-overview" data-overview="${esc(id)}" aria-label="${esc(label+' – '+overview.title)}">${esc(label)}</button>`:'';
}
function reviewLauncherSections(){
 const areas=[...new Set(REVIEW_GROUPS.map(g=>g.area))];
 return areas.map(area=>'<details class="plan-details sectiongap"><summary>'+esc(area)+'</summary><div class="actions sectiongap">'+REVIEW_GROUPS.filter(g=>g.area===area).map(g=>treatmentOverviewButton(g.id,g.title)).join('')+'</div></details>').join('');
}
function treatmentOverviewLauncher(){return `<details class="panel sectiongap overview-directory"><summary class="panelhead"><h2>Behandlingsoversikter</h2>${icon('chevronDown')}</summary><div class="panelbody"><p>Korte faglige oppslag med behandlingsgrupper og spørsmål til videre vurdering.</p><div class="actions sectiongap">${TREATMENT_OVERVIEWS.filter(o=>!o.area).map(o=>treatmentOverviewButton(o.id,o.title)).join('')}</div>${reviewLauncherSections()}<p class="hint sectiongap">Oppslagene endrer ikke gjennomgangen.</p></div></details>`;}
function treatmentSourceIds(ids){
 const sources=TREATMENT_OVERVIEW_SOURCES,seen=new Set();
 return ids.filter(id=>{
  const url=sources[id]?.url;
  if(!url||seen.has(url))return false;
  seen.add(url);
  return true;
 }).sort((a,b)=>sourcePriority(sources[a])-sourcePriority(sources[b]));
}
function treatmentOverviewSourceLinks(ids){return treatmentSourceIds(ids).map(id=>TREATMENT_OVERVIEW_SOURCES[id]).map(s=>external(s.url,s.title)).join(' · ');}
// One course per indication. Separate urgent or alternative pathways do not advance the step number.
const GENERAL_ESCALATION={
 arthrosis:[['Start her','oa-core'],['Ved behov for smertelindring ved kneartrose','oa-knee'],['Ved utilstrekkelig effekt eller uegnet lokalbehandling','oa-oral']],
 dyspepsia:[['Avklar først','dys-invest'],['Velg etter årsak','dys-func dys-ulcer']],
 obesity:[['Grunnbehandling','obesity-base'],['Ved behov for mer støtte','obesity-more']],
 boneLoss:[['Vurder brudd og risiko','boneLoss-fracture boneLoss-no'],['Videre oppfølging','boneLoss-long']],
 rheumatoid:[['Behandlingsstart','rheumatoid-early'],['Velg etter respons','rheumatoid-persistent rheumatoid-controlled']],
 celiac:[['Utredning','celiac-testing'],['Ved bekreftet diagnose','celiac-confirmed']],
 ironDef:[['Avklar årsak','ironDef-unclear'],['Ved påvist mangel','ironDef-iron']],
 erection:[['Avklar årsak','erection-review'],['Ved aktuell legemiddelbehandling','erection-medicine']],
 dryEye:[['Første tiltak','dryEye-known'],['Ved vedvarende plager','dryEye-persistent']],
 deprescribing:[['Kartlegging','deprescribing-review'],['Avtal videre plan','deprescribing-plan']],
 heavyPeriods:[['Utredning','heavyPeriods-workup'],['Aktuelle tiltak','heavyPeriods-regular']],
 'heart-failure':[
  ['Vurder de fire grunnbehandlingene samlet','hf-raas hf-beta hf-mra hf-sglt2','Ved stabil symptomatisk hjertesvikt med EF ≤ 40 %. Gruppene har ingen fast innbyrdes rekkefølge her.'],
  ['Ved innfasing og doseendring','','Avtal gradvis tilpasning med behandler. Kontroller blodtrykk, puls, kalium og eGFR etter endringer. Vurder toleranse før videre opptrapping.'],
  ['Ved stuvning · vurder samtidig','hf-diuretic','',true]],
 'type-2-diabetes':[
  ['Førstevalg ved behov for legemiddel','dm-metformin','Avklar individuelt HbA1c-mål, levevaner, nyrefunksjon og om metformin er egnet.'],
  ['Ved behov for tillegg eller alternativ','dm-sglt2 dm-alternatives','Ingen fast rangering. Vurder hjerte- og nyresykdom fra start, også når målet for HbA1c er nådd.'],
  ['Før videre intensivering','','Kontroller faktisk bruk, effekt, hypoglykemier og bivirkninger. Drøft behandlingsmål og behov for insulin.']],
 lipids:[['Velg forebyggingsspor','lip-first lip-established'],['Ved utilstrekkelig effekt eller intoleranse','lip-addition','Avklar faktisk bruk og høyeste tolererte statindose. Ezetimib er vanlig første tillegg.'],['Egen utredning ved mistanke','lip-special','',true]],
 depression:[['Velg etter alvorlighetsgrad','dep-low dep-high'],['Ved liten eller ingen effekt','','Revurder diagnose, bruk, varighet og belastninger. Drøft bytte av behandling eller kombinasjon av samtalebehandling og legemiddel.'],['Etter respons','dep-rem']],
 adhd:[['Før oppstart','adhd-start'],['Ved legemiddelbehov','','Sentralstimulerende middel er vanlig førstevalg. Avtal mål for funksjon og kartlegg effekt og bivirkninger.'],['Før justering eller bytte','adhd-follow','Ved utilstrekkelig effekt eller plagsomme bivirkninger vurderer spesialist annen behandling.']],
 hpylori:[['Avklar indikasjon','hpylori-test'],['Ved behandlingsindikasjon','hpylori-first'],['Ved mulig terapisvikt','hpylori-failed']],
 reflux:[['Lette plager','ref-mild'],['Ved plagsom refluks eller øsofagitt','ref-often'],['Ved alvorlig øsofagitt','ref-severe']],
 constipation:[['Avklar legemiddelbidrag','constipation-drug'],['Uten alarmsymptomer','constipation-usual']],
 arthritis:[['Uavklart artritt','arthritis-unknown'],['Ved avklart type','arthritis-axial arthritis-peripheral']],
 eczema:[['Grunnbehandling','eczema-base'],['Ved oppbluss','eczema-flare'],['Eget spor ved mulig infeksjon','eczema-infection','',true]],
 psoriasis:[['Ved begrenset sykdom','psoriasis-mild'],['Ved utbredelse eller vanskelig lokalisasjon','psoriasis-widespread']],
 acne:[['Ved mild akne','acne-mild'],['Ved moderat inflammatorisk akne','acne-moderate'],['Tidlig henvisning ved alvorlig akne','acne-severe','Dyp eller arrdannende akne trenger ikke gå gjennom de foregående trinnene.']],
 parkinson:[['Når motoriske symptomer påvirker hverdagen','parkinson-early'],['Ved svingende effekt','parkinson-off'],['Ved nye psykiske eller kognitive symptomer','parkinson-mental','',true]],
 dementia:[['Alzheimers sykdom','dementia-alzheimer'],['Ved mer fremskreden Alzheimers sykdom','dementia-advanced'],['Andre demensformer','dementia-vascular dementia-lewy','',true]],
 neuralgia:[['Trigeminusnevralgi','neuralgia-face'],['Ved kontroll eller utilstrekkelig effekt','neuralgia-faceFollow'],['Endret smertebilde eller annen årsak','neuralgia-faceOther neuralgia-diabetic neuralgia-peripheral','',true]],
 prostate:[['Ved akutt retensjon','prostate-retention','',true,'urgent'],['Ved lette plager','prostate-mild'],['Ved plagsomme symptomer','prostate-obstruction']],
 migraine:[['Nye nevrologiske utfall','migraine-new','',true,'urgent'],['Kjent migrene · behandle anfallet','migraine-without migraine-aura'],['Ved utilstrekkelig anfallslindring','','Vurder triptan i hodepinefasen når det er egnet. Kontroller hjerte- og karsykdom, blodtrykk og kontraindikasjoner først.'],['Ved betydelig anfallsbyrde','migraine-frequent']],
 psychosis:[['Ved akutt fare','psychosis-danger','',true,'urgent'],['Førstegangsbehandling eller tilbakefall','psychosis-first'],['Ved utilstrekkelig respons ved schizofreni','','Revurder diagnose, bruk, effekt og bivirkninger med spesialist. Monoterapi foretrekkes. Før kombinasjon vurderes, skal tre ulike midler være forsøkt alene, inkludert klozapin med mindre særskilte forhold taler imot.'],['Ved god effekt','psychosis-stable']],
 bipolar:[['Akutt fare','bipolar-danger','',true,'urgent'],['Velg etter fase','bipolar-mania bipolar-low'],['Etter stabilisering','bipolar-stable']]
};
// Only the named subtypes have this sequence. Never rank unrelated diagnoses.
const NEUROPATHY_STEPS=['Ved smertefull diabetisk nevropati vurderes amitriptylin alene hvis egnet.','Ved kontraindikasjon eller manglende effekt vurderes duloksetin alene.','Ved fortsatt utilstrekkelig effekt vurderes tillegg av gabapentin etter kontroll av nyrefunksjon. Ved fortsatt svikt vurderes henvisning til smerteteam.'];
const NUTRITION_STEPS=['Ved ufrivillig vekttap eller vedvarende lavt inntak kartlegges årsak, ernæringsrisiko og trygg svelging. Større uforklart vekttap eller andre sykdomstegn krever medisinsk utredning.','Tilpass måltider og bistand. Bruk vanlig mat og drikke så langt det er forsvarlig.','Ved utilstrekkelig inntak avklares videre ernæringsstøtte med behandler. Tiltak kan kombineres eller trinn hoppes over. Følg inntak og vekt.'];
const NUTRITION_REF=['https://www.helsedirektoratet.no/retningslinjer/forebygging-og-behandling-av-underernaering/tilpasset-og-tilstrekkelig-ernaering','Helsedirektoratet – ernæringstrappen'];
const IV_FLUID_REF=['https://www.nice.org.uk/guidance/cg174/chapter/recommendations','NICE – væskebehandling i sykehus'];
const PATH_REFERENCES={
 'neuralgia-peripheral':['https://www.nice.org.uk/guidance/cg173/chapter/Recommendations','NICE – nevropatisk smerte'],
 'epilepsy-general':['https://www.legemiddelhandboka.no/tabell-epilepsi-legemiddelvalg-i-henhold-til-anfallstyper','Legemiddelhåndboka – anfallstyper'],
 'gastroenteritis-loss':IV_FLUID_REF,'nausea-loss':IV_FLUID_REF,
 'diarrhea-functional':['https://pmc.ncbi.nlm.nih.gov/articles/PMC9278595/','UEG/ESNM – funksjonell diaré'],
 'stroke-other':["https://www.helsedirektoratet.no/retningslinjer/hjerneslag/akuttfasen-undersokelse-og-behandling-ved-hjerneslag/antitrombotisk-behandling-ved-akutt-hjerneinfarkt","Helsedirektoratet – akutt platehemming"],
 'type1-pens':["https://www.nice.org.uk/guidance/NG17/chapter/recommendations","NICE – svekket følingsevne"],
 'ulcer-drug':["https://www.nice.org.uk/guidance/CG184/chapter/recommendations","NICE – NSAID og ulcus"],
 'cirrhosis-fluid':["https://gut.bmj.com/content/70/1/9","BSG/BASL – ascites ved cirrhose"],
 'orthostatic-symptoms':["https://www.felleskatalogen.no/medisin/hypotron-brancaster-pharma-654691","Hypotron – indikasjon og sikkerhet"],
 'dizziness-other':["https://www.helsenorge.no/sykdom/svimmelhet-og-balanseforstyrrelser/krystallsyke/","Helsenorge – krystallsyke"],
 'falls-repeated':["https://www.helsedirektoratet.no/faglige-rad/fallforebygging-hos-eldre/fallforebyggende-tiltak--hjemmeboende-eldre","Helsedirektoratet – tiltak hjemme"],
 'hives-chronic':['https://www.felleskatalogen.no/medisin/xolair-novartis-565532','Xolair – kronisk spontan urtikaria'],
 'glaucoma-open':['https://www.nice.org.uk/guidance/ng81/chapter/recommendations','NICE – åpenvinkelglaukom'],
 'pad-walk':['https://www.nice.org.uk/guidance/cg147/chapter/Recommendations','NICE – claudicatio intermittens'],
 'weightLoss-unplanned':NUTRITION_REF,'appetite-persistent':NUTRITION_REF
};
const FLUID_LOSS_STEPS=['Avklar straks sirkulasjon, diurese og behov for akutt hjelp. Vurder om væsketap kan erstattes med drikke og salter.','I sykehus vurderes intravenøs væske når behovet ikke kan dekkes oralt eller enteralt. Tilpass etter årsak, pågående tap, hjerte- og nyrefunksjon. Revurder væskebalanse og elektrolytter.'];
const PERIPHERAL_STEPS=['Etter avklart årsak, vurder ett egnet middel blant amitriptylin, duloksetin, gabapentin og pregabalin. Sjekk indikasjon, nyrefunksjon og toleranse. Egne forløp ved diabetes, trigeminusnevralgi og isjias.','Ved utilstrekkelig effekt eller plagsomme bivirkninger, avklar et planlagt bytte til et annet egnet alternativ. Vurder funksjon og bivirkninger på nytt.'];
const BRANCH_STEPS={
 'pain-nerve':PERIPHERAL_STEPS,'neuralgia-peripheral':PERIPHERAL_STEPS,
 'anx-social':['Førstevalg er individuell kognitiv terapi tilpasset sosial angst. Dersom dette ikke ønskes, drøft alternativer og pasientens preferanser.','Ved delvis respons etter gjennomført terapi kan tillegg av SSRI som sertralin eller escitalopram vurderes. Ved delvis effekt av SSRI alene etter 10–12 uker, tilby kognitiv terapi i tillegg.'],
 'bladder-stress':['Ved anstrengelseslekkasje hos kvinner, vurder veiledet bekkenbunnstrening og tilpassede livsstilstiltak.','Ved vedvarende plager tross tiltak, vurder videre utredning og om operasjon kan være aktuelt.'],
 'airInfection-sinus':['Hevelse rundt øyet krever rask vurdering. Ved ukomplisert forløp med moderate symptomer under én uke anbefales ikke antibiotika.','Ved moderate symptomer utover én uke kan vent-og-se-resept vurderes. Ved uttalte symptomer med purulent nesesekresjon i mer enn én uke kan antibiotika være aktuelt.'],
 'ibd-crohn':['Spesialist velger behandling for å dempe aktiv betennelse ut fra lokalisasjon og alvorlighetsgrad. Forsnevringer og fistler kan kreve tidlig kirurgisk vurdering.','Etter respons, avklar vedlikeholdsbehandling og kontroll med spesialist. Immunmodulerende eller biologiske legemidler kan være aktuelle.'],
 'epilepsy-general':['Avklar anfallstype og syndrom med nevrolog. Ved rene absenser er etosuksimid et aktuelt førstevalg. Det dekker ikke andre generaliserte anfallstyper.','Ved svikt eller flere anfallstyper vurderer nevrolog et syndromtilpasset alternativ. Enkelte midler kan forverre andre anfallstyper.'],
 'gout-flare':['Ved bekreftet anfall, velg mellom kolkisin, NSAID eller en kort oral glukokortikoidkur etter nyrefunksjon, tilleggssykdom og interaksjoner. Utelukk leddinfeksjon.','Hvis både NSAID og kolkisin er uegnet eller uten effekt, kan lege vurdere glukokortikoidinjeksjon. Ved svikt eller kontraindikasjoner for alle tre gruppene, drøft med revmatolog.'],
 'gastroenteritis-loss':FLUID_LOSS_STEPS,'nausea-loss':FLUID_LOSS_STEPS,
 'diarrhea-functional':['Etter utredning, avtal kosttiltak. Ved bekreftet funksjonell diaré kan loperamid vurderes som symptomlindring hvis egnet.','Ved vedvarende plager, revurder årsak og om gallesyrediaré er avklart. Ved påvist gallesyrediaré kan gallesyrebindende behandling være aktuelt. Nye alarmsymptomer krever ny vurdering.'],
 'syncope-recovered':['Avklar faresignaler, hendelsesforløp, utløsere, puls, EKG og legemidler.','Ved avklart reflekssynkope, gi råd om å sette eller legge seg ned ved forvarsel. Vurder styrketrening for bena. Nye eller endrede anfall krever ny vurdering.'],
 'frailty-regular':['Avklar behandlingsmål og samstem legemiddellisten. Vurder nytte, ulemper og funksjon sammen med pasienten.','Når et legemiddel ikke lenger er egnet, avklar behov for gradvis nedtrapping med forskriver. Avtal oppfølging av symptomer og mulige seponeringsreaksjoner.'],
 'stroke-other':["Etter diagnostisk avklaring vurderer slagteamet blødningsrisiko og indikasjon for platehemming. Ved atrieflimmer eller behov for antikoagulasjon gjelder eget spor.","I tidlig fase ved lite infarkt (NIHSS 0–3) eller høyrisiko-TIA (ABCD² 4–7) vurderer slagteamet ASA og klopidogrel sammen i 21 dager med oppstart innen 24 timer. Etter trombolyse eller trombektomi gjelder egne vilkår og tidspunkt.","Kontroller sluttdato for eventuell dobbeltbehandling og plan for videre forebygging, for eksempel klopidogrel alene."],
 'type1-pens':["Avklar basal- og måltidsinsulin, teknikk, korreksjon og håndtering av hypoglykemi.","Ved svekket følingsevne, gjennomgå opplæring i fleksibel insulinbehandling og forebygging av hypoglykemi. Vurder insulinregime og glukosesensor med diabetesteamet.","Ved fortsatt svekket følingsevne og gjentatte alvorlige hypoglykemier tross tiltak, vurder henvisning til spesialisert senter."],
 'ulcer-uncomplicated':["Vurder PPI og avklar H. pylori ved påvist ulcus.","Ved aktiv H. pylori-infeksjon og ulcus, avklar eradikasjonskur etter antibiotikaveilederen.","Bekreft eradikasjon med kontrollprøve tidligst fire uker etter fullført kur. Ved vedvarende infeksjon avklares videre behandling med spesialist."],
 'ulcer-drug':["Ved påvist sår vurderer forskriver om NSAID kan seponeres. Avklar syrehemmende behandling og H. pylori.","Ved fortsatt behov etter tilheling, revurder risiko, alternativer og behov for beskyttelse med PPI."],
 'cirrhosis-fluid':["Avklar årsak og utelukk infeksjon. Ved første episode med moderat ascites kan leverteamet vurdere spironolakton alene.","Ved tilbakevendende alvorlig ascites med behov for raskere diurese kan kombinasjon med furosemid være aktuelt. Følg nyrefunksjon og elektrolytter. Spent ascites krever særskilt vurdering av tapping."],
 'oncology-support':["Ved kvalme i palliativ kreftbehandling, avklar reversible årsaker som obstipasjon og elektrolyttforstyrrelser. Kvalmeprofylakse ved kur følger kurplanen.","Ved behov for lindring, velg kvalmestillende etter sannsynlig årsak. Avklar administrasjonsvei ved oppkast eller mulig tarmhinder.","Ved dårlig effekt, revurder årsak og legemiddelvalg. Unngå kombinasjon av to midler fra samme gruppe."],
 'neutropenia-care':["Ved febril nøytropeni i sykehus, kontroller rask oppstart av empirisk antibiotika etter veilederen. Avklar risiko og nyrefunksjon.","Ved klinisk forverring må sykehusteamet straks revurdere infeksjonsfokus og behov for bredere dekning. Lavgradig feber alene hos en upåvirket pasient krever vanligvis ikke bytte."],
 'arteritis-follow':["Ved bekreftet kjempecellearteritt følges revmatologens plan for glukokortikoid og gradvis nedtrapping. Nye synssymptomer krever øyeblikkelig vurdering.","Ved større tilbakefall eller behandlingssvikt, avklar straks videre behandling med spesialist. Norske anbefalinger angir metotreksat som første steroidbesparende tillegg ved behov. Videre valg krever individuell vurdering."],
 'adrenalCare-ill':["Følg avtalt sykdomsdosering ved feber. Avklar om tabletter beholdes og kan tas opp.","Ved vedvarende oppkast eller sviktende opptak, følg nødplan for hydrokortisoninjeksjon og søk akutt hjelp straks. Ikke vent ved mistanke om krise."],
 'menopause-systemic':["Ved plagsomme hetetokter, vurder nytte og risiko ved systemisk hormonbehandling. Ved bevart livmor krever systemisk østrogen også gestagen eller progesteron for å beskytte livmorslimhinnen.","Etter omtrent tre måneder vurderes effekt, bivirkninger og blødningsmønster. Drøft dosejustering eller preparatbytte ved behov.","Vurder fortsatt nytte og risiko ved videre kontroller, vanligvis hvert eller annethvert år."],
 'palliation-last':["Ved dyspné i avklart livets sluttfase, vurder lindrende tiltak og individuelt tilpasset opioid som første legemiddelvalg. Vurder smerter separat.","Kun ved samtidig angst eller uro vurderer lege eventuelt tillegg av benzodiazepin. Vær oppmerksom på økt risiko for respirasjonshemming."],
 'dizziness-other':["Kartlegg utløsere, anfallsvarighet, hørsel og balanse. Ved mistanke om krystallsyke, avklar diagnose og hvilken buegang som er rammet før behandling.","Ved bekreftet krystallsyke brukes en tilpasset hodemanøver. Ved vanskelig gjennomføring eller uvanlig variant kan vurdering i rotasjonsstol være aktuelt."],
 'orthostatic-symptoms':["Vurder liggende og stående trykk, fallfare, væsketap og mulige legemiddelbidrag. Korriger reversible årsaker med behandler.","Bare ved alvorlig ortostatisk hypotensjon grunnet autonom dysfunksjon hos voksne, når korrigerbare faktorer er utelukket og andre tiltak er uegnet, kan midodrin vurderes. Kontroller kontraindikasjoner og følg trykket liggende og stående."],
 'falls-repeated':["Hos hjemmeboende eldre med høy fallrisiko, kartlegg hendelsene, gange, balanse, legemidler og omgivelser.","Avtal tilpassede tiltak ut fra funnene, for eksempel styrke- og balansetrening, legemiddelgjennomgang og sikring av hjemmet. Følg opp effekt og nye fall."],
 'weightLoss-unplanned':NUTRITION_STEPS,'appetite-persistent':NUTRITION_STEPS,
 'glaucoma-open':['Avklar risiko for synstap og plan hos øyelege. Trykksenkende dråper, laser eller kirurgi kan være aktuelt.','Ved utilstrekkelig trykksenkning med dråper, kontroller faktisk bruk og dryppeteknikk.','Ved fortsatt progresjonsrisiko vurderer øyelege annen legemiddelgruppe, laser eller kirurgi.'],
 'pad-walk':['Ved stabil claudicatio vurderes veiledet gangtrening, røykeslutt, statin og indikasjon for platehemming.','Ved vedvarende begrensende plager etter risikoreduserende tiltak og veiledet trening, vurder karkirurgisk utredning. Inngrep krever egnet karanatomi.'],
 'af-rate':['Velg frekvensbehandling etter symptomer, puls og EF. Vurder betablokker eller digoksin. Verapamil eller diltiazem er bare aktuelt ved EF over 40 %.','Kombinasjon vurderes bare ved behov for å nå pulsmålet. Følg med på bradykardi. Betablokker med verapamil eller diltiazem krever spesialistoppfølging og rytmeovervåking.'],
 'cad-relief':['Ved stabil angina brukes hurtigvirkende nitroglyserin mot anfall. Vurder betablokker eller kalsiumantagonist for å forebygge anfall.','Ved fortsatt angina på ett middel kan betablokker og en dihydropyridin-kalsiumantagonist vurderes sammen hvis egnet. Avklar puls, blodtrykk, EF og årsak til angina.'],
 'ck-raas':['Avklar indikasjon for ACE-hemmer eller ARB, særlig ved albuminuri. Ikke kombiner disse.','Titrer etter toleranse innen godkjent dosering. Kontroller eGFR og kalium 1–2 uker etter oppstart og doseøkning.'],
 'uti-lower':['Bekreft nedre urinveissymptomer uten feber eller systemiske tegn. Hos ellers friske, ikke-gravide kvinner med milde til moderate plager kan vent-og-se-resept vurderes.','Ved behov for antibiotika i denne gruppen er pivmecillinam ett alternativ i primærhelsetjenesten. Kontroller allergi, nyrefunksjon og tidligere dyrkning.','Ved forverring eller uteblitt bedring etter to døgn med behandling, kontakt lege på nytt. Vurder dyrkning og om et annet førstevalg er aktuelt.'],
 'pneumonia-cap':['Avklar alvorlighet, oksygenbehov og behandlingssted. Ved alvorlig sykdom vurderes innleggelse straks.','Ved vanlig samfunnservervet pneumoni uten holdepunkter for virus i primærhelsetjenesten er fenoksymetylpenicillin standard for voksne. Ved KOLS angir veilederen amoksicillin. Sjekk allergi og særskilte forhold.','Ved forverring vurderes alvorlighet og innleggelsesbehov på nytt. Sykehusbehandling følger egen veileder.'],
 'hypothyroid-primary':['Levotyroksin er vanlig substitusjon.','Avklar regelmessig inntak og opptak før justering. Avtal ny kontrollprøve etter doseendring.'],
 'hypothyroid-sub':['Kontroller TSH og fritt T4 på nytt.','Ved vedvarende avvik vurderes symptomer, alder, anti-TPO og grad av avvik før eventuell behandling.'],
 'hyperthyroid-graves':['Vurder tyreostatika og avtal kontroll.','Avklar øyeaffeksjon og om radiojod eller kirurgi er aktuelt med spesialist.'],
 'vitaminDef-fol':['Avklar samtidig B12-mangel.','Vurder folsyre ved dokumentert mangel. Ved kombinert mangel må også B12 behandles.'],
 'dependence-alcohol':['Vurder krampe- og deliriumrisiko, behov for overvåket avrusning og tiamin.','Planlegg oppfølging av avhengigheten etter avrusning.'],
 'liverCare-metabolic':['Vurder tilpassede levevaner og metabolsk risikobehandling.','Avklar trinnvis fibrosevurdering og videre oppfølging.'],
 'dysphagia-meal':['Avklar mulig feilsvelging og behov for svelgevurdering raskt.','Tilpass konsistens og tilførsel etter vurderingen.'],
 'cough-persistent':['Avklar legemiddelbruk og luftveissykdom.','Vurder behov for spirometri eller annen utredning.'],
 'airInfection-throat':['Vurder kliniske Centor-kriterier og behov for streptokokktest.','Vurder alvorlighet før eventuell antibiotikabehandling.'],
 'pain-diabetes':NEUROPATHY_STEPS,'neuralgia-diabetic':NEUROPATHY_STEPS,
 'anx-general':['Informasjon og oppfølging.','Ved vedvarende plager vurderes veiledet selvhjelp.','Ved utilstrekkelig effekt eller betydelig funksjonstap vurderes kognitiv terapi eller legemiddel, vanligvis SSRI.'],
 'anx-panic':['Vurder kognitiv terapi.','Ved langvarige plager der psykologisk behandling ikke hjelper eller ikke ønskes, vurder et godkjent SSRI.'],
 'epilepsy-focal':['Nevrolog vurderer lamotrigin eller levetiracetam som monoterapi.','Hvis førstevalget ikke fungerer, vurder det andre som monoterapi.','Ved videre anfall vurderer nevrolog annen monoterapi eller tilleggsbehandling.'],
 'hives-chronic':['Kartlegg utløsere og vurder fast annengenerasjons H1-antihistamin.','Ved utilstrekkelig kontroll vurderes henvisning. Ved kronisk spontan urtikaria kan spesialist vurdere tillegg av omalizumab etter utilstrekkelig respons på H1-antihistamin.'],
 'rhinitis-season':['Vurder lokalt eller peroralt antihistamin.','Ved mer uttalte neseplager vurderes kortikosteroid i nesen.'],
 'rhinitis-long':['Kartlegg utløsere og vurder regelmessig lokalbehandling.','Ved manglende effekt revurderes diagnose og behov for allergiutredning.'],
 'bladder-urge':['Blæretrening først.','Ved legemiddelbehov vurderes retensjonsrisiko, kognisjon og blodtrykk før valg.'],
 'ironDef-iron':['Vurder peroralt jern. Avtal responskontroll.','Ved intoleranse eller redusert opptak vurderes annen administrasjon etter årsaksutredning.'],
 'skinInfection-impetigo':['Lokale tiltak ved begrenset, ikke-bulløs form. Vurder smittevern.','Ved svikt av lokale tiltak, bulløs form eller utbredelse i flere områder avklares behov for systemisk antibiotika.'],
 'arthritis-axial':['Tilpass trening og fysioterapi. Vurder NSAID hvis egnet.','Ved vedvarende aktivitet vurderes spesialistbehandling.'],
 'gout-maintenance':['Avklar indikasjon for uratsenkende middel, for eksempel allopurinol. Vurder anfallsprofylakse.','Følg urat og toleranse under opptrapping mot avtalt mål.'],
 'ibd-uc':['Vurder mesalazin lokalt eller peroralt etter utbredelse.','Ved respons avklares vedlikehold. Alvorlig oppbluss krever rask egen vurdering.'],
 'vte-provoked':['Ved antikoagulasjon kontrolleres innledende regime og overgang til vedlikehold.','Revurder etter tre måneder hvis årsaken er borte og forløpet ukomplisert.'],
 'insomnia-persistent':['Kognitiv atferdsterapi for insomni (CBT-I) er førstevalg.','Tilpass tiltakene etter respons og funksjon på dagtid.'],
 'chronicAnemia-kidney':['Avklar jernstatus og andre årsaker.','Nyrelege vurderer jern eller erytropoesestimulerende behandling etter indikasjon.']
};
const GENERAL_PATHS={
 af:[['Vurder slagrisiko uavhengig av symptomstrategi','af-stroke'],['Vurder frekvens og rytme','af-rate af-rhythm']],
 coronary:[['To behandlingsmål','cad-relief cad-secondary'],['Egen plan etter hendelse eller inngrep','cad-pci']],
 ckd:[['Kartlegg risiko','ck-monitor'],['Vurder etter indikasjon','ck-raas ck-sglt']],
};
function generalStages(o){
 if(o.id==='hypertension')return [
  ['Vanlige førstevalg','ht-ras ht-ccb ht-diuretic','Velg etter tilleggssykdom og toleranse. ACE-hemmer og ARB skal ikke kombineres.'],
  ['Kombinasjon ved behov','','Ofte trengs to grupper. ESC anbefaler vanligvis to i lav dose fra start ved hypertensjon. Et eksempel er ACE-hemmer eller ARB sammen med en dihydropyridin-kalsiumblokker eller et tiazid.'],
  ['Fortsatt over individuelt mål','','Kontroller målinger, faktisk bruk og toleranse. Vurder tre grupper sammen, vanligvis ACE-hemmer eller ARB + dihydropyridin-kalsiumblokker + tiazid eller tiazidlignende diuretikum.'],
  ['Mulig resistent hypertensjon','','Ved vedvarende høyt trykk tross bekreftet bruk av maksimalt tolerert trippelbehandling, vurder henvisning for utredning før videre valg.'],
  ['Egen indikasjon · vurder fra start','ht-beta','',true]
 ];
 if(GENERAL_ESCALATION[o.id])return GENERAL_ESCALATION[o.id];
 if(GENERAL_PATHS[o.id])return GENERAL_PATHS[o.id];
 const urgent=REVIEW_GROUPS.find(g=>g.id===o.id)?.urgent;
 const isUrgent=r=>!!urgent?.[r.id.slice(o.id.length+1)];
 const ids=rows=>rows.map(r=>r.id).join(' ');
 const common=o.rows.filter(r=>!isUrgent(r));
 const result=[];
 if(urgent&&o.rows.some(isUrgent))result.push(['Ved akutte tegn',ids(o.rows.filter(isUrgent)),'',true,'urgent']);
 // Acute reviews describe distinct phases. Never treat a past event as ongoing.
 if(common.some(r=>r.id===o.id+'-past')&&o.rows.some(r=>r.id===o.id+'-now')){
  result.push(['Under behandling',ids(common.filter(r=>r.id!==o.id+'-past'))],['Etter hendelsen',o.id+'-past']);
  return result;
 }
 if(common.length)result.push(['Velg etter situasjon',ids(common)]);
 return result;
}
function generalTreatmentPath(o){
 const airways=o.id==='copd'||o.id==='asthma';
 const stages=generalStages(o);
 const stepped=o.id==='hypertension'||!!GENERAL_ESCALATION[o.id];
 const number=index=>stages.slice(0,index+1).filter(s=>!s[3]).length;
 const flow=airways?(o.id==='copd'?copdLadder(0,'',true):asthmaLadder(true)):
  `<section class="general-path"><h3>${stepped?'Behandlingstrapp':o.rows.some(r=>BRANCH_STEPS[r.id])?'Behandlingstrinn etter situasjon':'Behandlingsvalg etter situasjon'}</h3>
   <p class="smalltext">${stepped?'Vurder neste trinn bare når vilkårene er oppfylt.':o.rows.some(r=>BRANCH_STEPS[r.id])?'Nummererte trinn gjelder bare innenfor det enkelte sporet.':'Velg riktig situasjon. Det er ingen fast opptrappingsrekkefølge mellom sporene.'}</p>
   ${stepped?'<nav aria-label="Gå til behandlingssteg">'+stages.map(([title,,,separate],i)=>separate?'':'<button type="button" data-path-jump="'+i+'">'+number(i)+' · '+esc(title)+'</button>').join('')+'</nav>':''}
   <ol>${stages.map(([title,ids,note,separate,kind],index)=>{
    const rows=ids?ids.split(' ').map(id=>o.rows.find(r=>r.id===id)):[];
    return `<li data-path-step="${index}" class="${kind==='urgent'?'urgent-path':stepped&&!separate?'next-path':'side-path'}">
     <h4 tabindex="-1">${stepped&&!separate?'<span>'+number(index)+'</span>':icon('arrow')}${esc(title)}</h4>
     ${note?'<p>'+esc(note)+'</p>':''}
     ${note&&!rows.length?'<details class="smalltext"><summary>Fagkilder for trinnet</summary>'+treatmentOverviewSourceLinks(o.sources)+'</details>':''}
     ${rows.length?`<div class="path-options">${rows.map(r=>`<div data-path-row="${esc(r.id)}"><button class="path-link" type="button" data-path-target="${esc(r.id)}" aria-label="${esc(r.group)} – vis forklaring og fagkilder">${esc(r.group)} ${icon("down")}</button>${BRANCH_STEPS[r.id]?'<ol class="branch-steps">'+BRANCH_STEPS[r.id].map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>':'<p>'+esc(r.examples)+'</p>'}${!BRANCH_STEPS[r.id]&&!o.area&&o.id!=='hypertension'&&o.id!=='heart-failure'?'<p class="smalltext">'+esc(r.purpose)+'</p>':''}</div>`).join('')}</div>`:''}
    </li>`;
   }).join('')}</ol></section>`;
 return flow+`<details class="path-notes"><summary>Forklaringer og fagkilder ${icon('chevronDown')}</summary>
 <div class="care-branches">${o.rows.map(r=>`<section data-path-note="${esc(r.id)}"><h4 tabindex="-1">${esc(r.group)}</h4>
 ${airways||BRANCH_STEPS[r.id]?'<p>'+esc(r.examples)+'</p>':''}
 ${!o.area?`<p>${esc(r.purpose)}</p><p>${esc(r.question)}</p>`:''}
 <p class="smalltext">${treatmentOverviewSourceLinks(r.sources)}${PATH_REFERENCES[r.id]?' · '+external(...PATH_REFERENCES[r.id]):''}</p>${airways?"":'<button type="button" class="small" data-path-back="'+esc(r.id)+'">Tilbake til oversikten</button>'}</section>`).join('')}</div></details>`;
}
function treatmentOverviewHtml(id){
 const o=treatmentOverview(id);if(!o)return '';
 const combined=o.combined||TREATMENT_SHARED_HF_DIABETES,sourceIds=treatmentSourceIds([...o.sources,...o.rows.flatMap(r=>r.sources),...combined.sources]);
 return `<div class="modalbody treatment-overview" data-overview-id="${esc(o.id)}"><p class="hint">Generelt oppslag · ingen automatisk pasientvurdering</p><div class="treatment-scope flow-scope general-scope"><p><strong>${esc(o.scope)}</strong> ${esc(o.boundary)}</p><p>${esc(o.introduction)}</p></div>${generalTreatmentPath(o)}<section class="treatment-comorbidity"><h3>${esc(combined.title)}</h3>${combined.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}<p class="smalltext">${treatmentOverviewSourceLinks(combined.sources)}</p><div class="actions sectiongap">${[o.related].flat().map(id=>treatmentOverviewButton(id,'Åpne '+treatmentOverview(id).title)).join('')}</div></section>${o.combined?'':'<div class="sectiongap">'+treatmentOverviewButton('hypertension','Ved samtidig hypertensjon')+'</div>'}<section class="sectiongap"><h3>Andre hensyn</h3><ul class="bulletlist">${o.considerations.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><p class="smalltext">${treatmentOverviewSourceLinks(o.sources)}</p></section><details class="treatment-source-details sectiongap"><summary>Kilder, versjon og avgrensning</summary><p>Oversiktsversjon ${esc(o.version)}. Kildeinnhold kontrollert ${esc(o.checkedAt)}. Dette er ikke en uavhengig klinisk validering eller en fullstendig behandlingsveileder. Datoen nedenfor er oppslagsdato, ikke kildens faglige revisjonsdato.</p>${sourceIds.map(id=>{const s=TREATMENT_OVERVIEW_SOURCES[id];return `<p>${external(s.url,s.title)}<br><span class="smalltext muted">${esc(s.version)} · Oppslått ${esc(s.checkedAt)}</span></p>`;}).join('')}<p>Bruk kildene for fullstendige vilkår, dosering, oppfølging og nyere anbefalinger. Oversikten fastsetter ikke individuelle mål og oppretter ikke kontrollpunkter eller LRP.</p></details></div>`;
}
// Retain position and disclosure state, never a second copy of patient data.
let overviewTrail=[];
const overviewActions='[data-action="treatment-overview"],[data-action="case-control"]';
function overviewReturn(){
 const last=overviewTrail.pop();
 if(!last){$('#modal').close();return;}
 const d=$('#modal');
 if(last.caseId)showTreatmentCase(last.caseId);
 else showTreatmentOverview(last.id);
 const body=d.querySelector('.treatment-overview');
 body.querySelectorAll('details').forEach((el,i)=>el.open=last.open[i]);
 const target=body.parentNode.querySelectorAll(overviewActions)[last.index];
 requestAnimationFrame(()=>{
  if(!body.isConnected)return;
  (target||d.querySelector('button')).focus({preventScroll:true});
  d.scrollTop=last.top;
 });
}
function showTreatmentOverview(id){
 const o=treatmentOverview(id);if(!o)return;
 modal('Behandlingsoversikt: '+o.title,treatmentOverviewHtml(id),'<div class="modalfoot"><button type="button" data-action="close-modal">Lukk</button></div>');
 overviewBackButton();
}
function overviewBackButton(){
 const head=$('#modal .modalhead');
 if(!head)return;
 head.insertAdjacentHTML('afterbegin','<button type="button" class="small overview-return" data-action="overview-return">'+icon('back')+'Tilbake</button>');
 head.firstElementChild.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-action="overview-return"]')){overviewReturn();return;}
 const jumpStep=e.target.closest('[data-path-jump]');
 if(jumpStep){
  const target=jumpStep.closest('.general-path').querySelector('[data-path-step="'+CSS.escape(jumpStep.dataset.pathJump)+'"] h4');
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'center'});
  return;
 }
 const link=e.target.closest('[data-path-target],[data-path-back]');
 if(link){
  const body=link.closest('.treatment-overview'),id=link.dataset.pathTarget||link.dataset.pathBack;
  const target=link.dataset.pathTarget?body.querySelector('[data-path-note="'+CSS.escape(id)+'"] h4'):body.querySelector('[data-path-target="'+CSS.escape(id)+'"]');
  if(!target)return;
  if(link.dataset.pathTarget)body.querySelector('.path-notes').open=true;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'center'});
  return;
 }
 const jump=e.target.closest('[data-action="case-jump"]');
 if(jump){
  const d=$('#modal'),section=d.querySelector('.'+jump.dataset.section);
  if(!section)return;
  const target=section.querySelector('h3')||section;
  target.tabIndex=-1;
  target.focus({preventScroll:true});
  d.scrollTop+=target.getBoundingClientRect().top-d.querySelector('.modalhead').getBoundingClientRect().bottom-12;
  return;
 }
 const b=e.target.closest(overviewActions);

 if(!b)return;
 const d=b.closest('#modal'),body=d?.querySelector('.treatment-overview');
 if(!body||b.dataset.caseOverview)overviewTrail=[];
 else overviewTrail.push({caseId:body.dataset.caseId,id:body.dataset.overviewId,top:d.scrollTop,
  open:[...body.querySelectorAll('details')].map(el=>el.open),
  index:[...d.querySelectorAll(overviewActions)].indexOf(b)});
 if(b.dataset.action==='case-control'){
  controlDialog(b.dataset.key);
  const note=$('#control-note'),decision=$('#control-decision');
  if(!note||!decision){overviewTrail.pop();return;}
  const initialNote=note.value,initialDecision=decision.value;
  overviewBackButton();
  $('#modal .overview-return').addEventListener('click',ev=>{
   if((note.value!==initialNote||decision.value!==initialDecision)&&!confirm('Gå tilbake uten å lagre vurderingen?'))ev.stopPropagation();
  });
  return;
 }
 if(b.dataset.caseOverview)showTreatmentCase(b.dataset.overview);
 else showTreatmentOverview(b.dataset.overview);
});
