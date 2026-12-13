# Legemiddelkontroll – omfang og kildekontroll

Gjennomgått 15.11.2026. Kode: `medicine-checks.js`; presentasjon: `medicine-checks-ui.js` og `lrp-signals-ui.js`. Dette er kildebaserte kontrollpunkter for vurdering, ikke en validert algoritme som påviser mangel, feilbehandling eller forsinkede prøver.

## Avgrensning

- Den nye kategorien krever registrert voksen alder og aktiv behandling. Pausert/seponert behandling og oppgitt «bruker ikke» utelates.
- Treff bygger på ATC og sikre FEST-virkestoffkoblinger. Kombinasjonspreparater støttes når katalog-ID og ATC stemmer. Manglende kobling gir ikke grunnlag for å gjette virkestoff.
- Tilleggsbehandling som ikke gjenkjennes i listen må avklares; fritekst og tilskudd uten sikker kode kan ikke sikkert utelukkes.
- Ingen nye prøvedatoer eller automatiske doseringsråd. Pasientopplysninger og prøvetall legges ikke i lenken til kildefanen.
- Gul sirkel med utropstegn skiller kategorien fra interaksjonstrekanten. Fargen angir kontrolltype, ikke alvorlighetsgrad. Flere treff samles i én knapp per legemiddel.

## Automatiske kontrollpunkter

| Regel | Viktige vilkår | Kildereferanser i koden |
| --- | --- | --- |
| Metformin / B12 | Risiko og symptomer må vurderes. Ikke tilskudd til alle. | mcMetformin, mcB12 |
| PPI / varighet, B12 og Mg | Fast behandling, ukjent varighet eller minst 13 uker. 13 uker er en lokal avgrensning, ikke en dokumentert terskel for B12-mangel. | mcB12, mcMg |
| Metotreksat / folsyre | Ukentlig faktisk dose; inflammatorisk ATC eller kodet inflammatorisk indikasjon; folsyre/folinat ikke gjenkjent i aktiv liste. Onkologisk ATC uten slik indikasjon er utelatt. | mcMtx |
| Metotreksat / intervall og oppfølging | Skiller inflammatorisk ukentlig behandling fra kreftprotokoller; påminnelse om blodstatus, lever og nyre. | mcMtx, mcMtxMonitor |
| Litium | Konsentrasjon, væske/salt, nyre, elektrolytter, tyreoidea og kalsium. | mcLithium |
| Amiodaron | Langtidsoppfølging; injeksjon/infusjon utelates. Lungesymptomer utredes målrettet. | mcAmiodarone |
| DOAK | Preparat- og indikasjonsspesifikt dosegrunnlag, blødning, blodstatus, nyre og lever. | mcDoac |
| ACE-hemmer / ARB | Kalium, nyrefunksjon og blodtrykk. | mcRaas |
| Spironolakton | Kalium og nyre; oppfølging tilpasses indikasjon. SPS-kilden beskriver hjertesvikt. | mcSpironolactone |
| Opioid / laksantia | Fast bruk, ikke behovsbruk, ingen aktive laksantia gjenkjent. Registrert diaré/ileus/ileostomi undertrykker treffet. | mcOpioid, mcStart |
| NSAID / gastrobeskyttelse | Systemisk middel og alder minst 65, ulcusanamnese eller antitrombotisk/glukokortikoid behandling. Ingen PPI/misoprostol gjenkjent. Vurder først om NSAID er egnet. | mcNsaid, mcScottish |
| Glukokortikoid / beinhelse | Fast peroral behandling med registrert varighet over 13 uker; samlet frakturrisiko må vurderes. | mcSteroid |
| Tredobbel nyrekombinasjon | Aktiv NSAID + ACE-hemmer/ARB + diuretikum. Faktisk samtidig bruk må avklares; ingen automatisk seponering. | mcScottish |

START-referansen har sin egen målgruppe. De generelle kontrollpunktene anvender også legemiddelspesifikke kilder; dette utvider ikke START-reglenes aldersvilkår. Helsedirektoratets opioidkapittel omhandler palliasjon ved kreft; øvrige situasjoner krever kontroll av preparatomtale, tarmfunksjon og indikasjon.

## Dekning av den innsendte LRP-oversikten

De eksisterende STOPP/START-, STOPPFrail-, STOPPFall-, NorGeP-, Beers-, ACB-, PIPC- og SADMAN-oppslagene beholdes. DMPs sjekkliste, ThinkCascades, PINCER, skotske risikoindikatorer og SPS-oppfølging er lagt til som kilder og samlet i Hjelp og praktisk støtte i gjennomgangen.

Åtte gjennomgangsspørsmål dekker formål, kombinasjoner, nye symptomer, mulig manglende behandling, oppfølging, dose/bruk, samlet belastning og akutt sykdom/endring. Det er også manuelle kontrollpunkter for beinhelse, sekundærforebygging, hjertesvikt og ICS ved astma. Disse er ikke alle nye automatiske varsler. Eksisterende START og CHA₂DS₂-VA brukes der deres vilkår gjelder. Datoavhengige PINCER-indikatorer beregnes ikke automatisk.

## Kildegrunnlag og vedlikehold

Fullstendige URL-er finnes i `IMMMedicineChecks.sources` og i fagkildebiblioteket. Tekstene er egne sammendrag. Gjennomgangen brukte MHRA, NICE NG239, Legemiddelhåndboka, Helsedirektoratet, NHS SPS, DMP, Scottish Government 2026–2029, den opprinnelige ThinkCascades-publikasjonen og OpenSAFELYs PINCER-beskrivelse. NICE-siden ble kontrollert i nettleseren etter at teksthenting ble avvist.

Kildeendringer og medisinske terskler må gjennomgås faglig. FEST-synk oppdaterer preparatkoblinger, ikke automatisk innholdet i disse faglige reglene. Ved utvidelse kreves referanse, tydelig målgruppe, relevante unntak og tester med både treff og ikke-treff.

## Kontroll

`test_medicine_checks.cjs` dekker 61 positive/negative tilfeller, inaktiv behandling, varighet, onkologisk/inflammatorisk metotreksat, registrert tilleggsbehandling, kombinasjonspreparater, katalogmismatch, uendret pasientdata, kildelenker, symbol og Hjelp. Hele bygge- og regresjonsløpet ble kjørt. Nettleserkontroll brukte kun syntetiske tilfeller på en separat lokal opprinnelse.

Dette verifiserer implementerte regler og grensesnitt; det dokumenterer ikke full klinisk validering eller uttømmende dekning av alle LRP.

## Utvidelse fra fagheftenes sikkerhetsnotater, 02.12.2026

Første avgrensede del omfatter sju kontrollpunkter. Fagheftenes relevante sider er lest, og opplysningene kontrollert mot utgiverens kilder 01.–02.12.2026. Dette innebærer ikke at alle 73 hefter / 941 sider er ferdig gjennomgått.

| Kontrollpunkt | Faghefte / PDF-side | Verifisert kilde og avgrensning |
|---|---|---|
| Warfarin / INR | Atrieflimmer, farmakologi s. 4 | Legemiddelhåndboka, warfarin: regelmessig INR og indikasjonsspesifikt mål. Ingen målverdi beregnes. ASA og DOAK utelates. |
| Digoksin / toleranse og oppfølging | Atrieflimmer, farmakologi s. 6 | Legemiddelhåndboka, digoksin (endret 07.07.2026): symptomer, nyre, elektrolytter og konsentrasjonsmåling i klinisk sammenheng. Kun tablett/kapsel i dette kontrollpunktet. Eksisterende renal-/kaliumkontroll beholdes. |
| Insulin / identitet og bruk | Diabetes type 1, farmakologi s. 5–7 | Legemiddelhåndboka, insulin/insulinanaloger (endret 08.07.2026): preparat, styrke, utstyr, hypoglykemi og faktisk bruk. Ingen type 1-diagnose utledes, og ingen automatisk omregning mellom insuliner. |
| Statin / effekt og muskelplager | Dyslipidemi, farmakologi s. 3, 7–8 | Legemiddelhåndboka, statiner (revidert 10.04.2025): klinisk oppfølging; CK ved symptomer/mistanke, ikke rutine hos alle. Ezetimib alene utelates. |
| Levotyroksin / administrasjon | Endokrine sykdommer, farmakologi s. 3–4 | Levaxin SPC 1999-06020, pkt. 4.2–4.5. Heftets generelle «ofte minst 4 timer» er ikke gjort til felles regel: Levaxin angir minst to timer til jern/kalsium, mens andre kombinasjoner har andre intervaller. Kontroller valgt produkts SPC. Biotin kan påvirke prøvesvar. |
| Karbimazol / faresignaler | Endokrine sykdommer, farmakologi s. 6 | Neo-Mercazole SPC 0000-02893, pkt. 4.4: pasientinformasjon om agranulocytose, akutt legevurdering/blodstatus ved symptomer. Produktspesifikt: ikke automatisk utvidet til PTU. Behandling endres ikke av appen. |
| Klozapin / ANC, tarm og avbrudd | Schizofreni/psykose, farmakologi s. 8, 10 | Leponex SPC 0000-07578, pkt. 4.2/4.4/4.5 og DMPs presisering 13.03.2026. ANC-plan og dosetitrering etter avbrudd er separate spørsmål. Ingen automatisk ANC-frekvens eller dosering beregnes. |

Fullstendige kildeadresser finnes i `sources` og vises fra kontrollknappen og i Hjelp. Norsk emne-/preparatkilde brukes uten å legge inn en mer generell diagnoseveileder som ikke nødvendigvis gjelder indikasjonen.

De sju nye reglene krever eksplisitt voksen alder, aktiv listeføring og kjent passende legemiddelform. Seks gjelder tablett/kapsel; insulin krever injeksjons-/infusjonsform. Ukjent form gir ikke varsel. Stoffidentitet bygger på ATC og eksisterende sikre FEST-koblinger. Å åpne et generelt kildeoppslag med bare ATC er ikke en ny klinisk vurdering av pasienten.

Testene dekker hvert nytt kontrollpunkt med faktisk FEST-preparat og negative kontroller: barn/ukjent alder, pausert/seponert/ikke brukt, ukjent/lokal form, feil katalog-ID, andre stoffer i naboklassen og eksisterende personvern-/UI-kontroller. Full dokumentgjennomgang og ytterligere kontrollpunkter gjenstår.

### Endokrinologi: utvidet kontroll, 02.12.2026

Behandlingsheftet (16 sider) og farmakologiheftet (12 sider) er nå lest i sin helhet som tekst. Dette er ikke en full revalidering av alle heftets doser eller akuttprotokoller.

- `mc-adrenal-plan`: hydrokortison/kortisonacetat (H02AB09/H02AB10), voksen, aktiv bruk, tablett/kapsel og eksplisitt ICD-10 E27.1–E27.4 eller E89.6. Kilde: [Metodebok, Diakonhjemmet 10.03.2025](https://metodebok.no/index.php?action=topic&item=NvWp2S8Q), deretter [Legemiddelhåndboka](https://www.legemiddelhandboka.no/extended/endokrine-sykdommer/binyrebarksykdommer/binyrebarksvikt/kronisk-binyrebarksvikt), begge lest 02.12.2026. Gjelder sykdomsplan, steroidkort og nødmedisin, ikke automatisk stressdose. Behandlingsheftet s. 9–13/15 og farmakologi s. 9–12. E23.0, E27, E27.8/9, ICPC-restkoder og fritekst er for uspesifikke. Andre steroidpreparater, injeksjoner og ukjent form er utenfor denne regelen.
- `mc-fludrocortisone-monitor`: H02AA02, voksen og aktiv tablett/kapsel. [Florinef i Felleskatalogen](https://www.felleskatalogen.no/medisin/florinef-viatris-559161), basert på SPC 02.09.2026, lest 02.12.2026. Blodtrykk, vekt/væske og elektrolytter; ingen diagnose utledes. Heftenes behandlingsdel s. 10/15 og farmakologi s. 10. Det valgte preparatets SPC vises i tillegg via eksisterende kildepanel.
- Levotyroksin-kontrollen nevner avklaring/behandling av binyrebarksvikt før oppstart, kontrollert mot Levaxin SPC pkt. 4.3–4.4. Ikke en påstand om at pasienten har kortisolmangel.

Helsedirektoratets treff om henvisningsprioritet og barn er ikke brukt som behandlingskilder for denne voksenkontrollen. Metodebok prioriteres der kapitlets målgruppe er relevant. Akuttbehandlingsdoser, graviditetsvalg, laboratoriegrenser, PTU-spesifikke råd og radiojod/kirurgi er ikke automatisert. Relevante fagkilder finnes i kildeoversikten; fravær av et kontrollpunkt betyr ikke at disse forholdene er undersøkt.

### Frekvens- og rytmemidler, 02.12.2026

Atrieflimmer: behandlingsheftet (17 sider) og farmakologiheftet (13 sider) lest som full tekst. Sikkerhet/monitorering i behandling s. 7–8/11–12 og farmakologi s. 5–10 er sammenholdt med gjeldende norske virkestoffomtaler. Fem avgrensede kontrollpunkter, alle voksen + aktiv tablett/kapsel:

| Regel / ATC | Verifisering og avgrensning |
|---|---|
| `mc-flecainide-monitor` / C01BC04 | [LHB flekainid](https://www.legemiddelhandboka.no/extended/virkestoff/flekainid), revidert 10.04.2025: EKG/QRS, hjertefunksjon, nyre/lever, proarytmi. AF-/flutterspesifikke hensyn er betinget tekst; indikasjon utledes ikke. Ingen automatisk AV-knuteblokker eller QRS-grense. |
| `mc-dronedarone-monitor` / C01BD07 | [LHB dronedaron](https://www.legemiddelhandboka.no/extended/dronedaron), endret 24.06.2026: hjerte-/lever-/nyrekontroll, rytme og kontraindikasjoner. Ikke blandet med amiodaron. Ingen automatisk seponering eller prøvedato beregnes. |
| `mc-sotalol-monitor` / C07AA07 | [LHB sotalol](https://www.legemiddelhandboka.no/extended/sotalol), endret 26.06.2026, og [Sotalol Viatris](https://www.felleskatalogen.no/medisin/sotalol-viatris-viatris-564085): QT, nyre, puls og elektrolytter. Egen regel; ikke utvidet til andre betablokkere. Eksisterende renal-/kaliumvarsler beholdes. |
| `mc-beta-pulse` / C07AB02, C07AB07 | [Metoprolol](https://www.legemiddelhandboka.no/extended/virkestoff/metoprolol) og [bisoprolol](https://www.legemiddelhandboka.no/extended/virkestoff/bisoprolol), revidert 02.12.2025: puls, toleranse, EKG etter behov, formulering og planlagt seponering. Kun disse to virkestoffene, også sikker FEST-kombinasjonskobling. Ikke øyedråper eller andre betablokkere. |
| `mc-ccb-conduction` / C08DA01, C08DB01 | [Verapamil](https://www.legemiddelhandboka.no/extended/virkestoff/verapamil) og [diltiazem](https://www.legemiddelhandboka.no/extended/virkestoff/diltiazem), endret 26.02.2026: ledning, hjertefunksjon, kombinasjoner og toleranse. Amlodipin/dihydropyridiner utelates. |

Alle kildene lest 02.12.2026. Norsk virkestoffkilde prioriteres for kontrollpunkter som også gjelder andre indikasjoner enn AF; diagnosekapitler blandes ikke inn uten indikasjon. Eksisterende antikoagulasjons-, warfarin-, digoksin- og amiodaronkontroller supplerer dette. Dosevalg, akuttkonvertering, prosedyregrenser og manglende behandling automatiseres ikke fra disse heftene.

### Diabetes: avgrenset sikkerhetsutvidelse, 02.12.2026

Full tekst lest i type 1-behandling (13 sider), type 1-farmakologi (10), type 2-behandling (15), type 2-farmakologi (12) og komplikasjonsheftet (13). Det innebærer ikke at alle dosetabeller, internasjonale 2026-henvisninger eller akuttprotokoller er revalidert. Seks nye kontrollpunkter krever voksen alder, aktiv bruk og kjent passende form:

| Kontrollpunkt | Faghefte / PDF-side | Kontrollert grunnlag og avgrensning |
|---|---|---|
| Sulfonylurea, A10BB | Type 2-farmakologi s. 7/11; komplikasjoner s. 2–3/12 | [LHB sulfonylurea](https://www.legemiddelhandboka.no/extended/sulfonylureaderivater), endret 08.07.2026. Langvarig/tilbakevendende hypoglykemi, måltider og risiko. Ikke metformin, SGLT2, DPP-4 eller glinider. Tablett/kapsel; sikre FEST-komponenter støttes. Ingen automatisk seponering. |
| Rybelsus | Type 2-behandling s. 7; farmakologi s. 5/12 | [LHB semaglutid](https://www.legemiddelhandboka.no/extended/virkestoff/semaglutid), endret 03.11.2026, deretter [Rybelsus](https://www.felleskatalogen.no/medisin/rybelsus-novo-nordisk-675190) og [sikkerhetsbrev 23.07.2025](https://www.felleskatalogen.no/medisin/dokument/brev-helsepersonell-rybelsus). Krever bekreftet Rybelsus i FEST, A10BJ06 og oral form. Virkestoff/innskrevet navn alene er ikke nok: oral Wegovy må ikke få Rybelsus-spesifikke formuleringer. Ingen doseomregning. |
| Semaglutid injeksjon, A10BJ06 | Type 2-farmakologi s. 5; behandling s. 7/13 | [LHB semaglutid](https://www.legemiddelhandboka.no/extended/virkestoff/semaglutid) og overordnet inkretinomtale: faktisk produkt/indikasjon, toleranse, dehydrering, syn og kombinasjoner. Ingen diabetes-/fedmediagnose utledes. Tabletter og andre GLP-1-stoffer får ikke denne regelen. Ingen generell perioperativ pausefrist eller automatisk insulinreduksjon. |
| Tirzepatid, A10BX16 | Type 2-farmakologi s. 5; behandling s. 7 | [LHB tirzepatid](https://www.legemiddelhandboka.no/extended/virkestoff/tirzepatid), endret 13.09.2026. GIP/GLP-1 skilles fra ren GLP-1. Kjent injeksjon, korrekt utstyr/styrke, GI-/væskerisko og samtidige hypoglykemimidler. Ingen overføring av dosering fra semaglutid. |
| Pioglitazon, A10BG03 | Type 2-farmakologi s. 9; behandling s. 8 | [Pioglitazone Accord](https://www.felleskatalogen.no/medisin/pioglitazone-accord-accord-605883), kontraindikasjoner/forsiktighet: hjerte/væske, lever, hematuri/blærekreft, bruddrisiko og fortsatt nytte. Kun oral form. Ingen påstand om påvist kontraindikasjon. |
| Finerenon, C03DA05 | Type 2-farmakologi s. 10; behandling s. 10/13 | [Kerendia](https://www.felleskatalogen.no/medisin/kerendia-bayer-ag-713225): kalium/eGFR, interaksjoner og indikasjon. LHB-omtalen fra 2025 sier fortsatt at hjertesvikt ikke er godkjent indikasjon; den brukes derfor ikke som hovedkilde til dagens indikasjon/dosering. Ingen felles dosegrense, ingen utvidelse til spironolakton/eplerenon. |

Metformin/B12-kontrollen har nå norsk [Glucophage SPC 0000-05204, pkt. 4.4](https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-05204.pdf) som første kilde i stedet for MHRA; klinisk regel uendret. Kildene ovenfor lest 02.12.2026. Kilderekkefølgen gjelder relevante kapitler; et diabeteskapittel legges ikke foran preparatsikkerhet ved ukjent indikasjon.

Eksisterende SADMAN dekker individuell sykdomsplan for metformin/SGLT2/sulfonylurea, og eksisterende nyrekontroller dekker utvalgte stoffer. De erstattes ikke av nye generelle stoppregler. Kontroller for øvrige GLP-1-stoffer, DPP-4/GLP-1-kombinasjoner og en eksplisitt diagnosebundet type 1-/pumpeplan gjenstår å vurdere. Lest tekst er ikke det samme som full implementering.

Kildeavvik registrert for brukerens lokale rapport: type 2-behandlingsheftet s. 5/12 angir metformin kontraindisert ved GFR ≤30. Glucophage SPC pkt. 4.2/4.3 angir <30 (inkluderer 30 i 30–44-tabellen). Felleskatalogens tabell og kontraindikasjonsavsnitt er innbyrdes ulike på dette punktet. Ingen ny dosegrense er lagt inn i appen, og original-PDF er urørt.

490 målrettede legemiddelkontroller, 95 LRP- og 88 SADMAN-kontroller bestod: positive og negative treff, alder, bruk, former, bekreftet/ubekreftet Rybelsus, annet oralt semaglutid og kombinasjoner. SU-kombinasjon testes med uttrykkelig fiktivt kataloggrunnlag siden gjeldende FEST-uttrekk ikke har en slik kombinasjon; pioglitazon/metformin testes med faktisk FEST-preparat.

### Hjertesvikt/hypertensjon: avgrenset sikkerhetsutvalg, 02.12.2026

Full tekst lest i hypertensjon behandling/farmakologi (19/6 sider) og hjertesvikt behandling/farmakologi (17/11 sider). Eksisterende RAAS-, spironolakton-, digoksin-, puls-, SADMAN- og Triple whammy-kontroller er beholdt. Tre tillegg krever voksen alder, aktiv bruk og kjent oral tablett-/kapselform:

| Kontroll | Notatsted | Verifisert kilde og avgrensning |
|---|---|---|
| `mc-arni-monitor`, C09DX04 | Hjertesvikt farmakologi s. 5; behandling s. 9/15 | [Entresto](https://www.felleskatalogen.no/medisin/entresto-novartis-612705), kontraindikasjoner/forsiktighet: 36 timers intervall til/fra ACE-hemmer, ingen separat ARB, angioødem, BT/K/nyre og BNP/NT-proBNP. Gjelder ikke valsartan alene eller andre ARB-kombinasjoner. Ingen automatisk kontroll av siste dosetid eller behandlingsendring. |
| `mc-eplerenone-monitor`, C03DA04 | Hjertesvikt farmakologi s. 6; behandling s. 10/15 | [Eplerenon Accord norsk SPC](https://produktinformasjon.legemiddelsok.no/preparatomtaler/15-10919.pdf), pkt. 4.2–4.5: K/nyre, kontrolltidspunkter, CYP3A4 og øvrige relevante kombinasjoner. Spironolakton/finerenon får ikke dette preparatspesifikke rådet. |
| `mc-ivabradine-monitor`, C01EB17 | Hjertesvikt farmakologi s. 8; behandling s. 12 | [Ivabradine Accord norsk SPC](https://www.ema.europa.eu/no/documents/product-information/ivabradine-accord-epar-product-information_no.pdf), pkt. 4.2–4.5: puls, sinusrytme, AF, syn, mat og interaksjoner. Legemidlet fastslår ikke hjertesvikt/AF; ingen automatisk oppstart, dosering eller seponering. |

Kildene lest 02.12.2026. Notatene viser til LHB sakubitril/valsartan (sist endret 2017), ivabradin (2018) og eplerenon (2026). Ved kontroll finnes vesentlige avvik: ivabradinomtalen oppgir ≥70/min ved hjertesvikt, mens SPC oppgir ≥75/min; LHBs felles MRA-kontraindikasjonstekst (>6 mmol/l) kan ikke brukes som eplerenons oppstartsgrense (>5,0 i SPC). Disse generelle omtalene brukes derfor ikke som dosekilder i de nye kontrollpunktene. Ingen slike numeriske behandlingsgrenser er lagt inn. Norske preparatopplysninger brukes; diagnoseavgrensede Metodebok-/Helsedirektoratkapitler tilordnes ikke ved ukjent indikasjon. Dette endrer ikke den strenge leverandørrekkefølgen blant relevante, anvendelige kilder.

Diuretika, karvedilol og øvrige stoffspesifikke hypertensjonsråd gjenstår å vurdere. Full tekstlesing innebærer ikke at alle dosetabeller, EF-definisjoner eller akuttprotokoller er revalidert. Originaldokumenter og referansedata er urørt.
560 målrettede kontroller, 95 LRP-kontroller, 88 SADMAN-kontroller og fullt bygg bestod. Isolert Edge lokalt: tre faktiske FEST-preparater med fiktiv bruk, kildeåpning/URL, alder/pausert behandling, uendret gjennomgang, 1440 px og mørk 390 px uten appfeil/overflyt. Eksisterende RAAS-kort vises i tillegg for ARNI via bekreftet valsartan-komponent; dette er bevart.

### Platehemmere: avgrenset dokumentgjennomgang, 02.12.2026

Full tekst lest i koronarsykdom (behandling 15 / farmakologi 12 sider), hjerteinfarkt (10/8) og TIA/hjerneslag (12/9). Nye kontroller krever voksen, aktiv bruk og kjent oral tablett-/kapselform. ATC/produktkoblingen betyr ikke at en indikasjon er fastslått.

| Kontroll | Verifisert kilde og avgrensning |
|---|---|
| ASA, B01AC06 | [LHB acetylsalisylsyre](https://www.legemiddelhandboka.no/extended/virkestoff/acetylsalisylsyre), endret 24.09.2026: blødning, GI-/allergihistorie, kombinasjoner og inngrepsplan. Egen preparat-ATC må være B01AC eller C10BX i tillegg til bekreftet ASA-komponent. Smertestillende ASA/kodein (N02AJ07) får ikke dette platehemmerpunktet selv om FEST-komponenten også kobler til B01AC06. Ingen slutning om manglende kardiovaskulær indikasjon; andre indikasjoner finnes. |
| Klopidogrel, B01AC04 | [LHB klopidogrel](https://www.legemiddelhandboka.no/extended/virkestoff/klopidogrel), 30.08.2024, så [Plavix](https://www.felleskatalogen.no/medisin/plavix-sanofi-562883): blødning, etterlevelse, CYP2C19 og interaksjoner. LHB angir fem dager før elektiv kirurgi, FK syv; appen gir ingen generell pausefrist. Ingen automatisk gentest. |
| Prasugrel, B01AC22 | [Efient](https://www.felleskatalogen.no/medisin/efient-substipharm-548248): tidligere slag/TIA, alder/vekt, lever og blødningsrisiko. Kjent kontraindikasjon formidles som noe som må avklares, ikke som et påvist pasientfunn. |
| Tikagrelor, B01AC24 | [Brilique](https://www.felleskatalogen.no/medisin/brilique-astrazeneca-569541): blødning, dyspné/bradyarytmi, nyre/urinsyre, lever og CYP3A4. Nye symptomer tilskrives ikke automatisk legemidlet. Ingen felles styrke eller ASA-plan utledes. |
| Dipyridamol, B01AC07 | [LHB dipyridamol](https://www.legemiddelhandboka.no/extended/dipyridamol), 30.08.2024: toleranse, blodtrykk, formulering og faktisk kombinasjon. Bekreftet Diprasorin får ASA- og dipyridamolpunkt; ukjent B01AC30 uten komponentdata får ingen av dem. Ingen automatisk tillegg av ASA. |

Kildene lest 02.12.2026. LHB prasugrel/tikagrelor angir samtidig antikoagulasjon under kontraindikasjoner, mens de aktuelle FK-preparatomtalene omtaler dette under økt blødningsrisiko/forsiktighet. Derfor brukes preparatopplysningene i disse to punktene. Diagnoseavgrensede retningslinjer tilordnes ikke legemidlet alene; den strenge leverandørrekkefølgen blant relevante kilder beholdes.

Ingen universell DAPT-varighet, automatisk pause/seponering eller dosevalg. Akutt reperfusjon og prosedyrer er ikke automatisert. Eksisterende DOAK-/INR- og interaksjonskontroller er bevart. Nitratkontroller og øvrige uimplementerte notater gjenstår.

709 målrettede legemiddelkontroller, 95 LRP- og 88 SADMAN-kontroller samt fullt bygg bestod. Isolert Edge lokalt: fem faktiske FEST-preparater, kildepanel/URL, alder/pausert bruk, ASA-smertestillende negative og Diprasorin med begge kontrollpunkter, uendret gjennomgang, 1440 px og mørk 390 px uten appfeil eller overflyt. Første nettlesertest antok to separate Diprasorin-lenker; eksisterende samlet lenke med to kildekort ble deretter korrekt kontrollert. Notatsteder: koronarsykdom farmakologi s. 5/9/11, hjerteinfarkt farmakologi s. 2/7 og TIA/iskemisk slag farmakologi s. 3/7/8.

### Nitrater: formavgrenset kontroll, 02.12.2026

Notatsteder: koronarsykdom farmakologi s. 4/9, hjerteinfarkt farmakologi s. 4. To nye punkter krever voksen og aktiv bruk (inkludert faktisk behovsmedisin):

- `mc-gtn-use`, C01DA02: bare kjent sublingvalspray/-tablett eller resoriblett. Infusjon, plaster, rektalsalve, vanlig/depot-tablett, inhalasjons-/nesespray og ukjent form utelates. [LHB glyseryltrinitrat](https://www.legemiddelhandboka.no/extended/virkestoff/glyseryltrinitrat), endret 26.06.2026, etterfulgt av norsk [Nitrolingual SPC](https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-07089.pdf) og [Nitroglycerin Orifarm SPC](https://produktinformasjon.legemiddelsok.no/preparatomtaler/11-8186.pdf), pkt. 4.2–4.5. Spray-/tablettråd skilles i teksten; ingen overføring av dose mellom former.
- `mc-ismn-use`, C01DA14: kjent oral tablett/kapsel. [LHB isosorbidmononitrat](https://www.legemiddelhandboka.no/extended/virkestoff/isosorbidmononitrat), 25.11.2024, og [Imdur SPC](https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-07933.pdf). Faktisk formulering/dosetid, toleranse, hypotensjon og PDE5-interaksjon. Depotrådet uttrykkelig betinget av depotform. Ikke utvidet til isosorbiddinitrat eller nicorandil.

Alle lest 02.12.2026. [Helsenorge, ustabil angina](https://www.helsenorge.no/sykdom/hjerte-og-kar/ustabil-angina-pectoris/), Helsedirektoratet 17.08.2026, støtter akutt vurdering ved nye/forverrede symptomer. Dette er betinget symptomveiledning, ingen diagnosetildeling. Ingen akutt doseringsalgoritme, generell ventetid ved brystsmerter eller automatisk nitratfri periode. LHB og SPC har ulike intervallangivelser; valgt preparatomtale/individuell plan må brukes. Riociguat-interaksjonen er uttrykkelig i Nitrolingual SPC. Eksisterende FEST-interaksjoner beholdes.

786 målrettede legemiddelkontroller, 95 LRP- og 88 SADMAN-kontroller samt fullt bygg bestod. Isolert Edge lokalt: faktisk Nitrolingual, Nitroglycerin Orifarm og Imdur med fiktiv bruk; kildepanel/URL, ukjent alder/pausert behandling, negative infusjons-/plasterpreparater, uendret tilstand, 1440 px og mørk 390 px uten appfeil/overflyt.


## Diuretika og karvedilol – 03.12.2026

Tre nye kontrollpunkter bygger på sikkerhetsnotatene i hypertensjon farmakologi s. 2, hjertesvikt farmakologi s. 6–7, AKI behandling s. 5–6 / farmakologi s. 4 og CKD farmakologi s. 6. AKI- og CKD-heftene er lest som full tekst; dette er ikke full revalidering av alle dosetabeller eller akuttråd.

- `mc-loop-monitor`: furosemid C03CA01 og bumetanid C03CA02. Væskestatus, respons, blodtrykk og elektrolytt-/nyreoppfølging. Ingen automatisk pause ved ødem eller dårlig nyretall, ingen automatisk K-tilførsel.
- `mc-hctz-monitor`: hydroklortiazid C03AA03, inkludert katalogbekreftede kombinasjoner. Elektrolytter, urinsyre, glukose, sol-/UV-beskyttelse og mistenkelige hudforandringer. Indapamid, metolazon og øvrige diuretika arver ikke hydroklortiazidrådene.
- `mc-carvedilol-monitor`: karvedilol C07AG02. Puls, ortostatisme, ledning/lunge og stabilitet ved hjertesvikt; ingen overføring til labetalol eller automatisk HF-diagnose.

Alle tre krever kjent tablett-/kapselform, eksplisitt voksen alder og aktiv bruk. Injeksjon, mikstur, dråper og ukjent form er ikke kartlagt i disse kontrollpunktene. Eksisterende nyre-, SADMAN-, puls- og Triple whammy-regler beholdes. Ukjent kombinasjon uten FEST-bekreftelse tillegges ikke HCT.

Lest 03.12.2026:

1. [LHB slyngediuretika](https://www.legemiddelhandboka.no/extended/virkestoff/slyngediuretika), revidert 09.04.2025: dosering, bivirkninger, forsiktighet og kontroll. Ingen fast allopurinol-/kaliumterskel eller prøvefrist kopiert.
2. [LHB tiazider](https://www.legemiddelhandboka.no/extended/virkestoff/tiazider), revidert 09.04.2025: bivirkninger og kontroll. [Esidrex norsk SPC](https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-03892.pdf), pkt. 4.2–4.5: elektrolytter, nyre, hud, akutt øye-/lungereaksjon. Preparatomtalens produktvilkår går foran en generell gruppetekst; appen angir ingen nyregrense eller automatisk pause.
3. [LHB karvedilol](https://www.legemiddelhandboka.no/extended/virkestoff/karvedilol), revidert 02.12.2025: bivirkninger, forsiktighet og oppfølging. Ikke kopiert dose-/akuttprotokoll eller labetalols leverkontroll. En forsøkt Aurobindo-SPC lot seg ikke åpne med nettverktøyet og er ikke brukt som faglig belegg.

Kilderekkefølge Metodebok → Helsedirektoratet → LHB → øvrige gjelder innen relevant kontekst. Generelle virkestoff-/gruppeomtaler brukes her fordi kontrollene også må fungere uten kjent diagnose; et diagnoseavgrenset kapittel skal ikke antyde indikasjon. Valgt preparats SPC er fortsatt tilgjengelig i appen.

Validering: 891 målrettede kontroller, 95 LRP, 88 SADMAN og fullt bygg bestod. Isolert Edge lokalt: faktiske FEST-tabletter for Furix, Burinex, Esidrex og Carvedilol, kildepanel/URL, ukjent alder og pauset bruk, negative nabopreparater/former, uendret gjennomgang, lys 1440 px og mørk 390 px uten appfeil/overflyt. Første nettleserforsøk manglet lokal testserver; etter oppstart bestod flyten. Ingen referansedata eller lagringsskjema endret.

## Dyslipidemi: åtte avgrensede kontroller, 03.12.2026

Utgangspunkt: `Hjerte-kar og slag/7- Dyslipidemi/oppsummering_dyslipidemi_farmakologi.pdf`, PDF-sider 4–8, og det tilhørende behandlingsheftet (begge tidligere lest som full tekst). Kildene nedenfor er kontrollert 03.12.2026. Fullstendige URL-er står i `sources` i koden, i kildepanelet og i Hjelp. Dette er generelle legemiddelkontroller, ikke nye akkumuleringsvarsler eller behandlingsindikasjoner.

| Kontroll | Notatsted | Kilder / avgrensning |
|---|---|---|
| Ezetimib | Farmakologi s. 4/7 | LHB ezetimib + Ezetrol FK: muskel/lever, ciklosporin, warfarin, fibrater. FEST-bekreftet statinkombinasjon støttes; ukjent kombinasjon tolkes ikke. Ingen generell tidsavstand som feilaktig omfatter kolesevelam. |
| Bempedoinsyre | s. 4/7/8 | LHB + norsk Nilemdo-SPC, pkt. 4.4–4.6: urinsyre, lever, statin/fibrat. LHB omtaler senebivirkninger; ingen automatisk senerupturdiagnose eller stoppregel. |
| Evolokumab/alirokumab | s. 5 | LHB PCSK9 + Repatha/Praluent FK: faktisk injeksjon, opplæring, preparatets penn og respons. Ingen felles dose-/intervallregel. |
| Inklisiran | s. 5 | LHB inklisiran + Leqvio FK: helsepersonelladministrering, gitt dose/neste time, nyre/lever og samordning med hemodialyse. Ingen automatisk flytting av dialyse eller injeksjon. |
| Fenofibrat | s. 6/7 | LHB fenofibrat + Thylip FK: nyre/lever, muskel, galle/pankreas, INR og ciklosporin. Generisk kontroll viser uttrykkelig at Thylip er preparatspesifikt; dose-/matvilkår overføres ikke til andre formuleringer. |
| Omacor | s. 6 | LHB omega-3 + Omacor FK: AF-risiko, blødning, lever og behandlingsmål. Krever FEST-bekreftet Omacor; rådene overføres ikke til Vazkepa eller tilskudd. |
| Vazkepa | s. 6 | LHB omega-3 + Vazkepa FK: AF/flutter, blødning, lever og faktisk bruk. Krever FEST-bekreftet Vazkepa til tross for felles C10AX06 med Omacor. |
| Kolesevelam | s. 6 | LHB kolesevelam + Cholestagel FK: tarm/svelging, TG og kombinasjonsspesifikke absorpsjonsinteraksjoner. Ingen felles firetimersregel for alle andre medisiner. |

Alle krever kjent voksen alder og aktiv bruk. De to injeksjonskontrollene godtar kun kjent `Injeksjonsvæske` (eventuelt videre formbeskrivelse), ikke infusjon, blandet injeksjon/infusjon, ukjent form eller tablett. Øvrige krever oral tablett/kapsel. Eksisterende formregler er bevart. Ingen dataformat-, referansedata- eller nyreklassifiseringsendring.

**Kildeavvik:** LHB bempedoinsyre (26.02.2026) kaller amming kontraindisert. Den norske Nilemdo-SPC-en som ble hentet 03.12.2026 åpner i pkt. 4.6 for individuell nytte-/risikovurdering. Avviket merkes synlig ved kilden og i rådet; nyere SPC brukes for dette spørsmålet. Senebivirkninger omtales i LHB og fagheftet, men var ikke funnet i den hentede norske SPC-teksten; ingen frekvens eller automatisk stoppregel overføres. Dette er kildeavvik, ikke bevis på at senebivirkninger er utelukket.

LHBs generelle resinråd om ezetimib må ikke overføres ukritisk til kolesevelam: Cholestagel FK åpner for samtidig bruk med ezetimib/statin. Derfor ingen automatisk tidsregel. Kildeprioritet er bevart blant relevante kilder; diagnosekapitler brukes ikke til å anta pasientens indikasjon. Nye tester dekker aktive/inaktive, alder, former, nabostoffer, kombinasjoner og de to preparatene med delt ATC. Endelig bygg-/nettleser-/publiseringsstatus føres i lokal CURRENT_STATE og lokal delrapport.

**Formfeil rettet:** Felles `lrp-signals.js` søkte tidligere etter `øy` hvor som helst i formen og klassifiserte derfor «ferdigfylt sprøyte» som øyepreparat. Øyegjenkjenningen krever nå ordstart. Ekte øye-/øredråper og øyesalve beholdes som lokale former; faktiske inklisiran- og dalteparinsprøyter er regresjonstestet. Dette retter gjenkjenning, uten nye kliniske terskler.

## Kaliumbindere fra elektrolyttheftene, 03.12.2026

Begge hefter i `Nyre/2- Elektrolyttforstyrrelser/` er lest som full tekst (behandling 13 sider, farmakologi 10 sider). Nye kontroller gjelder patiromer (V03AE09) og natriumzirkoniumsyklosilikat (V03AE10), med kjent `Pulver til mikstur, suspensjon`, voksen alder og aktiv bruk. Ikke brede V03AE-grupperegler: fosfatbindere, polystyrensulfonater, kaliumtilskudd og rektale/parenterale former arver ikke rådene. Ingen nye akuttgrenser, labreferanser eller behandlingsregimer.

Notatsteder: `oppsummering_elektrolyttforstyrrelser_behandling.pdf` s. 7–8 og `oppsummering_elektrolyttforstyrrelser_farmakologi.pdf` s. 6/10. LHBs stoffomtaler og Veltassa/Lokelma FK (pkt. Dosering, Administrering, Forsiktighetsregler, Interaksjoner) er kontrollert 03.12.2026. Eksakte URL-er er i `sources`, i kildepanelet og Hjelp. Behandlingsheftets s. 8 skiller allerede mellom preparatene; ingen feilaktig felles tidsregel kopieres.

- Patiromer: kalium, magnesium og kalsium; mage/tarm, blanding, oppfølging ved pause og preparatets tretimersregel med dokumenterte unntak. Ingen akutt monoterapi eller automatisk pause.
- Natriumzirkoniumsyklosilikat: kalium, natriumbelastning/ødem/hjertesvikt, dialysespesifikk plan, blanding, pH-avhengig opptak og takrolimus. Totimersregelen gjelder relevante kombinasjoner, ikke alle orale midler.

Begge virker i tarmen uten systemisk absorpsjon og får **ikke** nytt renalt akkumuleringssymbol. Dette er oppfølgingskontroller, også når registrert kalium er innen referanseområdet, uten påstand om aktuell hyperkalemi. Øvrige elektrolytthefteråd (KCl, Mg/fosfat, tolvaptan/desmopressin, akuttvæsker og kalsium/benmidler) er ikke implementert i denne utvidelsen. Full lesing betyr ikke full revalidering av samtlige numeriske grenser eller akuttprotokoller.

## Elektrolytter, andre etappe – kontrollert 04.12.2026

Notatgrunnlag: elektrolytter behandling s. 6/10 og farmakologi s. 5/6/8. Fulltekstlesing av 45/46 ble gjort tidligere; seks relevante sider lest på nytt. Fem nye preparatavgrensede kontrollpunkter krever voksen alder, aktiv bruk og FEST-bekreftet preparat samt eksakt form. Det er ikke fem nye fulltekstleste dokumenter. Ingen nye dosegrenser, renal klassifisering eller automatiske tiltak.

| Kontroll | Form og kontrollert kilde |
|---|---|
| Kaleorid / A12BA01 | Depottablett. [LHB kalium](https://www.legemiddelhandboka.no/extended/virkestoff/kalium), revidert 09.04.2025; [norsk SPC](https://produktinformasjon.legemiddelsok.no/preparatomtaler/14-10326.pdf) pkt. 4.2–4.5. Kalium/nyre, interaksjoner, svelging og GI-sikkerhet. |
| Nycoplus Magnesium / A12CC30 | Tyggetablett. [Metodebok/OUS magnesium](https://ab.metodebok.no/index.php?action=topic&item=nxzzdBfw), oppdatert 16.04.2024 (prøvetolkning, ikke doseprosedyre); [norsk SPC](https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-07931.pdf), nyre-/hjertevilkår, toleranse og hjelpestoffer. Ikke alle magnesiumsalter/tilskudd. |
| Addex-Magnesium / B05XA05 | Konsentrat til infusjonsvæske, oppløsning. Samme Metodebok-laboratoriekilde og [SPC](https://produktinformasjon.legemiddelsok.no/preparatomtaler/1998-05615.pdf) pkt. 4.2/4.4/4.9/6.2/6.6. IV må fortynnes; SPC omtaler separat IM uten fortynning. Ingen overføring til andre magnesiumpreparater, ferdige injeksjoner eller eklampsiregimer. |
| Samsca / C03XA01 | Tablett. [LHB tolvaptan](https://www.legemiddelhandboka.no/extended/tolvaptan), endret 24.06.2026; [Samsca](https://www.felleskatalogen.no/medisin/samsca-otsuka-pharmaceutical-563714). Kontrollert SIADH-oppstartsplan, natrium, væske og lever/interaksjoner. Jinarc og andre merkenavn får ikke dette punktet, selv ved samme ATC. Ingen diagnose utledet fra preparatet. |
| Minirin / H01BA02 | Bare lyofilisattablett. [Norsk SPC](https://produktinformasjon.legemiddelsok.no/preparatomtaler/04-2636.pdf), 19.08.2026, pkt. 4.2–4.5. Væskeråd er uttrykkelig betinget av enurese/nokturi; ingen generell væskerestriksjon eller pause ved diabetes insipidus. Nesespray, injeksjon, ordinær tablett, Nocdurna og andre produkter arver ikke rådene. |

Kilderekkefølgen er Metodebok → Helsedirektoratet → LHB → øvrige innen relevant kontekst. Helsedirektoratets spiseforstyrrelsesregimer og refusjonssider brukes ikke som generelle dosekilder for alle pasienter. Metodebok-laboratoriesiden merkes som prøvetolkning. LHBs desmopressin-side kunne ikke åpnes stabilt og brukes ikke som ny lenke.

**Kildeavvik til lokal rapport:** LHB kalium sier 1/2 glass vann og bredt «nyresvikt»; Kaleorid-SPC sier minst ett glass og skiller alvorlig nyresvikt fra individuelt tilpasset dose ved lett/moderat reduksjon. Bruk SPC for dette preparatet. Notatsted: elektrolytter behandling s. 6, som lenker til Kaleorid; dette er en forskjell mellom oppslagskilder, ikke dokumentasjon på at heftet har samme formulering. For Nycoplus er nyresvikt kontraindisert i SPC; dette må ikke mildnes til bare en generell forsiktighetsregel. Addex-SPC skiller IV/IM og skal ikke omtales som «all parenteral bruk må fortynnes».

Gjenstår: parenteralt KCl/fosfat, andre Mg-former, Nocdurna/andre desmopressinformer, Jinarc og øvrige akutt-/spesialistregimer. Disse er ikke erklært faglig fullkontrollert. Referansedata og originale PDF-er er urørt.

## Renal-anemiheftene: ni preparatkontroller, 04.12.2026

Begge hefter i `Nyre/3- Renal Anemi/` er lest i fulltekst (behandling 12 sider, farmakologi 9 sider). Dette gir legemiddelkontroller, ikke automatisk diagnose, jernmangel, dosering eller renalt akkumuleringssymbol. Kildene er kontrollert 04.12.2026. Eksakte URL-er ligger i `sources` i koden og vises i kildepanelet/Hjelp.

| Preparat | Notatsted | Kontrollert grunnlag og avgrensning |
|---|---|---|
| Duroferon / Niferex | Behandling s. 4; farmakologi s. 4 | Metodebok/OUS ferritin (prøvetolkning), LHB peroralt jern og hver preparats FK-tekst. Jernstatus, årsak, toleranse og administrering. Duroferon depottablett skal svelges hel; Niferex enterokapsel kan åpnes uten tygging av innholdet. Ingen felles dosering eller tidsregel. |
| Ferinject | Behandling s. 5; farmakologi s. 4/8 | OUS ferritin + Ferinject FK, Dosering/Forsiktighetsregler: overfølsomhetsberedskap og minst 30 minutters observasjon; fosfatkontroll ved gjentatte høye doser, langvarig behandling eller risikofaktorer. Ingen universell fosfatmangeldiagnose. |
| Monofer / Venofer | Samme sider som IV-jern over | OUS ferritin + egne FK-tekster. Preparatets dose/fortynning/hastighet, reaksjonsberedskap og observasjon. Venofer bare IV. B03AC er felles, så ATC alene er utilstrekkelig. |
| Retacrit / Aranesp / Mircera | Behandling s. 6–8; farmakologi s. 5–6/8 | LHB erytropoietin og derivater + egne FK-tekster. Hb/BT/jernstatus, årsak ved svak respons og PRCA, enhet/intervall/administrering. Retacrit IE, Aranesp/Mircera mikrogram; Aranesp-penn bare SC. Retacrit/Aranesp har også andre indikasjoner enn CKD; ingen renal Hb-grense påtvinges disse. |
| Evrenzo | Behandling s. 8; farmakologi s. 6/8 | LHB gruppeomtale + Evrenzo FK + KDIGO 2026 executive summary s. 8–9. Hb-respons, annen anemiårsak, tromboserisiko, dosedager, interaksjoner og kontraindikasjoner. KDIGO fraråder ESA/HIF-PHI samtidig; appen bare ber om avklaring. |

Alle ni krever kjent voksen alder, aktiv bruk, FEST-bekreftet merke og eksakt form. Aranesp godtar både aktuell penn og sprøyte. Andre epoetiner, andre jernsalter/-former, kosttilskudd og ukjente produkter arver ikke disse preparatrådene. Kun et avgrenset tillegg i preparatmatcheren: FEST bruker B03AC (gruppekode) for disse tre IV-jernpreparatene. `catalogAtc` godtar denne eksakte katalogkoden bare sammen med bekreftet merkenavn og form. Den generelle virkestoffutvidelsen krever fortsatt full ATC-kode. Ingen endring i referansedata eller lagringsformat.

Prioritet innen relevant kontekst er Metodebok → Helsedirektoratet → LHB → øvrige. OUS-siden er uttrykkelig prøvetolkning, ikke en doseprosedyre. Helsedirektoratets diabeteskapittel gjøres ikke til generell anemiveileder. LHB-gruppeomtalen åpnes via fungerende `extended/erytropoietin-og-derivater`-alias; direkte underlenke var ustabil i kontrollverktøyet. Preparatspesifikke sikkerhetsråd bygger på egen FK-tekst med lenke videre til SPC.

**Begrensninger:** Heftene omtaler ulike Hb-mål i LHB/SPC og KDIGO; ingen numerisk Hb-/ferritin-/TSAT-grense er lagt inn. KDIGO-utdraget er punktkontrollert, ikke hele retningslinjen. Fullstendige oppstarts-/konverteringsregimer, pediatri, graviditetsbehandling og øvrige preparater er ikke erklært revalidert. Normal ferritin alene fastslår ikke fravær av jernmangel ved inflammasjon. Evrenzos intervallråd henviser til egen omtale, slik at unntak for enkelte fosfatbindere ikke blir en feilaktig klasseregel. Originale PDF-er er urørt og publiseres ikke.

Nettleserkontrollen avdekket at lenker til IV-jern mistet B03AC fordi kilde-URL-en tidligere bare tillot full ATC. URL-en tillater nå B03AC kun når preparatet allerede er bekreftet mot katalogen. Ukjent produkt eller motstridende kode får ikke denne utvidelsen. Positiv lenke-til-panel-test for alle ni og negative identitetstilfeller er lagt til.

## CKD-MBD: ni formavgrensede kontroller, 04.12.2026

Behandlingsheftet (13 sider) og farmakologiheftet (10 sider) i `Nyre/4- CKD - Mineral eller beinsykdom/` er lest i fulltekst. Ni kontrollpunkter dekker syv preparater. Alle krever voksen alder, aktiv bruk, FEST-bekreftet merke og eksakt form. Kildene er kontrollert 04.12.2026; URL-er vises i kildepanelet og Hjelp. Ingen nye diagnoser, laboratoriegrenser, doseregimer eller nyreklassifiseringer beregnes.

| Kontroll | Notatsted | Kilder / avgrensning |
|---|---|---|
| Renvela tablett og pulver, separate regler | Behandling s. 6–7/13; farmakologi s. 4/9 | Metodebok/OUS fosfat (prøvetolkning), LHB hyperfosfatemimidler, Renvela FK. Tablett hel; pulver blandes etter omtalen. Mat, tarmfunksjon, kontrollprøver og konkrete interaksjoner. Ikke Renagel eller ukjent sevelamerform. |
| Fosrenol tyggetablett og pulver, separate regler | Samme binderavsnitt | Samme Metodebok/LHB, Fosrenol FK. Tablett tygges fullstendig; pulver i myk mat, ikke væske. GI-risiko og lever/kalsium. Ikke andre lantanpreparater uten egen kontroll. |
| Velphoro tyggetablett | Behandling s. 7; farmakologi s. 4 | Samme Metodebok/LHB, Velphoro FK. Mat/tygging, jernakkumulering, mørk avføring som kan skjule blødning og interaksjoner. Ikke peroralt jern mot anemi. |
| Cinacalcet Viatris tablett | Behandling s. 9–10; farmakologi s. 7/9 | LHB cinacalcet, egen FK, Parsabiv FK for overgang/kombinasjon. Hypokalsemi, QT, kontrollplan og indikasjon. Ingen påstand om at all bruk er sekundær HPT/dialyse. |
| Parsabiv injeksjonsvæske | Samme sider | LHB etelkalsetid + Parsabiv FK. Hemodialyseplan, korrigert serumkalsium, PTH og overgang fra cinacalcet. Ingen automatisk flytting av dialyse/dose. |
| Etalpha myke kapsler | Behandling s. 8–10; farmakologi s. 6/9 | LHB alfakalsidol + Etalpha FK. Kalsium/fosfat/PTH, mikrogram, kombinasjoner og svelging. Dråper/injeksjon og andre vitamin D-stoffer arver ikke kapselråd. |
| Paricalcitol Alternova myke kapsler | Behandling s. 8–9; farmakologi s. 6 | Egen FK: kalsium/fosfat/PTH, CKD-/dialysespesifikk dosering og interaksjoner. Kreatininpåvirkning uten endring i reell GFR er omtalt før dialyse. Ingen overføring til injeksjonsform eller andre analoger. |

Det nye formnavnet `oralPowder` godtar bare eksakt `Pulver` og brukes kun for FEST-bekreftet Fosrenol. Eksisterende mikstursuspensjon og injeksjonsgjenkjenning er uendret. Preparatspesifikke tidsråd om fosfatbindere overføres ikke til en felles tidsavstand for alle orale legemidler.

**Presisering til PDF-rapporten:** Farmakologi s. 7 sier å unngå dobbel kalsimimetikabehandling «uten plan». Parsabiv FK/SPC sier at pasienter som får etelkalsetid ikke skal få cinacalcet samtidig. Overgang er en egen prosedyre: minst syv dager fra cinacalcet til Parsabiv med tilstrekkelig kalsium; motsatt retning har andre vilkår. Appen bruker den strengere preparatteksten. Behandlingsheftet s. 9–10 er også relevant notatsted.

LHB cinacalcet sier at bruk under 18 år ikke er undersøkt, mens nyere Cinacalcet Viatris-omtale har avgrenset pediatrisk indikasjon. Kilden merkes derfor; appens nye kontroll er fortsatt bare for voksne. KDIGO-/SPC-/Helsedirektoratet-grenser og akuttregimer er ikke slått sammen. Diabetesretningslinjens CKD-kapittel brukes ikke som generell preparatkilde for alle indikasjoner. Metodebok-laboratoriekilden er første relevante kilde for bindernes fosfatoppfølging; øvrig rekkefølge er LHB før FK. Det ble ikke funnet en egnet generell Metodebok-/Helsedirektoratet-preparatveileder for de øvrige kontrollene i denne kontrollen.

Gjenstår blant annet andre merkenavn/former, kalsiumtilskudd, kolekalsiferol/kalsitriol, Etalpha dråper/injeksjon, antiresorptiva og full revalidering av oppstarts-/titreringsregimer. Fravær av nytt kontrollpunkt er ikke en sikkerhetsattest.

## Fire SSRI-preparater og norsk litiumkilde, 05.12.2026

Depresjonsheftene (12 + 11 sider) er lest i fulltekst. Fire nye kontroller krever voksen alder, aktiv bruk, bekreftet FEST-preparat og eksakt form. Ingen depresjonsdiagnose eller nyreklassifisering utledes. Form-/alders-/identitetskrav gjelder også lenkepanelet; ukjent er ikke nei. Eksisterende natrium-, interaksjons- og legemiddel–sykdomsregler er uendret.

| Preparat / form | Notatsted | Kontroll og kilder |
|---|---|---|
| Zoloft filmdrasjert tablett | Behandling s. 4/7/11; farmakologi s. 3/7 | LHB sertralin og Zoloft FK: toleranse, tidlig oppfølging, natrium ved risiko, blødning/serotonerge kombinasjoner og nedtrappingsplan. Kapsel og miksturkonsentrat arver ikke tablettkontrollen. |
| Cipralex filmdrasjert tablett | Samme SSRI-/risikosider | LHB escitalopram og Cipralex FK: QT-kontraindikasjoner, K/Mg/EKG etter risiko, natrium, toleranse og individuell oppfølging. Dråper er ikke dekket av den nye regelen. |
| Fluoxetin Sandoz dispergerbar tablett | Behandling s. 4; farmakologi s. 3/10 | LHB fluoksetin og egen FK: langvarige interaksjoner, særskilt MAO-overgang, metoprolol ved hjertesvikt og formspesifikk administrering. Ikke alle fluoksetinpreparater. |
| Seroxat filmdrasjert tablett | Behandling s. 4/6/11; farmakologi s. 3/10 | LHB paroksetin og Seroxat FK: CYP2D6/tamoksifen, toleranse, glemte doser og seponeringsplager. Ingen automatisk bytteplan. |
| Eksisterende litiumkontroll | Behandling s. 8/10/11; farmakologi s. 8/10 | Norsk LHB litium er lagt før eksisterende NHS SPS. Selve regelen, kontrollrådet og målgruppen er uendret. Prøvetidspunkt/dosemål fastsettes fortsatt individuelt. |

URL-er ligger i `sources` og vises i kildepanelet/Hjelp. Norske virkestoffomtaler prioriteres foran FK/utenlandske kilder. Nasjonale råd bare for eldre/depresjon legges ikke foran et generelt preparatkontrollpunkt som også kan gjelde andre aldre/indikasjoner. Relevant Metodebok/Helsedirektoratet har prioritet når konteksten faktisk passer; ingen irrelevant kilde legges inn for rangeringens skyld.

LHBs generelle SSRI-startdose skal ikke overføres til alle indikasjoner; preparatomtalene har egne regimer. Ingen mg-doser, natriumgrenser, automatisk seponering, graviditetsregimer eller pediatriske råd er implementert her. Gjenstår SNRI, øvrige antidepressiva, kvetiapin/metabolikk og flere preparater/former. Full tekstlesing er ikke en attest for alle notatenes doser eller kliniske påstander.

## Fem øvrige antidepressivakontroller, 05.12.2026

Depresjon farmakologi s. 4–7 er utgangspunktet; de tilknyttede norske preparatkildene og LHB-virkestoffkapitlene er kontrollert på nytt. Fem tillegg krever bekreftet FEST-preparat, eksakt form, voksen alder og aktiv bruk. Eksisterende regler for prøvesvar, legemiddel–sykdom, renal eliminasjon og dataformat er uendret. Ingen diagnose eller doseendring utledes.

| Preparat og eksakt form | Kontroll og avgrensning |
|---|---|
| Efexor Depot, hard depotkapsel | BT/puls, nyre/lever, natrium/blødning/serotonerge kombinasjoner, administrering og individuell avslutningsplan. Ingen dosegrense overføres mellom angst og depresjon. |
| Duloxetine Viatris, hard enterokapsel | Lever-/nyrekontraindikasjoner, BT ved oppstart, CYP1A2/MAO-kombinasjoner, faktisk indikasjon og bruk. Preparatomtalens nyrevilkår bruker CrCl, ikke automatisk eGFR. Ikke Cymbalta/Yentreve eller inkontinensregimer. |
| Remeron, filmdrasjert tablett | Effekt, sedasjon/vekt/fall, organfunksjon og infeksjons-/hud-/leverfaresignaler. Remeron-S er utelatt; tablett- og smelteformråd blandes ikke. |
| Wellbutrin Retard, tablett med modifisert frisetting | Kramperisiko/kontraindikasjoner, BT, søvn, CYP2D6 og organfunksjon. Ikke Zyban eller Mysimba; ingen SSRI-klassifisering. |
| Brintellix, filmdrasjert tablett | Toleranse, CYP2D6/induktorer, serotonerge kombinasjoner og individuell oppfølging. Ingen ny renal akkumuleringsregel; SPC angir ikke dosejustering etter nyre-/leverfunksjon alene. |

Kildelenkene ligger i `sources` og vises i kildepanelet/Hjelp. LHB står foran preparatomtaler/FK. Relevans vurderes før rangering: Helsedirektoratets røykeslutt-/eldre-/slagkapitler er ikke generelle preparatveiledere for disse fem kontrollene. Ingen passende generell preparatveileder i Metodebok/Helsedirektoratet ble funnet i denne kontrollen. Duloxetine Viatris har en forkortet FK-tekst, så den faktiske norske EMA-preparatomtalen pkt. 4.1–4.5 er lest direkte; nettoppslaget til PDF feilet, men offentlig PDF kunne hentes og leses lokalt. Originalheftene er ikke sendt til eksterne tjenester.

Kildeavvik som føres med notatsted i lokal rapport:
- Farmakologi s. 5 lenker LHB L5 og Remeron. LHB mirtazapin omtaler opptil 60 mg. [Remeron-tabletter, pkt. 4.2](https://produktinformasjon.legemiddelsok.no/preparatomtaler/1997-03657.pdf#page=1) angir 15–45 mg som vanlig effektiv døgndose. Kontrollpunktet viser til preparatomtalen uten å angi dose.
- Farmakologi s. 4 lenker LHB L5 og Efexor Depot. LHB venlafaksin omtaler 150 mg morgen + 225 mg kveld ved angst; Efexor-preparatomtalen angir maksimalt 225 mg/døgn for GAD/sosial angst/panikklidelse og et annet maksimum ved depresjon. Appen bruker ingen numerisk maksregel, og lenken merkes.
- Samme side lenker Duloxetine Viatris. LHB angir alvorlig nedsatt leverfunksjon/alvorlig hypertensjon. Egen SPC pkt. 4.3 har leversykdom som fører til nedsatt leverfunksjon og kontraindisert oppstart ved ukontrollert hypertensjon. Appen følger de presise SPC-vilkårene; lenken merkes. Dette er kildeforskjeller, ikke påstander om at alle formuleringene står i PDF-notatet.

Gjenstår flere preparater/former, TCA/MAO-hemmere og kvetiapin/metabolikk. Ingen pediatriske råd, graviditetsregimer, akuttbehandling eller automatiske dose-/bytteplaner lagt inn.

## 11.12.2026 – CrCl-metodekontroll (egen oppgave, utenfor pauset mappegjennomgang)

Ti kontrollpunkter dekker sju virkestoffer fra brukerens liste. De vises under eksisterende Legemiddelkontroll. Krever kjent voksen alder 18–120, aktiv behandling, registrert faktisk bruk og FEST-bekreftet preparat, eksakt ATC og støttet form. Fritekst/ATC alene, barn, ukjent alder, manglende faktisk bruk, pauset/seponert behandling og andre former får ikke disse nye treffene. Dette er metodepåminnelse, ikke påvist feil dose/nyresvikt; ingen eGFR-grense eller nyrediagnose kreves. Akutt/skiftende funksjon, dialyse og graviditet krever særskilt vurdering; standard-CrCl er ikke doseringsråd i disse situasjonene.

| Virkestoff / form | Kontrollert kilde, pkt. 4.2/4.4 | Avgrensning |
|---|---|---|
| Dabigatran, harde kapsler | [Pradaxa norsk EMA-SPC](https://www.ema.europa.eu/no/documents/product-information/pradaxa-epar-product-information_no.pdf) | Cockcroft–Gault før/under voksenbehandling. Pediatrisk granulat utelatt. |
| Rivaroksaban, filmdrasjerte tabletter / harde kapsler | [Xarelto norsk EMA-SPC](https://www.ema.europa.eu/no/documents/product-information/xarelto-epar-product-information_no.pdf), [Rivaroxaban STADA kapsler](https://produktinformasjon.legemiddelsok.no/preparatomtaler/21-14220.pdf) | CrCl-vilkår varierer med indikasjon/styrke. Ingen overføring av AF-regime til VTE/2,5 mg. |
| Apiksaban, filmdrasjerte tabletter | [Eliquis norsk EMA-SPC](https://www.ema.europa.eu/no/documents/product-information/eliquis-epar-product-information_no.pdf) | CrCl ved alvorlig nyresvikt; AF har også alder/vekt/serumkreatinin. Ikke direkte overførbart til VTE. |
| Edoksaban, filmdrasjerte tabletter | [Lixiana norsk EMA-SPC](https://www.ema.europa.eu/no/documents/product-information/lixiana-epar-product-information_no.pdf) | Eksplisitt Cockcroft–Gault; også høy CrCl relevant ved AF. Vekt/P-gp-vilkår må vurderes. |
| Digoksin, tabletter | [Digoxin Orifarm norsk SPC](https://produktinformasjon.legemiddelsok.no/preparatomtaler/12-9042.pdf) | CrCl som vedlikeholdsgrunnlag hos eldre; hos voksne generelt nyre og serumkonsentrasjon. Ingen oppdiktet aldersgrense eller CrCl-algoritme. |
| Gentamicin, tre konkrete preparater/former | [Gensumycin injeksjon](https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-06583.pdf), [Panpharma injeksjon/infusjon](https://produktinformasjon.legemiddelsok.no/preparatomtaler/18-12344.pdf), [B. Braun infusjon](https://produktinformasjon.legemiddelsok.no/preparatomtaler/06-4486.pdf) | Nyregrunnlag sammen med lokal prosedyre, regime og korrekt tatt serumkonsentrasjon. Ikke overfør flerdosetabell til én dose daglig. Ingen universell påstand om at alle lokale regimer krever CG. |
| Valganciklovir, separate tablett-/miksturkontroller | [Valcyte tabletter](https://produktinformasjon.legemiddelsok.no/preparatomtaler/2001-11894.pdf), [Valcyte mikstur](https://produktinformasjon.legemiddelsok.no/preparatomtaler/13-9715.pdf) | Voksnes CrCl-tabell/CG-formel; induksjon/vedlikehold/profylakse må skilles. Tablett-/miksturdoser er ikke fritt ombyttbare. Pediatrisk Schwartz er utenfor. |

Norske/EU-SPC-er er lest i relevante avsnitt 11.12.2026. Pradaxa/Lixiana/Xarelto måtte leses via direkte offentlig PDF-nedlasting da nettverktøyets åpning feilet. Ingen bruker-PDF ble lastet opp. Originalpreparatenes metodegrunnlag brukes for samme virkestoff/form; dette er ikke en attest på individuell gjennomlesing av alle generikas SPC. Valgt katalogpreparats egen SPC følger eksisterende kildepanel.

[Legemiddelhåndboka – nyrefunksjon/dosering](https://www.legemiddelhandboka.no/extended/spesielle-pasientgrupper/legemiddelbruk-og-dosering-ved-nedsatt-nyrefunksjon/nedsatt-nyrefunksjon) står foran preparatomtalene som generell metodekilde. Norske/EU-preparatomtaler avgjør de konkrete vilkårene. Ingen nye dosegrenser eller doseforslag er implementert. Eksisterende DOAK-/digoksinoppfølging er beholdt; nye kontrollpunkter samles under samme knapp. Ingen endring i lagringsformat eller pasientdata i lenkeparametere.

Testgrunnlag: test_medicine_checks.cjs omfatter faktiske katalogformer, alle sju virkestoffer, negative naboer (bl.a. platehemmere, andre antikoagulantia, øyegentamicin, andre antivirale midler), alder/status/faktisk bruk, ukjent/falsk identitet og form, eGFR-uavhengighet, kilder/personvern og uendret tilstand. Se CURRENT_STATE for utførte tester og publisering.

## Preparatspesifikke oppslag 13.12.2026

De 32 reglene merket `verifiedUse` i `medicine-checks.js` er oppslag ved registrert bruk hos voksne. De krever ordinært FEST-preparat med SPC, samsvarende katalog-ID, merkenavn, ATC og godkjent form for oppslaget. `confirmedUse` i `lrp-signals.js` deler kriteriene med målefeltene. Kildevisningen verifiserer preparatet uten å sende dose eller pasientdata. Ingen garanti for at registrert dose er korrekt.

Direktelenker i hver regels `refs` er kontrollert 13.12.2026. Felleskatalogen er supplert med DMPs preparatomtaler for Montelukast Teva 10 mg og Vancomycin MIP, norske retningslinjer ved psykose, delirium og antibiotika samt Legemiddelhåndboka ved B12-mangel. Ulike orale startregimer for Behepan er ikke automatisert. Buspirons indekserte clearancegrense er ikke overført til nyrekalkulatoren. Gentamicin Panpharma har fortsatt ett metodeoppslag. Avgrensninger, kildevisning og negative tilfeller testes i `test_medicine_checks.cjs`.

Kildepresiseringer 13.12.2026. Kontrollerte eksisterende produktreferanser om infeksjonstegn ved klozapin, kompleks søvnatferd ved Imovane og Stilnoct, vekttap ved Daxas og separate systoliske og diastoliske grenser ved Betmiga. Ingen nye treffvilkår eller automatiske behandlingsendringer.
