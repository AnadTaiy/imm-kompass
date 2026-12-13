# IMM Kompass - utviklingsrapport

11.12.2026. Lokal leveranse på `codex/patientoversikt-lrp-20261211`. **Ikke pushet, slått sammen eller publisert.**

Arbeidet bygger på eksisterende kode. Spesifikasjonen er lest i sin helhet, arkitektur og lagring er kartlagt, og et uendret bygg ble testet før implementering. Hovedfunksjonene er implementert og regresjonstestet. Rapporten beskriver også gjenstående faglig kildekontroll og plattformbegrensninger; dette er ikke en erklæring om klinisk validering eller at alle akseptansekriterier er fullt verifisert.

## 1. Resultatet

Appen har to hovedseksjoner: **Pasientoversikt** og **LRP og tiltak**. Registrering, vurdering og LRP kan brukes uten tvungen bekreftelse av legemiddelsamstemming.

| Område | Endring og bevaring |
|---|---|
| Pasientoversikt | Hurtigregistrering er standard for nye gjennomganger. Utvidet samstemming er fortsatt tilgjengelig. Samme legemiddelliste og FEST-oppslag brukes i begge moduser. |
| Dosegrunnlag | Oppgitt liste, pasient-/pårørenderapport og uavklart kilde er skilt. En listedose blir ikke automatisk faktisk bruk eller bekreftet samstemming. Modusbytte bevarer kilder, doser og kladd. |
| LRP-kort | Kan opprettes med bare en kort tittel. Problemtype starter uavklart og prioritet som ikke vurdert. Eksisterende begrunnelse, tiltak, monitorering, beslutninger og depreskriberingsfelt beholdes. |
| Prioritering | Dra håndtaket, bruk opp/ned-knapper eller piltaster. Berøring er testet gjennom nettleserens touch-inndata. Rekkefølge og nummerering endres; klinisk prioritet gjør det ikke. |
| Kontrollpunkter | Samlet, søkbar og filtrerbar oversikt med vurderingsstatus, kilder og kobling til LRP. Flere kontrollpunkter kan knyttes til samme LRP uten duplikater. |
| Fagkilder | Retningslinjer prioriteres etter relevans, dokumenttype og kjent versjonsstatus. Produktinformasjon vises separat. Kilder kan knyttes til eksisterende LRP eller nytt utkast. |
| Historiske data | Journaldata finnes under «Tidligere journaldata og eksport». Eldre journal-/LMG-ruter leder til ny arbeidsflate. Journalpunkter er ikke automatisk omgjort til LRP. |
| Øvrige funksjoner | Kalkulatorer, målinger, diagnose-/ATC-kodeverk, tiområders sjekkliste, verktøy, favoritter, snarveier, utskrivning, virkestoffliste og tidligere eksportformater er beholdt. |

«Kopier prioriterte LRP» gir ren tekst i valgt rekkefølge, med problem, begrunnelse, avklaringer, tiltak, mål, kilder og revurderingsbehov. Egne mål eller doseendringer fylles ikke inn automatisk.

Ingen eksisterende brukerdata er slettet. Originalarbeidsmappen og PK-LAB er ikke berørt av disse utviklingsetappene. Alle testgjennomganger er fiktive.

## 2. Kliniske kontrollpunkter

Adapteren leser strukturerte resultater fra de eksisterende modulene. Kliniske terskler, doseformler og indikasjonsevidens er ikke endret for å tilpasse grensesnittet.

| Modul / kontrolltype | Semantikk som beholdes |
|---|---|
| FEST-interaksjoner | Alle opprinnelige regelpar, situasjonskriterier og kilder. Pausert/seponert behandling er fortsatt med på grunn av mulig ettervirkning. Kort overskrift bruker aktuelle preparatnavn. |
| Dobbeltbehandling, legemiddel-prøvesvar og legemiddel-sykdom | Samme FEST-/diagnose-/prøvegrunnlag og avgrensninger som før. |
| Smerte, respirasjon, hodepine og triple whammy | Samme regler og legemiddel-ID-er. Registrert kombinasjon er ikke bevis på faktisk samtidig bruk. |
| Legemiddelkontroller | Eksisterende sikkerhets- og monitoreringsoppslag, inkludert CrCl-metodekontroller, uten automatisk påstand om feil dose eller manglende oppfølging. |
| Nyrefunksjon | Eksisterende dose-/akkumuleringsvurdering og preparat-/formavgrensning. eGFR og CrCl behandles separat. Ukjent klassifisering betyr ikke fravær av nyrehensyn. |
| STOPP / START | Oppfylte modellerte/manuelt bekreftede vilkår skilles fra uavklarte kandidater. Ingen automatisk konklusjon om manglende behandling. |
| STOPPFrail / STOPPFall | Samme målgruppevilkår. Gruppeoppslag merkes som oppslag, ikke bekreftet klinisk problem. |
| SADMAN og seponeringsplan | Kildeoppslag; ikke påvist dehydrering eller en beskjed om pause/seponering. |
| Forskrivningskaskader | Samme retningsbestemte koblinger, indikasjoner og tidsvilkår. Årsakssammenheng er ikke fastslått. |
| LDL, HbA1c og BMI | Samme bekreftelser, målegrenser og smale legemiddelkoblinger. Listedose brukes ikke som bekreftet faktisk bruk. |
| Blodtrykk, palliasjon og CHA2DS2-VA | Eksisterende måle-/kontekstgrunnlag og kildepaneler beholdes. Kode eller skår utløser ingen automatisk behandlingsbeslutning. |

Andre støttefunksjoner er også kartlagt: CYPinfo, knusing/sonde/administrasjon og bivirkningsoppslag er tilgjengelige manuelle verktøy. Det er ikke lagt til automatisk tolkning av CYP-fritekst eller bekreftede legemiddelproblemer fra slike generelle oppslag.

Kontrollpunktets identitet bruker et stabilt teknisk kategori-ID, regel-ID og sorterte legemiddel-ID-er. Visningsnummer og overskrift brukes ikke som identitet. Siste lagrede vurderingsgrunnlag og eget notat beholdes dersom et treff endres eller forsvinner. Brukeren kan registrere ny vurdering, markere må avklares / vurdert / ikke relevant, eller fjerne en LRP-kobling. Egne LRP-tekster blir ikke overskrevet.

Relevante endringer i berørte legemidler, dosegrunnlag, målinger eller regel-/kildemetadata kan gi «Må revurderes». Løpenummer og nyrekalkulatorens kildevelger ugyldiggjør ikke manuelle kriteriebekreftelser. Eldre lagrede fingeravtrykk normaliseres kompatibelt. Manuelle STOPP/START-bekreftelser har fortsatt en bredere klinisk kontekst enn de nye, avgrensede kontrollpunktene; dette er en kjent begrensning.

## 3. Søk - før og etter

Samme versjonerte sett på 26 søk er brukt før og etter. Topp fem, alle treff-ID-er og målinger finnes i `docs/search-before-v1.json` og `docs/search-after-v1.json`.

| Søk | Før | Etter |
|---|---|---|
| hjertesvikt | Bumetanid, eplerenon og furosemid øverst | ESC hjertesvikt 2026 først |
| NORRISK / NORRISK 2 | Ingen treff | Direkte retningslinjekapittel hos Helsedirektoratet |
| atrieflimmer / AF / atrial fibrillation | 9 treff | Samme hovedtema, 11 treff; Metodebok Bergen først |
| antikoagulasjon ved atrieflimmer og nyresvikt | Ingen treff | 3 treff med ESC, KDIGO og produktinformasjon |
| LDL mål etter TIA | Ingen treff | Helsedirektoratets spesifikke kapittel |
| CKD / kronisk nyresykdom | Ulike og brede resultater | Samme 2 direkte treff, med KDIGO 2024 først |
| AKI | Også feiltreff som cøliaki | Direkte treff på akutt nyreskade |
| KOLS inhalasjonsbehandling | Ingen treff | Helsedirektoratet og GOLD 2027 |
| type 2 diabetes HbA1c mål | Ingen treff | Relevant nasjonal retningslinje |
| STOPPFrail | 17 brede eldre-treff | Ett direkte kriterietreff |
| venlafaksin nedtrapping | Ingen treff | Relevant nedtrappingskapittel i Legemiddelhåndboka |
| apiksaban dosering ved AF | Ett treff | 3 treff med retningslinje og produktinformasjon |

Filtre og eksplisitt legemiddel-/diagnosekontekst håndheves før rangering. Direkte emner skilles fra beslektede emner og portaler. Dokumenttype og kjent versjonsstatus går foran en fast domeneliste. Eldre dokumenter beholdes med merking der erstatning er verifisert. AKI/CKD, diabetestyper og kriteriesett slås ikke sammen.

Legemiddelsøk prioriterer eksakt preparat, virkestoff og ATC, med bevarte produkt-ID-er, styrker og former. Det er testet med Eliquis 5 mg og apiksaban 2,5 mg, desimalkomma, tastaturvalg og «Vis flere». Diagnosehierarki, ICD-10 kontra ICPC-2, kodevarianter og paginering er beholdt. Koder og styrker fuzzy-matches ikke til en annen entitet. Stavestøtte er et eksplisitt forslag.

**Kildeaudit:** 475 poster er struktur-/metadata-kontrollert. 19 er merket gjeldende, 2 arkivert, 1 erstattet og 453 har ukjent versjonsstatus. 182 har fortsatt ukjent dokumenttype. Dette er bevisst synlig usikkerhet, ikke en full faglig godkjenning. Prioritert innholdskontroll dekker blant annet AF/apiksaban, hjertesvikt, NORRISK, KOLS/GOLD, astma/GINA, type 2/HbA1c, AKI/CKD, LDL etter TIA, sepsis og venlafaksin-nedtrapping.

445 unike offentlige HTTPS-adresser ble teknisk kontrollert: 430 ga 2xx og 15 var uavklarte. Ingen bekreftet 404/410. Intranett og ikke-HTTPS ble ikke forsøkt. HTTP-suksess bekrefter ikke klinisk gyldighet. Alle uavklarte adresser, kilde-ID-er og delte lenkemål står i `docs/SEARCH_AUDIT_20261211.md`.

Tomt søk: varm median 10,49 ms før mot 8,10 ms etter. Øvrige søk var under 0,80 ms i samme VM-måling. Dette gjelder søkealgoritmen, ikke nedlasting eller full nettleserrendering.

## 4. Arkitektur, filer og datalagring

Statisk HTML/CSS/JavaScript, eksisterende manifest og byggflyt er beholdt. Ingen nytt rammeverk, server, database, AI-API eller avhengighet er innført i appen.

| Filgruppe | Ansvar |
|---|---|
| `workflow-common.js`, `workflow.js`, `app.js`, `journal-v3.js` | Felles hjelpere, to hovedseksjoner, arkiv, gammel rutekompatibilitet og eksport. |
| `registration-mode.js`, `lms-v3.js` | Hurtig-/utvidet registrering og separat dosegrunnlag. |
| `lrp-cards.js` | Kort, lenker, rekkefølge, tastatur/berøring og ren tekstkopiering. |
| `clinical-controls.js`, `control-adapters.js` | Samlet visningsmodell, eksisterende kliniske funn, filtre, vurderinger og LRP-koblinger. |
| `state-migration.js`, `sessions.js`, `view-state.js` | Kompatibel import, nye kryssreferanser/kladder, lagringsfeil og fokus. |
| `source-metadata.js`, `catalog-ui.js`, `data.json` | Kildetyper, rangering, konservative søkefraser og dokumenterte kildeoppdateringer. |
| `comparison-export.js`, `substances.js` | Dosegrunnlag i eksisterende eksport og tydelig merking av ubekreftet bruk. |
| `criteria-policy.js`, `older-ui.js` | Rene administrative felt påvirker ikke kriteriebekreftelser; kliniske vilkår er uendret. |
| `help.js`, `style-v2.css`, HTML-maler, README og docs | Forklaringer, lesbarhet, metadata og vedlikeholdsdokumentasjon. |
| Nye tester og `sync_engine.py` | Nye søke-/arbeidsflyt-/kontrollpunktregresjoner i ordinært bygg. |

LocalStorage-nøklene, gjennomgangsformatet og tilstandsversjon 3 er beholdt. Nye felt er valgfrie: blant annet registreringsmodus, entryDose/entryBasis, medIds/sourceIds/controlKeys og controlReviews. Gamle gjennomganger med samstemmingsdata åpnes utvidet. Historisk journal og sjekklistenotater bevares.

Lokal gjenåpning beholder ID-er. Import som ny gjennomgang remapper kilder, legemidler, LRP, kontrollpunkter og åpne kladder sammen. Importerte kontrollpunktvurderinger krever ny kontroll. Slettede legemiddelkoblinger beholdes som historiske og markeres for revurdering. Dette er siste vurderingssnapshot, ikke en full historikklogg over alle bekreftelser.

Lagring bruker fortsatt eksisterende revisjons-/konfliktvern og angre. Ved mislykket LRP-lagring holdes dialogen åpen med feiltekst. Nytt lagringsforsøk bruker samme ID og lager ikke dobbelt LRP.

**Tilbakeføring:** Eksporter komplett JSON før eventuell oppdatering eller nedgradering. En eldre app kan ignorere nye felter; bevar derfor den opprinnelige nye JSON-filen urørt. Bygg en tidligere kjent commit separat og behold nettleserlagring/sikkerhetskopi. Ikke bruk reset/clean eller slett gjennomganger som del av tilbakeføring. Det er ikke utført noen produksjonsutrulling som må tilbakeføres nå.

## 5. Utført verifisering

| Kontroll | Resultat |
|---|---|
| Uendret baseline | Vanlig bygg bestod før endringer. |
| `node work/test_source_search.cjs` | 48 søke-, versjons-, metadata- og kode-/produktkontroller bestod. |
| `node work/test_lrp_workspace.cjs` | 29 kontroller for navigasjon, data, modus, kort og import bestod. |
| `node work/test_clinical_controls.cjs` | 46 kontroller for modulparitet, positive/negative treff, status, revurdering, kilde-/medkoblinger og import bestod. |
| Eksisterende pasient-/kriterietester | 2231 patient-context-kontroller og 745 STOPP-kontekstkontroller bestod i målrettet kjøring. |
| `python build_site.py` | Hele konfigurerte regresjonsrekken og web-byggkontrollen bestod. Ingen `--sync` kjørt i funksjonsarbeidet. |
| Eksport og katalog | Eksisterende PDF/DOCX-, katalogintegritets-, skriptgrense- og øvrige regresjoner inngikk i bygget og bestod. |
| Sikkerhet/personvern | Eksisterende escaping-/kilde-/naturmiddel-/indikasjonstester er beholdt. Nye tester kontrollerer blant annet skadelig fritekst og sikre koblinger. Bare fiktive kasus er brukt. |

Endelig funksjonsbygg: `9c0280628421ad6aede762e6`. Tidligere etappebygg bestod også. Byggingen var lokal og er ikke bevis på publisering til GitHub Pages.

Automatiserte nettlesertester ble kjørt i isolert Edge gjennom Playwright, på 1440 px lys visning og 390 px mørk visning. Skjermbilder ble inspisert. Testene omfattet:

- Ny og gammel navigasjon, journalarkiv, sjekkliste og omlasting.
- Listedose kontra faktisk bruk, kilder, kladd og bytte av registreringsmodus.
- LRP med bare tittel, redigering, kopiering, sletting/angre, mus, tastatur og touch-inndata.
- Fagkilde til LRP, flere kontrollpunkter til ett LRP, endret grunnlag og ny vurdering.
- Faktisk importdialog med nye ID-er, kilde-/kontrollkoblinger og bevart egen tekst.
- Simulert lagringsfeil, synlig feil, nytt forsøk uten dobbelt LRP og konflikt mellom to faner.
- Søk, filtre, nye kontrolltyper under redigering, eksakt legemiddelstyrke, metadata og mørk mobilvisning uten horisontalt overløp.

Et forsøk med parallelle nettlesertester fikk midlertidig avvist forbindelse fra den lokale testserveren. Testene ble deretter kjørt sekvensielt og bestod; dette er ikke skjult som en vellykket førstegangskjøring. Ingen påvist appregresjon sto igjen etter sluttkontrollen.

En isolert ytelsesprøve med 24 fiktive legemidler ga 188 kontrollpunkter: omtrent 21,9 ms for ny beregning og 2,7 ms for å lage panelinnholdet. Dette er én lokal måling, ikke en ytelsesgaranti eller test av maksimal listestørrelse.

## 6. Begrensninger og videre kontroll

**Fagkilder:** Hele innholdet i alle 475 dokumenter er ikke klinisk revalidert. Ukjente versjoner, manglende dokumenttype og de 15 uavklarte adressene krever videre vedlikehold. Søk bruker kuraterte lokale metadata, ikke fulltekst i hele internett. Enkeltstående søketreff eller HTTP 200 er ikke klinisk godkjenning.

**Vurderingsgrunnlag:** Manuelle STOPP/START-bekreftelser beholder bred klinisk ugyldiggjøring fra eksisterende løsning. Endringer i andre kliniske opplysninger kan derfor kreve ny kontroll også når ett konkret kriterium fremstår uendret. Videre innsnevring må gjennomgås regelvis. Rene administrative felt er unntatt og testet. Doseavhengige motorer får fortsatt ikke ubekreftet listedose injisert; noen kontroller krever registrert faktisk bruk.

**Tilgjengelighet og plattformer:** Tastatur, fokus, berøringshendelser og responsiv mørk/lys visning er testet i Edge. Faktisk skjermleserlytting, Safari, fysisk Mac/iPhone/Android og alle hjelpemiddeloppsett er ikke testet. Ingen klinisk validering eller testing med reelle pasienter er utført.

**Git og bygg:** Endringene er fordelt på avgrensede lokale commits. Generert `work/catalog/catalog.json` og `work/calibration_results.json` står lokalt endret etter standardbygget og er bevisst utelatt fra funksjonscommits. Ingen original-PDF-er eller brukerøkter er lagt i repo. Ingen push/publisering er utført for denne grenen.

**PDF-mappeprosjektet:** Fortsatt pauset ved 38 av 73 dokumenter. Neste arbeid der er angstheftenes kildeverifisering, deretter dokument 57/58. Stoppunktet ligger i originalarbeidsmappens `docs/PDF_REVIEW_CHECKPOINT.md`. Denne leveransen gjenopptar ikke PDF-gjennomgangen.

Leveransen er klar for kode-/brukergjennomgang på utviklingsgrenen. Før eventuell produksjonsutrulling bør eieren prøve den nye arbeidsflyten med egne fiktive kasus og ta stilling til de dokumenterte begrensningene. Publisering krever en ny uttrykkelig instruks for denne grenen.

## 7. Sporbarhet

| Lokal commit | Etappe |
|---|---|
| `3d5ab4d` | Tidligere, separat bestilt BMI-/CrCl-arbeid bevart før spesifikasjonsarbeidet. |
| `392e0c4` | Arkitektur-/lagringskart og søkebaseline. |
| `8bfb9e3`, `87d1234` | Kildetype/rangering, NORRISK, sammensatte søk og nøyaktig produktoppslag. |
| `92441b3` | To hovedseksjoner og historisk arkiv. |
| `9676f52` | Hurtigregistrering med bevart dosegrunnlag. |
| `e537190` | LRP-kort, stabile koblinger og flytting. |
| `71ae507` | Samlet kontrollpunktvisning og bevart vurderingsgrunnlag. |

Siste kontrolltillegg og rapport er lagret som en egen sluttcommit på samme gren. Utfyllende tekniske dokumenter: `docs/DEVELOPMENT_BASELINE.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/CURRENT_STATE.md` og `docs/SEARCH_AUDIT_20261211.md`. Den eksakte endringslisten kan gjennomgås i grenens Git-diff; genererte data er ikke del av commit-leveransen.
