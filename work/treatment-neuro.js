registerReviewSources([
 ["cogBlood","Basal demensutredning","https://www.aldringoghelse.no/demens/utredning-av-demens/basal-demensutredning/","Aldring og helse · sidemetadata endret 06.05.2025"],
 ["prolLab","Prolaktin","https://ab.metodebok.no/index.php?action=topic&item=8dc3209ad2b1e085d9ab"],
 ["cbt","SOVno · nasjonal anbefaling ved insomni 2025","https://www.helse-bergen.no/495906/contentassets/674a1099e333472393226a8da81daeb4/sovn-1-2025_nasjonal-anbefaling-for-utredning-og-behandling-av-insomni-hos-voksne.pdf"],
 ["sleep","Søvndagbok","https://www.helse-bergen.no/nasjonal-kompetansetjeneste-for-sovnsykdommer-sovno/sovn-og-sovnsykdommer/sovndagbok-sovno/"],
 ["sleepAp","Søvnapné","https://www.helsenorge.no/sykdom/sovnsykdommer/sovnapne/"],
 ["nt","CG185 · bipolar lidelse","https://www.nice.org.uk/guidance/cg185/chapter/Recommendations"],
 ["lit","Litium · kontroll og interaksjoner","https://www.felleskatalogen.no/ir/medisin/lithionit-karo-pharma-561032"],
 ["psych","Psykoselidelser · legemidler","https://www.helsedirektoratet.no/retningslinjer/psykoselidelser-behandling/behandling-med-legemidler"],
 ["psychLab","CG178 punkt 1.3.6 · somatisk kontroll","https://www.nice.org.uk/Guidance/CG178/chapter/recommendations"],
 ["adhd","ADHD og legemidler","https://www.helsedirektoratet.no/retningslinjer/adhd/behandling-og-oppfolging-av-adhd-hyperkinetisk-forstyrrelse/legemiddelbehandling-av-adhd-hyperkinetisk-forstyrrelse"],
 ["adhdRisk","NG87 · behandlingssikkerhet","https://www.nice.org.uk/guidance/ng87/chapter/Recommendations"],
 ["sud","Alkoholavrusning","https://www.helsedirektoratet.no/retningslinjer/avrusning-fra-rusmidler-og-vanedannende-legemidler/avrusning-fra-alkohol"],
 ["lar","LAR ved opioidavhengighet","https://www.helsedirektoratet.no/retningslinjer/behandling-ved-opioidavhengighet/behandling-ved-opioidavhengighet"],
 ["overdose","Opioidoverdose og nalokson","https://www.helsenorge.no/rus-og-avhengighet/forebygging-av-overdose/","Oppdatert 05.07.2024"],
 ["sedatives","Benzodiazepinavhengighet","https://www.helsedirektoratet.no/retningslinjer/avrusning-fra-rusmidler-og-vanedannende-legemidler/avrusning-fra-benzodiazepiner/poliklinisk-behandling-av-benzodiazepinavhengige-pasienter"],
 ["smoke","Røykeslutt","https://www.helsedirektoratet.no/retningslinjer/roykeavvenning/bruk-av-legemidler-til-roykeslutt"],
 ["mig","Migrene","https://www.helsenorge.no/sykdom/skader-og-sykdommer-i-hjernen/migrene"],
 ["overuse","Hodepine ved legemiddeloverforbruk","https://www.helsenorge.no/medisiner/hodepine-ved-overforbruk-av-medisiner/"],
 ["triptan","Sumatriptan · kontraindikasjoner","https://www.felleskatalogen.no/medisin/sumatriptan-advanz-pharma-advanz-pharma-758204"],
 ["ep","Epilepsi og anfall","https://www.helsenorge.no/sykdom/epilepsi/epilepsi-diagnose-og-behandling/"],
 ["epTx","NG217 · anfallstyper","https://www.nice.org.uk/guidance/ng217/chapter/treating-epileptic-seizures-in-children-young-people-and-adults"],
 ["park","Parkinsons sykdom","https://www.helsenorge.no/sykdom/skader-og-sykdommer-i-hjernen/parkinsonssykdom/"],
 ["pdTx","NG71 · Parkinsons sykdom","https://www.nice.org.uk/guidance/ng71/chapter/Recommendations","NG71, kapittel 1.3 og 1.5 · publisert 19.07.2017"],
 ["pdTime","Medisinsk behandling ved Parkinsons sykdom","https://parkinson.no/leve-med-parkinson/behandling-og-rehabilitering/helse-og-rehabilitering/medisinsk-behandling/","Norges Parkinsonforbund · sidemetadata 06.10.2025"],
 ["dem","Legemidler ved demens","https://www.helsedirektoratet.no/retningslinjer/demens/legemidler-mot-symptomer-ved-demens"],
 ["demTest","Demensutredning","https://www.helsedirektoratet.no/retningslinjer/demens/utredning-ved-mistanke-om-demens-og-leges-oppfolging-etter-diagnose"],
 ["tn","CG173 · trigeminusnevralgi","https://www.nice.org.uk/guidance/cg173/chapter/recommendations"],
 ['facePain','Trigeminusnevralgi','https://www.helsenorge.no/nn/sykdom/skader-og-sykdommer-i-hjernen/trigeminusnevralgi/'],
 ['carbaNo','Karbamazepin','https://www.legemiddelhandboka.no/extended/virkestoff/karbamazepin']
]);

const MIND_AREA='Psykisk helse og søvn',NEURO_AREA='Nevrologi';
const SLEEP_HOURS=reviewNumber('sleepHours','Søvn per natt (timer)');
const MIND_LINK=reviewLink(['depression','anxiety','bipolar','psychosis'],'Vurder stemningsleie, psykosesymptomer, sikkerhet og funksjon samlet. Avklar tidligere mani før valg av antidepressivum.','ngDep','nt');
const METAB_LINK=reviewLink(['diabetes','lipids','obesity','hypertension'],'Samordne vekt, glukose, lipider og blodtrykk med eksisterende mål ved antipsykotisk behandling.','psych','psychLab');
registerReview({area:MIND_AREA,id:'insomnia',title:'Insomni',icd:['F51.0','G47.0'],icpc:['P06'],terms:{P06:/insomni|søvnløs/i},
 fields:[SLEEP_HOURS,reviewNumber('sleepLatency','Innsovningstid (min)'),reviewNumber('awakeNight','Våken etter innsovning (min)'),reviewNumber('badNights','Netter med søvnvansker siste uke',7)],
 refs:['cbt','sleep','sleepAp'],goal:'Bruk søvndagbok og følg dagfunksjon. Avklar søvnmulighet, smerter, rusmidler og legemidler.',
 boundary:'Utred pustestopp, døgnrytme og redusert søvnbehov ved mulig mani før ordinær insomnibehandling.',
 branches:[reviewBranch('brief','Kortvarige søvnvansker','Avklar utløsende belastning, søvnvaner og varighet. Ved eventuell sovemedisin, avtal kortvarig bruk og revurdering.'),
 reviewBranch('persistent','Kronisk insomni','Kognitiv atferdsterapi for insomni (CBT-I) er førstevalg. Tilpass tiltak og følg funksjon på dagtid.'),
 reviewBranch('apnea','Mistanke om søvnapné','Avklar snorking, observerte pustestopp og uttalt søvnighet med lege.')],
 links:[MIND_LINK,reviewLink(['copd','dependence','dementia'],'Avklar risiko ved dempende midler, nattlige pustevansker, fall og avhengighet.','cbt','sedatives')],related:['anxiety','depression']});
registerReview({area:MIND_AREA,id:'bipolar',title:'Bipolar lidelse',icd:['F31'],icpc:['P73'],terms:{P73:/bipolar/i},
 fields:[SLEEP_HOURS,'tsh','ca',reviewNumber('lithiumLevel','S-litium (mmol/L)',null,'Bare ved litiumbruk. Bekreft tid fra siste dose og avtalt mål.')],
 shared:[...REVIEW_METABOLIC,...REVIEW_RENAL,'sodium','potassium'],refs:['nt','lit','su'],
 goal:'Avklar type I eller II, aktuell fase, funksjon, søvnmønster og tilbakefallsplan. Ved litium følg konsentrasjon, nyre, TSH og kalsium.',
 boundary:'Ny mani, psykose eller fare for selvskade krever rask hjelp. Unipolar depresjonsbehandling kan ikke overføres direkte.',
 branches:[reviewBranch('mania','Mani eller hypomani','Avklar raskt sikkerhet, rusmidler og spesialistbehandling. Antipsykotikum kan være aktuelt.',['F31.0','F31.1','F31.2']),
 reviewBranch('low','Bipolar depresjon','Avklar stemningsstabiliserende behandling og tidligere respons med spesialist. Unngå å bruke et ordinært SSRI-oppslag alene.',['F31.3','F31.4','F31.5']),
 reviewBranch('stable','Vedlikehold eller remisjon','Vurder tilbakefallsforebygging, eksempelvis litium ved egnethet, og avtal oppfølging av tidlige tegn.'),
 reviewBranch('danger','Akutt fare','Kontakt akutt hjelp. Ved fare for liv ring 113.')],urgent:{danger:'Ved fare for liv ring 113. Sikre rask psykisk helsehjelp.'},
 links:[METAB_LINK,reviewLink(['hf','ckd','hypertension','arthrosis','pain','diarrhea'],'Ved litiumbruk må væsketap, NSAID, ACE-hemmer og diuretika avklares på grunn av risiko for økt konsentrasjon.','lit')],related:['psychosis','insomnia']});
registerReview({area:MIND_AREA,id:'psychosis',title:'Psykoselidelser',icd:['F20','F22','F23','F25','F29'],icpc:['P72','P98'],terms:{P72:/^schizofreni|^paranoid psykose/i,P98:/^(?!.*(barsel|fødsels|puerperal)).*psykose/i},
 fields:['glucose',reviewNumber('waistCm','Livvidde (cm)'),'smoke',reviewNumber('prolactin','Prolaktin (mIE/L)',null,'Ved aktuell indikasjon eller legemiddeloppfølging.'),reviewNumber('triglycerides','Triglyserider (mmol/L)'),reviewNumber('hdl','HDL (mmol/L)')],shared:REVIEW_METABOLIC,ecg:true,pulse:true,
 refs:['psych','psychLab','su','prolLab'],goal:'Følg målplager, funksjon, motoriske bivirkninger, vekt, lipider og glukose. Vurder EKG ved risiko.',
 boundary:'Avklar delirium, rus, mani og somatisk årsak. Ny psykose krever rask vurdering.',
 branches:[reviewBranch('first','Første episode eller tilbakefall','Avklar sikkerhet og rask spesialistvurdering. Drøft antipsykotisk behandling sammen med psykososiale tiltak etter diagnostisk avklaring.'),
 reviewBranch('stable','Vedlikehold ved schizofreni','Ved dokumentert nytte vurder videre behandling og tilbakefallsforebygging sammen med pasienten. Avtal kontroll av bivirkninger.',['F20']),
 reviewBranch('danger','Umiddelbar fare','Ring 113 ved akutt fare for liv.')],urgent:{danger:'Ring 113 ved akutt fare for liv.'},
 links:[METAB_LINK,reviewLink(['parkinson','dementia'],'Synshallusinasjoner og kognitiv svikt krever egen vurdering. Avklar parkinsonisme og mulig Lewy-legeme-sykdom før antipsykotika.','pdTx','dem')],related:['bipolar']});
registerReview({area:MIND_AREA,id:'adhd',title:'ADHD',icd:['F90'],icpc:['P81'],terms:{P81:/ADHD|hyperkinetisk|ADD\+/i},
 fields:[SLEEP_HOURS,reviewSelect('adhdEffect','Effekt på avtalt funksjonsmål',['better','Bedre'],['same','Uendret'],['worse','Verre'])],pulse:true,shared:['weight','bpSystolic'],refs:['adhd','adhdRisk'],
 goal:'Følg funksjon i hverdagen, søvn, appetitt, vekt, puls og blodtrykk før og under behandling.',
 boundary:'Bekreft diagnose og funksjonstap. Avklar hjertesykdom, rus og risiko for feilbruk før legemiddelvalg.',
 branches:[reviewBranch('start','Utredet, vurderer oppstart','Vurder tilrettelegging og veiledning. Spesialist vurderer sentralstimulerende behandling, eksempelvis metylfenidat, eller annet alternativ.'),
 reviewBranch('follow','Pågående behandling','Vurder faktisk effekt gjennom dagen, toleranse og bruksmønster før justering. Avklar hvem som følger opp.')],
 check(c,add){if(c.p.bipolarSituation==='mania'&&c.active.has('bipolar')||c.active.has('psychosis')&&c.p.psychosisSituation!=='stable'){add('Avklar mani eller psykose','Avklar aktuell episode med spesialist før ordinær ADHD-behandling.',['adhdRisk']);return true;}},
 links:[reviewLink(['af','hf','coronary','hypertension'],'Avklar kardiovaskulær risiko og behov for spesialistvurdering før oppstart.','adhd','adhdRisk')],related:['insomnia']});
registerReview({area:MIND_AREA,id:'dependence',title:'Rus og avhengighet',icd:['F10.2','F10.3','F10.4','F11.2','F13.2','F17.2','F19.2'],icpc:['P15','P17','P18','P19'],terms:{P15:/alkohol.*(avhengig|abstinens)/i,P17:/tobakk.*avhengig/i,P18:/vanedannende avhengighet/i,P19:/avhengig|misbruk opiater/i},
 fields:['resp','sat','glucose','alat','smoke'],pulse:true,shared:['bpSystolic','sodium','potassium'],refs:['sud','lar','sedatives','smoke','overdose'],
 goal:'Avtal mål for skadereduksjon, mestring og videre oppfølging. Kartlegg siste inntak, toleranse, blandingsbruk og abstinenshistorikk.',
 boundary:'Skill avrusning fra langtidsbehandling. Overdose, kramper og delirium krever akutt hjelp.',
 branches:[reviewBranch('alcohol','Alkoholavhengighet eller abstinens','Avklar risiko for kramper og delirium, behov for overvåket avrusning, tiamin og videre behandling.',['F10','P15']),
 reviewBranch('opioid','Opioidavhengighet','Vurder LAR, eksempelvis buprenorfin eller metadon, og overdoseforebygging med nalokson og opplæring.',['F11']),
 reviewBranch('sedative','Benzodiazepinavhengighet','Avtal gradvis, individuelt tilpasset nedtrapping med forskriver. Unngå brå seponering.',['F13']),
 reviewBranch('tobacco','Tobakksavhengighet','Avtal røykeslutt og veiledning. Vurder nikotinlegemidler etter ønsker og egnethet.',['F17','P17']),
 reviewBranch('mixed','Flere stoffer eller uavklart','Avklar stoffene hver for seg. Planlegg trygg oppfølging med rusmedisinsk tjeneste.'),
 reviewBranch('acute','Mulig overdose eller alvorlig abstinens','Ring 113. Ved mistenkt opioidoverdose bruk tilgjengelig nalokson etter opplæring.')],
 urgent:{acute:'Ring 113 ved overdose, kramper eller delirium. Følg veiledning fra 113. Ved opioidoverdose gi tilgjengelig nalokson etter opplæring.'},
 links:[reviewLink(['copd','pain','insomnia'],'Vurder respirasjonsfare ved kombinasjoner av opioider, alkohol og dempende midler.','overdose','painNo')],related:['insomnia']});
const HEAD_DAYS=[reviewNumber('headDays','Hodepinedager siste 30 dager',30),reviewNumber('rescueDays','Dager med anfallsmedisin siste 30 dager',30)];
registerReview({area:NEURO_AREA,id:'migraine',title:'Migrene',icd:['G43'],icpc:['N89'],terms:{N89:/migrene/i},fields:HEAD_DAYS,shared:REVIEW_BP,refs:['mig','overuse','triptan','strokeA'],
 goal:'Følg hodepinedager, funksjon og bruk av anfallsmedisin. Avtal når forebyggende behandling skal vurderes.',
 boundary:'Nye fokale utfall må avklares som mulig slag. Hodepinedager alene klassifiserer ikke kronisk migrene.',
 branches:[reviewBranch('without','Anfall uten aura','Avklar tidlig symptomlindring med for eksempel paracetamol og eventuelt egnet migrenespesifikk behandling.',['G43.0']),
 reviewBranch('aura','Kjent migrene med aura','Skille typisk aura fra nye utfall. Vurder egnet anfallsbehandling i hodepinefasen.',['G43.1']),
 reviewBranch('frequent','Hyppige eller funksjonshemmende anfall','Gjennomgå overforbruk og vurder forebyggende behandling, eksempelvis betablokker ved egnethet.'),
 reviewBranch('new','Nye nevrologiske utfall','Ved ny slagmistanke ring 113.')],urgent:{new:'Ved nye slagtegn ring 113 straks.'},
 links:[reviewLink(['coronary','stroke','pad','hypertension'],'Sumatriptan er kontraindisert blant annet ved iskemisk hjertesykdom og tidligere TIA eller slag. Kontroller også perifer karsykdom og blodtrykk mot preparatomtalen.','triptan'),reviewLink(['asthma'],'Ved eventuell betablokker avklar bronkospasmerisiko.','ginaRisk')],related:['stroke']});
registerReview({area:NEURO_AREA,id:'epilepsy',title:'Epilepsi',icd:['G40'],icpc:['N88'],terms:{N88:/^(?!.*status).*epilepsi/i},fields:[reviewNumber('seizures30','Anfall siste 30 dager'),reviewNumber('seizureMinutes','Siste anfall (minutter)'),'alat'],shared:['sodium','potassium',...REVIEW_RENAL],
 refs:['ep','epTx'],goal:'Sikt mot anfallsfrihet med akseptable bivirkninger. Følg anfallsdagbok, legemiddelinntak og individuelt behov for prøver.',
 boundary:'Avklar anfallstype med nevrolog. Vurder graviditetspotensial og interaksjoner. Følg individuell akuttplan.',
 branches:[reviewBranch('focal','Bekreftede fokale anfall','Nevrolog vurderer egnet monoterapi, eksempelvis lamotrigin eller levetiracetam.',['G40.0','G40.1','G40.2']),
 reviewBranch('general','Generaliserte anfall','Avklar absens, myoklonier og tonisk-kloniske anfall. Velg middel ut fra syndrom, da enkelte midler kan forverre andre anfallstyper.',['G40.3','G40.4']),
 reviewBranch('long','Pågående langvarig krampeanfall','Ring 113 og følg akuttplanen.')],urgent:{long:'Ring 113 ved pågående langvarige kramper eller gjentatte anfall uten oppvåkning. Følg akuttplanen.'},
 links:[reviewLink(['ckd','af','vte'],'Avklar nyredosering og interaksjoner med eventuell antikoagulasjon.','epTx','afEsc')],related:['ckd']});
const COG_LAB=['tsh','b12','hb','glucose','fol','ft4','ca','crp','ferr','albumin','alat','vitD','wbc','plt',reviewNumber('esr','SR (mm/time)'),reviewNumber('asat','ASAT (U/L)'),reviewNumber('alp','ALP (U/L)')];
registerReview({area:NEURO_AREA,id:'parkinson',title:'Parkinsons sykdom',icd:['G20'],icpc:['N87'],terms:{N87:/^parkinsons sykdom|paralysis agitans/i},
 fields:[reviewNumber('offHours','Timer med redusert effekt per døgn'),reviewSelect('dyskinesia','Overbevegelser',['yes','Ja'],['no','Nei'])],shared:['weight','bpSystolic'],refs:['park','pdTime','pdTx'],
 goal:'Følg bevegelse, fall, svelging, blodtrykk ved oppreisning og effekt gjennom døgnet. Kontroller faktiske klokkeslett.',
 boundary:'Avklar årsak til parkinsonisme. Brå avbrudd i dopaminerg behandling kan være alvorlig.',
 branches:[reviewBranch('early','Motoriske plager som påvirker hverdagen','Vurder levodopa med spesialist. Avtal konkrete mål for gangfunksjon og egenomsorg.'),
 reviewBranch('off','Svingende effekt eller overbevegelser','Sammenhold symptomdagbok med dosetider, måltider og faktisk bruk. Drøft justering med nevrolog.'),
 reviewBranch('mental','Hallusinasjoner eller kognitiv endring','Avklar utløsende somatisk sykdom og legemidler. Velg eventuell behandling med spesialist.')],
 links:[reviewLink(['psychosis','dementia'],'Flere antipsykotika kan forverre motorikken. Avklar valg med spesialist.','pdTx','dem')],related:['dementia','constipation']});
registerReview({area:NEURO_AREA,id:'dementia',title:'Demens',icd:['F00','F01','F02','F03','G30'],icpc:['P70'],fields:[...COG_LAB,reviewSelect('dailyFunction','Daglig funksjon',['stable','Stabil'],['loss','Gradvis funksjonstap'],['acute','Rask endring'])],shared:['weight','bpSystolic',...REVIEW_RENAL,'sodium','potassium','hba1c'],pulse:true,
 refs:['dem','demTest','cogBlood'],goal:'Vurder funksjon, kognisjon, puls, vekt, toleranse og pårørendes observasjoner over tid. Avklar legemiddelhåndtering.',
 boundary:'Rask endring krever vurdering for delirium. Avklar type og grad før symptomrettet behandling.',
 check(c,add){if(c.p.dailyFunction==='acute'){add('Avklar akutt endring','Vurder delirium og utløsende somatisk sykdom raskt.',['demTest']);return true;}},
 branches:[reviewBranch('alzheimer','Mild til moderat Alzheimers sykdom','Vurder kolinesterasehemmer og plan for effekt og toleranse.',['F00','G30']),
 reviewBranch('advanced','Mer fremskreden Alzheimers sykdom','Avklar grad, tidligere respons og om memantin er aktuelt.',['F00','G30']),
 reviewBranch('vascular','Ren vaskulær demens','Følg vaskulære risikofaktorer. Ikke overfør Alzheimer-behandling rutinemessig.',['F01']),
 reviewBranch('lewy','Parkinsondemens eller Lewy-legeme-demens','Avklar egen behandlingsplan og følsomhet for antipsykotika med spesialist.',['F02'])],
 links:[reviewLink(['bladder','insomnia','depression'],'Gjennomgå antikolinerg og sederende belastning og mulige effekter på kognisjon og fall.','dem')],related:['parkinson','stroke']});
registerReview({area:NEURO_AREA,id:'neuralgia',title:'Nevropatisk smerte',icd:['G50.0','G63.2','M79.2','B02.2'],icpc:['N94','N92'],terms:{N92:/^trigeminusnevralgi$/i,N94:/polynevropati diabetisk|diabetisk polynevropati/i},
 fields:['pain',SLEEP_HOURS,reviewNumber('painAttacks','Smerteanfall siste døgn',null,'Ved anfallsvise smerter.')],shared:REVIEW_RENAL,refs:['nerve','facePain','carbaNo','tn','gaba'],
 goal:'Følg smerte, søvn og konkret funksjon. Avklar årsak og om nevropatien faktisk er smertefull.',
 boundary:'Trigeminusnevralgi og isjias følger andre behandlingsløp enn vanlig perifer nervesmerte.',
 branches:[reviewBranch('face','Trigeminusnevralgi · behandlingsstart','Karbamazepin er et vanlig førstevalg. Avklar interaksjoner, kontraindikasjoner og plan for prøver før oppstart.',['G50.0','N92']),
 reviewBranch('faceFollow','Trigeminusnevralgi · oppfølging','Vurder anfallsreduksjon, matinntak og toleranse. Ved karbamazepin vurder svimmelhet og risiko for hyponatremi. Ved utilstrekkelig effekt eller bivirkninger bør spesialist involveres.',['G50.0','N92']),
 reviewBranch('faceOther','Trigeminusnevralgi · endret smertebilde','Avklar årsaken på nytt. Skill korte ensidige anfall fra andre ansiktssmerter før videre behandlingsvalg.',['G50.0','N92']),
 reviewBranch('diabetic','Smertefull diabetisk nevropati','Vurder amitriptylin eller duloksetin etter risikovurdering. Avklar fotstatus, glukose og videre alternativer ved manglende effekt.',['G63.2','N94']),
 reviewBranch('peripheral','Annen perifer nevropatisk smerte','Vurder egnet alternativ som duloksetin eller gabapentin ut fra årsak, godkjenning, nyrefunksjon og bivirkninger.',['M79.2','B02.2'])],
 check(c,add,chosen){
  if(!chosen?.id.startsWith('face')||!hasFacePain(c))return;
  add(chosen.label,chosen.advice,['facePain','carbaNo','tn']);
  add('Mål og oppfølging','Følg anfallshyppighet, smerte og om pasienten kan spise og stelle tennene.',['facePain']);
  if(['sodiumLow','falls','dizziness'].some(id=>c.active.has(id)))add('Natrium og fallrisiko','Avklar faktisk bruk av karbamazepin og om svimmelhet eller lavt natrium kan være legemiddelrelatert.',['carbaNo']);
  return true;
 },
 links:[reviewLink(['ckd','copd','dependence'],'Ved gabapentin, kontroller nyrefunksjon og respirasjonsrisiko ved samtidig dempende behandling.','gaba'),reviewLink(['depression','anxiety','hf','coronary'],'Avklar antidepressiv bruk, hjerterisiko og samlet indikasjon før ny behandling.','mhHeart','nerve')],related:['pain','ckd']});
function hasFacePain(c){return c.diagnoses.some(d=>diagnosisMatches(d,['G50.0'],['N92'])&&measurementTopicMatches(d,REVIEW_GROUPS.find(g=>g.id==='neuralgia')));}
