# BMI / KMI – grunnlag og avgrensning

Kontrollert 11.12.2026. BMI gjenbruker `IMMCalc.body(profile)` og eksisterende høyde/vekt; ingen ny lagret verdi, dosevekt eller diagnose. Høyde, vekt og BMI er samlet under «Målinger og nyrefunksjon» etter revidert brukerønske. Tekniske inndatagrenseverdier (30–300 cm, >0–1000 kg) er feilkontroll, ikke kliniske normalområder.

## 12.12.2026 – vektutvikling

Vekttap og nedsatt matlyst deler tidligere vekt, tidsrom og matinntak. Endring i prosent beregnes av tidligere vekt, uten avrunding før visning. Høyde kreves bare for BMI. Et manglende tidsrom gir ingen tidsbestemt tolkning. [Helsedirektoratet om ernæringsrisiko](<https://www.helsedirektoratet.no/retningslinjer/forebygging-og-behandling-av-underernaering/vurdering-av-risiko-for-underernaering>). Eksisterende BMI-kontroller og nyrekalkulator bruker fortsatt aktuell vekt.

## Referanse og tolkbarhet

- [Helsedirektoratet – KMI og midjemål](https://www.helsedirektoratet.no/forebygging-diagnose-og-behandling/diagnose-og-behandling/overvekt-og-fedme/kmi-kalkulator): voksenkategorier <18,5 / 18,5–<25 / 25–<30 / 30–<35 / 35–<40 / ≥40. BMI skiller ikke fett fra muskel og beskriver ikke fettfordeling. Klassifisering skjer før avrunding.
- [Helsedirektoratet – individuell ernæringskartlegging](https://www.helsedirektoratet.no/retningslinjer/forebygging-og-behandling-av-underernaering/individuell-kartlegging): vektforløp, aktuell høyde, matinntak og funksjon; ødem/ascites kan skjule vekttap, særlig eldre kan ha endret høyde. BMI alene diagnostiserer ikke underernæring.
- [NHS – voksen-BMI](https://www.nhs.uk/health-assessment-tools/calculate-your-body-mass-index/calculate-bmi-for-adults): ikke generell tolkning ved graviditet, alder <18, spiseforstyrrelse eller tilstand som påvirker høyde; etnisk bakgrunn kan endre risikotolkningen. Appen viser beregnet tall, men ingen voksenkategori eller BMI-legemiddelmarkering ved ukjent/ugyldig voksenalder, graviditet eller registrert spiseforstyrrelse. Dette er ikke komplett screening for slike forhold.

## Fire avgrensede legemiddelkoblinger

Alle krever bekreftet katalog-ID/ATC, eksakt støttet form, kjent voksen alder (18–120), aktuell registrert faktisk bruk og aktiv behandling. Ingen indikasjon utledes fra ATC. Ingen doseendring, kontraindikasjon eller seponering fastslås.

| Kobling | Regel / kilde | Bevisets begrensning |
|---|---|---|
| Oral olanzapin, N05AH03 | BMI ≥30; tablett, drasjert/filmdrasjert tablett eller smeltetablett. [Felleskatalogen – Zyprexa/Velotab](https://www.felleskatalogen.no/medisin/zyprexa-zyprexa-velotab-cheplapharm-565738), forsiktighetsregler om vekt/glukose/lipider. | 30 er appens konservative avgrensning, ikke en SPC-dosegrense. Injeksjoner/depot utelates. BMI påviser ikke legemiddelutløst vektøkning. |
| Oral klozapin, N05AH02 | Samme BMI-/formavgrensning. [Felleskatalogen – Leponex](https://www.felleskatalogen.no/medisin/leponex-viatris-560891), metabolske endringer og vektkontroll. | Oppfølging kan være nødvendig også ved BMI <30. Ingen automatisk doseendring. |
| Wegovy, A10BJ06 | BMI <18,5 og ferdigfylt penn, verifisert preparatnavn. [Felleskatalogen – Wegovy](https://www.felleskatalogen.no/medisin/wegovy-novo-nordisk-721953), indikasjon vektreduksjon og vedlikehold. | Ernæringskontrollpunkt basert på undervektskategorien og preparatets effekt, ikke en SPC-kontraindikasjon/stoppgrense. Ingen overføring til Ozempic/Rybelsus/Mounjaro. |
| Saxenda, A10BJ02 | BMI <18,5 og ferdigfylt penn, verifisert preparatnavn. [Felleskatalogen – Saxenda](https://www.felleskatalogen.no/medisin/saxenda-novo-nordisk-658699), indikasjon vektkontroll. | Samme begrensning; ingen overføring til Victoza. Initial BMI kan ikke brukes som automatisk stoppkriterium etter vektreduksjon. |

[Helsedirektoratet – psykosebehandling](https://www.helsedirektoratet.no/retningslinjer/psykoselidelser-behandling/behandling-med-legemidler) supplerer de to antipsykotikakoblingene **bare ved registrert psykoselidelse**. Kilden omtaler vekt, livvidde, blodsukker og lipidoppfølging. Generelle Metodebok/LHB-treff ga ikke et mer presist verifisert regelgrunnlag her. Relevante HD-kilder står foran preparatomtale/FK, og NHS sist i generell hjelp; leverandørprioritet skaper ikke irrelevante treff.

## Diagnosekobling og manglende dekning

Bare kjente katalogkoder fra pasientlisten eller aktiv legemiddelindikasjon: E66 / ICPC T82 (fedme), ICPC T83 (overvekt), E40–E46 (underernæring/risiko), F50 / P86 (spiseforstyrrelser), E10–E14 / T89–T90 (diabetes), F20–F25/F28/F29 / P72 (psykose). Norsk E46.00 omfatter ernæringsrisiko; teksten sier derfor ikke at alle har etablert underernæring. T91 og R63.6 tolkes ikke som undervekt. ICD T82/T83 er ikke ICPC T82/T83. Fritekst gir ingen kodekobling. Diagnoser opprettes aldri fra BMI.

Ingen bred ATC-/klassevarsling. Dette er ikke en full oversikt over legemidler med vekt- eller doseavhengighet. Ingen BMI-basert doseringsalgoritme, barnereferanse, vekttrend eller automatisk vurdering av muskelmasse/væskeretensjon. Fravær av markering betyr ikke fravær av klinisk risiko. Nyrekalkulatorens etablerte vektvalg og kriterier beholdes.

Tester: `test_patient_context.cjs`, `test_v3.cjs`, `test_renal_dose.cjs`, fullt bygg og isolert nettleserkontroll. Se CURRENT_STATE for faktisk utført verifisering og publisering.
