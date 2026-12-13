registerReviewSources([
 ["ironGuide","Jernmangelanemi","https://www.legemiddelhandboka.no/blodsykdommer/anemier/jernmangelanemi"],
 ["ibdGuide","Ulcerøs kolitt","https://www.legemiddelhandboka.no/mage-og-tarmsykdommer/inflammatorisk-tarmsykdom/ulceros-kolitt"],
 ["anemiaCkd","KDIGO 2026 · anemi ved kronisk nyresykdom","https://kdigo.org/wp-content/uploads/2026/04/KDIGO-2026-Anemia-in-CKD-Guideline.pdf","KDIGO · januar 2026, full retningslinje"],
 ["constip","Forstoppelse","https://www.helsenorge.no/sykdom/mage-og-tarm/forstoppelse"],
 ["chronicDiarrhea","Langvarig diaré","https://www.helsenorge.no/sykdom/mage-og-tarm/diare/"],
 ["bsgDiarrhea","BSG · utredning av kronisk diaré","https://gut.bmj.com/content/67/8/1380","BSG, Gut · august 2018"],
 ["ulcer","Magesår","https://www.helsenorge.no/sykdom/mage-og-tarm/magesar/"],
 ["ibd","Ulcerøs kolitt","https://www.helsenorge.no/sykdom/mage-og-tarm/ulceros-kolitt"],
 ["crohn","Crohns sykdom","https://www.helsenorge.no/sykdom/mage-og-tarm/crohns-sykdom/"],
 ["cel","Cøliaki","https://www.helsenorge.no/sykdom/matallergi/coliaki/"],
 ["ttg","NG20 · cøliakiprøver","https://www.nice.org.uk/guidance/ng20/chapter/Recommendations"],
 ["iron","Jernmangelanemi","https://www.helsenorge.no/sykdom/blod-og-lymfe/jernmangelanemi"],
 ["b12","Vitamin B12-mangel","https://www.helsenorge.no/sykdom/blod-og-lymfe/vitaminb12-mangel/","Oppdatert 17.08.2026"],
 ["fol","Folatmangel","https://www.legemiddelhandboka.no/blodsykdommer/anemier/megaloblastisk-anemi/folatmangel"],
 ["acd","Anemi ved kronisk nyresvikt","https://www.legemiddelhandboka.no/blodsykdommer/anemier/anemi-av-andre-arsaker/anemi-ved-kronisk-nyresvikt"],
 ["hemo","Anemi ved kronisk sykdom","https://www.legemiddelhandboka.no/blodsykdommer/anemier/anemi-av-andre-arsaker/anemi-ved-kroniske-sykdommer"]
]);

const BOWEL_AREA='Mage og tarm',BLOOD_AREA='Blod og mangeltilstander';
const GI_RISK=reviewLink(['af','coronary','vte','stroke','arthrosis','pain'],'Avklar faktisk bruk av NSAID, platehemmere og antikoagulantia ved mulig blødning. Avklar også indikasjon for magebeskyttelse.','ulcer','nsaid','giNo');
const BOWEL_FLUID=reviewLink(['hf','ckd'],'Avtal væskeinntak individuelt. Ved væsketap kontroller elektrolytter og nyrefunksjon, og avklar plan for legemidlene.','ckNo','hf');
const STOOL_FIELDS=[reviewNumber('bowelDaily','Avføringer per døgn'),reviewNumber('fecalCal','Kalprotektin i avføring (µg/g)'),'hb','crp','albumin'];
const GI_ALARM='Ved mulig pågående blødning, svart avføring, blodig oppkast eller plutselig sterk magesmerte kreves akutt vurdering. Ring 113 ved alvorlig påvirkning.';
function ulcerGuard(c,add){
 const serious=c.has(['K25.0','K25.1','K25.2','K25.4','K25.5','K25.6','K26.0','K26.1','K26.2','K26.4','K26.5','K26.6','K27.0','K27.1','K27.2','K27.4','K27.5','K27.6'])||c.diagnoses.some(d=>d.system==='ICPC-2'&&['D85','D86'].includes(d.code)&&/blød|perfor/i.test(d.text.replace(/uten blødning eller perforasjon/i,'')));
 if(!['clear'].includes(c.p.giWarning)||serious&&c.p.ulcerSituation!=='post'){
  add('Avklar komplikasjoner',GI_ALARM+' Kontroller om koden gjelder en tidligere komplikasjon og vurder øvrige alarmsymptomer.',['ulcer','giNo']);return true;
 }
}
registerReview({area:BOWEL_AREA,id:'constipation',title:'Obstipasjon',icd:['K59.0'],icpc:['D12'],terms:{D12:/^(obstipasjon|forstoppelse|treg mage)$/i},
 fields:[reviewNumber('bowelWeekly','Avføringer per uke'),'tsh','ca'],shared:REVIEW_RENAL,refs:['constip','painNo'],
 goal:'Avtal mål for regelmessig myk avføring uten smerte. Følg konsistens, tømming og behov for redningsbehandling.',
 boundary:'Ny forstoppelse, blod, vekttap eller tegn på obstruksjon må avklares før rutinetiltak. TSH og kalsium er aktuelle ved mistanke om sekundær årsak.',
 branches:[reviewBranch('usual','Langvarig, uten alarmsymptomer','Tilpass aktivitet, væske og fiber. Vurder osmotisk middel som makrogol eller laktulose ved behov.'),
 reviewBranch('drug','Mulig legemiddelutløst','Avklar faktisk bruk av opioider, jerntilskudd og antikolinerge midler. Kontroller laksantiaplan ved opioider.')],
 links:[BOWEL_FLUID,reviewLink(['hypothyroid','parkinson','bladder'],'Vurder stoffskifte, motilitet og antikolinerg belastning før opptrapping.','hypo','constip')],related:['hypothyroid']});
registerReview({area:BOWEL_AREA,id:'diarrhea',title:'Kronisk diaré',icd:['K59.1'],icpc:['D11'],terms:{D11:/^(diaré|diaré funksjonell)$/i},
 fields:[...STOOL_FIELDS,reviewNumber('diarrheaWeeks','Varighet (uker)'),'ferr'],shared:['weight',...REVIEW_RENAL,'sodium','potassium'],refs:['chronicDiarrhea','bsgDiarrhea'],
 goal:'Følg varighet, nattlige symptomer, avføringsmønster, vekt og væskebalanse. Avklar legemidler, cøliaki og betennelse.',
 boundary:'D11 er et symptom. Bekreft langvarig forløp før bruk. Blod, vekttap eller betydelig dehydrering krever rask avklaring.',
 check(c,add){if(targetNumber(c.p.diarrheaWeeks)===null||targetNumber(c.p.diarrheaWeeks)<4){add('Avklar varighet','Dette oppslaget er avgrenset til minst fire uker. Kortere eller ukjent forløp krever annen vurdering.',['bsgDiarrhea']);return true;}},
 branches:[reviewBranch('inflammation','Mulig organisk sykdom','Avklar avføringsprøver, infeksjon, kalprotektin og behov for endoskopi før symptomdempende behandling.'),
 reviewBranch('functional','Avklart funksjonell diaré','Avtal kosttiltak og målrettet symptomlindring etter utredning. Revurder ved endrede symptomer.')],
 links:[BOWEL_FLUID,AB_DIABETES],related:['ibd','celiac']});
const HP_FIELDS=[...UPPER_GI_FIELDS,DYSPEPSIA_GROUP.fields.find(([k])=>k==='hpTest')];
registerReview({area:BOWEL_AREA,id:'ulcer',title:'Ulcus i magesekk eller tolvfingertarm',icd:['K25','K26','K27'],icpc:['D85','D86'],terms:{D86:/^(?!.*gastroje).*(magesår|ventrikkelsår|ulcus ventriculi|sår .*magesekk)/i},
 fields:[...HP_FIELDS,'ferr'],refs:['ulcer','stomach','giNo','abHP'],check:ulcerGuard,goal:'Avklar årsak, tilheling, blødning og kontroll etter behandling. Kontroller plan for gastroskopi ved ventrikkelsår.',boundary:GI_ALARM,
 branches:[reviewBranch('uncomplicated','Ukomplisert ulcus','Avklar syrehemming med PPI, H. pylori-status og behov for eradikasjon ved aktiv infeksjon.'),
 reviewBranch('drug','NSAID-relatert sår','Revurder behov for NSAID og avklar syrehemming med forskriver. Kontroller samtidig H. pylori.'),
 reviewBranch('post','Stabil etter behandlet komplikasjon','Kontroller epikrise, varighet av PPI, oppfølgingsundersøkelse og avtalt plan for eventuell antitrombotisk behandling.')],
 links:[GI_RISK],related:['hpylori','dyspepsia']});
registerInfection({area:BOWEL_AREA,id:'hpylori',title:'Helicobacter pylori',icd:['B98.0'],icpc:['A78'],terms:{A78:/^Helicobacter pylori/i},fields:HP_FIELDS,check:ulcerGuard,
 goal:'Dokumenter testmetode og behandlingsindikasjon. Avtal kontroll av eradikasjon og avklar PPI-pause med lege før ny prøve.',
 boundary:'En kode alene bekrefter ikke aktiv infeksjon. Kontroller prøvesvar, indikasjon, tidligere kurer og allergier før antibiotika.',
 branches:[reviewBranch('first','Bekreftet ulcus og aktiv infeksjon, første kur','Ved påvist ulcus og aktiv infeksjon avklar eradikasjon med lege.'),
 reviewBranch('test','Positiv prøve uten avklart indikasjon','Unngå rutinemessig behandling av alle positive prøver. Avklar alarmsymptomer og behov for gastroskopi.'),
 reviewBranch('failed','Tidligere behandling eller terapisvikt','Avklar testtidspunkt, etterlevelse og resistens med spesialist før ny kur.')],
 links:[GI_RISK],related:['ulcer','dyspepsia']});
registerReview({area:BOWEL_AREA,id:'ibd',title:'Inflammatorisk tarmsykdom',icd:['K50','K51'],icpc:['D94'],terms:{D94:/crohn|ulcerøs kolitt/i},
 fields:[...STOOL_FIELDS,'ferr','b12'],shared:['weight','sodium','potassium'],refs:['ibd','crohn','ibdGuide','bsgDiarrhea'],
 goal:'Sikt mot vedvarende remisjon. Følg blod i avføring, smerter, vekt, anemi og betennelsesmarkører. Skill induksjon fra vedlikehold.',
 boundary:'Avklar alvorlighetsgrad, lokalisasjon og infeksjon. Hyppig blodig diaré med allmennpåvirkning krever rask vurdering.',
 branches:[reviewBranch('uc','Mild til moderat ulcerøs kolitt','Vurder mesalazin lokalt eller peroralt etter utbredelse. Avklar vedlikehold etter respons.',['K51']),
 reviewBranch('crohn','Crohns sykdom','Spesialist tilpasser induksjon og immunmodulerende eller biologisk vedlikehold til lokalisasjon og komplikasjoner.',['K50']),
 reviewBranch('severe','Alvorlig oppbluss','Avklar straks behov for sykehus, prøver og væskebehandling.')],
 urgent:{severe:'Rask legevurdering ved alvorlig oppbluss. Avklar infeksjon og behov for innleggelse.'},
 links:[BOWEL_FLUID,reviewLink(['boneLoss','diabetes'],'Ved systemisk steroidbehandling vurder glukose og bruddrisiko.','steroidDm','boneGuide')],related:['diarrhea','ironDef']});
registerReview({area:BOWEL_AREA,id:'celiac',title:'Cøliaki',icd:['K90.0'],icpc:['D99'],terms:{D99:/^cøliaki/i},
 fields:[reviewSelect('ttgIgA','IgA mot vevstransglutaminase',['pos','Positiv'],['neg','Negativ'],['weak','Svakt positiv']),reviewNumber('totalIgA','Total IgA (g/L)'),'hb','ferr','fol','b12','vitD'],shared:['weight'],refs:['cel','ttg'],
 goal:'Følg symptomer, ernæring, antistoffer og dokumentert mangel. Ved IgA-mangel må annen serologi vurderes.',
 boundary:'Avklar om diagnosen er ferdig utredet før kostendring.',
 branches:[reviewBranch('testing','Utredning pågår','Ikke start glutenfri kost før utredningen er fullført. Kontroller gluteninntak, total IgA, serologi og henvisning.'),
 reviewBranch('confirmed','Bekreftet cøliaki','Glutenfri kost livet ut med kostveiledning. Ved vedvarende symptomer avklar eksponering og andre årsaker.')],
 links:[reviewLink(['boneLoss','ironDef','vitaminDef'],'Kontroller opptak, jern- og vitaminstatus og behov for bruddforebygging.','cel','boneGuide')],related:['ironDef','vitaminDef']});
const ANEMIA_FIELDS=['hb',reviewNumber('mcv','MCV (fL)'),'ferr',reviewNumber('tsat','Transferrinmetning (%)',100),'crp'];
registerReview({area:BLOOD_AREA,id:'ironDef',title:'Jernmangel og anemi',icd:['E61.1','D50','D64.9'],icpc:['B80','B82'],terms:{B80:/jernmangel|hypokrom anemi/i,B82:/^anemi IKA$/i},
 fields:[...ANEMIA_FIELDS,'b12','fol'],shared:REVIEW_RENAL,refs:['iron','ferr','ironGuide'],goal:'Avklar årsak, blødning og opptak. Følg Hb, jernlagre, toleranse og symptomendring.',
 boundary:'Lav Hb alene dokumenterer ikke jernmangel. Inflammasjon kan påvirke ferritin.',
 branches:[reviewBranch('unclear','Uavklart anemi','Vurder MCV, ferritin, transferrinmetning, CRP, B12, folat og nyrefunksjon før substitusjon.'),
 reviewBranch('iron','Bekreftet jernmangel med eller uten anemi','Vurder peroralt jern og plan for kontroll. Ved intoleranse, redusert opptak eller utilstrekkelig respons vurder annen administrasjon etter årsaksutredning.')],
 links:[GI_RISK,reviewLink(['ckd','hf','ibd'],'Jernstatus og behandling må vurderes etter sykdomsspesifikke kriterier ved hjertesvikt, nyresykdom eller betennelse.','hf','ckMonitor','hemo')],related:['vitaminDef','chronicAnemia']});
registerReview({area:BLOOD_AREA,id:'vitaminDef',title:'B12- og folatmangel',icd:['D51','D52'],icpc:['B81','T91'],terms:{B81:/b12|folsyre|folinsyre|pernisiøs/i,T91:/b12|folsyre|folatmangel/i},
 fields:['hb',ANEMIA_FIELDS[1],'b12','fol',reviewNumber('mma','Metylmalonsyre (µmol/L)')],shared:REVIEW_RENAL,refs:['b12','fol','mhB12'],
 goal:'Følg hematologisk respons, sensibilitet og funksjon. Avklar kost, malabsorpsjon og behov for langvarig substitusjon.',
 boundary:'Avklar B12-mangel før folat alene. Nevrologiske symptomer krever rask vurdering.',
 branches:[reviewBranch('b12','B12-mangel','Velg peroral behandling eller injeksjoner ut fra årsak, symptomer og opptak.',['D51']),
 reviewBranch('fol','Folatmangel','Vurder folsyre ved dokumentert mangel etter avklaring av samtidig B12-mangel.',['D52']),
 reviewBranch('both','Kombinert mangel','Sikre B12-behandling ved samtidig folatsubstitusjon og avklar felles årsak.')],
 links:[reviewLink(['ckd'],'Redusert nyrefunksjon kan påvirke MMA. Vurder svaret i sammenheng med symptomer og øvrige prøver.','mhB12')],related:['celiac','ironDef']});
registerReview({area:BLOOD_AREA,id:'chronicAnemia',title:'Anemi ved kronisk sykdom',icd:['D63.8'],
 fields:[...ANEMIA_FIELDS,'b12','fol'],shared:REVIEW_RENAL,refs:['hemo','acd','anemiaCkd','ckMonitor'],
 goal:'Følg symptomer og Hb-utvikling. Se jernlagre og tilgjengelig jern i sammenheng med CRP og nyrefunksjon.',
 boundary:'Kronisk sykdom utelukker ikke blodtap, mangel eller annen årsak.',
 branches:[reviewBranch('inflammation','Inflammatorisk sykdom','Prioriter behandling av grunnsykdommen. Avklar samtidig absolutt jernmangel før jerntilskudd.'),
 reviewBranch('kidney','Avklart nyreassosiert anemi','Avklar jernstatus og andre årsaker før nyrelege vurderer jernbehandling eller erytropoesestimulerende behandling.')],
 links:[GI_RISK],related:['ckd','ironDef']});
