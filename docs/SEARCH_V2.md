# Fagkildesøk i Versjon 2 · 13.12.2026

## Hva hovedfeltet gjør

- Normaliserer blant annet bindestreker, senkede tall og vanlige varianter av fagord. Beholder skillet mellom CHA₂DS₂-VA og CHA₂DS₂-VASc, type 1 og 2 og primærhelsetjeneste og sykehus.
- Slår opp kodeverk og fullstendige preparatnavn lokalt. Viser hvilken overordnet kode som matcher, og tilbyr eksplisitt valg ved kollisjon mellom ICD-10 og ICPC-2. Ingen diagnose føres inn i gjennomgangen.
- Viser preparatomtaler fra FEST separat. Styrke må matche. Velg riktig dokument ved flere alternativer. Lenker med samme mål samles. Søket bekrefter verken bruk eller indikasjon.
- Prioriterer oppgitt diagnose foran rent ATC-treff, blant annet ved flere bruksområder for SGLT2-hemmere. Treff i legemiddelgrupper merkes. Staveforslag krever aktivt valg.
- Viser egne, aldersavgrensede kapitler ved «astma barn». Et generelt søk på astma blander ikke inn disse kapitlene uten pediatrivalg.

## Før og etter

To sammenlignbare kjøringer med samme 120 fiktive søk i Edge. Utvalget er innrettet mot kjente svakheter og måler verken klinisk sikkerhet eller treffsikkerhet i vanlig drift. Alle 75 søk som tidligere hadde treff, hadde fortsatt treff. I det nye bygget ga 113 treff i fagkildene, tre ytterligere søk ga bare FEST-dokumenter og fire ga ingen direkte treff. Tre av de fire hadde et valgfritt staveforslag. Et konstruert ord fikk ingen forslag.

| Søk | Før | Etter |
|---|---|---|
| Eliquis | Metodebok, AF i sykehjem | Beholdt. «Eliquis 5 mg» viser preparatomtalen først |
| HFrEF, HFpEF og I50.9 | Ingen | ESC om hjertesvikt, med avgrensning |
| CrCl | Cockcroft–Gault på plass 18 | Cockcroft–Gault først |
| CHA₂DS₂-VA | VASc | ESC om atrieflimmer |
| Depresjon | Cymbalta | NICE NG222 for voksne |
| M81 | Fallforebygging | Läkemedelsboken om osteoporose |
| UVI sykehus | Ingen | Helsedirektoratet, sykehus |
| Dapagliflozin og I50.9 i legemiddelkontekst | Tre diabeteskilder øverst | Hjertesviktretningslinjen først |
| Dapagliflozin og N18.3 i legemiddelkontekst | KDIGO manglet | KDIGO om kronisk nyresykdom først |

121 kontroller i `test_source_search.cjs` og ordinært bygg med regresjons- og nettbyggtest besto. Rekkefølge i nettleseren samsvarte med søkefunksjonen for alle 120. Tilgangsfiltre for interaksjoner ga 11 åpne, fem med tilgangskrav, ingen interne og 16 etter nullstilling. Testet også 390 px i mørk modus og 1366 px i lys modus.

## Avgrensninger

Et emnetreff kan være en overordnet veileder eller et avgrenset kapittel. Kontroller målgruppe og hvilken anbefaling som gjelder. Manglende versjonsstatus er synlig. Kombinasjoner av legemiddel, sykdom og fritekst støttes bare når søket kan knyttes til registrert informasjon. En kilde kan mangle selv om temaet er relevant.

Ved null treff kan brukeren selv åpne en fagportal. Ingen lenke overfører det opprinnelige søket, målinger, diagnosekoder eller pasientkontekst. Søket bruker ikke en ekstern resultatliste. Ingen eksterne nettverkskall ble observert under de 120 lokale søkene. Klinisk sluttgodkjenning gjenstår.
