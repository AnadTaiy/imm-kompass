# Nyrefunksjon og legemiddelspesifikke dosekilder

## 12.12.2026 – vekt ved Cockcroft–Gault

Vekthjelpen viser målt vekt og beregnede OUS-vekter. [Metodebok om kreatinin](<https://ab.metodebok.no/index.php?action=topic&item=3a8ea3b21c9df1acf399&paragraph=762ed917>) beskriver sammenhengen med muskelmasse. Væskeansamling kan øke målt vekt uten tilsvarende muskelmasse. [NICE, avsnitt 1.1](<https://www.nice.org.uk/guidance/ng203/chapter/recommendations>) omtaler usikkerhet ved ødem og avvikende muskelmasse.

[Winter mfl.](<https://pubmed.ncbi.nlm.nih.gov/22576791/>) sammenlignet med målt kreatininclearance hos voksne med stabil nyrefunksjon. [Chang mfl.](<https://pmc.ncbi.nlm.nih.gov/articles/PMC5836495/>) viser begrensninger ved fedme. Ingen fast prosentgrense for bytte av vekt eller automatisk valg. Faktoren 0,4 inngår i OUS-formelen nedenfor. Følg aktuell doseringskilde og avklar usikre estimater som krysser en dosegrense. Beregningsvekt for CrCl og doseringsvekt i mg/kg vurderes separat. Vektvalget for CrCl påvirker ikke kroppsoverflaten.

## 12.12.2026 – visning, metode og overføring

- [Metodebok](<https://ab.metodebok.no/index.php?action=topic&item=33352d78614e1031a2e6>) og [EMA om redusert nyrefunksjon](<https://www.ema.europa.eu/en/documents/scientific-guideline/guideline-evaluation-pharmacokinetics-medicinal-products-patients-decreased-renal-function_en.pdf#page=4>). Absolutt eGFR (ml/min) er første visning. Normalisert eGFR (ml/min/1,73 m²) brukes direkte uten multiplikasjon med kroppsoverflate. Preparatomtalens metode og enhet styrer doseoppslaget. Se [Lixiana](<https://www.ema.europa.eu/en/documents/product-information/lixiana-epar-product-information_en.pdf#page=6>) og [Jardiance](<https://www.felleskatalogen.no/medisin/jardiance-boehringer-ingelheim-590471>).
- [Helsedirektoratet om eGFR](<https://www.helsedirektoratet.no/retningslinjer/diabetes/nyresykdom-ved-diabetes/laboratorieprover-for-kontroll-av-nyrefunksjon-egfr-og-u-akr-henvisning-til-spesialisthelsetjenesten-og-forsiktighetsregler-ved-lav-gfr>). CKD-EPI er standard for beregning. [Cystatin C](<https://ab.metodebok.no/index.php?action=topic&item=gyrA4dMN>) er valgfritt. Begge prøver gir kombinert CKD-EPI 2021. Bare cystatin C gir CKD-EPI 2012.
- [MDRD med IDMS-standardisert kreatinin](<https://pathlabs.rlbuht.nhs.uk/mdrd_serum_c.htm>) og [NKF om MDRD](<https://www.kidney.org/sites/default/files/02-10-0204_GAJ_CystatinC.pdf#page=5>). Alternativ voksenberegning med 175 × kreatinin i mg/dL opphøyd i −1,154 × alder opphøyd i −0,203 × 0,742 for kvinner. Ingen etnisitetsfaktor, se [KDIGO 2024 punkt 1.2.4.2](<https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf>).
- Direkte sammenligning med [NKFs kalkulator](<https://www.kidney.org/professionals/gfr_calculator>) i Edge. Fire fiktive voksne, tre CKD-EPI-varianter. Med [Du Bois-formelen](<https://www.ncbi.nlm.nih.gov/books/NBK559005/>) stemte alle 12 normaliserte og 12 absolutte verdier avrundet til hele tall. Mosteller ga 6 av 12 like absolutte verdier. Du Bois er derfor standard for sammenligning med NKF. Valget er ikke et krav fra EMA. Ingen NKF-sammenligning av MDRD eller CrCl. Se test_renal_dose.cjs.
- Pasientprofilen kopieres ved åpning. Endringer holdes i minnet til kalkulatoren lukkes, tømmes eller henter opplysninger på nytt. Bare bekreftet overføring oppdaterer pasientprofilen. Doseoppslag og visningsenhet overføres ikke.

## Tidligere grunnlag fra 2. november 2026

## Avgrensning

Kalkulatoren beregner nyrefunksjonsestimater og hjelper brukeren å finne legemiddelspesifikke doseringskilder. Den beregner ikke en legemiddeldose og utleder ikke doser, kontraindikasjoner, maksimaldoser, nyreintervaller eller valg av vekt fra ATC alene. Brukeren velger uttrykkelig hvilket nyrefunksjonsmål doseringskilden krever.

Indeksert eGFR beholdes i pasientgrunnlaget. Omregning til absolutt eGFR skjer separat med valgt kroppsoverflateformel. Laboratoriets EKFC kan registreres; appen implementerer ikke en ny EKFC-formel. Metodebytte skal ikke fremstilles som en sikker endring i nyrefunksjon. Eksisterende CKD-EPI- og Cockcroft–Gault-formler er beholdt.

## Faglig grunnlag

- [NIDDK: Determining Drug Dosing in Adults with CKD](https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/ckd-drug-dosing-providers): metode, dosegrenser, kombinert kreatinin/cystatin C og kroppsoverflate.
- [NHS SPS: Calculating kidney function](https://sps.nhs.uk/articles/calculating-kidney-function/): stabilitet, valg av CrCl versus eGFR, usikkerhet ved avvikende kroppsbygning og vektvalg.
- [Legemiddelhåndboka: Nedsatt nyrefunksjon, med underkapitler](https://www.legemiddelhandboka.no/extended/spesielle-pasientgrupper/legemiddelbruk-og-dosering-ved-nedsatt-nyrefunksjon/nedsatt-nyrefunksjon): eliminasjon, metabolitter, metningsdose, vedlikeholdsdose og oppfølging. Generelle prinsipper brukes; doseringstabellen er ikke kopiert til automatisk beslutningslogikk.
- [OUS: Dosering av antiinfektiva ved kronisk nyresykdom, dialyse og overvekt](https://ehandboken.ous-hf.no/document/133140): inngang til gjeldende lokal prosedyre. [Offentlig tabell, versjon 7, 04.02.2026](https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-sykehus/luftveisinfeksjoner-nedre/pneumoni-samfunnservervet/pneumoni-samfunnservervet-alvorlig-ukjent-agens/_/attachment/inline/dcceac49-f004-4cab-9333-3c5eebcb6666%3Ac6c5f9fb36d68bbae1c60d47c30580b2217fa2cc/Tabell%20dosering%20av%20antiinfektiva%20ved%20kronisk%20nyresykdom%20inkludert%20dialyse%20og%20overvekt_fedme%20v7.pdf), side 1, er kilde for de valgfrie vektformlene. De er ikke en universell anbefaling om å bruke justert vekt.
- [UNN: Ny eGFR-formel](https://www.unn.no/fag-og-forskning/fastlegenytt/ny-egfr-formel/): EKFC fra 1. juni 2026.
- [National Kidney Foundation: eGFR calculator](https://www.kidney.org/professionals/gfr_calculator): CKD-EPI og enheter. Denne nettsiden kan bruke en annen BSA-formel enn Mosteller; identisk BSA-metode er nødvendig ved sammenligning.
- [Aciclovir Accord, preparatomtale](https://produktinformasjon.legemiddelsok.no/preparatomtaler/18-12554.pdf): brukt til å kontrollere at FEST-valget åpner riktig preparatomtale. Ingen aciklovirregel er hardkodet.

Betalte kilder, inkludert UpToDate Kidney Dosing, beholdes som oppslagslenker. Fullstendige lisensbelagte doseringsråd er ikke lastet ned eller gjengitt. Tilgang til betalt innhold er ikke testet med en brukerlisens.

## Kontrollmekanismer

- Ingen automatisk erstatning av CrCl med eGFR eller av indeksert verdi med absolutt verdi.
- Sammenligningsverdien i dosekildeseksjonen krever voksen alder og stabil nyrefunksjon. Dialyse, graviditet eller akutt/skiftende funksjon blokkerer standardestimatene. Oppslagskildene er fortsatt tilgjengelige.
- OUS-vektberegning begrenses her til voksne fra 152,4 cm; justert vekt beregnes bare når faktisk vekt er minst idealvekten. Vektvalg for CrCl er ikke automatisk et vektvalg for legemiddeldosering.
- Laboratoriets eGFR må være et eksakt tall med angitt metode; en verdi som «>90» omregnes ikke til et eksakt estimat. Valgt laboratorieverdi beholdes ved sammenligning med CKD-EPI og ved lokal gjenåpning.
- Metningsdose, vedlikeholdsdose, aktive metabolitter og oppfølging omtales kort med kildelenker.
- Det tidligere dosearket og feltet for prøvedato/tidspunkt er fjernet etter brukerens ønske.

Se `test_renal_dose.cjs` for regnekontroller og integrasjonstester. Hele sjekkpakken kjøres også ved GitHub Pages-publisering.

## 11.12.2026 – tydelig CrCl-arbeidsflyt og nyrehjelp

Kalkulatoren viser først eGFR og deretter CrCl. Formelvisningen bruker valgt beregningsvekt og korrekt kreatininenhet. PDF-eksemplet 85 år/kvinne/45 kg/90 µmol/L blir 28,7 ml/min med appens eksisterende 72/88,4/0,85-formel; 28,6 i PDF-en følger avrundet SI-koeffisient 1,04. Ingen formel er justert for å tvinge likt resultat.

Brukerens tre sider i CrCl_og_eGFR.pdf er fulltekstlest og visuelt kontrollert lokalt. Dokumentet er et utgangspunkt, ikke en autoritativ kilde, og publiseres ikke. Følgende kilder er kontrollert:

- [Legemiddelhåndboka – nedsatt nyrefunksjon](https://www.legemiddelhandboka.no/extended/spesielle-pasientgrupper/legemiddelbruk-og-dosering-ved-nedsatt-nyrefunksjon/nedsatt-nyrefunksjon): metode, kroppsstørrelse, muskelmasse og dosegrunnlag.
- [Tidsskriftet – estimert GFR som mål på nyrefunksjon](https://tidsskriftet.no/2021/12/klinisk-oversikt/estimert-glomerulaer-filtrasjonshastighet-som-mal-pa-nyrefunksjon): supplerende norsk lesestoff fra brukerens PDF.
- [Lixiana – norsk EMA-preparatomtale, pkt. 4.2](https://www.ema.europa.eu/no/documents/product-information/lixiana-epar-product-information_no.pdf): eksplisitt Cockcroft–Gault-formel med mg/dL, 72 og kvinnefaktor 0,85. Offentlig PDF lest direkte da nettverktøyets PDF-åpning feilet.
- [Helsedirektoratet – nyrefunksjon ved diabetes](https://www.helsedirektoratet.no/retningslinjer/diabetes/nyresykdom-ved-diabetes/laboratorieprover-for-kontroll-av-nyrefunksjon-egfr-og-u-akr-henvisning-til-spesialisthelsetjenesten-og-forsiktighetsregler-ved-lav-gfr): uttrykkelig merket diabeteskontekst.
- [KDIGO 2024 CKD, tabell 1–3](https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf#page=22): GFR-kategorier gjelder indeksert GFR; CKD krever kronisitet minst tre måneder og GFR <60 eller annet tegn på nyreskade. G1/G2 alene er ikke CKD. AKI-kriteriene fra KDIGO 2012 beholdes, se treatment-targets-sources.md.

Ingen generell normalgrense for estimert CrCl. MedlinePlus-områdene og CrCl-varseltrekant under 90 er fjernet; en nøytral bokknapp åpner forklaringen. Ingen tabell med CrCl-kategorier fra preparatomtaler. Norske kilder/EMA står først i metodehjelpen; CKD-EPI-originalformlene beholder supplerende amerikansk formelkilde. AKI, CrCl og teknisk appatferd er separate, utvidbare forklaringer.

CrCl-metodekontroller ved legemidler dokumenteres i medicine-checks-sources.md. De endrer ikke eksisterende eGFR-/akkumuleringsregler eller behandling automatisk.

Voksenavgrensning 12.12.2026. Appens kalkulator og dosegrunnlag bruker samme nedre aldersgrense på 18 år. Dette er en avgrensning av verktøyet. Barn og ungdom trenger egen metodevurdering.
