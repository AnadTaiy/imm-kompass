Object.assign(TREATMENT_OVERVIEW_SOURCES,{
 oa:{title:'Helsenorge – artrose',url:'https://www.helsenorge.no/sykdom/muskel-og-skjelett/artrose',version:'Trening og symptomlindring',checkedAt:'2026-12-12'},
 oaGuide:{title:'NICE – artrose',url:'https://www.nice.org.uk/guidance/ng226/chapter/Recommendations',version:'NG226 · trening og NSAID',checkedAt:'2026-12-12'},
 nsaid:{title:'Helsenorge – reseptfrie smertestillende',url:'https://www.helsenorge.no/medisiner/reseptfrie-smertestillende-legemidler/',version:'Risiko og tilleggssykdom',checkedAt:'2026-12-12'},
 hot:{title:'NHS – mulig leddinfeksjon',url:'https://www.nhs.uk/conditions/septic-arthritis/',version:'Akutte leddplager',checkedAt:'2026-12-12'},
 painNo:{title:'Helsedirektoratet – trygg bruk av opioider',url:'https://www.helsedirektoratet.no/veiledere/avhengighetsskapende-legemidler/trygg-bruk-av-avhengighetsskapende-legemidler',version:'Nasjonal veileder',checkedAt:'2026-12-12'},
 fib:{title:'Helsenorge – fibromyalgi',url:'https://www.helsenorge.no/sykdom/muskel-og-skjelett/fibromyalgi/',version:'Tilpasset aktivitet',checkedAt:'2026-12-12'},
 painScale:{title:'Oslo universitetssykehus – smerteintensitet',url:'https://www.oslo-universitetssykehus.no/fag-og-forskning/nasjonale-og-regionale-tjenester/regional-kompetansetjeneste-for-smerte-reks/elektronisk-kartlegging-ous-smerteregister/sporreskjema-ous-smerteregister/',version:'NRS 0–10',checkedAt:'2026-12-12'},
 nerve:{title:'Helsedirektoratet – diabetisk nevropati',url:'https://www.helsedirektoratet.no/retningslinjer/diabetes/diabetisk-fot-og-nevropati',version:'Smertefull diabetisk nevropati',checkedAt:'2026-12-12'},
 neuro:{title:'NICE – nevropatiske smerter',url:'https://www.nice.org.uk/guidance/cg173/chapter/Recommendations',version:'CG173 punkt 1.1.8',checkedAt:'2026-12-12'},
 primaryPain:{title:'NICE – langvarig primær smerte',url:'https://www.nice.org.uk/guidance/ng193/chapter/recommendations',version:'NG193 · avgrensning mot sekundær smerte',checkedAt:'2026-12-12'},
 gaba:{title:'MHRA – gabapentin',url:'https://www.gov.uk/drug-safety-update/gabapentin-neurontin-risk-of-severe-respiratory-depression',version:'Respirasjonsrisiko og nyrefunksjon',checkedAt:'2026-12-12'},
 back:{title:'Helsenorge – korsryggsmerter',url:'https://www.helsenorge.no/sykdom/muskel-og-skjelett/ryggsmerter',version:'Aktivitet og faresignaler',checkedAt:'2026-12-12'},
 sciatica:{title:'NICE – ryggsmerter og isjias',url:'https://www.nice.org.uk/guidance/ng59/chapter/recommendations',version:'NG59 · isjias',checkedAt:'2026-12-12'}
});

const JOINT_GROUP={
 id:'arthrosis',title:'Artrose',icd:['M15','M16','M17','M18','M19'],icpc:['L89','L90','L91'],terms:{L91:/artros|arthros/i},
 fields:[['jointNrs','Leddsmerte i aktivitet (NRS 0–10)','decimal','0 er ingen smerte. 10 er verst tenkelig smerte.']],
 shared:['weight','egfr','creatinine','bpSystolic'],sources:overviewSources('oa','painScale','oaGuide'),assess:arthrosisCase
};
const PAIN_GROUP={
 id:'pain',title:'Andre smertetilstander',icd:['R52','M79.7','M79.2','G63.2','M54.4','M54.5'],icpc:['L18','N94','L03','L86'],
 terms:{L18:/^fibromyalgi$/i,N94:/polynevropati diabetisk|diabetisk polynevropati/i,L03:/lumbago|korsrygg/i,L86:/isjias|isjialgi/i},
 fields:[['painNrs','Annen smerte nå (NRS 0–10)','decimal','Følg samme smerteområde. 0 er ingen smerte og 10 verst tenkelig.']],
 shared:['egfr','creatinine'],sources:overviewSources('painScale','painNo','nerve'),assess:painCase
};
Object.assign(TREATMENT_CONTEXT_FIELDS,{
 arthrosis:[
  ['jointState','Leddplager',[['stable','Kjent artrose, stabil situasjon'],['hot','Nytt varmt, hovent eller svært smertefullt ledd'],['severe','Betydelig funksjonstap tross tiltak']]],
  ['jointGoal','Mål for funksjon',[['walk','Gange eller trapp'],['hand','Grep og daglige gjøremål'],['activity','Delta i ønsket aktivitet']]]
 ],
 pain:[
  ['painType','Vurdert smertetype',[['primary','Langvarig primær smerte'],['secondary','Nociseptiv, kjent årsak'],['neuro','Nevropatisk smerte bekreftet'],['diabetic','Smertefull diabetisk nevropati bekreftet'],['back','Korsryggsmerte eller isjias'],['acute','Ny eller raskt forverret smerte'],['other','Kreftrelatert eller palliativ smerte']]],
  ['painGoal','Prioritert mål',[['sleep','Bedre søvn'],['function','Bedre funksjon'],['work','Arbeid eller sosial deltakelse']]]
 ]
});
TREATMENT_OVERVIEWS.push({
 id:'arthrosis',title:'Artrose',version:'1',checkedAt:'2026-12-12',
 scope:'Voksne med etablert artrose i kne, hofte, hånd eller andre ledd.',
 boundary:'Et nytt varmt og hovent ledd krever rask vurdering av annen årsak, blant annet infeksjon.',
 introduction:'Følg smerte ved samme aktivitet og endring i funksjon. Det finnes ingen generell blodprøve som måler behandlingseffekt ved artrose.',
 rows:[
  overviewCard('oa-core','Grunnbehandling','Tilby veiledning og tilpasset styrke- og kondisjonstrening.','Vurder støtte til vektreduksjon dersom relevant og ønsket.','Hvilken aktivitet skal bli lettere?','oa','oaGuide'),
  overviewCard('oa-knee','Kneartrose','Ved behov for legemiddel som støtte til trening, vurder lokalt NSAID.','Målet er bedre funksjon med minst mulig bivirkninger.','Kontroller total bruk, også reseptfrie midler.','oaGuide','nsaid'),
  overviewCard('oa-oral','Hvis lokal behandling ikke passer eller ikke hjelper','Vurder eventuelt peroralt NSAID etter individuell risikovurdering.','Bruk kortest mulig tid og laveste effektive dose. Vurder magebeskyttelse.','Sjekk nyre, mage, hjerte, blodtrykk og interaksjoner først.','oaGuide','nsaid')
 ],
 combined:{title:'Flere smertekilder',paragraphs:['Skille mellom leddplager og andre smerter. Følg effekten for hvert område.'],sources:['oaGuide','primaryPain']},
 related:['pain'],considerations:['Ved vesentlig funksjonstap tross tilpasset behandling, vurder henvisning.'],sources:['oaGuide','hot']
},{
 id:'pain',title:'Vanlige smertetilstander',version:'1',checkedAt:'2026-12-12',
 scope:'Voksne med langvarige smerter, fibromyalgi, utvalgte ryggplager eller perifer nevropatisk smerte.',
 boundary:'Avklar nye eller endrede smerter først. Kreftsmerter, palliasjon og trigeminusnevralgi har egne forløp.',
 introduction:'Vurder hva som driver smerten, og følg aktivitet, søvn og funksjon sammen med intensiteten. NRS alene avgjør ikke behandlingsvalg.',
 rows:[
  overviewCard('pain-primary','Langvarig primær smerte','Tilpass aktivitet, vurder veiledet trening og psykologisk smertebehandling.','Ved fibromyalgi starter man ofte forsiktig og øker gradvis.','NICE fraråder oppstart av opioider eller gabapentinoider for langvarig primær smerte. Avklar annen indikasjon før revurdering.','fib','primaryPain','painNo'),
  overviewCard('pain-secondary','Nociseptiv smerte','Rett tiltakene mot den påviste årsaken. Vurder fysisk tilrettelegging og tidsavgrenset lindring.','Avtal et konkret funksjonsmål og kontroll av nytte.','Ved langvarig smerte er rutinemessig opioidbehandling uegnet.','painNo','primaryPain'),
  overviewCard('pain-nerve','Perifer nevropatisk smerte','Etter avklart årsak kan amitriptylin, duloksetin, gabapentin eller pregabalin vurderes.','Valget avhenger av indikasjon, toleranse og tilleggssykdom.','Avklar effekt på funksjon, sedasjon og nyredosering. Eget forløp ved isjias.','neuro','gaba','sciatica'),
  overviewCard('pain-diabetes','Smertefull diabetisk nevropati','Vurder amitriptylin eller duloksetin. Ved utilstrekkelig effekt eller bivirkninger vurderes gabapentin, eventuelt pregabalin.','Følg også fotstatus og blodsukker.','Bekreft smerte og årsak. Nevropati kan være smertefri.','nerve'),
  overviewCard('pain-lumbar','Korsrygg uten dokumentert isjias','Avklar utstråling, varighet og funksjon. Oppmuntre til vanlige aktiviteter etter evne.','Følg funksjon og tilpass aktivitet.','Ny vannlatingssvikt, nummenhet i skrittet eller økende kraftsvikt krever umiddelbar legevurdering.','back','sciatica'),
  overviewCard('pain-back','Korsrygg og isjias','Vurder tilpasset aktivitet og oppfølging. Ved isjias fraråder NICE gabapentinoider.','Unngå å overføre rådene for annen nervesmerte direkte til isjias.','Ny vannlatingssvikt, nummenhet i skrittet eller økende kraftsvikt krever umiddelbar legevurdering.','back','sciatica')
 ],
 combined:{title:'Sammensatte plager',paragraphs:['Avklar sammenheng med søvn og psykisk helse. Skill indikasjonene når samme legemiddel kan brukes for flere tilstander.'],sources:['primaryPain','nerve']},
 related:['arthrosis','depression'],considerations:['Avtal tidspunkt for revurdering før et behandlingsforsøk. Unngå brå endringer i langvarig behandling.'],sources:['painNo','primaryPain']
});
function painRisks(c,add,neural){
 if(neural){
  if(c.copd||c.asthma||c.renal||c.age>=65)add('Gabapentin ved risiko','Ved eventuell bruk, kontroller nyrefunksjon, respirasjonsreserve og andre dempende midler. Avklar dose og risiko for respirasjonsdepresjon.',['gaba']);
  if(c.af||c.hf||c.coronary)add('Hjerte og trisykliske antidepressiver','Avklar rytme, ledningsforstyrrelser og egnethet før eventuell bruk av amitriptylin.',['mhHeart']);
  if(c.active.has('depression')||c.active.has('anxiety'))add('Flere mulige indikasjoner','Avklar faktisk bruk, indikasjon og overlapp med antidepressiv behandling.',['nerve','ngDep']);
  return;
 }
 const risks=[c.hf||c.ht||c.coronary?'hjerte, væskeretensjon og blodtrykk':'',c.af||c.coronary?'blødning ved faktisk antitrombotisk behandling':'',c.renal||c.dm?'nyrefunksjon og dehydrering':'',c.asthma?'tidligere luftveisreaksjon på NSAID':'',c.active.has('reflux')||c.active.has('dyspepsia')?'mageplager og tidligere ulcus':''].filter(Boolean);
 if(risks.length)add('Før eventuell bruk av NSAID','Kontroller '+risks.join(', ')+'. Kartlegg også reseptfrie preparater.',['nsaid','oaGuide']);
}
function arthrosisCase(c,add){
 const {p,has}=c;
 if(p.jointState==='hot')return add('Avklar leddinfeksjon straks','Et nyoppstått varmt eller hovent, smertefullt ledd krever rask legevurdering.',['hot']);
 const sites=[has(['M17'],['L90'])?'Kne':null,has(['M16'],['L89'])?'Hofte':null,has(['M18'])?'Tommelrot':null,has(['M15'])?'Flere ledd':null].filter(Boolean);
 add(sites.join(' · ')||'Artrose','Følg smerte i aktivitet og '+({walk:'gangfunksjon',hand:'grep i hverdagen',activity:'valgt aktivitet'}[p.jointGoal]||'avtalt funksjonsmål')+'.',['oa','painScale']);
 if(!p.jointState)return add('Avklar aktuell situasjon','Avklar nytt varmt, hovent eller sterkt smertefullt ledd før planlagt behandling.',['hot']);
 caseCard(add,'arthrosis','oa-core');
 if(sites.includes('Kne'))caseCard(add,'arthrosis','oa-knee');
 painRisks(c,add,false);
 if(!c.hf&&!c.renal&&!c.coronary&&!c.af&&!c.ht&&!c.asthma&&!c.dm&&!c.active.has('reflux')&&!c.active.has('dyspepsia'))caseCard(add,'arthrosis','oa-oral');
 if(p.jointState==='severe')add('Ved vedvarende funksjonstap','Revurder smertekilde og behov for henvisning, særlig ved hofte- eller kneartrose.',['oaGuide']);
}
function painCase(c,add){
 const {has,p}=c,type=p.painType;
 const relevant=c.diagnoses.filter(d=>measurementTopicMatches(d,PAIN_GROUP));
 const painCode=(icd,icpc)=>relevant.some(d=>diagnosisMatches(d,icd,icpc));
 const spine=painCode(['M54.4','M54.5'],['L03','L86']),fib=painCode(['M79.7'],['L18']),neuropathy=painCode(['G63.2'],['N94']);
 if(type==='acute'||type==='other'||has(['R52.0']))return add('Avklar særskilt smerteforløp','Nye smerter må vurderes ut fra årsak og hastegrad. Bruk eget forløp ved kreft eller palliasjon.',['painNo','back']);
 add('Oppfølging','Følg smerte og '+({sleep:'søvn',function:'funksjon',work:'deltakelse'}[p.painGoal]||'avtalt funksjonsmål')+' over tid.',['painScale','primaryPain']);
 if(spine)caseCard(add,'pain',painCode(['M54.4'],['L86'])?'pain-back':'pain-lumbar');
 if(type==='neuro'&&hasFacePain(c))return add('Avklar smerteområdet','Skill ansiktssmerten fra eventuell annen nevropatisk smerte. Se trigeminusnevralgi under Nevropatisk smerte.',['facePain','neuro']);
 if(c.lipids)add('Ved nye muskelsmerter','Avklar faktisk statinbruk og tidsforløp. Ved nye eller forverrede muskelsmerter under statinbehandling er CK relevant.',['lipidPrimary']);
 if(neuropathy&&type!=='diabetic')add('Diabetisk polynevropati','Bekreft om nevropatien er smertefull. Kontroller fotstatus.',['nerve']);
 if(!type||spine&&type!=='back'||fib&&type!=='primary'||neuropathy&&type!=='diabetic'||type==='diabetic'&&!(neuropathy||c.dm&&!c.unclearType))return add(fib?'Fibromyalgi':'Avklar smertekilden','Bekreft hvilken smerte som vurderes. Ved flere mulige mekanismer, avklar sammenhengen før legemiddelvalg.',['primaryPain','nerve']);
 if(type==='back'&&spine)return;
 caseCard(add,'pain',type==='diabetic'?'pain-diabetes':type==='neuro'?'pain-nerve':'pain-'+type);
 if(type!=='primary')painRisks(c,add,['diabetic','neuro'].includes(type));
}
