# Arkitektur

## System og dataflyt

Generelle oppslag bruker `generalTreatmentPath()` i `work/treatment-overviews.js`. `generalStages()` skiller trinn fra parallelle valg og akutte forløp. `BRANCH_STEPS` kobler trinn til rad-ID og `PATH_REFERENCES` supplerer radens kilder. Generelle oppslag leser ingen pasientverdier. Kontroller med `work/test_treatment_overviews.cjs`.

`work/treatment-airways.js` deler vilkår for stabil KOLS med `treatment-comparison.js`. Trappene for KOLS og astma vises i `treatment-overviews.js` og etter sikkerhetskontroll i `treatment-context.js`. Pasientoppslaget henter åpne funn først når dialogen åpnes, via eksakte legemiddel-ID-er og eksisterende `clinicalControls()`.

I nettbygget pakker `interaction_scripts` i `build_site.py` gjentatte FEST-felt én gang. Katalogen gjenopprettes før oppstart. `test_web_build.cjs` kontrollerer alle data og feltrekkefølgen i interaksjoner. Nettbygget leser katalogdelene med `JSON.parse` og sjekker komplett datagrunnlag før første visning. `interactions.js` bygger begge koblingsindeksene samlet ved første behov, før matching. `diagnosis-search.js` bruker samme treffvilkår ved tidlig søk som ved ferdig indeks. Bare komplette treff på ett ord, før filtrering og sideinndeling, kan gjenbrukes ved videre skriving. `medicine-batch.js` bruker samme navneutvalg for tidlige preparatsøk og innliming. Kontroller begge tilstander med `test_diagnosis_search.cjs` og `test_medicine_batch.cjs`.

IMM Kompass er en statisk HTML/CSS/JavaScript-app på [GitHub Pages](https://anadtaiy.github.io/imm-kompass/). Brukeren trenger bare nettleser. Det finnes ingen egen applikasjonsserver eller pasientdatabase på serveren.

`work/index.template.html` + `style-v2.css` + modulene i `app-files.json` + referansedata → `build_site.py` → `site/`.

- JavaScript-filene sammenføyes i manifestrekkefølge med delte funksjoner/global tilstand; dette er ikke et React-/ES-modulprosjekt. `app.js` håndterer blant annet tilstand, hendelser og oppstart. Les manifestet før du legger til eller flytter kode.
- `work/data.json`: kuraterte fagkilder, søkeemner, synonymer og kriteriegrunnlag. Naturproduktdata, oversettelser og kriterieparametere lastes separat ved bygg.
- `work/catalog/build_catalog.py` leser lokal FEST-ZIP og ICD-/ICPC-XLSX fra `work/catalog/`; produserer `work/catalog/catalog.json` med legemidler, virkestoffkoblinger, ATC, diagnoser og interaksjoner. `diagnosis_catalog.py` slår inn daterte FinnKode-kategorier og ICPC-2B-termer fra `diagnosis-reference.json`/tilleggsfiler. Fjerde felt i en diagnoserad er valgfritt: `nonreportable` eller søkealias for beriket ICPC-term; lagret pasientkode beholder vanlig ICD-/ICPC-format.
- `clinical-rules.py` produserer `clinical-rules.json`. Flere kliniske regler ligger også direkte i JS-moduler; katalogoppdatering er ikke faglig revalidering.
- Bygget lager hash-navngitte ressurser og deler store katalogskript i biter på høyst 1 500 000 byte. Oppstartskontrollen stopper appen hvis forventede katalogposter mangler.
- `outputs/index.html` er et mellomprodukt. Bare `site/` publiseres, inkludert `om-meg.html`, `version.json`, sitemap og innhold fra `public/`.

## Tilstand, lagring og navigasjon

`review-store.js` lagrer én JSON-verdi per gjennomgang i localStorage, med revisjonskontroll mot overskriving fra andre faner. `sessions.js` styrer lagring, gjennomganger og angre; `state-migration.js` renser import. `view-state.js` bevarer visningskontekst. JSON-eksport/import er lokal sikkerhetskopiering.

Fagkilder kan åpnes i egen fane med avgrenset kildekontekst. Klinisk fritekst og måleverdier skal ikke legges i kildelenker. Ny struktur i gjennomganger må vurderes sammen med import, lagring og angre.

## Oppgavekart

Alle filnavn i tabellen er under `work/` hvis ikke annet er angitt. Kjør `node work/<testfil>`. Åpne bare den aktuelle raden.

| Oppgave | Start i | Tester / kildenotat |
|---|---|---|
| Menyer, skjema og tema | `app.js`, `workflow.js`, `theme.js`, `index.template.html`, `about.template.html`, `style-v2.css` | `test_theme.cjs`, `test_v3.cjs`, `test_view_state.cjs` + nettleser |
| Samstemming, doseringskoder, kildeavvik | `lms-v3.js`, `dosage.js` | `test_v3.cjs` |
| Indikasjons-/diagnoseforslag | `catalog-ui.js`, `patient-context.js`, `indication-evidence.js`, `catalog/build_catalog.py`, `diagnosis_catalog.py`, `refresh_diagnoses.py` | `test_indications.cjs`, `test_diagnosis_catalog.py`; [indikasjonsgrunnlag](../work/indication-sources.md), [diagnosekilder](../work/diagnosis-sources.md) |
| Fagkildesøk, rangering, filtre, ytelse | `catalog-ui.js`, `source-lookup.js`, `source-metadata.js`, `source-context.js`; relevante poster i `data.json` | [Versjon 2](SEARCH_V2.md), `test_source_search.cjs`, `test_filters.cjs`, `test_natural_sources.cjs`, `test_privacy_sources.cjs`; [prioritering/kildekontroll](../work/source-ranking-sources.md) |
| Gjennomganger, import, angre | `review-store.js`, `sessions.js`, `state-migration.js`, `view-state.js` | `test_persistence.cjs`, `test_undo.cjs`, `test_view_state.cjs`, `test_work_status.cjs` |
| Lim inn liste | `medicine-batch.js`, `workflow.js`, `lms-v3.js`. Lokal navneindeks, valg av ATC ved tvil og samlet lagring som uavklart listebruk. | `test_medicine_batch.cjs`, `test_v3.cjs` |
| LRP, notat og virkestoffliste | `journal-v3.js`, `substances.js`, `workflow.js` | `test_v3.cjs` |
| Word/PDF-sammenligning | `comparison-export.js`, `comparison-pdf.js` | `test_comparison_export.cjs`, `test_comparison_pdf.cjs` + visuell flersidekontroll |
| Nyrefunksjon/dosekilder | `app.js` (egen renal-binding), `renal-dose-ui.js` (midlertidig kopi, metode, forhåndsvisning og overføring), `workflow.js` (levetid), `clinical-ui.js` (normalisert eGFR), `state-migration.js` (MDRD og kroppsoverflate), `calculators.js`, `renal-policy.js`, `renal-elimination.js` (kildebasert eliminasjon/kombinasjoner), `renal-dose-ui.js`, `clinical-ui.js`, `help.js` (nyrehjelp fra varseltrekanter) | `test_calculators.cjs`, `test_renal_policy.cjs` (inkl. `test_renal_elimination.cjs`), `test_renal_dose.cjs`; [kalkulatorkilder](../work/renal-dose-sources.md), [eliminasjonsgrunnlag](../work/renal-elimination-sources.md) |
| STOPP/START, eldre, CHA₂DS₂-VA | `stopp-context.js`, `criteria-policy.js`, `patient-context.js`, `older-ui.js`; aktuelle `*-nb.json` | `test_stopp_context.cjs`, `test_patient_context.cjs`; [STOPP-detaljer](../README.md) |
| Interaksjonsbokser og forbindelseslinjer | `interactions.js`, `lms-v3.js`, `style-v2.css` | `test_interaction_layout.cjs`, `test_v3.cjs` + nettleser |
| Nettvedlikehold av ordindeks | `.github/workflows/spc-index.yml`, `work/spc_online.py`, datagren `spc-index-data` | Egen jobb. Pages sammenligner kontrollsummer ved synk. Se [vedlikehold](../work/adverse-sources.md) |
| Symptomer og bivirkninger | `patient-entries.js`, `adverse-screen.js`, `adverse-effects.js`, `spc-pages.js`, `spc-pages.json` | `test_patient_context.cjs`, `test_adverse_lookup.cjs`, [kilder](../work/adverse-sources.md) |
| Kaskade/bivirkninger | `cascade-policy.js`, `cascade-ui.js`, `adverse-effects.js` | `test_cascades.cjs`; [kaskader](../work/cascade-sources.md), [bivirkninger](../work/adverse-sources.md) |
| SADMAN | `sadman-policy.js`, `sadman-ui.js` | `test_sadman.cjs`; [kilder](../work/sadman-sources.md) |
| Dobbeltbehandling, prøvesvar, legemiddel–sykdom | `lrp-signals.js`, `lrp-signals-ui.js` | `test_lrp_signals.cjs`; [kilder](../work/lrp-signals-sources.md) |
| Respirasjon/hodepine | `pain-safety.js`, `pain-safety-ui.js` | `test_pain_safety.cjs`; [kilder](../work/pain-safety-sources.md) |
| Legemiddelkontroll, CrCl-metode og Triple whammy | `medicine-checks.js`, `medicine-checks-ui.js`, `lrp-signals.js` (faktisk bruk) | `test_medicine_checks.cjs`; [kilder](../work/medicine-checks-sources.md) |
| LDL/HbA1c-mål, målefelt og legemiddelkobling | `treatment-targets.js`, `glycemia-help.js`, `workflow.js`, `help.js` | `test_patient_context.cjs`, `test_v3.cjs`; [mål og avgrensning](../work/treatment-targets-sources.md) |
| Legemiddelstyrte målefelt og svar | `medicine-measurements.js` deler felt med `diagnosis-measurements.js`. `medicineMeasurementGroups()` krever valgt rapportør, faktisk bruk og FEST. `medicineResultRecords()` deles mellom skjema og `control-adapters.js`. | `test_clinical_controls.cjs`, `test_patient_context.cjs`, [kilder](../work/treatment-overviews-sources.md) |
| Legemiddelliste i behandlingsoversikt | `treatment-context.js` og `treatment-comparison.js` skiller registrerte koblinger (diagnose og FEST 7488) fra situasjonsstyrte grupper. Sikkerhetsvurdering før ordinære råd. `treatment-list-rules.js` samler tilleggsvilkår, kildevalg og valgfrie bekreftelser. `app.js` nullstiller bekreftelsen ved skifte av undergruppe. `treatment-airways.js` deler forverringshistorikk med KOLS-sammenligningen. | `test_treatment_overviews.cjs` |
| BMI/KMI, høyde/vekt og avgrensede legemiddelvarsler | `bmi.js`, `workflow.js`, `lms-v3.js`, `patient-context.js`, `help.js` | `test_patient_context.cjs`, `test_v3.cjs`; [BMI-grunnlag](../work/bmi-sources.md) |
| Palliasjon, blodtrykk, HbA1c/glukose, hjelp | `palliative-ui.js`, `blood-pressure.js`, `glycemia-help.js`, `help.js` | `test_patient_context.cjs`, `test_v3.cjs`; [palliasjon/blodtrykk](../work/palliative-bp-sources.md) |
| Synk, bygg, publisering | `sync_engine.py`, `catalog/build_catalog.py`, `sync-ui.js`; rotens `build_site.py`, `.github/workflows/pages.yml` | `test_sync_staging.py`, fullt bygg; rotens `test_web_build.cjs` |
| Besøksteller/Admin | `visit-counter.js`, `sync-ui.js` | `test_visit_counter.cjs`; [oppsett/personvern](../work/visit-counter-setup.md) |

## Synk og avhengigheter

GitHub Actions kjører ved push til main, manuelt og med cron `23 */6 * * *` (UTC). `.state/` caches mellom kjøringer. `sync_engine.py` henter FEST-delta via SOAP/GetM30 med fullsnapshot som reserve; kodeverk bruker betingede HTTP-kall/hash-kontroll. Endringer bygges og testes i staging før utskifting, med gjenoppretting ved feil. Mislykket kontroll betyr ikke at eksisterende data er ferske.

Nettleseren henter `version.json`; den henter ikke FEST direkte. Nye bygg kan lastes automatisk før brukeren begynner å arbeide, ellers tilbys oppdatering med lagring først.

FinnKode-tillegget oppdateres eksplisitt med `refresh_diagnoses.py`, ikke ved hvert tastetrykk eller hver planlagte synk. Bygg/synk oppgraderer eldre katalogparser og bygger ved endret referansehash. Staging må inkludere `export-font.ttf`; PDF-regresjonen testes også fra det isolerte staging-settet. Vellykket GitHub-deploy er ikke alene bevis på vellykket synk: kontroller `version.json` sin `phase` og `error`.

- Bygg: Python 3.13 standardbibliotek + Node 24; ingen npm-/pip-installasjon i dagens arbeidsflyt.
- PDF: medfølgende `pdf-lib.min.js`, `fontkit.umd.min.js`, TTF og lisensfiler, lastet ved behov. DOCX lages som OOXML/ZIP i egen kode.
- GoatCounter er valgfritt via offentlig `IMM_GOATCOUNTER_SITE`; bare fast sideadresse/tittel sendes. Admin er en ekstern lenke, ikke lokal autentisering. Detaljer ligger i eget oppsettdokument.

## Verifisering

Node-testene bruker assert/VM og delvis DOM-stubber; de erstatter ikke visuell kontroll av nettleser eller Word/PDF. `sync_engine.py:run_checks` er den autoritative listen over byggtester; `build_site.py` kjører i tillegg `test_web_build.cjs`.

Bygg skriver til `site/` og `outputs/`; kalkulatortesten skriver `work/calibration_results.json`. Eksporttestene skriver fixturefiler bare ved ekstra filargumenter. Ikke kjør bygg for å kontrollere Markdown alene.

På Windows kan `python` være en Store-alias: kontroller runtime før kjøring. `runtime_support.py` støtter `IMM_NODE_EXE` og lokal Codex-Node som reserve. Bruk et verifisert Python-program uten å endre global PATH.

## Utviklingsgren 11.12 – navigasjon

workflow-common.js eier orderedLrps/copyText. Steg 1 er Pasientoversikt og steg 2 er LRP og tiltak. Historiske gjennomganger beholder review og journal ved import. Sjekkliste og arkivvisning er fjernet. Arbeidsnotat, eksport og utskrivning finnes i Gjennomgang. LRP-nummer følger visningsrekkefølgen i kort, kopiering og notat. Se test_lrp_workspace.cjs.

diagnosis-measurements.js kobler registrerte ICD-10- og ICPC-2-koder i aktiv katalog til målinger, mål og kilder. Bare diagnosisList aktiverer gruppene. Pasientprofilen er eneste lager. treatment-targets.js viser samme HbA1c- og lipidfelt på ett sted om gangen. Nye felt er valgfrie strenger i v3. Flere grupper krever kildekontroll, enheter, avgrensning av kodefamilier og positive og negative tester i test_patient_context.cjs.

registration-mode.js eier presentasjonsvalg lms.registrationMode (quick/extended) og clinicalDoseBasis (dose/kilde/sikkerhet/konflikt). med.entryDose/entryBasis/entryComment er valgfri liste-/kasusopplysning, separat fra actualUses; bare eksplisitt rapportert bruk i hurtigskjema oppdaterer actualUses. Regelmotorene bruker fortsatt original actualUse. Eksport kan vise begge opplysninger uten å likestille dem.

LRP-kort: lrp-cards.js bruker samme state.lrps, medIds og sourceIds. sortLrpsByPriority sorterer stabilt ved lagring og etter ID-kobling ved import. moveLrp krever bekreftelse mellom nivåer og endrer kun prioriteten på kortet som flyttes. view-state.js åpner Vurdering og tiltak ved direkte hopp fra arbeidsstatus. state-migration.js prepareImportedReview remapper data og kladder sammen ved ny import; lokal gjenåpning bevarer ID-er. Historiske journalpunkter er fortsatt urørt.


## Samlet kontrollpunktvisning

`control-adapters.js` leser eksisterende kliniske moduler; `clinical-controls.js` eier visningsmodell, filtre, vurderingsstatus, kobling og revurdering. Begge lastes etter de kliniske modulene og før migrering. Ingen skjermskraping av ikoner og ingen nye kliniske terskler. `test_clinical_controls.cjs` sammenligner positive/negative funn og koblings-/importsemantikk og inngår i standardbygget.

Kontrollnøkkel = gruppe + regel-ID + sorterte med-ID-er. `state.controlReviews` lagrer siste snapshot, status, notat og import-/historikkmarkør. `lrps[].controlKeys` lenker flere punkter til et kort; egne tekster er uavhengige. `migrateControlReviews` remapper nøkler, snapshot-med-ID-er, kort og kladder. Importerte vurderinger krever ny kontroll. Forsvunnet funn blir historisk, ikke slettet. Dynamisk oppdatering berører resultater/merker, ikke brukerens tekstfelter.

Fingeravtrykk er grunnlag fra funnet, berørte legemidler, utvalgte målinger og regel-/kildemetadata. Adapterrevisjonen må oppdateres ved endret fortolkning. Eksisterende manuelle STOPP/START-bekreftelser har fortsatt bred klinisk kontekst; rene administrative felt normaliseres bort også i eldre fingeravtrykk. Dette er ikke en komplett historikklogg over alle tidligere bekreftelser.

## Lokal kildekontroll

`python work/check_treatment_sources.py <lokal-rapportmappe>` kjøres separat fra bygg og synk. `node work/test_treatment_overviews.cjs --source-index` eksporterer bare kildetitler og adresser fra oppslag og legemiddelprøver. Bruk samme rapportmappe for sammenligning med nærmeste tidligere dato. Kontroll av URL, synlig HTML-tekst eller PDF, endret mål og manglende adresser gir kandidater for manuell vurdering. Kort eller skriptstyrt respons kan kreve nettleser. Daglige rapporter og fingeravtrykk forblir lokale. Ingen automatisk innlesing av råd i appen.

## Behandlingsoversikter og generell diagnoserangering

`treatmentButtonSignal` i `treatment-context.js` bruker samme `treatmentCaseRows` som oppslaget. Bare ordinær, samstemt sammenligning med status `review` gir gult. Status beregnes ved visning og etter endringer. `treatment-overviews.js` husker kun oppslag, åpne seksjoner, fokus og rulleposisjon ved retur.

`treatment-comparison.js` viser også valgt behandlingsmål og oppfølging fra `medicine-measurements.js` for legemidler med bekreftet bruk i aktuelle grupper. `test_clinical_controls.cjs` kontrollerer kombinasjoner og bortfall ved pause.

treatment-review.js registrerer undergrupper, kilder, målefelt og kombinasjoner i de eksisterende oversiktene. Det lastes før treatment-infections.js, treatment-vascular.js, treatment-bowel.js, treatment-neuro.js og treatment-allergy.js. treatment-urgent.js, treatment-specialist.js og treatment-life.js avgrenser akuttilstander, spesialistbehandling og pasientgrupper. treatment-symptoms.js gjenbruker målefelt fra tarm- og akuttoppslagene. bmi.js beregner vektendring fra priorWeight og weight til BMI-felt, målinger og symptomoppslag. Ingen avledet verdi lagres. Alle må lastes før diagnosis-measurements.js. treatment-context.js viser aktuelle clinicalControls() etter situasjonsvalg. control-adapters.js tar med aktivt væsketap i vurderingsgrunnlaget for SADMAN. Bruk også test_clinical_controls.cjs. Fagkilder og Hjelp bruker gruppevis visning. Ved kodeoverlapp bevares tidligere knapper. Enkelte ekstra oppslag åpnes fra målegruppen ved dokumentert pasientkontekst. Test med test_treatment_overviews.cjs og test_patient_context.cjs.

treatment-overviews-data.js inneholder de åtte første temaene og kildemetadata. treatment-mental.js, treatment-pain.js, treatment-digestive.js og treatment-ckd.js registrerer sju nye temaer, målegrupper, valg og situasjonsavhengige råd før diagnosis-measurements.js lastes. treatment-overviews.js viser oppslag via Fagkilder og Hjelp. measurementTopicMatches kontrollerer utvalgte flertydige ICPC-betegnelser mot aktiv katalog ved både målinger og oppslag. treatment-ckd.js gjenbruker renalCategory i clinical-ui.js. Ved pasientdiagnosen åpner treatment-context.js en avgrenset oversikt fra registrerte koder, profil og situasjonsvalg. Pasientoppslag undersøker listen. Generelle oppslag er uavhengige av pasientdata.

treatment-cardiac.js og treatment-airways.js definerer nye målegrupper og situasjonsavhengige oppslag. ADDITIONAL_TOPICS i diagnosis-measurements.js kobler disse til kodeverk og fellesfelt. Hvilepuls deler clinicalFacts.pulse med STOPP. CHA₂DS₂-VA bruker den eksisterende bekreftelsen i patient-context.js.

Modus og lyst tema har hver sin nøkkel i nettleseren. Bygget setter inn `theme.js` før første visning av appen og Om-siden. `imm-theme-v1` beholder verdiene `dark` og `light`. `imm-theme-v1-palette` velger Klassisk (standard), Fjord eller Klinikk med verdiene classic, fjord og clinic. Tidligere lagret modus uten palett beholder det opprinnelige utseendet. Det midlertidige oppslaget i pasientoversikten bruker `adverseScreenHtml` og de eksisterende avgrensningene. Søkeordet lagres ikke. Sideindeksen `DATA.spcPages` lastes først ved bruk av søket i nettbygget og er inkludert i enkeltfilen for frakoblet bruk. `spc-pages.js` lager lenker til EMA og DMP med sidetall uten å sende søkeordet. En manglende indeks gir en feilmelding. Den endrer ingen kliniske signaler.

patient-entries.js tilbyr lokale søk og manuell registrering for innleggelsesårsak, CAVE og symptomer. En linje per oppføring i eksisterende profilstrenger. workflow.js samler pasientgrunnlaget i tre deler. diagnosis-measurements.js deler felt og notat mellom diagnoser. state-migration.js leser nye profilfelt og kontrollerer valg ved import. blood-pressure.js gjenbruker målinger og enheter. treatment-targets.js tar hensyn til aktivt forebyggingsformål ved kontroll av LDL-mål og bekreftelse. Se test_treatment_overviews.cjs, test_patient_context.cjs og work/treatment-overviews-sources.md.

diagnosis-search.js beriker kun søkeindeksen. catalog-ui.js bygger den fra gjeldende katalog, patient-context.js bruker samme rangering i alle kodefelt. Eksakt kode, generell ordlyd, presise ord og systemfilter bevares. test_diagnosis_search.cjs inngår i standardbygget. Før/etter: DIAGNOSIS_SEARCH_AUDIT_20261211.md.

### Dokumentoppslag og versjoner

Bygget kombinerer de tre kildene i spc_public.py. Den bruker spc_versions.py for å lese vedlikeholdsindeksen fra samme repo under synk. Påviste avvik sperrer ordtreff og tabellutdrag. Faste avvik ligger i spc-conflicts.json og nye sperrer følger byggets mellomlager. Endring av kildene krever ny kontroll av innhold og kontrollsummer. Manglende versjonsinformasjon gir ingen bekreftelse. Gjeldende FEST styrer hvem som kan kobles til listen.

Nettleseren laster det samme settet med innholdskontrollerte filer ved første bruk. Ordindeksen bruker differansekoding med dokumentnummer multiplisert med 512 og sidetall fra 1 til 511. Bare valgte ord pakkes ut ved søk. Ingen søkeord eller legemiddeldata inngår i nettadressen. Det frakoblede bygget har samme indeks. Et eksplisitt valg av «Vurder i LRP» kan kopiere en kilde og en valgt term til et nytt skjema. Området er bivirkninger og problemtypen er uavklart.

Andeler fra ett avgrenset sidetreff ligger i spc-reported.json. Når ordet finnes på flere sider, krever spc-summaries.json en kontrollert liste over samtlige sidetreff og egen kildehenvisning for hver gruppe. Bygget kontrollerer filutgave, adresser, avsnitt, ord og sider. Nettleseren viser gruppene samlet bare i «Alle SPC-er» ved eksakt søk og gyldig datokontroll. Prosenter utløser ingen frekvenskategori eller pasientregel.

Kjør work/test_spc_versions.py og work/test_spc_monitor.py med Python. Kontroller oppslag med node work/test_adverse_lookup.cjs. Etter bygg leser node work/test_spc_public.cjs alle sidehenvisninger tilbake fra de ferdige filene. test_web_build.cjs kontrollerer også at bare aktuelle filer finnes i byggmappen og avviser testprofiler i referansedata.
