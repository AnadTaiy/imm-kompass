{
// Only a registered code opens these reviews. Symptoms alone do not establish a cause.
function weightContext(c,add){
 add('Vektutvikling og BMI',weightChangeText(),['nutritionGuide','nutritionRisk']);
 if(['edema','hf','acuteHeart','fluidExcess','dehydration','cirrhosis','ckd','aki'].some(id=>c.active.has(id)))
  add('Væskestatus','Sammenlign vekter ved mest mulig lik væskestatus. Ødem og ascites kan skjule vekttap. Vurder også væsketap og endret diuretikabruk.',['nutritionGuide','overload','fluidLoss']);
}
registerReviewSources([
 ["sickKidney","Legemidler ved interkurrent sykdom og kronisk nyresykdom","https://www.nephro.no/veileder/CKD_veileder_fastleger_minirevisjon_april_2026.pdf#page=3","Minirevisjon april 2026 · side 3"],
 ["diarrheaNo","Akutt diaré","https://www.helsenorge.no/sykdom/mage-og-tarm/akutt-diare/","Oppdatert 25.11.2026"],
 ["sickUK","Diaré og oppkast","https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/","Gjennomgått 21.12.2023"],
 ["edemaUK","Hevelse i bein, ankler og føtter","https://www.nhs.uk/conditions/oedema/","Gjennomgått 26.02.2026"],
 ["dizzinessNo","Svimmelhet","https://www.helsenorge.no/sykdom/svimmelhet-og-balanseforstyrrelser/svimmelhet/","Oppdatert 07.03.2024"],
 ["coughNo","Hoste","https://www.helsenorge.no/sykdom/lunger-og-luftveier/hoste/","Oppdatert 13.10.2026"],
 ["orthoNo","Synkope og ortostatisk hypotensjon","https://www.legemiddelhandboka.no/hjerte-og-karsykdommer/synkope-og-ortostatisk-hypotensjon","Revidert 05.07.2023"],
 ["posturalBP","Blodtrykk ved stillingsendring","https://www.nice.org.uk/guidance/ng136/chapter/recommendations#measuring-blood-pressure","NG136 punkt 1.1.5–1.1.7 · oppdatert 26.02.2026"],
 ["posturalFall","Fallrisiko hos hjemmeboende eldre · ortostatisk hypotensjon","https://www.helsedirektoratet.no/faglige-rad/fallforebygging-hos-eldre/multifaktoriell-kartlegging-hjemmeboende-eldre/multifaktoriell-kartlegging-av-risikofaktorer-for-fall-tabell","Faglig endring 16.01.2024"]
]);
const SYMPTOM_AREA='Symptomer og kliniske funn';
const LOSS_LINKS=[FLUID_RISK,AB_DIABETES,reviewLink(['dehydration','aki','ckd'],'Avklar legemiddelbruk, væskestatus og nyrefunksjon. Dokumenter hvem som følger opp eventuell pause og gjenoppstart.','sickKidney','akiGuide')];
const GI_LOSS=reviewBranch('loss','Betydelig pågående væsketap eller sviktende inntak','Vurder raskt sirkulasjon, diurese, evne til å beholde drikke og behov for medisinsk hjelp. Avklar væskeerstatning og legemidler med lege.');
const GI_FOLLOW='Følg inntak, væsketap og urinmengde. Vurder elektrolytter og nyrefunksjon ved betydelig tap eller økt risiko.';
const VOMITING=reviewNumber('vomitDaily','Oppkast per døgn');
const GI_FIELDS=[VOMITING,'temp','glucose',DIURESIS,...FLUID_FIELDS.slice(3)];
const SYMPTOM_HELP='Ring 113 ved alvorlig påvirkning.';
const GASTRO_ALARM='Blodig diaré, sterke magesmerter eller manglende evne til å beholde væske krever rask medisinsk vurdering. '+SYMPTOM_HELP;
registerReview({area:SYMPTOM_AREA,id:'gastroenteritis',title:'Gastroenteritt og mulig væsketap',icd:['A09'],icpc:['D70','D73'],
 terms:{D70:/^gastroenteritt infeksiøs$/i,D73:/^gastroenteritt antatt infeksiøs$/i},
 fields:[STOOL_FIELDS[0],...GI_FIELDS],shared:FLUID_SHARED,pulse:true,refs:['giNo','diarrheaNo','fluidLoss'],
 boundary:'Avklar varighet, feber, blod, reise, antibiotikabruk og evne til å drikke. A09 kan også omfatte kolitt av uspesifisert årsak.',
 branches:[reviewBranch('drink','Ukomplisert akutt diaré · kan drikke','Vurder oral væske- og salterstatning. Ved vanlig akutt gastroenteritt i primærhelsetjenesten er antibiotika som regel unødvendig. Avklar særskilte forhold i veilederen.'),
  GI_LOSS,reviewBranch('danger','Alarmsymptomer',GASTRO_ALARM)],
 urgent:{danger:GASTRO_ALARM},goal:GI_FOLLOW,links:LOSS_LINKS});
const VOMIT_ALARM='Ved blodig eller kaffegrutlignende oppkast eller plutselig sterke magesmerter trengs øyeblikkelig hjelp. '+SYMPTOM_HELP;
registerReview({area:SYMPTOM_AREA,id:'nausea',title:'Kvalme og oppkast',icd:['R11'],icpc:['D09','D10'],
 terms:{D09:/^kvalme$/i,D10:/^(oppkast\/brekninger|brekninger( IKA)?|oppkast IKA)$/i},
 fields:GI_FIELDS,shared:FLUID_SHARED,pulse:true,refs:['fluidLoss','sickUK'],
 boundary:'Avklar debut, ledsagende smerter, mulig legemiddelårsak og evne til å beholde væske. Kvalme alene viser ikke dehydrering.',
 branches:[reviewBranch('drink','Kvalme eller oppkast · kan drikke','Vurder små, hyppige slurker ved trygg svelging. Avklar årsak og tidsforløp før valg av kvalmestillende.'),
  GI_LOSS,reviewBranch('danger','Alarmsymptomer',VOMIT_ALARM)],
 urgent:{danger:VOMIT_ALARM},goal:GI_FOLLOW,links:LOSS_LINKS});
const EDEMA_ALARM='Ny tungpust eller brystsmerter sammen med hevelse kan være alvorlig. Ring 113 ved mistanke om lungeemboli eller alvorlig pustebesvær.';
registerReview({area:SYMPTOM_AREA,id:'edema',title:'Ødem',icd:['R60'],icpc:['K07'],terms:{K07:/^ødem (deklivt|generalisert|INA|lokalisert)$/i},
 fields:['resp','sat','albumin',DIURESIS],shared:FLUID_SHARED,pulse:true,refs:['vte','edemaUK','overload'],
 boundary:'Avklar lokalisasjon, symmetri, tidsforløp, smerter, tungpust og legemiddelendringer. Ødem alene bekrefter verken hjertesvikt eller væskeoverskudd.',
 branches:[reviewBranch('one','Nytt uforklart ensidig beinødem','Avklar raskt mulig dyp venetrombose, særlig ved smerte, varme eller rødhet.'),
  reviewBranch('both','Begge bein eller generalisert ødem','Vurder venøse årsaker, legemidler og hjerte-, nyre- eller leversykdom. Avklar årsak og væskestatus før eventuell diuretikabehandling.'),
  reviewBranch('danger','Hevelse med ny tungpust eller brystsmerter',EDEMA_ALARM)],
 urgent:{danger:EDEMA_ALARM},goal:'Følg utbredelse, vektutvikling og pust. Vurder diurese, nyrefunksjon og elektrolytter ved mistanke om væskeforstyrrelse.',
 links:[FLUID_RISK,reviewLink(['hf','acuteHeart'],'Avklar ny vektøkning, funksjonsfall og tungpust med tanke på forverring.','hfEmergency')]});
const DIZZY_ALARM='Plutselig uvanlig kraftig eller vedvarende svimmelhet krever rask medisinsk vurdering. Ved mistanke om hjerneslag, ring 113.';
const POSTURE_LINK=reviewLink(['hypertension','hf','ckd','dehydration'],'Avklar væskestatus, tidspunkt for legemidler og symptomer ved oppreisning. Vurder blodtrykksmål og toleranse med lege.','orthoNo','posturalBP','fluidLoss');
registerReview({area:SYMPTOM_AREA,id:'dizziness',title:'Svimmelhet',icd:['R42'],icpc:['N17'],terms:{N17:/^svimmelhet (IKA|ustøhet|ørhet)$/i},
 fields:['glucose','hb'],shared:REVIEW_BP,pulse:true,refs:['dizzinessNo','orthoNo'],
 boundary:'Avklar debut, varighet, utløsere, fall, bevissthetstap og nevrologiske symptomer. Svimmelhet har mange årsaker.',
 branches:[reviewBranch('stand','Ved oppreisning','Sammenlign liggende og stående blodtrykk under trygge forhold. Avklar legemiddelbruk, væsketap og fallrisiko.'),
  reviewBranch('other','Tilbakevendende eller bevegelsesutløst','Kartlegg utløsende hodebevegelser, anfallsvarighet, hørsel og balanse. Avklar årsak før spesifikk behandling.'),
  reviewBranch('danger','Akutt kraftig svimmelhet eller nevrologiske tegn',DIZZY_ALARM)],
 urgent:{danger:DIZZY_ALARM},goal:'Følg funksjon, fall og episoder. Vurder puls og blodtrykk ved mulig sirkulatorisk årsak.',links:[POSTURE_LINK,AB_DIABETES]});
const POSTURE_FIELDS=[['lying','liggende'],['stand1','stående etter 1 min'],['stand3','stående etter 3 min']].flatMap(([key,label])=>[
 reviewNumber(key+'Sys','Systolisk BT '+label+' (mmHg)'),reviewNumber(key+'Dia','Diastolisk BT '+label+' (mmHg)')]);
registerReview({area:SYMPTOM_AREA,id:'orthostatic',title:'Ortostatisk hypotensjon',icd:['I95.1'],
 fields:POSTURE_FIELDS,shared:SALTS,pulse:true,refs:['posturalFall','orthoNo','posturalBP'],
 boundary:'Bekreft symptomer, måleforhold og om pasienten trygt kan reise seg. Nyoppståtte plager kan skyldes akutt sykdom.',
 branches:[reviewBranch('symptoms','Symptomer ved oppreisning','Vurder fallrisiko, væsketap og mulige legemiddelbidrag. Avklar tiltak og oppfølging ut fra årsak og stående trykk.'),
  reviewBranch('repeat','Uavklart måleserie eller varierende plager','Gjenta ved fortsatt mistanke. Registrer symptomer og tidspunkt i forhold til aktivitet og legemidler.')],
 goal:'Sammenlign liggende og stående verdier. Hos hjemmeboende eldre anbefales minst fem minutters hvile liggende før måling og kontroll stående etter ett og tre minutter. Måleserien endrer ikke ordinært blodtrykksmål.',
 links:[POSTURE_LINK]});
const COUGH_ALARM='Ved pustevansker eller sterke brystsmerter trengs umiddelbar medisinsk vurdering. '+SYMPTOM_HELP;
registerReview({area:SYMPTOM_AREA,id:'cough',title:'Hoste',icd:['R05'],icpc:['R05'],terms:{R05:/^hoste( med ekspektorasjon| uten ekspektorasjon| røyking| \(tørr eller fuktig\))?$/i},
 fields:[reviewNumber('coughWeeks','Hoste · varighet (uker)'),...VITALS,'smoke'],refs:['coughNo'],
 boundary:'Avklar varighet, slim, blod, tungpust, ny medisin og røyking. Blodig oppspytt krever legevurdering.',
 branches:[reviewBranch('recent','Nyoppstått uten alarmsymptomer','Vurder infeksjon og allmenntilstand. Hoste ved luftveisinfeksjon går ofte over av seg selv.'),
  reviewBranch('persistent','Vedvarende eller tilbakevendende','Avklar legemiddelbruk og luftveissykdom. Vurder behov for spirometri eller annen utredning hos lege.'),
  reviewBranch('danger','Pustevansker eller sterke brystsmerter',COUGH_ALARM)],
 urgent:{danger:COUGH_ALARM},goal:'Følg varighet, pust og funksjon. Avklar ny vurdering ved forverring eller vedvarende plager.',
 links:[reviewLink(['asthma','copd'],'Avklar endring fra vanlig symptombilde og mulig forverring av kjent luftveissykdom.','copdNo','asthmaNo'),
 reviewLink(['hf'],'Avklar samtidig tungpust, vektøkning og hevelser.','hfEmergency')]});

registerReviewSources([
 ["nutritionGuide","Individuell ernæringskartlegging","https://www.helsedirektoratet.no/retningslinjer/forebygging-og-behandling-av-underernaering/individuell-kartlegging","Oppdatert 09.10.2024"],
 ["nutritionMST","Vurdering av risiko for underernæring","https://www.helsedirektoratet.no/retningslinjer/forebygging-og-behandling-av-underernaering/vurdering-av-risiko-for-underernaering","Oppdatert 09.10.2024"],
 ["nutritionRisk","Om underernæring","https://www.helsedirektoratet.no/forebygging-diagnose-og-behandling/diagnose-og-behandling/underernaering/om-underernaering","Oppdatert 14.03.2022"],
 ["serious","Uspesifikke symptomer ved mistanke om alvorlig sykdom","https://www.helsedirektoratet.no/nasjonale-forlop/diagnostisk-pakkeforlop-for-pasienter-med-uspesifikke-symptomer-pa-alvorlig-sykdom-som-kan-vaere-kreft/inngang-til-pakkeforlop-for-pasienter-med-uspesifikke-symptomer","Oppdatert 03.07.2026"],
 ["fallExercise","Fallforebyggende tiltak for hjemmeboende eldre","https://www.helsedirektoratet.no/faglige-rad/fallforebygging-hos-eldre/fallforebyggende-tiltak--hjemmeboende-eldre"],
 ["fallGuide","Fallforebygging hos eldre","https://www.helsedirektoratet.no/faglige-rad/fallforebygging-hos-eldre","Oppdatert 16.05.2024"],
 ["syncopeNo","Besvimelse (synkope)","https://www.helsenorge.no/sykdom/skader-og-sykdommer-i-hjernen/besvimelse-synkope/","Oppdatert 26.10.2023"],
 ["syncopeUK","Forbigående bevissthetstap · CG109","https://www.nice.org.uk/guidance/cg109/chapter/Recommendations","Oppdatert 21.11.2023"],
 ["fatigueUK","Tretthet og utmattelse","https://www.nhs.uk/symptoms/tiredness-and-fatigue/","Gjennomgått 02.06.2023"],
 ["breathUK","Tungpust","https://www.nhs.uk/symptoms/shortness-of-breath/","Gjennomgått 30.01.2024"]
]);
const WEIGHT_FIELDS=[reviewNumber('priorWeight','Tidligere vekt (kg)',null,'Bruk en kjent vekt før endringen. Prosenten beregnes fra denne vekten.'),
 reviewSelect('weightPeriod','Tid mellom veiingene',...weightPeriods()),
 reviewSelect('foodIntake','Matinntak sammenlignet med vanlig',['same','Uendret'],['less','Redusert'],['minimal','Lite eller ingenting'],['more','Økt'])];
const NUTRITION_REFS=['nutritionGuide','nutritionMST','nutritionRisk'];
const FOOD_DIABETES=reviewLink(['diabetes','type1'],'Avklar glukoseforløp, risiko for føling og avtalt legemiddelplan ved redusert matinntak.','lowGlucose','steroidDm');
const NUTRITION_GOAL='Følg vekt, faktisk inntak og funksjon. Avtal mål og tidspunkt for ny vurdering. Underernæring kan også forekomme ved normal eller høy BMI.';
registerReview({area:SYMPTOM_AREA,id:'weightLoss',title:'Vekttap',icd:['R63.4'],icpc:['T08'],terms:{T08:/^vekttap( unormalt INA)?$/i},
 fields:[...WEIGHT_FIELDS,'hb','crp','tsh','glucose','ca','alat'],shared:['weight',...REVIEW_RENAL],refs:[...NUTRITION_REFS,'serious'],check:weightContext,
 boundary:'Avklar om endringen var ønsket. Kontroller måletidspunkter, matinntak, legemidler og væskestatus. Vektendringen alene avgjør ikke ernæringsstatus.',
 branches:[reviewBranch('unplanned','Ufrivillig vekttap','Vurder ernæringsrisiko, mulige årsaker og behov for ernæringsplan. Ved større uforklart vekttap eller andre sykdomstegn trengs medisinsk utredning. Velg prøver etter klinisk mistanke.'),
  reviewBranch('planned','Planlagt vektreduksjon','Bekreft at forløpet samsvarer med planen og registrert kode. Vurder funksjon, ernæring, toleranse og om vekttapet har blitt større enn avtalt.'),
  reviewBranch('fluid','Vekten kan være påvirket av væske','Avklar endringer i ødem, hydrering og behandling. Kontroller vekten på nytt under sammenlignbare forhold.')],
 goal:NUTRITION_GOAL,links:[FOOD_DIABETES,reviewLink(['appetite','nausea','diarrhea'],'Kartlegg hvor lenge inntak eller opptak av næring kan ha vært redusert.','nutritionGuide')]});
registerReview({area:SYMPTOM_AREA,id:'appetite',title:'Nedsatt matlyst',icd:['R63.0'],icpc:['T03'],terms:{T03:/^appetittløshet$/i},
 fields:WEIGHT_FIELDS,shared:['weight'],refs:NUTRITION_REFS,check:weightContext,
 boundary:'Skill mellom manglende matlyst, vansker med å spise og faktisk redusert inntak. Symptomkoden fastslår ingen spiseforstyrrelse.',
 branches:[reviewBranch('brief','Kortvarig endring','Avklar matinntak, kvalme, smerte, munnhelse og tidsforløp i forhold til legemiddelendringer.'),
  reviewBranch('persistent','Vedvarende redusert inntak','Avklar sykdom, måltidssituasjon, behov for bistand og vurdering av ernæringsrisiko. Avtal oppfølging av inntak og vekt.'),
  reviewBranch('swallow','Tygge- eller svelgevansker','Avklar trygg svelging, behov for faglig vurdering og egnet administrasjonsform for legemidler.')],
 goal:NUTRITION_GOAL,links:[FOOD_DIABETES]});

const BREATH_ALARM='Ved alvorlige pustevansker, brystsmerter eller redusert bevissthet, ring 113. Ikke vent på målinger.';
registerReview({area:SYMPTOM_AREA,id:'dyspnea',title:'Tungpust (dyspné)',icd:['R06.0'],icpc:['R02'],terms:{R02:/^(kortpustethet\/dyspné|dyspné|tungpustet)$/i},
 fields:[...VITALS,reviewNumber('breathScore','Tungpust nå (0–10)',10),'hb',['ntProBnp','NT-proBNP (ng/L)','decimal']],pulse:true,ecg:true,shared:['bpSystolic','weight'],
 refs:['skade','breathUK','hfEmergency','iron'],boundary:'Avklar debut, utvikling, tungpust i hvile og ledsagende symptomer. '+BREATH_ALARM,
 branches:[reviewBranch('danger','Akutt eller rask forverring','Ny eller raskt økende tungpust krever rask medisinsk vurdering. '+BREATH_ALARM),
  reviewBranch('activity','Ved aktivitet · stabilt forløp','Kartlegg endret gangdistanse og funksjon. Vurder hjerte, lunger og anemi. Velg undersøkelser etter mistanke.'),
  reviewBranch('rest','Ved hvile eller i liggende stilling','Avklar raskt om tilstanden er ny eller forverret. Undersøk ledsagende hevelse, vektøkning og hjerte- eller lungesykdom.')],
 urgent:{danger:'Avklar behov for akutt hjelp straks. '+BREATH_ALARM},
 goal:'Følg pust, oksygenmetning og funksjon. Vurder EKG og NT-proBNP ved mistanke om hjertesvikt. En enkelt skår fastslår ikke årsak eller hastegrad.',
 links:[reviewLink(['hf','acuteHeart','edema'],'Avklar tegn på stuvning og rask endring i vekt eller evne til å ligge flatt.','hfEmergency','hf'),
 reviewLink(['asthma','copd'],'Sammenlign med vanlig funksjon og avklar forverring, inhalasjonsbehandling og teknikk.','asthmaNo','copdAcute')]});
const FAINT_ALARM='Ved manglende oppvåkning, nedsatt bevissthet eller pustevansker, ring 113.';
const FALL_LINK=reviewLink(['orthostatic','dizziness','hypertension'],'Vurder symptomer ved oppreisning og sammenlign liggende og stående blodtrykk når det er trygt.','posturalBP','orthoNo');
const FALL_GLUCOSE=reviewLink(['type1','diabetes'],'Avklar glukose på hendelsestidspunktet og mulig føling. En senere måling fastslår ikke årsaken.','lowGlucose','syncopeUK');
registerReview({area:SYMPTOM_AREA,id:'falls',title:'Falltendens og fall',icd:['R29.6'],icpc:['N29'],terms:{N29:/^falltendens ikke klassifisert annet sted$/i},
 fields:[reviewNumber('fallCount','Antall fall siste 12 måneder'),...POSTURE_FIELDS,'glucose'],shared:REVIEW_BP,pulse:true,
 refs:['fallGuide','fallExercise','posturalFall','syncopeUK','skade'],boundary:'Avklar fallmekanisme, skade, bevissthetstap og om pasienten kom seg opp. Falltendens alene bekrefter ikke høy fallrisiko.',
 branches:[reviewBranch('risk','Ustøhet eller falltendens','Vurder gange, balanse, syn, omgivelser og legemidler. Kartlegg behov for tilpasset trening og hjelpemidler hos eldre.'),
  reviewBranch('repeated','Tidligere eller gjentatte fall','Gjennomgå hendelsene og legemiddelbruk. Hos eldre med høy fallrisiko kan «Høy fallrisiko» markeres under målgruppen for eldrekriterier etter vurdering.'),
  reviewBranch('danger','Mulig alvorlig skade eller bevissthetstap','Avklar skade og behov for akutt hjelp straks. '+FAINT_ALARM)],
 urgent:{danger:'Avklar skade og behov for akutt hjelp straks. '+FAINT_ALARM},
 goal:'Følg nye fall, funksjon og trygg mobilitet. Fallrådene for eldre må tilpasses alder og situasjon.',links:[FALL_LINK,FALL_GLUCOSE]});
registerReview({area:SYMPTOM_AREA,id:'syncope',title:'Besvimelse og kollaps',icd:['R55'],icpc:['A06'],terms:{A06:/^(besvimelse(\/synkope| INA| vasovagal)|synkope)$/i},
 fields:[...POSTURE_FIELDS,'glucose','hb'],shared:REVIEW_BP,ecg:true,pulse:true,refs:['syncopeNo','syncopeUK','orthoNo','skade'],
 boundary:'Avklar hendelsesforløp med pasient og vitner, skade, varighet, oppvåkning og mulig hjertesykdom. '+FAINT_ALARM,
 branches:[reviewBranch('danger','Pågående påvirkning eller faresignaler','Avklar straks. '+FAINT_ALARM),
  reviewBranch('exertion','Under anstrengelse · våken igjen','Besvimelse under fysisk anstrengelse krever rask kardiovaskulær vurdering. Avklar EKG og kjent hjertesykdom.'),
  reviewBranch('recovered','Våken igjen etter annen hendelse','Kartlegg forvarsler, stilling, utløsere, puls, EKG og legemidler. Avklar faresignaler før mulig refleksbesvimelse vurderes.')],
 urgent:{danger:'Avklar behov for øyeblikkelig hjelp straks. '+FAINT_ALARM},
 goal:'Avklar årsak, risiko for ny hendelse og videre oppfølging. Velg glukose og Hb ved mistanke om føling eller anemi.',
 links:[FALL_LINK,FALL_GLUCOSE,reviewLink(['hf','af','coronary'],'Kjent hjertesykdom krever særlig oppmerksomhet. Ved hjertesvikt eller tegn til rytmeforstyrrelse må behov for rask hjertevurdering avklares.','syncopeUK','syncopeNo')]});
registerReview({area:SYMPTOM_AREA,id:'fatigue',title:'Tretthet og utmattelse',icd:['R53'],icpc:['A04'],terms:{A04:/^(slapphet\/tretthet|slapphet|tretthet|utmattelse)$/i},
 fields:[reviewNumber('fatigueWeeks','Varighet av tretthet (uker)'),SLEEP_HOURS,'hb','ferr','tsh','ft4','glucose','crp'],shared:['weight',...REVIEW_RENAL],refs:['fatigueUK','ironGuide','hypo','serious'],
 boundary:'Avklar varighet, søvn, funksjonsendring, andre symptomer og legemidler. R53 er en bred symptomkode.',
 branches:[reviewBranch('recent','Nylig oppstått','Vurder endret søvn, infeksjon, psykisk belastning og endringer i legemiddelbruk. Avklar rask funksjonssvikt særskilt.'),
  reviewBranch('persistent','Vedvarende eller funksjonsbegrensende','Vurder medisinsk utredning. Velg prøver ut fra blant annet mistanke om anemi, stoffskifteforstyrrelse eller diabetes.'),
  reviewBranch('systemic','Samtidig uforklart vekttap eller andre sykdomstegn','Avklar behov for snarlig utredning av alvorlig sykdom. Symptomene alene avgjør ikke videre henvisning.')],
 goal:'Følg søvn, funksjon og varighet. Prøvene er mulige undersøkelser ut fra klinisk mistanke.',
 links:[reviewLink(['weightLoss','appetite'],'Avklar om matinntak og vekt har endret seg samtidig med trettheten.','nutritionGuide','serious'),
 reviewLink(['ironDef','chronicAnemia','ckd'],'Kontroller Hb og vurder jernstatus og nyrefunksjon i sammenheng.','ironGuide','anemiaCkd'),
 reviewLink(['insomnia','depression'],'Kartlegg søvn, psykisk helse og funksjon.','fatigueUK','sleep')]});
registerReviewSources([
 ['swallowNo','Svelgetest ved akutt hjerneslag','https://www.helsedirektoratet.no/retningslinjer/hjerneslag/akuttfasen-undersokelse-og-behandling-ved-hjerneslag/overvaking-og-kontroll-ved-akutt-hjerneinfarkt'],
 ['swallowUK','Svelgevansker og tegn til feilsvelging','https://www.nhs.uk/symptoms/swallowing-problems-dysphagia/'],
 ['crushNo','Kan du dele eller knuse tabletter?','https://www.helsenorge.no/medisiner/kan-du-dele-eller-knuse-tablettar/']]);
const SWALLOW_NOW='Ved alvorlig pustebesvær eller mistanke om akutt hjerneslag, ring 113. Ved utrygg svelging må mat, drikke og legemidler gjennom munnen avvente akutt vurdering. Avklar annen tilførsel straks.';
registerReview({area:SYMPTOM_AREA,id:'dysphagia',title:'Svelgevansker (dysfagi)',icd:['R13'],icpc:['D21'],terms:{D21:/^(svelgebesvær|dysfagi)$/i},
 fields:[reviewSelect('swallowFood','Hva er vanskelig å svelge?',['solids','Fast føde'],['liquids','Væske'],['both','Både fast føde og væske'],['meds','Bare legemidler']),WEIGHT_FIELDS[2]],shared:['weight'],
 refs:['swallowNo','crushNo','swallowUK'],
 boundary:'Avklar debut, hoste ved måltider og om pasienten kan svelge trygt. Nye eller økende plager, mat som setter seg fast eller vekttap krever rask legevurdering.',
 branches:[reviewBranch('unsafe','Utrygg svelging eller akutte symptomer',SWALLOW_NOW),
  reviewBranch('meal','Hoste eller våt stemme ved måltid','Avklar raskt mulig feilsvelging og behov for svelgevurdering. Tilpass konsistens og tilførsel etter vurderingen.'),
  reviewBranch('stuck','Mat setter seg fast eller plagene øker','Be om rask legevurdering av årsak. Ved akutt blokkering trengs øyeblikkelig hjelp.'),
  reviewBranch('tablet','Vansker bare med tabletter eller kapsler','Sjekk det konkrete preparatet med apotek eller i preparatomtalen før deling, åpning eller knusing. Vurder alternativ legemiddelform og om den kan svelges trygt.')],
 urgent:{unsafe:SWALLOW_NOW},goal:'Følg matinntak, væske, vekt og om avtalte doser faktisk kan tas.',
 links:[reviewLink(['stroke'],'Ved akutt hjerneslag må svelgefunksjonen vurderes før noe gis gjennom munnen. Avklar om den registrerte hendelsen er gammel.','swallowNo'),
 reviewLink(['weightLoss','appetite','dehydration'],'Kartlegg ernæringsrisiko, væskeinntak og behov for hjelp til måltider.','nutritionGuide','swallowUK'),
 reviewLink(['reflux','dyspepsia'],'Svelgevansker krever rask vurdering selv ved kjent refluks.','swallowUK')]});

const GAIN_NOW='Ved rask vektøkning og ny tungpust trengs rask vurdering. Ring 113 ved alvorlig pustebesvær eller brystsmerter.';
registerReview({area:SYMPTOM_AREA,id:'weightGain',title:'Uforklarlig vektøkning',icd:['R63.5'],icpc:['T07'],terms:{T07:/^vektøkning( unormal)?$/i},
 fields:[...WEIGHT_FIELDS,'tsh'],shared:['weight'],refs:['hfEmergency','thyLow','nutritionGuide'],check:weightContext,
 boundary:'Bekreft vektendringen og tidsforløpet. Skill væskeansamling fra gradvis vektendring. Vektøkning alene påviser ikke fedme eller hjertesvikt.',
 branches:[reviewBranch('danger','Rask økning med ny tungpust',GAIN_NOW),
 reviewBranch('fluid','Rask endring eller hevelse','Avklar raskt pust, ødem, urinmengde og endret legemiddelbruk. Vurder behov for kontroll av elektrolytter og nyrefunksjon.'),
 reviewBranch('slow','Gradvis endring','Vurder matinntak, aktivitet og tidsforløp ved endret legemiddelbruk. TSH kan være relevant ved mistanke om hypotyreose.')],
 urgent:{danger:GAIN_NOW},goal:'Sammenlign vekt under like forhold. Følg symptomer og avklar individuelt mål før tiltak.',
 links:[reviewLink(['hf','edema','fluidExcess','ckd'],'Avklar forverring, væskebalanse og avtalt oppfølging. Unngå å tolke økt BMI alene som økning i fettmasse.','hfEmergency','overload'),
 reviewLink(['hypothyroid'],'Vurder TSH og fritt T4 sammen med symptomer og faktisk bruk av tyroksin.','thyLow')]});

}
