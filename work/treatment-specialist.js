registerReviewSources([
 ["fattyLiver","EASL, EASD og EASO · metabolsk leversykdom 2024","https://pmc.ncbi.nlm.nih.gov/articles/PMC11299976/","EASL, EASD og EASO · publisert 07.06.2024"],
 ["liverTests","Leverprøver og hepatitt B","https://ab.metodebok.no/index.php?action=topic&item=qUUHNAGr"],
 ["cirGuide","NG50 · komplikasjoner ved cirrhose","https://www.nice.org.uk/guidance/ng50/chapter/Managing-complications"],
 ["cirMonitor","NG50 · oppfølging av cirrhose","https://www.nice.org.uk/guidance/ng50/chapter/Monitoring"],
 ["renalTx","Nyretransplantasjon og kontroller","https://www.oslo-universitetssykehus.no/behandlinger/nyretransplantasjon/"],
 ["tacro","Prograf · monitorering ved bruk av takrolimus","https://www.felleskatalogen.no/medisin/prograf-astellas-563015"],
 ["feverNeut","Febril nøytropeni i sykehus","https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus/febril-noytropeni"],
 ["cellTherapy","Cellegift og bivirkninger","https://kreftforeningen.no/om-kreft/behandling/cellegift/"],
 ["nauseaGuide","Kvalme ved kreftsykdom","https://www.helsedirektoratet.no/retningslinjer/palliasjon-i-kreftomsorgen-handlingsprogram/symptomer-og-tilstander/kvalme"],
 ["giantCell","Norsk revmatologisk forening · kjempecellearteritt","https://pmc.ncbi.nlm.nih.gov/articles/PMC9853546/","Norsk revmatologisk forening · publisert 06.01.2023"],
 ["adrenal","Binyrebarksvikt og krise · NG243","https://www.nice.org.uk/guidance/NG243/chapter/recommendations"],
 ["acthLab","ACTH","https://ab.metodebok.no/index.php?action=topic&item=NUcWxvsx"]
]);

const SPEC_AREA='Lever, transplantasjon og kreft';
const RARE_AREA='Sjeldne sykdommer';
const LIVER_PANEL=['alat',reviewNumber('asat','ASAT (U/L)'),reviewNumber('alp','ALP (U/L)'),reviewNumber('bilirubin','Bilirubin (µmol/L)'),'albumin',reviewNumber('inr','INR'),'plt'];
const NEUTROPHILS=reviewNumber('neutrophils','Nøytrofile (10⁹/L)');
const NAUSEA=reviewNumber('nauseaScore','Kvalme nå (0–10)',10);
const FEVER_HELP='Ved feber eller rask forverring under mulig nøytropeni, kontakt behandlende avdeling eller akuttjeneste straks. Ikke vent på neste blodprøve. Ved alvorlig påvirkning ring 113.';
specialReview({area:SPEC_AREA,id:'liverCare',title:'Leversykdom',icd:['K76.0','B18.1'],icpc:['D97','D72'],terms:{D97:/^fettlever( IKA)?$/i,D72:/^hepatitt B kronisk$/i},when:p=>!!p.liver,
 fields:LIVER_PANEL,shared:[...REVIEW_METABOLIC,...REVIEW_RENAL],refs:['liverTests','fattyLiver'],
 boundary:'Avklar årsak og grad av leversykdom. Fettlever alene dokumenterer ikke metabolsk årsak. ALAT alene angir ikke leverfunksjon.',
 goal:'Avklar fibrosegrad, leverfunksjon, alkoholbruk og legemiddeleksponering. Bruk preparatets egne dosevilkår.',
 branches:[reviewBranch('metabolic','Avklart metabolsk fettlever','Vurder individuelt tilpassede levevaner, metabolsk risikobehandling og trinnvis fibrosevurdering.',['K76.0','D97']),
 reviewBranch('viral','Kronisk hepatitt B','Kontroller virusaktivitet og plan fra spesialist, særlig før immunsuppresjon eller kjemoterapi.',['B18.1','D72'])],
 links:[reviewLink(['obesity','diabetes','lipids'],'Se vekt, glukose og kardiovaskulær risiko samlet.','fattyLiver'),reviewLink(['transplant','oncology'],'Avklar hepatitt B-status og risiko for reaktivering med spesialist.','liverTests')],related:['cirrhosis']});
specialReview({area:SPEC_AREA,id:'cirrhosis',title:'Cirrhose og komplikasjoner',icd:['K70.3','K74.3','K74.4','K74.5','K74.6'],icpc:['D97'],terms:{D97:/cirrhose/i},fields:[...LIVER_PANEL,'hb',reviewSelect('ascites','Ascites',['yes','Påvist'],['no','Avklart fravær'])],
 shared:['weight',...SALTS],refs:['cirGuide','cirMonitor'],boundary:'Avklar kompensert sykdom, ascites, varicer, blødning og encefalopati.',
 goal:'Kontroller nyrefunksjon, natrium, væskebalanse og avtaler om varicer og leverkreftovervåking.',
 branches:[reviewBranch('stable','Kompensert','Avklar årsaksbehandling og spesialistens plan for å forebygge komplikasjoner.'),
 reviewBranch('fluid','Ascites','Kontroller væskebehandling, elektrolytter, infeksjonsrisiko og plan fra leverteamet.'),
 reviewBranch('acute','Blødning, feber ved ascites eller ny forvirring','Krever umiddelbar vurdering.')],
 urgent:{acute:'Akutt vurdering ved feber og ascites, ny forvirring eller mulig blødning. Ved blodig oppkast eller alvorlig påvirkning ring 113.'},
 links:[reviewLink(['hf','ckd','aki'],'Avklar årsaken til væskeretensjon før endring av diuretika.','cirGuide','akiGuide')],related:['liverCare']});
specialReview({area:SPEC_AREA,id:'transplant',title:'Transplantasjon og immunsuppresjon',icd:['Z94.0','Z94.1','Z94.2','Z94.4'],fields:['temp','wbc','plt','glucose','alat',MAGNESIUM,reviewNumber('tacroLevel','Takrolimus i fullblod (µg/L)',null,'Bare ved takrolimus. Kontroller formulering og prøvetid mot dose.')],
 shared:['bpSystolic',...REVIEW_RENAL,'potassium'],refs:['renalTx','tacro','liverTests'],
 boundary:'Organ, tid etter transplantasjon og senterets aktuelle protokoll avgjør oppfølgingen. Transplantasjonsstatus bekrefter ikke preparat.',
 goal:'Kontroller faktisk preparat, formulering, dosetid, individuelt konsentrasjonsmål og interaksjoner med transplantasjonsteamet. Ikke overfør mål mellom organer.',
 branches:[reviewBranch('renal','Nyretransplantert','Følg utvikling i kreatinin, blodtrykk og avtalte blod- og urinprøver. Avklar fallende funksjon med transplantasjonsteamet.',['Z94.0']),
 reviewBranch('organ','Hjerte, lunge eller lever','Bruk organspesifikk plan fra senteret. Kontroller immunsuppresjon, infeksjonsprofylakse og prøvetidspunkt.',['Z94.1','Z94.2','Z94.4']),
 reviewBranch('ill','Feber, oppkast eller uteblitt immunsuppresjon','Kontakt transplantasjonsteamet straks.')],
 urgent:{ill:'Kontakt behandlende avdeling straks ved mulig alvorlig infeksjon eller usikker tilgang på immunsuppresjon. Ikke endre doser på egen hånd.'},
 links:[reviewLink(['uti','pneumonia','skinInfection','airInfection'],'Avklar infeksjon og interaksjoner særskilt ved immunsuppresjon.','tacro','abSepsis')]});
// Only recognised malignant neoplasm codes in the active catalogue. A code never confirms current chemotherapy.
const TUMOUR_CODES=DATA.catalog.diagnoses.filter(([s,k])=>s==='ICD-10'&&/^C\d\d$/.test(k)).map(r=>r[1]);
specialReview({area:SPEC_AREA,id:'oncology',title:'Kreftbehandling og støttebehandling',icd:TUMOUR_CODES,
 fields:['temp','hb','wbc',NEUTROPHILS,'plt','alat',LIVER_PANEL[3],NAUSEA],shared:['weight',...REVIEW_RENAL,'sodium','potassium'],refs:['cellTherapy','feverNeut','nauseaGuide'],
 boundary:'Bekreft aktiv behandling, behandlingsmål, kur, siste administrasjon og kontaktpunkt. Bruk onkologens protokoll for valg, dose og kurgrenser.',
 goal:'Følg funksjon, matinntak, symptomer, blodstatus og organfunksjon etter aktuell protokoll.',
 branches:[reviewBranch('chemo','Cytostatikakur','Kontroller kurdag, kvalmeprofylakse, plan ved feber og behov for blodprøver før neste kur.'),
 reviewBranch('support','Symptomlindring ved kvalme','Avklar årsak, væsketap, obstipasjon og aktuell kvalmebehandling. Kontroller effekt og bivirkninger.'),
 reviewBranch('fever','Mulig febril nøytropeni',FEVER_HELP)],urgent:{fever:FEVER_HELP},
 links:[reviewLink(['ckd','aki','cirrhosis'],'Avklar organfunksjon og protokoll med behandlingsteamet før neste kur.','cellTherapy','akiGuide')],related:['neutropenia']});
specialReview({area:SPEC_AREA,id:'neutropenia',title:'Nøytropeni og feber',icd:['D70'],icpc:['B84'],terms:{B84:/^nøytropeni$/i},fields:[...VITALS,NEUTROPHILS,'crp','wbc','plt'],pulse:true,shared:[...REVIEW_RENAL,...REVIEW_BP],refs:['feverNeut','abSepsis'],
 boundary:FEVER_HELP,goal:'Avklar grad, forventet varighet, infeksjonsfokus, blodkultur og responstid.',
 branches:[reviewBranch('fever','Feber eller klinisk forverring',FEVER_HELP),reviewBranch('care','Febril nøytropeni i sykehus','Kontroller rask oppstart av empirisk antibiotika og videre risikovurdering etter sykehusveileder.'),
 reviewBranch('stable','Uten feber og klinisk stabil','Avklar årsak og kontrollplan. Nøytropeni alene dokumenterer verken kreft eller antibiotikabehov.')],urgent:{fever:FEVER_HELP},related:['septic']});
specialReview({area:RARE_AREA,id:'arteritis',title:'Kjempecellearteritt',icd:['M31.5','M31.6'],icpc:['K99'],terms:{K99:/^kjempecellearteritt$/i},
 fields:['crp',reviewNumber('esr','SR (mm/time)'),'hb','plt','glucose'],shared:['bpSystolic','hba1c'],refs:['giantCell'],
 boundary:'Nye synssymptomer eller mistanke om aktiv sykdom krever umiddelbar vurdering. Prøvesvar alene utelukker ikke sykdom.',
 goal:'Forebygg synstap og følg symptomer, inflammasjon og bivirkninger under nedtrapping.',
 branches:[reviewBranch('suspect','Ny mistanke eller synssymptomer','Avklar straks med lege.'),reviewBranch('follow','Oppfølging','Kontroller glukokortikoidplan, tilbakefall og behov for steroidbesparende behandling med revmatolog.')],
 urgent:{suspect:'Øyeblikkelig legevurdering. Ved mistanke skal lege vurdere glukokortikoidbehandling straks uten å vente på bildediagnostikk eller biopsi.'},
 links:[reviewLink(['diabetes','boneLoss','hypertension'],'Kontroller glukose, blodtrykk og bruddforebygging ved langvarig steroidbruk.','giantCell','boneGuide','steroidDm')]});
specialReview({area:RARE_AREA,id:'adrenalCare',title:'Primær binyrebarksvikt',icd:['E27.1','E27.2'],icpc:['T99'],terms:{T99:/^addisons sykdom$/i},
 fields:['glucose',reviewNumber('morningCortisol','Morgenkortisol (nmol/L)',null,'Ved utredning. Avklar tidspunkt og steroidbruk.'),reviewNumber('acth','ACTH (pmol/L)')],shared:['weight','bpSystolic',...SALTS],refs:['adrenal','acthLab'],
 boundary:'Avklar om tidligere krise eller akutt tilstand. Ikke vent på prøvesvar ved mulig krise.',goal:'Kontroller substitusjon, ortostase, elektrolytter, steroidkort og beredskapsplan.',
 branches:[reviewBranch('crisis','Mistenkt krise','Akutt hjelp straks.'),reviewBranch('stable','Stabil erstatningsbehandling','Avklar glukokortikoid og eventuelt mineralkortikoid, sykdomsdoser og opplæring i nødinjeksjon.'),
 reviewBranch('ill','Feber eller redusert opptak','Følg individuell sykdomsplan. Ved vedvarende oppkast kreves akutt vurdering av parenteral behandling.')],
 urgent:{crisis:'Ring 113 ved mistanke om binyrebarkkrise. Hydrokortison må gis umiddelbart etter akuttplan. Ikke vent på blodprøver.'}});
