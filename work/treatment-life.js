registerReviewSources([
 ["heavyPeriod","Kraftige menstruasjonsblødninger · NG88","https://www.nice.org.uk/guidance/ng88/chapter/recommendations"],
 ["birthControl","Valg av prevensjonsmiddel","https://www.helsenorge.no/sex-og-samliv/prevensjon/hvordan-velge-prevensjonsmiddel/"],
 ["pillInfo","Hormonelle prevensjonsmidler","https://www.dmp.no/bivirkninger-og-sikkerhet/rad-til-helsepersonell/p-piller/","DMP · oppdatert 24.02.2025"],
 ["pillClot","Kombinert hormonell prevensjon og blodpropp","https://www.dmp.no/globalassets/documents/bivirkninger-og-sikkerhet/rad-til-helsepersonell/p-piller/informasjonsark-forskrivere-p-piller.pdf#page=1","Sjekkliste for forskriver · egen revisjonsdato uavklart"],
 ["menoGuide","Hormonbehandling i overgangsalderen","https://www.helsenorge.no/kvinnehelse/overgangsalder/hormonbehandling/"],
 ["antenatal","Svangerskapsomsorgen · konsultasjoner","https://www.helsedirektoratet.no/retningslinjer/svangerskapsomsorgen/konsultasjoner-i-svangerskapsomsorgen"],
 ["breastDrugs","Legemidler ved amming","https://www.helsenorge.no/barn/spedbarnsmat-og-amming/amming-og-legemidler/"],
 ["childRx","Generell veileder i pediatri · forskrivning","https://www.helsebiblioteket.no/innhold/retningslinjer/pediatri/generell-veileder-i-pediatri/14.trygd-legemidler-lovverk-spesialinstitusjoner-og-kompetansesentre/14.5-forskrivning-av-legemidler-til-barn"],
 ["childDose","Barn og medisiner","https://www.helsenorge.no/medisiner/barn-og-medisiner/"],
 ["symptomCare","Kartlegging ved palliasjon","https://www.helsedirektoratet.no/retningslinjer/palliasjon-i-kreftomsorgen-handlingsprogram/innledning/kartlegging-av-symptomer"],
 ["lastBreath","Dyspné i livets sluttfase","https://www.helsedirektoratet.no/faglige-rad/lindrende-behandling-i-livets-sluttfase/legemiddelbehandling-av-dyspne"],
 ["lastPain","Smerte i livets sluttfase","https://www.helsedirektoratet.no/faglige-rad/lindrende-behandling-i-livets-sluttfase/legemiddelbehandling-av-smerte"],
 ["individualReview","Legemiddelgjennomgang","https://www.helsedirektoratet.no/faglige-rad/legemiddelsamstemming-og-legemiddelgjennomgang/gjennomforing-av-legemiddelgjennomgang"],
 ["stopPlan","Avmedisinering","https://www.legemiddelhandboka.no/oppfolging-og-optimalisering-av-legemiddelbehandling/avmedisinering"],
 ["sharedCare","Behandlingsavklaringer","https://www.helsedirektoratet.no/veiledere/behandlingsavklaringer-ved-livsbegrensende-eller-alvorlig-langvarig-sykdom/beslutningsprosesser-for-behandlingsavklaringer"]
]);

const WOMEN_AREA='Kvinnehelse, svangerskap og barn';
const GOAL_AREA='Palliasjon, funksjon og behandlingsbyrde';
const BLEED_DAYS=reviewNumber('bleedDays','Blødningsdager siste menstruasjon');
const HORMONE_RISK=reviewLink(['migraine','vte','stroke','coronary','hypertension'],'Avklar tidligere trombose, karsykdom, blodtrykk og eventuell migrene med aura før vurdering av østrogenholdig prevensjon.','pillInfo','pillClot','birthControl');
specialReview({area:WOMEN_AREA,id:'heavyPeriods',title:'Kraftige menstruasjonsblødninger',icd:['N92.0','N92.1'],icpc:['X06'],terms:{X06:/^(menoragi|polymenoré og menoragi)$/i},
 fields:[BLEED_DAYS,'hb','plt','ferr'],refs:['heavyPeriod','iron'],goal:'Følg blødning, Hb og innvirkning på dagliglivet. Ferritin er aktuelt ved mistanke om jernmangel.',
 boundary:'Avklar graviditetsmulighet, årsak, anemi og graviditetsønske. Uregelmessige eller mellomliggende blødninger kan kreve videre utredning.',
 branches:[reviewBranch('workup','Uavklart årsak','Kartlegg mønster, smerter og legemiddelbidrag. Vurder gynekologisk utredning før behandling.'),
 reviewBranch('regular','Utredet, ingen påvist strukturell årsak','Hormonspiral er et alternativ når egnet. Avklar preferanser og behov for andre tiltak.')],
 links:[reviewLink(['vte','af','ironDef'],'Kartlegg faktisk antitrombotisk behandling og jernstatus. Avklar eventuell endring med ansvarlig lege.','heavyPeriod','iron')],related:['ironDef']});
specialReview({area:WOMEN_AREA,id:'contraception',title:'Prevensjon',icd:['Z30.0'],icpc:['W14'],terms:{W14:/^prevensjonsveiledning/i},
 fields:['smoke',reviewSelect('contraceptiveAim','Ønske',['long','Langtidsvirkende'],['daily','Daglig metode'],['none','Hormonfri metode'])],shared:REVIEW_BP,refs:['birthControl','pillInfo','pillClot'],
 boundary:'Avklar graviditet, preferanser, karsykdom, blodtrykk, røyking, interaksjoner og øvrige kontraindikasjoner med forskriver.',
 goal:'Avtal egnet metode, bruk, blødningsoppfølging og hva som gjøres ved svikt.',
 branches:[reviewBranch('long','Langtidsvirkende metode','Avklar egnethet for spiral eller p-stav. Kobberspiral er hormonfri, men kan øke blødning.'),
 reviewBranch('combined','Østrogenholdig prevensjon vurderes','Kombinerte midler øker tromboserisiko. Kontroller DMPs sikkerhetsinformasjon og preparatomtale før valg. Vurder østrogenfri metode.')],
 links:[HORMONE_RISK,reviewLink(['epilepsy'],'Kontroller gjensidige interaksjoner med den konkrete epilepsibehandlingen.','epTx','birthControl')]});
specialReview({area:WOMEN_AREA,id:'menopause',title:'Overgangsalder',icd:['N95.1'],icpc:['X11'],terms:{X11:/klimakteri|hetetokter/i},
 fields:[reviewSelect('uterus','Livmor',['present','Bevart'],['absent','Fjernet']),SLEEP_HOURS,reviewNumber('flushDays','Dager med hetetokter siste uke',7)],shared:REVIEW_BP,refs:['menoGuide'],
 boundary:'Avklar symptomer, blødning, livmorstatus, kontraindikasjoner og individuell nytte og risiko.',
 goal:'Følg symptomlindring, søvn og bivirkninger. Avklar uventede blødninger med lege.',
 branches:[reviewBranch('local','Lokale underlivsplager','Vurder lokal behandling ved lokale symptomer.'),
 reviewBranch('systemic','Hetetokter og systemisk behandling','Vurder om hormonbehandling er egnet. Ved bevart livmor krever systemisk østrogen beskyttelse av livmorslimhinnen med gestagen eller progesteron.')],
 links:[reviewLink(['vte','stroke','coronary','oncology'],'Avklar krefttype og trombose- eller karsykdom med lege før eventuell hormonbehandling.','menoGuide')]});
specialReview({area:WOMEN_AREA,id:'pregnancy',title:'Svangerskap',icd:['Z34','Z35','O10','O11','O12','O13','O14','O15','O16','O24'],icpc:['W781'],terms:{W781:/^svangerskapskontroll$/i},when:p=>!!p.pregnant,
 fields:[reviewNumber('gestationWeek','Fullførte svangerskapsuker'),reviewSelect('proteinDip','Protein på urinstiks',['pos','Påvist'],['neg','Ikke påvist']),'hb','ferr','glucose'],shared:['weight','bpSystolic'],refs:['antenatal','pregnancyBp'],
 boundary:'Bekreft at svangerskapet er aktuelt. Avklar svangerskapsuke, prøvetidspunkt og alle legemidler med lege eller jordmor.',
 goal:'Følg svangerskapsprogrammet. Kontroller blodtrykk og urinprotein, Hb og jernstatus til anbefalt tid. Bruk egne kriterier for glukoseundersøkelser.',
 branches:[reviewBranch('routine','Planlagte kontroller','Gå gjennom prøvesvar, kosttilskudd og behov for tilpasset oppfølging.'),
 reviewBranch('high','Risikofaktorer eller kjent sykdom','Avklar oppfølging med fødeavdeling og behandlende lege. Ordinære behandlingsmål kan ikke overføres direkte.')],
 links:[reviewLink(['diabetes','hypertension','ckd','hf'],'Kontroller mål, fosterhensyn og behandlingsansvar særskilt ved samtidig sykdom.','antenatal','pregnancyBp')]});
specialReview({area:WOMEN_AREA,id:'nursing',title:'Amming og legemidler',icd:['Z39.1'],icpc:['W19'],terms:{W19:/amming/i},
 fields:[reviewNumber('infantWeeks','Barnets alder (uker)'),reviewSelect('prematurity','Barn født prematurt',['yes','Ja'],['no','Nei']),reviewSelect('milkAmount','Amming',['all','Fullamming'],['some','Delamming'])],refs:['breastDrugs'],
 boundary:'Bekreft aktuell amming. Bruk barnets alder og helsetilstand ved vurdering av eksponering.',
 goal:'Avklar legemiddel, dose, varighet og behov for observasjon. Be om individuell vurdering fra lege eller Trygg Mammamedisin.',
 branches:[reviewBranch('usual','Amming av friskt fullbårent barn','Vurder nytte og risiko for mor og barn. Ikke avslutt nødvendig behandling eller amming automatisk.'),
 reviewBranch('special','Nyfødt, prematurt eller sykt barn','Innhent særskilt vurdering før legemiddelvalg. Avtal observasjon og oppfølging.')],
 check(c,add,b){if(c.p.prematurity==='yes'&&b?.id==='usual'){add('Avklar prematuritet','Barnet er registrert som prematurt. Avklar alder og individuell eksponering.',['breastDrugs']);return true;}}});
specialReview({area:WOMEN_AREA,id:'childCare',title:'Legemidler til barn',scope:'Barn og unge under 18 år · ingen doseberegning',when:p=>targetNumber(p.age)!==null&&targetNumber(p.age)<18,
 fields:[reviewSelect('childForm','Legemiddelform som vurderes',['liquid','Mikstur eller dråper'],['solid','Fast form'],['other','Annen'])],shared:['weight'],refs:['childRx','childDose'],
 boundary:'Bekreft nøyaktig alder, oppdatert vekt, indikasjon, styrke, formulering og pediatrisk kilde. Nyfødte og premature krever særskilt vurdering.',
 goal:'Kontroller enheter, enkeltdose mot døgndose, maksimaldose og administrasjon med foresatte. Bruk barnespesifikke prøvereferanser.',
 branches:[reviewBranch('liquid','Flytende legemiddel','Kontroller mengde virkestoff mot konsentrasjon og volum i ml. Avtal bruk av egnet doseringssprøyte.'),
 reviewBranch('other','Annen legemiddelform','Avklar barnets evne til å bruke legemidlet og om formuleringen kan deles eller endres.')]});
const FUNCTION_GOAL=reviewSelect('careGoal','Viktigste avtalte mål',['comfort','Symptomlindring'],['function','Bevare funksjon'],['prevention','Forebygge hendelser'],['other','Annet individuelt mål']);
const LIFE_END=p=>p.endOfLife==='yes'||palliativeRelevant();
specialReview({area:GOAL_AREA,id:'palliation',title:'Palliasjon og symptomlindring',when:LIFE_END,
 fields:[FUNCTION_GOAL,'pain',NAUSEA,reviewNumber('breathScore','Tungpust nå (0–10)',10)],refs:['sharedCare','symptomCare','lastPain','lastBreath'],
 boundary:'Avklar pasientens ønsker, fase og behandlingsnivå. Palliativ oppfølging kan foregå samtidig med sykdomsrettet behandling.',
 goal:'Vurder lindring, funksjon, administrasjonsvei og belastning. Avtal revurdering. Begrens prøver til dem som kan endre planen.',
 branches:[reviewBranch('ongoing','Lindring under sykdomsrettet behandling','Kartlegg plager og reversible årsaker. Avklar effekt, bivirkninger og behov for støtte.'),
 reviewBranch('last','Avklart livets sluttfase','Vurder smerte og dyspné hver for seg. Lege vurderer individuelt titrert opioid ved behov og plan for gjennombruddsplager.')],
 links:[reviewLink(['ckd','copd','hf'],'Avklar årsak til dyspné, nyrefunksjon og risiko for sedasjon før valg av symptomlindring.','lastBreath','lastPain')],related:['deprescribing']});
specialReview({area:GOAL_AREA,id:'frailty',title:'Skrøpelighet',when:p=>!!p.frail,
 fields:[FUNCTION_GOAL,reviewSelect('adlChange','Funksjon i daglige aktiviteter',['stable','Stabil'],['worse','Gradvis svekket'],['acute','Raskt fall'])],shared:['weight','bpSystolic',...REVIEW_RENAL],refs:['individualReview','sharedCare'],
 boundary:'Skrøpelighet må vurderes individuelt. Alder alene utløser ikke dette oppslaget.',goal:'Følg funksjon, fall, ernæring, ortostase, behandlingsbyrde og nytte.',
 branches:[reviewBranch('regular','Stabil funksjon','Sammenhold indikasjon, effekt og tid til nytte med pasientens prioriteringer.'),
 reviewBranch('change','Ny funksjonssvikt','Avklar sykdom, dehydrering og mulige bivirkninger før endring av langtidsbehandling.')],
 links:[reviewLink(['hypertension','diabetes','dementia'],'Revurder mål og gjennomførbarhet. Kartlegg fall, hypotensjon og hypoglykemier der relevant.','individualReview')],related:['deprescribing']});
specialReview({area:GOAL_AREA,id:'deprescribing',title:'Avmedisinering',when:p=>p.frail||LIFE_END(p),
 fields:[FUNCTION_GOAL,reviewSelect('followPlan','Oppfølging avtalt',['agreed','Ja'],['pending','Gjenstår'])],refs:['individualReview','stopPlan'],
 boundary:'Bruk samstemt liste. Avklar indikasjon og pasientens ønsker med forskriver. Ingen legemidler seponeres automatisk.',
 goal:'Avtal hva som følges, ansvarlig person, tidspunkt og kriterier for ny vurdering eller gjenoppstart.',
 branches:[reviewBranch('review','Vurdering av nytte og risiko','Prioriter midler med uklar indikasjon, liten forventet nytte eller høy risiko. Vurder også risiko ved å avslutte.'),
 reviewBranch('plan','Avtalt nedtrapping','Kontroller preparatspesifikk nedtrapping. Følg seponeringssymptomer og tilbakekomst av opprinnelige plager.')],related:['frailty','palliation']});
