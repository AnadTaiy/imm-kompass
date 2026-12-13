# Diagnosesøk – før og etter

Utgangspunkt 8bb5ff0, før endringene på codex/treatment-overviews-20261211. 19 faste, offentlige søk; full lokal katalog, ingen pasientdata. Fagkildesøkets algoritme er ikke endret. Detaljer i diagnosis-search-before-after-20261211.json.

| Søk | Før: første treff | Etter: første treff | Antall før → etter |
|---|---|---|---|
| ødem | E00.1 Medfødt jodmangelsyndrom av myksødematøs type | R60 Ødem, ikke klassifisert annet sted | 75 → 75 |
| hjertesvikt | K77 Hjertesvikt | K77 Hjertesvikt | 17 → 17 |
| diabetes type 2 | T90 Diabetes type 2 | T90 Diabetes type 2 | 59 → 28 |
| diabetes mellitus type 2 | T90 Diabetes mellitus type 2 | E11 Diabetes mellitus type 2 | 45 → 22 |
| hypertensjon | G93.2 Godartet intrakraniell hypertensjon | K86 Hypertensjon IKA | 51 → 51 |
| astma | J45 Astma | R96 Astma | 5 → 22 |
| AF | I48.0 Paroksysmal atrieflimmer | K78 Atrieflimmer/flutter | 10 → 10 |
| DM2 | E11.0 Diabetes mellitus type 2 med koma | T90 Diabetes type 2 | 55 → 55 |
| lungeødem | J81 Lungeødem | J81 Lungeødem | 8 → 8 |
| lokalisert ødem | R60.0 Lokalisert ødem | R60.0 Lokalisert ødem | 2 → 2 |
| diabetes type 2 med nyrekomplikasjon | E10.2 Diabetes mellitus type 1 med nyrekomplikasjon | E11.2 Diabetes mellitus type 2 med nyrekomplikasjon | 6 → 2 |
| I50.9 | I50.9 Uspesifisert hjertesvikt | I50.9 Uspesifisert hjertesvikt | 1 → 1 |
| I509 | I50.9 Uspesifisert hjertesvikt | I50.9 Uspesifisert hjertesvikt | 1 → 1 |
| R60 | R60 Ødem, ikke klassifisert annet sted | R60 Ødem, ikke klassifisert annet sted | 5 → 5 |
| R60.9 | R60.9 Uspesifisert ødem | R60.9 Uspesifisert ødem | 1 → 1 |
| K77 | K77 Hjertesvikt | K77 Hjertesvikt | 15 → 15 |
| T90 | T90 Diabetes type 2 | T90 Diabetes type 2 | 54 → 54 |
| T90.0003 | T90 Diabetes mellitus type 2 | T90 Diabetes mellitus type 2 | 1 → 1 |
| ukjent fiktivt begrep | Ingen  | Ingen  | 0 → 0 |

Endret treffmengde ved type 1/type 2 skyldes at et klinisk tall ikke lenger kan hentes fra kode/alias. En eldre sammenføyd ICPC-term («Diabetes type IIType II diabetes») har ikke tallet 2 i teksten og kommer ikke med på akkurat dette søket; den finnes fortsatt med kode eller sin ordlyd. Ingen originalrad er fjernet/omskrevet. Astma får flere treff fordi et helt sykdomsnavn ikke lenger begrenses til forkortelsesindeksen. Brede ødem-/hjertesvikt-/hypertensjonssøk har samme treffmengde som før.

Måling: median av 7 ukachede VM-kjøringer per søk. Ny rangering bruker mer CPU enn tidligere katalogrekkefølge (typisk rundt 10–20 ms i denne kjøringen, mot noen få ms tidligere); cachen er beholdt. Dette er ikke nettleserens totale responstid. Tastetrykk og treff er kontrollert i isolert Edge uten merkbar blokkering; ingen nettverksoppslag per tastetrykk. Ingen påstand om statistisk vanligste diagnoser.

27 målrettede regresjoner + eksisterende indikasjons-/katalogtester. Eksakt/dotløst søk, ICPC-utvidet ID, systemkollisjoner, generell/spesifikk ordlyd, «uten»-tekster, feil diabetestype, paginering, originalindeks og uendrede data er kontrollert. Nye syntetiske katalogposter behandles uten kodehviteliste. Offisielle diagnosedata er uendret: de tre diagnoseskriptene i før-/etterbygget har identiske hashnavn.
