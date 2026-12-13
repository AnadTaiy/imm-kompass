Object.assign(TREATMENT_OVERVIEW_SOURCES,{
 heartburn:{title:'Helsenorge – halsbrann',url:'https://www.helsenorge.no/sykdom/mage-og-tarm/halsbrann',version:'Symptomer og faresignaler',checkedAt:'2026-12-12'},
 refGuide:{title:'Legemiddelhåndboka – gastroøsofageal reflukssykdom',url:'https://www.legemiddelhandboka.no/mage-og-tarmsykdommer/ovre-gastrointestinaltraktussykdommer/gastroosofageal-reflukssykdom',version:'Gastroøsofageal reflukssykdom',checkedAt:'2026-12-12'},
 dysGuide:{title:'Legemiddelhåndboka – funksjonell dyspepsi',url:'https://www.legemiddelhandboka.no/mage-og-tarmsykdommer/ovre-gastrointestinaltraktussykdommer/funksjonell-dyspepsi',version:'Funksjonell dyspepsi',checkedAt:'2026-12-12'},
 stomach:{title:'Legemiddelhåndboka – ulcussykdom',url:'https://www.legemiddelhandboka.no/mage-og-tarmsykdommer/ovre-gastrointestinaltraktussykdommer/ulcussykdom',version:'Ulcus og H. pylori',checkedAt:'2026-12-12'},
 giNo:{title:'Helsedirektoratet – mage-tarm-infeksjoner og Helicobacter pylori',url:'https://www.helsedirektoratet.no/retningslinjer/antibiotika-i-primaerhelsetjenesten/mage-tarm-infeksjoner',version:'Antibiotika i primærhelsetjenesten · mage-tarm-infeksjoner',checkedAt:'2026-12-12'},
 giRefer:{title:'Helsedirektoratet – dyspepsi',url:'https://www.helsedirektoratet.no/veiledere/prioriteringsveiledere/fordoyelsessykdommer/tilstander-for-fordoyelsessykdommer/dyspepsi',version:'Prioriteringsveileder for fordøyelsessykdommer',checkedAt:'2026-12-12'},
 gord:{title:'NICE – refluks og dyspepsi',url:'https://www.nice.org.uk/guidance/CG184/chapter/recommendations',version:'CG184 · syrehemming og prøvetaking',checkedAt:'2026-12-12'},
 functional:{title:'British Society of Gastroenterology – funksjonell dyspepsi',url:'https://gut.bmj.com/content/71/9/1697',version:'Gut 2022 · symptomer og behandlingsforsøk',checkedAt:'2026-12-12'},
 ferr:{title:'Metodebok – ferritin',url:'https://ab.metodebok.no/index.php?action=topic&item=3BR92smS',version:'Utredning ved anemi',checkedAt:'2026-12-12'}
});

const UPPER_GI_FIELDS=[
 ['giWarning','Alarmsymptomer eller høy risiko','select','Svelgvansker, uforklart vekttap, jernmangelanemi eller gjentatte brekninger.',{options:[['','Ikke avklart'],['alarm','Alarmsymptom eller risiko'],['bleed','Mulig blødning, blodig oppkast eller svart avføring'],['heart','Mulig akutt hjertesykdom'],['clear','Vurdert uten alarmsymptomer eller økt risiko']]}],
 ['hemoglobin','Hemoglobin (g/dL)','decimal','Ved mistanke om anemi eller blødning.']
];
const REFLUX_GROUP={
 id:'reflux',title:'Refluks',icd:['K21'],icpc:['D84'],terms:{D84:/refluks|^GERD/i},
 fields:[...UPPER_GI_FIELDS,['refluxDays','Dager med refluks siste uke (0–7)','decimal']],
 shared:['weight'],sources:overviewSources('heartburn','refGuide'),assess:refluxCase
};
const DYSPEPSIA_GROUP={
 id:'dyspepsia',title:'Dyspepsi',icd:['K30'],icpc:['D07'],
 fields:[...UPPER_GI_FIELDS,['ferritin','Ferritin (µg/L)','decimal','Ved mulig jernmangel.'],
  ['hpTest','H. pylori – prøvesvar','select','Avklar prøvemetode og bruk av syrehemmer.',{options:[['','Uavklart'],['none','Ikke tatt'],['positive','Positiv'],['negative','Negativ, gyldig prøve'],['uncertain','Usikker prøvekvalitet']]}]],
 shared:['weight'],sources:overviewSources('giNo','giRefer','ferr'),assess:dyspepsiaCase
};
Object.assign(TREATMENT_CONTEXT_FIELDS,{
 reflux:[
  ['esophagitis','Funn ved gastroskopi',[['none','Ingen øsofagitt'],['mild','Lett øsofagitt'],['severe','Alvorlig øsofagitt'],['other','Barretts øsofagus eller striktur']]],
  ['refluxCourse','Plager og effekt',[['rare','Sporadisk, mild'],['often','Hyppig eller plagsom'],['persistent','Vedvarende tross behandling']]]
 ],
 dyspepsia:[
  ['upperOnset','Symptomdebut',[['new','Nyoppstått etter 50 års alder'],['other','Annet dokumentert forløp']]],
  ['upperType','Klinisk vurdering',[['meal','Funksjonell, plager etter mat eller tidlig metthet'],['burn','Funksjonell, smerte eller svie i epigastriet'],['ulcer','Påvist sår i magesekk eller tolvfingertarm'],['nsaid','Vedvarende plager ved NSAID-bruk']]]
 ]
});
TREATMENT_OVERVIEWS.push({
 id:'reflux',title:'Refluks',version:'1',checkedAt:'2026-12-12',
 scope:'Voksne med gastroøsofageal reflukssykdom. Skill halsbrann og sure oppstøt fra dyspepsi.',
 boundary:'Avklar svelgvansker, blødning, vekttap og mulig hjertesykdom først. Ved mistanke om hjerteinfarkt ring 113.',
 introduction:'Følg plagedager, nattesymptomer og måltidsmønster. Prøv å unngå sene måltider ved nattlige plager.',
 rows:[
  overviewCard('ref-mild','Sporadiske, lette plager','Vurder alginat eller syrenøytraliserende middel ved behov.','Se etter symptomlindring.','Er det dokumentert slimhinneskade eller annen grunn til fast behandling?','heartburn','refGuide'),
  overviewCard('ref-often','Plagsom refluks eller øsofagitt','Protonpumpehemmer (PPI) kan være aktuelt.','Avtal kontroll av symptomlindring og behov for videre behandling.','Kontroller faktisk bruk, preparat og inntakstidspunkt.','refGuide','gord'),
  overviewCard('ref-severe','Alvorlig øsofagitt','Kontroller plan for tilheling og langvarig vedlikehold med PPI.','Forebygg tilbakefall og komplikasjoner.','Avklar oppfølging med lege før eventuell nedtrapping.','refGuide','gord')
 ],
 combined:{title:'Samtidige plager',paragraphs:['Ved brystsmerter må hjertesykdom vurderes. Avklar om PPI også er gitt som magebeskyttelse.'],sources:['acute','heartburn','gord']},
 related:['dyspepsia','coronary'],considerations:['Ved vedvarende plager tross behandling bør diagnose og behov for videre utredning revurderes.'],sources:['gord','heartburn']
},{
 id:'dyspepsia',title:'Dyspepsi',version:'1',checkedAt:'2026-12-12',
 scope:'Voksne med plager fra øvre del av magen. Uavklarte symptomer og funksjonell dyspepsi vurderes forskjellig.',
 boundary:'Alarmsymptomer, nyoppståtte plager etter 50 års alder og vedvarende NSAID-relaterte plager krever særskilt vurdering.',
 introduction:'Kartlegg tidlig metthet, måltidsrelasjon og smerter eller svie i epigastriet. Avklar tidligere gastroskopi og ulcus.',
 rows:[
  overviewCard('dys-invest','Uavklart årsak','Vurder legemidler, alarmsymptomer og behov for gastroskopi.','Avklar om H. pylori-prøve er indisert.','Norsk retningslinje fraråder rutinemessig testing med behandling av alle positive i primærhelsetjenesten.','giNo','giRefer'),
  overviewCard('dys-func','Funksjonell dyspepsi','Forklar tilstanden og avtal individuelt tilpassede tiltak. Et avgrenset forsøk med syrehemmer kan vurderes.','Følg effekt på den dominerende plagen. Bare noen har nytte.','Er organisk årsak vurdert og behovet for videre behandling avklart?','dysGuide','functional'),
  overviewCard('dys-ulcer','Påvist ulcus','Avklar H. pylori, bruk av NSAID og behov for syrehemming.','Ved bekreftet infeksjon og ulcus, avklar eradikasjonskur og kontrollprøve med lege.','Følg norsk antibiotikaretningslinje og avklar allergi og interaksjoner.','giNo','stomach')
 ],
 combined:{title:'Legemidler og mageplager',paragraphs:['Avklar faktisk bruk av reseptfrie midler, NSAID og antitrombotisk behandling, særlig ved mulig blødning.'],sources:['giNo','nsaid']},
 related:['reflux','arthrosis'],considerations:['Ved usikkert negativt prøvesvar, kontroller om PPI påvirket prøven. Ikke endre aktuell behandling automatisk.'],sources:['giNo','gord']
});
function giUrgency(c,add){
 if(!['reflux','dyspepsia','ulcer','hpylori'].some(id=>c.active.has(id)))return;
 if(c.p.giWarning==='heart')add('Mistanke om akutt hjertesykdom','Ring 113 ved mulig hjerteinfarkt. Smerte kan også sitte øverst i magen.',['acute']);
 if(c.p.giWarning==='bleed')add('Mulig mage-tarm-blødning','Kontakt lege eller legevakt straks. Ring 113 ved alvorlig blødning eller påvirket allmenntilstand. Avklar faktisk bruk av NSAID og blodfortynnende.',['heartburn','nsaid']);
}
function giAssessment(c,add){
 if(c.coronary||c.dm)add('Vurder hjerteårsak','Nye smerter i brystet eller øverst i magen kan skyldes iskemi. Ved mistanke om infarkt ring 113.',['acute']);
 if(c.af||c.coronary||c.active.has('arthrosis')||c.active.has('pain'))add('Avklar indikasjon og blødningsrisiko','Spør om faktisk bruk av NSAID, platehemmere eller antikoagulantia. Sjekk om det er en egen indikasjon for magebeskyttelse.',['nsaid','gord','giNo']);
 if(c.p.giWarning==='clear')return true;
 add(c.p.giWarning==='alarm'?'Rask utredning':'Avklar alarmsymptomer','Vurder blødning, svelgvansker, uforklart vekttap, jernmangelanemi og oppkast. Ved alarmsymptomer eller økt risiko avklar rask legevurdering og gastroskopi.',['heartburn','giNo','giRefer']);
 return false;
}
function refluxCase(c,add){
 if(!giAssessment(c,add))return;
 const {p,has}=c,scope=p.esophagitis;
 if(scope==='other')return add('Spesialistplan','Kontroller oppfølging ved striktur eller Barretts øsofagus før eventuell endring av syrehemming.',['gord']);
 const withInflammation=has(['K21.0'])||c.diagnoses.some(d=>d.system==='ICPC-2'&&d.code==='D84'&&/refluksøsofagitt/i.test(d.text));
 if(withInflammation&&(scope==='none'||!scope)||has(['K21.9'])&&['mild','severe'].includes(scope))return add('Avklar øsofagitt','Sammenhold koden med dato og grad i gastroskopisvaret. Alvorlig øsofagitt kan kreve vedlikehold.',['refGuide','gord']);
 if(p.refluxCourse==='persistent')add('Vedvarende plager','Sjekk inntak, etterlevelse og behov for videre utredning.',['gord']);
 if(scope==='severe')caseCard(add,'reflux','ref-severe');
 else if(scope==='mild'||p.refluxCourse==='often')caseCard(add,'reflux','ref-often');
 else if(p.refluxCourse==='rare')caseCard(add,'reflux','ref-mild');
 else if(!p.refluxCourse)add('Avklar symptombelastning','Registrer antall dager med plager, hvordan søvnen påvirkes og eventuell tidligere behandling.',['heartburn']);
}
function dyspepsiaCase(c,add){
 if(!giAssessment(c,add))return;
 const {upperOnset:onset,upperType:type,hpTest:test}=c.p;
 if(onset==='new'||type==='nsaid')return add('Vurder henvisning til gastroskopi',onset==='new'&&c.age<=50?'Kontroller alder og symptomdebut. Opplysningene stemmer ikke overens.':'Nyoppstått dyspepsi etter 50 års alder eller vedvarende NSAID-relaterte plager krever videre utredning.',['giNo']);
 if(test==='uncertain')add('Kontroller prøvekvalitet','PPI kan gi falskt negativt resultat. Avklar med lege om det er forsvarlig med to ukers pause før pusteprøve eller avføringsantigen.',['giNo','gord']);
 if(test==='positive')add('Positiv H. pylori-prøve','Avklar aktiv infeksjon, påvist ulcus og risikofaktorer. Et positivt svar alene utløser ikke antibiotikabehandling her.',['giNo']);
 if(type==='ulcer')return caseCard(add,'dyspepsia','dys-ulcer');
 if(!type||!onset&&c.age>50||test==='positive'||test==='uncertain')return caseCard(add,'dyspepsia','dys-invest');
 add(type==='meal'?'Måltidsrelaterte plager':'Smerter eller svie i epigastriet','Følg endring i hovedplagen og matinntaket.',['dysGuide','functional']);
 caseCard(add,'dyspepsia','dys-func');
}
