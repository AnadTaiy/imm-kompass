registerReviewSources([
 ["highGlucose","Diabetes ved sykdom","https://www.helsenorge.no/sykdom/diabetes/diabetes-og-andre-sykdommer/"],
 ["abU","UVI i primærhelsetjenesten","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-primaerhelsetjenesten/urinveisinfeksjoner"],
 ["abSurgery","Urologisk kirurgi · antibiotikaprofylakse","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus/antibiotikaprofylakse-ved-kirurgi/urologisk-kirurgi"],
 ["abUH","UVI i sykehus","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus/urinveisinfeksjoner"],
 ["abP","Nedre luftveier i primærhelsetjenesten","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-primaerhelsetjenesten/infeksjoner-i-nedre-luftveier"],
 ["abPH","Samfunnservervet pneumoni i sykehus","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus/luftveisinfeksjoner-nedre/pneumoni-samfunnservervet"],
 ["abHAP","Sykehuservervet pneumoni","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus/luftveisinfeksjoner-nedre/pneumoni-sykehuservervet"],
 ["abS","Hud i primærhelsetjenesten","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-primaerhelsetjenesten/hud-og-blotdelsinfeksjoner"],
 ["abSH","Hud og bløtdeler i sykehus","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus/hud-og-blotdelsinfeksjoner"],
 ["abO","Øvre luftveier i primærhelsetjenesten","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-primaerhelsetjenesten/infeksjoner-i-ovre-luftveier"],
 ["abOH","Øre, nese og hals i sykehus","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus/infeksjoner-i-ore-nese-hals-tann-og-kjeve"],
 ["abL","Nedre luftveier i sykehus","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus/luftveisinfeksjoner-nedre"],
 ["abHP","H. pylori i sykehus","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus/infeksjoner-i-abdomen"],
 ["abSepsis","Sepsis i sykehus","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus/sepsis"],
 ["sepsis","Sepsis og faresignaler","https://www.helsenorge.no/sykdom/infeksjon-og-betennelse/blodforgiftning-sepsis/"]
]);

const AB_PLACE=[['primary','Primærhelsetjenesten'],['hospital','Sykehus']];
const AB_DANGER='Ved mistanke om sepsis eller alvorlig påvirkning trengs øyeblikkelig hjelp. Ring 113 ved livstruende tilstand. Ikke bruk ordinær behandlingsvarighet.';
const AB_FIELDS=['temp','crp','wbc','resp','sat'];
const AB_SITE={
 uti:['abU','abUH'],pneumonia:['abP','abPH'],skinInfection:['abS','abSH'],airInfection:['abO','abOH'],hpylori:['giNo','abHP']
};
function infectionSourceMatches(key,site){
 const url=TREATMENT_OVERVIEW_SOURCES[key].url;
 return !(site==='primary'&&url.includes('/antibiotika-i-sykehus')||site==='hospital'&&url.includes('/antibiotika-i-primaerhelsetjenesten'));
}
function infectionCopdConfirmed(c){
 return ['stable','post'].includes(c.p.copdPhase)||c.p.copdPhase!=='suspected'&&c.has(['J44']);
}
const AB_AIRWAYS=[
 reviewLink(['asthma'],'Vurder om tungpust og hoste skyldes astmaforverring.','asthmaNo'),
 reviewLink(['copd'],'Skill KOLS-forverring fra pneumoni. Bekreftet KOLS påvirker valg ved pneumoni i primærhelsetjenesten.','abP','copdAcute')
];
function infectionGuide(id,choice,site){
 if(!['primary','hospital'].includes(site))return '';
 if(id==='pneumonia'&&choice==='hap')return site==='hospital'?'abHAP':'';
 if(id==='airInfection'&&choice==='bronchitis')return site==='hospital'?'abL':'abP';
 return AB_SITE[id][site==='hospital'?1:0];
}
function registerInfection(spec){
 const refs=AB_SITE[spec.id];
 registerReview({...spec,area:spec.area||'Infeksjoner',place:true,refs:[...refs,...(spec.more||[]),'abSepsis'],
  shared:[...REVIEW_RENAL,...(spec.shared||[])],pulse:spec.id!=='hpylori',
  extra:[[spec.id+'Place','Behandlingssted',AB_PLACE],[spec.id+'Safety','Forløp og vilkår',[
   ['ordinary',spec.id==='uti'?'Ukomplisert, ikke gravid, nyrefunksjon og allergi avklart':'Ukomplisert, allergi og særvilkår kontrollert'],['special','Risikofaktorer, allergi eller komplisert forløp'],['acute','Mistanke om alvorlig infeksjon eller sepsis']]]]
 });
}
function infectionReview(c,add,g,b){
 const id=g.id,site=c.p[id+'Place'],safety=c.p[id+'Safety'],hospital=site==='hospital';
 const refs=AB_SITE[id];
 if(!site)return add('Avklar behandlingssted','Velg primærhelsetjenesten eller sykehus for denne infeksjonen.',refs);
 const ref=infectionGuide(id,b.id,site);
 if(!ref)return add('Avklar behandlingssted','Mulig sykehuservervet pneumoni krever særskilt vurdering. Avklar sykehusets plan og aktuelt behandlingssted.',[]);
 const guide=[ref],label=hospital?'Sykehus':'Primærhelsetjenesten';
 if(id==='uti'&&b.id==='asb')return add(label+' · '+b.label,b.advice,hospital?[ref,'abSurgery']:guide);
 if(id==='hpylori'&&['first','test'].includes(b.id)&&c.p.hpTest!=='positive')return add('Avklar prøvesvar','Valgt situasjon krever en bekreftet positiv prøve. Kontroller testmetode, prøvetidspunkt og eventuell bruk av syrehemmer før vurdering av behandling.',[ref,'gord']);
 if(id==='hpylori'&&b.id==='test')return add(label+' · '+b.label,hospital?'Avklar gastroskopisvar og om H. pylori-gastritt er påvist. Da kan eradikasjon tilbys også uten ulcus. Avklar behandlingen med gastromedisiner.':'Ved dyspepsi og positiv prøve, avklar påvist magesår eller duodenalsår, økt risiko for ulcus eller ventrikkelkreft og henvisning til spesialist.',guide);
 add(label+' · '+b.label,b.advice+(id==='hpylori'&&!hospital?' Følg norsk henvisningspraksis.':'')+' Kontroller prøver, CAVE, nyrefunksjon, tidligere antibiotika, resistens og lokal plan. Avtal revurdering og stoppdato.',guide);
 if(safety!=='ordinary')return add('Avklar særvilkår','Bruk aktuell undergruppe i veilederen. Ordinært valg og varighet krever bekreftet ukomplisert forløp.',guide);
 const p=c.p;
 if(['volumeShock','pumpShock'].some(k=>c.active.has(k)&&p[k+'Situation']!=='past'))return add('Avklar sirkulasjonssvikt','Kontroller hendelsestidspunkt og pågående akuttbehandling før bruk av ordinært regime. Ved mistanke om sjokk ring 113.', ['skade']);
 if(c.active.has('septic')&&p.septicSituation!=='past')return add('Avklar sepsisforløpet','Kontroller om sepsis fortsatt behandles eller er en tidligere hendelse. Ved mistanke om pågående sepsis trengs øyeblikkelig hjelp.',[hospital?'abSepsis':'abEarly']);
 if(['transplant','neutropenia','aki','cirrhosis'].some(k=>c.active.has(k))||c.active.has('oncology')&&p.oncologySituation==='chemo')return add('Avklar særskilt risiko','Avklar immunsuppresjon, nøytropeni og organfunksjon med behandlende lege før valg av regime.',guide);
 if(String(p.cave||'').trim())return add('Avklar registrert CAVE','Kontroller utløser, reaksjon og aktuelle alternativer i veilederen. CAVE-teksten tolkes ikke automatisk.',guide);
 if(id==='uti'&&['lower','upper'].includes(b.id)&&(p.stability==='unstable'||!['G1','G2'].includes(renalCategory(p.egfr)?.code)||c.has(['N17','Z94.0'])))return add('Kontroller nyrefunksjon','Ved ustabil nyrefunksjon, manglende eller redusert eGFR, akutt nyreskade eller transplantasjon må valg og dose avklares separat. En enkelt måling fastslår ikke kronisk nyresykdom.',[...guide,'ckNo']);
 let note='';
 if(id==='uti'&&b.id==='lower'&&!hospital){
  if(p.sex!=='female'||c.renal||c.dm||c.active.has('type1')||c.active.has('prostate')||p.frail)return add('Kontroller pasientgruppe','Korte råd for ukomplisert cystitt hos ellers frisk, ikke-gravid kvinne kan ikke velges her. Avklar kompliserende forhold.',guide);
  note='Hos ellers frisk, ikke-gravid kvinne med mild til moderat cystitt kan avventende behandling avtales. Ved antibiotikabehov er nitrofurantoin ett alternativ i 3 døgn dersom nyrefunksjon og øvrige vilkår tillater det.';
 }
 if(id==='uti'&&b.id==='upper'&&hospital){
  if(p.stability!=='stable'||c.renal||c.hf||c.dm||c.active.has('type1')||c.active.has('prostate')||p.frail)return add('Avklar særskilt risiko','Kontroller stabil nyrefunksjon, mulige kompliserende forhold og risiko for nyreskade før valg av regime.',guide);
  note='Ved ukomplisert pyelonefritt er ampicillin og gentamicin et standardregime. Kontroller særskilt risiko for nyreskade. Varigheten styres av respons og middel, minst 7 døgn ved betalaktambehandling.';
 }
 if(id==='pneumonia'&&b.id==='cap'){
  if(!hospital&&c.copd&&!infectionCopdConfirmed(c))return add('Avklar samtidig KOLS','Ved emfysem eller uavklart obstruktiv sykdom må samtidig KOLS bekreftes før valg av antibiotikum.',[ref,'copdTest']);
  note=hospital?'Ved mild til moderat samfunnservervet pneumoni er benzylpenicillin intravenøst standard. Ved ukomplisert forløp er total behandlingstid 5 døgn inkludert eventuell peroral behandling.':
   (c.copd?'Ved samtidig KOLS er amoksicillin førstevalg.':'Ved vanlig bakteriell pneumoni er fenoksymetylpenicillin førstevalg.')+' Ved ukomplisert forløp er anbefalt behandlingstid 5 døgn.';
 }
 if(id==='pneumonia'&&b.id==='hap'&&hospital)note='Ved debut mer enn 48 timer etter innleggelse, uten sepsis eller høy resistensrisiko, viser sykehusveilederen et eget regime. Ukomplisert forløp har 5 døgn totalt. Kontroller lokale resistensforhold.';
 if(id==='skinInfection'&&b.id==='erysipelas')note=hospital?'Ved innlagt pasient med ukomplisert erysipelas er benzylpenicillin intravenøst standard og total behandlingstid 7 døgn inkludert eventuell oral behandling.':'Ved ukomplisert erysipelas utenfor ansiktet der peroral behandling er mulig er fenoksymetylpenicillin standard i 5 døgn.';
 if(id==='hpylori'&&b.id==='first'&&hospital&&p.hpTest==='positive')note='Ved bekreftet aktiv infeksjon og dokumentert ulcus er omeprazol, amoksicillin og metronidazol et standardregime i 10 døgn ved ukomplisert forløp. Avklar interaksjoner og kontrollprøve.';
 if(note)add('Kontroller mot veilederen',note,guide);
 else add('Valg og varighet','Åpne anbefalingen for aktuell indikasjon og alvorlighetsgrad. Verken diagnosen eller CRP alene bestemmer valg og varighet.',guide);
}
const AB_KIDNEY=reviewLink(['ckd','hf'],'Ved nyresykdom eller hjertesvikt må væskestatus, nyrefunksjon og risiko ved nyrepåvirkende antibiotika avklares.','ckNo');
const AB_DIABETES=reviewLink(['diabetes','type1'],'Ved diabetes, kontroller glukose og avklar plan ved akutt sykdom.','highGlucose');
registerInfection({id:'uti',more:['abSurgery'],title:'Urinveisinfeksjon',icd:['N30.0','N30.9','N39.0','N10'],icpc:['U71','U70'],
 terms:{U71:/^(?!.*kronisk)(cystitt akutt|blærekatarr|cystitt\/urinveisinfeksjon|urinveisinfeksjon)/i,U70:/^(?!.*kronisk)(pyelonefritt akutt|nyrebekkenbetennelse)/i},
 fields:['temp','crp','wbc',reviewSelect('urineNitrite','Nitritt på urinstiks',['pos','Positiv'],['neg','Negativ']),reviewSelect('urineLeukocytes','Leukocytter på urinstiks',['pos','Påvist'],['neg','Ikke påvist']),reviewSelect('urineCulture','Urindyrkning',['sent','Sendt'],['result','Svar foreligger'],['none','Ikke tatt'])],
 goal:'Urinstiks alene bekrefter ikke behandlingsbehov. Følg feber, flankesmerter, vannlatingsplager og dyrkningssvar. Revurder ved forverring eller manglende effekt.',
 boundary:'Skille mellom lokale symptomer, febril infeksjon og bakterier uten symptomer. N10 alene bekrefter ikke bakteriell årsak.',
 branches:[reviewBranch('lower','Akutt cystitt uten feber','Bekreft nedre urinveissymptomer og fravær av systemiske tegn.',['N30','U71']),
 reviewBranch('upper','Febril UVI eller pyelonefritt','Avklar raskt alvorlighet, avløpshinder og dyrkning før behandling når mulig.',['N10','U70']),
 reviewBranch('other','Mann, kateter eller kompliserende forhold','Avklar prostatitt, kateterbehov og dyrkningssvar. Velg eget forløp.'),
 reviewBranch('asb','Bakteriuri uten symptomer','Vanligvis ingen antibiotika. Ved svangerskap følges egne råd. Avklar om det er planlagt et urologisk inngrep som bryter slimhinnen.')],
 links:[AB_KIDNEY,AB_DIABETES,reviewLink(['bladder','prostate','dementia'],'Skill vanlige vannlatingsplager fra nyoppståtte symptomer. Forvirring alene påviser ikke UVI.','abU','abUH')],related:['ckd','bladder','prostate']});
registerInfection({id:'pneumonia',title:'Pneumoni',icd:['J13','J14','J15','J18'],icpc:['R81'],terms:{R81:/^(pneumoni|lungebetennelse|bronkopneumoni)( INA| bakter| uspes|$)/i},
 fields:AB_FIELDS,shared:REVIEW_BP,more:['abHAP'],goal:'Følg pust, oksygenbehov, blodtrykk og klinisk respons. Vurder tilgjengelige mikrobiologiske svar og behov for ny klinisk kontroll.',
 boundary:'Vurder alvorlighetsgrad, smittested og mulig virus. Innleggelse betyr ikke automatisk sykehuservervet pneumoni.',
 branches:[reviewBranch('cap','Samfunnservervet, mild til moderat','Kontroller sannsynlig bakteriell årsak, alvorlighetsgrad og behov for oksygen.'),
 reviewBranch('hap','Mulig sykehuservervet','Kontroller tidspunkt for symptomdebut, resistensrisiko og sykehusets plan.'),
 reviewBranch('special','Alvorlig, atypisk eller annen årsak','Bruk eget forløp etter alvorlighetsgrad og mistenkt agens.')],
 links:[AB_KIDNEY,AB_DIABETES,...AB_AIRWAYS],related:['copd','asthma']});
registerInfection({id:'skinInfection',title:'Hudinfeksjoner',icd:['A46','L03','L01'],icpc:['S76','S84'],terms:{S76:/erysipelas|cellulitt|rosen/i,S84:/impetigo|brennkopper/i},
 check(c,add,b){if(b?.id==='erysipelas'&&c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='S76'&&/cellulitt/i.test(d.text))){add('Avklar hudinfeksjon','Det er registrert cellulitt. Kontroller diagnosen før valg av behandling for erysipelas.',['abS','abSH']);return true;}},
 fields:['temp','crp','wbc',reviewNumber('rednessCm','Største utbredelse (cm)')],goal:'Marker ytterkant, følg spredning, smerte og allmenntilstand. Ved rask forverring eller uforholdsmessig smerte kreves akutt vurdering.',
 boundary:'Skille mellom erysipelas, cellulitt, impetigo og dyp infeksjon. Ansiktsaffeksjon krever særskilt vurdering.',
 branches:[reviewBranch('erysipelas','Erysipelas utenfor ansiktet','Kontroller inngangsport og utbredelse. Erysipelas i ansiktet bør vurderes i sykehus.',['A46']),
 reviewBranch('cellulitis','Cellulitt','Avklar dybde, abscess og behov for drenasje. Følg egen anbefaling for cellulitt.',['L03']),
 reviewBranch('impetigo','Brennkopper','Vurder lokale tiltak ved begrenset, ikke-bulløs impetigo. Ved bulløs form, utbredelse i flere områder eller svikt av lokalbehandling må behov for systemisk antibiotika avklares. Vurder smittevern.',['L01','S84'])],
 links:[AB_KIDNEY,reviewLink(['diabetes','pad'],'Ved fotsår, vurder sirkulasjon, dybde og diabetisk fot før ordinær hudbehandling.','nerve','abSH','abS')],related:['type-2-diabetes']});
registerInfection({id:'airInfection',title:'Vanlige luftveisinfeksjoner',icd:['J00','J01','J02','J03','J06','J20'],icpc:['R74','R75','R76','R78','R72'],terms:{R74:/^(akutt øvre luftveisinfeksjon|forkjølelse|infeksjon øvre luftveier INA|nasofaryngitt|nesekatarr akutt|rhinitt akutt|rhinofaryngitt akutt|øli|akutt rinitt|hodeforkjølelse)/i,R75:/^(bihulebetennelse$|.*akutt)/i,R76:/^(akutt tonsillitt|halsangina tonsillitt)/i,R78:/akutt bronkitt|bronkitt akutt/i},
 fields:AB_FIELDS,more:['abP','abL'],goal:'Vurder varighet, allmenntilstand og komplikasjonstegn. Ikke bruk en enkelt CRP-verdi som indikasjon.',
 boundary:'Skille vanlig virusinfeksjon fra bakterielle komplikasjoner, pneumoni og forverring av KOLS.',
 branches:[reviewBranch('viral','Forkjølelse','Ved ukomplisert forkjølelse er symptomlindring aktuelt. Antibiotika har ingen plass ved virusinfeksjon.',['J00','J06','R74']),
 reviewBranch('bronchitis','Akutt bronkitt','Vanligvis ingen antibiotika. Undersøk ved mistanke om pneumoni eller obstruksjon.',['J20','R78']),
 reviewBranch('throat','Sår hals eller tonsillitt','Vurder kliniske Centor-kriterier, behov for streptokokktest og alvorlighet før eventuell antibiotika.',['J02','J03','R72','R76']),
 reviewBranch('sinus','Akutt sinusitt','Vurder varighet, uttalte symptomer og forverring etter bedring. Hevelse rundt øyet krever rask vurdering.',['J01','R75'])],
 links:AB_AIRWAYS,related:['pneumonia']});
