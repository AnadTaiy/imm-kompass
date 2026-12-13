# Utviklingsbaseline – 11.12.2026

Spesifikasjonen IMM_Kompass_Codex_utviklingsspesifikasjon.md er lest i sin helhet. Arbeidet skjer på `codex/patientoversikt-lrp-20261211`; ingen automatisk push, sammenslåing eller publisering. Utgangspunkt: GitHub `7aef9d0`. Tidligere lokalt ferdige CrCl/BMI-endringer er bevart separat i `3d5ab4d`, ikke publisert. Originalarbeidsmappen er urørt av den nye utviklingen.

## Arkitektur og avhengigheter

Statisk HTML/CSS/JavaScript med globalt funksjonsrom og bestemt manifestrekkefølge i `work/app-files.json`. Ingen server, database, rammeverk eller nettbasert klinisk analyse. `build_site.py` sammenføyer moduler og offentlige referansedata, deler katalogskript ved 1 500 000 byte, lager hashnavngitte ressurser og kontrollerer fullstendig katalog før oppstart. Eksport bruker medfølgende pdf-lib/fontkit/font; øvrig bygg bruker Python 3.13 og Node 24 uten nye pakker.

GitHub Actions publiserer ved main-push, manuell kjøring og planlagt referansekontroll. Utviklingsgrenen skal ikke trigge produksjonsløpet. `--sync` brukes ikke til UI-arbeidet. Vanlig bygg kan oppgradere lokal katalog fra eksisterende FEST/diagnosefiler hvis parser-/referanseversjon avviker: dette skjedde i ren checkout. `catalog/catalog.json` og `calibration_results.json` er byggeprodukter som ikke tas med utilsiktet i commits; sistnevnte har bare formateringsendring. Nettleserens lagrede gjennomganger er aldri byggeinput.

## Funksjoner og bevaringskrav

| Område | Faktisk implementasjon | Planlagt håndtering |
|---|---|---|
| Navigasjon | `workflow.js`: workspace step 1/2, journal step 3; egne renal/library/codes/sessions/discharge | To hovedseksjoner. Gamle journal/LMG-ruter omdirigeres, historisk innhold og utskrivningsoppslag beholdes. |
| Pasientgrunnlag | profile, diagnosisList, clinicalFacts, review, lms; målinger og valgfrie paneler | Behold alle felt/enheter og eksisterende beregninger. Ny visning uten tvungen samstemming. |
| Legemidler | `lms-v3.js`: samme meds-array, observations per kilde, actualUses per pasient/pårørende | Hurtigmodus må ikke skrive listedose som faktisk bruk. Utvidet skjema, avvik, doseringskoder og kopiering beholdes. |
| Indikasjon | `indication-evidence.js`, `patient-context.js`, FEST/SPC-kobling | Ikke utlede indikasjon fra diagnose eller bivirkning; eksisterende tester beholdes. |
| LRP | state.lrps; title/problem/evidence/action/monitor/status/result, depreskriberingsfelt | Gjenbruk arrayrekkefølge, ID-er, modal/kladd. Legg til koblinger/status kompatibelt. |
| Journal | `journal-v3.js`: også orderedLrps og copyText, brukt av andre funksjoner | Flytt delte hjelpere før eventuell skjuling. Historiske journal.entries bevares i eksport og arkivvisning. |
| Eksport | JSON v1–3, arbeidsnotat/journaltekst, virkestoffliste, legemiddelsammenligning PDF/DOCX | Behold formater og gamle data; legg til ren LRP-tekst uten automatisk plan. |
| Lagring | `review-store.js`, sessions, migration, view-state, work-status | Bevar konfliktvern, angre, kladd, feilstatus og fokus. |

## Lagringskart og risiko

Én atomisk localStorage-post per gjennomgang: `imm-review-v1:<id>`, aktivpeker `imm-active-review-v1`. Lokal konvolutt `IMM-local-review` v1 med monotont revisjonsnummer. Eksport `IMM-Kompass` v1–3; state v3. `cleanImported(raw, preserveIds)` validerer/migrerer; lokal åpning beholder ID-er, import som ny remapper kilde-/legemiddel-/LRP-ID-er. Nye kryssreferanser trenger eksplisitt felles mapping; det er ikke nok å kopiere ID-tekst. `cleanDrafts` har hvitelister som må utvides sammen med skjemaet.

`markChanged` synkroniserer eGFR, tar angresnapshot og lagrer. `persistCurrent` viser feil ved kvote/konflikt. Lagring skjer før angre forbrukes; aktive faner skal aldri overskrive nyere revisjon. Modus er presentasjon, ikke datasletting. Eksisterende profilfelter og journal beholdes; ingen massiv migrering eller ny lagringsnøkkel er nødvendig for valgfrie tillegg. Tilbakeføring må beholde eksport av nye felter før en eldre versjon åpner dem.

## Kliniske motorer og dosegrunnlag

| Adapterkilde | Struktur og semantikk som bevares |
|---|---|
| `interactionPairs()` | FEST-par med stabile med-ID-er, nivå og kilderegler. Ikke filtrer pauset/seponert mekanisk; mulig ettervirkning er eksisterende modell. |
| `olderHits`, START-status og criterionDecision | Alders-/kontekstvilkår, manuell bekreftelse og fingeravtrykk. Manuelle kandidater er ikke automatisk oppfylte treff. |
| `renalAssessment`, `renalMedicineAssessment` | eGFR/CrCl-metode, nyrediagnoser, faktisk bruk og eliminasjon har separate betydninger. |
| `lrpSignalFindings()` | Samler duplicate/lab/disease, smerte/respirasjon/hodepine og medicine/triple. Bruker actualUse, gyldige diagnosekoder, profil og FEST-indeks. |
| `cascadeFindings()` | Faktisk bruk, status, form, indikasjon og diagnose/symptomkontekst; mulig kaskade, ikke årsaksbevis. |
| `IMMSadman.forMedicine` | Voksne med registrert bruk; oppslag er ikke påvist dehydrering/seponeringsbeslutning. |
| Blodtrykk, behandlingsmål, BMI, palliasjon | Modulenes egne målinger, bekreftelser, aktive medisiner og avgrensninger. Bevar alle markeringer og hjelpepaneler. |
| Taper, CYP, sonde/administrasjon, bivirkningsoppslag | Oppslags-/vurderingsmuligheter er ikke automatisk bekreftede LRP. Må kartlegges eksplisitt i samlet oversikt. |

`actualUse()` skal fortsatt bare returnere den valgte pasient-/pårørendekildens oppgitte bruk. En ny doseringsadapter kan presentere listedose og konflikt, men må ikke injisere den i motorer som krever faktisk bruk. Første trygge løsning er å bevare motorenes eksakte input og vise manglende bekreftelse tydelig; eventuell betinget bruk vurderes modulvis. Kontrollpunktidentitet bygger på regel og stabile ID-er; visningsnummer/tittel brukes ikke som nøkkel. Revurdering må sammenligne relevant grunnlag og bevare klinikertekst.

## Søkebaseline

`docs/search-before-v1.json` inneholder 26 faste offentlige søk med topp 5, samtlige treff-ID-er og varm median for ti målinger. Måling gjelder VM/algoritme, ikke nettleserens rendering. Ingen pasientdata. Utgangspunktets test- og dataversjon er lagret i filen.

- Hjertesvikt / heart failure: 8 treff, bumetanid/eplerenon/furosemid først. NORRISK/NORRISK 2: 0, begrepet mangler i hele registeret.
- AKI gir også cøliaki og resistensovervåking: substrengmatch uten faglig tokenavgrensning. CKD og kronisk nyresykdom gir ulike treff; dagens ignorerte ord omfatter «kronisk».
- Antikoagulasjon + AF + nyresvikt, LDL-mål etter TIA, KOLS-inhalasjon, type 2/HbA1c-mål og venlafaksin-nedtrapping gir null. «depreskribering» mangler norsk synonym.
- 470 kilder / 71 søketemaer / 50 fraser. 333 poster deler «Retningslinje / fagstoff». Ingen har sourceType/issuer/reviewedAt/versionStatus; 2 har olderVersion. 249 mangler scope. Manglende metadata er ukjent, ikke verifisert gjeldende.
- Nettstedsprioritet sorteres før alder/type/relevans. Filtre og medikamentkontekst er separate og må beholdes. Diagnose-/ATC-kobling er ikke indikasjonsevidens.
- Legemiddelsøk: substrenger + merkenavnstart/avregistrering, maks 18. Diagnosesøk har egen indeks, kodeverk og vis flere; skal ikke erstattes med fagkildealgoritmen.

## Tester og etapper

Uendret 7aef9d0: vanlig `python build_site.py` bestod 11.12, revisjon `6fbbd99a00f20c12d8f163c9`. Ingen nettverkssynk utført. Katalogen ble regenerert fra lokale referansefiler, som beskrevet over. Publisert app er ikke nytestet i denne etappen.

Bygget kjører Python-synkstaging/diagnosekontroll, PDF/DOCX-eksport og Node-tester for v3, filtre, kalkulatorer, nyre/dose/eliminasjon, kaskader, SADMAN, LRP, medicine, pain, indications, persistence, patient-context, STOPP, natural/privacy, interactions, undo, warning clarity, work/view-status, deretter web-bygg. Nye tester skal legges i denne flyten.

Etapper: (1) navigasjon/arkiv og kompatibilitet, (2) hurtigregistrering og doseadapter, (3) LRP-kort/rekkefølge/kopiering, (4) modulvis kontrollpunktoversikt/kobling/revurdering, (5) søk/metadata (starter tidlig med de rapporterte feilene), (6) integrert automatisert og visuell kvalitetssikring. Hver etappe har avgrenset commit og dokumentert kontroll før neste. Kliniske regler endres ikke for UI. PDF-mappeprosjektet forblir pauset.
