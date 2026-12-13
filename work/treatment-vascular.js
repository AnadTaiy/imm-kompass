registerReviewSources([
 ["myx","Myksødemkoma","https://ab.metodebok.no/index.php?action=topic&item=VQ43Yusi","Oppdatert 22.04.2024"],
 ["storm","Tyreotoksisk krise","https://www.legemiddelhandboka.no/endokrine-sykdommer/tyreoideasykdommer/hypertyreose/tyreotoksisk-krise","Revidert 12.03.2025"],
 ["spaGuide","NG65 · aksial og perifer spondyloartritt","https://www.nice.org.uk/guidance/NG65/chapter/Recommendations","NG65 · punkt 1.1 og 1.4"],
 ["thyLow","Hypotyreose","https://www.legemiddelhandboka.no/endokrine-sykdommer/tyreoideasykdommer/hypotyreose"],
 ["thyHigh","Hypertyreose","https://www.legemiddelhandboka.no/endokrine-sykdommer/tyreoideasykdommer/hypertyreose"],
 ["obNICE","NG246 · overvekt og fedme","https://www.nice.org.uk/guidance/ng246"],
 ["boneLabs","NOGG · utredning ved osteoporose","https://www.nogg.org.uk/sites/nogg/download/NOGG-Guideline-2024.pdf#page=15","NOGG, desember 2024 · tabell 3, side 15"],
 ["stroke","Hjerneslag og TIA · antitrombotisk behandling","https://www.helsedirektoratet.no/retningslinjer/hjerneslag/sekundaerforebygging-undersokelse-og-behandling-ved-hjerneslag/antitrombotisk-behandling"],
 ["strokeTest","Sekundærforebygging og utredning","https://www.helsedirektoratet.no/retningslinjer/hjerneslag/sekundaerforebygging-undersokelse-og-behandling-ved-hjerneslag"],
 ["strokeA","Tegn på hjerneslag","https://www.helsenorge.no/sykdom/hjerneslag/hjerneslag-arsaker/"],
 ["pad","Åreforkalkning i beina","https://www.helsenorge.no/sykdom/hjerte-og-kar/areforkalkning/"],
 ["vte","Venøs blodpropp","https://www.helsenorge.no/sykdom/hjerte-og-kar/dyp-venetrombose"],
 ["vteGuide","NG158 · venøs tromboembolisme","https://www.nice.org.uk/guidance/NG158/chapter/recommendations"],
 ["hypo","Hypotyreose","https://ab.metodebok.no/index.php?action=topic&item=Dh36GytW"],
 ["thy","Høyt stoffskifte","https://www.helsenorge.no/sykdom/hormoner/hoyt-stoffskifte"],
 ["insulin","Insulin og mål ved diabetes type 1","https://www.helsedirektoratet.no/retningslinjer/diabetes/behandling-med-blodsukkersenkende-legemidler-ved-diabetes/insulinbehandling-og-behandlingsmal-ved-diabetes-type-1"],
 ["ob","Samvalg ved alvorlig fedme","https://tjenester.helsenorge.no/samvalg/alvorlig-fedme","Samvalgsverktøy · utgavedato uavklart"],
 ["ur","Urinsyregikt","https://www.helsenorge.no/sykdom/nyrer-og-urinveier/urinsyregikt"],
 ["urateGuide","NG219 · uratmål og anfall","https://www.nice.org.uk/guidance/ng219/chapter/Recommendations"],
 ["hip","Osteoporose","https://www.helsenorge.no/sykdom/muskel-og-skjelett/benskjorhet-osteoporose"],
 ["boneNor","Osteoporose","https://www.legemiddelhandboka.no/muskel-og-skjelettsykdommer/osteoporose"],
 ["boneGuide","NOGG · legemidler ved osteoporose","https://www.nogg.org.uk/full-guideline/section-6-pharmacological-treatment-options","NOGG 2024 · kapittel 6"],
 ["spa","Spondyloartritt","https://www.helsenorge.no/sykdom/muskel-og-skjelett/bechterevs-sykdom-ankyloserende-spondylitt/"],
 ["ra","Revmatoid artritt","https://www.helsenorge.no/sykdom/muskel-og-skjelett/leddgikt"],
 ["raGoal","NG100 · behandlingsmål","https://www.nice.org.uk/guidance/ng100/chapter/Recommendations/"],
 ["mtx","Metotreksat og kontrollprøver","https://www.felleskatalogen.no/ir/medisin/methotrexate-pfizer-561415"]
]);

const ARTERY_AREA='Hjerte, kar og slagforebygging';
const CLOT_LINK=reviewLink(['af','coronary','stroke','pad'],'Ved flere antitrombotiske indikasjoner må formål, blødningsrisiko og varighet samordnes. Ikke legg automatisk til platehemmer ved antikoagulasjon.','stroke','afEsc','ccsEsc');
registerReview({area:ARTERY_AREA,id:'stroke',title:'TIA og hjerneinfarkt',icd:['I63','I69.3','G45.0','G45.1','G45.2','G45.3','G45.8','G45.9'],icpc:['K89','K90','K91'],
 terms:{K89:/TIA\b|forbigående cerebral iskemi/i,K90:/hjerneinfarkt|iskemisk hjerneslag/i,K91:/hjerneinfarkt/i},
 fields:['glucose','hb','plt','smoke'],pulse:true,ecg:true,shared:[...REVIEW_METABOLIC,...REVIEW_RENAL],
 refs:['stroke','strokeTest','strokeA'],goal:'Forebygg nye hendelser. Avklar årsak, rytme, blodtrykk, LDL, glukose og røyking.',
 boundary:'Ved nyoppstått slagmistanke, også forbigående symptomer, ring 113. Avklar blødning og tidspunkt før sekundærforebygging.',
 branches:[reviewBranch('acute','Nye eller pågående symptomer','Ring 113 straks. Noter når pasienten sist var symptomfri.'),
 reviewBranch('other','Avklart ikke-kardioembolisk TIA eller infarkt','Kontroller plan for platehemming etter akuttfasen, for eksempel klopidogrel. Eventuell dobbel platehemming krever særskilt indikasjon og sluttdato.'),
 reviewBranch('af','Infarkt eller TIA relatert til bekreftet atrieflimmer','Avklar antikoagulasjon, tidspunkt for oppstart og nyrefunksjon med slagteamet. Platehemmer alene erstatter ikke antikoagulasjon ved denne indikasjonen.')],
 urgent:{acute:'Ring 113 straks ved nye symptomer, også om de har gått tilbake. Oppgi tidspunkt.'},
 links:[reviewLink(['af','coronary'],'Ved samtidig atrieflimmer eller koronarsykdom må årsak og antitrombotisk plan avklares samlet.','stroke','afEsc'),reviewLink(['lipids','hypertension','diabetes'],'Avklar sekundærforebyggende lipidmål og et individuelt blodtrykksmål etter akuttfasen.','strokeTest','lipidSecondary')],related:['af','lipids','hypertension']});
registerReview({area:ARTERY_AREA,id:'pad',title:'Perifer arteriesykdom',icd:['I70.2'],icpc:['K92'],terms:{K92:/claudicatio|aterosklerose i arterie i ekstremitet|røykebein/i},
 fields:[reviewNumber('abiRight','Ankel–arm-indeks høyre'),reviewNumber('abiLeft','Ankel–arm-indeks venstre'),reviewNumber('walkMeters','Gangdistanse før smerte (m)'),'smoke'],shared:REVIEW_METABOLIC,
 refs:['pad','lipidSecondary'],goal:'Bedre gangfunksjon, beskytte foten og redusere karrisiko. Følg gangdistanse, sår og røyking.',
 boundary:'Plutselig kald, blek og smertefull fot krever akutt vurdering. Avklar hvilke kar som er rammet.',
 branches:[reviewBranch('walk','Stabil gangutløst smerte','Vurder strukturert gangtrening og røykeslutt. Avklar statin og indikasjon for platehemming ved symptomatisk aterosklerose.'),
 reviewBranch('rest','Hvilesmerte eller sår','Avklar rask karkirurgisk vurdering og sårbehandling. Ikke bruk ordinært treningsopplegg som eneste tiltak.')],
 links:[reviewLink(['af','coronary'],'Samordne antitrombotiske indikasjoner og blødningsrisiko.','afEsc','ccsEsc'),reviewLink(['diabetes'],'Avklar fotstatus og sår. Nevropati kan skjule smerter.','nerve')],related:['lipids']});
registerReview({area:ARTERY_AREA,id:'vte',title:'Venøs tromboembolisme',icd:['I26','I80.1','I80.2'],icpc:['K93','K94'],terms:{K94:/dyp venetrombose/i},
 fields:['hb','plt','alat','sat','resp'],shared:['weight',...REVIEW_RENAL],pulse:true,
 refs:['vte','vteGuide'],goal:'Forebygg ny blodpropp og blødning. Bekreft lokalisasjon, utløsende faktor og tidspunkt for revurdering.',
 boundary:'Ny tungpust, brystsmerter eller kollaps ved mulig lungeemboli krever akutt hjelp. Skille dyp fra overflatisk trombose.',
 branches:[reviewBranch('acute','Mistanke om akutt lungeemboli','Ring 113 ved mistanke om akutt lungeemboli.'),
 reviewBranch('provoked','Bekreftet proksimal DVT eller lungeemboli, forbigående årsak','Ved antikoagulasjon kontroller innledende regime og vedlikehold. Revurder etter tre måneder dersom utløsende årsak er borte og forløpet ukomplisert.'),
 reviewBranch('recurrent','Uprovosert eller tilbakevendende','Vurder forlenget antikoagulasjon ut fra tilbakefallsrisiko, blødningsrisiko og ønsker. Aktiv kreft krever egen plan.')],
 urgent:{acute:'Ring 113 ved mistanke om akutt lungeemboli.'},links:[CLOT_LINK,reviewLink(['ckd'],'Kontroller hvilket nyremål preparatomtalen krever, inkludert CrCl når angitt. Doseringsregler for AF kan ikke overføres til VTE.','vteGuide','afEsc')],related:['af','ckd']});
const ENDO_AREA='Endokrinologi og metabolisme';
const THYROID_LINK=reviewLink(['af','hf','coronary'],'Avklar puls, rytme og hjertesymptomer. Ved koronarsykdom må opptrapping av tyroksin tilpasses særlig forsiktig.','hypo','thy','afEsc');
registerReview({area:ENDO_AREA,id:'hypothyroid',title:'Hypotyreose',icd:['E03','E89.0'],icpc:['T86'],terms:{T86:/^(?!.*koma).*(hypotyreose|myksødem|stoffskifte lavt)/i},fields:['tsh','ft4',reviewSelect('antiTpo','Anti-TPO',['pos','Positiv'],['neg','Negativ'])],
 refs:['thyLow','hypo','myx'],goal:'Følg symptomer og stoffskifteprøver. Ved primær sykdom følges TSH mot individuelt mål og lokalt referanseområde.',
 boundary:'Avklar primær eller sentral årsak, prøvetidspunkt og samtidig sykdom. TSH alene er utilstrekkelig ved hypofysesykdom.',
 branches:[reviewBranch('primary','Manifest primær','Levotyroksin er vanlig substitusjon. Kontroller regelmessig inntak, opptak og kontrollprøve etter doseendring.'),
 reviewBranch('sub','Subklinisk','Bekreft avvik med ny TSH og fritt T4. Vurder symptomer, anti-TPO, alder og grad av avvik før behandling.'),
 reviewBranch('central','Mulig sentral svikt','Avklar hypofysefunksjon og binyrebarkfunksjon hos spesialist før substitusjon.')],
 links:[THYROID_LINK,reviewLink(['lipids','depression','constipation'],'Stoffskiftet kan bidra til lipidavvik, depressive plager eller obstipasjon. Avklar annen årsak parallelt.','hypo','lipidProfile')],related:['lipids']});
registerReview({area:ENDO_AREA,id:'hyperthyroid',title:'Hypertyreose',icd:['E05'],icpc:['T85'],terms:{T85:/^(?!eksoftalmus INA|.*krise).*(tyreotoks|toksisk|graves|hypertyreose|stoffskifte høyt)/i},fields:['tsh','ft4',reviewNumber('freeT3','Fritt T3 (pmol/L)'),reviewSelect('tras','TRAS',['pos','Positiv'],['neg','Negativ'])],pulse:true,ecg:true,shared:['weight'],
 refs:['thyHigh','thy','storm'],goal:'Avklar årsak og følg stoffskifte, puls, vekt og øyeplager.',boundary:'Graves, toksiske knuter og tyreoiditt krever ulike forløp. Feber eller sår hals under tyreostatika krever straks kontakt med lege.',
 branches:[reviewBranch('graves','Graves sykdom','Vurder tyreostatika og plan for kontroll hos lege. Avklar øyeaffeksjon og behov for radiojod eller kirurgi.',['E05.0']),
 reviewBranch('nodular','Toksisk knute eller knutestruma','Spesialist vurderer radiojod eller operasjon og behov for symptomkontroll.',['E05.1','E05.2']),
 reviewBranch('other','Uavklart eller mulig tyreoiditt','Avklar mekanisme før tyreostatika. Forbigående hormonfrigjøring kan kreve annen oppfølging.')],
 links:[reviewLink(['af','hf','coronary'],'Avklar puls, rytme og hjertesymptomer.','thyHigh','afEsc'),reviewLink(['asthma'],'Ved eventuell betablokker må bronkospasmerisiko vurderes.','ginaRisk')],related:['af']});
registerReview({area:ENDO_AREA,id:'type1',title:'Diabetes type 1',icd:['E10'],icpc:['T89'],fields:[reviewNumber('timeInRange','Tid i avtalt glukoseområde (%)',100),reviewNumber('glucoseLow','Tid under avtalt område (%)',100)],
 shared:['hba1c'],refs:['insulin','dmAcute'],goal:'Avtal individuelt HbA1c-mål. Omkring 53 mmol/mol er vanlig for mange når det kan nås trygt. Følg hypoglykemier og sensordata.',
 boundary:'Avklar diabetestype, akutt sykdom, ketoner og tilgang på insulin. Sensorprosent krever kjent tidsrom og målområde.',
 check(c,add){if(c.unclearType){add('Avklar diabetestype','Motstridende eller usikker diabetesform. Kontroller diagnosen før valg av behandlingsforløp.',['insulin','diabetes']);return true;}},
 branches:[reviewBranch('pens','Flerdosebehandling','Kontroller basalinsulin, måltidsinsulin, injeksjonsteknikk og avtale om korreksjon og føling.'),
 reviewBranch('pump','Insulinpumpe','Kontroller infusjonssett, måltidsdoser, sensor og reserveplan ved pumpesvikt. Avklar raskt høyt glukosenivå og ketoner.')],
 links:[reviewLink(['hf','ckd'],'Ikke overfør SGLT2-råd fra type 2. Avklar risiko for ketoacidose og insulinbehov ved nyresvikt.','dmDapa','dmKidney')],related:['ckd']});
registerReview({area:ENDO_AREA,id:'obesity',title:'Fedme',icd:['E66'],icpc:['T82'],fields:[reviewNumber('waistCm','Livvidde (cm)'),'alat'],shared:REVIEW_METABOLIC,
 refs:['obNICE','ob','lipidProfile'],goal:'Bruk høyde, vekt og beregnet KMI sammen med livvidde, funksjon og pasientens ønsker. Følg metabolsk helse.',
 boundary:'KMI alene avgjør ikke behandling. Avklar ernæring, ødem, tilleggssykdom og legemidler.',
 branches:[reviewBranch('base','Levevaner og oppfølging','Avtal gjennomførbare endringer i kosthold, aktivitet og søvn. Følg funksjon og vektutvikling.'),
 reviewBranch('more','Behov for utvidet behandling','Vurder legemiddelstøtte eller spesialistvurdering for kirurgi etter samlet risiko, tidligere tiltak og gjeldende vilkår.')],
 links:[reviewLink(['hf','ckd'],'Væskeretensjon kan forklare vektendring. Vurder væskestatus før ny målvekt.','hf','ckNo'),reviewLink(['diabetes','hypertension','lipids'],'Samordne mål for glukose, blodtrykk og lipider. Avklar hypoglykemirisiko ved endret matinntak.','diabetes','htTargets')],related:['type-2-diabetes','hypertension']});
registerReview({area:ENDO_AREA,id:'gout',title:'Urinsyregikt',icd:['M10'],icpc:['T92'],fields:[reviewNumber('urate','Urat (µmol/L)'),'crp',reviewNumber('goutCount','Anfall siste år')],shared:REVIEW_RENAL,
 refs:['ur','urateGuide','hot'],goal:'Følg anfall og urat. NICE angir mål under 360 µmol/L ved uratsenkende behandling. Lavere mål kan vurderes ved tofi.',
 boundary:'Utelukk leddinfeksjon ved akutt varmt ledd. Urat alene bekrefter ikke årsaken.',
 branches:[reviewBranch('flare','Bekreftet anfall','Vurder kolkisin, NSAID eller kort glukokortikoidkur ut fra nyre, komorbiditet, interaksjoner og kontraindikasjoner.'),
 reviewBranch('maintenance','Forebygging og tofi','Avklar indikasjon for uratsenkende behandling, eksempelvis allopurinol. Følg urat ved titrering og vurder anfallsprofylakse.')],
 links:[reviewLink(['ckd','hf','af','ulcer','hypertension'],'Kontroller NSAID-risiko, nyredosering og eventuell antikoagulasjon før anfallsbehandling.','nsaid','urateGuide'),AB_DIABETES],related:['arthrosis','ckd']});

registerReviewSources([
 ["psa","Psoriasis og ledd","https://www.helsenorge.no/nn/sykdom/hud-og-har/psoriasis/"]
]);
const JOINT_AREA='Muskel og skjelett';
const DMARD_LINK=reviewLink(['ckd','diabetes','copd','pneumonia','uti'],'Før immundempende behandling, avklar aktiv infeksjon og organfunksjon. Ved metotreksat for leddsykdom, kontroller ukentlig doseringsdag, blodstatus, lever og nyre.','mtx','raGoal');
registerReview({area:JOINT_AREA,id:'boneLoss',title:'Osteoporose',icd:['M80','M81'],icpc:['L95'],fields:['ca','vitD','albumin','tsh',reviewNumber('alp','ALP (U/L)'),CKD_GROUP.fields.find(([k])=>k==='serumPhosphate'),reviewSelect('boneDxa','DXA-svar',['low','Lav benmasse'],['osteoporosis','Osteoporose beskrevet'],['other','Annet svar'])],shared:['weight',...REVIEW_RENAL],
 refs:['boneNor','hip','boneGuide','boneLabs'],goal:'Forebygg nye brudd. Avklar fall, tidligere lavenergibrudd, DXA, kalsiuminntak og vitamin D.',
 boundary:'Avklar aktuelle brudd og sekundære årsaker. Vurder nyrefunksjon, administrasjonsform og behandlingsvarighet.',
 branches:[reviewBranch('fracture','Med lavenergibrudd','Avklar bruddoppfølging og snarlig sekundærforebygging. Vurder benstyrkende behandling og falltiltak.',['M80']),
 reviewBranch('no','Uten aktuelt brudd','Samlet bruddrisiko styrer behovet for behandling. Bisfosfonat er et vanlig alternativ når egnet.',['M81']),
 reviewBranch('long','Langtidsbehandling','Kontroller siste administrasjon, nytte og plan for videre behandling. Ved denosumab må eventuell avslutning planlegges særskilt.')],
 links:[reviewLink(['ckd','reflux','dyspepsia'],'Sjekk nyregrense og egnethet for oral bisfosfonat ved svelgvansker eller øsofagussykdom.','boneGuide'),reviewLink(['asthma','copd','arthritis','rheumatoid'],'Kartlegg faktisk bruk og varighet av systemiske glukokortikoider som del av bruddrisikoen.','boneGuide')],related:['ckd']});
registerReview({area:JOINT_AREA,id:'arthritis',title:'Inflammatorisk leddsykdom',icd:['M45','M07','L40.5','M13.9'],icpc:['L88','L99'],terms:{L88:/^ankyloserende spondylitt$/i,L99:/^psoriasisartritt/i},
 fields:['crp',reviewNumber('esr','SR (mm/time)'),'pain'],refs:['spa','psa','spaGuide','hot'],goal:'Følg smerte, morgenstivhet, funksjon og tegn på betennelse. Avklar revmatologisk vurdering.',
 boundary:'Et akutt varmt ledd krever rask avklaring av infeksjon. Skille aksiale plager fra perifer artritt.',
 branches:[reviewBranch('axial','Aksial spondyloartritt','Tilpass trening og fysioterapi. Vurder NSAID ved egnethet og spesialistbehandling ved vedvarende aktivitet.',['M45']),
 reviewBranch('peripheral','Perifer eller psoriasisrelatert artritt','Vurder sykdomsmodifiserende behandling hos revmatolog. Se ledd, hud, negler og tarmplager samlet.',['L40.5','M07']),
 reviewBranch('unknown','Uavklart artritt','Bekreft synovitt og kartlegg fordeling og varighet før spesifikk behandling.')],
 links:[DMARD_LINK,reviewLink(['hf','ckd','ulcer','ibd'],'Avklar risiko for hjerte-, nyre- og mage-tarmkomplikasjoner før NSAID.','nsaid','spa')],related:['arthrosis','rheumatoid']});
registerReview({area:JOINT_AREA,id:'rheumatoid',title:'Revmatoid artritt',icd:['M05','M06.0','M06.8','M06.9'],icpc:['L88'],terms:{L88:/^(RA |reumatoid artritt (INA|seronegativ|seropositiv)|revmatoid artritt)/i},
 fields:['crp',reviewNumber('esr','SR (mm/time)'),reviewNumber('das28','DAS28 fra vurdering'),'hb','wbc','plt','alat'],shared:REVIEW_RENAL,
 refs:['ra','raGoal','mtx'],goal:'Mål mot remisjon eller lav sykdomsaktivitet. Følg leddstatus, funksjon og samme type DAS28 over tid.',
 boundary:'Seropositivitet eller negative antistoffer avgjør ikke behandling alene. Avklar inflammatorisk aktivitet og spesialistplan.',
 branches:[reviewBranch('early','Ny eller aktiv sykdom','Avklar tidlig oppstart av sykdomsmodifiserende behandling, ofte metotreksat. Bekreft ukedag, folsyre og kontrollprøver.'),
 reviewBranch('persistent','Utilstrekkelig respons','Gjennomgå effekt, faktisk bruk og toleranse. Revmatolog vurderer kombinasjon eller annen målrettet behandling.'),
 reviewBranch('controlled','Stabil lav aktivitet','Viderefør avtalte kontroller og avklar vedlikehold med revmatolog før eventuell endring.')],
 links:[DMARD_LINK,reviewLink(['boneLoss'],'Avklar bruddforebygging ved langvarig steroidbruk.','boneGuide')],related:['arthritis','boneLoss']});
