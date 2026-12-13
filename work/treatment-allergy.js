registerReviewSources([
 ["prostateRx","Prostatahyperplasi","https://www.legemiddelhandboka.no/nyre-og-urinveissykdommer/blaerefunksjonsforstyrrelser/prostatahyperplasi"],
 ["bladderGuide","Imperiøs vannlating og urgeinkontinens","https://www.legemiddelhandboka.no/nyre-og-urinveissykdommer/blaerefunksjonsforstyrrelser/imperios-vannlating-og-urgeinkontinens"],
 ["stressGuide","Stressinkontinens","https://www.legemiddelhandboka.no/nyre-og-urinveissykdommer/blaerefunksjonsforstyrrelser/stressinkontinens"],
 ["rh","Pollenallergi og behandling","https://www.helsenorge.no/sykdom/astma-og-allergi/medisin-ved-allergi/"],
 ["urt","Urtikaria","https://www.legemiddelhandboka.no/hudsykdommer/andre-hudsykdommer/andre-allergilignende-hudlidelser/urtikaria"],
 ["ana","Anafylaksi og akutt hjelp","https://www.helsenorge.no/sykdom/astma-og-allergi/allergisjokk/"],
 ["prostate","Forstørret prostata","https://www.helsenorge.no/sykdom/underliv/forstorret-prostata"],
 ["stress","Stressinkontinens hos kvinner","https://www.helsenorge.no/sykdom/nyrer-og-urinveier/stressinkontinens/"],
 ["incont","NG123 · urinlekkasje hos kvinner","https://www.nice.org.uk/guidance/ng123/chapter/Recommendations"],
 ["mir","Mirabegron · blodtrykk","https://www.felleskatalogen.no/medisin/betmiga-astellas-579743"],
 ["ed","Ereksjonsproblemer","https://www.helsenorge.no/sykdom/underliv/ereksjonsproblemer"],
 ["nitr","Sildenafil · nitrater","https://www.felleskatalogen.no/medisin/viagra-viatris-565179"],
 ["ecz","Atopisk eksem","https://www.helsenorge.no/sykdom/hud-og-har/rad-foreldre-atopisk-eksem/"],
 ["acne","Akne","https://www.helsenorge.no/sykdom/hud-og-har/akne"],
 ["glau","Glaukom","https://www.helsenorge.no/sykdom/oyesykdommer/glaukom/"],
 ["timolol","Dorzolamid og timolol · kontraindikasjoner","https://www.felleskatalogen.no/medisin/cosopt-cosopt-sine-santen-547673","Preparatomtale datert 29.01.2026 for Cosopt og Cosopt sine"],
 ["dry","Tørre øyne","https://www.helsenorge.no/sykdom/oyesykdommer/torre-oyne/","Oppdatert 23.02.2024"]
]);

const ALLERGY_AREA='Luftveier og allergi',URO_AREA='Urologi',SKIN_AREA='Hud og øyne';
const ANAPHYLAXIS_HELP='Ring 113 straks ved mistanke om anafylaksi. Bruk tilgjengelig adrenalinpenn umiddelbart etter opplæring. Ikke vent på målinger eller effekt av antihistamin.';
const ALLERGY_LINK=reviewLink(['asthma'],'Vurder også astmakontroll, forverring og behov for egenbehandlingsplan.','asthmaNo','gina');
registerReview({area:ALLERGY_AREA,id:'rhinitis',title:'Allergisk rhinitt',icd:['J30.1','J30.2','J30.3','J30.4'],icpc:['R97'],terms:{R97:/allergi|høyfeber|høysnue/i},fields:[reviewNumber('rhinitisDays','Dager med neseplager siste uke',7),SLEEP_HOURS],
 refs:['rh'],goal:'Følg nesetetthet, nysing, øyeplager og søvn. Kontroller teknikk og etterlevelse.',
 boundary:'Avklar allergisk årsak og eksponering. Ikke overfør pollenråd til all nesetetthet.',
 branches:[reviewBranch('season','Sesongavhengig','Tilpass behandling til sesongen. Vurder lokalt eller peroralt antihistamin og kortikosteroid i nesen ved mer uttalte neseplager.'),
 reviewBranch('long','Vedvarende eller helårs plager','Kartlegg utløsere og vurder regelmessig lokalbehandling. Revurder diagnose og behov for allergiutredning ved manglende effekt.')],
 links:[ALLERGY_LINK],related:['asthma']});
registerReview({area:ALLERGY_AREA,id:'hives',title:'Urtikaria',icd:['L50'],icpc:['S98'],fields:[reviewNumber('hiveDays','Dager med vabler siste uke',7),reviewSelect('angioSigns','Hevelse',['skin','Bare hud'],['airway','Tunge, hals eller pust påvirket'])],
 refs:['urt','ana'],goal:'Følg kløe, vabler, hevelse og mulig utløser. Avklar påvirkning av luftveier og sirkulasjon først.',
 boundary:'Ved mistanke om anafylaksi ring 113 straks.',
 branches:[reviewBranch('acute','Akutte, isolerte hudplager','Vurder et lite sederende H1-antihistamin og identifiser mulig utløser.'),
 reviewBranch('chronic','Kronisk spontan eller induserbar','Kartlegg fysiske utløsere. Vurder fast annengenerasjons antihistamin og henvisning ved utilstrekkelig kontroll.')],
 links:[ALLERGY_LINK],related:['anaphylaxis']});
registerReview({area:ALLERGY_AREA,id:'anaphylaxis',title:'Anafylaksi · akutt',icd:['T78.0','T78.2','T88.6'],icpc:['A85','A92'],terms:{A85:/anafylak/i,A92:/anafylak/i},
 fields:[reviewSelect('adrenalinePlan','Etter hendelsen · adrenalinpenn',['trained','Tilgjengelig og opplæring gitt'],['review','Behov må gjennomgås']),'sat','resp'],pulse:true,shared:REVIEW_BP,
 refs:['ana'],goal:'Etter stabilisering avklares utløser, CAVE, henvisning, beredskap og praktisk opplæring.',boundary:ANAPHYLAXIS_HELP,
 branches:[reviewBranch('now','Mistenkt pågående anafylaksi',ANAPHYLAXIS_HELP),
 reviewBranch('past','Tidligere reaksjon, nå stabil','Dokumenter utløsende stoff, reaksjon og tidspunkt. Kontroller oppfølging, beredskapsplan og bruk av adrenalinpenn.')],
 urgent:{now:ANAPHYLAXIS_HELP},links:[ALLERGY_LINK],related:['hives']});
const URINE_FIELDS=[reviewNumber('nightVoids','Vannlatinger per natt'),reviewNumber('residualUrine','Resturin (ml)')];
registerReview({area:URO_AREA,id:'prostate',title:'Benign prostatahyperplasi',icd:['N40'],icpc:['Y85'],terms:{Y85:/prostatahyper|benign prostata|prostata forstørret|forstørret prostata|prostata ?obstruksjon/i},fields:[...URINE_FIELDS,reviewNumber('psaLevel','PSA (µg/L)',null,'Kun når prøven er relevant og avtalt.')],shared:[...REVIEW_RENAL,'bpSystolic'],
 refs:['prostateRx','prostate'],goal:'Følg tømming, nattlige plager, funksjon og toleranse. Avklar prostataforhold og annen årsak.',
 boundary:'Akutt manglende vannlating krever rask legehjelp. PSA alene avgjør ikke årsak.',
 branches:[reviewBranch('mild','Lette plager','Vurder observasjon, væskevaner og oppfølging av plager.'),
 reviewBranch('obstruction','Plagsomme tømmingssymptomer','Vurder alfablokker, eller ved forstørret prostata eventuelt 5-alfa-reduktasehemmer. Kontroller blodtrykksfall og seksuelle bivirkninger.'),
 reviewBranch('retention','Akutt urinretensjon','Kontakt lege straks.')],urgent:{retention:'Manglende evne til å late vannet krever rask legehjelp.'},
 links:[reviewLink(['hypertension','hf','parkinson'],'Vurder svimmelhet ved oppreisning, fall og samtidig blodtrykkssenkende behandling.','prostate','htEsc')],related:['bladder','erection']});
registerReview({area:URO_AREA,id:'bladder',title:'Overaktiv blære og urinlekkasje',icd:['N39.3','N39.4','R32'],icpc:['U04'],fields:[...URINE_FIELDS,reviewNumber('leaksDaily','Lekkasjer per døgn')],shared:REVIEW_BP,
 refs:['stressGuide','bladderGuide','stress','incont','mir'],goal:'Bruk vannlatingsdagbok. Følg lekkasjer og funksjon. Avklar resturin og infeksjon ved behov.',
 boundary:'Bekreft lekkasjetype. NICE NG123 gjelder kvinner. Avklar avløpshinder og nevrologisk årsak særskilt.',
 branches:[reviewBranch('stress','Anstrengelseslekkasje','Vurder veiledet bekkenbunnstrening ved lekkasje under hoste, nysing eller aktivitet.',['N39.3']),
 reviewBranch('urge','Hastverk eller overaktiv blære','Vurder blæretrening først. Ved legemiddelbehov kontroller retensjon, kognitiv risiko og blodtrykk.'),
 reviewBranch('both','Blandet lekkasje','Kartlegg dominerende symptom. Tilpass blæretrening og bekkenbunnstrening sammen med behandler.')],
 check(c,add,b){if(c.has(['N39.3'])&&b?.id==='urge'){add('Avklar lekkasjetype','Koden angir stressinkontinens. Avklar samtidig hastverkslekkasje.',['stressGuide']);return true;}},
 links:[reviewLink(['dementia','constipation','prostate','glaucoma'],'Avklar antikolinerg belastning, kognisjon, obstipasjon, retensjon og glaukomtype før antimuskarine midler.','dem','incont'),reviewLink(['hypertension'],'Mirabegron krever blodtrykkskontroll og er kontraindisert ved alvorlig ukontrollert hypertensjon.','mir')],related:['prostate','uti']});
registerReview({area:URO_AREA,id:'erection',title:'Erektil dysfunksjon',icd:['N48.4'],icpc:['Y07','P08'],terms:{P08:/^impotens( psykogen)?$/i},
 fields:[reviewSelect('nitrateUse','Nitrater, også ved behov',['yes','Bruker'],['no','Avklart ingen bruk'])],shared:['bpSystolic','hba1c','ldl'],refs:['ed','nitr'],
 goal:'Avklar funksjonsmål, kardiovaskulær risiko, psykososiale forhold og mulige legemiddelbivirkninger.',
 boundary:'Bekreft ereksjonsproblem og aktuell behandling. Sildenafil skal ikke kombineres med nitrater.',
 check(c,add,b){if(b?.id==='medicine'&&c.p.nitrateUse!=='no'){add('Avklar nitrater',c.p.nitrateUse==='yes'?'Sildenafil er kontraindisert ved nitratbruk, også behovsmedisin.':'Avklar nitratbruk før videre vurdering.',['nitr']);return true;}},
 branches:[reviewBranch('review','Årsaksutredning','Vurder levevaner og samtalebehandling der det er relevant. Avklar diabetes, karsykdom og legemidler.'),
 reviewBranch('medicine','Vurderer legemiddel','Lege vurderer om PDE5-hemmer er egnet etter avklart hjerterisiko, blodtrykk, kontraindikasjoner og interaksjoner.')],
 links:[reviewLink(['coronary','hf','prostate'],'Kontroller om seksuell aktivitet er medisinsk forsvarlig, og avklar nitroglyserin og alfablokkere.','nitr')],related:['coronary']});
const SKIN_FIELDS=[reviewNumber('itchNights','Netter med hudplager siste uke',7)];
registerReview({area:SKIN_AREA,id:'eczema',title:'Eksem',icd:['L20','L30.9'],icpc:['S87'],terms:{S87:/atopisk dermatitt|dermatitt atopisk|eksem atopisk|eksem i bøyeside/i},fields:SKIN_FIELDS,refs:['ecz','abS'],
 goal:'Følg kløe, søvn, lokalisasjon og tegn på infeksjon. Avklar mengde og påføringsteknikk.',
 boundary:'Bekreft atopisk eksem før bruk av behandlingsrådene. Avklar utbredelse, ansikt og tynn hud særskilt.',
 branches:[reviewBranch('base','Atopisk eksem, vedlikehold','Regelmessig fuktighetskrem, skånsom vask og begrensning av irritanter.'),
 reviewBranch('flare','Atopisk oppbluss','Vurder lokalt kortikosteroid tilpasset område og alvorlighet. Avklar behandlingslengde og vedlikehold.'),
 reviewBranch('infection','Mulig sekundærinfeksjon','Avklar utbredelse, smerter og allmenntilstand. Bruk infeksjonsveileder før eventuell antibiotika.')],related:['skinInfection']});
registerReview({area:SKIN_AREA,id:'psoriasis',title:'Psoriasis',icd:['L40'],icpc:['S91'],fields:[...SKIN_FIELDS,reviewNumber('psoriasisArea','Affisert kroppsoverflate (%)',100),reviewSelect('skinJoint','Leddsymptomer',['yes','Ja'],['no','Nei'])],refs:['psa','spa'],
 goal:'Følg utbredelse, plager, negler, ledd og funksjon. Små områder kan gi stor belastning.',
 boundary:'Spør etter morgenstivhet, hevelse og leddsmerter. Ved mistanke om artritt vurder revmatolog.',
 branches:[reviewBranch('mild','Begrenset plakkpsoriasis','Vurder lokalbehandling med kortikosteroid eller vitamin D-analog tilpasset område.'),
 reviewBranch('widespread','Utbredt eller vanskelig lokalisasjon','Vurder hudlege for lysbehandling eller systemisk behandling. Avklar infeksjonsrisiko og preparatspesifikke kontrollprøver.')],
 links:[DMARD_LINK,reviewLink(['arthritis','rheumatoid'],'Samordne hud- og leddbehandling med spesialist.','psa','spa')],related:['arthritis']});
registerReview({area:SKIN_AREA,id:'acne',title:'Akne',icd:['L70.0','L70.1','L70.9'],icpc:['S96'],terms:{S96:/^(akne|acne vulgaris|acne conglobata|kviser|komedoner)/i},fields:[reviewSelect('acneScar','Arrutvikling',['yes','Ja'],['no','Nei']),reviewNumber('acneWeeks','Uker på aktuell behandling')],refs:['abS','acne'],
 goal:'Avtal tidspunkt for effektkontroll og følg arr, irritasjon, faktisk bruk og psykisk belastning.',
 boundary:'Avklar graviditet og graviditetsplaner før retinoider. Antibiotikakurer må ha tydelig indikasjon og sluttdato.',
 branches:[reviewBranch('mild','Komedoner eller mild akne','Vurder lokalbehandling, eksempelvis benzoylperoksid. Systemisk antibiotika er ikke indisert.'),
 reviewBranch('moderate','Moderat inflammatorisk akne','Etter klinisk vurdering i primærhelsetjenesten kan systemisk antibiotika brukes i maksimalt tre måneder og alltid med lokalbehandling.'),
 reviewBranch('severe','Dyp eller arrdannende akne','Avklar tidlig hudlegevurdering og egen sikkerhetsoppfølging ved eventuell isotretinoinbehandling.')],
 links:[reviewLink(['depression','anxiety'],'Avklar psykisk belastning og behov for oppfølging.','acne','dep')],related:['depression']});
registerReview({area:SKIN_AREA,id:'glaucoma',title:'Glaukom',icd:['H40.1','H40.2','H40.3','H40.4','H40.5','H40.6','H40.8','H40.9'],icpc:['F93'],terms:{F93:/^(?!.*mistenkt)(glaukom|grønn stær|primært)/i},
 fields:[reviewNumber('eyeRight','Øyetrykk høyre (mmHg)'),reviewNumber('eyeLeft','Øyetrykk venstre (mmHg)'),reviewSelect('visualField','Synsfelt fra øyelege',['stable','Stabilt'],['progress','Progresjon'])],refs:['glau','timolol'],
 goal:'Følg hvert øye mot øyelegens individuelle trykkmål og synsfelt. Kontroller dryppeteknikk og etterlevelse.',
 boundary:'Et smertefullt rødt øye med synsendring eller ringer rundt lys krever umiddelbar legevurdering.',
 branches:[reviewBranch('open','Åpenvinkelglaukom','Avklar trykksenkende øyedråper, laser eller kirurgi og tidspunkt for kontroll.',['H40.1']),
 reviewBranch('angle','Trang vinkel, stabil oppfølging','Kontroller øyelegens plan og om det er behov for inngrep.',['H40.2']),
 reviewBranch('acute','Akutte øyesymptomer','Søk legehjelp umiddelbart.')],urgent:{acute:'Ved mulig akutt glaukom trengs umiddelbar legehjelp. Ikke vent på ny trykkmåling.'},
 links:[reviewLink(['asthma','copd','af','hf'],'Ved timololholdige øyedråper avklar astma, alvorlig KOLS, bradykardi og ledningsforstyrrelser mot preparatomtalen.','timolol')],related:['dryEye']});
registerReview({area:SKIN_AREA,id:'dryEye',title:'Tørre øyne',icd:['H04.1'],icpc:['F99'],terms:{F99:/^tørt øye-syndrom/i},
 fields:[reviewSelect('eyeIrritation','Plager fra øynene',['daily','Daglig'],['sometimes','Av og til'],['red','Smerte eller synsendring'])],refs:['dry','glau'],
 goal:'Følg irritasjon, behov for dråper og syn i hverdagen. Vurder legemidler, kontaktlinser og miljø.',
 boundary:'H04.1 er en bred tårekjertelkode. Bekreft tørre øyne først. Smerter eller synstap krever rask vurdering.',
 check(c,add){if(c.p.eyeIrritation==='red'){add('Avklar smerte eller synsendring','Søk rask legevurdering før vanlig behandling av tørrhet.',['glau','dry']);return true;}},
 branches:[reviewBranch('known','Bekreftet tørrhet','Vurder tåreerstatning, skjermpauser og tiltak mot tørr luft. Kontroller påføringsteknikk.'),
 reviewBranch('persistent','Vedvarende plager','Avklar øyelokksproblemer, annen øyesykdom og behov for undersøkelse hos øyelege.')],
 links:[reviewLink(['rheumatoid','diabetes','glaucoma'],'Avklar sammenheng med systemsykdom eller lokale øyedråper.','dry')],related:['glaucoma']});
