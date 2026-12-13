> Historisk notat. Prioritetskravet nedenfor er erstattet av utviklingsspesifikasjonen 11.12.2026. Se [ny rangering og audit](../docs/SEARCH_AUDIT_20261211.md).

# Fagkilder: prioritet og AF-kontroll

Kontrollert 01.12.2026. Brukeren krever fast rekkefølge blant treff som allerede passer søk, filtre og klinisk kontekst: **Metodebok → Helsedirektoratet → Legemiddelhåndboka → øvrige**. Favoritter, kliniske temafordeler, GINA/GOLD og oppslagsverksrekkefølge kan ikke overstyre denne rekkefølgen. GINA/GOLD beholdes som relevante kilder. Faktisk lenkemål brukes ved leverandørklassifisering; FinnKode er ikke en behandlingsretningslinje.

## Reprodusert feil

Eliquis (B01AF02) + ICD-10 I48 / ICPC-2 K78 / tekst «Atrieflimmer» ga NSTH-PDF fra 2020 først. Biblioteket manglet det konkrete Metodebok-kapitlet og apiksabanomtalen i Legemiddelhåndboka. Rangeringen brukte klinisk kategori før leverandør. NSTH-postene (`r027`, `r152`) hadde allerede versjonsforbehold i skjulte notater; forbeholdet er nå synlig i sammendraget, og eldre utgave rangeres etter øvrige kilder innen samme leverandørnivå. ID-er og gamle kildehenvisninger beholdes.

## Kontrollerte kilder og avgrensning

- [Atrieflimmer – Sykehjemsmedisin (Bergen), Metodebok](https://metodebok.no/emne/rjQkgruH/atrieflimmer/sykehjemsmedisin-(bergen)): åpnet og lest i nettleser; faglig oppdatert 02.02.2026. Målgruppen er sykehjem. Krever AF-kode eller gjenkjent AF-tekst for automatisk konteksttreff; Eliquis alene betyr ikke AF.
- Kapitlets apiksabantabeller avviker fra [gjeldende norsk Eliquis-preparatomtale, punkt 4.2](https://www.ema.europa.eu/no/documents/product-information/eliquis-epar-product-information_no.pdf). Forenklede eGFR-/alder-/vektangivelser og generell dosebegrensning ved blødningsrisiko kan ikke overtas som godkjente doseringsvilkår. Dette er opplyst ved kilden. Appens kliniske regler og dosering er ikke endret som del av kildeprioriteringen.
- [Apiksaban – Legemiddelhåndboka](https://www.legemiddelhandboka.no/apiksaban): sist endret 23.05.2025, kontrollert hos utgiver. Kobles til B01AF02, ikke til alle antikoagulantia eller alle pasienter med AF. Den eldre AF-tabellen som viser til europeiske 2016-anbefalinger er ikke lagt inn som oppdatert standard.
- [Antitrombotisk behandling etter hjerneinfarkt/TIA – Helsedirektoratet](https://www.helsedirektoratet.no/retningslinjer/hjerneslag/sekundaerforebygging-undersokelse-og-behandling-ved-hjerneslag/antitrombotisk-behandling): sekundærforebygging, inkludert samtidig AF. Direkte kapittellenke krever relevant hjerneinfarkt-/TIA-kontekst; AF/apiksaban alene er ikke nok. Derfor er Metodebok først i det rapporterte AF-tilfellet.
- [NSTH 2020-PDF](https://files.magicapp.org/guideline/b91add9d-87c2-498c-8237-241d8d08b4e2/published_guideline_4246-2_0.pdf): beholdt som datert eldre kilde, ikke presentert som løpende oppdatert AF-standard. [ESC 2024 AF](https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/atrial-fibrillation/) beholdes blant øvrige relevante kilder.

## Gjennomgang og tester

Alle 343 opprinnelige kildeposter ble kontrollert for rangering og eksplisitte versjonsforbehold. Teknisk nettlenkekontroll omfattet 319 unike HTTPS-lenker: 303 ga 2xx, 16 var uavklart (403/412, omdirigering, sertifikat-/DNS-feil eller intranett). Ingen svarte 404/410. Et HTTP-svar bekrefter ikke faglig aktualitet. Uavklarte lenker ble ikke automatisk slettet eller merket faglig godkjent. Tre kontrollerte kildeposter er lagt til, totalt 346. Dette er ikke en full faglig revalidering av alt innhold i biblioteket.

Regresjoner i `test_filters.cjs`, `test_natural_sources.cjs` og `test_privacy_sources.cjs` kontrollerer fast leverandørrekkefølge på tvers av alle temaer, AF med ICD/ICPC/tekst, negative legemiddel-/diagnosekoblinger, eldre versjonsmerking, GINA/GOLD, palliasjon, seponering, favoritter, filtre og oppslagsverksvisning. Nettleserkontroll bruker bare fiktive data.

## Fagheftenes kilder, 01.12.2026

124 nye kildeposter og søkeord til seks eksisterende poster gir totalt 470. Kildene dekker emneoppslag og legemiddel-/gruppeomtaler fra de 73 fagheftene, samt kontrollerte erstatninger for utilgjengelige adresser. Endokrinologi, hematologi og elektrolyttforstyrrelser har egne søketemaer. Dette er kontroll av lenkemål, emne og koblinger, ikke en full klinisk revalidering av alle 941 PDF-sider. Ingen nye dosegrenser eller legemiddelkontrollregler følger av denne utvidelsen.

Diagnosekapitler bruker avgrensede ICD-/ICPC-koder og krever diagnosekontekst ved automatisk treff. Legemiddelomtaler bruker ATC og etablerer ikke indikasjon eller diagnose. Brede restkategorier er utelatt der de ikke kan skille tilstandene, for eksempel hypo-/hyperkalsemi og renal anemi. Erytropoietinomtalen omfatter B03XA01/02/03, ikke hele B03XA-gruppen. CKD-MBD-retningslinjen er KDIGO 2017; 2026 i filadressen er ikke ny retningslinjeversjon. Nyremiddeloversikten i Legemiddelhåndboka er ikke merket som en CKD-MBD-retningslinje. Preparatspesifikke SPC-lenker angir produkt og form; de er ikke automatiske doseringsråd.

Teknisk gjennomgang av 844 unike adresser i heftene ga først 25 svar med 404. Ny vanlig GET uten Range-header bekreftet 15 av disse som fungerende. De øvrige ti fikk tilgjengelige alternativer (HTTP 200), med forbehold der alternativet er en nettoversikt fremfor samme PDF. De øvrige tilgangsfeilene (403/406) er uavklarte, ikke dokumentert «ikke funnet». Den lokale lenkerapporten oppgir PDF-fil, fysisk sidetall, gammel/ny URL og avgrensning; private dokumenter og utdrag publiseres ikke.

Brukerens siste prioritering er Metodebok først. De nye regresjonene kontrollerer blant annet positive og negative diagnose-/stoffkoblinger, hovedfeltsøk på Alvesco/Cymbalta, insomni mot søvnapné og at en bred kode ikke fastslår en mer spesifikk tilstand. Full gjennomgang av sikkerhetsnotater og nye legemiddelkontrollpunkter gjenstår separat.
