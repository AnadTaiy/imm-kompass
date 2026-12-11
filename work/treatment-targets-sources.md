# LDL, kolesterol og HbA1c – kontrollgrunnlag

Kontrollert 10.12.2026. Implementasjon: `treatment-targets.js`; integrasjon i pasientgrunnlag, legemiddelrad og Hjelp. Tester i `test_patient_context.cjs` kjøres av vanlig bygg.

## Kilder og mål

- [Helsedirektoratet – oppfølging ved forebygging av hjerte- og karsykdom](https://www.helsedirektoratet.no/retningslinjer/forebygging-av-hjerte-og-karsykdom/oppfolging-og-mal-for-kontroll-ved-forebygging-av-hjerte-og-karsykdom): diabetes LDL <2,5; etablert sykdom <1,8 mmol/L. Ingen universell total-/LDL-målverdi i annen primærforebygging.
- [Helsedirektoratet – makrovaskulære senkomplikasjoner ved diabetes](https://www.helsedirektoratet.no/retningslinjer/diabetes/legemidler-til-forebygging-av-makrovaskulaere-senkomplikasjoner-ved-diabetes): diabetes med/uten etablert kardiovaskulær sykdom må skilles.
- [Legemiddelhåndboka – hyperlipidemi](https://www.legemiddelhandboka.no/extended/hjerte-og-karsykdommer/hyperlipidemi): LDL <1,4 ved etablert aterosklerotisk sykdom; dette avviker fra nasjonal forebyggingsretningslinje og vises eksplisitt. Lavrisiko-referansen total ≤5 / LDL ≤3 er ikke universelt behandlingsmål. Kartlagte LDL-rettede legemidler, ikke alle C10-midler, markeres.
- [Helsedirektoratet – type 2-diabetes](https://www.helsedirektoratet.no/retningslinjer/diabetes/behandling-med-blodsukkersenkende-legemidler-ved-diabetes/blodsukkersenkende-behandling-og-behandlingsmal-ved-diabetes-type-2): vanlig utgangspunkt omkring 53; individuelle alternativer omkring 48, 53–64 eller omkring 75 mmol/mol etter situasjon. Disse er ikke automatiske mål ut fra alder alene.
- [Helsedirektoratet – type 1-diabetes](https://www.helsedirektoratet.no/retningslinjer/diabetes/behandling-med-blodsukkersenkende-legemidler-ved-diabetes/insulinbehandling-og-behandlingsmal-ved-diabetes-type-1): omkring 53 med akseptabel livskvalitet og hypoglykemirisiko. Type 2-preseter overføres ikke til type 1.
- [Helsedirektoratet – diagnostikk og tolkningsbegrensninger](https://www.helsedirektoratet.no/retningslinjer/diabetes/diagnostikk-av-diabetes-risikovurdering-og-oppfolging-av-personer-med-hoy-risiko-for-a-utvikle-diabetes): diagnostisk HbA1c-grense er forskjellig fra behandlingsmål; anemi, transfusjon og alvorlig nyresykdom kan gjøre HbA1c misvisende.

Metodebok ble søkt først. NEFs offentlige diabeteskapittel ble hentet og kontrollert, men omhandler spesialistsituasjoner og gir ikke et egnet generelt målgrunnlag for denne funksjonen. Det er ikke lagt til et irrelevant Metodebok-kapittel for å oppfylle leverandørrekkefølge. Blant relevante generelle kilder vises nasjonale retningslinjer før LHB; valgt måls egen kilde er også tydelig lenket ved målet. Ingen doseregler fra kildene er implementert.

## Avgrensning og sikkerhet

- Mål velges og bekreftes for aktuell prøve; tomt/ukjent grunnlag er ikke normalt. Endret verdi, dato, mål, alder, graviditet, skrøpelighet, palliasjonsstatus, eGFR/dialyse eller kodet diagnose gjør bekreftelsen ugyldig. Legemiddel-/doseendring behandles ikke som automatisk nytt mål.
- Bare kjent voksen alder uten graviditet. Diagnoser må finnes i katalogen; fritekst/FEST-etiketter og legemiddelnavn blir ikke diagnoser. AF, hjertesvikt, hjerneblødning, uspesifikt ICPC-slag og G45.4 gir ikke sekundærforebyggingspreset. Klinisk relevans må fortsatt bekreftes. Type 1/2-preseter krever kjent type; andre diabetestyper kan bruke individuelt mål.
- LDL ≥ valgt «under»-grense eller HbA1c > valgt målverdi gir kontrollpunkt. «Omkring» omtales som et utgangspunkt; mindre avvik er ikke i seg selv behandlingssvikt. Under valgt HbA1c-område 53–64 markeres bare insulin/insulinfrigjørende behandling for vurdering, ikke diagnostisert hypoglykemi.
- FEST-bekreftet preparat/form/ATC, aktiv status og ikke-tom faktisk bruk kreves. Statiner, resiner, ezetimib, lomitapid, alirokumab, evolokumab, inklisiran og bempedoinsyre støttes. FEST-kombinasjoner vurderes via eksisterende virkestoffkartlegging. Fibrater/omega-3 får ikke LDL-varsel alene. Diabetesmidler A10A/B kobles bare ved kodet diabetes; SGLT2-bruk alene fastsetter ikke diabetes.
- Totalkolesterol registreres, men får ikke et oppdiktet universelt målvarsel. Ingen risikoskår, prosentvis LDL-reduksjon eller automatisk behandlingsendring. Prøvedatofeltene ble fjernet fra skjemaet 11.12.2026 etter brukerønske. Tidligere lagrede datoer og målbekreftelser bevares for kompatibilitet; det finnes ingen automatisk «utløpsdato» for prøver. Bekreftelsen gjelder aktualitet/tolkbarhet og behandlingsplan.
- Nye valgfrie profilstrenger følger eksisterende import/eksport/lagring/angre; eldre eksport gir tomme felt. Ingen endret formatversjon. Måleverdier og pasientopplysninger sendes ikke i kildelenker.

## CrCl, AKI og CKD i nyrehjelpen

- [MedlinePlus – CrCl](https://medlineplus.gov/ency/article/003611.htm): eksempelområder menn 97–137, kvinner 88–128 ml/min, fall med alder og metode-/laboratorievariasjon. Orientering, ikke universell Cockcroft–Gault-grense.
- [KDIGO 2024 CKD, tabell 1–3](https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf#page=22): kronisitet minst 3 måneder, GFR/albuminuri/årsak. CrCl gis ingen G-stadier.
- [KDIGO AKI 2012, 2.1.1](https://kdigo.org/wp-content/uploads/2016/10/KDIGO-2012-AKI-Guideline-English.pdf#page=22): kreatinintrend og urinvolum, ingen enkelt CrCl-grense. KDIGOs oppdateringsside beskrev 2026-utgaven som høringsutkast ved kontroll; utkast er ikke behandlet som publisert erstatning.
- [NKF – begrensninger ved Cockcroft–Gault](https://www.kidney.org/professionals/kdoqi/cockcroft-gault-equation-estimating-creatinine-clearance): CrCl er ikke GFR, vekt/metode har betydning. Ingen kalkulator-, klassifiserings- eller doseringsregel endret i denne oppgaven.
