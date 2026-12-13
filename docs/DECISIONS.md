# Tekniske beslutninger

Dette beskriver dagens implementering og tidligere uttrykte prosjektvalg. Filkart og status ligger i de andre dokumentene; faglige detaljer beholdes i modulenes kildenotater.

## Statisk nettapp fremfor lokal installasjon

GitHub Pages gir én nettadresse for Mac og Windows uten Node/Python hos sluttbrukeren. Disse runtime-avhengighetene brukes til bygg/test/synk. Ikke gjeninnfør installer eller backend som en tilfeldig del av en liten feilretting. IMM Kompass og PK-LAB har separate repoer/nettadresser.

## Referansedata og gjennomganger er adskilt

Offentlige referanser bygges til nettstedet; gjennomganger lagres lokalt i nettleseren med eksplisitt import/eksport. Det begrenser serverens håndtering av brukerdata, men krever at lagringsfeil, fane-konflikter og eksport tas alvorlig. Pasientnummer erstatter tidligere identifikasjonsfelt; det er ikke i seg selv en garanti for anonymitet.

GoatCounter-integrasjonen teller en fast sideadresse uten gjennomgangsdata eller søk. Privat statistikk beskyttes hos GoatCounter, ikke med et passord i offentlig JavaScript. Se [oppsettdokumentet](../work/visit-counter-setup.md).

## Kontrollerte oppdateringer fremfor nettarbeid ved hvert tastetrykk

FEST-delta, HTTP-validatorer og cache reduserer overføring; staging og tester beskytter eksisterende datasett. Nettleseren får en ferdig, versjonert pakke. Synkfeil vises særskilt fra gammel dataversjon. Kildeindekser og gjenbruk av søkeresultater holder søk lokalt og responsivt; ytelsesendringer må bevare relevante treff og rekkefølge.

## Kopiering mellom samstemmingskilder

Dosering, kommentar og initiativ kan kopieres ved et uttrykkelig klikk i legemiddelskjemaet, også til faktisk bruk. Knappetekster og forklaring viser hva som erstattes; kilden beholdes, og en helt tom kilde kopieres ikke. Dette fyller bare kladden og bekrefter ikke samstemming automatisk. Doseenheter fra legemiddelform er redigerbare tekstvalg, ikke doseomregning eller behandlingsråd; allerede lagrede enheter beholdes.

## 12.12.2026 – tydelig skille mellom legemiddelgruppe og mulig behandlingsmangel

Gjenkjent gruppe, behov for vurdering, mulig mangel ved bekreftet plan og utilstrekkelig grunnlag holdes atskilt. Et treff angir ikke at indikasjon, dose eller totalbehandling er riktig. Ved motstrid, annen registrert indikasjon eller uavklart faktisk bruk skal forholdet avklares. Samme gruppe vises én gang per oppslag selv om flere diagnoser er relevante. Målinger og mål vises fra eksisterende felter, uten beregning av nye standardmål. Ingen automatisk LRP. Kildeovervåking er en separat lokal kontroll og kan aldri endre behandling eller publisere.

## Eksplisitt kontekst fremfor brede kliniske antakelser

ATC er et oppslagsgrunnlag, ikke tilstrekkelig bevis for at alle vilkår gjelder. Ukjente pasientopplysninger skal ikke behandles som negative. Aldersgrenser, behandlingsform, faktisk bruk og øvrige vilkår avgrenser kontrollpunktene. Indikasjon, bivirkning, pasientdiagnose og mulig kaskade er ulike data; deteksjon skal ikke omskrive indikasjonen.

Indikasjon uten FEST-etikett krever dokumentert preparatkobling/SPC, ikke en generell gjetning fra ATC. Se [indikasjonsgrunnlag](../work/indication-sources.md) og `work/indication-evidence.js`. Nye kliniske koblinger trenger kildegrunnlag, positive/negative tester og forklaring under Hjelp.

FEST-bruksområdeetiketter er ikke diagnosekoder. Nye valg lagrer kode bare ved eksplisitt ICD-10-/ICPC-2-valg; eldre gjennomganger omskrives ikke. Platehemmer/antikoagulant forklares som legemiddelklasse med kilde, uten å utlede behandlingsårsaken. FinnKode-kategorier kan søkes selv når de ikke er NPR-rapporterbare; dette merkes før og etter valg. Berikede ICPC-2B-termer registreres med sin ordinære ICPC-2-foreldrekode. Se [diagnosegrunnlaget](../work/diagnosis-sources.md).

Renal eliminasjon klassifiseres separat fra dosebeslutning, nyretoksisitet og elektrolyttkontroll. Bare dokumentert relevant virkestoff og form gir et nytt akkumuleringsvarsel; liten renal eliminasjon og ukjent grunnlag gir ingen slik markering. Norske preparatomtaler prioriteres, med eksakt preparatkilde og egne dokumentasjonslenker. Se [eliminasjonsgrunnlaget](../work/renal-elimination-sources.md).

## Relevans før generell kildeprioritet

Brukeren fastsatte 01.12.2026 streng rekkefølge blant relevante treff: Metodebok → Helsedirektoratet → Legemiddelhåndboka → øvrige. Tidligere unntak for blant annet GINA/GOLD overstyrer ikke lenger leverandørrekkefølgen. Relevans, målgruppe, tilgang og eksplisitte filtre avgrenser fortsatt hvilke treff som vises. Å åpne fagkilder fra ett legemiddel skal bevare den avgrensningen; AF alene gir ikke treff på sekundærforebygging etter slag. Fagkilder åpnet generelt kan ta utgangspunkt i pasientens diagnoser. Se [kildekontrollen](../work/source-ranking-sources.md).

## Eksport er et eget dokument, ikke en utskrift av appen

Sammenligningstabellen bygges separat for å unngå appmenyer, nettadresse og nettleserens utskriftshoder. Doseringskoder sparer plass på stående A4; tabellen er svart-hvitt. PDF-biblioteker og Unicode-font følger appen og lastes ved behov. DOCX bruker gjentatte tabellhoder og hele rader ved normale sideskift; automatisk strukturtest må suppleres med visuell kontroll.

## Dokumentasjon er et kart, ikke et chatarkiv

AGENTS inneholder stabile arbeidsregler. ARCHITECTURE peker til rette filer/tester. CURRENT_STATE skiller implementert, verifisert og uavklart arbeid med dato. DECISIONS forklarer varige valg. Kliniske kildenotater kopieres ikke inn i disse dokumentene, og gamle samtaler eller hele commitlogger skal ikke være nødvendig standardkontekst.


## 10.12.2026 – eksplisitt behandlingsmål og prøvegrunnlag

LDL/HbA1c sammenlignes mot brukerbekreftet individuelt mål for aktuell prøve. Ulike LDL-kilder vises med kilde og terskel; en diagnose eller statin-/SGLT2-bruk alene fastsetter ikke behandlingsmål/indikasjon. Endret prøve eller relevant pasientgrunnlag ugyldiggjør bekreftelsen. Dette hindrer at et standardmål feilaktig overstyrer komorbiditet, tolkbarhet eller behandlingsplan. Totalkolesterol får ingen universell målgrense. CrCl-referansen skilles fra GFR-stadier og AKI/CKD-kriterier; ingen ny automatisk nyreklassifisering. Se work/treatment-targets-sources.md.

## 12.12.2026 – nyrekalkulatoren kan brukes på et separat kasus

Pasientverdier kopieres ved åpning. Endringer i kalkulatoren lever bare i minnet til siden forlates. Brukeren må kontrollere og bekrefte før overføring. Kun relevante felt kan overføres. Gjennomgangen lagrer fortsatt normalisert eGFR. Absolutt eGFR vises først, med Du Bois som standard for sammenlignbarhet med NKF. Mosteller kan velges. Eldre filer uten metodevalg får Du Bois ved ny beregning. Doseringskildens metode og enhet styrer fortsatt legemiddelkontrollen.

## 11.12.2026 – BMI og CrCl uten brede automatiske konklusjoner

BMI beregnes fra eksisterende høyde/vekt, lagres ikke separat og oppretter ingen diagnose. Målene er samlet under målinger etter revidert brukerønske. Legemiddelvarsler avgrenses til fire dokumenterte koblinger; BMI alene fastsetter ikke årsak, dose eller seponering. Se bmi-sources.md.

CrCl brukes til preparatspesifikt doseringsoppslag, ikke GFR-stadier eller en universell normalgrense. Ingen CrCl-kategoritabell eller generell varseltrekant under 90. Den synlige formelen speiler eksisterende fullpresisjonsberegning og valgt dosevekt. Sju virkestoffer får avgrensede metodekontroller med norsk/EU-SPC, inkludert preparat-/regimeforskjeller; ingen automatisk doseendring. Se renal-dose-sources.md og medicine-checks-sources.md.

## 11.12.2026 – dokumenttype erstatter fast domeneprioritet

Utviklingsspesifikasjonen overstyrer beslutningen 01.12: etter eksplisitte filtre/kontekst prioriteres direkte gjeldende retningslinjer, deretter produktdokumentasjon, kliniske oppslag og bakgrunn. Domene brukes sekundært. Ukjent revisjon/status er ikke verifisert gjeldende; lenkekontrolldato er aldri faglig revisjonsdato. Eldre dokumenter beholder stabile ID-er og favoritter, men merkes og skilles fra aktuelle dokumenter. Oppslagsverk-/interaksjonsdatabasemodus beholder kuratert rekkefølge. Ingen klinisk regel endres av søkrangering.


## 11.12.2026 – kontrollpunkter og LRP

Samle eksisterende motorers resultater i en adapter; behold modulenes individuelle avgrensninger. Interaksjoner inkluderer fortsatt mulig ettervirkning ved pausert/seponert behandling. SADMAN, seponeringskilder og ubekreftede kriterier er oppslag, ikke automatisk bekreftede LRP. Listedose injiseres ikke i actualUse eller doseavhengige motorer.

LRP-rekkefølge og klinisk prioritet er separate. Kildelenker, legemidler og kontrollpunkter bruker stabile ID-er. Import som ny gjennomgang remapper også kladder, mens lokal migrering beholder ID-er. Kontrollpunktets siste vurderingsgrunnlag beholdes til brukeren registrerer ny vurdering; LRP-tekst endres aldri av nye funn. Lagringsfeil skal være synlig i dialogen, og nytt forsøk skal ikke opprette dobbelt LRP.

Manuelle kriteriebekreftelser beholder eksisterende brede kliniske kontekst. Løpenummer og nyrekalkulatorens kildevelger påvirker ikke kriteriene og er unntatt. Eldre lagrede fingeravtrykk normaliseres tilsvarende. Ingen terskel eller klinisk vilkår er endret av dette.

## 12.12.2026 – behandlingssted og særskilte pasientgrupper

Skill mellom smittested og behandlingssted. Retningslinjene for antibiotika i primærhelsetjenesten og i sykehus skal kunne åpnes separat. Eksempler krever eksplisitt valg av situasjon og avklarte vilkår. Ikke tolk CAVE-fritekst automatisk. Akutte forløp holdes atskilt fra stabil behandling. Ingen legemiddelendring, nye LRP eller kontinuerlig overvåking. Bruk alder og eksplisitt registrert kontekst der diagnosekode alene ikke er egnet, særlig ved barn, graviditet, skrøpelighet og palliasjon.

## 12.12.2026 – første prioritet og samlekoder

Krev dokumentert katalogbetegnelse når samme ICPC-kode brukes ved ulike tilstander, særlig U891, D84, P79, L18, L91 og N94. Avklar undergruppe og aktuell fase før råd. PHQ-9, GAD-7 og NRS er skårer for oppfølging. De bestemmer aldri diagnose, sikkerhet eller behandlingsvalg alene. ALAT vises valgfritt ved lipidutredning. Automatisk oppfølging basert på faktisk statinbruk er et senere arbeid.

## 12.12.2026 – delte målinger og kliniske undergrupper

Diagnosekoden åpner relevante felt. En historisk akuttkode, en samlekode eller et enkelt prøvesvar avgjør ikke alene dagens situasjon. Del målinger og behold verdier ved kodebytte. Tomme nye felt skal ikke alene oppheve en tidligere STOPP-bekreftelse. Hold norsk KOLS-oppfølging adskilt fra GOLD ved oppstart. Se avgrensninger i work/treatment-overviews-sources.md.

## 12.12.2026 – pasientgrunnlag

Diagnoser og utvalgte legemidler styrer synlighet og merking. Legemiddelstyrte felt krever oppgitt faktisk bruk, voksen alder og treff på aktuelt FEST-produkt og form. De etablerer ingen diagnose eller behandlingsmål. Samme måling deles, og verdien beholdes når koblingen faller bort. Frie oppføringer i søkefelt skal kunne lagres uten kodet diagnose. Fjerning av felter fra skjemaet skal bevare eldre data ved import og eksport. Aktiv graviditet må fortsatt være synlig etter endring av kjønn.

## 12.12.2026 – generelt og diagnosetilpasset oppslag

Den generelle fagteksten beholdes. Ved registrert diagnose velges oppslag etter kodeverk, alder, samtidige diagnoser, utvalgte målinger og eksplisitte situasjonsvalg. Manglende eller motstridende informasjon skal fremgå. Ingen automatisk vurdering av manglende legemiddel. Et tidligere LDL-mål beholdes ved endret forebyggingsformål, men et uforenlig standardmål kan ikke brukes til målvarsling. Ingen ny lagringsversjon eller publisering.

## 11.12.2026 – oppslag før behandlingssammenligning

Brukeren godkjente bare første etappe: to frivillige, avgrensede behandlingsoversikter. De sammenligner ikke med legemiddellisten og lager ingen nye kontrollpunkter eller LRP. Eksisterende utviklingsleveranse er grunnlaget og beholdes. Ingen publisering før brukerens gjennomgang. Se TREATMENT_OVERVIEW_TEST_GUIDE.md og TREATMENT_OVERVIEW_ROADMAP.md.

Generelle diagnosetreff prioriteres ved brede søk gjennom tekst/hierarki, ikke oppdiktet prevalens. Original ICD/ICPC endres ikke. Spesifikke søkeord og eksakte koder skal fortsatt gi presise treff. Feil talltreff fra kode-ID fjernes; alle originalposter er fortsatt søkbare. Ingen automatisk diagnose eller valg av «uten komplikasjon».
