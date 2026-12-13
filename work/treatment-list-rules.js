/* Additional patient-only comparisons. The indication is never inferred from ATC.
 * A plan is required where the diagnosis alone cannot show that treatment is current. */
registerReviewSources([
 ["hbEntecavir","Baraclude · hepatitt B","https://www.felleskatalogen.no/medisin/baraclude-bristol-myers-squibb-546699"],
 ["hbTenofovir","Vemlidy · hepatitt B","https://www.felleskatalogen.no/medisin/vemlidy-abacus-medicine-681234"],
 ["mirenaBleed","Mirena · idiopatisk menoragi","https://www.felleskatalogen.no/medisin/mirena-bayer-ab-561575"],
 ["romoso","Evenity · indikasjon","https://www.felleskatalogen.no/medisin/evenity-ucb-675340"],
 ["leflu","Arava · revmatoid artritt og psoriasisartritt","https://www.felleskatalogen.no/medisin/arava-sanofi-aventis-546425"],
 ["proliaBone","Prolia · indikasjon og styrke","https://www.felleskatalogen.no/ir/medisin/prolia-amgen-567426"],
 ["estrIud","Jaydess · bruksbegrensning","https://www.felleskatalogen.no/medisin/jaydess-bayer-ab-581310"],
 ["macrogel","Movicol · indikasjoner","https://www.felleskatalogen.no/medisin/movicol-norgine-561677"],
 ["plaqueSkin","Plakkpsoriasis · lokalbehandling","https://www.helse-stavanger.no/behandlinger/psoriasis-vulgaris-plakkpsoriasis/"],
 ["ucInduction","NG130 · ulcerøs kolitt","https://www.nice.org.uk/guidance/ng130/chapter/recommendations"],
 ["sgKidney","Jardiance · nyrefunksjon og væskestatus","https://www.felleskatalogen.no/medisin/jardiance-boehringer-ingelheim-590471"],
 ["hfSglt","ESC 2026 · SGLT2 og hjertesvikt, side 51","https://dam-assets.escardio.org/download/b2e587389baa11f185de06bdfb3e4be9#page=51"],
 ["b12Adult","Vitamin B12-mangel hos voksne","https://www.legeforeningen.no/contentassets/032228f21383459987f94f80615ea957/retningslinjer-vitamin-b12-endelig-en-14_03_22.docx.pdf#page=1"],
 ['weightSema','Wegovy · preparatomtale','https://www.felleskatalogen.no/medisin/wegovy-novo-nordisk-721953'],
 ['weightLira','Saxenda · preparatomtale','https://www.felleskatalogen.no/medisin/saxenda-novo-nordisk-658699'],
 ['opioidBowel','Legeforeningen · STOPP L2 ved fast opioidbruk','https://www.legeforeningen.no/contentassets/870420284b7d4cb98100191ff93e7983/210701-stopp-start-versjon-3_norsk_clean-copy.pdf#page=9','STOPP v3 · L2, eldre'],
 ['ascitesRx','Ascites ved levercirrhose','https://www.legemiddelhandboka.no/extended/mage-og-tarmsykdommer/leversykdommer/avanserte-leversykdommer/ascites-forarsaket-av-levercirrhose']
]);

const EXTRA_LIST_RULES=(()=>{
 const oral=p=>(!/vaginal|rektal|inhal/i.test(p.form)&&LAB_ORAL.test(p.form))||/^(mikstur|smeltetablett|sublingvaltablett|sirup|granulat|pulver til mikstur|dråper, oppløsning til oral)/i.test(p.form);
 const injection=p=>/^(depot)?(injeksjon|infusjon)/i.test(p.form);
 const systemic=p=>oral(p)||injection(p);
 const skin=p=>/^(krem|salve|gel|liniment|skum|kutan)/i.test(p.form);
 const fixed=m=>m.schedule==='Fast';
 const periodic=m=>fixed(m)||m.schedule?.startsWith('Ukentlig');
 const course=m=>fixed(m)||m.schedule==='Kur';
 const rescue=m=>fixed(m)||m.schedule==='Ved behov';
 const current=(list,pattern,route=oral)=>list.medicines.some(r=>r.used&&fixed(r.m)&&route(r.product)&&pattern.test(r.product.atc));
 const infection=c=>['uti','pneumonia','skinInfection','airInfection','neutropenia','septic'].some(id=>c.active.has(id));
 const immuneRisk=c=>infection(c)||c.active.has('transplant')||c.active.has('oncology')||c.active.has('cirrhosis');
 const neuroRisk=c=>c.active.has('parkinson')||c.active.has('dementia');
 const mentalRisk=c=>c.active.has('psychosis')||c.active.has('bipolar')||mentalCaseBoundary(c,()=>{});
 const dmard={title:'Sykdomsmodifiserende behandling (DMARD)',pattern:/^(L04(AX03|AK01|AB0[12456]|AC0[37]|AF0[1-4]|AA24)|P01BA02|A07EC01)$/,related:/^(L04|L01|P01BA|A07E)/,route:systemic,schedule:periodic,
  advice:'Avklar revmatologens plan, ukedag ved metotreksat og eventuell infusjon eller pause. Sjekk infeksjon og kontrollprøver.'};
 const protection={title:'Syrehemming med protonpumpehemmer',pattern:/^A02BC/,related:/^(A02B|M01AE52|M01AB55)/,route:oral,schedule:course,
  advice:'Kontroller varighet, gastrobeskyttelse og kombinasjonspreparater. Avklar blødning og behov for fortsatt NSAID med forskriver.'};
 const antidepressant={title:'Antidepressiv behandling',pattern:/^N06A(?!X0[12])/,related:/^N06[AC]/,route:oral,
  advice:'Avklar aktuell indikasjon, effekt, bytte eller avtalt nedtrapping. Andre bruksområder er mulige.'};
 const ab={title:'Systemisk antibiotikakur',pattern:/^J01(?!XX05)/,infectionCourse:true,related:/^(J01|A02BD|P01AB)/,route:systemic,schedule:course,
  plan:'Antibiotikakur for denne infeksjonen skal pågå nå',
  advice:'Avklar kur, behandlingssted og stoppdato, også behandling gitt utenfor listen. Et treff bekrefter ikke rett middel eller at kuren gjelder denne infeksjonen.'};
 const psychotic=/^N05A(?!N|D08|B04)/;
 return {
  liverCare:{choices:['viral'],refs:['liverTests','hbEntecavir','hbTenofovir'],title:'Antiviral behandling ved kronisk hepatitt B',
   plan:'Spesialist har avtalt pågående entekavir eller tenofovir mot kronisk hepatitt B',
   pattern:/^J05AF(07|10|13)$/,related:/^J05/,route:oral,
   when:c=>c.has(['B18.1'])&&!c.has(['K76.0','B20','B21','B22','B23','B24','Z21'])&&!c.active.has('oncology')&&!c.active.has('cirrhosis'),
   advice:'Avklar preparat, spesialistplan, nyrefunksjon, annen indikasjon og mulig avbrudd med behandlende team. Diagnosekoden alene angir ikke behandlingsbehov.'},
  heavyPeriods:{choices:['regular'],refs:['heavyPeriod','mirenaBleed'],title:'Mirena ved utredede kraftige blødninger',
   plan:'Mirena er lagt inn mot kraftige menstruasjonsblødninger og skal fortsatt sitte inne',
   pattern:/^G02BA03$/,related:/^G02BA/,route:p=>/^intrauterin/i.test(p.form)&&/^Mirena\b/i.test(p.name),schedule:periodic,
   when:c=>c.p.sex==='female'&&c.p.uterus!=='absent'&&c.has(['N92.0'])&&!c.has(['N92.1'])&&!c.active.has('contraception'),
   advice:'Kontroller innsettingsdato og type spiral i journalen. Innlegg kan være dokumentert utenfor legemiddellisten. Et manglende listetreff sier ikke om spiralen er fjernet.'},
  erection:{choices:['medicine'],refs:['ed','nitr'],title:'Sildenafil ved erektil dysfunksjon',
   plan:'Sildenafil er avtalt som behovsbehandling av erektil dysfunksjon',
   pattern:/^G04BE03$/,related:/^G04BE/,schedule:m=>m.schedule==='Ved behov',
   route:p=>(oral(p)||/^Munnsmeltende film/i.test(p.form))&&!/^Revatio\b/i.test(p.name),
   when:(c,l)=>c.p.sex==='male'&&c.p.nitrateUse==='no'&&!c.coronary&&!c.hf&&!c.active.has('orthostatic')&&!c.active.has('prostate')&&
    !c.vascular&&!c.active.has('syncope')&&!c.active.has('stroke')&&
    !l.medicines.some(r=>!r.product||r.codes.some(k=>/^(C01DA|C01DX16|C02KX05)/.test(k))),
   advice:'Avklar bruk ved behov, også reseptfrie kjøp, og kontroller hjerterisiko, blodtrykk og interaksjoner. Bekreft særlig at nitrater og riociguat ikke brukes.'},
  chronicAnemia:{choices:['kidney'],refs:['anemiaCkd','acd'],title:'Erytropoesestimulerende behandling (ESA)',
   plan:'Nyrelege har avtalt pågående ESA-behandling for nyreanemi',
   pattern:/^B03XA0[123]$/,related:/^B03XA/,route:injection,schedule:periodic,
   when:c=>c.active.has('ckd')&&c.p.ckdPhase==='stable'&&!c.active.has('oncology')&&!c.active.has('ironDef'),
   advice:'Bekreft siste injeksjon, behandlingssted og avtalt pause med nyreteamet. En enkelt Hb-verdi avgjør ikke behandlingen.'},
  dryEye:{choices:['known','persistent'],refs:['dry'],title:'Tåreerstatning i øyet',pattern:/^S01XA20$/,related:/^S01X/,
   route:p=>/^øye/i.test(p.form),schedule:rescue,plan:'Pågående behandling med tåreerstatning',
   when:c=>['daily','sometimes'].includes(c.p.eyeIrritation),
   advice:'Spør om reseptfrie produkter og medisinsk utstyr som ikke finnes i legemiddellisten. Sjekk dryppeteknikk og effekt.'},
  obesity:{choices:['more'],refs:['obNICE','weightSema','weightLira'],title:'Avtalt Wegovy eller Saxenda',
   plan:'Wegovy eller Saxenda er avtalt og skal være i bruk nå',pattern:/^A10BJ0[26]$/,related:/^(A10BJ|A10BX16|A08)/,
   route:p=>injection(p)&&/^(Wegovy|Saxenda)\b/i.test(p.name),schedule:periodic,
   when:c=>!c.type1&&!c.active.has('weightLoss')&&!c.active.has('appetite')&&!c.active.has('dehydration'),
   advice:'Kontroller produkt, behandlingsmål, bruk og eventuell pause. Et annet preparat med samme virkestoff bekrefter ikke den avtalte behandlingen.'},
  arthrosis:{...protection,field:'jointState',choices:['stable','severe'],refs:['oaGuide'],
   when:(c,l)=>current(l,/^M01A[BCEGH]/)&&!c.active.has('ulcer')&&!c.active.has('dysphagia')},
  constipation:{choices:['drug'],refs:['opioidBowel','macrogel','constip'],title:'Laksantia ved fast opioidbruk',pattern:/^A06A(B0[27]|D1[125]|D65|H0[35]|X05)$/,related:/^A06/,
   route:p=>p.atc==='A06AD65'?/^Movicol\b/i.test(p.name)&&/^pulver til mikstur/i.test(p.form):oral(p),
   when:(c,l)=>c.age>=65&&!c.active.has('diarrhea')&&!c.active.has('gastroenteritis')&&current(l,/^N02A/,p=>systemic(p)||/^Depotplaster/i.test(p.form)),
   advice:'Kontroller avføringsplan, reseptfrie midler og mulig tarmobstruksjon. Avklar årsak og individuell tilpasning.'},
  ulcer:{...protection,choices:['uncomplicated','drug'],refs:['stomach','ulcer'],
   when:c=>!ulcerGuard(c,()=>{})&&!c.active.has('dysphagia')&&!c.active.has('hpylori'),
   advice:'Avklar tilhelingsperiode, H. pylori, bruk av NSAID og avtalt stopptid. Ferdigbehandlet ulcus betyr ikke behov for fast PPI.'},
  boneLoss:{choices:['fracture','long'],refs:['boneNor','boneGuide','proliaBone','romoso'],title:'Bruddforebyggende legemiddel',pattern:/^(M05B(A0[4678]|B|X0[46])|H05AA02)/,related:/^(M05|H05A|G03XC)/,schedule:periodic,
   route:p=>systemic(p)&&(p.atc!=='M05BX04'||/^Prolia\b/i.test(p.name))&&(p.atc!=='M05BA08'||/^Aclasta\b/i.test(p.name)),
   when:c=>!c.renal&&!c.active.has('oncology')&&c.age>=50&&(c.p.boneLossSituation==='long'||c.has(['M80'])),
   advice:'Kontroller dato for siste injeksjon eller infusjon, eventuell planlagt pause, sekundære årsaker og videre bruddforebygging.'},
  rheumatoid:{...dmard,choices:['early','persistent'],refs:['raGoal','leflu','ra','mtx'],when:c=>!immuneRisk(c)&&!c.active.has('arthritis')},
  arthritis:{...dmard,choices:['peripheral'],refs:['spaGuide','leflu','psa'],plan:'Revmatolog har avtalt pågående DMARD ved perifer sykdom',
   when:c=>c.has(['M07','L40.5'])&&!c.has(['M45'])&&!immuneRisk(c)&&!c.active.has('rheumatoid')},
  ibd:{choices:['uc'],refs:['ibdGuide','ucInduction','ibd'],title:'5-ASA ved mild til moderat ulcerøs kolitt',pattern:/^A07EC/,related:/^(A07E|L04|H02AB)/,
   route:p=>oral(p)||/^(rektal|stikkpille)/i.test(p.form),schedule:course,
   when:c=>c.has(['K51'])&&!c.has(['K50'])&&!c.active.has('gastroenteritis'),
   advice:'Avklar utbredelse, rektal behandling, intoleranse og eventuell annen spesialistbehandling.'},
  dementia:{choices:['alzheimer'],refs:['dem'],title:'Kolinesterasehemmer ved mild til moderat Alzheimers sykdom',pattern:/^N06DA0[234]$/,related:/^N06D/,
   route:p=>oral(p)||/^Depotplaster/i.test(p.form),
   when:c=>c.has(['F00','G30'])&&!c.has(['F01','F02','F03'])&&!c.active.has('parkinson')&&c.p.dailyFunction!=='acute',
   advice:'Avklar nytte, puls, fall, vekttap og om behandlingen er prøvd, avsluttet eller fravalgt. Sjekk også plaster.'},
  psychosis:{choices:['stable'],refs:['psych'],title:'Antipsykotisk vedlikeholdsbehandling',pattern:psychotic,related:/^N05A/,route:p=>oral(p)||/^Depotinjeksjon/i.test(p.form),schedule:periodic,
   when:c=>c.has(['F20'])&&!c.has(['F22','F23','F25','F29'])&&!neuroRisk(c)&&!c.active.has('bipolar'),
   advice:'Avklar dokumentert nytte, bivirkninger, siste depotinjeksjon, avtalt nedtrapping og oppfølging hos spesialist.'},
  adhd:{choices:['follow'],refs:['adhd','adhdRisk'],title:'Legemiddel ved pågående ADHD-behandling',pattern:/^(N06BA(01|02|04|09|12)|C02AC02)$/,related:/^N06BA/,
   when:c=>!(c.active.has('bipolar')&&c.p.bipolarSituation==='mania')&&!(c.active.has('psychosis')&&c.p.psychosisSituation!=='stable'),
   advice:'Bekreft faktisk medisinering, planlagte pauser og spesialistens plan. Kontroller puls, blodtrykk og samtidig hjertesykdom.'},
  neuralgia:{choices:['faceFollow'],refs:['facePain','tn','carbaNo'],title:'Behandling ved trigeminusnevralgi',pattern:/^N03AF0[12]$/,related:/^(N03|N06A|M03B)/,
   when:c=>hasFacePain(c)&&!c.active.has('sodiumLow')&&!c.active.has('epilepsy'),
   advice:'Avklar karbamazepin eller okskarbazepin, annen behandling eller symptomfri periode. Kontroller natrium og interaksjoner.'},
  hives:{choices:['chronic'],refs:['urt'],title:'Annengenerasjons antihistamin',pattern:/^R06(AE0[79]|AX(13|22|26|27|28|29))$/,related:/^(R06|R03DX05|L04)/,
   when:c=>c.p.angioSigns==='skin'&&targetNumber(c.p.hiveDays)>0&&!measurementError('hiveDays')&&!c.active.has('anaphylaxis'),
   advice:'Avklar daglig bruk, reseptfrie midler, symptomkontroll og eventuell spesialistbehandling.'},
  anaphylaxis:{choices:['past'],refs:['ana'],title:'Avtalt adrenalinpenn',pattern:/^C01CA24$/,related:/^C01CA24/,schedule:rescue,
   route:p=>injection(p)&&/^(epipen|jext)\b/i.test(p.name),when:c=>c.p.adrenalinePlan==='trained',
   advice:'Opplysningene tilsier at penn skal være tilgjengelig. Bekreft preparat, tilgjengelighet, utløpsdato og opplæring. Annen adrenalinform må avklares.'},
  menopause:{choices:['systemic'],refs:['menoGuide','estrIud'],title:'Beskyttelse av livmorslimhinnen ved systemisk østrogen',pattern:/^(G03DA04|G03DB01|G03F)/,related:/^(G02BA|G03[ADX])/,
   route:p=>oral(p)||/^depotplaster/i.test(p.form),schedule:periodic,
   when:(c,l)=>c.p.sex==='female'&&c.p.uterus==='present'&&current(l,/^G03CA03$/,p=>oral(p)||/^(depotplaster|gel|transdermal)/i.test(p.form)),
   advice:'Kontroller gestagen eller progesteron, kombinasjonspreparat, syklisk behandling og hormonspiral med produktnavn og innsettingsdato. Spiral alene må avklares. Lokal østrogenbehandling alene utløser ikke kontrollen.'},
  transplant:{choices:['renal'],refs:['renalTx','tacro'],title:'Immunsuppresjon etter nyretransplantasjon',pattern:/^L04(AD0[12]|AA06|AH0[12]|AX01)$/,related:/^(L04|H02AB)/,route:systemic,
   when:c=>c.has(['Z94.0'])&&!c.has(['Z94.1','Z94.2','Z94.4','T86'])&&!infection(c),
   advice:'Avklar faktisk regime og siste doser straks med transplantasjonsteamet ved mulig avbrudd. Ett treff dokumenterer ikke et komplett regime.'},
  depression:{...antidepressant,field:'moodPhase',choices:['moderate','severe','remission'],refs:['ngDep'],
   plan:'Antidepressiv behandling er avtalt og skal pågå nå',
   when:c=>c.p.moodRisk==='reviewed'&&!mentalRisk(c)&&!c.has(['F32.3','F33.3'])&&
    (c.p.moodPhase==='remission'||!c.has(['F32.0','F33.0','F33.4'])&&!(c.p.moodPhase==='moderate'?c.has(['F32.2','F33.2']):c.has(['F32.1','F33.1'])))},
  anxiety:{...antidepressant,field:'anxType',choices:['general','panic'],refs:['ngAnx'],title:'Avtalt SSRI ved angst',
   pattern:/^N06AB/,related:/^N06A/,plan:'Pågående SSRI for generalisert angst eller panikklidelse',
   when:c=>c.p.anxImpact==='marked'&&!mentalRisk(c)&&!c.has(['F40','F41.2'])&&(c.p.anxType==='panic'?c.has(['F41.0'])&&!c.has(['F41.1']):c.has(['F41.1'])&&!c.has(['F41.0']))},
  pain:{field:'painType',choices:['diabetic'],refs:['nerve'],plan:'Pågående legemiddelbehandling for smertefull diabetisk nevropati',
   title:'Legemidler ved smertefull diabetisk nevropati',pattern:/^(N06AA09|N06AX21|N02BF0[12]|N03AX(12|16))$/,related:/^(N06A|N03|N02|N01BB|M02AB)/,
   when:c=>c.dm&&!c.unclearType&&c.has(['G63.2'])&&!c.has(['M79.7','M54.4','M54.5'])&&!c.active.has('epilepsy'),
   advice:'Avklar behandling mot nevropatisk smerte, også lokale alternativer. Kontroller nyrefunksjon, fallrisiko og andre indikasjoner.'},
  vte:{choices:['provoked','recurrent'],refs:['vteGuide','vte'],title:'Antikoagulasjon ved DVT eller lungeemboli',
   plan:'Bekreftet proksimal DVT eller lungeemboli i aktiv antikoagulasjonsperiode',
   pattern:/^B01(AA|AE07|AF0[123]|AB0[45]|AX05)/,related:/^B01(A[AEBF]|AX)/,route:systemic,schedule:course,
   when:c=>c.has(['I26','I80.1','I80.2'])&&!c.has(['I60','I61','I62'])&&!c.active.has('oncology')&&!c.active.has('cirrhosis')&&!c.active.has('neutropenia')&&!c.p.liver&&(!c.af||c.p.afBleed==='none'),
   advice:'Bekreft behandlingsperiode, dose, blødning og annen indikasjon. Profylaksedose og platehemmer dokumenterer ikke behandling av venøs tromboembolisme.'},
  hyperthyroid:{choices:['graves'],refs:['thyHigh','thy'],plan:'Pågående tyreostatikakur ved Graves sykdom',
   title:'Tyreostatikum',pattern:/^H03B[AB]/,related:/^H03B/,schedule:course,
   when:c=>c.has(['E05.0'])&&!c.has(['E05.1','E05.2','E05.3','E05.4'])&&!c.active.has('hypothyroid')&&!c.active.has('neutropenia'),
   advice:'Avklar behandlingsperiode, pause og eventuell overgang til radiojod eller kirurgi med lege.'},
  bipolar:{choices:['stable'],refs:['nt','lit'],title:'Litium ved avtalt vedlikehold',pattern:/^N05AN01$/,related:/^(N05A|N03)/,
   plan:'Pågående vedlikeholdsbehandling med litium',
   when:c=>!c.renal&&!c.active.has('psychosis')&&!c.has(['F31.0','F31.1','F31.2','F31.6']),
   advice:'Avklar psykiaterens plan, annen vedlikeholdsbehandling, serumprøver, nyrefunksjon og interaksjoner.'},
  dependence:{choices:['opioid'],refs:['lar','overdose'],title:'Substitusjonslegemiddel i LAR',pattern:/^N07BC(01|02|51)$/,related:/^(N07BC|N02A)/,
   plan:'Pågående LAR med buprenorfin eller metadon',route:systemic,schedule:periodic,
   when:c=>c.has(['F11.2'])&&!c.has(['F10.3','F10.4','F19.2']),
   advice:'Bekreft utlevering hos LAR, tidspunkt for siste dose og eventuell depotbehandling. Unngå dobbeltdosering.'},
  migraine:{choices:['without','aura'],refs:['mig','triptan','overuse'],title:'Avtalt triptan ved anfall',pattern:/^N02CC/,related:/^N02C/,
   plan:'Triptan inngår i gjeldende anfallsplan',route:p=>systemic(p)||/^nesespray/i.test(p.form),schedule:rescue,
   when:c=>!c.vascular&&!c.active.has('stroke')&&!c.active.has('pad')&&!c.coronary&&!c.has(['G43.2'])&&(!c.ht||c.p.htCourse==='stable'),
   advice:'Avklar anfallsplan, andre akuttmidler, hjerte- og karsykdom og antall bruksdager. Ingen oppfordring til oppstart.'},
  rhinitis:{choices:['long'],refs:['rh'],title:'Avtalt kortikosteroid i nesen',pattern:/^R01AD/,related:/^R01A/,route:p=>/^nese/i.test(p.form),schedule:course,
   plan:'Regelmessig kortisonnesespray er avtalt nå',advice:'Spør om reseptfri behandling og sesong. Kontroller bruk, teknikk og effekt.'},
  prostate:{choices:['obstruction'],refs:['prostateRx','prostate'],title:'Behandling av plagsomme tømmingssymptomer',pattern:/^G04C/,related:/^(G04|C02CA)/,
   plan:'Pågående alfablokker eller 5-alfa-reduktasehemmer for prostataplager',
   when:c=>c.p.sex==='male'&&!c.active.has('oncology')&&!c.active.has('orthostatic')&&!c.active.has('syncope'),
   advice:'Avklar forskrevet behandling, kirurgi, svimmelhet og ortostase. Avklar straks mistanke om retensjon.'},
  bladder:{choices:['urge'],refs:['bladderGuide'],title:'Avtalt behandling av overaktiv blære',pattern:/^G04BD/,related:/^G04/,
   plan:'Pågående legemiddelbehandling av overaktiv blære',
   when:c=>!c.has(['N39.3'])&&!c.active.has('prostate')&&!c.active.has('glaucoma')&&!c.active.has('dementia')&&!c.active.has('uti'),
   advice:'Kontroller effekt og toleranse, retensjon, blodtrykk og antikolinerg belastning. Blæretrening kan være valgt alene.'},
  eczema:{choices:['flare'],refs:['ecz'],title:'Avtalt lokal steroidbehandling',pattern:/^D07/,related:/^(D11AH|D07)/,route:skin,schedule:course,
   plan:'Pågående lokal steroidkur ved atopisk eksem',
   when:c=>c.has(['L20'])&&!c.active.has('skinInfection'),advice:'Bekreft behandlingssted på huden, reseptfri krem, styrke og stoppdato. Avklar infeksjon.'},
  psoriasis:{choices:['mild'],refs:['plaqueSkin','psa'],title:'Lokalbehandling ved plakkpsoriasis',pattern:/^(D05AX|D07)/,related:/^(D05|L04)/,route:skin,schedule:course,
   plan:'Aktiv lokalbehandling med steroid eller vitamin D-analog',
   when:c=>c.has(['L40.0'])&&!c.active.has('skinInfection'),advice:'Avklar kombinasjonspreparater, behandlingssted og intervaller. Undersøk om lysbehandling er valgt.'},
  acne:{choices:['moderate'],refs:['abS','acne'],title:'Lokalbehandling ved antibiotikakur for akne',pattern:/^D10A(D0[136]|D53|E01|X03)$/,related:/^D10/,route:p=>skin(p)&&p.atc!=='D10AD51',schedule:course,
   plan:'Pågående systemisk antibiotikakur mot moderat akne',
   when:(c,l)=>c.has(['L70.0'])&&!c.has(['L70.1'])&&l.medicines.some(r=>r.used&&course(r.m)&&oral(r.product)&&/^J01AA/.test(r.product.atc)),
   advice:'Sjekk ikke-antibiotisk lokalbehandling, også reseptfrie preparater. Avklar indikasjon og behandlingslengde.'},
  glaucoma:{choices:['open'],refs:['glau','timolol'],title:'Trykksenkende øyedråper',pattern:/^S01E/,related:/^S01E/,route:p=>/^øyedråper/i.test(p.form),
   plan:'Øyelegen har avtalt pågående dråpebehandling',
   when:c=>c.has(['H40.1'])&&!c.has(['H40.2'])&&c.p.eyeIrritation!=='red',
   advice:'Avklar laser eller kirurgi, kombinasjonsdråper og dryppeteknikk. Sjekk astma, KOLS og puls ved betablokker.'},
  cirrhosis:{choices:['fluid'],refs:['ascitesRx','cirGuide'],title:'Avtalt diuretikum ved ascites',pattern:/^C03(DA01|DB01|CA01)$/,related:/^C03/,route:p=>oral(p)&&p.atc!=='C03EA01',
   plan:'Aktiv diuretikabehandling avtalt for ascites',
   when:c=>c.p.ascites==='yes'&&!c.renal&&!c.hf&&!c.active.has('aki')&&!c.active.has('sodiumLow')&&!c.active.has('highPotassium'),
   advice:'Kontroller aktuell pause, tapping, elektrolytter og nyrefunksjon med behandlende team.'},
  arteritis:{choices:['follow'],refs:['giantCell'],title:'Prednisolon i avtalt steroidforløp',pattern:/^H02AB06$/,related:/^(H02|L04)/,
   plan:'Pågående peroral steroidbehandling ved kjempecellearteritt',
   when:c=>!c.active.has('adrenalCare')&&!infection(c),
   advice:'Avklar siste dosering, nedtrappingsplan og steroidbesparende behandling. Nye synssymptomer krever rask vurdering.'},
  uti:{...ab,choices:['upper'],when:c=>c.has(['N10'])&&!c.has(['N30'])&&!c.renal&&c.p.stability==='stable'&&['G1','G2'].includes(renalCategory(c.p.egfr)?.code)},
  pneumonia:{...ab,choices:['cap','hap'],plan:'Bakteriell pneumoni med antibiotikakur som skal pågå nå',
   when:c=>!c.copd||infectionCopdConfirmed(c)},
  skinInfection:{...ab,choices:['erysipelas','cellulitis'],when:c=>!c.has(['L01'])&&(c.p.skinInfectionSituation==='erysipelas'?c.has(['A46'])&&!c.has(['L03']):c.has(['L03'])&&!c.has(['A46']))},
  airInfection:{...ab,choices:['throat','sinus'],plan:'Antibiotikakur er avtalt og pågår ved bakteriell halsbetennelse eller sinusitt',
   when:c=>c.p.airInfectionSituation==='throat'?c.has(['J02','J03'])&&!c.has(['J01']):c.has(['J01'])&&!c.has(['J02','J03'])},
  hpylori:{...ab,choices:['first'],plan:'Pågående eradikasjonskur ved bekreftet ulcus og aktiv H. pylori',
   when:c=>c.p.hpTest==='positive'&&!ulcerGuard(c,()=>{}),
   advice:'Kontroller hele eradikasjonsregimet, inkludert syrehemming, antibiotikakombinasjon, varighet og kontrollprøve. Ett treff bekrefter ikke komplett kur.'}
 };
})();

// Reuse the standard blank/import handling. Missing, invalid or finished plans do not activate a rule.
for(const [id,r] of Object.entries(EXTRA_LIST_RULES)){
 if(r.plan)TREATMENT_CONTEXT_FIELDS[id].push([id+'ListPlan',r.plan,[['active','Bekreftet'],['no','Nei eller avsluttet']]]);
}
function listPlanField(id,key,input){
 const rule=EXTRA_LIST_RULES[id];
 if(!rule?.plan||key!==id+'ListPlan')return input;
 const path=rule.field||id+'Situation';
 const visible=rule.choices.includes(state.profile[path]);
 return '<div data-list-topic="'+esc(id)+'" data-list-plan="'+esc(path)+'"'+(visible?'':' hidden')+'>'+input+'</div>';
}
function changeListPlanContext(target,path){
 const wrapper=target.closest?.('.formgrid')?.querySelector('[data-list-plan]');
 const key=wrapper?.dataset.listPlan;
 if(!key||path!=='profile.'+key||get(path)===target.value)return;
 const plan=wrapper.querySelector('select'),id=wrapper.dataset.listTopic;
 wrapper.hidden=!EXTRA_LIST_RULES[id].choices.includes(target.value);
 // The previous confirmation belongs to a different clinical situation.
 set(plan.dataset.bind,'');
 plan.value='';
}
function extraListCheck(id,c,list,check){
 const rule=EXTRA_LIST_RULES[id];
 if(!rule)return;
 const {p,active}=c,choice=p[rule.field||id+'Situation'];
 if(!rule.choices.includes(choice)||active.has('nursing')||active.has('pregnancy')||p.jointState==='hot'&&active.has('arthrosis')||active.has('transplant')&&id!=='transplant')return;
 const g=REVIEW_GROUPS.find(x=>x.id===id);
 if(g&&reviewChoiceMismatch(g,c,choice))return;
 if(rule.when&&!rule.when(c,list))return;
 let refs=rule.refs;
 if(g?.place){
  const site=p[id+'Place'],ref=infectionGuide(id,choice,site);
  if(!ref||p[id+'Safety']!=='ordinary'||String(p.cave||'').trim()||
   ['transplant','neutropenia','aki','cirrhosis'].some(k=>active.has(k))||
   active.has('oncology')&&p.oncologySituation==='chemo'||
   id==='uti'&&site==='hospital'&&(c.hf||c.dm||active.has('type1')||active.has('prostate'))||
   id==='pneumonia'&&p.saturation&&(measurementError('saturation')||targetNumber(p.saturation)<92))return;
  refs=[ref];
 }
 if(rule.plan&&p[id+'ListPlan']!=='active'){
  if(!p[id+'ListPlan'])list.planQuestion=check(id,refs,rule,true);
  return;
 }
 check(id,refs,rule);
}
