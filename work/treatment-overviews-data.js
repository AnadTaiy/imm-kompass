/* Original, limited educational summaries. No patient matching or treatment rules. */
const TREATMENT_OVERVIEW_SOURCES={
 afGuide:{title:'ESC – atrieflimmer, slagforebygging og frekvens',url:'https://dam-assets.escardio.org/download/c04435fed04a11f0b779fa04290027be#page=4',version:'ESC Essential Messages 2024 · side 4–5',checkedAt:'2026-12-12'},
 daptGuide:{title:'ESC – platehemming etter akutt koronarsyndrom',url:'https://dam-assets.escardio.org/download/44548b12b32411f0918a5a1055d6c4c1#page=21',version:'ESC Clinical Decision Making Toolkit 2025 · figur 10, uten indikasjon for antikoagulasjon',checkedAt:'2026-12-12'},
 copdTest:{title:'Helsedirektoratet – utredning og alvorlighetsgrad ved kols',url:'https://www.helsedirektoratet.no/retningslinjer/kols/diagnose-utredning-og-vurdering-av-alvorlighetsgrad',version:'Nasjonal retningslinje · spirometri, symptomer og forverringer',checkedAt:'2026-12-12'},
 copdNo:{title:'Helsedirektoratet – kols i stabil fase',url:'https://www.helsedirektoratet.no/retningslinjer/kols/oppfolging-av-kols-i-stabil-fase',version:'Nasjonal retningslinje · trinnvis legemiddelbehandling',checkedAt:'2026-12-12'},
 copdAcute:{title:'Helsedirektoratet – forverring av kols',url:'https://www.helsedirektoratet.no/retningslinjer/kols/behandling-ved-forverringer-av-kols',version:'Nasjonal retningslinje · akutt vurdering og oppfølging',checkedAt:'2026-12-12'},
 gold:{title:'GOLD – internasjonalt supplement om KOLS',url:'https://goldcopd.org/wp-content/uploads/2026/11/GOLD-2027-POCKET-GUIDE-v1.1-20Nov2026_WMV.pdf#page=29',version:'GOLD 2027 · figur 3.8, oppstart uten tidligere vedlikeholdsbehandling',checkedAt:'2026-12-12'},
 asthmaNo:{title:'Helsenorge – astma hos voksne',url:'https://www.helsenorge.no/sykdom/astma-og-allergi/astma-hos-voksne',version:'Helsedirektoratet · november 2026',checkedAt:'2026-12-12'},
 ginaSevere:{title:'GINA – utredning og behandling av alvorlig astma',url:'https://ginasthma.org/wp-content/uploads/2026/06/GINA-Severe-Asthma-Guide-2026-WEB-WMS.pdf',version:'GINA Severe Asthma Guide 2026 · ungdom og voksne',checkedAt:'2026-12-12'},
 severeAsthma:{title:'Norsk forening for lungemedisin – alvorlig astma hos voksne',url:'https://www.legeforeningen.no/contentassets/9768b9ea8ed94cfaa89598e18fb2945b/praktisk-veileder-for-alvorlig-astma-hos-voksne.pdf',version:'Norsk bakgrunnsveileder · revisjonsdato uavklart',checkedAt:'2026-12-12'},
 gina:{title:'GINA – astma hos voksne',url:'https://ginasthma.org/wp-content/uploads/2026/07/GINA-Summary-Guide-2026-WEB-WMS.pdf',version:'GINA 2026 Summary Guide · symptomer, risiko, behandlingstrinn og anfall',checkedAt:'2026-12-12'},
 ginaRisk:{title:'GINA – legemidler og tilleggssykdom',url:'https://ginasthma.org/wp-content/uploads/2026/05/GINA-2026-Strategy-Report-WMS.pdf',version:'GINA 2026 Strategy Report · betablokkere og samtidig kols',checkedAt:'2026-12-12'},
 steroidDm:{title:'Helsedirektoratet – diabetes ved sykdom og steroidbehandling',url:'https://www.helsedirektoratet.no/retningslinjer/diabetes/behandling-med-blodsukkersenkende-legemidler-ved-diabetes/blodsukkersenkende-behandling-ved-interkurrent-sykdom-og-steroidbehandling',version:'Nasjonal diabetesretningslinje',checkedAt:'2026-12-12'},
 ccsEsc:{title:'ESC – kronisk koronarsykdom',url:'https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/chronic-coronary-syndromes/',version:'ESC 2024 · utredning, angina, PCI og forebygging',checkedAt:'2026-12-12'},
 acsEsc:{title:'ESC – akutte koronarsyndromer',url:'https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/acute-coronary-syndromes/',version:'ESC 2023 · AKS, antitrombotisk plan og type 2-infarkt',checkedAt:'2026-12-12'},
 angina:{title:'Helsenorge – stabil angina',url:'https://www.helsenorge.no/sykdom/hjerte-og-kar/stabilanginapectoris/',version:'Symptomer og behandling',checkedAt:'2026-12-12'},
 acute:{title:'Helsenorge – hjerteinfarkt',url:'https://www.helsenorge.no/sykdom/hjerte-og-kar/hjerteinfarkt/',version:'Symptomer og akutt hjelp',checkedAt:'2026-12-12'},
 afHel:{title:'Helsenorge – atrieflimmer',url:'https://www.helsenorge.no/sykdom/hjerte-og-kar/atrieflimmer/',version:'Symptomer, EKG og behandling',checkedAt:'2026-12-12'},
 afEsc:{title:'ESC – atrieflimmer og atrieflutter',url:'https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/atrial-fibrillation/',version:'ESC 2024 · diagnostikk og AF-CARE, kap. 3–9',checkedAt:'2026-12-12'},
 flutter:{title:'Legemiddelhåndboka – atrieflutter',url:'https://www.legemiddelhandboka.no/hjerte-og-karsykdommer/hjerterytmeforstyrrelser/atrierelaterte-rytmeforstyrrelser/atrieflutter',version:'Atrierelaterte rytmeforstyrrelser',checkedAt:'2026-12-12'},
 lipidProfile:{title:'Helsedirektoratet – utredning av lipidverdier',url:'https://www.helsedirektoratet.no/retningslinjer/forebygging-av-hjerte-og-karsykdom/utredning-av-lipidverdiene-ved-primaer-og-sekundaerforebygging-av-hjerte-og-karsykdom',version:'Nasjonal retningslinje · lipidprofil og arvelige tilstander',checkedAt:'2026-12-12'},
 lipidPrimary:{title:'Helsedirektoratet – statiner i primærforebygging',url:'https://www.helsedirektoratet.no/retningslinjer/forebygging-av-hjerte-og-karsykdom/legemidler-ved-primaerforebygging-av-hjerte-og-karsykdom',version:'Nasjonal retningslinje · primærforebygging',checkedAt:'2026-12-12'},
 lipidSecondary:{title:'Helsedirektoratet – sekundærforebygging',url:'https://www.helsedirektoratet.no/retningslinjer/forebygging-av-hjerte-og-karsykdom/legemidler-ved-sekundaerforebygging-etter-pavist-hjertesykdom-aterosklerose-og-iskemisk-hjerneslag',version:'Nasjonal retningslinje · lipidsenkende behandling',checkedAt:'2026-12-12'},
 lipidDm:{title:'Helsedirektoratet – statiner ved diabetes',url:'https://www.helsedirektoratet.no/retningslinjer/diabetes/legemidler-til-forebygging-av-makrovaskulaere-senkomplikasjoner-ved-diabetes',version:'Nasjonal diabetesretningslinje · makrovaskulære komplikasjoner',checkedAt:'2026-12-12'},
 lipidLhb:{title:'Legemiddelhåndboka – hyperlipidemi',url:'https://www.legemiddelhandboka.no/extended/hjerte-og-karsykdommer/hyperlipidemi',version:'T8 · hyperlipidemi, sekundærforebygging',checkedAt:'2026-12-12'},
 lipidTg:{title:'Metodebok – triglyserider',url:'https://ab.metodebok.no/index.php?action=topic&item=DhhHbUVv',version:'Analyse og prøvetaking',checkedAt:'2026-12-12'},
 lipidFh:{title:'OUS – familiær hyperkolesterolemi',url:'https://www.oslo-universitetssykehus.no/behandlinger/familier-hyperkolesterolemi/',version:'Lipidklinikken · diagnose og behandling',checkedAt:'2026-12-12'},
 lipidLpa:{title:'OUS – forhøyet Lp(a)',url:'https://www.oslo-universitetssykehus.no/behandlinger/lipoproteina-lpa--forhoyet-verdi-av-lpa-i-blodet/',version:'Risikovurdering og oppfølging',checkedAt:'2026-12-12'},
 norrisk:{title:'Helsedirektoratet – risikovurdering og tiltaksgrenser',url:'https://www.helsedirektoratet.no/retningslinjer/forebygging-av-hjerte-og-karsykdom/risikovurdering-og-grense-for-legemiddelbehandling-ved-forebygging-av-hjerte-og-karsykdom',version:'Nasjonal retningslinje · NORRISK 2',checkedAt:'2026-12-12'},
 norriskCalc:{title:'Åpne NORRISK 2 hos Helsedirektoratet',url:'https://hjerterisiko.helsedirektoratet.no/',version:'Kalkulator uten synlig utgavedato · ingen opplysninger overføres fra gjennomgangen',checkedAt:'2026-12-12'},
 hfCurrent:{title:'ESC – hjertesvikt, klassifikasjon og behandling',url:'https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/heart-failure/',version:'ESC 2026 · kap. 3.3, 6 og dekompensert hjertesvikt',checkedAt:'2026-12-12'},
 htWorkup:{title:'Helsedirektoratet – kartlegging av hypertensjon',url:'https://www.helsedirektoratet.no/retningslinjer/forebygging-av-hjerte-og-karsykdom/kartlegging-av-hypertensjon-ved-forebygging-av-hjerte-og-karsykdom',version:'Nasjonal retningslinje · utredning og henvisning',checkedAt:'2026-12-12'},
 dmKidney:{title:'Helsedirektoratet – nyrefunksjon ved diabetes',url:'https://www.helsedirektoratet.no/retningslinjer/diabetes/nyresykdom-ved-diabetes/laboratorieprover-for-kontroll-av-nyrefunksjon-egfr-og-u-akr-henvisning-til-spesialisthelsetjenesten-og-forsiktighetsregler-ved-lav-gfr',version:'Nasjonal retningslinje · eGFR og U-AKR',checkedAt:'2026-12-12'},
 dmOne:{title:'Helsedirektoratet – insulin ved diabetes type 1',url:'https://www.helsedirektoratet.no/retningslinjer/diabetes/behandling-med-blodsukkersenkende-legemidler-ved-diabetes/insulinbehandling-og-behandlingsmal-ved-diabetes-type-1',version:'Nasjonal retningslinje · diabetes type 1',checkedAt:'2026-12-12'},
 dmAcute:{title:'Legemiddelhåndboka – diabetisk ketoacidose',url:'https://www.legemiddelhandboka.no/endokrine-sykdommer/diabetes-mellitus/glukosesenkende-behandling/diabetisk-ketoacidose',version:'T3 · akutte komplikasjoner',checkedAt:'2026-12-12'},
 dmDapa:{title:'Felleskatalogen – Forxiga',url:'https://www.felleskatalogen.no/medisin/forxiga-astrazeneca-579695',version:'Preparattekst · diabetes type 1 og ketoacidose',checkedAt:'2026-12-12'},
 pregnancyBp:{title:'Helsedirektoratet – preeklampsi',url:'https://www.helsedirektoratet.no/retningslinjer/svangerskapsomsorgen/preeklampsi',version:'Nasjonal retningslinje · svangerskapsomsorgen',checkedAt:'2026-12-12'},
 htTherapy:{title:'Helsedirektoratet – blodtrykksbehandling ved primærforebygging',url:'https://www.helsedirektoratet.no/retningslinjer/forebygging-av-hjerte-og-karsykdom/legemidler-ved-primaerforebygging-av-hjerte-og-karsykdom',version:'Blodtrykksbehandling · 05.12.2024',checkedAt:'2026-12-12'},
 htTargets:{title:'Helsedirektoratet – oppfølging, blodtrykksmål og lipidmål',url:'https://www.helsedirektoratet.no/retningslinjer/forebygging-av-hjerte-og-karsykdom/oppfolging-og-mal-for-kontroll-ved-forebygging-av-hjerte-og-karsykdom',version:'Oppfølging og mål · 05.03.2018',checkedAt:'2026-12-12'},
 htDiabetes:{title:'Helsedirektoratet – blodtrykksmål ved diabetes',url:'https://www.helsedirektoratet.no/retningslinjer/diabetes/legemidler-til-forebygging-av-makrovaskulaere-senkomplikasjoner-ved-diabetes',version:'Blodtrykksbehandling ved diabetes · 05.12.2024',checkedAt:'2026-12-12'},
 htAlbumin:{title:'Helsedirektoratet – blodtrykksbehandling ved albuminuri',url:'https://www.helsedirektoratet.no/retningslinjer/diabetes/nyresykdom-ved-diabetes/blodtrykksbehandling-ved-albuminuri',version:'Diabetes og albuminuri · 20.12.2019',checkedAt:'2026-12-12'},
 htEsc:{title:'ESC – hypertensjon og samtidig hjertesvikt',url:'https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/elevated-blood-pressure-and-hypertension/',version:'ESC 2024 · utredning, legemiddelvalg, mål og hjertesvikt',checkedAt:'2026-12-12'},
 htArni:{title:'Felleskatalogen – Entresto',url:'https://www.felleskatalogen.no/medisin/entresto-novartis-612705',version:'Preparattekst · dosering, kontraindikasjoner og interaksjoner',checkedAt:'2026-12-12'},
 hf:{title:'Norsk cardiologisk selskap – hjertesvikt i allmennpraksis',url:'https://www.legeforeningen.no/contentassets/ee690b8c98084969ba2057ba4b4fe336/2024-08-veileder-hjertesvikt-i-allmennpraksis.pdf',version:'August 2024 · norsk fagforeningsveileder',checkedAt:'2026-12-11'},
 hfIndex:{title:'Norsk cardiologisk selskap – aktuelle hjertesviktanbefalinger',url:'https://www.legeforeningen.no/foreningsledd/fagmed/norsk-cardiologisk-selskap/arbeidsgrupper/ag-hjertesvikt/anbefalinger-for-utredning-og-behandling-av-hjertesvikt/',version:'Kildeoversikt datert 27.10.2026',checkedAt:'2026-12-11'},
 diabetes:{title:'Helsedirektoratet – behandling og behandlingsmål ved diabetes type 2',url:'https://www.helsedirektoratet.no/retningslinjer/diabetes/behandling-med-blodsukkersenkende-legemidler-ved-diabetes/blodsukkersenkende-behandling-og-behandlingsmal-ved-diabetes-type-2',version:'Nasjonal faglig retningslinje · delanbefalinger har ulike revisjonsdatoer',checkedAt:'2026-12-11'},
 dapagliflozin:{title:'EMA – Forxiga, norsk preparatomtale',url:'https://www.ema.europa.eu/no/documents/product-information/forxiga-epar-product-information_no.pdf',version:'EMA 12.03.2026 · punkt 4.1–4.4',checkedAt:'2026-12-11'}
};
const TREATMENT_SHARED_HF_DIABETES={
 title:'Når diabetes type 2 og hjertesvikt forekommer samtidig',
 paragraphs:[
  'Undersøk om SGLT2-hemmer med hjertesviktindikasjon er vurdert. Dapagliflozin har egen indikasjon ved symptomatisk kronisk hjertesvikt hos voksne, også når ytterligere HbA1c-senkning ikke er nødvendig.',
  'Vurder nyrefunksjon, blodtrykk, væskestatus og ketoacidoserisiko. Samtidig vanndrivende behandling gjør væskestatus særlig relevant. Se preparatomtalen for vilkår og oppfølging.'
 ],sources:['diabetes','dapagliflozin']
};
const HT_DIABETES_GOAL='Helsedirektoratets diabetesretningslinje foreslår vanligvis under 135/85 mmHg. Vurder alder, nyresykdom, ortostatisme, bivirkninger og pasientens ønsker før målet avtales.';
const HT_HF_GOAL='Ved symptomatisk hjertesvikt angir ESC 2024 et mål på 120–129/70–79 mmHg hvis behandlingen tolereres. Bekreft trykket utenfor legekontoret. Ved systolisk hjertesvikt bør et lavere trykk alene ikke føre til at veltolerert hjertesviktbehandling reduseres.';
const HT_COMORBIDITY={
 title:'Hypertensjon sammen med hjertesvikt eller diabetes',
 paragraphs:[
  'Ved hjertesvikt bør du avklare EF, symptomer, væskestatus og hvilke legemidler som gir prognosegevinst. '+HT_HF_GOAL,
  HT_DIABETES_GOAL+' Ved type 2-diabetes, hypertensjon og bekreftet moderat albuminuri anbefales ACE-hemmer eller ARB. Kontroller kalium og nyrefunksjon.',
  'Ved både diabetes og hjertesvikt bør det avtales ett samlet blodtrykksmål. Sjekk særlig om hjertesviktbehandlingen allerede omfatter en ACE-hemmer, ARB eller ARNI. Sakubitril/valsartan inneholder en ARB og skal ikke kombineres med ACE-hemmer eller en ekstra ARB.'
 ],sources:['htDiabetes','htAlbumin','hf','htEsc','htArni']
};
const HT_OVERVIEW={
 id:'hypertension',title:'Hypertensjon',version:'1',checkedAt:'2026-12-12',
 scope:'Voksne med bekreftet hypertensjon i stabil fase. Ved hjerte- eller nyresykdom må behandlingen også vurderes ut fra den aktuelle organsykdommen.',
 boundary:'Barn, graviditet, sekundær hypertensjon og akutte tilstander krever egne råd. En enkelt måling fastsetter verken diagnose eller behandlingsmål.',
 introduction:'Avklar målemetode, gjennomsnitt, samlet hjerte- og karrisiko, organskade og faktisk bruk. Vurder levevaner og toleranse. Flere legemiddelgrupper kan være aktuelle i kombinasjon.',
 rows:[
  {id:'ht-ras',group:'ACE-hemmer eller angiotensinreseptorblokker (ARB)',examples:'Ramipril eller losartan.',purpose:'Vanlige førstevalg. Albuminuri og hjertesvikt kan påvirke valget.',question:'Er kreatinin, eGFR og kalium kontrollert? Sjekk om det allerede brukes en annen hemmer av renin-angiotensinsystemet. Unngå ACE-hemmer sammen med ARB.',sources:['htTherapy','htAlbumin','htEsc','hf']},
  {id:'ht-ccb',group:'Kalsiumblokker av dihydropyridintypen',examples:'Amlodipin.',purpose:'Vanlig førstevalg eller tillegg ved behov for mer blodtrykkssenkning.',question:'Har det oppstått ankelødem? Ved hjertesvikt må typen kalsiumblokker avklares. ESC fraråder ikke-dihydropyridiner ved hjertesvikt.',sources:['htTherapy','htEsc']},
  {id:'ht-diuretic',group:'Tiazid eller tiazidlignende diuretikum',examples:'Hydroklortiazid eller indapamid.',purpose:'Vanlig førstevalg eller del av en kombinasjon.',question:'Hvordan er natrium, kalium, nyrefunksjon og væskestatus? Avklar om et diuretikum brukes mot høyt blodtrykk eller væskeopphopning ved hjertesvikt.',sources:['htTherapy','htEsc','hf']},
  {id:'ht-beta',group:'Betablokker ved tilleggsindikasjon',examples:'Bisoprolol eller metoprolol depot ved hjertesvikt med redusert EF.',purpose:'Kan være del av hjertesviktbehandlingen. Ingen generell forventning om betablokker ved ukomplisert hypertensjon.',question:'Hvilken indikasjon er dokumentert? Avklar EF, puls, blodtrykk og toleranse.',sources:['htTherapy','hf','htEsc']}
 ],
 considerations:['I generell norsk forebygging er vanlig mål under 140/90 mmHg på kontoret og under 135/85 ved hjemmemåling. Over 80 år angis vanligvis systolisk mål under 150 mmHg. Vurder egne råd ved tilleggssykdom.',
 'Målegrense og individuelt behandlingsmål er forskjellige. Vurder stående blodtrykk ved svimmelhet og tilpass målet ved skrøpelighet.'],
 sources:['htTherapy','htTargets','htEsc'],combined:HT_COMORBIDITY,related:['heart-failure','type-2-diabetes']
};
const LIPID_SECONDARY_GOALS='Ved etablert aterosklerotisk sykdom angir Helsedirektoratet LDL under 1,8 mmol/L og Legemiddelhåndboka under 1,4 mmol/L. Avklar hvilken kilde og hvilket mål behandlingsplanen bygger på.';
const LIPID_OVERVIEW={
 id:'lipids',title:'Dyslipidemi og hjerte-kar-forebygging',version:'1',checkedAt:'2026-12-12',
 scope:'Voksne i stabil fase. Avklar om formålet er å forebygge en første hendelse eller nye hendelser ved etablert aterosklerotisk sykdom.',
 boundary:'Barn, svangerskap, akutt sykdom og dialyse krever egne vurderinger. En lipidkode, hjertesvikt eller atrieflimmer alene fastslår ikke sekundærforebygging.',
 introduction:'Kartlegg lipidprofil, ubehandlede verdier, familiehistorie, levevaner og mulige sekundære årsaker. Kontroller faktisk bruk, toleranse og interaksjoner før endringer vurderes.',
 rows:[
  {id:'lip-first',group:'Primærforebygging',examples:'Levevanetiltak og eventuelt statin, for eksempel atorvastatin.',purpose:'Forebygge første hjerte- og karhendelse. Samlet risiko og særskilte risikotilstander avgjør.',question:'Er NORRISK 2 relevant? I alderen 45–74 år brukes aldersavhengige grenser. Ved diabetes, organskade eller arvelig hyperlipidemi gjelder særskilte vurderinger.',sources:['lipidPrimary','norrisk','norriskCalc']},
  {id:'lip-established',group:'Sekundærforebygging',examples:'Intensiv statinbehandling etter toleranse.',purpose:'Redusere risiko for nye hendelser ved påvist aterosklerotisk sykdom.',question:'Er sykdom og indikasjon bekreftet? '+LIPID_SECONDARY_GOALS,sources:['lipidSecondary','lipidLhb']},
  {id:'lip-addition',group:'Manglende måloppnåelse eller intoleranse',examples:'Ezetimib. For utvalgte pasienter kan PCSK9-hemmer være aktuelt.',purpose:'Ytterligere LDL-reduksjon ved behov.',question:'Er etterlevelse, bivirkninger og høyeste tolererte statinbehandling avklart? Kontroller gjeldende preparatomtale og vilkår for eventuell tilleggsbehandling.',sources:['lipidSecondary','lipidPrimary','lipidLhb']},
  {id:'lip-special',group:'Arvelig lipidforstyrrelse eller høye triglyserider',examples:'Familiær hyperkolesterolemi, kombinert hyperlipidemi og hypertriglyseridemi.',purpose:'Skille livslang LDL-belastning fra risiko ved svært høye triglyserider.',question:'Avklar familiehistorie, mulige sekundære årsaker og behov for spesialist. Triglyserider ≥ 10 mmol/L gir økt risiko for pankreatitt.',sources:['lipidProfile','lipidFh','lipidTg']}
 ],
 combined:{title:'Diabetes og nyresykdom endrer risikovurderingen',paragraphs:['Ved diabetes og uten kjent hjerte- og karsykdom er et veiledende LDL-mål under 2,5 mmol/L. Ved etablert aterosklerotisk sykdom vurderes målet for sekundærforebygging.','Ved kronisk nyresykdom vurderes statinindikasjon særskilt. Kontroller nyrefunksjon, dose og interaksjoner.'],sources:['lipidDm','lipidPrimary','htTargets']},
 related:['type-2-diabetes','hypertension'],
 considerations:['Ved primærforebygging finnes det ikke ett universelt LDL-mål. Risikogrense, indikasjon for behandling og avtalt LDL-mål er forskjellige størrelser.','Vurder funksjon, skrøpelighet og forventet nytte hos eldre.'],sources:['lipidPrimary','lipidSecondary','norrisk']
};
const TREATMENT_OVERVIEWS=[
 {id:'heart-failure',title:'Hjertesvikt',version:'2',checkedAt:'2026-12-12',
  scope:'Voksne med stabil, symptomatisk kronisk hjertesvikt og dokumentert EF ≤ 40 %. Dette er et avgrenset oppslag, ikke en klassifikasjon av alle former for hjertesvikt.',
  boundary:'Ukjent EF, høyere EF, akutt forverring, barn og graviditet krever egne vurderinger. Diagnosekoden alene avgjør ikke hvilken behandling som passer.',
  introduction:'Undersøk grunnbehandlingen samlet og dokumenterte grunner til avvik. Eksemplene er ikke en liste der alle preparatene skal kombineres.',
  rows:[
   {id:'hf-raas',group:'ACE-hemmer / ARNI, eventuelt ARB',examples:'Ramipril eller enalapril; sakubitril–valsartan. ARB, f.eks. kandesartan, etter vurdering.',purpose:'Grunnbehandling',question:'Hvilket alternativ er valgt, og hvorfor? Alternativene skal ikke summeres.',sources:['hf']},
   {id:'hf-beta',group:'Betablokker',examples:'Bisoprolol, metoprolol depot eller karvedilol.',purpose:'Grunnbehandling',question:'Er toleranse, puls og blodtrykk vurdert?',sources:['hf']},
   {id:'hf-mra',group:'Mineralkortikoidreseptorantagonist (MRA)',examples:'Spironolakton eller eplerenon.',purpose:'Grunnbehandling',question:'Er kalium, nyrefunksjon og tidligere intoleranse avklart?',sources:['hf']},
   {id:'hf-sglt2',group:'SGLT2-hemmer',examples:'Dapagliflozin eller empagliflozin.',purpose:'Grunnbehandling',question:'Er behandlingen vurdert, og er individuelle vilkår avklart?',sources:['hf','dapagliflozin']},
   {id:'hf-diuretic',group:'Slyngediuretikum ved væskeopphopning',examples:'Furosemid eller bumetanid.',purpose:'Avvanning og symptomlindring',question:'Foreligger stuvning eller væskeopphopning? Fravær er ikke i seg selv en behandlingsmangel.',sources:['hf']}
  ],
  considerations:['Ved EF over 40 og under 50 % skiller begrepene i norsk veileder fra 2024 og ESC 2026 seg. Ved bekreftet symptomatisk hjertesvikt omtaler ESC 2026 SGLT2-hemmer og MRA på tvers av EF. Avklar preparatets indikasjon, nyrefunksjon og kalium. Ved EF ≥ 50 % må tidligere EF og objektive hjertefunn avklares før eventuell HFpEF.','Oppslagets legemiddelgrupper erstatter ikke vurdering av årsak, øvrige sykdommer, ikke-medikamentelle tiltak eller behov for spesialistoppfølging.'],
  sources:['hf','hfCurrent','hfIndex'],related:'type-2-diabetes'
 },
 {id:'type-2-diabetes',title:'Diabetes type 2',version:'1',checkedAt:'2026-12-11',
  scope:'Voksne med diabetes type 2. Legemiddelvalg vurderes sammen med levevaner, individuelt mål, øvrige sykdommer og pasientens ønsker.',
  boundary:'Barn, graviditet, type 1-diabetes og akutte metabolske tilstander er ikke dekket. Et legemiddel kan ha flere behandlingsformål.',
  introduction:'Valgene nedenfor er alternativer og betingede tillegg. Alle legemiddelgruppene skal ikke nødvendigvis finnes i listen.',
  rows:[
   {id:'dm-metformin',group:'Metformin',examples:'Metformin.',purpose:'Vanlig førstevalg ved behov for blodsukkersenkende legemiddel',question:'Tolereres behandlingen, og tillater nyrefunksjon og øvrige forhold bruk? Kontroller gjeldende preparatomtale.',sources:['diabetes']},
   {id:'dm-sglt2',group:'SGLT2-hemmer',examples:'F.eks. dapagliflozin eller empagliflozin.',purpose:'Blodsukker og eventuelle andre behandlingsformål',question:'Foreligger hjertesvikt eller nyresykdom som påvirker valget? Se eget avsnitt nedenfor.',sources:['diabetes','dapagliflozin']},
   {id:'dm-alternatives',group:'Andre alternativer eller tillegg',examples:'GLP-1-reseptoragonist, DPP-4-hemmer, sulfonylurea eller insulin.',purpose:'Individuelt tilpasset blodsukkerbehandling',question:'Er det behov for ytterligere behandling? Vurder effekt, hypoglykemi, vekt, komorbiditet og preferanser.',sources:['diabetes']}
  ],
  considerations:['HbA1c-målet er ofte omkring 53 mmol/mol. Et mål på 53–64 mmol/mol kan være aktuelt ved betydelig komorbiditet, lang sykdomsvarighet eller hypoglykemirisiko. Målet må fastsettes individuelt.',
   'Pioglitazon kan gi væskeretensjon og forverre hjertesvikt. Undersøk sikkerheten i gjeldende preparatomtale dersom legemidlet brukes.'],
  sources:['diabetes'],related:'heart-failure'
 },
 HT_OVERVIEW,
 LIPID_OVERVIEW,
 {
  id:'af',title:'Atrieflimmer og atrieflutter',version:'1',checkedAt:'2026-12-12',
  scope:'Voksne med dokumentert klinisk atrieflimmer i stabil fase. Avklar rytmen med EKG.',
  boundary:'Flutter, kortvarige apparatregistreringer og uavklart rytme krever egen vurdering. Akutt ustabilitet krever øyeblikkelig hjelp.',
  introduction:'Skill mellom nyoppdaget, paroksysmal, persisterende og permanent atrieflimmer. Permanent betyr at pasient og behandler har valgt å avstå fra videre forsøk på å gjenopprette sinusrytme.',
  rows:[
   {id:'af-stroke',group:'Slagforebygging',examples:'Oral antikoagulasjon med DOAK eller vitamin K-antagonist.',purpose:'Redusere risiko for emboli. ASA erstatter ikke antikoagulasjon ved atrieflimmer.',question:'Bekreft risikofaktorer i CHA₂DS₂-VA. Ved 1 poeng vurderes antikoagulasjon. Fra 2 poeng anbefales den hos egnede pasienter. Mekanisk klaff og moderat eller alvorlig mitralstenose krever vitamin K-antagonist fremfor DOAK.',sources:['afHel','afEsc','afGuide']},
   {id:'af-rate',group:'Frekvenskontroll',examples:'Betablokker eller digoksin. Verapamil eller diltiazem er bare aktuelt ved EF over 40 %.',purpose:'Lindre symptomer og begrense høy ventrikkelfrekvens.',question:'Avklar hvilepuls, EF, blodtrykk og symptomer. Et innledende mål under 110 slag/min i hvile må tilpasses, særlig ved vedvarende symptomer eller mulig takykardiutløst hjertesvikt.',sources:['afEsc','afGuide']},
   {id:'af-rhythm',group:'Rytmekontroll',examples:'Konvertering, antiarytmikum eller ablasjon.',purpose:'Redusere symptomer og hos utvalgte pasienter bedre prognosen.',question:'Avklar debut, strukturell hjertesykdom og antikoagulasjon før og etter prosedyre. Slagrisiko vurderes også ved gjenopprettet sinusrytme.',sources:['afHel','afEsc']}
  ],
  combined:{title:'Når flere tilstander påvirker valget',paragraphs:['Hjertesvikt, hypertensjon og diabetes inngår i risikovurderingen. Kontroller nyrefunksjon, vekt, blødning, interaksjoner og preparatets dosevilkår. Avklar egen indikasjon og varighet ved samtidig platehemmer.'],sources:['afEsc']},
  related:['heart-failure','hypertension','type-2-diabetes'],
  considerations:['Ved typisk eller atypisk flutter må rytme, ablasjonsmulighet og slagforebygging vurderes særskilt.'],sources:['flutter','afEsc']
 },
 {
  id:'coronary',title:'Koronarsykdom, angina og tidligere infarkt',version:'1',checkedAt:'2026-12-12',
  scope:'Stabil koronarsykdom og oppfølging etter avklart hendelse hos voksne.',
  boundary:'Mistanke om akutt koronarsyndrom, også ustabil angina, krever øyeblikkelig hjelp. Ring 113. Oversikten er ikke en akuttprosedyre.',
  introduction:'Avklar sykdomsmekanisme, symptomutvikling, dato for siste hendelse, eventuell stent eller bypass og hva som er avtalt ved utskrivning.',
  rows:[
   {id:'cad-relief',group:'Anfallsbehandling og symptomkontroll',examples:'Hurtigvirkende nitroglyserin. Betablokker eller kalsiumantagonist til forebygging av anfall.',purpose:'Færre anfall og bedre funksjon ved stabil angina.',question:'Hvordan er hvilepuls, blodtrykk og EF? Ved vasospasme vurderes særlig kalsiumantagonist. Mikrovaskulær angina krever avklart mekanisme.',sources:['angina','ccsEsc']},
   {id:'cad-secondary',group:'Forebygge nye hendelser',examples:'Statin og vanligvis én platehemmer ved etablert obstruktiv sykdom uten langvarig antikoagulasjon.',purpose:'Redusere risiko for nye aterosklerotiske hendelser.',question:'Er aterosklerose dokumentert? Ved type 2-infarkt må utløsende tilstand og underliggende karfunn avklares særskilt.',sources:['lipidSecondary','ccsEsc','acsEsc']},
   {id:'cad-pci',group:'Etter akutt koronarsyndrom eller PCI',examples:'ASA og P2Y12-hemmer i en avgrenset periode der det er indisert.',purpose:'Forebygge nye hendelser og stenttrombose.',question:'Kontroller skriftlig plan, stoppdatoer, behov for antikoagulasjon, nyrefunksjon og blødning. Skill mellom planlagt PCI og akutt hendelse.',sources:['acsEsc','ccsEsc','daptGuide']}
  ],
  combined:{title:'Ved atrieflimmer og hjertesvikt',paragraphs:['Avklar antikoagulasjonsindikasjon før platehemmere vurderes. Hjertesvikt og redusert EF påvirker valg av symptomlindrende behandling.'],sources:['afEsc','ccsEsc']},
  related:['lipids','af','heart-failure'],considerations:['Kontroller blodtrykk, lipidmål, diabetes, røyking, aktivitet og deltakelse i hjerterehabilitering.'],sources:['lipidSecondary','htTargets']
 },
 {
  id:'asthma',title:'Astma',version:'1',checkedAt:'2026-12-12',
  scope:'Voksne med bekreftet astma. Vurder symptomkontroll de siste fire ukene og risiko for nye anfall separat.',
  boundary:'Akutt forverring krever egen vurdering. Ved alvorlige pustevansker ring 113. Bruk egne veiledere for barn og gravide.',
  introduction:'Bekreft variabel luftstrømsobstruksjon. Kartlegg dagplager, nattlige oppvåkninger, aktivitetsbegrensning og faktisk bruk av behovsmedisin. Sjekk teknikk og etterlevelse før endring.',
  rows:[
   {id:'as-ics',group:'Betennelsesdempende behandling',examples:'Inhalasjonssteroid (ICS). GINA foretrekker lavdose ICS/formoterol ved behov på trinn 1–2.',purpose:'Forebygge alvorlige anfall også ved sjeldne plager.',question:'Er det et egnet og godkjent preparat og en egnet styrke? Korttidsvirkende beta-2-agonist (SABA) alene er ikke tilstrekkelig ved astma.',sources:['asthmaNo','gina']},
   {id:'as-mart',group:'Regelmessig vedlikeholdsbehandling',examples:'GINA spor 1, trinn 3–4. Lav eller middels vedlikeholdsdose ICS/formoterol med samme inhalator ved behov (MART).',purpose:'Bedre symptomkontroll og redusere forverringer.',question:'Ved annet behandlingsspor, kontroller steroiddekning og tilhørende behovsinhalator. Andre kombinasjoner med langtidsvirkende beta-2-agonist (LABA) kan ikke uten videre brukes som MART.',sources:['gina']},
   {id:'as-severe',group:'Ved vedvarende dårlig kontroll',examples:'Spesialistvurdering av fenotype, langtidsvirkende muskarinantagonist (LAMA) eller biologisk behandling.',purpose:'Forebygge nye forverringer og begrense behov for systemiske steroider.',question:'Er diagnosen bekreftet og behandlingen optimalisert? Avklar allergi, eosinofile og eventuelt FeNO. Enkeltverdier er ikke behandlingsindikasjon.',sources:['ginaSevere','severeAsthma','gina']}
  ],
  combined:{title:'Samtidig hjerte- eller lungesykdom',paragraphs:['Vurder andre årsaker til tungpust. Ved astma sammen med KOLS må behandlingen inneholde ICS. Avklar indikasjon og risiko ved betablokkere.'],sources:['ginaRisk']},
  related:['heart-failure','copd'],considerations:['Avtal skriftlig egenbehandlingsplan, kontroll av teknikk og tidspunkt for oppfølging.'],sources:['asthmaNo','gina']
 },
 {
  id:'copd',title:'KOLS',version:'1',checkedAt:'2026-12-12',
  scope:'Voksne med bekreftet KOLS i stabil fase. Skill symptombyrde, grad av luftstrømsobstruksjon og risiko for forverringer.',
  boundary:'Forverring krever egen vurdering. En enkelt ratio, emfysem eller langvarig hoste er ikke tilstrekkelig for å fastslå KOLS.',
  introduction:'Vurder spirometri mot nedre normalgrense, tungpust, aktivitet og forverringer siste år. Kontroller inhalasjonsteknikk, røykestatus, ernæring og behov for lungerehabilitering.',
  rows:[
   {id:'copd-start',group:'Symptomer og vedlikehold',examples:'Ved sporadiske symptomer kan korttidsvirkende bronkodilatator være aktuelt. Ved daglige symptomer eller hyppige forverringer vurderes LAMA eller LABA.',purpose:'Lindre tungpust, bedre aktivitet og redusere forverringer.',question:'Er astma også til stede? Da er inhalasjonssteroid (ICS) grunnbehandling.',sources:['copdNo']},
   {id:'copd-dual',group:'Utilstrekkelig effekt',examples:'Kombiner langtidsvirkende muskarinantagonist (LAMA) og langtidsvirkende beta-2-agonist (LABA).',purpose:'Bedre bronkodilatasjon når ett langtidsvirkende middel ikke er nok.',question:'Kontroller faktisk bruk og utstyr før opptrapping. Ved fortsatt forverring vurderes ICS ut fra obstruksjon, forverringer og eosinofile i stabil fase.',sources:['copdNo','copdTest']},
   {id:'copd-gold',group:'Internasjonalt supplement ved oppstart',examples:'GOLD 2027 skiller mellom gruppe A, B og E. Én moderat eller alvorlig forverring siste år er nok for E.',purpose:'Beskrive utgangspunktet hos pasienter uten tidligere vedlikeholdsbehandling.',question:'GOLD og den norske retningslinjen bruker ulike grenser og behandlingssteg. Ikke bruk oppstartsgruppene som automatisk bytteregel.',sources:['copdNo','gold']}
  ],
  combined:{title:'Ved astma eller hjertesykdom',paragraphs:['Astma med KOLS krever ICS-holdig behandling. Vurder andre årsaker til tungpust, blant annet hjertesvikt og rytmeforstyrrelse.'],sources:['copdNo','copdTest','ginaRisk']},
  related:['asthma','heart-failure'],considerations:['Ved forverring vurder endring fra vanlig funksjon og oksygenmetning. Kontroller egenbehandlingsplan og avtal ny vurdering.'],sources:['copdAcute']
 }
];
