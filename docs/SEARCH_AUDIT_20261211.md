# Søk og kildeaudit – etappe 5, 11.12.2026

Dette dokumenterer søkeetappen. Senere arbeidsflyt- og sluttkontroller er dokumentert i DEVELOPMENT_REPORT_20261211.md. Ingen publisering. Kliniske motorer, terskler, indikasjonsevidens og referansedatasynk er ikke endret.

## Før og etter

Samme 26 søk og testmiljø. Topp fem og alle ID-er ligger i search-before-v1.json / search-after-v1.json. Tidene er VM-søketid, ikke lastetid eller nettleserrendering.

| Søk | Treff før → etter | Første treff etter |
|---|---:|---|
| hjertesvikt | 8 → 8 | ESC – hjertesvikt 2026 |
| hjertesvikt behandling | 8 → 7 | ESC – hjertesvikt 2026 |
| heart failure | 8 → 8 | ESC – hjertesvikt 2026 |
| NORRISK | 0 → 1 | NORRISK 2 – risikovurdering og primærforebygging |
| NORRISK 2 | 0 → 1 | NORRISK 2 – risikovurdering og primærforebygging |
| atrieflimmer | 9 → 11 | Atrieflimmer – Sykehjemsmedisin (Bergen), Metodebok |
| AF | 9 → 11 | Atrieflimmer – Sykehjemsmedisin (Bergen), Metodebok |
| atrial fibrillation | 9 → 11 | Atrieflimmer – Sykehjemsmedisin (Bergen), Metodebok |
| antikoagulasjon ved atrieflimmer og nyresvikt | 0 → 3 | ESC – atrieflimmer (2024) |
| LDL mål etter TIA | 0 → 1 | Lipidsenkende behandling etter hjerneinfarkt/TIA – Helsedirektoratet |
| CKD | 5 → 2 | KDIGO 2024 – kronisk nyresykdom |
| kronisk nyresykdom | 22 → 2 | KDIGO 2024 – kronisk nyresykdom |
| AKI | 3 → 1 | Akutt nyreskade – Legemiddelhåndboka |
| KOLS inhalasjonsbehandling | 0 → 2 | Oppfølging av kols i stabil fase - Helsedirektoratet |
| COPD | 3 → 4 | Kols – nasjonal retningslinje |
| astma | 3 → 3 | GINA – astma, strategi 2026 |
| type 2 diabetes HbA1c mål | 0 → 1 | Helsedirektoratet – blodsukkersenkende behandling ved type 2-diabetes |
| sepsis antibiotika | 1 → 1 | Sepsis - Helsedirektoratet |
| STOPP START | 17 → 3 | START v3 – norsk |
| STOPPFrail | 17 → 1 | STOPPFrail – norsk |
| depreskribering | 0 → 29 | Avrusning fra rusmidler og vanedannende legemidler |
| venlafaksin nedtrapping | 0 → 1 | Nedtrapping før seponering – Legemiddelhåndboka |
| apiksaban dosering ved AF | 1 → 3 | ESC – atrieflimmer (2024) |
| interaksjon NSAID ARB diuretikum | 1 → 1 | Skotsk veileder 2026–2029 – risikokombinasjoner |
| totaltukjentsoekeord | 0 → 0 | Ingen direkte treff |
| (tomt) | 452 → 457 | NORRISK 2 – risikovurdering og primærforebygging |

For tomt søk: varm median 10.49 → 8.10 ms. Øvrige søk er under 0.80 ms i denne målingen; dette er ingen garanti på andre enheter.

## Rangering og sikkerhetsavgrensning

Filtre/kontekst håndheves først. Direkte emner skilles fra relaterte emner og generelle portaler. Dokumenttype, versjonsstatus og faktisk relevans går foran domene/favoritt. Produktinformasjon vises separat. AKI/CKD, type 1/type 2 og kriteriesettene beholdes adskilt. Uten dokumenterte metadata får et sammensatt spørsmål ikke et oppdiktet svar. Kortforkortelser og tall matches avgrenset; stavetilnærming er bare et eksplisitt forslag.

Legemiddelsøk beholder katalog-ID, form, styrke og kombinasjoner, normaliserer desimalkomma og viser flere enn 18 treff ved aktivt valg. Eksakt kode og styrke fuzzy-matches ikke. Diagnosehierarki, M81-gruppe, kodesystem og eksisterende paginering er bevart; nye regresjoner omfatter J44/J44.9/J449/R95. Indikasjonsevidensen er uendret.

## Systematisk registerkontroll

475 poster. Dokumenttyper: {'unknown': 182, 'clinical-reference': 81, 'portal': 85, 'clinical-criteria': 4, 'interaction-database': 10, 'national-guideline': 38, 'international-guideline': 16, 'national-advice': 5, 'review': 5, 'specialist-guideline': 1, 'local-procedure': 3, 'drug-monograph': 42, 'product-information': 3}.
Versjonsstatus: {'unknown': 453, 'current': 19, 'archived': 2, 'superseded': 1}. Ukjent betyr ikke verifisert gjeldende. Manglende faglig revisjonsdato: 466.

Alle poster er strukturelt gjennomgått for ID, emne, type og metadata. Innholdet i alle dokumentene er IKKE klinisk revalidert. Prioritert innholdskontroll dekker hjertesvikt, AF/apiksaban, NORRISK, KOLS/GOLD, astma/GINA, type 2/HbA1c, AKI/CKD, LDL etter TIA, sepsis og venlafaksin-nedtrapping. Øvrige emner og ukjent status krever videre faglig vedlikehold. Dette må ikke forveksles med den pausede PDF-gjennomgangen.

445 offentlige unike adresser ble teknisk kontrollert. 430 ga 2xx; 15 er uavklart. Ingen bekreftet 404/410. Intranett og ikke-HTTPS er ikke forsøkt. HEAD-feil 404/410/405 ble kontrollert med vanlig GET. Norsk EMA-adresse ble separat åpnet/verifisert etter at batchkontrollen startet. Et vellykket HTTP-svar er ikke klinisk godkjenning.

### Uavklarte adresser

| Kilde-ID | Status | Adresse |
|---|---|---|
| r002 | 412  | https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD008986.pub4/full |
| r012 | 403  | https://agsjournals.onlinelibrary.wiley.com/doi/10.1111/jgs.18372 |
| r014 | unresolved URLError | https://www.legemiddelsok.no/sider/Interaksjoner.aspx |
| r040 | 403  | https://professional.heart.org/en/science-news/2025 |
| r092 | unresolved URLError | https://www.legemiddelsok.no/ |
| r097 | unresolved URLError | https://www.rote-liste.de/hauptgruppenverzeichnis |
| r101 | 412  | https://www.cochranelibrary.com/ |
| r145 | 403  | https://www.nice.org.uk/guidance/published?ngt=Clinical+guidelines&ps=9999 |
| r146 | 403  | https://professional.heart.org/guidelines-and-statements |
| r198 | 302  | https://kvalitet.helse-bergen.no/docs/pub/dok44858.pdf |
| r215 | 403  | https://www.tuftsmedicine.org/sites/default/files/2023-06/Implementation-of-2021-CKD-EPI-Equations%20-8%20Dec-21.pdf |
| sadman-canada | 500  | https://www.diabetes.ca/for-professionals/appendices/appendix-8 |
| ref-kreftlex | unresolved URLError | https://kreftlex.no/ |
| folder-6b6c35a515fc | unresolved TimeoutError | https://www.legemiddelhandboka.no/extended/smerter |
| folder-1b343b95fdbf | unresolved URLError | https://produktinformasjon.legemiddelsok.no/preparatomtaler/04-2871.pdf |

### Delte lenkemål

Stabile ID-er beholdes for favoritter og historiske LRP. Identiske URL/emne/formål dedupliseres i resultatvisningen. Ulike kapitler/aspekter er ikke automatisk slått sammen.

- r008, r079, r163: https://www.micromedexsolutions.com/micromedex2/librarian/ssl/true
- r027, r152: https://files.magicapp.org/guideline/b91add9d-87c2-498c-8237-241d8d08b4e2/published_guideline_4246-2_0.pdf
- r032, r072: https://www.legemidlertilbarn.no/mamba-manipulering-av-medisiner-til-barn
- r034, r103: https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus
- r035, r104: https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-primaerhelsetjenesten
- r036, r171: https://www.legeforeningen.no/foreningsledd/fagmed/norsk-ortopedisk-forening/faggrupper/faggruppe-for-osteoporose-og-benhelse/behandlingsveileder-ved-lavenergibrudd
- r038, r128: https://www.helsedirektoratet.no/retningslinjer/forebygging-av-hjerte-og-karsykdom
- r039, r150: https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/elevated-blood-pressure-and-hypertension
- r041, r151: https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/atrial-fibrillation
- r069, r078: https://www.new.medicinescomplete.com/log-in
- r100, natural-source-0: https://relis.no
- r105, mb003: https://metodebok.no/bok/infeksjonous

## Testet og videre arbeid

48 målrettede søkeregresjoner, eksisterende filter-/naturmiddel-/personverntester og indikasjons-/diagnosetester bestod. Fullt bygg af7bd64a01792251feead91b bestod før den siste, isolerte Collator-optimaliseringen; denne har egen målrettet test og inngår i neste fullbygg. Edge 1440 lys og 390 mørk: søk, metadata, feilskrivingsforslag, styrke, tastaturvalg og Vis flere bestod, uten runtimefeil eller horisontalt overløp.

Senere etapper har implementert arbeidsflyt, hurtigregistrering, LRP-kort, samlet kontrollpunktmodell, koblinger/revurdering og fagkilde til eksisterende LRP. Sluttbygg 9c0280628421ad6aede762e6 inkluderer Collator-optimaliseringen og bestod. Søkets nettleserregresjon ble kjørt på sluttbygget og bestod. Videre faglig metadata-/kildekontroll gjenstår som beskrevet ovenfor.
