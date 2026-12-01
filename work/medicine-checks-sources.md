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
