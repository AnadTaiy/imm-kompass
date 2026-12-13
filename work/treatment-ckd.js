Object.assign(TREATMENT_OVERVIEW_SOURCES,{
 ckNo:{title:'Norsk nyremedisinsk veileder for fastleger',url:'https://www.legeforeningen.no/contentassets/dcb03e95fbdf4d8a833922cee9141867/ckd_veileder_fastleger_revisjon_mars_2025.pdf',version:'Kronisk nyresykdom · mars 2025',checkedAt:'2026-12-12'},
 kdigo24:{title:'KDIGO – kronisk nyresykdom',url:'https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf',version:'KDIGO 2024 · CGA, kapittel 1–4',checkedAt:'2026-12-12'},
 ckMonitor:{title:'NICE – oppfølging ved nyresykdom',url:'https://www.nice.org.uk/guidance/ng203/chapter/Recommendations',version:'NG203 · anemi og mineralstoffer',checkedAt:'2026-12-12'},
 ckPth:{title:'Metodebok – PTH',url:'https://ab.metodebok.no/index.php?action=topic&item=89f849496d97888eeafc',version:'PTH i plasma',checkedAt:'2026-12-12'},
 ckPhos:{title:'Metodebok – fosfat',url:'https://ab.metodebok.no/index.php?action=topic&item=mzMEaWCW',version:'Fosfat i blod · oppdatert 16.04.2024',checkedAt:'2026-12-12'},
 ckAcute:{title:'Helsenorge – akutt nyreskade',url:'https://www.helsenorge.no/sykdom/nyrer-og-urinveier/akutt-nyreskade/',version:'Tegn og behov for rask vurdering',checkedAt:'2026-12-12'}
});

const CKD_GROUP={
 id:'ckd',title:'Kronisk nyresykdom',icd:['N18'],icpc:['U891'],terms:{U891:/^(kronisk nyresykdom|nyresvikt kronisk)/i},
 shared:['weight','bpSystolic','creatinine','egfr','potassium','sodium','hba1c','ldl'],
 fields:[
  ['uAkr','U-AKR (mg/mmol)','decimal','Albumin/kreatinin-ratio i urin, helst morgenprøve.'],
  ['urineBlood','Blod på urinstiks','select','',{options:[['','Uavklart'],['pos','Påvist'],['neg','Ikke påvist']]}],
  ['hemoglobin','Hemoglobin (g/dL)','decimal','Ved oppfølging av mulig anemi.'],
  ['bicarbonate','Bikarbonat (mmol/L)','decimal','Etter klinisk vurdering ved nedsatt nyrefunksjon.'],
  ['serumPth','PTH i plasma (pmol/L)','decimal'],
  ['serumCalcium','Totalkalsium (mmol/L)','decimal','Ved behov, særlig ved avansert sykdom. Ikke ionisert kalsium.'],
  ['serumPhosphate','Fosfat (mmol/L)','decimal','Enkeltprøve. Bekreft vedvarende verdi separat i kriterievurderingen.']
 ],
 sources:overviewSources('ckNo','kdigo24','ckMonitor','ckPhos','ckPth'),assess:ckdCase
};
TREATMENT_CONTEXT_FIELDS.ckd=[
 ['ckdPhase','Nyrefunksjon og varighet',[['stable','Dokumentert i minst 3 måneder, stabil nå'],['acute','Mulig akutt nyreskade'],['fall','Fallende nyrefunksjon'],['transplant','Nyretransplantert']]],
 ['acrStatus','Albuminuri',[['verified','Kategori bekreftet ved gjentatte prøver'],['single','Kun én prøve'],['temporary','Mulig forbigående forhøyelse']]],
 ['ckdCause','Dokumentert årsak',[['dm','Diabetisk nyresykdom'],['vascular','Hypertensiv eller vaskulær'],['other','Annen kjent nyresykdom']]]
];
TREATMENT_OVERVIEWS.push({
 id:'ckd',title:'Kronisk nyresykdom',version:'1',checkedAt:'2026-12-12',
 scope:'Voksne med dokumentert kronisk nyresykdom uten dialyse eller transplantasjon.',
 boundary:'Akutt nyreskade må avklares først. Ett prøvesvar fastsetter ikke kronisk sykdom. CrCl brukes ikke til stadieinndeling.',
 introduction:'Vurder årsak, eGFR per 1,73 m² og U-AKR sammen. Avklar varighet på minst tre måneder. Ved G1–G2 kreves andre tegn til nyreskade.',
 rows:[
  overviewCard('ck-monitor','Oppfølging','Følg eGFR og U-AKR minst årlig ved stabil sykdom, oftere ved høyere risiko eller endret behandling.','Sammenhold med blodtrykk, urinstiks, vekt, elektrolytter og tidligere resultater.','Ved fallende funksjon, hematuri eller uttalt albuminuri vurder nyremedisinsk kontakt.','ckNo','kdigo24'),
  overviewCard('ck-raas','Albuminuri og blodtrykk','Vurder indikasjon for ACE-hemmer eller ARB, særlig ved vedvarende albuminuri. Unngå kombinasjon av de to.','Avklar blodtrykk, kalium og toleranse.','Norsk veileder anbefaler kontroll av eGFR og kalium 1–2 uker etter oppstart eller doseøkning.','ckNo','kdigo24'),
  overviewCard('ck-sglt','Nyre- og hjertebeskyttelse','Vurder om SGLT2-hemmer er aktuell ut fra diabetesform, hjertesvikt, eGFR og albuminuri.','Avklar indikasjon, væskestatus, ketoacidoserisiko og plan ved akutt sykdom.','Kontroller godkjent bruk og oppstartsgrense for aktuelt preparat. Egne hensyn ved type 1-diabetes.','ckNo','kdigo24','dmDapa')
 ],
 combined:{title:'Flere behandlingsmål',paragraphs:['Samordne blodtrykksmål med diabetes og hjertesvikt. Gjennomgå lipider, faktisk bruk av nyrepåvirkende midler og riktig mål på nyrefunksjon for hvert preparat.'],sources:['ckNo','dmKidney','lipidPrimary']},
 related:['hypertension','type-2-diabetes','heart-failure','lipids'],considerations:['Gjennomgå anemi, syre-base og mineralstoffer etter stadium. Avklar ansvar og tidspunkt for neste kontroll.'],sources:['ckMonitor','kdigo24','ckAcute']
});
function ckdStages(c){
 const stages=new Set();
 for(const d of c.diagnoses.filter(d=>measurementTopicMatches(d,CKD_GROUP))){
  const m=d.system==='ICD-10'?/^N18\.([1-5])$/.exec(d.code):/stadium ([1-5])/i.exec(d.text);
  if(m)stages.add('G'+m[1]);
 }
 return [...stages];
}
function kidneyUrgency(c,add){
 if(!c.active.has('ckd'))return;
 const phase=c.p.ckdPhase;
 const aki=c.has(['N17'])||c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='U891'&&/akutt/i.test(d.text));
 if(phase==='acute'||aki)add('Avklar akutt nyreskade','Avklar om eventuell akuttkode er aktuell. Ved mistanke om akutt endring, vurder straks urinmengde, væskestatus, kreatininutvikling, kalium og legemidler med lege. Stabil eGFR kan ikke forutsettes.',['ckAcute','kdigo24']);
 else if(!c.p.dialysis&&c.has(['Z99.2','Z49.1','Z49.2']))add('Avklar dialysestatus','Kontroller om dialyseopplysningen gjelder nå og følg nyreteamets plan. Generelle mål og oppstartsvilkår kan ikke overføres direkte.',['kdigo24','ckNo']);
 else if(phase==='transplant'||c.has(['Z94.0','T86.1']))add('Nyretransplantasjon','Følg transplantasjonsteamets plan. Avklar interaksjoner og nyrefunksjon særskilt.',['kdigo24']);
 else if(phase==='fall')add('Avklar fallende nyrefunksjon','Avklar hastighet, akutt årsak, væskestatus, behandling og behov for rask nyremedisinsk vurdering.',['ckNo','ckAcute']);
}
function ckdCase(c,add){
 const {p}=c,stages=ckdStages(c);
 const e=targetNumber(p.egfr),a=targetNumber(p.uAkr);
 const g=Number.isFinite(e)&&e>0?renalCategory(p.egfr)?.code||'':'';
 const category=!Number.isFinite(a)?'':a<3?'A1':a<=30?'A2':'A3';
 const persistent=category&&p.acrStatus==='verified';
 if(p.ckdPhase!=='stable'){
  add('Bekreft varighet og stabilitet','Sammenlign eGFR og U-AKR med tidligere prøver og avklar om nyresykdommen er dokumentert i minst tre måneder. Avklar akutt endring før klassifisering.',['ckNo','kdigo24']);
  if(stages.includes('G5')||g==='G5')add('Avansert nyresykdom','Avklar behov for rask nyremedisinsk vurdering og eventuell dialyse.',['ckNo']);
  return;
 }
 add('eGFR og albuminuri · KDIGO',[g?'eGFR '+p.egfr+' ml/min/1,73 m² tilsvarer '+g+'.':'Kontroller eGFR i ml/min/1,73 m². CrCl kan ikke brukes her.',category?'U-AKR '+p.uAkr+' mg/mmol ligger i '+category+(persistent?' (bekreftet).':' (prøveverdi, bekreft med nye prøver).'):'U-AKR mangler eller må kontrolleres.',p.ckdCause?'Oppgitt årsak er '+({dm:'diabetisk nyresykdom',vascular:'hypertensiv eller vaskulær sykdom',other:'annen kjent nyresykdom'})[p.ckdCause]+'.':'Avklar årsak. Diabetes eller høyt blodtrykk alene dokumenterer ikke årsaken.'].join(' '),['ckNo','kdigo24']);
 if(p.urineBlood==='pos'||persistent&&category==='A3')add('Behov for videre utredning','Ved blod på urinstiks eller uttalt albuminuri, avklar årsak og behov for henvisning. Vurder om funnet er vedvarende.',['ckNo','kdigo24']);
 if(stages.includes('G5')||g==='G5')return add('Avansert nyresykdom','Avklar snarlig vurdering med nyreteamet. G5 avgjør ikke alene behov for dialyse.'+(g&&stages.some(s=>!g.startsWith(s))?' Kode og måling spriker.':''),['ckNo','kdigo24']);
 if(!g||stages.length>1||stages.some(s=>!g.startsWith(s)))return add('Avklar stadium','Kontroller samsvar mellom kode, prøvedato, målemetode og utvikling før behandlingsvalg.',['ckNo','kdigo24']);
 if(e>=60&&(!persistent||category==='A1'))add('G1 eller G2 krever tegn til nyreskade','Kontroller vedvarende albuminuri eller andre dokumenterte tegn til nyreskade. eGFR alene bekrefter ikke kronisk nyresykdom.',['kdigo24']);
 if(g==='G4')add('Avansert funksjonstap','Avklar oppfølging hos nyrelege og kontroll av Hb, kalsium, fosfat, PTH og syre-base. Gjennomgå doser og preparatspesifikke nyregrenser.',['ckNo','ckMonitor','kdigo24']);
 caseCard(add,'ckd','ck-monitor');
 if(c.af||c.active.has('arthrosis')||c.active.has('pain'))add('Legemidler og nyrefunksjon','Avklar faktisk bruk av NSAID og nyreavhengig dosering.'+(c.af?' Ved antikoagulasjon kontroller preparatomtalen og bruk CrCl der det kreves.':''),['nsaid','kdigo24',...(c.af?['afEsc']:[])]);
 if(c.lipids||c.coronary||c.age>=45)add('Hjerte-kar-forebygging','Avklar statinindikasjon, toleranse og preparatets vilkår ved redusert nyrefunksjon. Skill primær fra sekundær forebygging.',['lipidPrimary','ckNo']);
 if(p.ckdCause==='dm'&&!c.dm)return add('Avklar diabetesdiagnose','Oppgitt diabetisk nyresykdom uten registrert diabetes. Avklar diabetesform og behandlingssituasjon.',['dmKidney']);
 if(p.frail||palliativeRelevant()||c.age>80||p.bpMethod==='standing')return add('Individuelle mål','Avklar funksjon, ortostatisme, behandlingsbyrde og nytte før mål og legemiddelvalg avtales.',['ckNo','htEsc']);
 add('Blodtrykk og toleranse',c.hf||c.dm?'Samordne målet med hjertesvikt eller diabetes, målemetode og toleranse.':'Den norske nyreveilederen foreslår under 130/80 mmHg i praksis dersom det tolereres. Avklar målemetode og ortostatisme.',['ckNo','htTargets',...(c.dm?['htDiabetes']:[]),...(c.hf?['hf']:[])]);
 if(c.hf)add('Samordne med hjertesvikt','Kontroller om behandlingen allerede dekker flere formål. Sakubitril/valsartan inneholder ARB og skal ikke kombineres med ACE-hemmer eller ekstra ARB.',['hf','htArni']);
 if(!category||!persistent||e>=60&&category==='A1')return add('Avklar grunnlaget','Kontroller prøver, varighet og øvrige indikasjoner. Manglende albuminuriopplysninger utelukker ikke egen indikasjon ved hjertesvikt eller diabetes.',['kdigo24','ckNo']);
 if(category!=='A1')caseCard(add,'ckd','ck-raas');

 if(c.type1||c.unclearType||p.ckdCause==='dm'&&!c.type2)return add('Diabetestype og sikkerhet','Ved type 1-diabetes gjelder ikke vanlig vurdering av SGLT2-hemmer her. Avklar diabetesform og ketoacidoserisiko.',['dmDapa','ckNo']);
 if(e<20)return add('Lav eGFR','Ved eGFR under 20 må oppstart og eventuell videreføring skilles. Avklar planen med nyrelege.',['kdigo24']);
 if(c.type2||c.hf||a>=20){
  add('Vurdering etter KDIGO 2024','Avklar om SGLT2-hemmer er vurdert ved '+(c.type2?'type 2-diabetes':c.hf?'hjertesvikt':'U-AKR ≥ 20 mg/mmol')+' og eGFR ≥ 20. Avklar diabetesform og utelukk type 1 før vurdering. Kontroller preparatomtale, blodtrykk, væskestatus og risiko ved akutt sykdom. Retningslinjegrensen er ikke en generell dose- eller refusjonsgrense.',['ckNo','kdigo24','dmDapa']);
 }else if(e<=45)add('Lavere albuminuri','Ved eGFR 20–45 og U-AKR under 20 mg/mmol har KDIGO en svakere anbefaling om SGLT2-hemmer. Avklar individuell nytte og godkjent bruk.',['kdigo24']);
}
