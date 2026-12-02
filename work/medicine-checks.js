/* Source-based review prompts, 2026-11-15. No diagnosis of deficiency,
 * no automatic prescription and no assertion that a monitoring test is overdue.
 * Rules are deliberately separate from interaction severity and START criteria. */
(function(root){
 'use strict';
 const S=root.IMMLrpSignals||(typeof require==='function'?require('./lrp-signals.js'):null);
 const sources={
  mcFlecainide:['Legemiddelhåndboka – flekainid, EKG og pasientvalg','https://www.legemiddelhandboka.no/extended/virkestoff/flekainid'],
  mcDronedarone:['Legemiddelhåndboka – dronedaron, kontroll og kontraindikasjoner','https://www.legemiddelhandboka.no/extended/dronedaron'],
  mcSotalol:['Legemiddelhåndboka – sotalol, QT og nyrefunksjon','https://www.legemiddelhandboka.no/extended/sotalol'],
  mcSotalolFk:['Felleskatalogen – Sotalol Viatris, elektrolytter og QT','https://www.felleskatalogen.no/medisin/sotalol-viatris-viatris-564085'],
  mcMetoprolol:['Legemiddelhåndboka – metoprolol','https://www.legemiddelhandboka.no/extended/virkestoff/metoprolol'],
  mcBisoprolol:['Legemiddelhåndboka – bisoprolol','https://www.legemiddelhandboka.no/extended/virkestoff/bisoprolol'],
  mcVerapamil:['Legemiddelhåndboka – verapamil','https://www.legemiddelhandboka.no/extended/virkestoff/verapamil'],
  mcDiltiazem:['Legemiddelhåndboka – diltiazem','https://www.legemiddelhandboka.no/extended/virkestoff/diltiazem'],
  mcAdrenalMb:['Metodebok – binyrebarksvikt, Diakonhjemmet (10.03.2025)','https://metodebok.no/index.php?action=topic&item=NvWp2S8Q'],
  mcAdrenalLhb:['Legemiddelhåndboka – kronisk binyrebarksvikt','https://www.legemiddelhandboka.no/extended/endokrine-sykdommer/binyrebarksykdommer/binyrebarksvikt/kronisk-binyrebarksvikt'],
  mcFludrocortisone:['Felleskatalogen – Florinef, kontroll og forsiktighetsregler','https://www.felleskatalogen.no/medisin/florinef-viatris-559161'],
  mcWarfarin:['Legemiddelhåndboka – warfarin, kontroll og oppfølging','https://www.legemiddelhandboka.no/extended/virkestoff/warfarin'],
  mcDigoxin:['Legemiddelhåndboka – digoksin','https://www.legemiddelhandboka.no/extended/digoksin'],
  mcInsulin:['Legemiddelhåndboka – insulin og insulinanaloger','https://www.legemiddelhandboka.no/extended/insulin-insulinanaloger'],
  mcStatins:['Legemiddelhåndboka – statiner, kontroll og forsiktighetsregler','https://www.legemiddelhandboka.no/extended/virkestoff/statiner'],
  mcLevothyroxine:['Levaxin – norsk preparatomtale, punkt 4.2–4.5','https://produktinformasjon.legemiddelsok.no/preparatomtaler/1999-06020.pdf'],
  mcCarbimazole:['Neo-Mercazole – norsk preparatomtale, punkt 4.4','https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-02893.pdf'],
  mcClozapine:['Leponex – norsk preparatomtale, punkt 4.2 og 4.4','https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-07578.pdf'],
  mcClozapineAnc:['DMP – klozapin: ANC og presisering 13.03.2026','https://www.dmp.no/nyheter/nye-anbefalinger-for-overvaking-av-blodverdier-ved-bruk-av-klozapin'],
  mcTriple:['Legemiddelhåndboka – hemodynamisk nyreskade','https://www.legemiddelhandboka.no/extended/nyre-og-urinveissykdommer/nyresykdommer/medikamentelle-og-toksiske-nyreskader'],
  mcTripleStudy:['Lapi mfl. – samtidig bruk og akutt nyreskade (BMJ 2013)','https://pubmed.ncbi.nlm.nih.gov/23299844/'],
  mcMetformin:['MHRA – metformin og vitamin B12','https://www.gov.uk/drug-safety-update/metformin-and-reduced-vitamin-b12-levels-new-advice-for-monitoring-patients-at-risk'],
  mcB12:['NICE NG239 – B12: symptomer, risikofaktorer og utredning','https://www.nice.org.uk/guidance/ng239/chapter/Recommendations#recognising-vitamin-b12-deficiency'],
  mcMg:['MHRA – PPI og hypomagnesemi','https://www.gov.uk/drug-safety-update/proton-pump-inhibitors-in-long-term-use-reports-of-hypomagnesaemia'],
  mcMtx:['Legemiddelhåndboka – metotreksat','https://www.legemiddelhandboka.no/extended/virkestoff/metotreksat'],
  mcMtxMonitor:['NHS SPS – oppfølging av metotreksat','https://sps.nhs.uk/monitorings/methotrexate-monitoring/'],
  mcLithium:['NHS SPS – oppfølging av litium','https://sps.nhs.uk/monitorings/lithium-monitoring/'],
  mcAmiodarone:['NHS SPS – oppfølging av amiodaron','https://sps.nhs.uk/monitorings/amiodarone-monitoring/'],
  mcDoac:['NHS SPS – oppfølging av DOAK','https://sps.nhs.uk/monitorings/doacs-direct-oral-anticoagulants-monitoring/'],
  mcRaas:['NHS SPS – oppfølging av ACE-hemmere og ARB','https://sps.nhs.uk/monitorings/ace-inhibitors-and-angiotensin-ii-receptor-blockers-monitoring/'],
  mcSpironolactone:['NHS SPS – oppfølging av spironolakton','https://sps.nhs.uk/monitorings/spironolactone-monitoring/'],
  mcNsaid:['Legemiddelhåndboka – NSAID','https://www.legemiddelhandboka.no/extended/ikke-steroide-antiinflammatoriske-midler-nsaid'],
  mcSteroid:['Legemiddelhåndboka – systemiske glukokortikoider','https://www.legemiddelhandboka.no/extended/glukokortikoider-for-systemisk-effekt-og-lokal-injeksjon'],
  mcOpioid:['Helsedirektoratet – smerte og obstipasjonsprofylakse ved palliasjon','https://www.helsedirektoratet.no/retningslinjer/palliasjon-i-kreftomsorgen-handlingsprogram/symptomer-og-tilstander/smerte'],
  mcStart:['Legemiddelhåndboka – START v3','https://www.legemiddelhandboka.no/start-v3'],
  mcScottish:['Skotsk veileder 2026–2029 – risikokombinasjoner','https://www.gov.scot/publications/polypharmacy-guidance-appropriate-prescribing-making-medicines-safe-effective-sustainable-2026-2029/pages/16/'],
  mcDmp:['DMP – sjekkliste for legemiddelgjennomgang','https://www.dmp.no/bivirkninger-og-sikkerhet/rad-til-helsepersonell/legemiddelgjennomgang'],
  mcMonitoring:['NHS SPS – legemiddelvis oppfølging','https://sps.nhs.uk/home/tools/drug-monitoring/'],
  mcThink:['ThinkCascades – ni prioriterte forskrivningskaskader','https://pmc.ncbi.nlm.nih.gov/articles/PMC9477172/'],
  mcPincer:['OpenSAFELY – PINCER-indikatorer','https://reports.opensafely.org/reports/changes-in-pincer-measures-throughout-the-covid-19-pandemic/']
 };
 const rules=[
  {id:'mc-flecainide-monitor',atc:['C01BC04'],form:'oralSolid',title:'Flekainid – EKG og hjertesykdom',detail:'Flekainid kan gi proarytmi og påvirke ledning og kontraksjonskraft. Tidligere infarkt, iskemisk/strukturell hjertesykdom og svekket hjertefunksjon er sentrale sikkerhetsforhold.',advice:'Avklar indikasjon, hjertefunksjon, EKG/QRS etter oppstart eller doseendring, nyre-/leverfunksjon og plan for konsentrasjonsmåling. Ved AF/flutter må også spesialistens plan for AV-knuteblokkade kontrolleres. Ikke utled AF eller legg til en betablokker automatisk; avvik og nye symptomer må vurderes av behandler.',refs:['mcFlecainide']},
  {id:'mc-dronedarone-monitor',atc:['C01BD07'],form:'oralSolid',title:'Dronedaron – rytme, hjertesvikt og lever',detail:'Dronedaron krever oppfølging av rytme/EKG, lever og nyrefunksjon. Permanent atrieflimmer, tidligere/pågående hjertesvikt eller redusert venstre ventrikkelfunksjon er kontraindikasjoner som må avklares.',advice:'Kontroller spesialistplan, leverprøver, kreatinin, elektrolytter og EKG, særlig ved oppstart/endringer. Spør etter nye hjertesvikt-, lever- eller lungesymptomer, og kontroller interaksjoner. Lett tidlig kreatininstigning er beskrevet og skal tolkes i sammenheng; ikke endre annen behandling automatisk. Treffet fastslår ikke at en kontraindikasjon foreligger.',refs:['mcDronedarone']},
  {id:'mc-sotalol-monitor',atc:['C07AA07'],form:'oralSolid',title:'Sotalol – QT, nyrefunksjon og puls',detail:'Sotalol kan forlenge QT-tiden og gi alvorlig proarytmi. Nedsatt nyrefunksjon kan øke eksponeringen.',advice:'Avklar EKG/QTc, puls, aktuell nyrefunksjon, kalium/magnesium og interaksjoner, særlig ved oppstart eller doseøkning. Kontroller spesialistens dose- og oppfølgingsplan. Ny besvimelse eller uttalt hjertebank krever rask legevurdering. Ikke vurder sotalol som en vanlig betablokker uten den særskilte rytmerisikoen.',refs:['mcSotalol','mcSotalolFk']},
  {id:'mc-beta-pulse',atc:['C07AB02','C07AB07'],form:'oralSolid',title:'Metoprolol/bisoprolol – puls og toleranse',detail:'Metoprolol og bisoprolol kan gi lav puls, blodtrykksfall og ledningsforstyrrelser. Oppfølging må tilpasses indikasjon og hjertefunksjon.',advice:'Avklar puls, blodtrykk, svimmelhet/fall, tretthet og behov for EKG. Kontroller samtidig bruk av andre midler som bremser AV-overledning, og skill vanlig tablett fra depotform. Brå seponering etter langvarig bruk kan gi forverring; eventuell endring skal ha en plan. Treffet betyr ikke at pasienten har bradykardi eller atrieflimmer.',refs:['mcMetoprolol','mcBisoprolol']},
  {id:'mc-ccb-conduction',atc:['C08DA01','C08DB01'],form:'oralSolid',title:'Verapamil/diltiazem – puls og hjertefunksjon',detail:'Verapamil og diltiazem kan hemme AV-overledning og forverre hjertesvikt. Dette kontrollpunktet gjelder ikke amlodipin og andre dihydropyridiner.',advice:'Avklar indikasjon, puls, blodtrykk, ledningsforstyrrelser, venstre ventrikkelfunksjon og hjertesviktsymptomer. Kontroller kombinasjoner med betablokker eller digoksin og behov for EKG. Spør også om obstipasjon, særlig ved verapamil. Bruk aktuell preparatomtale; treffet fastslår ikke hjertesvikt eller kontraindikasjon.',refs:['mcVerapamil','mcDiltiazem']},
  {id:'mc-adrenal-plan',atc:['H02AB09','H02AB10'],form:'oralSolid',title:'Binyrebarksvikt – sykdomsplan og steroidkort',detail:'Ved registrert binyrebarksvikt og hydrokortison/kortisonacetat i tablett-/kapselform må plan ved sykdom, oppkast og behandlingsavbrudd avklares. Legemidlet alene fastslår ikke diagnosen.',advice:'Kontroller ordinær dose, skriftlig sykdomsplan, steroidkort, nødmedisin og opplæring i bruken. Hvis tabletter ikke beholdes ved oppkast eller diaré, kan dette kreve akutt helsehjelp og parenteral behandling etter kriseplanen. Avklar planlagt kirurgi og oppfølging. Appen beregner ikke stressdose eller bekrefter at nødsett mangler.',refs:['mcAdrenalMb','mcAdrenalLhb']},
  {id:'mc-fludrocortisone-monitor',atc:['H02AA02'],form:'oralSolid',title:'Fludrokortison – blodtrykk, væske og elektrolytter',detail:'Fludrokortison påvirker salt- og væskebalansen. Høyt blodtrykk, ødem, vektøkning og kaliumendringer må vurderes i oppfølgingen.',advice:'Avklar indikasjon, dose, blodtrykk, vekt, elektrolytter, saltinntak og nye væskeretensjonssymptomer. Følg individuell kontrollplan og aktuell preparatomtale. Legemiddelnavnet alene betyr ikke at pasienten har Addison, og et treff betyr ikke at dosen skal endres.',refs:['mcFludrocortisone']},
  {id:'mc-warfarin-monitor',atc:['B01AA03'],form:'oralSolid',title:'Warfarin – INR, blødning og endringer',detail:'Warfarin krever regelmessig INR-oppfølging. Målområdet avhenger av indikasjonen; det skal ikke utledes fra legemiddelnavnet.',advice:'Avklar siste INR, avtalt mål og kontrollplan, faktisk ukedose, blødningstegn og nye legemidler. Sykdom og endret kosthold kan påvirke effekten. Treffet fastslår ikke at INR er utenfor mål eller at kontroll er forsinket.',refs:['mcWarfarin']},
  {id:'mc-digoxin-monitor',atc:['C01AA05'],form:'oralSolid',title:'Digoksin – toleranse, nyre og konsentrasjon',detail:'Digoksin har smalt terapeutisk vindu. Nyrefunksjon, elektrolytter og interaksjoner kan påvirke risikoen for toksisitet.',advice:'Avklar puls, symptomer, nyrefunksjon, elektrolytter og behov for konsentrasjonsmåling med riktig prøvetid. Ny kvalme, appetittsvikt, synsforstyrrelser eller langsom/uregelmessig puls kan kreve rask legevurdering. Ikke tolk en konsentrasjon uten klinisk sammenheng.',refs:['mcDigoxin']},
  {id:'mc-insulin-use',atc:['A10A'],form:'injection',title:'Insulin – preparat, styrke og faktisk bruk',detail:'Insulinpreparater har ulike virkningsprofiler og styrker. Hypoglykemi og feil administrering må vurderes ved legemiddelgjennomgang.',advice:'Bekreft nøyaktig preparat, styrke, enheter, dosetid og utstyr. Avklar glukosemønster, følinger, matinntak, injeksjonsteknikk, oppbevaring og plan ved sykdom. Kontroller aktuell preparatomtale ved bytte; ikke anta at ulike insulinpreparater kan byttes direkte eller at insulinbruk betyr type 1-diabetes.',refs:['mcInsulin']},
  {id:'mc-statin-monitor',atc:['C10AA'],form:'oralSolid',title:'Statin – effekt og muskelsymptomer',detail:'Vurder lipidrespons, etterlevelse, leveroppfølging og nye muskelsymptomer. Ulike statiner har ulike interaksjoner og vilkår ved nyresvikt.',advice:'Avklar nye muskelsmerter eller svakhet, andre mulige årsaker og nylige legemiddelendringer. CK og nyrefunksjon vurderes ved symptomer eller mistanke om muskelskade; CK er ikke en rutineprøve hos alle uten symptomer. Videre behandling avklares med lege.',refs:['mcStatins']},
  {id:'mc-levothyroxine-use',atc:['H03AA01'],form:'oralSolid',title:'Levotyroksin – inntak og stoffskiftekontroll',detail:'Mat, jern, kalsium og enkelte andre legemidler kan påvirke opptaket. Preparatbytte og biotintilskudd kan også være relevante ved tolkning av tyreoideaprøver.',advice:'Avklar faktisk inntak og avstand til mat/andre midler før eventuell doseendring. Bruk tidsintervallet i preparatomtalen for det aktuelle produktet. Kontroller avtalt stoffskifteoppfølging etter endringer, og opplys laboratoriet om biotinbruk. Et avvikende prøvesvar er ikke alene bevis på feil dose. Før oppstart må kjent eller mistenkt binyrebarksvikt avklares og behandles; ubehandlet kortisolmangel kan forverres av levotyroksin.',refs:['mcLevothyroxine']},
  {id:'mc-carbimazole-safety',atc:['H03BB01'],form:'oralSolid',title:'Karbimazol – feber, sår hals og blodceller',detail:'Karbimazol kan gi alvorlig reduksjon av blodceller. Kontroller at pasienten kjenner faresignaler som feber, sår hals, munnsår, blåmerker eller blødning.',advice:'Ved slike symptomer instruerer preparatomtalen pasienten om å avbryte behandlingen og oppsøke legehjelp omgående; blodstatus må undersøkes raskt. Avklar også stoffskifteoppfølging og nye tegn til leverpåvirkning. Varslet betyr ikke at symptomer er registrert eller at behandling skal stoppes uten slike forhold.',refs:['mcCarbimazole']},
  {id:'mc-clozapine-safety',atc:['N05AH02'],form:'oralSolid',title:'Klozapin – ANC, tarmfunksjon og behandlingsavbrudd',detail:'Klozapin krever oppfølging av absolutt nøytrofiltall (ANC). Alvorlig obstipasjon og hjertesymptomer må også fanges opp; blodprøver alene dekker ikke sikkerheten.',advice:'Avklar ANC-plan etter gjeldende råd, avføring, feber/infeksjon, hjertebank, brystsmerter eller tungpust. Nye alvorlige symptomer krever rask legevurdering. Endret røyking og behandlingsavbrudd må avklares med behandler. Etter mer enn to dager uten klozapin kreves ny opptrapping etter preparatomtalen; tidligere full dose skal ikke gjenopptas automatisk.',refs:['mcClozapine','mcClozapineAnc']},
  {id:'mc-metformin-b12',atc:['A10BA02'],title:'Metformin – vurder vitamin B12',detail:'Metformin kan redusere B12-nivået. Risikoen øker blant annet med dose, behandlingslengde og andre risikofaktorer.',advice:'Avklar anemi, nevropati og andre symptomer eller risikofaktorer. Vurder B12-prøve ved mistanke og periodisk kontroll hos risikopasienter. Behandle mangel når det er indisert; metforminbruk alene betyr ikke at alle trenger tilskudd. Kontroller også nyrefunksjon.',refs:['mcMetformin','mcB12']},
  {id:'mc-ppi-review',atc:['A02BC'],title:'PPI – varighet, B12 og magnesium',detail:'Ved langvarig syrehemming bør fortsatt indikasjon og laveste effektive dose revurderes. PPI er en risikofaktor for B12-mangel og kan gi hypomagnesemi.',advice:'Avklar varighet og symptomer før prøvetaking. B12 vurderes ved mistanke eller relevante risikofaktorer. Vurder magnesium ved langvarig bruk, særlig sammen med digoksin eller diuretika. Verken B12-tilskudd eller rutineprøver er automatisk nødvendig for alle.',refs:['mcB12','mcMg']},
  {id:'mc-mtx-folate',atc:['L04AX03','L01BA01'],title:'Metotreksat – avklar folsyre',detail:'Ved ukentlig lavdosebehandling for inflammatorisk sykdom brukes folsyre for å redusere bivirkninger. Ingen sikker folsyre- eller folinatregistrering er funnet i den aktive listen.',advice:'Kontroller om folsyre tas utenfor listen og hvilken plan spesialisten har gitt. Dose og tidspunkt avklares mot indikasjon og lokale råd. Onkologisk behandling og folinatredning følger egne protokoller; dette er ikke et råd for slike regimer.',refs:['mcMtx']},
  {id:'mc-mtx-monitor',atc:['L04AX03','L01BA01'],title:'Metotreksat – doseringsintervall og oppfølging',detail:'Metotreksat krever kontroll av blant annet blodceller, lever og nyrefunksjon. Ved antiinflammatorisk behandling tas metotreksat vanligvis én dag i uken; daglig feildosering kan være livstruende.',advice:'Bekreft indikasjon, faktisk doseringsintervall og avtalt kontrollplan. Ved mulig daglig feildosering av ukentlig behandling må lege kontaktes straks. Onkologiske regimer vurderes etter behandlingsprotokollen. Et oppslag her betyr ikke at prøver mangler eller er forsinket.',refs:['mcMtx','mcMtxMonitor']},
  {id:'mc-lithium-monitor',atc:['N05AN01'],title:'Litium – konsentrasjon, nyre, stoffskifte og kalsium',detail:'Litium har smalt terapeutisk vindu. Oppfølging omfatter litiumkonsentrasjon, nyrefunksjon, elektrolytter, kalsium og tyreoideafunksjon.',advice:'Kontroller avtalt prøvetaking, tidspunkt i forhold til siste dose, væskeinntak og interaksjoner. Endret væske-/saltbalanse, nyresvikt eller nye legemidler kan kreve tettere oppfølging. Mistanke om forgiftning krever rask medisinsk vurdering.',refs:['mcLithium']},
  {id:'mc-amiodarone-monitor',atc:['C01BD01'],title:'Amiodaron – stoffskifte, lever, EKG og lungesymptomer',detail:'Langvarig amiodaronbehandling krever oppfølging av tyreoidea, lever, elektrolytter og EKG. Ny eller økende hoste eller tungpust kan være tegn på lungetoksisitet.',advice:'Avklar kontrollplan og nye symptomer. Rutinemessig lungeavbildning anbefales ikke hos alle; mistanke om lungetoksisitet utredes målrettet. Dette kontrollpunktet påviser ikke en bivirkning.',refs:['mcAmiodarone']},
  {id:'mc-doac-monitor',atc:['B01AE07','B01AF01','B01AF02','B01AF03'],title:'DOAK – dosegrunnlag, nyrefunksjon og hemoglobin',detail:'Dose og oppfølging avhenger av preparat, indikasjon, nyrefunksjon, alder, vekt og interaksjoner. DOAK følges ikke med INR som warfarin.',advice:'Kontroller hemoglobin/blodstatus, lever- og nyrefunksjon, blødningstegn og etterlevelse. Bruk kreatininclearance etter Cockcroft–Gault der preparatomtalen krever det; eGFR er ikke automatisk utskiftbart. Avklar individuell kontrollhyppighet.',refs:['mcDoac']},
  {id:'mc-raas-monitor',atc:['C09AA','C09CA'],title:'ACE-hemmer / ARB – kalium og nyrefunksjon',detail:'Kreatinin/eGFR, kalium og blodtrykk må følges ved oppstart, doseendring og videre behandling. Akutt sykdom eller væsketap kan endre risikoen.',advice:'Avklar kontrollplan og utviklingen i verdiene. Et enkelt normalt prøvesvar utelukker ikke behov for oppfølging etter en endring. Vurder samlet behandling med diuretika, kaliumsparende midler og NSAID.',refs:['mcRaas']},
  {id:'mc-spironolactone-monitor',atc:['C03DA01'],title:'Spironolakton – kalium og nyrefunksjon',detail:'Spironolakton kan øke kalium, særlig ved nedsatt nyrefunksjon eller samtidig RAAS-hemming.',advice:'Avklar indikasjon og avtalt oppfølging av kalium og nyrefunksjon, særlig etter oppstart eller doseøkning. Kontrollintervallet tilpasses pasienten; kilden viser blant annet oppfølging ved hjertesvikt.',refs:['mcSpironolactone']},
  {id:'mc-opioid-bowel',atc:['N02A'],title:'Fast opioidbehandling – avklar obstipasjonsprofylakse',detail:'Regelmessig opioidbruk kan gi vedvarende obstipasjon. Ingen aktiv behandling med laksantia er gjenkjent i listen.',advice:'Avklar avføring, faktisk bruk, reseptfrie midler og behov for laksantia. Diaré, ileus, stomi og andre forhold kan endre vurderingen. Manglende registrering er ikke det samme som manglende behandling.',refs:['mcOpioid','mcStart']},
  {id:'mc-nsaid-gastro',nsaid:true,title:'NSAID – vurder magebeskyttelse',detail:'Systemisk NSAID og registrert risikofaktor gir grunn til å vurdere gastrointestinal sikkerhet. Ingen PPI eller misoprostol er gjenkjent i den aktive listen.',advice:'Vurder først om NSAID er egnet, deretter eventuell gastrobeskyttelse. Alder, tidligere ulcus, antitrombotisk behandling og glukokortikoider påvirker risiko. Magebeskyttelse opphever ikke kontraindikasjoner eller nyre-/hjerterisiko.',refs:['mcNsaid','mcScottish']},
  {id:'mc-steroid-bone',atc:['H02AB'],title:'Langvarig glukokortikoid – vurder beinhelse',detail:'Langvarig systemisk glukokortikoidbehandling kan øke risikoen for osteoporose og brudd.',advice:'Vurder samlet frakturrisiko, dose og behandlingslengde, kalsiuminntak, vitamin D og behov for DXA eller beinbeskyttende behandling. Eksisterende tilskudd erstatter ikke en risikovurdering. Behandlingsmål og forventet nytte må tas med.',refs:['mcSteroid']},
  {id:'mc-triple-renal',atc:['C09AA','C09CA','C03'],nsaidAlso:true,kind:'triple',title:'Triple whammy – risiko for akutt nyreskade',detail:'ACE-hemmer/ARB utvider den efferente arteriolen. NSAID hemmer prostaglandiner og kan trekke sammen den afferente arteriolen. Diuretika kan redusere sirkulerende volum. Sammen kan dette senke filtrasjonstrykket og GFR og gi akutt nyreskade (AKI), særlig ved dehydrering eller nedsatt nyrefunksjon.',advice:'Bekreft faktisk samtidig bruk, også reseptfritt NSAID. Vurder om NSAID kan unngås og avklar væskestatus, nyrefunksjon og oppfølging med lege. Ikke stopp all behandling automatisk.',refs:['mcTriple','mcTripleStudy','mcRaas']}
 ].map(r=>({...r,kind:r.kind||'medicine',level:2}));
 const norm=v=>String(v??'').trim().toLowerCase();
 const weeks=m=>/^\d+(?:[.,]\d+)?$/.test(String(m.durationWeeks??''))?Number(String(m.durationWeeks).replace(',','.')):null;
 const regular=m=>norm(m.schedule)==='fast'&&!/\b(vb|ved behov|uregelmessig)\b/i.test(m.actualDose||'');
 const weekly=m=>/^\d+(?:[.,]\d+)?\s*u(?:\s|$)/i.test(m.actualDose||'')||/\bukentlig\b|\ben gang (?:i |per )?uken\b|\bhver uke\b/i.test(m.actualDose||'');
 const nsaid=c=>/^(M01A[ABCEGH]\d{2}|M01AX01)$/.test(c);
 function formMatches(r,m,idx){const form=(S.product(m,idx)||m).form||'';return !r.form||(r.form==='oralSolid'?/tablett|kapsel|tablet|capsul/i.test(form)&&!/vaginal|rektal|rectal/i.test(form):/injeksjon|infusjon|injection|infusion/i.test(form));}
 function matchesSource(r,m,idx){const p=S.product(m,idx)||m;if(r.form&&p.form&&!formMatches(r,m,idx))return false;const cs=S.codes(m,idx);return r.nsaid?cs.some(nsaid):cs.some(c=>(r.nsaidAlso&&nsaid(c))||r.atc.some(a=>c.startsWith(a)));}
 // A registered oral lactulose supplement can cover the missing-laxative check
 // even when FEST provides no ATC (e.g. Betulac). Do not assign it a drug ATC or
 // infer treatment from a typed brand/ingredient name. Require the catalog's
 // single ingredient identifier and an oral solution, linked to A06AD11.
 function isLaxative(m,idx){
  if(S.codes(m,idx).some(c=>c.startsWith('A06A')))return true;
  const p=S.product(m,idx);
  return !!(p&&p.type==='16'&&!p.atc&&p.ingredientIds?.length===1&&
   /mikstur|oral (?:solution|løsning)/i.test(p.form||'')&&
   idx.single.get(p.ingredientIds[0])?.has('A06AD11'));
 }
 function tripleMembers(meds,idx){
  const groups=[[],[],[]];
  for(const m of meds.filter(S.active)){
   if(S.route(S.product(m,idx)||m)!=='systemic')continue;
   const cs=S.codes(m,idx);
   // Combination products are expanded from their FEST ingredients by S.codes.
   if(cs.some(c=>/^(C09AA|C09CA)/.test(c)))groups[0].push(m);
   if(cs.some(c=>/^C03[ABCDE]/.test(c)))groups[1].push(m);
   if(cs.some(nsaid))groups[2].push(m);
  }
  return groups.every(g=>g.length)?[...new Map(groups.flat().map(m=>[m.id,m])).values()]:[];
 }
 function findings(meds,profile,diagnoses,idx){
  const members=tripleMembers(meds,idx),tripleFindings=members.length?[{rule:'mc-triple-renal',kind:'triple',level:2,medIds:members.map(m=>m.id),evidence:'Aktiv liste inneholder ACE-hemmer/ARB, diuretikum og systemisk NSAID: '+members.map(m=>m.name||m.atc).join(' + ')+'. Avklar samtidig bruk, også behovsmedisin og reseptfrie midler.'}]:[];
  // New rules require an explicit adult age. Unknown age is not assumed adult.
  if(!String(profile.age??'').trim()||!S.adult(profile))return tripleFindings;
  const list=meds.filter(S.active),cs=m=>S.codes(m,idx),has=(m,prefix)=>cs(m).some(c=>prefix.some(p=>c.startsWith(p))),any=prefix=>list.some(m=>has(m,prefix)),out=[...tripleFindings];
  const dx=(icd,icpc=[])=>diagnoses.some(d=>d.system==='ICD-10'?icd.some(c=>String(d.code).toUpperCase().startsWith(c)):d.system==='ICPC-2'&&icpc.includes(d.code));
  const giRisk=Number(profile.age)>=65||dx(['K25','K26','K27','K28'],['D85','D86'])||any(['B01A','H02AB']);
  for(const m of list){const p=S.product(m,idx)||m,route=S.route(p),w=weeks(m);
   for(const r of rules){if(r.kind==='triple'||!matchesSource(r,m,idx)||!formMatches(r,m,idx))continue;
    // Transdermal analgesic opioids are systemic; skin NSAIDs/steroids are not.
    if(route!=='systemic'&&!(r.id==='mc-opioid-bowel'&&/plaster|transderm/i.test(p.form||'')))continue;
    let evidence=r.title+'. Avklar oppfølging; registrerte data fastslår ikke at noe mangler.';
    if(r.id==='mc-adrenal-plan'){
     if(!diagnoses.some(d=>d.system==='ICD-10'&&/^(E27\.[1-4]|E89\.6)$/.test(String(d.code||'').toUpperCase())))continue;
     evidence='Registrert binyrebarksvikt og aktivt hydrokortison/kortisonacetat i tablett-/kapselform. Avklar at diagnose og sykdomsplan fortsatt gjelder; ingen akutt krise er fastslått.';
    }
    if(r.id==='mc-ppi-review'&&(!regular(m)||(w!==null&&w<13)))continue;
    if(r.id==='mc-mtx-folate'){
     const indication=[{system:m.diagnosisSystem,code:m.diagnosisCode}],inflammatory=has(m,['L04AX03'])||indication.some(d=>d.system==='ICD-10'&&/^(M05|M06|L40|K50)/.test(d.code||''));
     if(!inflammatory||!weekly(m)||any(['B03BB01','V03AF03','V03AF04']))continue;
     evidence='Ukentlig metotreksat ved inflammatorisk behandling. Folsyre/folinat er ikke gjenkjent i aktiv liste; kontroller også tilskudd utenfor FEST.';
    }
    if(r.id==='mc-amiodarone-monitor'&&/inj|infus/i.test(p.form||''))continue;
    if(r.id==='mc-opioid-bowel'){
     if(!regular(m)||list.some(x=>isLaxative(x,idx))||dx(['R19.7','K56','Z93.2'],['D11']))continue;
     evidence='Fast opioidbehandling. Laksantia er ikke gjenkjent i aktiv liste; avklar faktisk bruk og tarmfunksjon.';
    }
    if(r.id==='mc-nsaid-gastro'){if(!giRisk||any(['A02BC','A02BB01']))continue;evidence='Systemisk NSAID og gastrointestinal risikofaktor. Magebeskyttelse er ikke gjenkjent i aktiv liste.';}
    if(r.id==='mc-steroid-bone'&&(!regular(m)||w===null||w<=13||!/tablett|kapsel|mikstur|peror|oral/i.test(p.form||'')))continue;
    out.push({rule:r.id,kind:r.kind,level:2,medIds:[m.id],evidence});
   }
  }
  return out;
 }
 const api={sources,rules,findings,matchesSource,tripleMembers,isLaxative};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.IMMMedicineChecks=api;
})(typeof window!=='undefined'?window:globalThis);
