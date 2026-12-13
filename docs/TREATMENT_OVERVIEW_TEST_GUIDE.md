# Testveiledning – behandlingsoversikter og diagnosesøk

Lokal forhåndsvisning: http://127.0.0.1:8773/

Dette er utviklingsgrenen med de tidligere upubliserte endringene bevart. GitHub-nettsiden er ikke oppdatert. Forhåndsvisningen virker mens den lokale serveren kjører på denne PC-en. Bruk et eget privat nettleservindu og bare fiktive opplysninger. Ikke importer en reell gjennomgang for testing.

## 1. Åpne oversiktene uten å registrere noe

1. Åpne forhåndsvisningen.
2. Velg **Verktøy → Fagkilder**.
3. Åpne **Behandlingsoversikter**, og trykk **Hjertesvikt**.
4. Kontroller at målgruppen og avgrensningene vises først. Hjertesviktoversikten er avgrenset til voksne med stabil, symptomatisk kronisk hjertesvikt og EF ≤ 40 %. Den klassifiserer ikke alle hjertesvikttyper.
5. Les behandlingsgruppene. Åpne **Fagkilder** i et kort; lenken skal gå til den navngitte kilden i en ny fane.
6. Rull til **Når diabetes type 2 og hjertesvikt forekommer samtidig**. Les forklaringen og trykk **Åpne Diabetes type 2**.
7. Kontroller metformin, SGLT2-hemmer, andre alternativer og teksten om individuelt HbA1c-mål.
8. Åpne **Kilder, versjon og avgrensning**. Oppslagsdato skal ikke fremstå som en ny revisjonsdato for kilden.
9. Lukk med **Lukk**, krysset eller Escape. Du skal komme tilbake til Fagkilder med søk og filtre beholdt.

Forventet: Oppslagene fungerer uten registrert pasient eller legemidler. Ingen ny diagnose, målverdi, kontrollpunkt eller LRP opprettes.

## 2. Prøv generelle og presise diagnosesøk

1. Gå til **Pasientoversikt** via IMM Kompass-logoen.
2. Åpne **Pasientgrunnlag → Diagnoser og journalopplysninger**.
3. Bruk **Legg til diagnose** til søkene nedenfor. Ikke velg et treff før du har sett både betegnelsen og kodeverket.

| Søk | Forventet resultat |
|---|---|
| ødem | Generelle treff som R60, R60.9 og K07 vises tidlig. Organ-/årsaksbestemte treff er fortsatt tilgjengelige. |
| Vis flere treff etter ødem | Flere treff vises; ikke bare de første 20. |
| lungeødem | J81 og direkte lungeødemtermer kommer før mer sammensatte treff. Generelt ødem erstatter ikke søket. |
| lokalisert ødem | R60.0 skal være et tidlig treff. |
| hjertesvikt | K77, I50 og I50.9 vises tidlig. |
| diabetes type 2 | Generelle type 2-termer før komplikasjoner. Type 1 skal ikke komme med bare fordi koden inneholder tallet 2. |
| diabetes type 2 med nyrekomplikasjon | E11.2 / relevant type 2-term. Ikke E10.2. |
| I50.9 og I509 | Samme ICD-10-kode. |
| R60 | Koden finnes i både ICD-10 og ICPC-2 med ulik betydning. Les kodeverket; appen skal ikke velge for deg. |
| ukjent fiktivt begrep | Ingen oppdiktet kode. Fritekst er fortsatt mulig. |

En overordnet ICD-kategori merkes **«Overordnet kategori – velg underkode ved rapportering»**. Ikke velg «uten komplikasjon» med mindre dette faktisk er dokumentert. Rangeringen beskriver søkerelevans og generell ordlyd, ikke hvor vanlig en diagnose er statistisk.

## 3. Åpne et oppslag ved en registrert diagnose

1. Angi alder 65 år. Søk **I50.9** og velg **Uspesifisert hjertesvikt – ICD-10 I50.9** for det fiktive kasuset.
2. Trykk **Behandlingsoversikt** ved diagnosen.
3. Kontroller at oversikten fortsatt sier at EF og klinisk situasjon må avklares. Den valgte koden skal ikke tolkes som bekreftet redusert EF.
4. Lukk, legg til diabetes type 2, og prøv oppslaget der også.
5. Last siden på nytt. Diagnosene skal være bevart. Åpning av oppslag skal ikke ha endret dem.
6. Tastatur: skriv søket, bruk Tab til et forslag og Enter for å velge. Det skal ikke registreres en diagnose bare ved å skrive eller trykke Enter i søkefeltet.

## 4. Kontroller de andre søkefeltene

1. **Legg til legemiddel → Indikasjon:** skriv «ødem». Generelle diagnosetreff skal komme tidlig og være merket som manuelt diagnosesøk, ikke som bekreftede indikasjoner for preparatet. Avbryt registreringen.
2. **Verktøy → Fagkilder → Koble fagkilder til legemiddel og indikasjon:** søk «ødem» i diagnosefeltet. Kontroller samme prinsipp.
3. Velg ICD-10 i kodeverkfeltet på Fagkilder, og skriv «I509» i kodefeltet. Riktig kode skal foreslås.
4. **Verktøy → Kodeverk og legemiddeldata:** velg ICD-10 og søk «ødem». Generelle treff kommer tidlig. Bytt til ICPC-2; kodeverkfilteret skal fortsatt virke.

## 5. Kontroller det som skal være bevart

1. Registrer et fiktivt legemiddel på vanlig måte og prøv hurtigregistrering/utvidet samstemming.
2. Åpne behandlingsoversiktene igjen. De skal ha samme faglige innhold; denne etappen sammenligner ikke med listen.
3. Opprett et fiktivt LRP på vanlig måte. Åpne/lukk et oppslag og kontroller at teksten er uendret.
4. Prøv eksisterende nyrekalkulator og Fagkilder-søk. Nullstill tidligere diagnosefiltre før fritt søk etter NORRISK.
5. Lagre/last om den fiktive gjennomgangen. Ved behov: eksporter den som JSON og importer som en ny gjennomgang; sjekk diagnoser, legemidler og LRP.
6. Prøv mørk modus og et smalt nettleservindu. Kortene skal bli én kolonne, tekst skal være leselig og lukkeknappen tilgjengelig.

## 6. Prøv målinger og mål

1. Start en ny fiktiv gjennomgang. Angi alder 65 år, og åpne **Pasientgrunnlag → Diagnoser og journalopplysninger**.
2. Velg **R60.0**. Ødem alene skal ikke åpne feltene for hjertesvikt eller diabetes.
3. Velg **I50.9**. Velg **Gå til relevante prøver og funn**. Under **Symptomer og laboratoriefunn** skal du få EF, NT-proBNP og et felt for avtalt mål. Prøv først EF 104 og så 37,5. Meldingen om ugyldig verdi skal forsvinne. Det skal ikke bli valgt behandling.
4. Legg til **E11.9** i samme fiktive gjennomgang. Prøv glukose 6,8, fastende, U-AKR 2 og HbA1c 56. Se at EF fortsatt står der. Måltall skal være uvalgt frem til du velger dem.
5. Velg **Omkring 53** kun i dette testkasuset og bekreft med **Bruk HbA1c-målet for denne prøven**. Kontroller at prøven vises over valgt mål. Endre verdien og sjekk at målet må bekreftes på nytt.
6. Fyll inn 4,3 i **S-Kalium** under laboratoriefunn. Velg **Gå til blodtrykk** ved diagnosene og se at **Målinger og nyrefunksjon** åpnes.
7. Last inn på nytt. Fjern diabeteskoden. HbA1c og lagrede tilleggsverdier skal nå ligge under **Symptomer og laboratoriefunn**. Legg til diabetes igjen. Hver måling skal finnes én gang og verdiene skal være bevart.
8. Åpne **Gjennomgang → Forhåndsvis arbeidsnotat** og kontroller opplysningene for de aktive diagnosene.

## 7. Prøv registrering og LRP

1. Åpne **Legg til legemiddel**. Modusvalget skal bare være i registreringsvinduet.
2. Velg **LRP og tiltak**. Registrer LRP i rekkefølgen ikke vurdert, lav, høy og middels. Kortene skal vises med høy først (rød), deretter middels (gul), lav (blå) og ikke vurdert (grå).
3. Flytt LRP 1 ned. Avbryt først og sjekk at listen er uendret. Prøv på nytt og bekreft. Det flyttede kortet får middels prioritet og plass 2. De andre beholder sin prioritet.
4. Flytt de to med middels prioritet innbyrdes. Det skal skje direkte. Last inn siden på nytt og sjekk rekkefølge og nummerering. Endre ett kort til høy og sjekk at det blir LRP 1.
5. Åpne et kort og utvid **Vurdering og tiltak**. Legg inn tekst, lukk feltgruppen og flytt kortet. Sjekk at teksten følger riktig kort. **LRP uten forslag** i arbeidsstatus skal åpne riktig felt direkte.
6. Kontroller at sjekklisten og arkivknappene er borte nederst. Prøv også mørk modus og smalt vindu.

## 8. Hypertensjon med og uten andre diagnoser

1. Start en ny fiktiv gjennomgang. Legg inn **I10** uten alder. Åpne **Behandlingsoversikt** ved diagnosen og sjekk at alder må avklares.
2. Sett alder til 64. Velg **Gå til blodtrykk**. Registrer hjemmetrykk 136/82 og skriv et testmål med målemetode. Bytt til kPa og tilbake. Målingen omregnes, det avtalte målet blir stående i mmHg.
3. Utvid **Behandlingssituasjon · Hypertensjon**. Prøv **Mulig behandlingsresistens**, åpne oppslaget på nytt og les hva som må avklares. Bytt til stabil hypertensjon. Prøv også I15.2 i en egen gjennomgang. Da skal den endokrine årsaken omtales.
4. Legg til **E11.9** og **I50.9** i I10-eksemplet. Gå til **Symptomer og laboratoriefunn**. Velg stabil oppfølging ved diabetes og stabil symptomatisk hjertesvikt. Fyll inn EF 47 og velg stuvning. Blodtrykk, glukose og U-AKR skal ha ett felt hver.
5. Åpne de tre oppslagene ved diagnosene etter tur. Se etter forklaringen av EF, felles blodtrykksmål og hensyn ved samtidig hjertesvikt og diabetes. Prøv så EF 55 med uavklart forløp og deretter bedret EF. Dette skal gi ulike oppslag.
6. Velg **Akutt eller forverret** ved hjertesvikt. Åpne hypertensjonsoppslaget på nytt. Sjekk at det først ber om rask vurdering. Sett deretter hjertesvikt tilbake til stabil.
7. Last inn siden på nytt og fjern I10. Kontroller at du finner samme blodtrykk og avtalt mål under **Målinger og nyrefunksjon**. Prøv også I11.0 alene. Koden skal åpne både hypertensjon og hjertesvikt.

## 9. Dyslipidemi og hjerte-kar-forebygging

1. Start en ny fiktiv gjennomgang. Angi alder 55 og velg **E78.5**. Velg **Gå til relevante prøver og funn**. Se etter LDL, totalkolesterol, HDL, triglyserider og prøvetaking. Åpne oppslaget ved diagnosen. Forebyggingsformålet skal stå åpent.
2. Bruk LDL 3,4, totalkolesterol 5,8, HDL 1,2 og triglyserider 4,1 i mmol/L. Velg **Ikke fastende**. Velg primærforebygging under **Behandlingssituasjon · Lipider og forebygging**. Åpne oppslaget igjen. Sjekk omtalen av fastende kontroll og lenken til NORRISK 2. Ingen pasientopplysninger fylles ut hos Helsedirektoratet.
3. Endre prøven til **Fastende**. Oppslaget skal ikke lenger be om fastende kontroll på det samme grunnlaget. Endre triglyserider til 10 og kontroller at oppslaget omtaler pankreatittrisiko. Sett tilbake til 2.
4. Legg til **E11.9**. Se at diabetes får egen vurdering og at LDL bare vises én gang. Velg og bekreft diabetesmålet for testprøven. Legg til **I25.2** mens primærforebygging fortsatt er valgt. Oppslaget ber deg avklare motstriden. Det gamle standardmålet skal ikke brukes til målvarsling.
5. Velg sekundærforebygging. Les de to navngitte kildene for LDL-mål og sjekk at appen ikke velger et nytt mål for deg. Prøv også **Mulig intoleranse**.
6. Prøv **E78.01** i en egen gjennomgang med kjent voksen alder. Se etter eget oppslag om familiær hyperkolesterolemi. Prøv så **I48.9** alene. Det skal ikke aktivere lipidgruppen.
7. Fjern lipidkoden, last inn på nytt og legg koden tilbake. Kontroller at egne prøveverdier er bevart. Sammenlign med det generelle oppslaget fra Fagkilder, som er uavhengig av valgene i gjennomgangen.

## 10. Søk, registrering og merking i pasientgrunnlaget

1. Start med en tom fiktiv gjennomgang. Velg **Kvinne**, kryss av for graviditet og bytt kjønn. En aktiv avkrysning skal fortsatt være synlig til du selv fjerner den.
2. I **Diagnoser og journalopplysninger**, søk I50.9 under **Innleggelsesårsak**. Velg treffet. Sjekk at oppføringen vises under «Registrert» og at appen ikke legger til en diagnose. Prøv egen tekst og **Legg til**.
3. Under **CAVE**, søk etter et preparat eller virkestoff. Velg treff, velg eller skriv en reaksjon og trykk **Legg til**. Prøv et fiktivt stoff uten søketreff. Du kan fjerne hver oppføring med krysset.
4. Under **Symptomer og laboratoriefunn**, søk «dyspné». Trykk pil ned og Enter for å velge **Tungpust**. Legg til et annet symptom. Forsøk å legge til samme tekst igjen og sjekk at den bare lagres én gang.
5. Velg **I50.9** som diagnose. Trykk **Gå til relevante prøver og funn**. Kontroller merkingen ved EF og NT-proBNP. Prøv EKG-status og **Gå til blodtrykk**. Legg til I10 og sjekk at felles målinger har ett felt hver.
6. Last inn på nytt. Kontroller registrerte verdier, fjern diagnosene og se etter tidligere målinger. En tom gjennomgang uten relevante koder skal ikke vise EKG. Prøv også på smal skjerm og i mørk modus.

## 11. Atrieflimmer og atrieflutter

1. Start en ny fiktiv gjennomgang. Sett alder til 71 og legg inn **I48.3**. Åpne oppslaget ved diagnosen. Det skal vise typisk flutter uten å beregne slagrisiko for atrieflimmer.
2. Fjern I48.3 og legg inn **I48.0**, **I50.9**, **I10** og **E11.9**. Under **Symptomer og laboratoriefunn** registrerer du hvilepuls 85 og EF 40. Prøv Hb, trombocytter, TSH og ALAT. Kontroller at EF og EKG bare finnes én gang.
3. Velg stabil rytmesituasjon under **Behandlingssituasjon · Atrieflimmer / atrieflutter**. Åpne oppslaget, følg knappen til **CHA₂DS₂-VA** og bekreft klinisk atrieflimmer i testkasuset. Sjekk oppslaget før resten er besvart. Skåren skal være ufullstendig.
4. Bekreft hjertesvikt, hypertensjon og diabetes. Svar nei på slag og karsykdom kun i dette fiktive eksemplet. Åpne oppslaget. Forvent 4 poeng. Endre EF fra 40 til 41 og les forskjellen ved frekvenskontroll.
5. Prøv **Mekanisk klaff**, **Permanent atrieflimmer** og **Kun apparatregistrerte episoder** hver for seg. Velg så pågående alvorlig blødning. Oppslaget skal prioritere akutt hjelp. Tilbakestill dette valget før neste test.

## 12. Koronarsykdom, angina og tidligere infarkt

1. I en ny gjennomgang for en fiktiv voksen, velg **I20.1** og bekreft stabil situasjon. Kontroller omtalen av koronarspasme. Bytt til **I20.0**. Avklaringen av mulig akutt sykdom skal komme først.
2. Prøv **I21.42** alene. Bekreft stabil oppfølging etter hendelse. Det skal fremgå at det gjelder type 2-infarkt. Velg nylig aterotrombotisk hendelse i tillegg og se etter motstrid.
3. Prøv **I25.2** i en ny gjennomgang. Begge knappene **Koronarsykdom** og **Lipider** skal fungere. Velg stabil oppfølging, nylig planlagt PCI og avkreftet indikasjon for langvarig antikoagulasjon. Sammenlign med nylig aterotrombotisk akutt koronarsyndrom.
4. Legg til **I48.0**. Åpne koronarsykdom igjen. Kontroller at kombinasjonsbehandling og stoppdato nå må avklares. Prøv også **I50.9**, **I10** og **E11.9**. Ingen automatisk endring i legemiddellisten.

## 13. Astma

1. Registrer **J45.0** hos en fiktiv voksen. Se etter spirometri, PEF, FeNO, eosinofile og inhalasjonsteknikk. Velg bekreftet stabil astma, ukontrollert sykdom og høydose ICS/LABA. Se etter vurdering av vanskelig behandlbar astma.
2. Bytt til bare SABA og deretter MART. Kontroller at omtalen av steroiddekning endres. Legg til diabetes og hjertesvikt. Se etter glukoseoppfølging ved steroidkur og andre mulige årsaker til tungpust.
3. Prøv **J45.1**, **J45.8** og **J46** hver for seg. Ved J46 skal aktuell situasjon avklares før vanlig oppfølging. Prøv også alder 15. Voksenoppslaget skal avgrenses.

## 14. KOLS og samtidige diagnoser

1. Legg inn **J44.9** hos en fiktiv voksen. Velg spirometribekreftet KOLS i stabil fase og ingen tidligere vedlikeholdsbehandling. Skriv FEV₁ 49 %, FEV₁/FVC 0,54 og SpO₂ 96 %. Oppgi symptomhyppighet.
2. Velg ingen moderate forverringer og ingen innleggelser siste år. Prøv CAT/CAAT 9 og mMRC 1, deretter 10 og 2. Se etter henholdsvis gruppe A og B i GOLD-tillegget. Tøm ett av feltene. Gruppen skal bli uavklart.
3. Velg én moderat forverring. Kontroller at gruppe E vises separat fra den norske oppstartsvurderingen. Velg så etablert LAMA og LABA. Oppstartsgruppen skal forsvinne.
4. Velg to eller flere moderate forverringer og bekreft at eosinofilprøven ble tatt i stabil fase. Sammenlign 0,30 og 0,31 × 10⁹/L. Bare sistnevnte oppfyller det norske eosinofilkriteriet. Ingen behandling velges automatisk.
5. Legg til **J45.9**. Samme spirometri og eosinofile skal brukes begge steder. Åpne KOLS og se etter hensyn ved samtidig astma. Prøv **J44.1** i en ny gjennomgang og kontroller at mulig forverring kommer først.
6. Last inn på nytt, fjern og legg tilbake kodene. Kontroller at feltene beholder verdiene og at opplysninger om fjernede diagnoser ikke styrer oppslagene. Prøv også smal skjerm og mørk modus.

## 15. Depresjon

Bruk en ny fiktiv gjennomgang for hvert tema. Sett alder til 66 år dersom annet ikke er oppgitt. Velg koden i trefflisten. Under **Symptomer og laboratoriefunn** finner du de merkede prøvene og **Behandlingssituasjon**. Åpne oversikten ved diagnosekoden for å se hvordan opplysningene virker inn.

1. Velg **F32.1**. Registrer PHQ-9 på 11. Åpne oppslaget. Det skal be om klinisk vurdering av aktuell fase. Prøv 28 og se at feltet markeres som ugyldig. Gå tilbake til 11.
2. Velg moderat episode og vurdert sikkerhet uten aktuell bekymring. Sammenlign med alder 23. Se etter tidspunkt for oppfølging ved oppstart eller doseøkning.
3. Prøv **F33.4** i stedet og velg remisjon. Se etter tilbakefallsforebygging. Velg akutt selvmordsfare og kontroller at akuttrådet kommer først når du åpner oppslaget. Tilbakestill valget.
4. Prøv **F32.3** med uavklart fase. Kontroller at psykosesymptomer må avklares. **P03** alene skal ikke gi depresjonsoversikten.

## 16. Angst

1. Velg **F41.1** og registrer GAD-7 på 8. Prøv så **F41.0**, **F40.1**, **F40.2** og **F41.2** én om gangen med uavklart type i skjemaet. Se etter forskjellene mellom generalisert angst, panikklidelse, sosial angst, spesifikk fobi og blandet tilstand.
2. Legg til **F32.1**, **I48.0**, **J44.9** og **E11.9**. TSH skal vises én gang. Se etter omtale av kroppslige symptomer, blødning og glukose. Velg krise i angstfeltet. Kontroller sikkerhetsrådet i begge oppslag.
3. Søk på **P79**. Velg først «Angst sosial fobi» og deretter «Tvangslidelse INA» i stedet. Bare fobien skal åpne angstoversikten. **P01** alene skal heller ikke åpne den.

## 17. Artrose

1. Prøv **M17.0**. Velg stabil situasjon, mål for gangfunksjon og leddsmerte 5. Prøv 11 for å se valideringen. Sammenlign med hofte **M16**. Det knespesifikke rådet skal forsvinne.
2. Legg til **I50.9**, **I10**, **I48.0** og **J45.0**. Se etter hjerte, blodtrykk, blødning og luftveisreaksjon ved eventuell NSAID-bruk.
3. Velg nytt varmt og hovent ledd. Kontroll av mulig leddinfeksjon skal komme i stedet for vanlige behandlingsråd.

## 18. Andre smertetilstander

1. Legg inn **M79.7** og velg langvarig primær smerte. Registrer et mål og NRS. Ved samtidig artrose er dette en annen smerte enn leddsmerte i aktivitet.
2. Prøv **G63.2** alene med uavklart type. Bekreft deretter smertefull diabetisk nevropati. Legg til **E11.9**, **J44.9** og **I50.9**. Se etter kontroll av fotstatus og hensyn ved gabapentin og amitriptylin.
3. Prøv **M54.4** og velg nevropatisk smerte. Det skal vises egen informasjon om isjias og avklaring av årsak. Prøv også ny smerte og kreftrelatert smerte for å kontrollere avgrensningen.
4. Legg til **E78.0** og **I48.0**. ALAT vises én gang. Det forutsettes ingen statinbruk.

## 19. Refluks

1. Prøv **K21.9** med milde sporadiske plager. Åpne oppslaget før og etter at du har valgt vurdert uten alarmsymptomer. Prøv 7 og 8 dager med refluks siste uke.
2. Velg alvorlig øsofagitt ved samme kode. Kode og gastroskopi må avklares. Bytt kode til **K21.0** og se etter vedlikeholdsbehandling.
3. Legg til **K30**. Kontroller at alarmsymptomer og Hb bare vises én gang. Velg mulig blødning og åpne begge oppslag. Prøv **D84** med «Akalasi» alene. Det skal ikke gi refluksoppslag.

## 20. Dyspepsi

1. Prøv **K30**, vurdert uten alarmsymptomer, annet dokumentert forløp og funksjonelle plager etter mat. Sammenlign med smerte eller svie i epigastriet.
2. Prøv usikker H. pylori-prøve og deretter positiv prøve. Bekreft at positiv prøve alene ikke gir forslag om eradikasjonskur. Sammenlign med påvist ulcus og positiv prøve.
3. Velg nyoppstått etter 50 års alder og deretter vedvarende plager ved NSAID. Se etter videre utredning. Legg til **I25.2** og kontroller at mulig hjerteårsak omtales.

## 21. Kronisk nyresykdom

1. Legg inn **N18.3**. Skriv 42 i feltet **eGFR (ml/min/1,73 m²)**, og 22 i U-AKR (mg/mmol). Kontroller at oppslaget ber om varighet og stabilitet.
2. Velg stabil sykdom dokumentert i minst tre måneder og bekreftet kategori ved gjentatte prøver. Forvent **G3b og A2**. Prøv eGFR 45 og forvent G3a. Test U-AKR 2,9 / 3 / 30 / 30,1 og forvent A1 / A2 / A2 / A3. Velg kun én prøve og sjekk at albuminurien ikke kalles bekreftet.
3. Åpne **syre-base og mineralstoffer ved behov**. Prøv fosfat og PTH. Kontroller at dette ikke automatisk bekrefter vedvarende fosfatverdi i kriterievurderingen.
4. Legg til **I10**, **I50.9**, **E11.9** og **I48.0**. Kontroller felles U-AKR, Hb, kalium, HbA1c og blodtrykksmål. Se etter omtale av hjertesviktbehandling, diabetes og dosegrunnlag for antikoagulasjon.
5. Prøv **E10.9** i stedet for E11.9. Kontroller avgrensning ved type 1. Prøv mulig akutt nyreskade og kontroller at stabil klassifisering uteblir. Fjern N18.3 og kontroller at lagret akuttvalg ikke lenger styrer de andre oppslagene.
6. Søk på **U891**. Prøv akutt, uspesifisert og kronisk nyresvikt hver for seg. Bare eksplisitt kronisk betegnelse skal åpne denne oversikten.
7. Last inn på nytt og kontroller verdiene. Test også i mørk modus og med smal skjerm. Alle akuttråd her gjelder innholdet ved åpning av et oppslag. Dette er ikke en kontinuerlig alarmtjeneste.

## 22. Infeksjoner og behandlingssted

Bruk nye fiktive gjennomganger med alder 55 år med mindre noe annet er angitt. Velg alltid kodeverket som står i eksempelet. Åpne «Behandlingssituasjon» i laboratoriefunn og deretter oppslaget ved diagnosen. Bruk hver av de følgende radene som en egen test.

1. Velg ICD-10 J18.9 og samfunnservervet mild til moderat pneumoni. Uten behandlingssted skal det ikke vises standardvarighet. Velg primærhelsetjenesten og bekreft ukomplisert forløp i testkasuset. Les kilden. Legg til J43.9 alene som tillegg til J18.9. Oppslaget ber om avklaring av KOLS uten å foreslå amoksicillin. Bytt J43.9 til J44.9. Eksempelet endres. Velg «Under utredning» og kontroller at det igjen holdes tilbake. Bytt til sykehus. Lenken og eksempelet skal følge sykehusveilederen, fortsatt med samfunnservervet pneumoni.
2. Legg inn en fiktiv CAVE eller velg komplisert forløp. Ordinært eksempel skal forsvinne. Prøv mulig sepsis og se etter akuttråd. Prøv også alder 17 og avgrensning av voksenråd.
3. Prøv N30.0, kvinne, eGFR 90, akutt cystitt, primærhelsetjeneste og avklarte vilkår. Sjekk urinstiks og dyrkning. Prøv så eGFR 28 eller manglende verdi. Eksemplet for ukomplisert cystitt skal utebli. Bytt til N10 og kontroller at nedre og øvre UVI holdes adskilt. Prøv øvre UVI i sykehus, eGFR 90 og avklarte vilkår. Uten registrert stabil nyrefunksjon skal eksemplet med gentamicin utebli. Velg stabil og deretter ustabil og kontroller forskjellen.
4. Prøv A46 med samme kliniske situasjon i begge tjenester. Sammenlign kilder og varighet. Velg J20.9 og akutt bronkitt, og sjekk at oppslaget nyanserer behovet for antibiotika.
5. Prøv B98.0 uten bekreftet prøve. Kontroller forskjellen etter positiv prøve, dokumentert ulcus, avklarte alarmsymptomer og valg av behandlingssted. Bytt deretter til negativ prøve uten å endre indikasjonen. En avklaring skal erstatte eksemplet med kur. Ikke bruk testverdiene til behandlingsvalg.

## 23. Kar, endokrinologi og muskel- og skjelettsykdommer

1. Prøv G45.9 med nye symptomer og deretter I63.9 med I48.0 og avklart årsak. Sammenlign med I70.2 og E11.9, og I26.9 med forbigående utløsende årsak. Kontroller at arteriell og venøs forebygging holdes adskilt.
2. Prøv E03.9, så E05.0 med feil undergruppe. Prøv E10.9 med pumpe og sensorandelene 98,2 og 2 %. Rett til 1,8 %. Legg til E11.9 og sjekk at type må avklares.
3. Prøv E66 og I50, M10 og N18, M81 uten aktuelt brudd, M45 med aksial sykdom og M06.9 med tidlig sykdom. Sjekk henholdsvis væske, nyre, bruddrisiko, funksjon og sikkerhetsprøver.

## 24. Mage, tarm og blod

1. Prøv K59.0, K59.1 med tre og fire uker, K25.0 og K50.9 med feil kolittype. Kontroller varighet, alarmsymptomer og avklaring av motstrid.
2. Prøv K90.0 under utredning og D50.9. Sjekk gluteninntak, total IgA og felles Hb og ferritin. Prøv D64.9 uten dokumentert mangel, D52.9, D63.8 og samtidig nyresykdom.

## 25. Psykisk helse, søvn og nevrologi

1. Prøv F51.0 med langvarige plager, F31.1 med mani og F90, F20 med E11, samt F11.2. Kontroller søvn, avklaring før ADHD-behandling, metabolske prøver og riktig avhengighetstype.
2. Prøv G43.1 og I25.2, G40.1, G20 og G30 med rask funksjonsendring. Kontroller hjertehensyn, anfallstype, dosetider og rask avklaring. Prøv G50.0 og G63.2 hver for seg.

## 26. Allergi, urologi, hud og øyne

1. Prøv J30.1, L50.9 med påvirket pust og T78.2. Sammenlign pågående og tidligere reaksjon med pneumoni i samme gjennomgang.
2. Velg N40 først i ICPC-2, deretter i ICD-10. Kun ICD-10 her skal gi prostataoppslag. Prøv N39.3 med hastverkslekkasje og N48.4 med ukjent nitratbruk.
3. Prøv L20.9, L40.0, L70.0, H40.1 med J45 og H04.1 med rødt øye. Kontroller at oppfølgingen endres med valgt situasjon.

## 27. Særskilte avgrensninger

1. Prøv N17.9, E87.1, E87.5 og E87.6 hver for seg. Sjekk diurese, osmolalitet og at høyt og lavt kalium gir ulike oppslag. Prøv I21.9 og I50.9 med akutt forløp. Gå tilbake til stabilt forløp.
2. Prøv A41.9 under behandling og sjekk begge antibiotikaveilederne. Velg E10.1 og deretter E16.2. Bekreft at akutt hjelp kommer før vanlige kontrollmål ved pågående hendelse.
3. Prøv K76.0, K74.6, Z94.0, C50.9 og D70 med feber. Kontroller at koden ikke velger preparat, kur eller konsentrasjonsmål. Prøv M31.6 med synssymptomer og E27.2 med krise.
4. Prøv N92.0, Z30.0 med G43.1, N95.1 og Z39.1. Kryss av for graviditet i et nytt tilfelle og prøv også Z34. Endre alder i en ny gjennomgang fra 8 til 30. Kontroller at barneoppslaget fjernes.
5. Velg skrøpelighet, les om funksjon og avmedisinering. Prøv palliativ kontekst med avklart livets sluttfase. Kontroller at pasientmål og symptombyrde kan dokumenteres og at legemidler beholdes uendret.

## 28. Elektrolytter, væskebalanse, syre-base og sjokk

Bruk en fiktiv voksen. Start hver del med et tomt kasus. Velg «Behandlingssituasjon» under målingene og åpne oppslaget ved diagnosen.

1. Legg inn E83.5. Kontroller at du må avklare høyt eller lavt kalsium. Velg hypokalsemi og deretter hyperkalsemi under behandling. Kontroller at både tekst og fagkapittel skifter. Åpne «Kilder og avgrensning» og sammenlign revisjonsdato og oppslagsdato.
2. Tilføy E83.4, E83.3 og N18.3. Fritt og totalt kalsium er ulike felt. Magnesium og fosfat skal bare vises én gang hver. Prøv lavt magnesium og høyt fosfat. Kontroller oppslagene og last siden på nytt.
3. Sammenlign E87.0 med E87.1 og kontroller at hyperosmolalitet alene ikke bekrefter høyt natrium. Sjekk også E86 og E87.7 hver for seg. R60.9 alene skal ikke åpne væskeoverbelastning.
4. Prøv E87.2 og velg metabolsk alkalose. Oppslaget skal be om avklaring. Velg så metabolsk acidose. Prøv også E87.3 og E87.4 og sammenlign med registrert prøvetype og blodgass.
5. Prøv R57.0, R57.1 og R57.2 hver for seg. Sjekk kardiogent sjokk, hypovolemisk sjokk og sepsis. Sammenlign mulig pågående hendelse, under behandling og tidligere hendelse. Ved mulig pågående sjokk skal akuttråd komme først. En uspesifikk R57.9 skal ikke velge en bestemt årsak.
6. Kontroller at en ICPC-2-betegnelse med K99 eller T99 åpner riktig tema, mens en annen betegnelse med samme kode ikke utløser det. Prøv en smal skjerm og mørkt tema.

## 29. Symptomer, væsketap og eksisterende kontrollpunkter

Bruk en fiktiv voksen på 71 år. Start hver del med en tom gjennomgang. Angi faktisk bruk for legemidler. Velg «Behandlingssituasjon» i målefeltene og åpne behandlingsoversikten ved diagnosen.

1. Registrer metformin i tablettform og E86. Før situasjonen er avklart skal du se veiledning uten kontrollknapp. Velg «Mulig pågående hendelse». Akuttbeskjeden skal stå først. Trykk «Vurder · Metformin» under SADMAN. Velg «Må avklares», skriv et fiktivt notat og lagre. Åpne på nytt og kontroller samme status og notat. Se også under legemiddelkontroll. Ingen LRP opprettes automatisk.
2. Velg «Tidligere hendelse». Kontroller at snarveien i oppslaget forsvinner. Det vanlige SADMAN-oppslaget for legemidlet kan fortsatt være tilgjengelig. Velg «Under akutt medisinsk behandling» og sett metformin på pause. Sjekk at det ikke vises en aktiv kobling for det.
3. Registrer metformin, A09.0 og R11. Kontroller at antall oppkast bare vises én gang. Velg at personen kan drikke, deretter «Betydelig pågående væsketap eller sviktende inntak» i hvert oppslag. Bare sistnevnte skal vise SADMAN. Prøv også alarmsymptomer og sjekk at akuttinformasjonen får forrang.
4. Registrer R60.0, amlodipin og furosemid mot ankelødem. Velg «Begge bein eller generalisert ødem». Åpne den mulige forskrivningskaskaden. Kontroller at hjertesvikt og væskeoverskudd ikke er lagt til. Fjern furosemid, eller prøv 64 år. Kaskaden skal ikke vises.
5. Legg inn R42, I95.1 og R05.3. Prøv svimmelhet ved oppreisning og vedvarende hoste. Registrer liggende blodtrykk og stående etter ett og tre minutter. Kontroller at det ordinære blodtrykket og behandlingsmålet er uendret.
6. Registrer E87.5, losartan og kalium 6,2 mmol/L i et fiktivt testkasus. Velg «Under akutt medisinsk behandling». Kontroller at lenken går til høyt kalium. Tøm kaliumfeltet og sjekk at kontrollen forsvinner. Ingen dose skal endres.

## 30. Vekttap, matlyst, utmattelse, fall, besvimelse og tungpust

Bruk en fiktiv voksen på 71 år. Start hver del med en tom gjennomgang. Legg inn faktisk bruk for aktuelle legemidler. Velg situasjon under målingene før oppslaget åpnes.

1. Registrer **R63.4** og velg «Ufrivillig vekttap». Legg inn 72 kg under «Målinger og nyrefunksjon», tidligere vekt 80 kg og tre måneder under laboratoriefunn. Kontroller 8,0 kg og 10,0 % vekttap også uten høyde. Legg inn 175 cm. Både BMI-feltet og oppslaget skal vise vektendringen sammen med BMI 23,51.
2. Legg til **R60.0** og **R63.0** i samme kasus. Se etter merknad om væske i oppslaget for vekttap. Velg «Tygge- eller svelgevansker» for matlyst. Tidligere vekt og matinntak skal bare fylles ut én gang. Endre aktuell vekt til 88 kg. Nå skal det stå vektøkning. Prøv null som tidligere vekt og kontroller at prosenttallet forsvinner. Legg til **R53** og prøv vedvarende tretthet.
3. Registrer **R29.6** med gjentatte fall og aktivt oksazepam. Falltendens alene skal ikke aktivere STOPPFall. Marker «Høy fallrisiko» under målgruppen for eldrekriterier. Åpne den eksisterende kontrollen fra falloppslaget. Prøv også 64 år og sjekk at STOPPFall ikke vises.
4. Prøv **R55** med «Under anstrengelse · våken igjen». Kontroller at rask hjertevurdering omtales. Legg til falltendens eller I95.1 og kontroller at måleserien for blodtrykk bare finnes én gang.
5. Registrer **R06.0** og velg stabil tungpust ved aktivitet. Med oksykodon og oksazepam i aktiv bruk skal den eksisterende respirasjonskontrollen kunne åpnes. Ved akutt forverring skal akuttbeskjeden ha forrang. Ingen legemidler skal endres automatisk.

## 31. Svelging, vektøkning og smerter

1. Bruk en fiktiv voksen på 71 år. Legg til **R13 Dysfagi** under diagnoser. Åpne «Symptomer og laboratoriefunn» og «Behandlingssituasjon · Svelgevansker». Velg vansker bare med tabletter. Åpne behandlingsoversikten ved diagnosen og se etter rådet om knusing. Ved utrygg svelging skal akuttvurderingen komme først.
2. I et nytt eksempel velger du **R63.5** og **I50.9**. Oppgi høyde 172 cm, vekt 84 kg, tidligere vekt 80 kg og én måned. Forvent vektøkning 4,0 kg (5,0 %). Velg rask endring eller hevelse. Åpne oversikten og kontroller omtalen av væskebalanse og BMI.
3. Prøv **G50.0** eller **ICPC-2 N92 Trigeminusnevralgi**. Velg oppfølging under «Nevropatisk smerte». Kontroller anfall, effekt og toleranse. Andre N92-termer skal ikke åpne dette oppslaget.
4. Sammenlign **M54.5** med **M54.4** i hvert sitt eksempel. Velg korsryggsmerte eller isjias. Sjekk at rådet spesifikt for isjias bare kommer ved tilsvarende kode.

## 32. Prøver ved legemiddelbruk

1. Start med en fiktiv voksen uten diagnoser. Velg «Legg til legemiddel», hurtigregistrering og et preparat fra FEST. Angi «Oppgitt faktisk bruk» og en fiktiv dose. Lagre. Gå til «Symptomer og laboratoriefunn» og åpne «Prøver ved legemiddelbruk». Kontroller kildelenken og knappen til legemiddelkontrollen. Vekt, blodtrykk og nyre vises under «Målinger og nyrefunksjon».
2. Prøv atorvastatin og metformin. Kontroller ALAT og lipider. CK og B12 kan åpnes ved behov. Legg til hjertesvikt og sjekk at ALAT bare finnes én gang.
3. Velg losartan/hydroklortiazid. Begge virkestoffene skal gi informasjon. Kalium og natrium skal bare registreres én gang. Prøv også furosemid og en ACE-hemmer.
4. Prøv Eliquis alene. Se etter Hb, trombocytter, ALAT, bilirubin og omtale av CrCl. Prøv deretter Marevan alene og kontroller INR. Albyl-E alene skal ikke gi disse koblingene.
5. Prøv Lithionit. Se etter S-litium, TSH, fritt T4, kalsium og omtale av prøvetid. Kontroller at en samtidig bipolar diagnose ikke gir to felt for S-litium.
6. Pause et legemiddel med en utfylt prøve. Verdien skal være tilgjengelig under «Tidligere målinger og mål» hvis ingen annen gruppe bruker feltet. Aktiver legemidlet igjen. Verdien skal være beholdt. Prøv separat med bare listedose, blank alder eller alder 17 år. Da skal det ikke vises nye legemiddelstyrte prøver.

## 33. Sammenlign behandling og legemiddelliste

1. Start en tom, fiktiv gjennomgang i pasientoversikten. Bruk alder 65 år, velg I50.9, legg inn EF 35 % og velg stabil symptomatisk kronisk hjertesvikt under behandlingssituasjon.
2. Legg inn Entresto, bisoprolol og Xigduo som faktisk bruk i et fiktivt eksempel. Velg egnede tabletter i FEST. Åpne «Behandlingsoversikt» ved diagnosen. Tre grupper skal være registrert i bruk. For spironolakton eller eplerenon skal samstemming gjenstå.
3. Registrer en fiktiv kilde, fyll ut listedose og faktisk bruk for alle radene, avklar radene og bekreft under «Samstemmingssjekk». Åpne oppslaget igjen. Nå skal bare spironolakton eller eplerenon stå i gul boks som ikke funnet i samstemt liste. Prøv en kildelenke. Appen skal ikke legge inn legemiddel eller opprette LRP.
4. Legg til eplerenon med faktisk bruk. Kontroller at gruppen blir funnet. Velg «Pausert» og se at oppføringen må avklares. Velg akutt hjertesvikt og kontroller at den vanlige sammenligningen forsvinner. Test separat med EF 41 %, alder 17 år, dialyse og usikkert forløp.
5. Prøv E11.9 sammen med stabil hjertesvikt og EF 35 %. Velg stabil oppfølging av diabetes. Se at Xigduo gjenkjennes i SGLT2-gruppen. Test deretter E11.9 alene, bekreftet behov for blodsukkersenkende legemiddel og stabil nyrefunksjon. Sammenlign eGFR 45 med 44 ml/min/1,73 m². Bare det første eksemplet skal åpne metforminsammenligningen. Dette er en kontroll ved oppstart, ingen seponeringsgrense.
6. Start separate kasus for E10 med insulinpumpe, J45 med bekreftet stabil astma og I25.1 med dokumentert aterosklerose og stabilt forløp. Se etter henholdsvis insulin, inhalasjonssteroid og statin. Prøv insulin aspart, Bufomix eller en statinkombinasjon som faktisk bruk. Ved registrert «Bare SABA» og samtidig Bufomix skal motstriden avklares. KOLS alene skal ikke gi astmasammenligningen.

## 34. Nye målefelt ved faktisk bruk

1. Bruk ett legemiddel om gangen, alder 65 år. Velg en tablett eller kapsel med faktisk bruk. Åpne «Prøver ved legemiddelbruk» under laboratoriefunn. Prøv levotyroksin, amiodaron og digoksin sammen. Se etter én TSH, én hvilepuls, én EKG-status og ett felt for S-digoksin.
2. Prøv ukentlig metotreksat (L04AX03), valproat, karbamazepin og klozapin separat. Kontroller blodstatus og lever ved metotreksat, trombocytter ved valproat, natrium ved karbamazepin og nøytrofile samt metabolsk oppfølging ved klozapin. Ingen automatisk tolkning av disse blodcelletallene.
3. Prøv pantoprazol fast i 12 og 13 uker og prednisolon fast i 13 og 14 uker. Bare den lengste varigheten i hvert par skal vise de nye feltene. Prøv alendronat og Aclasta separat. Se etter kalsium, vitamin D og nyreoppfølging. Et onkologisk konsentrat av zoledronsyre skal ikke gi Aclasta-felt.
4. Prøv listedose uten faktisk bruk, ukjent dose, pauset behandling og barn. Kontroller at feltene ikke aktiveres av disse opplysningene alene. Tidligere verdier beholdes.

## 35. Prøvesvar og kliniske kontrollpunkter

Bruk bare fiktive prøver og ett aktuelt legemiddel om gangen. Åpne «Vis kontroll og kilder». Se etter preparat, verdi, enhet, hva som må undersøkes og kildelenke. Bekreft en vurdering og endre svaret. Kontroller ny vurdering, også etter endret rapportør.

| Situasjon | Uten dette treffet | Med treff |
| --- | --- | --- |
| Atorvastatin, øvre ALAT-grense 40 U/L | 120 | 121 |
| Atorvastatin, øvre CK-grense 200 U/L | 1000 | 1001 |
| Litium, mmol/L | 1,49 | 1,50 |
| Digoksin, nmol/L, avklart vedlikehold og prøvetid | 1,2 | 1,3 |
| Magnesium, mmol/L, ved digoksin eller langvarig PPI | 0,71 | 0,70 |

Tøm referansegrensen ved statin og velg usikker prøvetid ved digoksin. De tilsvarende sammenligningene skal forsvinne. Manglende treff er ingen bekreftelse på at en verdi er trygg.

## 36. Presise ICPC-tekster

Søk på «Lungeødem akutt» og velg K77. Kontroller at tidspunkt må avklares før stabil oppfølging. Sammenlign med K77 «Hjertesvikt». Prøv K87 «Renovaskulær hypertensjon» og «Hypertensiv encefalopati». Se etter henholdsvis sekundær årsak og avklaring av mulig akutt organskade. Prøv K75 «Akutt subendokardialt hjerteinfarkt type 2» sammen med nylig aterotrombotisk hendelse. Opplysningene skal avklares.

## 37. Fra uavklart liste til mulig fravær

1. Bruk en ny fiktiv gjennomgang med en 76-åring og I48.0. Velg stabilt, paroksysmalt, klinisk bekreftet atrieflimmer. Avklar at ingen av de oppgitte klaffetilstandene eller blødningene foreligger. Svar nei på de øvrige risikofaktorene i CHA₂DS₂-VA i dette testtilfellet. Kontroller at skåren er 2.
2. Registrer bare Albyl-E fra legemiddelkatalogen med avklart fast bruk og samsvarende dose i en kilde og faktisk bruk. Åpne behandlingsoversikten fra diagnosen. Forvent «Samstemming gjenstår» før samstemming er bekreftet.
3. Fullfør Samstemmingssjekk og åpne samme oversikt. Forvent «Ikke funnet i samstemt liste» for oral antikoagulasjon og en kilde. Ingen automatisk endring eller ny LRP.
4. I en separat variant erstatter du ASA med apiksaban i fast bruk, avklarer listen på nytt og ser etter «Registrert i bruk». Sett så blødningsforhold til uavklart. Denne sammenligningen skal bort.
5. Gjenta med I69.3, bekreftet flimmerrelatert hendelse og tidligere slag i skåren. Se etter den samme gruppen i slagoversikten. Velg uavklart årsak og sjekk at sammenligningen der forsvinner.

## 38. Tre diagnoser og felles målinger

1. Bruk en ny fiktiv pasient på 65 år med I10, N18.3 og E11.9. Velg stabilt forløp for alle tre og stabil nyrefunksjon. Bruk manuelt oppgitt eGFR 53, kalium 4,1 mmol/L, kontorblodtrykk 142/86 og bekreftet vedvarende U-AKR 3 mg/mmol.
2. Åpne nyre- og hypertensjonsoversikten hver for seg. Se etter ACE-hemmer eller ARB begge steder. Prøv en samstemt liste med amlodipin alene og deretter et kombinasjonspreparat med amlodipin og valsartan. Forvent henholdsvis mulig fravær og registrert bruk.
3. Endre én ting om gangen og gjenopprett utgangspunktet mellom testene. Velg enkeltmåling av U-AKR, skriv 30,1 mg/mmol, sett kalium til 4,5 eller fjern diabetesdiagnosen. Den avgrensede sammenligningen skal falle bort. Grensene brukes for å teste visning og gir ingen doseringsbeslutning.

## 39. Kontroll av undertyper og unntak

Bruk et nytt fiktivt voksent tilfelle for hver rad. Sammenlign før og etter samstemming, med og uten et aktuelt preparat. Sjekk at kontrollen uteblir eller ber om avklaring ved avvik i siste kolonne. Se etter den aktuelle gruppen under «Legemiddellisten mot behandlingsoversikten».

| Utgangspunkt | Gruppe som kan vises | Motprøve |
| --- | --- | --- |
| I70.2, stabil gangutløst smerte | Statin | Hvilesmerter eller sår |
| Dyslipidemi, avklart sekundærforebygging | Statin | Primærforebygging eller begrenset toleranse |
| J44.9, bekreftet stabil KOLS og daglige symptomer | LABA eller LAMA, også kombinasjoner | Astmaoverlapp eller akutt forverring. Salbutamol alene skal ikke telle som langtidsvirkende |
| K21.0, alvorlig øsofagitt, avklarte alarmsymptomer uten funn | Protonpumpehemmer | K21.9, svelgvansker eller alarmsymptomer |
| E03.9, manifest primær hypotyreose | Levotyroksin | Subklinisk sykdom eller uavklart type |

Prøv også E03.5 og E05.5. Se etter avklaring av aktuell eller tidligere hendelse og akuttinformasjon ved mistanke. Sjekk at rutinebehandling ikke blir standardvisning. Kontroller at en positiv H. pylori-prøve uten avklart indikasjon, asymptomatisk bakteriuri før inngrep og bulløs impetigo gir egne avklaringer om indikasjon eller behandlingssted. Bruk kun fiktive data.

## 40. Diabetes type 2 og KOLS med ufullstendig liste

1. Start en fiktiv gjennomgang med en voksen. Registrer E11.9 og J44.9, og før opp atorvastatin og ramipril. La samstemmingen stå åpen. Åpne «Behandlingsoversikt» ved hver diagnose i pasientoversikten. Oppslagene fra Hjelp og Fagkilder er generelle.
2. Velg stabil diabetesoppfølging og la legemiddelbehovet være uavklart. Se etter en synlig melding om at ingen blodsukkersenkende legemidler er gjenkjent. Velg «Ikke aktuelt nå». Fraværsmeldingen skal erstattes av en påminnelse om å bekrefte planen.
3. Prøv «Behov bekreftet», stabil nyrefunksjon, eGFR 66 og ingen nyre- eller leversykdom. Kontroller metformin før og etter samstemming. Legg inn metformin i fast bruk, avklar dose og faktisk bruk og kontroller på nytt.
4. Velg bekreftet KOLS, stabil etter forverring, sporadiske symptomer, ingen moderate forverringer og én innleggelse siste år. Sett SpO₂ til 91 %. Lav oksygenmetning skal vises før listefunnet. Ingen ordinær vurdering av oppstart i denne situasjonen.
5. Sett SpO₂ til 96 %. Se etter kontroll av langtidsvirkende bronkodilatator også ved sporadiske symptomer. Velg deretter ingen innleggelser og ingen tidligere vedlikeholdsbehandling. Se etter behovsmedisin. Legg inn inhalert salbutamol ved behov og avklar faktisk bruk. Det skal gi treff for korttidsvirkende behandling. Det skal ikke fylle rollen som langtidsvirkende.
6. Gjenta med uavklart antall innleggelser, mulig samtidig astma, et preparat uten katalogtreff og et pauset preparat. Avklaringsbehov må ikke presenteres som bekreftet fravær.

## 41. Andre oppslag og avgrensninger

Prøv hver rad med en ny fiktiv voksen. Bruk først en samstemt liste uten gruppen og deretter en liste med preparatet som fast, avklart bruk. Gjenta med siste kolonne. Sjekk gruppe og kilde, og kontroller at oppslaget ikke oppretter et LRP.

| Kode og situasjon | Eksempel på gruppetreff | Uten denne kontrollen |
| --- | --- | --- |
| D50.9, bekreftet jernmangel | Peroralt jern | Uavklart årsak |
| D51.9, B12-mangel | Cyanokobalamin | Folatmangel eller motstridende kode |
| M10, forebygging og tofi | Allopurinol | Anfall alene |
| G40.1, bekreftede fokale anfall | Lamotrigin | Motstridende generalisert type |
| G20, motoriske plager som påvirker hverdagen | Levodopa i kombinasjon | Psykiske symptomer som valgt situasjon |
| E27.1, stabil erstatningsbehandling | Hydrokortison peroralt | Mistanke om krise |

Prøv F32.9 med sertralin. Se etter mulig bruksområde fra FEST. Marker legemidlet som seponert og se at statusen endres. Prøv cøliaki uten legemiddel i listen. Det skal ikke komme et generelt varsel om at behandling mangler. Under skrøpelighet kontrolleres den samlede listen. Hjelp og Fagkilder skal fortsatt være uten pasientens legemidler.

## 42. Bekreftet plan og endret sykdomsfase

1. Start en ny fiktiv gjennomgang for en 65-åring. Legg inn en kilde og atorvastatin med avklart faktisk bruk. Vent med å bekrefte samstemmingen.
2. Legg inn F32.1. Åpne «Behandlingssituasjon · Depresjon». Marker at risiko er gjennomgått og velg «Moderat episode». Feltet om pågående antidepressiv behandling skal dukke opp.
3. La feltet stå uavklart. Åpne «Behandlingsoversikt» ved diagnosen. Det skal ikke stå at antidepressiv behandling mangler. Velg «Bekreftet» i feltet og åpne på nytt. Se etter «Samstemming gjenstår».
4. Fullfør Samstemmingssjekk. Åpne på nytt og se etter «Ikke funnet i samstemt liste» og kilde. Bytt til mild episode og tilbake til moderat. Feltet skal være uavklart igjen. «Nei eller avsluttet» skal heller ikke gi fraværsmelding.
5. Bekreft planen igjen og legg inn sertralin i fast, avklart bruk. Sjekk gruppetreffet. Ved pause skal bruken avklares. Prøv med samtidig F31. Den ordinære kontrollen skal da bort.

## 43. Infeksjonskur og behandlingssted

1. Start med en ny fiktiv voksen, en samstemt liste som i punkt 42 og J18.9. Velg samfunnservervet mild til moderat pneumoni, primærhelsetjeneste og ordinær situasjon uten CAVE. Bekreft den pågående kuren.
2. Åpne oversikten og finn «Systemisk antibiotikakur». Sjekk lenken til primærhelsetjenesten under selve listekontrollen. Endre tjenesten til sykehus. Nå skal kontrollen lenke til sykehusveilederen.
3. Prøv særvilkår, uavklart tjeneste og avsluttet kur hver for seg. Ingen skal gi ordinært fraværsvarsel. Velg mulig sykehuservervet pneumoni og bekreft kur på nytt. Sjekk at primærhelsetjenesten ikke gir denne kontrollen.
4. Med ordinære vilkår og sykehusvalg kan du legge inn en avklart systemisk antibiotikakur. Se etter et gruppetreff uten godkjenning av middel, dose eller regime. Koble kuren til en annen diagnose. Bruken må da avklares.

## 44. Undergrupper og samtidige diagnoser

Bruk ny fiktiv voksen og en samstemt liste som i punkt 42 for hver rad. Åpne ved diagnosen. Test først uten gruppen, så med en avklart behandling og til slutt med motprøven.

| Situasjon | Se etter | Motprøve |
| --- | --- | --- |
| G30.9, mild til moderat Alzheimers sykdom | Kolinesterasehemmer, også rivastigminplaster | Akutt funksjonsendring gir vurdering av delirium først |
| K51.9, mild til moderat ulcerøs kolitt | 5-ASA, også mesalazin som stikkpille | Legg til K50.9 |
| M17, stabil artrose, fast peroralt ibuprofen | Syrehemming med protonpumpehemmer | Bytt til lokal NSAID-gel som eneste NSAID |
| K59.0, mulig legemiddelutløst, 65 år og fast oksykodon | Laksantia | Kun behovsbruk eller alder 64 år |
| G43.0, migrene uten aura med bekreftet triptanplan | Triptan | Legg til I25.1 |

Sjekk til slutt at symptomoppslag som hoste eller ødem alene ikke etterlyser en bestemt behandling. Ingen av kontrollene skal endre legemiddellisten eller opprette LRP automatisk.

## 45. Fire måter å lese listekontrollen på

Bruk punkt 42 med en samstemt liste. Velg først moderat depresjon med gjennomgått risiko, uten å oppgi om medisin er avtalt. Kontroller at spørsmålet kan undersøkes før planen er kjent. Velg deretter «Nei eller avsluttet» og til slutt «Bekreftet».

| Visning | Hva skal du kontrollere? |
| --- | --- |
| Registrert i bruk | Preparatet finnes i aktuell gruppe. Bekreft fortsatt indikasjon og dose. |
| Bør vurderes | Kontroller om gruppen er aktuell. Avklar også andre behandlingsvalg. |
| Mulig behandlingsmangel | En konkret behandling er bekreftet som aktuell, men gruppen finnes ikke i den samstemte listen. Undersøk fravalg, pause og behandling utenfor listen. |
| Utilstrekkelig grunnlag eller avklaring | Kontroller det angitte feltet, kilden, preparatets bruk eller motstridende informasjon. |

Fargene angir status for listesammenligningen. De angir ikke hastegrad eller prioritet for LRP.

## 46. Hjerte, nyrer, diabetes og individuelt mål

1. Opprett et fiktivt kasus på 71 år. Registrer I50.9, N18.3, E11.9 og I10. Velg stabil symptomatisk hjertesvikt, stabil diabetes, stabil nyresykdom og stabil nyrefunksjon. Legg inn EF 35 %, eGFR 43 ml/min/1,73 m² og kalium 4,3 mmol/L.
2. Registrer empagliflozin, ramipril og bisoprolol med avklart fast bruk og fullfør samstemmingen. Velg og bekreft et individuelt HbA1c-mål og en fiktiv prøve over målet.
3. Åpne diabetesoppslaget. Sjekk at begge formål for SGLT2 fremgår én gang. Åpne «Prøver og oppfølging ved registrert bruk». Endre HbA1c. Tidligere målbekreftelse skal ikke gi utslag på den nye prøven.
4. Åpne hjertesvikt. Spironolakton eller eplerenon skal kunne vurderes. Endre kalium til 5,1. Kontroller at appen ber om å avklare kalium og nyrefunksjon. Den skal ikke angi noen dose.
5. Bytt til akutt forverring. Den stabile listekontrollen skal forsvinne. Legemidlene skal være uendret.

## 47. Nye avgrensninger

Bruk en ny samstemt liste med atorvastatin og et fiktivt voksent kasus per rad. Start uten bekreftet plan, bekreft først etter at du har sett oppslaget og prøv deretter motprøven.

| Kode og situasjon | Plan som kan bekreftes | Motprøve |
| --- | --- | --- |
| B18.1, kronisk hepatitt B | Avtalt entekavir eller tenofovir | K76.0 eller uspesifikk leveropplysning alene |
| N92.0, kvinne, utredet regelmessig blødning | Mirena lagt inn og fortsatt i bruk | Annen spiral eller samtidig N92.1 |
| N48.4, mann, legemiddel vurderes og ingen nitrater | Sildenafil ved behov | Uavklart nitratbruk eller registrert nitroglyserin, også ved behov |

## 48. Samlet utprøving før faglig godkjenning

Gjenta med begge registreringsrekkefølger. Prøv atrieflimmer med koronarsykdom og ASA, KOLS med astma og hjertesvikt, osteoporose med nyresykdom og steroidbruk, demens med depresjon og fall, ortostase med hypertensjon, pneumoni med lav metning og hjertesvikt med væsketap. Sjekk at akuttsituasjoner får forrang, at ingen generell veiledning i Hjelp eller Fagkilder inneholder legemiddellisten, og at ingen LRP opprettes automatisk. Se den lokale rapporten for testresultater og begrensninger.

## Meld fra om avvik

Noter hvilken side du var på, nøyaktig søketekst, hva du forventet og hva som faktisk skjedde. Bruk bare fiktive eksempler i tilbakemeldingen.

Utvalgte oppslag gir tilgang til eksisterende kontrollpunkter. Full sammenligning mot retningslinjer og månedlig faglig oppdatering gjenstår. PDF-mappeprosjektet er fortsatt pauset.

## Lokal revisjon 12.12.2026

1. Velg fiktiv voksen og I50. Åpne behandlingsoversikten uten EF og forløp. Kontroller at uavklarte felt kan åpnes fra selve oversikten.
2. Velg stabil symptomatisk hjertesvikt, fyll EF 35 % og åpne igjen. Kontroller verdiene og grenene. Uten avklart liste skal fravær ikke presenteres som sikker mangel. Gjenta med akutt forløp og sjekk at akuttvurderingen kommer først.
3. Åpne generelt oppslag. Utforsk gren med tastatur, detaljer og kilder. Endre EF og kontroller at det generelle oppslaget er uavhengig av pasienten.
4. Søk på hjertesvikt fra Fagkilder, åpne tilgangsfilter, velg åpne kilder og kontroller synlig filter. Test også i mørk modus ved smal bredde.
5. Test Vamin og kontroller at uklar injeksjons- eller infusjonsenhet må bekreftes før lagring. Kontroller at ingen antidepressiv seponeringsplan vises.
