# Bivirkningsoppslag – kildegrunnlag og vedlikehold

Gjennomgått 03.11.2026. `adverse-effects.js` inneholder korte, selvstendig
formulerte utvalg fra punkt 4.8 i 39 offentlige preparatomtaler hos DMP/EMA.
Hver post har kildepreparat, URL, kontrolltidspunkt, SHA-256 for gjennomgått PDF,
sidetall, ATC, virkestoffsammensetning og eksplisitte formuleringer. PDF-ene
distribueres ikke med appen. Sidetall er én-baserte PDF-sider der 4.8 begynner;
tabellen fortsetter ofte over flere sider.

Dette er ikke et komplett FEST-register over bivirkninger. FEST gir lenker til
preparatomtaler, ikke en enhetlig frekvenstabell som kan importeres uten kontroll.
Kortoversikten er for voksne og inkluderer ikke alle vanlige, sjeldne eller
alvorlige bivirkninger. «Vanlige» og «svært vanlige» beholdes som separate
frekvensgrupper; utvalget rangeres ikke innen gruppen.

## Presis kobling

- Oppslag krever et identifisert katalogpreparat med samsvarende ATC,
  virkestoffsammensetning og godkjent formulering. Fritekst/ATC alene er ikke nok.
- Direkte treff mot gjennomgått preparatomtale prioriteres.
- Andre produkter med identisk sammensetning og tilsvarende formulering kan få
  et tydelig merket **virkestoffoppslag fra navngitt kildepreparat**. Dette hevder
  ikke at det andre produktets preparatomtale er lest, eller at alle frekvenser
  er identiske. Begge kildelenkene er tilgjengelige.
- Tabletter og filmdrasjerte tabletter grupperes. Depot, entero, inhalasjon,
  væsker og kombinasjoner utvides ikke automatisk. Loperamidutvalget bygger på
  samlet tabell for peroral bruk og utelater smeltetablett-spesifikke hendelser.
  Klaritromycinutvalget bygger på samlet tabell som eksplisitt inkluderer depot;
  intravenøse hendelser er utelatt.
- Karbidopa/levodopa overføres ikke til levodopa/benserazid, selv om ATC er lik.
- Candesartan har egne avsnitt for hypertensjon og hjertesvikt. Apiksaban har
  felles voksenutvalg og merket indikasjonsspesifikk informasjon. Ingen
  pediatrisk frekvens overføres til voksne. Ingen pasientindikasjon gjettes.

## Viktige kontrollfunn

- Simvastatin Bluefish oppgir ikke et generelt utvalg klassifisert som vanlige;
  atorvastatinets frekvenser overføres ikke.
- Pantoprazols hodepine/diaré er mindre vanlige i valgt kilde, i motsetning til
  omeprazol. Spironolaktons hyperkalemi er også mindre vanlig i valgt SPC.
- Delipam beskriver døsighet hos 10–15 %, men plasserer den i tabellens «vanlige»
  kolonne. Motsetningen opplyses; ingen entydig frekvensgruppe konstrueres.
- Euthyrox har ingen tallfestet frekvenstabell; symptomer ved for høy dose er
  merket særskilt, ikke «vanlige».
- SGLT2-hemmernes hypoglykemi beholder vilkåret om samtidig insulin/SU.
- Mørk avføring ved Duroferon og steroidutløst diabetes/osteoporose ved valgt
  prednisolonpreparat gis ikke en oppdiktet «vanlig»-frekvens.
- Bivirkningstabellenes kolonner er kontrollert med layoutbevarende uttrekk og
  visuell kontroll av blant annet furosemid, spironolakton, metoprolol,
  empagliflozin, apiksaban, sertralin, duloksetin, donepezil og oksazepam.

## Oppdatering

Dette er manuelt gjennomgåtte sammendrag. FEST-synk oppdaterer ikke selve
bivirkningsteksten. Kontrolltidspunktet vises i oppslaget. Ved utvidelse eller
endret kilde: hent riktig SPC, kontroller punkt 4.8 inkludert fotnoter, indikasjon,
aldersgruppe og formulering, oppdater hash/dato og kjør `test_cascades.cjs` samt
hele byggkontrollen. Ikke legg uverifisert PDF-uttrekk direkte inn i appen.
Spontanrapporterte antall er ikke et mål på bivirkningsfrekvens.

Bakgrunn: [DMP – bivirkninger av ditt legemiddel](https://www.dmp.no/bivirkninger-og-sikkerhet/bivirkningsrapporter-og-oversikter/bivirkninger-av-ditt-legemiddel).

12.12.2026. Punkt 4.8 i de lenkede preparatomtalene. Presisert Lyrica (sløret syn og dobbeltsyn), atorvastatin (leverfunksjonsprøver og CK), Prednisolon 2,5 mg (s. 7, eufori fremfor samlebetegnelsen humørendringer) og Cymbalta (s. 10–11, spesifikke vanlige symptomer). Ved tabeller over flere sider må kolonneplasseringen kontrolleres.

## Symptomvisning · 13.12.2026

Symptomer mot legemiddellisten krever voksne med registrert alder, entydig preparat, ATC og form. Bare samme preparatomtale inngår i frekvensvisningen. Kaskadeoppslagets bredere virkestoffsøk videreføres separat. Dose fra liste bekrefter ikke faktisk bruk. Ved forskjellige frekvenser som for [Atacand](https://produktinformasjon.legemiddelsok.no/preparatomtaler/1996-02907.pdf#page=7) og [Imodium](https://produktinformasjon.legemiddelsok.no/preparatomtaler/22-14584.pdf#page=4) oppgis forskjellen med aktuell indikasjon. [Delipam](https://produktinformasjon.legemiddelsok.no/preparatomtaler/22-14742.pdf#page=4) har motstridende opplysninger om døsighet.

De 39 kontrollsummene stemte med hentede kildefiler. Samtlige 253 valgte symptomkoblinger ble gjenskapt med fiktive data. Dette er ikke en uavhengig klinisk godkjenning. Hovedvisningen henter ingen maskinleste frekvenser fra nettjobben. Test med `node work/test_patient_context.cjs`.

## Lokal indeks for symptomer · 13.12.2026

`local_spc.py` tar en lokal arbeidsmappe som argument. Den bygger kun `output/IMM-Kompass-SPC.html` med separat mellomlager i `tmp/adverse-preview`. Krever prosjektets Python-miljø og pypdfium2 (testet med 5.13.0). Ingen nettleserdata inngår. Den lokale Codex-jobben er satt på pause. [GitHub Actions](https://github.com/AnadTaiy/imm-kompass/actions/workflows/spc-index.yml) vedlikeholder ordindeksen daglig kl. 02.17 UTC via spc_online.py. Den varige filen ligger på datagrenen spc-index-data. FEST-kopien kan gjenskapes hvis mellomlageret forsvinner. Kun hovedgrenen kan lagre indeksen. Testkjøring 49167384796 ga samme kontrollsum som lokal jobb. Første planlagte lagring gjenstår. Ingen automatisk oppdatering av lokal HTML eller Pages.

- Bruk FESTs merkevarelenke eller entydig pakningslenke. Alle kjente aktive pakningsoppføringer må ha passert avregistreringsdato før merket flagges. En manglende dato bekrefter ikke markedsføring. [DMP om lenkene](https://www.dmp.no/om-oss/distribusjon-av-legemiddeldata/fest/driftsmeldinger-for-fest/url-for-preparatomtaler-i-fest-endres).
- `spc_refresh.py` lar opptil 160 DMP- og 42 EMA-adresser inngå i en kjøring. Sperret vert utsettes. FESTs endringsmarkør og neste dato for avregistrering av alle kjente pakninger styrer ny katalogbygging. Når begge er uendret, gjenbrukes koblingene i spc-manifest.json. Endringsdato og ETag sendes i en betinget forespørsel ved fornyelse. HTTP 304 gir ingen PDF-overføring. Ved HTTP 200 med identisk SHA-256 gjenbrukes uttrekket. En fjernet lenke slettes fra indeksen når ingen øvrige aktive preparater viser til den. Første fornyelse av en stor engangsimport fordeles over dag 5–26. Neste kontroll etter 26 dager, utløp ved 35. En endret hash blokkerer tidligere frekvenser i symptomvisningen. Nye kilder får ikke godkjente frekvenser av oppdateringsjobben.
- `spc_index.py` finner ord i avgrenset punkt 4.8 foran 4.9 og lagrer sidetall. Den lokale prototypen viser 3 973 maskinleste kandidater i 625 dokumenter med 85 søkbare symptombegreper. De vises ikke på nett. Et ord kan gjelde en annen populasjon, formulering eller seponering. Ingen automatisk behandling eller årsaksfastsettelse. Kontroller pasientgruppe, bruk, indikasjon og fotnoter. Oppslag avgrenset til voksne med kjent alder og identifisert FEST-preparat.
- I `coverage.json` betyr available antall unike dokumenter med avgrenset punkt 4.8, linked antall unike lenker og medicines antall tilknyttede legemiddeloppføringer. reviewed gjelder bare kontroll av dokumenthash for de 39 eksisterende kildeutvalgene. Fullstendig klinisk dekning kan ikke utledes av disse tallene.
- Kjør `python work/test_spc.py` og `node work/test_patient_context.cjs`. Test blant annet svimmelhet ved [Nobligan](https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-08268.pdf#page=6) og [Imovane](https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-07999.pdf#page=6), uten bruk, ved feil form og uten alder. Bruk alltid fiktive data.

## Nytt utvalg 14.12.2026

Fem dokumentversjoner i tillegg til de opprinnelige 39. Utvalget gjelder voksne og bare de oppførte symptomene. Eksakt FEST-navn, kildeadresse, legemiddelform, ATC og sammensetning kreves. Flere styrker i samme dokument hadde identisk SHA-256 ved kontrollen. Hver godkjent adresse og hvert navn står under `targets`. Kildeutvalget er et øyeblikksbilde. Ved endret dokument må hver adresse kontrolleres på nytt. Maskinleseren leverer ingen frekvenser til nettversjonen.

| Kilde i punkt 4.8 | Utvalg |
|---|---|
| [Cerazette 75 mikrog, s. 7](https://produktinformasjon.legemiddelsok.no/preparatomtaler/2002-01079.pdf#page=7) | Hodepine vanlig. Oppkast og tretthet mindre vanlige. |
| [Vinelle 75 mikrog, s. 7](https://produktinformasjon.legemiddelsok.no/preparatomtaler/13-9798.pdf#page=7) | Hodepine vanlig. Oppkast mindre vanlig. |
| [Femke 30 mg, s. 5](https://produktinformasjon.legemiddelsok.no/preparatomtaler/17-11925.pdf#page=5) | Synsforstyrrelser mindre vanlige. |
| [Risperidone Grindeks, filmdrasjerte tabletter 0,5, 1, 2, 3 og 4 mg, s. 13](https://produktinformasjon.legemiddelsok.no/preparatomtaler/21-14532.pdf#page=13) | Urininkontinens vanlig. Begge overskriftene og frekvensene gjentas på samme side. |
| [Bugnanto depotplaster 5, 10, 15 og 20 mikrog/time, s. 9](https://produktinformasjon.legemiddelsok.no/preparatomtaler/13-9922.pdf#page=9) | Dyspné vanlig og tungpustethet mindre vanlig. Vis hver kildeterm separat ved søk på tungpust. 30 mikrog/time har en annen omtale. |

## Søk i norske EMA-dokumenter · 26.12.2026

`spc-pages.json` er en indeks til 228 norske produktinformasjoner. For hver utgave beholdes dokumentnavn, EMA-nummer, filnavn uten språksuffiks, SHA-256 og sidetall. Datoen gjelder indeksen. Originalene kan senere bli erstattet på samme adresse. Kontroller punkt 4.8, preparat, form og styrke i den gjeldende originalen.

Utgangspunktet er én avgrensning av 4.8 per dokument. De lagrede fysiske linjene ble kontrollert mot egne og sidens kontrollsummer. Første og siste side ble sammenholdt med overskriftene 4.8 og 4.9 lest med Poppler. En sidehenvisning krever det samme hele ordet i linjegrunnlaget, i den avgrensede teksten fra Poppler og i tekst med synlige tegnegenskaper fra MuPDF. Det finnes ingen garanti for komplett gjengivelse, synlighet i alle PDF-visere eller korrekt tabelltolkning. Delte ord, symboler, språkvarianter og avvik i originaler kan gi mangler. Den alfabetiske indeksen lagrer sidetall, uten rekkefølge, setninger eller tabeller. Flere søkeord må forekomme på samme side. Søket kan også treffe forbehold, studier, andre aldersgrupper eller rapporteringsavsnitt.

«Alle SPC-er» viser dokumentutvalget uavhengig av legemiddellisten. «I listen» krever voksen alder og samsvar med den aktive katalogens FEST-ID, adresse, navn, form, ATC og virkestoffer. Katalogen fra nettbygget 26.12.2026 ga samsvar på alle 228 oppføringer, inkludert Ebvallo, Fingolimod Mylan og det presiserte FEST-navnet for Peyona. En eldre katalog uten disse oppføringene eller med avvikende navn gir ingen kobling for det berørte produktet. Lenken viser til dokumentet fra FEST. Den beviser ingen kobling mellom et ord og en bestemt formulering eller pasient. Ingen av sidehenvisningene går til kliniske regler, journal eller frekvenskategorier.

Ved oppdatering må endrede dokumenter og lenker kontrolleres på nytt. Kontroller kildeutgavene og sidehenvisningene før ny kontrollsum i `spc_public.py`. Kjør ordinært bygg, `node work/test_adverse_lookup.cjs` og nettleserkontroll av lenker og varsel. Den vanlige FEST-synken oppdaterer ikke sideindeksen.

## Tre preparater i dokumentoppslaget · 26.12.2026

Norske EMA-originaler, kontroll av rader, kolonner og forbehold mot det sidebaserte oppslaget. Funksjonen spcExtract låser hvert utvalg til full SHA-256, dokumentnummer, adresse, kildeord og tabellside. Tabellens kategori sier ingenting om årsak hos en enkeltperson. Indeksen inneholder sidehenvisninger og gjengir ikke hele avsnittet.

- [Veklury 100 mg](https://www.ema.europa.eu/no/documents/product-information/veklury-epar-product-information_no.pdf#page=7) har tabell 7 på side 7, med fotnote ved sinusbradykardi. Prosentandel for kvalme ved covid-19 overføres ikke til andre grupper.
- [Obizur 500 E](https://www.ema.europa.eu/no/documents/product-information/obizur-epar-product-information_no.pdf#page=6) omtaler symptomer ved overfølsomhet på side 6. Bare tabellen på side 7 gir de to kategoriene i utvalget, ved ervervet hemofili.
- [Xydalba 500 mg](https://www.ema.europa.eu/no/documents/product-information/xydalba-epar-product-information_no.pdf#page=6) har tabell 1 på side 6. Prosenter fra studiene på side 5 er utelatt. Klasseomtale gir ingen kategori.

Teknisk kontroll er ikke faglig godkjenning. Dokumentene kan endres på samme adresse. Ved endring må tabellrad, gruppe, forbehold og fotnote kontrolleres på nytt.

## Utvidet dokumentliste og versjonsavvik · 26.12.2026

I tillegg til de 228 første adressepostene inneholder spc-ema.json.gz 639 EMA-adresser og spc-dmp.json.gz 3 290 DMP-adresser. Det er indekser med hele ord, sidetall og kildemetadata. Ingen PDF-er eller pasientdata følger med. For EMA med flere avsnitt brukes ord på konkrete sider. Et ord på en side i et slikt dokument kan gjelde en annen styrke. Dokumenttreff uten entydig kobling vises bare i «Alle SPC-er». DMP-adresser kan dele en original eller ha flere tilknyttede FEST-poster. Sammenholdet i pasientoversikten krever fortsatt samsvar for hver enkelt post. Evista, Janumet, Nerlynx og Onglyza er ikke tilført som produktkoblinger.

Ved første utvidelse ble 27 adresseposter med ulike kontrollsummer i lokal samling og vedlikeholdsindeks begrenset til lenke. En forskjell avgjør ikke hvilken versjon som er riktig. Øvrige avgrensningsproblemer gir også bare lenke. Ved nye avvik kontrolleres gjeldende original på samme adresse, preparat og versjon, start og slutt på punkt 4.8, form og eventuelle parallelle avsnitt før ny indeks. Den daglige vedlikeholdsjobben er uendret. Bygg med synk bruker dens eksisterende fil med kontrollsummer, uten å laste ned SPC-er. Dekningen er ufullstendig. Fravær av et varsel dokumenterer ikke at utgaven fortsatt er gjeldende.

Søk på synonymer oppgir kildeordet. Ordene i flerordssøk må stå på samme side uten krav om samme rad. Frekvens og fotnoter fra de tre tabellutvalgene krever et eksakt søk med rett side og versjon. Ingen fritekst tolkes som en årsak eller som automatisk registrering av symptomer. Sjekk originalen før eventuell faglig bruk.

## Produktavgrensning og avstemming 26.12.2026

For 145 EMA-adresser er 4.8-områdene kontrollert mot norske originaler i vedlegg I. Vedlegg III er utelatt. 16 DMP-adresser har samsvarende preparat, versjon og område. For sju av dem viser kvittering fra 24.12 samme SHA-256 som originalen etter et eldre avvik fra 13.12. Den gamle byggelåsen kan bare avstemmes én gang mot samme historiske adresse, dato og avvikende kontrollsum. Nye avvik sperrer fortsatt. Ved ny versjon må man kontrollere original, avsnitt, produkt og tabell på nytt.

640 nye FEST-koblinger bruker både produktets identitet og intervallet for rett punkt 4.8. Søk i listen avgrenser hvert produkt separat, også ved flere preparater i samme PDF. Ordsøk, alternative stavemåter, lenker og LRP-utkast følger den samme sidegrensen. Hele dokumentet kan fortsatt søkes under «Alle SPC-er». Sideindeksen bruker 512 som faktor for å dekke fysiske sider over 255. De lagrede kildene og kvitteringene dokumenterer tidligere kontroller. De bekrefter ingen klinisk vurdering eller kontinuerlig versjonsdekning.

## Kildeord og tabellkategorier 26.12.2026

De første 3 015 originalene og 163 senere avklarte PDF-er ble kontrollert separat. Ytterligere seks EMA-adresser fikk sidetreff da datoen for første tillatelse i punkt 9 samsvarte med EU-registeret og produktidentiteten var entydig. Ett datofelt hos EMA avviker med én dag. Årsaken er uavklart og ingen dato fra det avvikende feltet brukes. 142 flere FEST-koblinger ble kontrollert mot de nye avsnittene. Til sammen 782 nye koblinger.

I spc-rows.json betyr én rad ett kontrollert ord, PDF-side, frekvenskategori og organklasse. Samme fysiske celle kan inneholde flere ord. Samme PDF kan være bekreftet på flere adresser. 493 treff i 345 celler fra 72 originaler gir 629 kombinasjoner med kontrollert kildeadresse. De er et begrenset navigasjonshjelpemiddel i tillegg til de tre pilotene. De er ikke et fullstendig punkt 4.8 eller en vurdering av pasienten.

Kontrollen krever riktig avsnitt, entydige cellegrenser og overskrifter, enighet om tekst og plassering mellom MuPDF, Poppler og PDFium og særskilt kontroll av omgivende tekst, gjentakelser og fotnoter. Bare kildens egen kategori «Ikke kjent» kan gi det treffet. Forbehold vises ved kategorien. Treff med uavklart tabellrelasjon, populasjon, versjon eller fotnote gir ingen ny frekvens. Søk etter synonymer og flere ord gir ingen overført kategori.

Bygget sjekker SHA-256 for tabellutvalget, full filidentitet, nøyaktig URL og ordets fysiske side i den uavhengige ordindeksen. En registrert endring på adressen gir bare lenke. Nye tabellkategorier skjules etter 35 dager uten fornyet samsvar. Sjekk i originalen er fortsatt nødvendig. Den faste rapporten i outputs/spc-kontroll.json lister adresseavvik, nye adresser, endrede eller manglende FEST-poster og avregistreringer i gjeldende katalog. Den inneholder ingen pasientdata og er utenfor nettbyggets site-mappe. Nye kilder krever ny kontroll før innlemming.

## Avsnitt i samme dokument · 26.12.2026

En frekvens for samme ord i flere 4.8-avsnitt krever dokumentert dekning i hvert avsnitt, én side per avsnitt, identisk kategori og organklasse samt samsvar i forbehold. Hver forekomst kontrolleres mot den fysiske raden og ordindeksen. I legemiddellisten beholdes bare sider som ligger i intervallet for det aktuelle produktet. Ved konflikt utelates kategorien. Antall koblinger telles per fil og kildeord. Flere adresser eller forekomster på flere sider øker ikke dette tallet.

Tre eldre avvik for Adzynma, Latuda og Zyprexa Velotab er sammenholdt med nyere mottak 24.12 og samme SHA-256 i originalene. En engangsavstemming mot historisk dato og versjon gjelder bare disse EMA-kvitteringene. Senere avvik medfører ny sperre. Ketoconazole Esteve er identifisert ved EU-nummer, navn og samsvarende kode i punkt 5.1, FEST, EMA og én av to registrerte ATC-koder i EU. Den historiske datoforskjellen er dokumentert separat. Disse fire har fått ordoppslag uten ny frekvens eller automatisk produktkobling.

## Ordrett frekvens og dokumentstatus · 26.12.2026

Etter avstemming har 4 118 adresser treff, fordelt på 3 184 ulike dokumenter. Ivabradine Accord er begrenset til synlig tekst på side 8–10. For Pemetrexed Accord gjelder treffene bare konsentratet på 25 mg/ml på side 8–11. Dobbel nummerering i pulverdelene er ikke tolket. Ingen av disse to har fått automatisk pasientkobling eller frekvens.

17 versjonsavvik og 22 andre kilder gir ingen ordtreff. Statusgrunnene i spc-unavailable.json sammenholdes med URL, SHA-256 og sperret status i bygget. Fire adresser med kun avregistrerte FEST-rader i dette grunnlaget vises ved eksplisitt navne- eller nummersøk. Ved navnesøk vises en forklaring også uten ordtreff. Ni dokumenter som ikke besto filkontrollen, kan ikke åpnes fra trefflisten.

Utvalget utover de tre pilotene omfatter 2689 ordkoblinger i 423 PDF-er. Dette gir 4208 kontrollerte kombinasjoner av ord, adresse og side. Flagg for eksplisitte linjer i punkt 4.8 skiller dem fra tabelltreff. Enkeltlinjer krever kontroll av organklasse, frekvens og hele utsagnet, uten å videreføre en kategori fra en forrige linje. For 49 PDF-er med avgrensninger som dose, studiegruppe eller administrasjonsvei vises kategoriene bare under «Alle SPC-er» med tilhørende forbehold. I pasientlisten vises da kun sidetreff. Kategoriene er hentet fra avgrensede utsagn i kilden. De beregner ingen individuell risiko.

## Ny kildekontroll av frekvensord · 26.12.2026

521 ytterligere originaler med ett avsnitt ble gjennomgått. Alle nye kategorier gjelder oppslag i «Alle SPC-er». Hver kategori krever entydig kildeord, avgrenset plassering, samme ord, side, organklasse og frekvens i tre PDF-lesere samt et separat kontrollert tekstgrunnlag for avgrensningen. Ulike lesere av samme PDF gir teknisk kontroll av gjengivelsen. De bekrefter ikke uavhengig at den publiserte utgaven fremdeles er gjeldende. Treffene vises med kildens forbehold og uten automatisk tilordning til pasientens preparater.

311 av dokumentene ga 1 285 nye koblinger, deriblant 138 med uttrykkelig «Ikke kjent». 210 ga ingen nye kategorier. Totalt har 734 PDF-er utover pilotene 3 974 koblinger og 6 005 kombinasjoner av ord, adresse og side. For 360 av disse PDF-ene kreves eksplisitt søk i alle preparatomtaler for å se kategorien.

39 adresser står fortsatt uten sidetreff. 17 har versjonsavvik, 9 er i karantene og 13 har avvik i register, kilde, språk, produktkobling eller dokumenttype. Lik fil på en annen adresse gir ingen godkjenning. En utgaveendring krever ny kontroll mot riktig norsk preparatomtale, produkttilknytning og avsnitt. Ingen ny klinisk godkjenning.

## Avgrenset kontroll av 210 dokumenter · 26.12.2026

176 dokumenter ble på nytt vurdert mot overskrifter, pasientgrupper, indikasjoner, behandlinger og fotnoter. For de 34 andre ble også ord som ikke fantes i det første ordutvalget kontrollert mot dokumentets sideindeks, originaltekst og plassering i tre lesere. Et treff må være entydig også i hele punkt 4.8. Eksempelvis gjelder tabell 2 i Relfydess bare den angitte behandlingen av glabellalinjer. Ord som står i flere tabeller får ingen frekvens her.

36 dokumenter ga 111 nye ordkoblinger, hvorav 15 med kategorien «Ikke kjent» uttrykkelig angitt. Der andre kategorier har et utydelig intervall, kreves entydig definisjon av den aktuelle kategorien og et synlig forbehold. Ingen beregning eller retting av kildens intervaller. De 174 øvrige ga ingen nye kategorier. Totalt 4 085 ordkoblinger i 770 PDF-er utover de tre pilotene, med 6 195 kombinasjoner av ord, side og adresse. De 396 dokumentene med særskilte begrensninger viser kategorien bare i «Alle SPC-er».

## Oppfølging av 39 adresser · 26.12.2026

11 nye DMP-utgaver har egne sidetreff bygget fra de nye filene. De gamle kontrollsummene i spc-conflicts.json er fortsatt sperret. Hendelser på samme adresse skal ikke overskrive den historiske sperren. For Melatonin Teva er ulik skrivemåte av ATC-kode synlig ved treff. Terclara er fortsatt utelatt på grunn av motstridende tillatelsesnummer.

Tre norske EMA-filer ga dokumenttreff etter kontroll av preparat, norsk lenke, tillatelsesnummer og punkt 4.8 mot publiserte registre og originalene. Avvik i søknadsnummer vises ved oppslag. Cimzia har to adskilte avsnitt, EURneffy har endret navn og for Vanflyta avviker også EPAR-henvisningen. De 14 oppslagene er begrenset til konkrete sider i «Alle SPC-er». Ingen frekvens, treff fra pasientlisten eller LRP-kladd.

4 132 av 4 157 adresser har søkbare sider. 25 mangler sikre sidetreff, hvorav seks med versjonsavvik, ni i karantene og ti med andre uavklarte forhold. Et dokumenttreff er ikke en faglig godkjenning.

## Nye dokumentoppslag og kildeord · 26.12.2026

Ny gjennomgang av 174 dokumenter ga 34 ord med uttrykkelig kategori i 12 PDF-er. Av disse har 11 «Ikke kjent» i kilden. De nye kategoriene vises kun under «Alle SPC-er». For kombinasjonstablettene med losartan og hydroklortiazid er bare den avgrensede raden for hepatitt etter markedsføring brukt, i tre utgaver. Rader om enkeltstoffene er utelatt. To andre utgaver har overlappende grenseverdier og er holdt utenfor. En delt celle i pentamidintabellen ga heller ingen ny kategori. Ingen nye koblinger mot pasientlisten.

To av 25 adresser fikk til sammen 1 180 ord- og sidehenvisninger etter kontroll av norsk utgave og avsnittsgrenser. Irbesartan Zentiva har tre adskilte styrker og Mavenclad én. Ulike ATC-koder i preparatomtalen og EU-registeret vises ved treff. Ingen frekvenser, automatiske produktkoblinger eller utfylling av LRP fra disse to dokumentene. Seks versjonsavvik forblir sperret, fem av dem trenger nyere kontroll av norsk EMA-fil. Testvarselet gjelder fortsatt.

## Kontroll av 162 dokumenter og 23 adresser · 26.12.2026

160 utgaver med 530 sider er kontrollert på nytt. Eldre utgaver av Levopidon og Dolcontin ga ingen overførbare rader. 16 dokumenter ga 51 nye oppslag i «Alle SPC-er». 15 har en gradert kategori. 30 gjengir «Ikke kjent» og seks beholder Cosylans ordlyd «Ukjent frekvens». Ingen av disse merkelappene er en standardverdi ved manglende opplysninger. Hver ny rad er bundet til fil, adresse, ord, side, organklasse og forbehold. Den kan ikke gi frekvens i pasientlisten.

Tabellen for parenteral pentamidin på side 6 har hvitt bakgrunnsfyll mellom to tekstlinjer. De svarte ytterkantene avgrenser hele cellen. Inhalasjonsbehandling er utelatt. Mirena viser bare det samlede studiegrunnlaget i tabell 3. Frekvensene er ikke fordelt på enkeltindikasjoner. For Airflusal Forspiro og Salmex vises begge frekvensfotnotene om placebo og KOLS-studien. Tall for enkeltstoffer er ikke overført til kombinasjoner.

Alle 23 adresser forblir uten sidetreff etter sammenligning av fire FEST-filer. To av de ni sperrede filene har en annen faktisk størrelse enn angitt i PDF-en. Dette dokumenterer ikke avkorting. For Suboxone er det ingen sikker kobling mellom den sentrale utgaven og varenummer 173150. Fem EMA-dokumenter med i alt elleve avsnitt trenger ny versjonskontroll. Avsnittsgrenser i en eldre fil er ikke bevis på gjeldende utgave. Når en valgt medisin har en entydig registrert adresse som er utelatt, kan brukeren lese årsaken i søket.

## Kontroll av 146 dokumenter og 23 adresser · 27.12.2026

144 utgaver med 480 sider ble kontrollert mot tre PDF-lesere. To gamle utgaver ble holdt utenfor. I «Alle SPC-er» er 72 nye koblinger fra 13 dokumenter knyttet til ordrett kildeuttrykk, kategori, side, organklasse og avgrensning. Det er 81 rader fordi ni koblinger har to selvstendige sidebevis hver. Søket gir ingen ny automatisk frekvens i pasientlisten. Ingen frekvens er beregnet fra prosenter eller gitt en standardverdi ved usikkerhet.

For Candesartan Krka, Sandoz og Medical Valley må raden i hypertensjonstabellen og raden i hjertesvikttabellen gi samme kategori og organklasse for det eksakte ordet i samme PDF. Begge sider må finnes. Barneavsnittet er utelatt. Stavemåten «neutropeni» i Sandoz er beholdt. I Seroquel står dysartri alene under en gjentatt kolonneoverskrift. For Catiolanze gjelder de tre nye treffene bare uttrykk med ¥, som angir studier av emulsjonen. Spiolto Respimat har «sjelden» ved ryggsmerter på side 11. Fotnote 1 angir kombinasjonen. Formen «sjelden» er avgrenset til dette ordet i denne utgaven.

Åtte kontrollerte uttrykk krever nøyaktig søk på hele uttrykket. Ordene må ha én felles side i samme dokument. Dette kontrollerer søkeindeksen. Selve beviset er det sammenhengende uttrykket i en kontrollert celle med organklasse, frekvens og eventuelle merknader. I Fosaprepitant Accord er fem uttrykk fra tabell 6 på side 11 avgrenset til datagrunnlaget for voksne. Tabellen for aprepitant er utelatt. «Sløret syn» og «seksuell dysfunksjon» i Seroquel har hver sin overskrift på samme side. «Uklart syn» i Catiolanze har eget hevet ¥ rett etter uttrykket. Deler av et uttrykk gir ingen kategori fra raden.

Tabellene for Trabectedin EVER Pharma, Etoricoxib Orion, Etoricoxib Sandoz, Sufentanil hameln, Miglustat Bluefish og Imatinib Krka d.d. gjengis som dokumentoppslag med synlige forbehold. Kategoriene er ikke fordelt på pasientgrupper, doser, behandlingsregimer eller administrasjonsveier. Bruk originalen for hele sammenhengen.

Den nye vedlikeholdsindeksen viste tre endringer i tillegg til de 23 uavklarte adressene. Tre lesere og kildekontroll av identitet, MT-nummer og punkt 4.8 ga nye sidetreff for Cymevene 500 mg (7–11), Methotrexat Accord 100 mg/ml (11–17) og Xanor Depot 3 mg (5–7). De erstattede filutgavene er sperret. Ingen kategori er flyttet mellom utgavene. For de 23 var det ingen alternativ adresse i fire FEST-filer. Fire betingede DMP-kontroller viste uendret fil. Fem EMA-utgaver mangler fortsatt fersk kontroll etter oppdatering. Ni filer er fortsatt i karantene. Ingen klinisk godkjenning.

## Fire behandlingsregimer og formuleringer · 27.12.2026

Docetaxel Accord har forskjellige tabeller for monoterapi og kombinasjonsbehandling. For ti entydige uttrykk gjelder sidene 14, 18, 19 og 21. Overskriften til side 21 står på side 20. Søket viser kun den tilsvarende teksten om dose, indikasjon og kombinasjon før kategorien. Ved flere treff på tvers av sider, ufullstendig avgrensning eller oppslag i pasientlisten utelates kategorien.

Bimtim har ett uttrykk med fotnote 1 for endose. Den står på side 5 med forklaring på side 6. Cyramza har tre selvstendige rader fra tabell 8 på side 16. Epistakse står i ulike behandlingstabeller og tildeles ingen felles kategori. For Quetiapine Medical Valley og Quetiapine Oresund Pharma samsvarer de to aktuelle kolonnene i tabell 1 på tvers av sidene med både synlig rutenett og dokumentets tabellstruktur. Bare de to kontrollerte uttrykkene per utgave omfattes. Tabell 2 for barn og ungdom er holdt atskilt.

## Aldersgrupper og oppgitte andeler · 27.12.2026

Første studietabell i Singulair og Montelukast Teva for 5 og 10 mg angir hodepine i to adskilte kolonner. Begge er kontrollert i hver original. Vis bare kolonnen for 6–14 år ved 5 mg tyggetablett og fra 15 år ved 10 mg filmdrasjert tablett. Frekvens og placeboforbehold står i innledningen. 4 mg holdes utenfor. Artralgi er kontrollert per dose i hver av de to tabellene for Fluarix Tetra. «N/A» i de yngre gruppene betyr at det ikke er undersøkt.

spc-reported.json inneholder ordrette andeler fra avgrensede grupper i punkt 4.8. De brukes kun i «Alle SPC-er» og har ingen plass i spc-rows.json. For Asacol 800 mg enterotabletter, tabell 1 på side 5, er første verdi i hver rad legemiddelgruppen og andre verdi placebogruppen. De øvrige verdiene gjelder bare sikkerhetsoppsummeringene for Bevespi Aerosphere på side 6 og Alyftrek fra 12 år på side 9. Ingen frekvenskategori beregnes fra tallene. Versjon, side, nøyaktig ord, kildegruppe og eventuelle sammenligningstall må følge treffet. Ingen pasientberegning.

## Kontroll av henvisninger ved oppslag · 27.12.2026

Søket kontrollerer sidetallet mot dokumentets grenser før det kombinerer ord eller viser en lenke. I dokumenter med flere avgrensede deler må siden også ligge i ett av de kontrollerte intervallene. Ved versjonsavvik eller manglende sidetall kan brukeren fortsatt åpne en trygg originaladresse. En eldre indeksoppføring skal aldri gi et sidetreff.

Fem lokale EMA-originaler stemmer med det lagrede registeret. En slik sammenligning bekrefter ikke hvilken utgave EMA serverer nå. De fem adressene hadde da bare lenke. Det er ingen endring i frekvensgrunnlaget eller i koblingene til pasientlisten.

## Fem norske EMA-utgaver · 28.12.2026

Den separate versjonskontrollen 27.12.2026 ga HTTP 200 på alle fem norske originaladresser uten omdirigering. Dokumentnummer, produktnummer, nettadresse, filstørrelse og SHA-256 for hele PDF-en ble kontrollert mot registeret og originalen. De eldre kontrollsummene i vedlikeholdsindeksen er fra 14.–20. desember. Kontrolldatoen er ikke en utgivelsesdato.

| Preparat | EMA-dokument | PDF-sider med ord fra punkt 4.8 | Henvisninger |
|---|---|---|---:|
| Ayvakyt | 48912 | 10–18 | 942 |
| Cosentyx | 25415 | 7–10, 33–36, 72–75 | 1 342 |
| Erleada | 44058 | 8–10, 28–30 | 788 |
| Tepadina | 4010 | 8–13, 26–30 | 1 144 |
| Xeljanz | 13200 | 15–24, 64–71, 102–109 | 3 130 |

Hvert treff er ett ord på én PDF-side i vedlegg I. Det kan også være omtale i fritekst eller en fotnote. Tre PDF-lesere måtte finne ordet på samme side mellom overskriftene for 4.8 og 4.9. Kontroll av tekstplassering utelot 77 mulige ordfragmenter eller ord med fotnotetegn. Side 19 i Ayvakyt begynner med punkt 4.9. Sideintervallene i søket viser hvilke formuleringer leseren skal kontrollere i originalen. Ingen kategori, andel, årsaksvurdering, automatisk produktkobling eller LRP-kladd følger av treffene.

Kildedataene i spc-ema.json.gz er låst med kontrollsum. Feltet pageCheck binder den historiske kontrollen til dokumentets utgave. Dette gjelder kun sidetreff i «Alle SPC-er». spc-conflicts.json beholder de opprinnelige sperrene. Ved synk kreves enten den dokumenterte eldre observasjonen med nøyaktig samme dato og kontrollsum eller en samsvarende utgave fra og med 27.12.2026. Mellomlagerets versjon 3 skiller tidligere avstemte sperrer fra senere avvik. Et nytt avvik holder tilbake henvisningene også ved en senere gjentakelse av en eldre kontroll.

## Nye versjonsavvik ved synkronisering · 28.12.2026

Vedlikeholdsindeksen for Levopidon mikstur 60 mg (17-11968) og 20 mg (17-12069) viste andre kontrollsummer enn de lagrede filene. Nettbygget utelot automatisk 273 henvisninger per adresse. De samme to sperrene står nå i spc-conflicts.json for bygg uten synkronisering. Ingen annen styrke eller adresse er brukt som erstatning.

## Levopidon mikstur i endosebeholder · 28.12.2026

DMPs PDF oppdatert 10.12.2026 angir 20 mg med MT 17-12069 og 60 mg med MT 17-11968 i punkt 1 og 8. For hver adresse samsvarte hele filen med kontrollsummen i vedlikeholdsindeksen 28.12.2026. FEST-identitet, legemiddelform, styrke, virkestoff, innehaver og ATC-kode er kontrollert mot preparatomtalen. Den felles omtalen angir mengde per endose.

Tre lesere og kontroll av plassering i punkt 4.8 ga 239 ord- og sidehenvisninger per adresse på side 10–11. Punkt 4.9 starter på side 11 og er utelatt. Oppslaget er begrenset til «Alle SPC-er». Ingen frekvenser, andeler eller automatisk kobling til pasientlisten. Begge gamle utgaver med 273 henvisninger hver står fortsatt i spc-conflicts.json. Et nytt versjonsavvik sperrer nye henvisninger.

## Uttrykk som er avgrenset av en fotnote eller egen pasientgruppe · 28.12.2026

Av 123 tidligere vurderte PDF-er ble 121 kontrollert med tre lesere. To eldre utgaver er utelatt. I «Alle SPC-er» gir to dokumenter 23 nye koblinger mellom et uttrykk og kildens kategori. På de tre aktuelle adressene utgjør dette 41 rader. Søket krever nøyaktig uttrykk og én entydig side. Forbeholdet vises før frekvensen. Ingen av opplysningene blir tilordnet pasientens legemidler.

- Orfiril 100 mg/ml injeksjonsvæske, 1996-02608, side 19–20. Fem uttrykk har markøren *2. Forklaringen på side 21 knytter dem til injeksjonsvæsken. Kontrollen sammenholder spalteposisjon, linje, organklasse og det hevede tallet med teksten i PDF-strukturen. Bare «metabolsk acidose» og «svimmelhet ved intravenøs administrasjon» har her den uttrykkelige kategorien «Ikke kjent». Delord, gjentatte krampeanfall og naboelementer uten markøren gir ingen kategori.
- Procren Depot, 04-2944 og 2002-00550. Barnetabellen begynner under «Pediatrisk populasjon» på side 9 med egne frekvensgrenser. Den fortsetter på side 10. Atten uttrykk er unike og har samsvar mellom raden i PDF-strukturen, cellegrensene og tre lesere. Begge adressene har samme original. Frekvensene gjelder barnetabellen i den felles omtalen. De kan ikke fordeles per styrke eller brukes som frekvenser hos voksne.
- Symkevi, side 9. Sikkerhetssammendraget sammenligner kombinasjonen med ivakaftor mot placebo i fase III-studier fra 12 års alder. To uttrykk har hvert sitt verdipar i hele prosent. Rekkefølge og skrivemåte bevares. Tabell 4 omfatter også monoterapi. Bare sikkerhetssammendraget er brukt, uten avledet frekvenskategori.

## Nye sidetreff for ytterligere 14 adresser · 28.12.2026

DMP leverte en nyere fil på hver av de 14 adressene. For hver enkelt er FEST-identitet, navn, form, styrke, virkestoff, ATC-kode, innehaver og MT-nummer kontrollert mot originalen. Tre lesere måtte være enige om grensene for punkt 4.8 og sidene for søkeordene. Plasseringen av ord på siden er kontrollert særskilt.

- Levopidon mikstur i endosebeholder på 10, 25, 30, 35, 40, 45, 50, 70 og 75 mg har 239 henvisninger per styrke på side 10–11. Den tidligere utgaven hadde 273.
- Dolcontin depottabletter på 5, 10, 30, 60 og 200 mg har 316 henvisninger per styrke på side 6–8. Den tidligere utgaven hadde 310.

Alle 4 007 gamle henvisninger er tatt ut. De 3 731 nye gjelder bare dokumentoppslag i «Alle SPC-er». Ingen nye pasientkoblinger eller frekvenser. De erstattede utgavene forblir sperret per adresse i spc-conflicts.json. Ved nytt versjonsavvik skal også de nye treffene falle bort.

## Kontroll av ord med delte tekstobjekter · 28.12.2026

I Levopidon er «Kvalme» på side 11 tegnet som en K og resten av ordet i to tilstøtende tekstobjekter. Et krav om at alle bokstavene lå i samme objekt utelot siden fra søket. En egen kontroll bekreftet de hele ordene i tre lesere, tabellens bivirkningsfelt, de trykte tegnene, sammenhengende plassering og synlig skrift innenfor punkt 4.8. Kontrollen sammenholdt hver enkelt adresse med sin egen utgave og sitt eget MT-nummer.

Tillegget omfatter 19 ord- og sidetreff for hver av de 15 styrkene av Levopidon og sju for hver av de seks styrkene av Dolcontin. Til sammen 327 nye henvisninger. Dette gir 258 og 323 henvisninger per adresse. Treffene viser hvor ord står i den felles preparatomtalen. De gir ingen frekvens eller årsaksvurdering. Begrensningen til «Alle SPC-er» består.

## Sikkerhetssammendrag og dialyse · 29.12.2026

Av 117 dokumenter var 115 fortsatt aktuelle for 157 adresser. Tre lesere bekreftet tekstgrunnlaget på 355 sider. De to erstattede utgavene for Levopidon og Dolcontin forblir sperret. I de tre FEST-utgavene fant vi ingen alternativ, entydig SPC-adresse for de 18 uten sidetreff.

- Nutrineal PD4, 0000-08254, side 4–5. Fjorten uttrykk er entydige i tabellstrukturen og i de synlige kolonnene. Alle linjene må stemme ved lesing av hver celle. Fire rader har uttrykkelig «Ikke kjent». Avgrensningen på side 4 omfatter både væsken og peritonealdialysen. Den separate prosedyrelisten og mage-tarmraden er utelatt fra kategorisøket.
- Stalevo, EMA 8314, side 8. Sammendraget har fire uttrykk. To anslag beholder «ca.», og kvalme og diaré vises som et par i kilderekkefølge. Ingen frekvens hentes fra den etterfølgende tabellen med flere behandlingsregimer.
- Anoro Ellipta, EMA 26427. Alle bokstaver i nasofaryngitt er kontrollerte på side 6. Side 7 beholdes som ordtreff. Sammendraget skiller ikke mellom dosene.
- Embagyn, 21-14255, side 5. Somnolens har en nedre grense i en egen studie med placebogruppe. Tall fra tabellen for flere legemidler overføres ikke.
- Bosutinib Zentiva, 22-15217, 22-15218 og 22-15219. Samme filutgave for alle tre. Hodepine og pyreksi har separate andeler for de voksne i sammendraget på side 9–10 og barna i BCHILD på side 12. Ingen omregning til kategorier, gradering etter toksisitet eller fordeling på styrker. Tabell 3 er fremdeles utelatt.

Nye frekvenser finnes bare i «Alle SPC-er». Kontrolldatoene for EMA gjelder den lagrede utgaven. For de fem DMP-adressene svarte utgiver 29.12 at filene var uendret ved betinget kontroll. Tallene sier ikke noe om risiko for en bestemt pasient. Se også avgrensningene i originalene.

## Losartan og hydroklortiazid · 29.12.2026

DMP bekreftet uendrede filer på 05-3718 og 07-5209. For hver utgave er navn, styrke, MT-nummer, ordlyd i tre lesere, synlig tekst og PDF-struktur kontrollert separat. Begge har en beskrivelse av svimmelhet i kontrollerte studier av kombinasjonen ved essensiell hypertensjon på side 9. Nedre grense «1 % eller mer» og sammenligningen med placebo beholdes. Tallet uttrykker ingen differanse i prosentpoeng. Side 10 og 12 er øvrige ordtreff. Ingen av kategoriene i tabellene med overlappende grenser er brukt.

## Enkeltuttrykk i norske preparatomtaler · 29.12.2026

I «Alle SPC-er» gir 17 tidligere rene sidetreff nå 165 koblinger mellom uttrykk og kategori. Tretti av uttrykkene krever treff på hele frasen. «Ikke kjent» står uttrykkelig ved 47 oppføringer. De nye kategoriene er sperret ved pasientsøk. Behold varslet om utprøving.

Hver rad er bundet til norsk originaladresse, filens SHA-256, dato, side, organklasse og ordlyd i punkt 4.8. Kontrollen omfatter tittel og MT-nummer, avgrenset ordtreff i tre PDF-lesere og synlige tegn i feltene for organklasse, frekvens og bivirkning. En ordliste som går over flere linjer er ikke i seg selv en frase. Tall om alle hendelser samlet er ikke brukt til å anslå kategorier. Kontrolldatoen gjelder siste samsvarende filobservasjon for hver adresse.

- DMP 0000-02854, 14-9996, 0000-05882, 0000-06932 og 22-14885. For Probecid beholdes preparatomtalens egen grense for sjeldne reaksjoner. Solvezink skiller hudreaksjoner fra samlet andel bivirkninger. Instillido skiller bivirkningstabellen fra akutt toksisitet.
- DMP 1999-00143, 07-5016, 05-3774, 23-15435 og 22-15042. Metronidazole Braun har et eget forbehold om dose og varighet. Rapydan gjelder kliniske studier av plasteret. Zopitin skiller bivirkninger fra seponering. Ethosuximide Strides har et samlet anslag som ikke kan fordeles på symptomer. Amifampridine Accord har egne data for friske frivillige som er utelatt her.
- Ery-Max 100 mg/ml, DMP 0000-07982, og 200 mg i dosepose, DMP 26-17693. Tabellen på side 6 er lest separat i hver fil. «Bilirubinstigning» og «økt bilirubin» er to ulike søkeuttrykk.
- EMA 29069, 31488, 59296, 27052 og 18763. Elmiron beholder sammenligningen med placebo og usikkerheten om årsak. Lamzede oppgir flere rapporteringskilder. Opfolda gjelder bare kombinasjonsbehandling. Galafold skiller tabellen fra omtalen av ungdom. Firdapse viser bare utvalgte rader uten fotnoten om enkeltdoser hos friske frivillige.

Ved endret fil, utgått kontroll, tvetydig side eller manglende grunnlag beholdes sperrene. Videre kontroll prioriterer entydige uttrykk i resten av samlingen før de 108 særtilfellene og 18 adresseavvikene vurderes på nytt.

## Hudreaksjoner og avgrensede studietabeller · 29.12.2026

18 nye PDF-utgaver på 19 adresser gir 170 nye koblinger i «Alle SPC-er». Kontrollene for ordlyd, preparat, side, dato og kildeversjon er de samme som ovenfor. De nye oppføringene endrer ingen pasientkoblinger. Alle 18 adresser med kildeavvik er fortsatt sperret.

- Paracet har ti PDF-utgaver på elleve DMP-adresser. Side 4 er kontrollert i hver utgave. Allergiske hudreaksjoner og eksantem står under «Sjeldne». De svært sjeldne tilfellene av alvorlige hudreaksjoner har en egen omtale. Bare smeltetabletten med banansmak har her egne treff på «hypersensitivitet overfor legemidlet» og «fiksert legemiddelutslett».
- For stikkpillene finnes egne adresser for hver styrke, med en felles tabell i hver fil. Den felles tablettfilen identifiserer både 500 mg og 1 g med hvert sitt MT-nummer. Mikstur, brusetabletter og filmdrasjerte tabletter er kontrollert separat.
- Nulojix (EMA 18739) gjelder tabell 2 for nylig transplanterte pasienter med begge belataceptregimene samlet gjennom år 3. Opdualag (56131) gjelder kombinasjonen i CA224047 og hendelser av alle årsaker. Minjuvi (52379) gjelder L-MIND ved residiverende eller refraktært DLBCL, med egen avgrensning mot follikulært lymfom. Elahere (66057) gjelder tabell 4 fra fire studier og alle grader.
- Opatanol (39337) samler behandlingsrelaterte rapporter fra kliniske studier og etter markedsføring. I Mirvaso (4319) er oppføringer med stjerne utelatt fra utvalget. For Naglazyme (30115) er «Ikke kjent» hentet direkte fra tabell 1 med forbehold om rapportering etter markedsføring. Kiovig (11118) gjelder bare den første tabellen med kliniske studier.

## Gjennomgangen av tabeller og frekvenslister med egne kildeavgrensninger · 29.12.2026

121 nye koblinger fra 35 dokumenter på 37 adresser, deriblant 44 hele fraser og 29 uttrykk der kilden angir «Ikke kjent». Kun egne treff i «Alle SPC-er». Produkt, dokumentutgave, ordlyd, kategori, organklasse og side er kontrollert mot preparatomtalen. Ingen endring i pasientoppslag eller kliniske regler.

- I tabell 1 for Enrylaze gjelder opplysningene seks doser sammen med kjemoterapi med flere legemidler. Andre legemidler kan ha bidratt. For Finlee gjelder tabell 4 barn behandlet med dabrafenib og trametinib.
- Odomzo gjelder bare kolonnen for 200 mg og alle grader. Studiearmen med 800 mg gir ingen egen kategori. For Artiss er grunnlaget for kjent frekvens den kontrollerte studien med 138 pasienter.
- Begge styrkene av Meriofert Set har samme tabell for kvinner i de kliniske utprøvingene. Berinert har også en felles tabell. De to PDF-ene for Cefuroxim MIP er kontrollert hver for seg.
- Ord i en frase gir ingen frekvens hver for seg. Tall, beskrivelser av andre doser og bivirkninger knyttet bare til en prosedyre er ikke brukt til å fastsette frekvens.

## Gjennomgangen av studier, deltabeller og egne rapporteringsgrunnlag · 29.12.2026

132 nye koblinger fra 37 dokumenter på 42 adresser, deriblant 30 hele fraser og 15 uttrykk der kilden angir «Ikke kjent». Kun egne treff i «Alle SPC-er». Produkt, dokumentutgave, ordlyd, kategori, organklasse og side er kontrollert mot preparatomtalen. Ingen endring i pasientoppslag eller kliniske regler.

- For Kanuma gjelder abdominal distensjon bare tabell 2 med 106 barn og voksne. Spedbarn har en annen tabell. For IXIARO vises bare oppføringer fra voksenlisten.
- Irinotecan Accord viser her feber ved monoterapi i det oppgitte regimet. For Bortezomib Viatris er det kombinasjonsregimet i tabell 8 ved mantelcellelymfom som er kontrollert. For Bortezomib STADA og Reddy gjelder tabell 7, som også omfatter meldinger etter markedsføring uavhengig av indikasjon.
- For Cuvitru er aseptisk meningitt angitt i tabell 2 for preparatet, før omtalen av et annet immunglobulin. Atarax oppgir hepatitt under sykdommer i lever og galleveier.
- Kun uttrykk som er komplette i kilden kan gi treff på kategori. Et sideskift midt i et uttrykk, en usikker fotnote eller en uavklart kobling gir ingen ny kategori.

## Gjennomgangen av tidligere delvis dekkede tabeller · 29.12.2026

1112 nye koblinger fra 155 dokumenter på 229 adresser, deriblant 342 hele fraser og 138 uttrykk der kilden angir «Ikke kjent». Kun egne treff i «Alle SPC-er». Produkt, dokumentutgave, ordlyd, kategori, organklasse og side er kontrollert mot preparatomtalen. Ingen endring i pasientoppslag eller kliniske regler.

- Hver kategori er lest fra kildens egen frekvensetikett. Et tidligere kontrollert treff på samme side brukes til å bekrefte hvilken tabell eller sammenhengende liste opplysningen tilhører. Treff i en annen tabell på samme side er utilstrekkelig.
- Avgrensningene er uendret. Virafosc beholder forbeholdene om pasientgruppen, hydrering og elektrolyttbalanse. Dasatinib gjelder monoterapi. Nilotinib har et samlet grunnlag for voksne og barn, uten egne tall per aldersgruppe.
- Frasene vises bare ved treff på hele uttrykket. Rader med uklare fortsettelser over sideskift, uavklarte markører eller uforenlige forbehold holdes utenfor.

## Egen frekvensvisning i «Alle SPC-er» · 29.12.2026

1 097 ekstra koblinger i 144 dokumenter på 213 adresser ligger i et eget felt som bare leses i «Alle SPC-er». Pasientoppslag bruker de samme radene som før. Utvalget omfatter 288 hele fraser og 184 uttrykk med eksplisitt «Ikke kjent».

- Kilderegisteret skiller tilleggsradene i `lookup` fra de tidligere radene. De kontrolleres mot samme utgave, adresser, dato, merknad og avsnitt. Kildeord, organklasse, frekvens og side kontrolleres per oppføring. Ved en eventuell endring i originalen faller begge visningene bort.
- «Alle SPC-er» krever ett entydig sidetreff og kontrollerer både opprinnelig tabell og tillegg. Verken enkeltord i en frase eller fravær av en opplysning gir i seg selv en frekvens.
- For eksempel gjelder studiene med vareniklin høyere forekomst enn med placebo. Røykeslutt kan også gi symptomer. Form, dose, administrasjonsvei og pasientgruppe avgrenses av den enkelte kilden. Merknader og øvrig innhold i punkt 4.8 må leses i originalen.

## Kontrollen av opplistinger i samme tabellcelle · 29.12.2026

104 koblinger i 16 utgaver på 20 adresser. Bare «Alle SPC-er» viser disse opplysningene. Pasientoppslag og utprøvingsvarsel er uendret.

- I en opplisting krever hvert enkelt uttrykk egen avgrensning og en entydig frekvens og organklasse i samme rad. En fotnote for et annet felt, et eksempel eller et løsrevet ord gir ingen kategori.
- For everolimus hos voksne transplanterte brukes utvalgte rader fra tabell 4. Spontanrapportene fra tabell 5 er utelatt. For Minjuvi er bare DLBCL-gruppen i tabell 2 med. Ameluz gjelder fotodynamisk behandling.
- Ved motstrid mellom omtale og tabell beholder vi bare sidehenvisningen for uttrykket. Dette gjelder blant annet øyesmerter i Opatanol. Ingen kategori er beregnet fra en prosent.

## Gjennomgangen av frekvensetiketter · 29.12.2026

Én kobling i én utgave på én adresse. Bare «Alle SPC-er» viser disse opplysningene. Pasientoppslag og utprøvingsvarsel er uendret.

- Niferex bruker ordlyden «Ukjent frekvens». Overskriften for gastrointestinale sykdommer står på side 4. Magesmerter står før neste organklasse på side 5.
- Åtte separate sikkerhetsomtaler har også egne rapporterte andeler. For Blincyto gjelder de bare alvorlige hendelser i den pediatriske studien MT103-205. For Enhertu er utvalget begrenset til grad 3 eller 4 ved monoterapi med 6,4 mg/kg. I de to åpne studiene med Lokelma kan årsakssammenheng ikke fastslås.
- En andel vises bare med riktig studiegrunnlag og kildeutgave i «Alle SPC-er». Ingen frekvenskategori utledes av prosent. Symptomer som bare gjelder gruppen som utviklet cytokinfrigjøringssyndrom, er ikke brukt som egne bivirkninger for hele behandlingsgruppen.

## Kontrollen av egne frekvenskolonner og organklasser · 29.12.2026

71 nye koblinger i 13 utgaver på 18 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Frekvensordet må stå i en fysisk avgrenset celle for den aktuelle raden eller kolonnen. Ved en egen organklasse over flere rader kontrolleres alle mellomliggende etiketter. Intervallene erstatter aldri kategoriordet.
- Fulvestrant EVER Pharma og Fulvestrant Accord er lest hver for seg. Begge kildene oppgir monoterapi med 500 mg i tabell 1. Pakningsstyrken er 250 mg. Kombinasjonstabellene er utelatt.
- For Dexamethasone Orifarm og Allopurinol Sandoz vises kildenes forbehold om begrenset dokumentasjon. For Tisseel er bare utvalgte reaksjoner fra kliniske studier med. Ingen overføring av spontanrapporter eller separate klassereaksjoner.

## Utvidet kontroll av delvis dekkede tabeller · 29.12.2026

513 nye koblinger i 83 utgaver på 124 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Hver ny oppføring må ha dokumentert organklasse, frekvens og eget uttrykk i samme utgave. I tillegg er siden, tabellen og avgrensningen sammenholdt med tidligere kontrollerte treff før utvidelsen. Eksisterende pasientrader er identiske.
- Ved eltrombopag gjelder tilleggene ITP. For Visipaque er bare tabellen for intravaskulær administrasjon brukt. For Mysimba er tabellen for enkeltstoffer utelatt.
- «Lepper» i en opplisting av steder med hevelse gir ingen egen kategori. For Toredin og Optamont er øyesmerter holdt tilbake på grunn av ulik angivelse i sammendraget og tabellen.

## Kontrollen av orddeling i tabelloverskriftene · 29.12.2026

216 nye koblinger i 29 utgaver på 45 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Ved orddeling i «Organklassesystem» krever kontrollen samsvar mellom det trykte tegnet, linjebruddet og leserens egne flagg. Alle frekvensord, reaksjoner og organklasser er kontrollert separat uten slik omtolkning.
- For Desmopressin Sandoz vises studiegrunnlag for voksne på side 5 og for barn og ungdom på side 6 før den enkelte kategorien. Depo-Provera gjelder antikonsepsjon. Melatonin Orion Pharma gjelder voksentabellen.
- For Copemyl 20 mg/ml følger opplysningen om forskjell mot placebo fra fotnoten med de utvalgte uttrykkene. Det gis ingen overføring til 40 mg/ml.

## Kontrollen av kategoriord med trykte intervaller · 29.12.2026

64 nye koblinger i 24 utgaver på 24 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Det er frekvensordet i originalen som vises. Tallintervaller i samme rute er kontrollert mot etiketten. Ingen kategori er beregnet fra en prosent eller tillagt fordi en verdi mangler.
- Pinex mikstur og tabletter og Kloramfenikol øyedråper og øyesalve er undersøkt i hver sin utgave. Creon bruker én felles tabell for begge styrker. Intrarosa gjelder prasteron i kliniske studier.
- Ved utvidelse av eksisterende treff er ny rute kontrollert i samme tabell og med samme avgrensning. For Tramadol/Paracetamol Orion gjelder det bare tabellen etter markedsføring på side 10.

## Kontrollen av orddeling i organklasser · 29.12.2026

51 nye koblinger i 15 utgaver på 21 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Ved orddeling i en organklasse er hvert trykte tegn og plasseringen av bindestreken på slutten av linjen sammenlignet med PDF-leserens egen markering. Denne kontrollen gjelder bare organklassen. Uttrykket og kategorien må kunne leses entydig hver for seg.
- For Nevolat gjelder tabell 4 for voksne. For Bortezomib STADA gjelder tabell 7 på side 16 med den eksisterende avgrensningen for multippelt myelom og meldinger etter markedsføring. Hver Furix-utgave er kontrollert separat.
- Samme side og tabell som tidligere dokumenterte oppføringer er kontrollert i tillegg til den enkelte ruten. Ingen overføring mellom preparater eller pasientgrupper.

## Kontrollen av uttrykk over linjeskift · 29.12.2026

26 nye koblinger i 21 utgaver på 27 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Hvert nytt uttrykk har egen avgrensning i én celle. Begge linjene er kontrollert i hele cellen mot originalens synlige tegn, to tekstlesere og kolonne- eller radgrensene. Oppføringen gjelder den oppgitte utgaven og den samme avgrensningen som de andre treffene i tabellen.
- For Eligard er 22,5 mg og 45 mg kontrollert i hver sin kilde. Tisseel gjelder oppføring fra kliniske studier i kirurgi. For Virafosc står «Ikke kjent» uttrykkelig i tabellen.
- Flere mulige reaksjoner uten tydelig skilletegn, oppdelte enkeltord og eksempler som kan miste forbehold er utelatt.

## Ny kontroll av tabellstreker og frekvensrader · 29.12.2026

86 nye koblinger i 16 utgaver på 17 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Ruter med tidligere usikker kant er undersøkt fra originalen med to uavhengige posisjonsavlesninger, synlige tegn, vektorer og gjengitte tabellstreker. Hver valgt rute med slikt avvik har sammenhengende kant i alle de fire kontrollerte utsnittene. Avvik i tekst eller andre uavklarte felt gir ingen kategori.
- Somavert omfatter både studier og spontane meldinger. Fotivda gjelder monoterapi. Cotellic gjelder kombinasjonen med vemurafenib i GO28141. Ved Opdualag er myositt fortsatt utelatt.
- Sarotex har en felles tabell for to styrker med forbehold om symptomer på depresjon. For Namuscla vises nye treff kun med «Vanlige» fra MYOMEX eller «Ikke kjent» fra en uttrykkelig rad. På side 8 i begge kilder er tabellstart, kategori og organklasse kontrollert på selve siden, uavhengig av tidligere oppføringer på side 9.

## Utvidelsen i tidligere avgrensede tabeller · 29.12.2026

311 nye koblinger i 60 utgaver på 93 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Tidligere utelatte enkeltuttrykk er kontrollert på nytt med egen celle, trykt kategori, organklasse og minst én tidligere bekreftet oppføring i samme fysiske tabell. Pasientlistene er uendret.
- Eltrombopag gjelder bare deltabellene for immunmediert trombocytopeni. For Xeomin gjelder spastisk torticollis. Visipaque gjelder intravaskulær administrasjon. Separate oversikter for andre bruksområder er holdt utenfor.
- For Havrix gjelder overvåking etter markedsføring. For Varilrix gjelder studiene der vaksinen ble gitt alene. Hver preparatomtale er kontrollert separat. Rader med uavklart kontekst eller merknad er holdt tilbake.

## Kontroll av trykte frekvenslinjer · 29.12.2026

260 nye koblinger i 67 utgaver på 108 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Hvert nytt uttrykk står på en avgrenset linje med egen frekvens i den kontrollerte utgaven av punkt 4.8. Lesemåten er kontrollert mot synlige tegn, organklasse og sammenheng med listen som allerede har en kildeavgrensning. Ingen ny frekvens arves fra en annen linje.
- For deksmedetomidin gjelder de viste linjene tabell 1 for intensivbehandling. For Sandostatin er opplysningene fra studier i tabell 1, og for OncoTICE fra overvåking etter markedsføring. Ulike utgaver er kontrollert separat.
- Ved forskjell mellom behandlingsgrunnlaget i listen og merknaden er tillegget holdt tilbake. Dette gjelder blant annet Telfast og reaksjoner etter markedsføring. Avvikende stavemåter er ikke rettet eller overført.

## Egne overskrifter på tidligere udekkede sider · 29.12.2026

94 nye koblinger i 24 utgaver på 33 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Hvert tillegg har organklasse, frekvens og eget bivirkningsfelt på samme side. Egen tabelloverskrift og avgrensning i punkt 4.8 er kontrollert for hver utgave.
- For eltrombopag gjelder de nye treffene bare ITP-studiepopulasjonen. Egen omtale ved hepatitt C og aplastisk anemi er ikke tatt med. For Eligard gjelder tabellen i studier av 45 mg.
- Lister for enkeltstoffer er holdt utenfor kombinasjonspreparatets treff. Det er heller ikke overført opplysninger mellom behandlingsområder eller fra barn til voksne.

## Frekvenslister med egen organklasse · 29.12.2026

261 nye koblinger i 11 utgaver på 16 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Hver linje er knyttet til den aktuelle norske preparatomtalen, en uttrykkelig kategori og den trykte organklassen. Organklasser med avsluttende kolon er kontrollert mot selve tegnene. Nye rader vises bare i kildesøket.
- Hydroxyzine Bluefish og Cetimax viser her anslåtte frekvenser fra erfaring etter markedsføring. De separate placebosammenligningene inngår ikke i disse kategoriene. For Varenicline Orion gjelder tabellen høyere forekomst enn med placebo.
- For Myfortic 180 og 360 mg er tabell 1 kontrollert mot hver sin original, med kombinasjonsbehandling, døgndose og behandlingstid i merknaden. For Rivastor vises studiegrunnlaget for depotplaster og opplysning om overvåking etter markedsføring.
- Uavklarte overganger fra kombinasjon til enkeltstoff, fra et enkeltpreparat til en hel klasse eller mellom formuleringer er holdt utenfor.

## Kontroll av frekvenslister og produktgrenser · 29.12.2026

160 nye koblinger i 12 utgaver på 24 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- For Inspra er utvalget i tabell 2 skilt fra den samlede forekomsten mot placebo. Simvastatin Bluefish har egne klassifiseringsvilkår i studiene. Leponex har estimater i tabell 6.
- Fenylefrin Unimedic og de to utgavene av Fenylefrin Aguettant har eksplisitt «Ikke kjent» på de viste linjene. Hver utgave har egne kildehenvisninger. To uavklarte skrivemåter holdes utenfor.
- Diklofenaklister som også omfatter andre formuleringer, og opplysninger fra enkeltstoffer etter en kombinasjonstabell, gir ingen nye treff.

## Avgrensning av frekvenser etter studie og administrasjonsmåte · 29.12.2026

241 nye koblinger i 48 utgaver på 56 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Oxytocin Orifarm viser bare tabell 1 for mor. Tall og reaksjoner hos foster eller nyfødte er holdt separat. For Fendrix er bare entydige oppføringer for friske etter primærvaksinasjon tatt med.
- For Sufenta og Sufenta Forte fremgår begge administrasjonsveiene og utvalget i studiene. For Deflazacort XGX Pharma er den egne studien på gutter holdt utenfor. Naratriptan har forbehold om migrenesymptomer.
- Egne norske utgaver er kontrollert hver for seg, også der styrkene har lik tekst. Kolonner for enkeltstoffer gir ingen kategori for kombinasjonen. En kildeoppgitt kategori står uendret selv når treffet bare gjelder en avgrenset studie eller periode.

## Nye linjer i tidligere kontrollerte preparatomtaler · 29.12.2026

128 nye koblinger i 22 utgaver på 40 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Atarax 10 og 25 mg har hver sin kildekontroll. Den separate omtalen av cetirizin er utelatt. For Letrozol Accord gjengir merknaden grunnlaget som angitt i innledningen til tabell 1.
- Doxorubicin Accord beholder samme avgrensning til «Svært vanlige» på grunn av overlapp i andre frekvensintervaller. Tillegget gjelder kardiotoksisitet. For Zoledo vises grunnlaget i tabell 2.
- Atorvastatinpreparatene er kontrollert hver for seg. Ordlyden fra den enkelte listen er beholdt, også forskjellen på muskelspasmer og muskelkramper. Nye opplysninger har ingen virkning på pasientoppslag.

## Kildekontroll av tre felt på samme linje · 29.12.2026

67 nye koblinger i 20 utgaver på 28 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Organklasse, frekvens og reaksjon er bekreftet i tre separate felt på samme linje. Punkt 4.8 og neste rad er kontrollert for hver oppføring. Ingen ny pasientkobling.
- Bare Aitmyte 300 RI har fått frekvenser fra gruppen med 1 583 deltakere. De er holdt utenfor startpakningen og 100 RI. For Alutard SQ Timotei gjelder tilleggene kun den separate tabellen fra erfaring etter markedsføring.
- Mysimba gjelder fast kombinasjon i tabell 1. Enkeltstoffene i tabell 2 er utelatt. For pentamidin beholdes skillet mellom parenteral bruk og inhalasjon.

## Kontroll av avsnittsgrenser og MT-nummer · 29.12.2026

79 nye koblinger i 39 utgaver på 61 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Hvert nytt uttrykk er kontrollert innenfor punkt 4.8. Ord som også forekommer i et annet avsnitt på samme sidesett er skilt ved hjelp av ordets plassering. Uklare eller flere forekomster i punkt 4.8 er utelatt.
- For Calcium-Sandoz, Taloxa og Mometason Glenmark er nummeret i punkt 8 kontrollert med to tekstlesere. Kategori og organklasse er kontrollert mot den trykte raden i punkt 4.8.
- Taptiqom gjelder kombinasjonen i endosebeholder. Opplysninger fra enkeltstoffer og andre formuleringer er holdt utenfor. For Atarax er den separate omtalen av cetirizin utelatt.

## Kontroll av tabellrader over to linjer · 29.12.2026

30 nye koblinger i 7 utgaver på 11 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Listen fortsetter etter et trykt komma i samme kolonne på samme side. Kategorien, organklassen og neste rad er kontrollert sammen med begge tekstlinjene. Både synlig skrift og ordrekkefølge må stemme.
- For Mysildecard og Granpidam gjelder tabell 1 for voksne. Hver av de to utgavene er kontrollert separat. Det er ikke overført ordlyd fra den ene til den andre.
- For Sinalfa gjelder frekvenslisten før avsnittet om hendelser uten klar sammenheng med terazosin. For Ethosuximide Orifarm er stjernemerkede reaksjoner utelatt.

## Kontroll av tegn ved linjeskift · 29.12.2026

53 nye koblinger i 7 utgaver på 10 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Bokstaver i raden over kan gå inn i kanten av et tekstutsnitt. For hvert nytt uttrykk er hele ordlyden kontrollert på nytt i begge tekstlagene og visuelt med to gjengivelsesmotorer. Ekstra bokstaver må være gjenfunnet med riktig posisjon på raden over.
- Telmisartan Actavis har en felles tabell for flere styrker og studiegrunnlag. Dukoral skiller kliniske forsøk fra etterfølgende rapportering. IXIARO gjelder bare delen om voksne og eldre voksne.
- Pazenir er utelatt der kolonnen for behandlingsgruppe mangler egen overskrift på siden. Ingen ny pasientkobling.

## Kontroll av hovedtabeller og forbehold · 29.12.2026

10 nye koblinger i 2 utgaver på 3 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- For Sinalfa er hovedtabellen på side 5 avgrenset mot den separate listen med uavklart sammenheng med terazosin. Tre nye rader har uttrykkelig «Ikke kjent». Svimmelhet er utelatt.
- For Telmisartan Actavis gjelder de fem radene på side 8 den samlede oversikten. De har ingen av fotnotene om sepsis, hypotensjon, lever eller interstitiell lungesykdom. Studiegrunnlaget står i merknaden.
- Begge kildene har uklare tallgrenser. Kun trykte kategorinavn er gjengitt, uten tolking av grensene eller overføring mellom styrker.

## Frekvens med kolon i samme felt som bivirkningen · 29.12.2026

94 nye koblinger i 31 utgaver på 34 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Organklassen står i venstre felt. Kategori, kolon og hele den avgrensede ordlisten står i høyre felt på samme linje. Stor og liten forbokstav er kontrollert mot den enkelte originalen. Tabellenes ordlyd og virkeområde er kontrollert separat.
- For Betoptic, Betoptic S og Isopto-Maxidex skiller merknadene mellom kliniske forsøk og opplysninger etter markedsføring. Cilox har egne kilder for øredråper, øyedråper og øyesalve. «Rødme» og «flushing» i de to utgavene av Cetraxal Comp er egne søkeord.
- Pedea gjelder premature nyfødte. For Lymphoseek er både alder og forbeholdet om andre mulige årsaker med. Entecavir viser grunnlaget ved kompensert leversykdom. Ved abirateron og paklitaksel står behandlingsvilkårene i merknaden. Ingen kategori er beregnet fra prosenttall.

## Kontroll av neste frekvenslinje i samme kolonne · 29.12.2026

26 nye koblinger i 11 utgaver på 14 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Hver ny linje har egen trykt kategori med kolon og samme venstrekant som den foregående i punkt 4.8. Organklasse, linjeskille og neste grense er kontrollert mot originalen. Ingen frekvens er kopiert mellom linjer.
- For Cilox gjelder tilleggene øyesalve og øyedråper. Betoptic S og Betoptic er vurdert hver for seg i delene om kliniske forsøk. Simvastatin Sandoz, Cuprior og Brinzolamide Hexal har eksplisitte rader med «Ikke kjent». Tidligere merknader og pasientsperrer er beholdt.

## Tredje frekvenslinje for Dotarem og to legemiddelformer av Cilox · 29.12.2026

7 nye koblinger i 3 utgaver på 3 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Dotarem 279,3 mg/ml har en egen linje med «Svært sjeldne» i hudtabellen på side 5. Den påfølgende raden om nefrogen systemisk fibrose er holdt utenfor på grunn av forbehold i brødteksten om samtidig bruk av andre kontrastmidler.
- Cilox øyedråper og øyesalve har hver sin kontroll av kategorien «Sjeldne» på side 4 for diaré og magesmerter ved bruk i øyet. Disse funnene gjelder bare de to angitte utgavene. Ord, avsnittsgrenser og alle tre linjene er kontrollert for hver kilde.

## Siste tabellrad før ny overskrift, fotnote eller avsnitt · 29.12.2026

51 nye koblinger i 47 utgaver på 65 adresser. Opplysningene vises kun i «Alle SPC-er». Utprøvingsvarselet og pasientoppslagene er uendret.

- Hver frekvens står under en egen overskrift eller i sin egen rad i punkt 4.8. Siste celle er kontrollert mot tabellens synlige kant, to gjengivelser av originalen og starten på det som følger. Et ufullstendig uttrykk ved sideskift gir ingen egen frekvens.
- For Sarotex gjelder «tørre øyne» den felles tabellen for 10 og 25 mg. For Opdualag beholdes avgrensningen til CA224047 og hendelser av alle årsaker. Namuscla viser «utilpasshet» fra MYOMEX. For Bramitob er grensen satt før omtalen av andre inhalerte legemidler.
- For kloramfenikol er øyedråper og øyesalve kontrollert separat. Merknaden om manglende frekvensanslag er presisert for kolonnen «Ikke kjent». Ingen skrivemåte er overført mellom formene.

## Hele uttrykk i frekvenskolonner · 02.01.2027

138 nye koblinger i 3 utgaver på 3 adresser. De gjelder Alimemazin Orifarm, Anagrelide Bluefish og Anagrelide Viatris. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- Teksten i hver celle er sammenholdt med tre lesere og den synlige tabellen. Preparat, legemiddelform, styrke, MT-nummer, dato, side, kategori og organklasse er kontrollert separat for hver utgave.
- For Alimemazin gir «lett svimmelhet» treff på side 5. En del av uttrykket gir ingen kategori fra denne cellen. I tabellene for anagrelid er fotnotemerket og ufullstendige uttrykk ved sideskift holdt utenfor.
- «Ikke kjent» krever den trykte overskriften. Søket tildeler ingen kategori ut fra prosentandeler, treff på enkeltsider eller synonymtreff.

## Frekvenser fra avgrensede tabeller · 02.01.2027

649 nye koblinger i 21 utgaver på 44 adresser. Hver kilde viser hvilken formulering og hvilket datagrunnlag tabellen gjelder. Blant annet er Palexia og Palexia depot kontrollert hver for seg. Estimatene i tabellene for Haldol og Haldol Depot har ulike grunnlag. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- Hver utgave er kontrollert mot preparatnavn, styrke, form, MT-nummer, kontrollsum, dato og side. Ordlyden er sammenholdt i tre lesere. To gjengivelser av samme side er brukt til å kontrollere de synlige cellegrensene for organklasse, kategori og uttrykk.
- Kun entydige uttrykk på samme side som begge overskriftene er tatt med i denne utvidelsen. Fotnotemerker, bruddstykker og tvetydige forbindelser er holdt utenfor. Rapporterte tall brukes aldri til å tildele en kategori.

## Avgrensning etter behandling og studie · 02.01.2027

479 nye koblinger i 21 utgaver på 32 adresser. For Tanonalla tas bare uttrykk fra smertetabellen med. For Busulfan Fresenius Kabi avgrenses treffene til kombinasjon med cyklofosfamid eller melfalan. For Xifaxan kommer kategoriene fra tabell 2. Prosentene i tabell 1 holdes atskilt. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- Hver utgave er kontrollert mot preparatnavn, styrke, form, MT-nummer, kontrollsum, dato og side. Ordlyden er sammenholdt i tre lesere. To gjengivelser av samme side er brukt til å kontrollere de synlige cellegrensene for organklasse, kategori og uttrykk.
- Kun entydige uttrykk på samme side som begge overskriftene er tatt med i denne utvidelsen. Fotnotemerker, bruddstykker og tvetydige forbindelser er holdt utenfor. Rapporterte tall brukes aldri til å tildele en kategori.

## Tabeller med tallintervall i overskriften · 02.01.2027

589 nye koblinger i 31 utgaver på 40 adresser. Det trykte frekvensordet må stå i selve overskriften. Hvis den også oppgir et intervall, må dette samsvare med ordet. Copaxone 20 mg/ml er kontrollert separat. Opplysninger derfra brukes ikke for 40 mg/ml. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- Hver utgave er kontrollert mot preparatnavn, styrke, form, MT-nummer, kontrollsum, dato og side. Ordlyden er sammenholdt i tre lesere. To gjengivelser av samme side er brukt til å kontrollere de synlige cellegrensene for organklasse, kategori og uttrykk.
- Kun entydige uttrykk på samme side som begge overskriftene er tatt med i denne utvidelsen. Fotnotemerker, bruddstykker og tvetydige forbindelser er holdt utenfor. Rapporterte tall brukes aldri til å tildele en kategori.

## Datagrunnlag for det enkelte preparatet · 02.01.2027

394 nye koblinger i 33 utgaver på 50 adresser. Treffene skiller mellom administrasjonsformer og oppgir studiedeltakere, sammenligningsgruppe eller andre avgrensninger der dette er nødvendig. For Aldurazyme fremgår det hvorfor én pasient er tilstrekkelig for kategorien vanlig i det lille utvalget. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- Hver utgave er kontrollert mot preparatnavn, styrke, form, MT-nummer, kontrollsum, dato og side. Ordlyden er sammenholdt i tre lesere. To gjengivelser av samme side er brukt til å kontrollere de synlige cellegrensene for organklasse, kategori og uttrykk.
- Kun entydige uttrykk på samme side som begge overskriftene er tatt med i denne utvidelsen. Fotnotemerker, bruddstykker og tvetydige forbindelser er holdt utenfor. Rapporterte tall brukes aldri til å tildele en kategori.

## Frekvens og bivirkning på samme linje · 02.01.2027

285 nye koblinger i 44 utgaver på 53 adresser. For tre former av Zyrtec, Cetirizin Norfri og Orlistat Accord er også direkte frekvensangivelser i punkt 4.8 kontrollert. Andre utgaver i denne utvidelsen har kategorien i en egen tabellcelle. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- En linje krever en uttrykkelig kategori foran reaksjonen og et entydig organsystem på samme side. Ord, plassering og avsnittsgrenser kontrolleres uavhengig. Tall fra andre studier blir ikke brukt som grunnlag for en kategori.
- For cetirizin er anslagene etter markedsføring skilt fra studiedata. Orlistat viser grensen mot placebo og hvilket behandlingsår tabellen gjelder.

## Studiegrunnlag og administrasjonsmåte · 02.01.2027

131 nye koblinger i 52 utgaver på 67 adresser. For adenosin gjelder de nye treffene intravenøs injeksjon. For Nocdurna er begge studiegruppene angitt, og for Elrexfio er utvalget i tabell 6 skilt fra hele den behandlede populasjonen. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- Ordlyd, organklasse og frekvens står på samme side. Tre tekstlesere og to sidegjengivelser kontrollerer plasseringen. Kildegrunnlaget følger preparat, formulering, styrke, dokumentutgave og adresse.
- Frekvensen følger den trykte kategorien. Manglende felt, ufullstendige uttrykk og uavklarte fotnoter gir ingen ny kategori.

## Frekvenskolonner og egne rader for organklasse · 02.01.2027

230 nye koblinger i 40 utgaver på 58 adresser. For rivaroksaban og tadalafil oppgis grunnlaget for den felles frekvenstabellen. Hver utgave har egen dokumentkobling. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- Kontroll av trykt ordlyd i tre lesere og cellegrenser i to gjengivelser. Organklassen må dekke samme rad eller stå rett over raden i samme tabell. Frekvensen hentes fra ordet i den tilhørende kolonnen på samme side.
- Spesialtegn i frekvensoverskrifter er kontrollert mot det synlige tegnet. Prosenttall gir ingen kategori. Uavklarte fotnoter og ufullstendige uttrykk er utelatt.

## Ordrette frekvenslinjer i punkt 4.8 · 02.01.2027

117 nye koblinger i 20 utgaver på 24 adresser. For Bexsero har treffene fra side 7 og side 8 ulike aldersavgrensninger. Gruppegrensen på side 7 kontrolleres i originalen. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- Hver kobling har en trykt kategori og et fullstendig uttrykk på samme linje på samme side. Organklasse, radgrenser og ordlyd er kontrollert med uavhengige PDF-lesere.
- Avbrutte linjer og uttrykk med uavklarte fotnoter holdes utenfor. Et søk i pasientens legemiddelliste gir ingen av disse nye kategoriene.

## Separate frekvenser per aldersgruppe 02.01.2027

I «Alle SPC-er» vises 141 uttrykk fra Elvanse, Aduvanz, Dexhility og Silarosa.
Følg DMP-lenken i treffet til riktig punkt 4.8. Hver styrke og form har sin egen
kobling til den kontrollerte PDF-en. For de 16 adressene kreves samsvar med den
registrerte utgaven, en entydig side og en hel rad med alle tre kolonnene.
Registret i spc-ages.json er bundet til kontrollsum i spc_public.py.
Kolonneoverskriftene brukes som nøkler. Ingen frekvens velges fra pasientens alder.

«Aggresjon» i Elvanse 30 mg viser tre ulike angivelser på side 10.
«Raynauds fenomen» i samme utgave mangler en komplett kontrollert rad.
Et ordtreff alene eller en tom kolonne gir aldri kategorien «Ikke kjent».
Ved endret utgave, sperre eller utløpt kontroll holdes frekvensene tilbake.

## Separate tabeller for behandlinger og indikasjoner · 02.01.2027

55 nye koblinger i 16 utgaver på 27 adresser. AZILECT er avgrenset til monoterapi. For Diovan vises indikasjonen før frekvensen. For Zanipress og Vimovo inngår utelukkende treff fra kombinasjonspreparatets egen tabell. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- Hver frekvens krever det eksakte uttrykket, utgaven, siden og kildekonteksten. Et sideskift eller en ny overskrift kan endre hvilken behandling tallene gjelder.
- For Zonisamid Desitin brukes bare de aktuelle radene etter overskriften til tabell 6. For Verzenios inngår fotnote a i avgrensningen til endokrin kombinasjonsbehandling. Avastin viser høyeste forekomst på tvers av indikasjoner fra tabell 1.

## Avgrensede frekvenslister i punkt 4.8 · 02.01.2027

85 nye koblinger i 13 utgaver på 14 adresser. Ved oppramsinger med «og» kreves en fullstendig, ordrett kontrollert linje for hvert preparat. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- Hver organklasse og den tilhørende linjen har tre separate tekstkontroller. Det kreves ett treff i avsnittet og en entydig kildehenvisning. Gjentatte ord er utelatt.
- «Ikke kjent» vises bare når det står i originalen. Opplysningene er avgrenset til kildesøket.

## Kildeangitt hyppighet og egne frekvensutsagn · 02.01.2027

16 nye koblinger i 6 utgaver på 6 adresser. Vi-Siblin har separate dokumenter for granulat og granulat i dosepose. Ved tåkesyn for Mildison Lipid følger henvisningen til punkt 4.4 med treffet. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- I tillegg har ni andre utgaver 65 uttrykk med et eksplisitt utsagn om frekvensen. Ordlyden fra samme side vises i «Alle treff». Utsagn om manglende datagrunnlag blir ikke omgjort til frekvenskategorier. Opplysningene står i spc-wording.json med egen kontrollsum.
- Søk etter hodepine med preparatfilter Provera for å se et eksempel. Søket krever eksakt uttrykk, avgrenset tabell eller tekst og én side i riktig utgave.

## Produodopa og fotnote b · 02.01.2027

Tre nye koblinger i én utgave på én adresse. Ved treff på «palpitasjoner», «hypertensjon» og «reaksjon på infusjonsstedet» står studiedata og avgrensningen i fotnote b før kategorien. Alle nye koblinger vises kun i «Alle SPC-er». Kontrollene av dokument, sidetall og utgave gjelder fortsatt.

- På side 11 er «Uregelmessige hjerteslag» og «Flebitt» merket b. Side 13 utelukker disse som bivirkninger for Produodopa. Ingen kategori overføres fra Duodopa intestinalgel.
- På side 12 står «Reaksjon på infusjonsstedet» i cellen over «Vanlige» med fotnote a. Det brede samleuttrykket og tallgrunnlaget på neste side brukes ikke til kategorisering.

## Fem versjonsavvik ved årsskiftet · 02.01.2027

Vedlikeholdsindeksen viser andre PDF-kontrollsummer for Transiderm-Nitro og Carblit 30.12.2026 samt Xanor 2 mg, Methotrexat Accord 25 mg/ml og Vitaros 02.01.2027. Kontrolldagen angir når avviket ble observert. Endringens innhold er uavklart.

Gamle utgaver på disse fem adressene er utelatt fra sidetreff og frekvenser også ved bygg uten synk. 2 023 gamle henvisninger og ni koblinger mellom uttrykk og utgave faller bort. Vedlikeholdsindeksen gir ingen nye bivirkningsdata. Før gjenbruk må riktig norsk original, SHA-256, preparat, styrke, formulering og hele punkt 4.8 avstemmes på nytt.

## Nye norske originaler hos DMP · 02.01.2027

Alle fem kontrollsummer stemmer med vedlikeholdsindeksen. Produkt, legemiddelform, styrke og MT-nummer er kontrollert mot punkt 1 og 8 og begge FEST-katalogene. De gamle utgavene står fortsatt i sperrelisten. De 2 028 nye ord- og sidetreffene er kontrollert mot tre PDF-lesere i punkt 4.8 og gjelder kun «Alle SPC-er». Ingen av de ni tidligere frekvenskoblingene følger automatisk med.

- Transiderm-Nitro 10 mg/24 timer, side 4–5. Styrken står i samme preparatomtale som 5 mg/24 timer.
- Xanor 2 mg tabletter, side 5–7. Preparatomtalen dekker fire styrker.
- Methotrexat Accord 25 mg/ml injeksjonsvæske, side 11–16. Punkt 4.9 begynner på side 17.
- Vitaros 3 mg/g krem, side 5–7. Preparatomtalen beskriver også partnerreaksjoner.
- Carblit 300 mg tabletter, side 6–8. «Forverring av Dariers sykdom» står på side 7 i den nye utgaven.

## Kontrollerte tabellfelt i punkt 4.8 · 02.01.2027

197 nye koblinger i 51 utgaver på 65 adresser er kontrollert for «Alle SPC-er». Ingen nye pasientkoblinger.

Trykte tabellrammer, kolonne- eller radoverskrifter, organklasse og ordlyd er kontrollert på samme side. Bare hele uttrykk med ett entydig sidetreff kan gi kategori.

Tre tekstlesere og en separat kontroll av synlige cellekanter avgrenser treffene. Gruppe, sammenligningsgrunnlag og formulering følger den enkelte preparatomtalen. For eksempel viser Nebido det samlede grunnlaget med begge injeksjonsvolumer. Livial og Tibocina oppgir antall behandlet, placebo og observasjonstid hver for seg. Tabellen for oral levodopa/karbidopa i Duodopa gir ingen frekvens for intestinalgelen. Uavklart stavemåte er ikke rettet på skjønn. Adresser med endret PDF forblir underlagt versjonskontroll ved bygg.

## Flere overskriftsrader og sammensatte uttrykk · 02.01.2027

220 nye koblinger i 23 utgaver på 37 adresser er kontrollert for «Alle SPC-er». Ingen nye pasientkoblinger.

Flere overskriftsrader og sammensatte uttrykk er kontrollert innenfor den enkelte tabellens synlige rammer. Hele uttrykket kreves for en frekvens.

For TicoVac og TicoVac Junior holdes kliniske studier på side 4 adskilt fra erfaring etter markedsføring på side 5. På side 5 følger fotnoten om teoretisk maksimal frekvens med. For Nicorette gjelder kildens samlede tabell orale nikotinformuleringer. Røykeslutt omtales separat. Uavhengige oppslag på «akutt nyreskade» skal gi ulike kategorier for Alkeran 2 mg tabletter og Melphalan Macure 50 mg til injeksjon eller infusjon, med forbehold om dokumentasjonsgrunnlag i begge. Ingen overføring fra koffein til paracetamol ved søk på Paracetduo.

## Avgrenset pasientgruppe og kildegrunnlag · 02.01.2027

26 nye koblinger i 13 utgaver på 20 adresser er kontrollert for «Alle SPC-er». Ingen nye pasientkoblinger.

Treffene skiller mellom egne tabeller for barn, studiedoser hos voksne og erfaring etter markedsføring.

Ved søk på «bruksisme» for Atomoxetine Medical Valley gjelder treffet barn og ungdom. For Dectova følger dosen, administrasjonsmåten og den voksne studiepopulasjonen med treffet. For Alluzience er bare hypoestesi fra tabellen etter markedsføring tatt med. For Zymelin med mentol er bare kolonnen der både tabell og definisjon sier «Svært sjeldne» med samme grense tatt med. Akeega og Micardis viser til én felles tabell innen hver sine kontrollerte dokumenter. Ingen egen frekvens beregnes for en styrke.

## Enkeltkolonner og dobbel overskrift · 02.01.2027

164 nye koblinger i 37 utgaver på 53 adresser er kontrollert for «Alle SPC-er». Ingen nye pasientkoblinger.

Ved delte tabelloverskrifter er hvert treff kontrollert mot teksten og rammene i sin egen kolonne på samme side.

For Livostin gjelder treffene bare nesespray. Anafylaksi og øyelokkødem står under «Ikke kjent», og tachykardi står under «Sjeldne». For pramipeksol gjelder de nye treffene tabell 1 om Parkinsons sykdom. Ved uavklart orddeling er uttrykket utelatt. Tall fra kliniske studier er ikke omregnet til kategorier.

## Kontroll av synlige tabellfelt · 02.01.2027

66 nye koblinger i 9 utgaver på 14 adresser er kontrollert for «Alle SPC-er». Ingen nye pasientkoblinger.

Frekvensoverskrifter og orddeling i organklasser er kontrollert mot synlige felt i originalen.

For sildenafil er preparatform, populasjon og studietall beholdt for den enkelte utgaven. Treff fra felt merket «Kun rapportert etter markedsføring» er utelatt. For Anidulafungin Accord angir kilden at hendelsene er med uansett årsak. Salofalk rektalskum får bare treff fra den entydige kolonnen «Vanlige». Ingen fotnotebokstaver er fjernet fra ord for å danne treff.

## Frekvenser i lister og tabeller · 02.01.2027

97 nye koblinger i 35 utgaver på 38 adresser er kontrollert for «Alle SPC-er». Ingen nye pasientkoblinger.

Kontrollen gjelder hele uttrykk med eksplisitt frekvens på samme side og med tilhørende organklasse. Avgrensninger i kilden, blant annet alder, indikasjon, formulering og studiegrunnlag, følger treffene. Tall er ikke omregnet til kategorier. Andre felt beholder tidligere status.

## Frekvenser i lister og tabeller · 02.01.2027

126 nye koblinger i 31 utgaver på 37 adresser er kontrollert for «Alle SPC-er». Ingen nye pasientkoblinger.

Oppslagene følger frekvensoverskriften, organklassen og det komplette reaksjonsfeltet på samme side. Ved linjeskift er den videre teksten kontrollert før enkeltord ble tatt med. Alle nye oppføringer er begrenset til «Alle SPC-er».

## Frekvenser i lister og tabeller · 02.01.2027

35 nye koblinger i 14 utgaver på 19 adresser er kontrollert for «Alle SPC-er». Ingen nye pasientkoblinger.

Kontrollen omfatter delte organklasser, organklasse på samme linje som frekvens og lister som fortsetter over flere linjer. Forbehold om blant annet administrasjonsvei og spontanrapportering følger de aktuelle treffene.

## Kontroll av frekvenskolonner og organklasser · 02.01.2027

48 nye koblinger i 19 utgaver på 21 adresser er kontrollert for «Alle SPC-er». Ingen nye pasientkoblinger.

For hvert nytt uttrykk er frekvens, organklasse og synlige cellegrenser kontrollert på den aktuelle siden. Betingelser for administrasjon, dose, studier og spontanrapportering følger oppføringen der det er relevant.
