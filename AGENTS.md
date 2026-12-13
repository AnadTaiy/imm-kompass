# IMM Kompass – prosjektregler

Dette repoet gjelder bare IMM Kompass, et selvstendig studentprosjekt for læring i klinisk farmasi. Ikke bland inn PK-LAB. Svar normalt på norsk.

## Hent bare konteksten oppgaven trenger

1. Kontroller `git status --short`. Ved videreføring, publisering eller uklart utgangspunkt: les [CURRENT_STATE](docs/CURRENT_STATE.md) først.
2. Bruk oppgavekartet i [ARCHITECTURE](docs/ARCHITECTURE.md#oppgavekart) til å velge kildefil og test. Les relevante avsnitt; ikke last alle dokumenter eller moduler automatisk.
3. Les relevant beslutning i [DECISIONS](docs/DECISIONS.md) og modulens kildenotat ved endringer i regler eller arbeidsflyt.
4. Finn filer med avgrenset `rg --files work -g '*navn*'`, deretter symboler med `rg -n 'symbol' work/valgt-fil.js`. Les korte utsnitt rundt treff. Mange JS-filer har lange linjer; begrens også tegnmengden.
5. Historikk ved behov: `git log -5 --oneline -- relevant/fil`, så én konkret diff. Utvid bare hvis spørsmålet fortsatt er ubesvart; ikke les hele historikken som oppstartsrutine.

Unngå fullstendige utskrifter av store filer, hele logger og rekursive søk fra overordnede mapper. Ikke skann `site/`, `outputs/`, `.state/`, cachemapper, `work/catalog/catalog.json`, ZIP/XLSX eller minifiserte biblioteker uten konkret behov. For store JSON-filer: les ut relevante nøkler/poster med et lite skript, ikke skriv hele filen til konteksten.

## Stabile rammer

- Rediger kildene i `work/`, ikke genererte bygg. `work/app-files.json` bestemmer aktiv JavaScript og rekkefølge; filnavn alene betyr ikke at en modul er i bruk.
- Bevar lokale gjennomganger, importkompatibilitet, kildeavvik og arbeidskontekst. Bruk fiktive testdata; aldri legg gjennomganger, pasientopplysninger eller passord i repo, logger eller eksterne tjenester.
- Kliniske varsler er kildebaserte kontrollpunkter. Ukjent er ikke nei. Ikke utled indikasjon fra bivirkning eller pasientdiagnose; ikke endre dose/seponering automatisk. Kontroller autoritative kilder og positive/negative grensetilfeller ved regelendringer.
- Filtrer først på relevant tema, målgruppe og kontekst. Brukeren krever fra 01.12.2026 deretter streng kilderekkefølge: Metodebok, Helsedirektoratet, Legemiddelhåndboka, øvrige. GINA/GOLD og andre temafordeler kan ikke overstyre denne rekkefølgen; behold dem blant relevante øvrige kilder.
- Ikke nullstill eller samle alle lokale endringer i én commit. Lokal Git og publisert GitHub kan avvike; avklar forskjellen for oppgavens filer. Publiser bare konkret autoriserte filer og bekreft resultatet.
- Brukeren har 29.11.2026 autorisert push av ferdige, relevante og testede endringer til IMM Kompass fremover. Følg opp GitHub-bygg og publisering; ikke be om ny bekreftelse for hver slik endring. En senere avgrensning fra brukeren går foran.

## Tester og bygg

Kjør fra reporoten med Node 24 og Python 3.13:

- Målrettet test: `node work/test_<område>.cjs`; velg faktisk fil fra oppgavekartet.
- Samstemmings-/skjemaendring: `node work/test_v3.cjs`.
- Fullt bygg med konfigurerte regresjonstester: `python build_site.py`.
- Synk krever nett og endrer referansedata: `python build_site.py --sync`. Ikke kjør dette for dokumentasjonsendringer.
- `node test_web_build.cjs` krever ferdig `site/` og samme `IMM_GOATCOUNTER_SITE` som byggingen.

Se arkitekturens testavsnitt for runtime, sideeffekter og visuell kontroll. Rapporter utførte tester og begrensninger; ikke bruk gamle testresultater som nye.

## Hold neste tråd orientert

Oppdater CURRENT_STATE med relevant status, verifisering og neste konkrete arbeid når dette endres. Arkitektur er fil-/systemkart, DECISIONS er begrunnelser, og faglige kildenotater blir i `work/*-sources.md`. Unngå dupliserte lister og lange aktivitetslogger. Dokumentene er en indeks; faktisk kode og verifisert tilstand avgjør.

## Gjeldende utviklingsoppdrag 11.12.2026

Arbeid på codex/treatment-overviews-20261211, basert på den bevarte utviklingsleveransen codex/patientoversikt-lrp-20261211. Ingen automatisk push, merge eller publisering. Den fullt leste utviklingsspesifikasjonen overstyrer eldre krav om fast domeneprioritet: relevant/gjeldende retningslinje først, produktdokumentasjon separat ved faktaspørsmål. Les docs/DEVELOPMENT_BASELINE.md og docs/CURRENT_STATE.md. PDF-mappeprosjektet er fortsatt pauset; se originalarbeidsmappens stoppunkt.
