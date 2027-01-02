# Diagnosekoder og berikede termer

## Årsutgave 2027, kontrollert 02.01.2027

[ICD-10](https://www.helsedirektoratet.no/digitalisering-og-e-helse/helsefaglige-kodeverk/icd) har 19 634 rapporterbare koder. Årets «kodefil» ble publisert i oktober 2026. Årstallet i filnavnets tittel avgjør utgaven. Endringsdokumenter og publiseringsdatoer gir ingen treff. Ved manglende eller tvetydig årsfil beholdes kontrollert katalog. De 1 593 ikke-rapporterbare kategoriene har fortsatt egen kontrollhistorikk fra FinnKode.

Fra [ICPC-2](https://www.helsedirektoratet.no/digitalisering-og-e-helse/helsefaglige-kodeverk/icpc) brukes fil 1 for de 7 767 kodetekstene. Tillegget er erstattet med fil 2 for 1 389 tekniske koder og fil 5 for 16 297 ICPC-2B-termer. Originaladresser og kontrollsummer er registrert i download_sources.json og diagnosis-reference.json. Fil 5 må angi en kjent foreldrekode fra fil 2 som stemmer med prefikset til hver unik term-ID. Søket beholder ID-en, registreringen bruker foreldrekoden. A041.0001 er nå knyttet til A041. Eksisterende gjennomganger endres ikke.

## Tidligere grunnlag

Kontrollert 30.11.2026 mot Helsedirektoratets offisielle kodeverk. Dette er søke-/registreringsstøtte, ikke dokumentasjon på legemiddelindikasjon.

- Årsfilene for 2026 fra [ICD-10](https://www.helsedirektoratet.no/digitalisering-og-e-helse/helsefaglige-kodeverk/icd) og [ICPC-2](https://www.helsedirektoratet.no/digitalisering-og-e-helse/helsefaglige-kodeverk/icpc) beholdes som grunnlag. En publisert 2027-fil tas ikke i bruk før gyldighetsåret.
- [FinnKode FAT API](https://fat.kote.helsedirektoratet.no/) supplerer ICD-hierarkiet og ICPC-2/ICPC-2B-termene. Endepunkt: `/api/code-systems/ICD10` og `/api/code-systems/ICPC2?includeIcpc2b=true`, med kontrollert paginering. Kun aktive poster med gyldighetsstart senest kontrolldato tas med. Kapitler og kodeintervaller er navigasjon og tas ikke inn som diagnoser.
- Tillegget inneholder 1 593 ICD-kategorier som ikke er rapporterbare til NPR, samt 17 681 ICPC-kode-/termposter. M81 «Osteoporose uten patologisk brudd» manglet i årsfilens rapporterbare koder. Kategorien kan nå søkes opp, men merkes «Overordnet kategori – velg underkode ved rapportering». Eksisterende underkoder beholdes.
- ICPC-2B er berikede søketermer. F.eks. L95.0003 «Osteoporose etter menopause» søkes med term eller utvidet ID, men registreres med ICPC-2-koden L95. Utvidelsen skal ikke feilaktig lagres som en selvstendig ICPC-2-diagnosekode. Se [FinnKode-veiledningen](https://finnkode.helsedirektoratet.no/Brukerveiledning_FinnKode.pdf).

`diagnosis-reference.json` angir kontrolldato, kilde, filer, antall og SHA-256 for de innlagte tilleggene. `diagnosis_catalog.py` kontrollerer hash og slår dem sammen med årsfilene. Like kode/term-par slås sammen; flere berikede ID-er beholdes som søkealias. Søk prioriterer eksakt kode og har «Vis flere treff» uten en endelig 20-/100-treffgrense.

Tillegget er et kontrollert øyeblikksbilde, ikke en direkte forbindelse fra pasientens nettleser til FinnKode. Oppdater eksplisitt med `python work/refresh_diagnoses.py --date YYYY-MM-DD`, kontroller endringene og kjør test/bygg før publisering. Planlagt referansesynk leser det innlagte tillegget og bygger katalogen på nytt ved endret hash. Det garanteres ikke løpende identitet med alle FinnKode-kodeverk eller fremtidige endringer. Eksisterende lagrede gjennomganger omskrives ikke.

`test_diagnosis_catalog.py` kontrollerer M81/underkode, ICPC-2B-foreldrekode, avvisning av inaktive/fremtidige poster og idempotent sammenslåing. `test_indications.cjs` kontrollerer eksakt/dotløst søk, tomme treff, systemfiltrering, utvidet treffliste og at FEST-bruksområder ikke blir diagnosekoder.

## 11.12.2026 – generell ordlyd før smale treff

Rangering ligger i diagnosis-search.js, separat fra originaldata og kataloggenerator. Ingen liste over antatt diagnosehyppighet eller faste arrayposisjoner. Eksakt kode/beriket ID prioriteres; deretter eksakt/generell betegnelse, direkte ordtreff og øvrige substrengtreff. Kodeverk, kode, full betegnelse, original indeks og rapporterbarhetsmerking beholdes. Kategorien «uten komplikasjon» utledes aldri fra et bredt søk.

Numeriske ord i fritekstsøk må finnes i diagnoseteksten, ikke bare kode/ICPC-alias. Dette fjerner bl.a. type 1-treff ved søk på type 2. «Astma» kan nå søke fritekst i begge kodeverk selv om ordet også er registrert som forkortelse. Andre ord kan fortsatt gi beslektede substrengtreff, men de kommer senere. Ingen fuzzy kodevalg eller automatisk registrering.

Alle fire brukerflater bruker samme søk: pasientdiagnoser, manuelt indikasjonsfelt, begge diagnosefelt i Fagkilder og kodeverk. Katalogtreff kommer før eventuelle ekstra pasientfriteksttreff; produktspesifikke indikasjoner beholdes i egne grupper. Ved referanseoppdatering bygges indeksen fra de nye postene. Ingen endring av synkfrekvens eller kodeverkfiler. Se test_diagnosis_search.cjs og docs/DIAGNOSIS_SEARCH_AUDIT_20261211.md.
