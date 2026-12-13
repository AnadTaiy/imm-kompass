/* Reading aids only. Never confirm a diagnosis or change the existing CHA assessment. */
const CARDIAC_LABS=[
 ['hemoglobin','Hemoglobin (g/dL)','decimal'],
 ['platelets','Trombocytter (10⁹/L)','decimal'],
 ['tsh','TSH (mIE/L)','decimal']
];
const AF_GROUP={
 id:'af',title:'Atrieflimmer / atrieflutter',icd:['I48'],icpc:['K78'],
 shared:['weight','bpSystolic','creatinine','egfr','potassium','sodium','hba1c'],
 fields:[['lvef','EF (%)','decimal'],...CARDIAC_LABS,['alat','ALAT (U/L)','decimal']],
 sources:[['EKG og utredning ved atrieflimmer',TREATMENT_OVERVIEW_SOURCES.afEsc.url]]
};
function afCase(c,add){
 const {p,has}=c,confirmed=state.chaReview?.clinicalAF==='yes';
 const flutter=has(['I48.3','I48.4'])||p.afCourse==='flutter'||c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='K78'&&/flutter/i.test(d.text)&&!/flimmer/i.test(d.text));
 const rhythm=has(['I48.3'])?'Typisk atrieflutter':has(['I48.4'])?'Atypisk atrieflutter':'Atrieflutter';
 if(flutter)add(rhythm,'Avklar EKG, samtidig atrieflimmer, slagforebygging og eventuell ablasjon. Flutter alene bekrefter ikke klinisk atrieflimmer.',['flutter','afEsc']);
 if(p.afCourse==='device'){
  add('Apparatregistrerte episoder','Kontroller rytmestrimmel, varighet og om klinisk atrieflimmer også er dokumentert. Avklar individuell slag- og blødningsrisiko før behandling.',['afEsc']);
  return;
 }
 const term=re=>c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='K78'&&re.test(d.text));
 const coded=has(['I48.0'])||term(/paroksysmal/i)?'parox':has(['I48.1'])||term(/persisterende/i)?'persistent':has(['I48.2'])||term(/kronisk/i)?'chronic':'';
 const pattern=p.afCourse&&p.afCourse!=='flutter'?p.afCourse:coded;
 const label=key=>key==='chronic'?'Kronisk atrieflimmer':TREATMENT_CONTEXT_FIELDS.af[0][2].find(([v])=>v===key)?.[1];
 const codeType=label(coded);
 if(!confirmed){
  if(!flutter||codeType)add(codeType||'Avklar rytmen','Kontroller EKG og bekreft klinisk atrieflimmer i CHA₂DS₂-VA før skåren brukes. En samlebetegnelse for flimmer og flutter er ikke tilstrekkelig.',['afHel','afEsc']);
  return;
 }
 const valve=['mechanical','stenosis'].includes(p.afValve);
 const score=chaScore();
 if(valve)add('Eget klafferegime','Ved mekanisk klaff eller moderat til alvorlig mitralstenose brukes vitamin K-antagonist. DOAK skal unngås. Avklar INR-mål og oppfølging med ansvarlig lege.',['afEsc']);
 else{
  const advice=!score.complete?'Minst '+score.score+' poeng. Avklar øvrige faktorer i skåringspanelet før konklusjon.':score.score>=2?'Oral antikoagulasjon anbefales hos egnede pasienter.':score.score===1?'Vurder oral antikoagulasjon individuelt.':'Vurder særlige indikasjoner og planlegg ny risikovurdering.';
  add('CHA₂DS₂-VA'+(score.complete?' · '+score.score+' poeng':' · ufullstendig'),advice+(p.afValve==='neither'?' Ved indikasjon foretrekkes vanligvis DOAK.':' Avklar mekanisk klaff og mitralstenose før valg av antikoagulant.'),['afEsc','afGuide']);
 }
 add('Blødning og dosegrunnlag',(p.afBleed==='prior'?'Avklar tidligere blødningssted, årsak og oppfølging. ':'')+'Gjennomgå blodtrykk, Hb, nyre- og leverfunksjon, vekt, interaksjoner og preparatomtale. Bruk CrCl når preparatet krever det. Blødningsrisiko alene avgjør ikke behandlingen.',['afEsc']);
 if(c.hf||c.ht||c.dm)add('Samtidige risikofaktorer','Kontroller registrerte opplysninger om '+[c.hf?'hjertesvikt':'',c.ht?'hypertensjon':'',c.dm?'diabetes':''].filter(Boolean).join(', ')+' i skåringspanelet. Følg opp målinger og avtalte mål.',['afEsc']);
 if(p.afState!=='stable'){
  add('Avklar stabilitet','Kontroller symptomer, sirkulasjon, debut og utløsende årsaker før valg av frekvens- eller rytmekontroll.',['afEsc']);return;
 }
 const ef=targetNumber(p.lvef),pulse=targetNumber(state.clinicalFacts?.pulse);
 const efAdvice=!ef||ef>100?'Avklar EF før verapamil eller diltiazem vurderes.':ef<=40?'Ved EF ≤ 40 % skal verapamil og diltiazem unngås.':'EF over 40 % åpner for vurdering av verapamil eller diltiazem dersom øvrige vilkår er oppfylt.';
 add('Frekvens og symptomer',(pulse?'Hvilepuls '+pulse+' slag/min. ':'')+'Et innledende mål under 110 slag/min i hvile må individualiseres ved symptomer eller mulig takykardiutløst hjertesvikt. Vurder betablokker eller digoksin etter klinisk situasjon. '+efAdvice,['afEsc','afGuide']);
 const guidance={
  first:'Ved nyoppdaget atrieflimmer må debut, varighet, utløsere og symptomer avklares. Drøft tidlig rytmekontroll.',
  parox:'Kartlegg anfallsbyrde og symptomer mellom anfall. Vurder rytmekontroll ved plager. Anfallsvis flimmer fritar ikke fra vurdering av slagrisiko.',
  persistent:'Avklar varighet og symptombyrde. Vurder konvertering eller ablasjon med lege og kontroller antikoagulasjonsplanen.',
  long:'Ved sammenhengende flimmer i minst 12 måneder kan rytmekontroll fortsatt være et mål. Avklar realistisk gevinst og prosedyreplan med spesialist.',
  permanent:'Bekreft at videre rytmeforsøk er fravalgt i samråd med pasienten. Følg frekvens og symptomer.',
  chronic:'Avklar om rytmekontroll fortsatt er et mål. Kronisk kode alene betyr ikke permanent atrieflimmer.'
 };
 add(label(pattern)||'Forløp ved atrieflimmer',guidance[pattern]||'Avklar tidligere episoder, varighet og symptomer. Drøft egnet rytmestrategi og plan for antikoagulasjon med lege.',['afHel','afEsc']);
}

const CORONARY_GROUP={
 id:'coronary',title:'Koronarsykdom',icd:['I20','I21','I22','I23','I24','I25'],icpc:['K74','K75','K76'],
 shared:['weight','bpSystolic','creatinine','egfr','ldl','hba1c'],
 fields:[['lvef','EF (%)','decimal'],...CARDIAC_LABS],
 sources:[['Utredning av koronarsykdom',TREATMENT_OVERVIEW_SOURCES.ccsEsc.url]]
};
function acuteCoronaryCode(c){
 return c.has(['I20.0','I21','I22','I23','I24'],['K75'])||c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='K74'&&/ustabil|akutt|crescendo|preinfarkt|koronartrombose/i.test(d.text));
}
function typeTwoInfarct(c){
 return c.p.corMechanism==='type2'||c.diagnoses.some(d=>measurementTopicMatches(d,{icd:[],icpc:['K75'],terms:{K75:/infarkt type 2\b/i}}))||c.diagnoses.some(d=>d.system==='ICD-10'&&/^I2[12]\.?\d2$/.test(d.code));
}
function coronaryCase(c,add){
 const {p,has}=c;
 if(!p.corCourse){
  add('Avklar forløpet','Er dette stabil sykdom, kontroll etter en hendelse eller nye symptomer? Ved mistanke om akutt koronarsyndrom, ring 113. Avklar mekanisme og dato før legemiddelplanen vurderes.',['angina','acute']);
  return;
 }
 const spasm=has(['I20.1'])||p.corMechanism==='spasm'||c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='K74'&&/spasm|prinzmetal/i.test(d.text));
 const prior=has(['I25.2'])||c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='K76'&&/infarkt (gammelt|helet)/i.test(d.text));
 const type2=typeTwoInfarct(c),plaque=has(['I25.1'])||p.corMechanism==='plaque'||p.corProcedure==='acs'&&!type2;
 if(type2&&p.corProcedure==='acs'){
  add('Avklar motstrid i infarktopplysninger','Både type 2-infarkt og nylig aterotrombotisk hendelse er angitt. Avklar om det gjelder ulike episoder og kontroller epikrisen før vurdering av kombinasjon og varighet.',['acsEsc']);return;
 }
 if(type2)add('Hjerteinfarkt type 2','Avklar utløsende ubalanse mellom oksygentilbud og behov. Behandlingen rettes mot årsaken. Undersøk om det også er påvist koronar aterosklerose eller gjort PCI. En standardplan for type 1-infarkt kan ikke forutsettes.',['acsEsc']);
 if(prior||p.corCourse==='post')add(prior?'Tidligere hjerteinfarkt':'Etter koronarhendelse','Avklar infarkttype, dato, EF, revaskularisering, rehabilitering og epikrisens plan. Kontroller fortsatt indikasjon for betablokker ut fra symptomer, rytme og ventrikkelfunksjon.',['lipidSecondary','ccsEsc']);
 if(spasm)add('Vasospastisk angina','Ved dokumentert koronarspasme vurderes kalsiumantagonist som førstevalg. Avklar EF og interaksjoner. Kontroller behovet for nitrater og plan ved anfall.',['ccsEsc']);
 else if(p.corMechanism==='micro')add('Mikrovaskulær angina','Avklar om det er nedsatt koronar reserve, mikrovaskulær spasme eller begge deler. Behandling velges etter påvist mekanisme, ofte med spesialist.',['ccsEsc']);
 else if(!type2&&p.corSymptoms!=='none'&&(has(['I20'],['K74'])||p.corSymptoms==='effort')){
  add('Stabil angina','Avklar anfallshyppighet, aktivitetsterskel og plan for hurtigvirkende nitroglyserin. Ved anstrengelsesangina vurderes betablokker eller kalsiumantagonist etter puls, EF og blodtrykk. Målet er symptomlindring og bedre funksjon.',['angina','ccsEsc']);
 }
 if(plaque)add('Dokumentert aterosklerotisk koronarsykdom','Vurder statin i høyeste tolererte dose, avtalt LDL-mål og effekt. Se også behov for ytterligere lipidsenkning og platehemming i lys av blødningsrisiko.',['lipidSecondary','ccsEsc']);
 else add('Avklar aterosklerose','Kontroller karfunn og hendelsestype før valg av sekundærforebygging. Angina kan forekomme uten obstruktiv koronarsykdom.',['ccsEsc']);
 const pro=p.corProcedure;
 if(c.af||p.corOac==='yes'){
  add('Antikoagulasjon og platehemmere','Avklar indikasjon for oral antikoagulasjon, eventuell stent, hendelsesdato og stoppdato for hver platehemmer. Kombinasjon øker blødningsrisikoen. Ved stabil sykdom mer enn ett år etter hendelse eller PCI er antikoagulasjon alene vanligvis aktuelt ved vedvarende indikasjon. ASA erstatter ikke antikoagulasjon ved atrieflimmer.',['afEsc','ccsEsc','acsEsc']);
 }else if(!p.corOac||!pro){
  add('Kontroller antitrombotisk plan','Avklar langvarig antikoagulasjon, nylig akutt koronarsyndrom, PCI eller bypass og blødningsrisiko før valg av legemidler og varighet.',['ccsEsc','acsEsc']);
 }else if((pro==='acs'&&!type2)||pro==='pci'){
  add(pro==='acs'?'Etter akutt koronarsyndrom':'Etter planlagt PCI','Uten indikasjon for langvarig antikoagulasjon er vanlig utgangspunkt ASA og en P2Y12-hemmer i '+(pro==='acs'?'12 måneder etter aterotrombotisk akutt koronarsyndrom.':'6 måneder etter PCI ved kronisk koronarsyndrom, ofte med klopidogrel.')+' Kontroller epikrise, blødningsrisiko og iskemisk risiko. Varigheten kan være en annen.',pro==='acs'?['acsEsc','daptGuide','ccsEsc']:['ccsEsc']);
 }else if(pro==='cabg')add('Etter bypass','Kontroller operasjonsdato, årsak til inngrepet og kirurgens plan for platehemming. ASA er vanlig langtidsbehandling når egnet.',['ccsEsc']);
 else if(plaque&&!type2)add('Langtidsforebygging','Ved etablert obstruktiv koronarsykdom er én platehemmer, vanligvis ASA eller klopidogrel, ofte aktuelt. Kontroller indikasjon og blødningsrisiko.',['lipidSecondary','ccsEsc']);
 if(c.hf||has(['I25.5']))add('Ventrikkelfunksjon','Avklar EF og hjertesviktstatus før valg av anginabehandling. Vurder prognosebehandling ved hjertesvikt og unngå negativt inotrope kalsiumantagonister ved redusert systolisk funksjon.',['hfCurrent','ccsEsc']);
 if(c.ht||c.dm||c.lipids)add('Samlet risikokontroll','Se toleranse og blodtrykk, LDL og eventuell diabetesbehandling i sammenheng. Ved diabetes og påvist aterosklerose vurderes hjerte- og karbeskyttelse i tillegg til HbA1c-målet.',['htTargets','diabetes','ccsEsc']);
}
