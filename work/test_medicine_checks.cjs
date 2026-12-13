const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('./medicine-checks.js'),S=require('./lrp-signals.js'),catalog=JSON.parse(fs.readFileSync(__dirname+'/catalog/catalog.json','utf8')),idx=S.index(catalog.meds);
let count=0;const check=(label,value)=>{assert.equal(value,true,label);count++;};
const med=(atc,extra={})=>({id:atc,name:'Synthetic '+atc,atc,form:'Tablett',status:'Uendret',actualDose:'1x1',schedule:'Fast',...extra});
const dx=code=>({system:'ICD-10',code,text:'Synthetic'});
const hits=(meds,p={},d=[])=>M.findings(meds,{age:'50',...p},d,idx),has=(ms,id,p={},d=[])=>hits(ms,p,d).some(f=>f.rule===id);
for(const [id,term] of [['mc-cinacalcet-viatris-review','korrigert serumkalsium'],['mc-parsabiv-review','korrigert serumkalsium'],['mc-paricalcitol-capsule-review','før dialyse'],['mc-remeron-tablet-review','vanlige effektive doseintervallet']]){
 check(id+' avgrensning',M.rules.find(r=>r.id===id).advice.includes(term));
}
const newChecks=[['B01AA03','mc-warfarin-monitor'],['C01AA05','mc-digoxin-monitor'],['A10AE04','mc-insulin-use','Injeksjonsvæske, oppløsning'],['C10AA05','mc-statin-monitor'],['H03AA01','mc-levothyroxine-use'],['H03BB01','mc-carbimazole-safety'],['N05AH02','mc-clozapine-safety']];
newChecks.push(['H02AA02','mc-fludrocortisone-monitor'],['C01BC04','mc-flecainide-monitor'],['C01BD07','mc-dronedarone-monitor'],['C07AA07','mc-sotalol-monitor'],['C07AB02','mc-beta-pulse'],['C07AB07','mc-beta-pulse'],['C08DA01','mc-ccb-conduction'],['C08DB01','mc-ccb-conduction']);
newChecks.push(['A10BB12','mc-su-hypoglycemia'],['A10BJ06','mc-semaglutide-injection','Injeksjonsvæske, oppløsning'],['A10BX16','mc-tirzepatide-use','Injeksjonsvæske, oppløsning'],['A10BG03','mc-pioglitazone-monitor'],['C03DA05','mc-finerenone-monitor']);
newChecks.push(['C09DX04','mc-arni-monitor'],['C03DA04','mc-eplerenone-monitor'],['C01EB17','mc-ivabradine-monitor']);
newChecks.push(['B01AC06','mc-asa-platelet'],['B01AC04','mc-clopidogrel-review'],['B01AC22','mc-prasugrel-review'],['B01AC24','mc-ticagrelor-review'],['B01AC07','mc-dipyridamole-review']);
newChecks.push(['C01DA14','mc-ismn-use'],['C01DA02','mc-gtn-use','Sublingvalspray'],['C01DA02','mc-gtn-use','Sublingvaltablett']);
newChecks.push(['C03CA01','mc-loop-monitor'],['C03CA02','mc-loop-monitor'],['C03AA03','mc-hctz-monitor'],['C07AG02','mc-carvedilol-monitor']);
newChecks.push(['C10AX09','mc-ezetimibe-review'],['C10AX15','mc-bempedoic-review'],['C10AX13','mc-pcsk9-antibody-use','Injeksjonsvæske, oppløsning i ferdigfylt penn'],['C10AX14','mc-pcsk9-antibody-use','Injeksjonsvæske, oppløsning i ferdigfylt penn'],['C10AX16','mc-inclisiran-use','Injeksjonsvæske, oppløsning i ferdigfylt sprøyte'],['C10AB05','mc-fenofibrate-review','Kapsel, hard'],['C10AC04','mc-colesevelam-review']);
newChecks.push(['V03AE09','mc-patiromer-review','Pulver til mikstur, suspensjon'],['V03AE10','mc-zirconium-review','Pulver til mikstur, suspensjon']);

const anemiaProducts=[["Duroferon", "B03AA07", ["Depottablett"], "mc-duroferon-review"], ["Niferex", "B03AA01", ["Enterokapsel, hard"], "mc-niferex-review"], ["Ferinject", "B03AC", ["Injeksjons-/infusjonsvæske, dispersjon"], "mc-ferinject-review"], ["Monofer", "B03AC", ["Injeksjons-/infusjonsvæske, oppløsning"], "mc-monofer-review"], ["Venofer", "B03AC", ["Injeksjonsvæske/konsentrat til infusjonsvæske, oppløsning"], "mc-venofer-review"], ["Retacrit", "B03XA01", ["Injeksjonsvæske, oppløsning i ferdigfylt sprøyte"], "mc-retacrit-review"], ["Aranesp", "B03XA02", ["Injeksjonsvæske, oppløsning i ferdigfylt penn", "Injeksjonsvæske, oppløsning i ferdigfylt sprøyte"], "mc-aranesp-review"], ["Mircera", "B03XA03", ["Injeksjonsvæske, oppløsning i ferdigfylt sprøyte"], "mc-mircera-review"], ["Evrenzo", "B03XA05", ["Tablett, filmdrasjert"], "mc-evrenzo-review"]];

for(const [brand,atc,forms,id] of anemiaProducts){
 for(const form of forms){
  const product=catalog.meds.find(p=>p.name.startsWith(brand+' ')&&p.atc===atc&&p.form===form);assert.ok(product,brand+' actual FEST '+form);
  const item=med(atc,{...product,catalogId:product.id});check('anemia exact product '+brand+form,has([item],id));
  check('anemia typed name insufficient '+brand,!has([med(atc,{name:product.name,form})],id));
  for(const extra of [{status:'Pausert'},{status:'Seponert'},{actualDose:'0'},{actualDose:'S'},{schedule:'Bruker ikke'},{atc:'C08CA01'}])check('anemia inactive or mismatched identity '+brand+JSON.stringify(extra),!has([{...item,...extra}],id));
  for(const age of ['',17,121])check('anemia adult required '+brand+age,!has([item],id,{age}));
  for(const badForm of ['', 'Ukjent', 'Øyedråper', 'Krem', 'Vaginaltablett', 'Infusjonsvæske']){
   const bad={...product,form:badForm},badIdx=S.index([bad]);
   check('anemia excludes unverified or wrong catalog form '+brand+badForm,!M.findings([{...item,form:badForm}],{age:'50'},[],badIdx).some(f=>f.rule===id));
  }
  check('anemia no CKD diagnosis required for medicine review '+brand,has([item],id,{egfr:'90'},[]));
  check('anemia exact adult boundary '+brand,has([item],id,{age:18}));
  check('anemia keeps input unchanged '+brand,(()=>{const before=JSON.stringify(item);hits([item]);return before===JSON.stringify(item)})());
 }
 for(const other of catalog.meds.filter(p=>p.atc===atc&&(!p.name.startsWith(brand+' ')||!forms.includes(p.form))))check('anemia does not borrow same ATC preparation '+brand+' '+other.name,!has([med(atc,{...other,catalogId:other.id})],id));
}
const anemiaRule=id=>M.rules.find(r=>r.id==='mc-'+id+'-review');
check('Niferex can be opened without chewing granules',anemiaRule('niferex').advice.includes('åpnes')&&anemiaRule('niferex').advice.includes('ikke tygges'));
check('Ferinject phosphate trigger is conditional',anemiaRule('ferinject').detail.includes('Gjentatte høye doser')&&anemiaRule('ferinject').advice.includes('ved risikofaktorene'));
check('Aranesp pen explicitly SC only',anemiaRule('aranesp').advice.includes('penn gis bare subkutant'));
check('Evrenzo avoids daily schedule and preserves clinical decisions',anemiaRule('evrenzo').advice.includes('ikke på påfølgende dager')&&anemiaRule('evrenzo').advice.includes('Ingen automatisk behandlingsendring'));
check('iron sources prioritize relevant laboratory Metodebok',anemiaProducts.slice(0,5).every(x=>M.rules.find(r=>r.id===x[3]).refs[0]==='mcFerritinLab'));

const ckdMbdProducts=[["Renvela", "V03AE02", ["Tablett, filmdrasjert"], "mc-renvela-tablet-review"], ["Renvela", "V03AE02", ["Pulver til mikstur, suspensjon"], "mc-renvela-powder-review"], ["Fosrenol", "V03AE03", ["Tyggetablett"], "mc-fosrenol-chew-review"], ["Fosrenol", "V03AE03", ["Pulver"], "mc-fosrenol-powder-review"], ["Velphoro", "V03AE05", ["Tyggetablett"], "mc-velphoro-review"], ["Cinacalcet Viatris", "H05BX01", ["Tablett, filmdrasjert"], "mc-cinacalcet-viatris-review"], ["Parsabiv", "H05BX04", ["Injeksjonsvæske, oppløsning"], "mc-parsabiv-review"], ["Etalpha", "A11CC03", ["Kapsel, myk"], "mc-etalpha-capsule-review"], ["Paricalcitol Alternova", "H05BX02", ["Kapsel, myk"], "mc-paricalcitol-capsule-review"]];
for(const [brand,atc,forms,id] of ckdMbdProducts){
 for(const form of forms){
  const product=catalog.meds.find(p=>p.name.startsWith(brand+' ')&&p.atc===atc&&p.form===form);assert.ok(product,brand+' actual FEST '+form);
  const item=med(atc,{...product,catalogId:product.id});check('ckdMbd exact product '+brand+form,has([item],id));
  check('ckdMbd typed name insufficient '+brand,!has([med(atc,{name:product.name,form})],id));
  for(const extra of [{status:'Pausert'},{status:'Seponert'},{actualDose:'0'},{actualDose:'S'},{schedule:'Bruker ikke'},{atc:'C08CA01'}])check('ckdMbd inactive or mismatched identity '+brand+JSON.stringify(extra),!has([{...item,...extra}],id));
  for(const age of ['',17,121])check('ckdMbd adult required '+brand+age,!has([item],id,{age}));
  for(const badForm of ['', 'Ukjent', 'Øyedråper', 'Krem', 'Vaginaltablett', 'Infusjonsvæske']){
   const bad={...product,form:badForm},badIdx=S.index([bad]);
   check('ckdMbd excludes unverified or wrong catalog form '+brand+badForm,!M.findings([{...item,form:badForm}],{age:'50'},[],badIdx).some(f=>f.rule===id));
  }
  check('ckdMbd no CKD diagnosis required for medicine review '+brand,has([item],id,{egfr:'90'},[]));
  check('ckdMbd exact adult boundary '+brand,has([item],id,{age:18}));
  check('ckdMbd keeps input unchanged '+brand,(()=>{const before=JSON.stringify(item);hits([item]);return before===JSON.stringify(item)})());
 }
 for(const other of catalog.meds.filter(p=>p.atc===atc&&(!p.name.startsWith(brand+' ')||!forms.includes(p.form))))check('ckdMbd does not borrow same ATC preparation '+brand+' '+other.name,!has([med(atc,{...other,catalogId:other.id})],id));
}
check('Fosrenol powder is not a suspension',M.rules.find(r=>r.id==='mc-fosrenol-powder-review').advice.includes('ikke løses i væske'));
check('calcimimetic combination is not a permissive plan',M.rules.find(r=>r.id==='mc-parsabiv-review').advice.includes('Skal ikke gis samtidig med cinacalcet'));

const adProducts=[["Efexor Depot", "N06AX16", ["Depotkapsel, hard"], "mc-efexor-depot-review"], ["Duloxetine Viatris", "N06AX21", ["Enterokapsel, hard"], "mc-duloxetine-viatris-review"], ["Remeron", "N06AX11", ["Tablett, filmdrasjert"], "mc-remeron-tablet-review"], ["Wellbutrin Retard", "N06AX12", ["Tablett med modifisert frisetting"], "mc-wellbutrin-retard-review"], ["Brintellix", "N06AX26", ["Tablett, filmdrasjert"], "mc-brintellix-tablet-review"]];
for(const [brand,atc,forms,id] of adProducts){
 for(const form of forms){
  const product=catalog.meds.find(p=>p.name.startsWith(brand+' ')&&p.atc===atc&&p.form===form);assert.ok(product,brand+' actual FEST '+form);
  const item=med(atc,{...product,catalogId:product.id});check('ad exact product '+brand+form,has([item],id));
  check('ad typed name insufficient '+brand,!has([med(atc,{name:product.name,form})],id));
  for(const extra of [{status:'Pausert'},{status:'Seponert'},{actualDose:'0'},{actualDose:'S'},{schedule:'Bruker ikke'},{atc:'C08CA01'}])check('ad inactive or mismatched identity '+brand+JSON.stringify(extra),!has([{...item,...extra}],id));
  for(const age of ['',17,121])check('ad adult required '+brand+age,!has([item],id,{age}));
  for(const badForm of ['', 'Ukjent', 'Øyedråper', 'Krem', 'Vaginaltablett', 'Infusjonsvæske']){
   const bad={...product,form:badForm},badIdx=S.index([bad]);
   check('ad excludes unverified or wrong catalog form '+brand+badForm,!M.findings([{...item,form:badForm}],{age:'50'},[],badIdx).some(f=>f.rule===id));
  }
  check('ad does not infer depression or require renal disease '+brand,has([item],id,{egfr:'90'},[]));
  check('ad exact adult boundary '+brand,has([item],id,{age:18}));
  check('ad keeps input unchanged '+brand,(()=>{const before=JSON.stringify(item);hits([item]);return before===JSON.stringify(item)})());
 }
 for(const other of catalog.meds.filter(p=>p.atc===atc&&(!p.name.startsWith(brand+' ')||!forms.includes(p.form))))check('ad does not borrow same ATC preparation '+brand+' '+other.name,!has([med(atc,{...other,catalogId:other.id})],id));
}

const ssriProducts=[["Zoloft", "N06AB06", ["Tablett, filmdrasjert"], "mc-zoloft-tablet-review"], ["Cipralex", "N06AB10", ["Tablett, filmdrasjert"], "mc-cipralex-tablet-review"], ["Fluoxetin Sandoz", "N06AB03", ["Dispergerbar tablett"], "mc-fluoxetin-sandoz-review"], ["Seroxat", "N06AB05", ["Tablett, filmdrasjert"], "mc-seroxat-tablet-review"]];
for(const [brand,atc,forms,id] of ssriProducts){
 for(const form of forms){
  const product=catalog.meds.find(p=>p.name.startsWith(brand+' ')&&p.atc===atc&&p.form===form);assert.ok(product,brand+' actual FEST '+form);
  const item=med(atc,{...product,catalogId:product.id});check('ssri exact product '+brand+form,has([item],id));
  check('ssri typed name insufficient '+brand,!has([med(atc,{name:product.name,form})],id));
  for(const extra of [{status:'Pausert'},{status:'Seponert'},{actualDose:'0'},{actualDose:'S'},{schedule:'Bruker ikke'},{atc:'C08CA01'}])check('ssri inactive or mismatched identity '+brand+JSON.stringify(extra),!has([{...item,...extra}],id));
  for(const age of ['',17,121])check('ssri adult required '+brand+age,!has([item],id,{age}));
  for(const badForm of ['', 'Ukjent', 'Øyedråper', 'Krem', 'Vaginaltablett', 'Infusjonsvæske']){
   const bad={...product,form:badForm},badIdx=S.index([bad]);
   check('ssri excludes unverified or wrong catalog form '+brand+badForm,!M.findings([{...item,form:badForm}],{age:'50'},[],badIdx).some(f=>f.rule===id));
  }
  check('ssri does not infer depression or require renal disease '+brand,has([item],id,{egfr:'90'},[]));
  check('ssri exact adult boundary '+brand,has([item],id,{age:18}));
  check('ssri keeps input unchanged '+brand,(()=>{const before=JSON.stringify(item);hits([item]);return before===JSON.stringify(item)})());
 }
 for(const other of catalog.meds.filter(p=>p.atc===atc&&(!p.name.startsWith(brand+' ')||!forms.includes(p.form))))check('ssri does not borrow same ATC preparation '+brand+' '+other.name,!has([med(atc,{...other,catalogId:other.id})],id));
}
check('lithium Norwegian source before existing UK monitoring',M.rules.find(r=>r.id==='mc-lithium-monitor').refs.join(',')==='mcLithiumNorway,mcLithium');

const electrolyteProducts=[['Kaleorid','A12BA01','Depottablett','mc-kaleorid-review'],['Nycoplus Magnesium','A12CC30','Tyggetablett','mc-nycoplus-magnesium-review'],['Addex-Magnesium','B05XA05','Konsentrat til infusjonsvæske, oppløsning','mc-addex-magnesium-review'],['Samsca','C03XA01','Tablett','mc-samsca-review'],['Minirin','H01BA02','Lyofilisattablett','mc-minirin-melt-review']];
for(const [brand,atc,form,id] of electrolyteProducts){
 const product=catalog.meds.find(p=>p.name.startsWith(brand+' ')&&p.atc===atc&&p.form===form);assert.ok(product,brand+' actual FEST');
 const item=med(atc,{...product,catalogId:product.id});check('electrolyte exact product '+brand,has([item],id));
 check('electrolyte typed name is insufficient '+brand,!has([med(atc,{name:product.name,form})],id));
 for(const extra of [{status:'Pausert'},{status:'Seponert'},{actualDose:'0'},{actualDose:'S'},{schedule:'Bruker ikke'},{atc:'C08CA01'}])check('electrolyte excludes inactive/conflicting identity '+brand+JSON.stringify(extra),!has([{...item,...extra}],id));
 for(const age of ['',17,121])check('electrolyte adult required '+brand+age,!has([item],id,{age}));
 check('verified catalog form remains authoritative '+brand,has([{...item,form:''}],id));
 check('normal recorded kidney/Na/K does not imply no follow-up '+brand,has([item],id,{egfr:'90',sodium:'140',potassium:'4'}));
 for(const other of catalog.meds.filter(p=>p.atc===atc&&(p.form!==form||!p.name.startsWith(brand+' '))))check('electrolyte excludes neighboring preparation '+id+' '+other.name,!has([med(atc,{...other,catalogId:other.id})],id));
 const rule=M.rules.find(r=>r.id===id);check('exact form whitelist '+brand,rule.forms.length===1&&rule.forms[0]===form);
}
check('Minirin fluid advice is indication-specific',M.rules.find(r=>r.id==='mc-minirin-melt-review').advice.includes('Ved enurese eller nokturi')&&M.rules.find(r=>r.id==='mc-minirin-melt-review').advice.includes('ikke en generell væskeplan for diabetes insipidus'));
check('Addex dilution distinguishes IV and IM',M.rules.find(r=>r.id==='mc-addex-magnesium-review').advice.includes('Ved intravenøs bruk')&&M.rules.find(r=>r.id==='mc-addex-magnesium-review').advice.includes('intramuskulær bruk'));
check('oral magnesium retains SPC renal contraindication',M.rules.find(r=>r.id==='mc-nycoplus-magnesium-review').detail.includes('nyresvikt som kontraindikasjon'));
check('Kaleorid uses product SPC water instruction',M.rules.find(r=>r.id==='mc-kaleorid-review').advice.includes('minst ett glass vann'));
check('Mg sources prioritize relevant Metodebok laboratory interpretation',M.rules.filter(r=>['mc-nycoplus-magnesium-review','mc-addex-magnesium-review'].includes(r.id)).every(r=>r.refs[0]==='mcMgLab'));

for(const [atc,id,form='Tablett'] of newChecks){
 check('document safety prompt matches '+id,has([med(atc,{form})],id));
 for(const extra of [{status:'Seponert'},{status:'Pausert'},{actualDose:'0'},{actualDose:'S'},{schedule:'Bruker ikke'},{form:''},{form:'Ukjent'},{form:'Øyedråper'},{form:'Krem'}])check('safety prompt excludes '+id+' '+JSON.stringify(extra),!has([med(atc,{form,...extra})],id));
 for(const age of ['',17,121])check('explicit adult required '+id+' '+age,!has([med(atc,{form})],id,{age}));
 const product=catalog.meds.find(p=>p.atc===atc&&p.form===form)||catalog.meds.find(p=>p.atc===atc&&/tablett|injeksjon/i.test(p.form));assert.ok(product,id+' has real FEST fixture');
 check('real FEST product matches '+id,has([med(atc,{...product,catalogId:product.id})],id));
 check('wrong catalog identity cannot borrow '+id,!has([med('C08CA01',{catalogId:product.id,form})],id));
}
for(const atc of ['B01AC06','B01AF02','B01AE07'])check('INR prompt excludes platelet/DOAC '+atc,!has([med(atc)],'mc-warfarin-monitor'));
check('insulin excludes GLP1 alone',!has([med('A10BJ06',{form:'Injeksjonsvæske'})],'mc-insulin-use'));
check('statin prompt excludes ezetimibe monotherapy',!has([med('C10AX09')],'mc-statin-monitor'));
check('clozapine prompt excludes olanzapine',!has([med('N05AH03')],'mc-clozapine-safety'));
check('carbimazole-specific SPC not generalized to PTU',!has([med('H03BA02')],'mc-carbimazole-safety'));
check('levothyroxine prompt excludes liothyronine',!has([med('H03AA02')],'mc-levothyroxine-use'));
check('injected levothyroxine does not receive oral timing advice',!has([med('H03AA01',{form:'Injeksjonsvæske'})],'mc-levothyroxine-use'));
check('non-oral tablet does not receive oral timing advice',!has([med('H03AA01',{form:'Vaginaltablett'})],'mc-levothyroxine-use'));
for(const atc of ['H02AB09','H02AB10']){
 for(const code of ['E27.1','E27.2','E27.3','E27.4','E89.6'])check('adrenal plan requires defined insufficiency '+atc+code,has([med(atc)],'mc-adrenal-plan',{},[dx(code)]));
 for(const code of ['','E27','E27.0','E27.5','E27.8','E27.9','E23.0','E27.10'])check('no adrenal inference from broad/wrong code '+atc+code,!has([med(atc)],'mc-adrenal-plan',{},[dx(code)]));
 for(const extra of [{form:''},{form:'Krem'},{form:'Injeksjonsvæske'},{status:'Pausert'},{actualDose:'0'}])check('adrenal plan excludes unsuitable use '+atc+JSON.stringify(extra),!has([med(atc,extra)],'mc-adrenal-plan',{},[dx('E27.1')]));
 check('adrenal plan excludes unknown age '+atc,!has([med(atc)],'mc-adrenal-plan',{age:''},[dx('E27.1')]));
 check('diagnosis text alone cannot establish adrenal insufficiency '+atc,!has([med(atc)],'mc-adrenal-plan',{},[{system:'ICPC-2',code:'T99',text:'Addison'}]));
}
check('prednisolone does not borrow narrow adrenal substitution prompt',!has([med('H02AB06')],'mc-adrenal-plan',{},[dx('E27.1')]));
check('fludrocortisone monitoring without assumed Addison',has([med('H02AA02')],'mc-fludrocortisone-monitor'));
for(const extra of [{form:''},{form:'Krem'},{status:'Seponert'},{actualDose:'0'}])check('fludrocortisone excludes unsuitable use '+JSON.stringify(extra),!has([med('H02AA02',extra)],'mc-fludrocortisone-monitor'));
check('hydrocortisone is not fludrocortisone',!has([med('H02AB09')],'mc-fludrocortisone-monitor'));
check('amlodipine is not an AV-node blocker prompt',!has([med('C08CA01')],'mc-ccb-conduction'));
check('amiodarone does not inherit dronedarone contraindications',!has([med('C01BD01')],'mc-dronedarone-monitor'));
check('propranolol does not inherit sotalol QT-specific prompt',!has([med('C07AA05')],'mc-sotalol-monitor'));
check('lidocaine does not inherit flecainide oral prompt',!has([med('C01BB01')],'mc-flecainide-monitor'));
check('ophthalmic timolol does not borrow metoprolol/bisoprolol prompt',!has([med('S01ED01',{form:'Øyedråper'})],'mc-beta-pulse'));
for(const [prefix,id] of [['C10AA','mc-statin-monitor'],['A10A','mc-insulin-use']]){
 const product=catalog.meds.find(p=>p.ingredientIds?.length>1&&(prefix==='A10A'||!p.atc.startsWith(prefix))&&S.codes({...p,catalogId:p.id},idx).some(c=>c.startsWith(prefix)));assert.ok(product,id+' combination fixture');
 check('verified FEST combination matches '+id,has([{...product,catalogId:product.id,id:'combination',status:'Uendret',actualDose:'1x1',schedule:'Fast'}],id));
}
check('no routine INR target or automatic CK threshold',!M.rules.find(r=>r.id==='mc-warfarin-monitor').advice.includes('2–3')&&M.rules.find(r=>r.id==='mc-statin-monitor').advice.includes('ikke en rutineprøve'));
const safetyText=id=>{const r=M.rules.find(r=>r.id===id);return r.detail+' '+r.advice;};
check('clozapine infection needs immediate differential count',safetyText('mc-clozapine-safety').includes('umiddelbar legekontakt og differensialtelling med ANC'));
for(const brand of ['imovane','stilnoct']){
 const text=safetyText('mc-'+brand+'-followup');
 check(brand+' complex sleep behaviour and immediate interruption',/kompleks søvnatferd/i.test(text)&&text.includes('umiddelbart')&&text.includes('kontraindikasjon'));
}
check('mirabegron either blood pressure limit suffices',safetyText('mc-betmiga-followup').includes('≥180 mmHg eller diastolisk blodtrykk ≥110 mmHg'));
check('roflumilast distinguishes clinically significant unexplained weight loss',safetyText('mc-daxas-followup').includes('uforklarlig, klinisk betydningsfullt vekttap')&&safetyText('mc-daxas-followup').includes('avbrytes'));
check('clozapine distinguishes current ANC advice and dose re-titration',M.rules.find(r=>r.id==='mc-clozapine-safety').refs.includes('mcClozapineAnc')&&M.rules.find(r=>r.id==='mc-clozapine-safety').advice.includes('mer enn to dager'));

const rybelsus=catalog.meds.find(p=>/^Rybelsus /i.test(p.name)&&p.atc==='A10BJ06'&&/tablett/i.test(p.form));assert.ok(rybelsus);
const ryb=med('A10BJ06',{...rybelsus,catalogId:rybelsus.id});
check('verified Rybelsus matches administration prompt',has([ryb],'mc-rybelsus-use'));
check('Rybelsus does not receive injection advice',!has([ryb],'mc-semaglutide-injection'));
for(const extra of [{catalogId:''},{catalogId:'missing'},{atc:'A10BA02'},{status:'Seponert'},{status:'Pausert'},{actualDose:'0'},{actualDose:'S'},{schedule:'Bruker ikke'}])check('Rybelsus product and actual use required '+JSON.stringify(extra),!has([{...ryb,...extra}],'mc-rybelsus-use'));
for(const age of ['',17,121])check('Rybelsus requires adult '+age,!has([ryb],'mc-rybelsus-use',{age}));
check('typed Rybelsus name alone cannot borrow product-specific advice',!has([med('A10BJ06',{name:'Rybelsus tab 4 mg'})],'mc-rybelsus-use'));
const fakeWegovy={...rybelsus,id:'fiction-oral-wegovy',name:'Wegovy tablett',form:'Tablett'},fakeIdx=S.index([...catalog.meds,fakeWegovy]);
check('other oral semaglutide never inherits Rybelsus formulation advice',!M.findings([med('A10BJ06',{...fakeWegovy,catalogId:fakeWegovy.id})],{age:50},[],fakeIdx).some(f=>f.rule==='mc-rybelsus-use'));
check('Rybelsus wrong catalog form excluded',!M.findings([ryb],{age:50},[],S.index([{...rybelsus,form:'Injeksjonsvæske'}])).some(f=>f.rule==='mc-rybelsus-use'));
for(const atc of ['A10BA02','A10BH01','A10BH05','A10BK01','A10BX02'])check('non-SU does not get SU-specific hypoglycemia prompt '+atc,!has([med(atc)],'mc-su-hypoglycemia'));
for(const atc of ['A10BJ02','A10BJ05','A10BX16','A10AE04'])check('semaglutide-specific advice not borrowed '+atc,!has([med(atc,{form:'Injeksjonsvæske'})],'mc-semaglutide-injection'));
check('tirzepatide advice excludes semaglutide',!has([med('A10BJ06',{form:'Injeksjonsvæske'})],'mc-tirzepatide-use'));
check('pioglitazone advice excludes metformin',!has([med('A10BA02')],'mc-pioglitazone-monitor'));
for(const atc of ['C03DA01','C03DA04','C03CA01'])check('finerenone-specific advice not borrowed '+atc,!has([med(atc)],'mc-finerenone-monitor'));
for(const [atc,id] of [['A10BG03','mc-pioglitazone-monitor']]){
 const combo=catalog.meds.find(p=>p.ingredientIds?.length>1&&S.codes({...p,catalogId:p.id},idx).includes(atc));assert.ok(combo,id+' FEST combination exists');
 check('verified diabetic combination expands ingredient '+id,has([med(combo.atc,{...combo,catalogId:combo.id})],id));
}
const glimepiride=catalog.meds.find(p=>p.atc==='A10BB12'&&p.ingredientIds?.length===1),metformin=catalog.meds.find(p=>p.atc==='A10BA02'&&p.ingredientIds?.length===1);
const suCombo={id:'fiction-su-combo',name:'Fiktiv kombinasjon',atc:'A10BD02',form:'Tablett',ingredientIds:[...glimepiride.ingredientIds,...metformin.ingredientIds]},suIdx=S.index([...catalog.meds,suCombo]);
check('synthetic catalog-verified SU combination expands ingredients',M.findings([med('A10BD02',{catalogId:suCombo.id})],{age:50},[],suIdx).some(f=>f.rule==='mc-su-hypoglycemia'));
check('unknown combination does not imply SU from broad ATC',!has([med('A10BD02')],'mc-su-hypoglycemia'));
for(const [atc,id,form] of [['A10BB12','mc-su-hypoglycemia','Injeksjonsvæske'],['A10BG03','mc-pioglitazone-monitor','Injeksjonsvæske'],['C03DA05','mc-finerenone-monitor','Injeksjonsvæske'],['A10BJ06','mc-semaglutide-injection','Tablett'],['A10BX16','mc-tirzepatide-use','Tablett']])check('oral and injectable advice separated '+id,!has([med(atc,{form})],id));
check('Norwegian metformin B12 source replaces foreign-first link',M.sources.mcMetformin[1]==='https://produktinformasjon.legemiddelsok.no/preparatomtaler/0000-05204.pdf');

for(const [id,others] of [
 ['mc-arni-monitor',['C09CA03','C09AA02','C09DA03','C09DB01']],
 ['mc-eplerenone-monitor',['C03DA01','C03DA05','C03CA01','C03DB01']],
 ['mc-ivabradine-monitor',['C07AB02','C01AA05','C08DA01','C08CA01']]
])for(const atc of others)check('HF control excludes neighbouring drug '+id+atc,!has([med(atc)],id));
for(const [atc,id] of [['C09DX04','mc-arni-monitor'],['C03DA04','mc-eplerenone-monitor'],['C01EB17','mc-ivabradine-monitor']]){
 for(const form of ['Injeksjonsvæske','Vaginaltablett'])check('HF control excludes wrong route '+id+form,!has([med(atc,{form})],id));
 check('known adult boundary '+id,has([med(atc)],id,{age:18}));
 check('diagnosis without matching drug cannot trigger '+id,!has([med('C08CA01')],id,{},[dx('I50.9'),dx('I48.9')]));
}
const hfMeds=[med('C09DX04'),med('C03DA04'),med('C01EB17')],hfBefore=JSON.stringify(hfMeds);
hits(hfMeds);check('HF controls leave medicines and dosing unchanged',JSON.stringify(hfMeds)===hfBefore);

const plateletChecks=newChecks.filter(([atc])=>atc.startsWith('B01AC'));
for(const [atc,id] of plateletChecks){
 for(const other of ['B01AF02','B01AA03','N02BA01','C08CA01',...plateletChecks.map(x=>x[0]).filter(x=>x!==atc)])check('platelet specificity '+id+other,!has([med(other)],id));
 for(const form of ['Injeksjonsvæske','Vaginaltablett','Rektalkapsel'])check('platelet oral form '+id+form,!has([med(atc,{form})],id));
 check('platelet adult boundary '+id,has([med(atc)],id,{age:18}));
 check('diagnosis without medicine does not imply platelet treatment '+id,!has([med('C08CA01')],id,{},[dx('I25.9'),dx('I63.9')]));
}
for(const name of ['Dolviran','Kodimagnyl']){
 const p=catalog.meds.find(x=>x.name.startsWith(name)&&x.atc==='N02AJ07');assert.ok(p,name+' real analgesic combination');
 const m=med(p.atc,{...p,catalogId:p.id});
 check('ASA constituent found in analgesic fixture '+name,S.codes(m,idx).includes('B01AC06'));
 check('analgesic ASA combination excluded from platelet review '+name,!has([m],'mc-asa-platelet'));
}
const diprasorin=catalog.meds.find(p=>p.name.startsWith('Diprasorin')&&p.atc==='B01AC30');assert.ok(diprasorin);
const dipCombo=med(diprasorin.atc,{...diprasorin,catalogId:diprasorin.id});
for(const id of ['mc-asa-platelet','mc-dipyridamole-review']){
 check('verified ASA/dipyridamole combination '+id,has([dipCombo],id));
 check('unknown combination does not imply ingredients '+id,!has([{...dipCombo,catalogId:''}],id));
}
const plateletMeds=plateletChecks.map(([atc])=>med(atc)),plateletBefore=JSON.stringify(plateletMeds);
hits(plateletMeds);check('platelet checks leave medicines and dose unchanged',JSON.stringify(plateletMeds)===plateletBefore);

for(const form of ['','Ukjent','Tablett','Depottablett','Depotplaster','Rektalsalve','Infusjonsvæske','Konsentrat til infusjonsvæske, oppløsning','Inhalasjonsspray','Nesespray'])check('GTN does not borrow sublingual advice '+form,!has([med('C01DA02',{form})],'mc-gtn-use'));
for(const p of catalog.meds.filter(p=>p.atc==='C01DA02')){
 const m=med(p.atc,{...p,catalogId:p.id}),expected=['Sublingvalspray','Sublingvaltablett'].includes(p.form);
 check('all actual FEST GTN forms '+p.name,has([m],'mc-gtn-use')===expected);
}
for(const atc of ['C01DA02','C01DA08','C01DX16','C08CA01'])check('ISMN specific '+atc,!has([med(atc)],'mc-ismn-use'));
for(const atc of ['C01DA14','C01DA08','C01DX16','G04BE03'])check('GTN specific '+atc,!has([med(atc,{form:'Sublingvaltablett'})],'mc-gtn-use'));
check('GTN as-needed use included',has([med('C01DA02',{form:'Sublingvalspray',schedule:'Ved behov',actualDose:'1 vb'})],'mc-gtn-use'));
check('GTN not using excluded',!has([med('C01DA02',{form:'Sublingvalspray',schedule:'Bruker ikke'})],'mc-gtn-use'));
check('GTN unknown form cannot borrow from name',!has([med('C01DA02',{form:'',name:'Nitrolingual spray'})],'mc-gtn-use'));
check('sublingual tablet matches narrow form',has([med('C01DA02',{form:'Resoriblett'})],'mc-gtn-use'));

for(const [id,others] of [
 ['mc-loop-monitor',['C03DA01','C03DA04','C03AA03','C03BA11','C03CA04']],
 ['mc-hctz-monitor',['C03CA01','C03DA01','C03BA11','C03BA08','C03AA01']],
 ['mc-carvedilol-monitor',['C07AG01','C07AB02','C07AA07','C08CA01']]
])for(const atc of others)check('diuretic/carvedilol excludes neighbour '+id+atc,!has([med(atc)],id));
for(const [atc,id] of [['C03CA01','mc-loop-monitor'],['C03CA02','mc-loop-monitor'],['C03AA03','mc-hctz-monitor'],['C07AG02','mc-carvedilol-monitor']]){
 for(const form of ['Injeksjonsvæske','Mikstur, suspensjon','Dråper, oppløsning','Vaginaltablett','Rektaltablett'])check('known oral solid scope '+atc+form,!has([med(atc,{form})],id));
 check('PRN diuretic remains a review '+atc,has([med(atc,{schedule:'Ved behov',actualDose:'1 vb'})],id));
}
for(const prefix of ['C09DA','C03EA']){
 const p=catalog.meds.find(p=>p.atc.startsWith(prefix)&&p.ingredientIds?.length>1&&S.codes({...p,catalogId:p.id},idx).includes('C03AA03'));assert.ok(p,'verified HCT combination '+prefix);
 check('HCT combination receives electrolyte control '+prefix,has([med(p.atc,{...p,catalogId:p.id})],'mc-hctz-monitor'));
 check('unknown combination does not infer HCT '+prefix,!has([med(p.atc)],'mc-hctz-monitor'));
 check('wrong combination identity cannot borrow HCT '+prefix,!has([med('C08CA01',{catalogId:p.id})],'mc-hctz-monitor'));
}
check('fluid control does not replace triple warning',has([med('C09AA05'),med('M01AE01'),med('C03CA01')],'mc-loop-monitor')&&has([med('C09AA05'),med('M01AE01'),med('C03CA01')],'mc-triple-renal'));

const lipidChecks=newChecks.filter(([atc])=>['C10AX09','C10AX15','C10AX13','C10AX14','C10AX16','C10AB05','C10AC04'].includes(atc));
for(const [atc,id,form='Tablett'] of lipidChecks){
 for(const other of ['C10AA05','C10AX06','C10AB04','C10AC01',...lipidChecks.filter(c=>c[1]!==id).map(c=>c[0])])check('lipid-specific advice not borrowed '+id+other,!has([med(other,{form})],id));
 for(const wrong of ['Infusjonsvæske','Injeksjons-/infusjonsvæske','Mikstur','Vaginaltablett','Rektalkapsel',...(id==='mc-pcsk9-antibody-use'||id==='mc-inclisiran-use'?['Tablett','Pulver til injeksjonsvæske']:['Injeksjonsvæske'])])check('lipid form exclusion '+id+wrong,!has([med(atc,{form:wrong})],id));
}
const ezCombo=catalog.meds.find(p=>p.atc==='C10BA02'&&p.ingredientIds?.length>1&&S.codes({...p,catalogId:p.id},idx).includes('C10AX09'));assert.ok(ezCombo);
const ezMed=med(ezCombo.atc,{...ezCombo,catalogId:ezCombo.id});
check('verified ezetimibe/statin combination keeps both controls',has([ezMed],'mc-ezetimibe-review')&&has([ezMed],'mc-statin-monitor'));
check('unknown combination cannot infer ezetimibe',!has([med('C10BA02')],'mc-ezetimibe-review'));
check('unknown bempedoic combination cannot infer ingredients',!has([med('C10BA10')],'mc-bempedoic-review'));
for(const [brand,id,other] of [['Omacor','mc-omacor-review','mc-vazkepa-review'],['Vazkepa','mc-vazkepa-review','mc-omacor-review']]){
 const p=catalog.meds.find(p=>p.name.startsWith(brand+' ')&&p.atc==='C10AX06');assert.ok(p);const m=med(p.atc,{...p,catalogId:p.id});
 check('verified omega product matches '+brand,has([m],id));check('shared ATC cannot borrow other omega advice '+brand,!has([m],other));
 for(const extra of [{catalogId:''},{catalogId:'unknown'},{atc:'C10AX09'},{status:'Pausert'},{status:'Seponert'},{actualDose:'0'},{actualDose:'S'},{schedule:'Bruker ikke'}])check('omega identity/use exclusion '+brand+JSON.stringify(extra),!has([{...m,...extra}],id));
 for(const age of ['',17,121])check('omega adult required '+brand+age,!has([m],id,{age}));
 check('typed omega brand is not product identity '+brand,!has([med(p.atc,{name:p.name,form:p.form})],id));
 for(const form of ['', 'Ukjent','Infusjonsvæske','Mikstur','Vaginalkapsel'])check('omega form exclusion '+brand+form,!M.findings([m],{age:50},[],S.index([{...p,form}])).some(f=>f.rule===id));
 const fake={...p,id:'fiction-supplement',name:'Fiskeolje kapsel'};
 check('same ATC supplement does not borrow omega prescription advice '+brand,!M.findings([med(fake.atc,{...fake,catalogId:fake.id})],{age:50},[],S.index([fake])).some(f=>f.rule===id));
}
check('inclisiran source context rejects infusion',!M.matchesSource(M.rules.find(r=>r.id==='mc-inclisiran-use'),med('C10AX16',{form:'Infusjonsvæske'}),idx));
check('bempedoic breastfeeding conflict points to current SPC',M.rules.find(r=>r.id==='mc-bempedoic-review').refs.includes('mcNilemdo')&&!M.rules.find(r=>r.id==='mc-bempedoic-review').advice.includes('kontraindisert ved amming'));
for(const [atc,id,other] of [['V03AE09','mc-patiromer-review','V03AE10'],['V03AE10','mc-zirconium-review','V03AE09']]){
 for(const form of ['Tablett','Kapsel','Mikstur','Pulver','Pulver til infusjonsvæske','Pulver til mikstur/rektalvæske, suspensjon','Injeksjonsvæske'])check('binder excludes unverified form '+id+form,!has([med(atc,{form})],id));
 for(const neighbour of [other,'V03AE01','V03AE02','A12BA01','C03DA01'])check('binder-specific advice not borrowed '+id+neighbour,!has([med(neighbour,{form:'Pulver til mikstur, suspensjon'})],id));
 const p=catalog.meds.find(p=>p.atc===atc),m=med(atc,{...p,catalogId:p.id});
 check('binder stays a control with potassium in range '+id,has([m],id,{potassium:'4.2'}));
 check('binder source rejects rectal powder '+id,!M.matchesSource(M.rules.find(r=>r.id===id),med(atc,{form:'Pulver til rektalvæske'}),idx));
 const saved=JSON.stringify(m);hits([m],{potassium:'6.1'});check('binder never mutates dose/use '+id,JSON.stringify(m)===saved);
}
check('metformin B12 review',has([med('A10BA02')],'mc-metformin-b12'));
for(const age of ['',17,'NaN',-1,121])check('no implicit adult '+age,hits([med('A10BA02')],{age}).length===0);
for(const extra of [{status:'Pausert'},{status:'Seponert'},{actualDose:'0'},{actualDose:'S'},{schedule:'Bruker ikke'}])check('inactive excluded '+JSON.stringify(extra),hits([med('A10BA02',extra)]).length===0);
check('unrelated medicine has no general alert',hits([med('C08CA01')]).length===0);
check('PPI short course excluded',!has([med('A02BC01',{durationWeeks:'4'})],'mc-ppi-review'));
check('PPI 13-week review threshold',has([med('A02BC01',{durationWeeks:'13'})],'mc-ppi-review'));
check('PPI unknown duration requests clarification',has([med('A02BC01')],'mc-ppi-review'));
check('PPI PRN excluded',!has([med('A02BC01',{schedule:'Ved behov'})],'mc-ppi-review'));
const mtx=med('L04AX03',{actualDose:'6u man'});
check('weekly inflammatory MTX without folate',has([mtx],'mc-mtx-folate'));
check('folic acid suppresses missing folate prompt',!has([mtx,med('B03BB01')],'mc-mtx-folate'));
check('folinic acid requires review rather than falsely missing',!has([mtx,med('V03AF03')],'mc-mtx-folate'));
check('stopped folate not current prophylaxis',has([mtx,med('B03BB01',{status:'Seponert'})],'mc-mtx-folate'));
check('daily MTX is interval prompt, not assumed correct weekly treatment',!has([med('L04AX03')],'mc-mtx-folate')&&has([med('L04AX03')],'mc-mtx-monitor'));
check('oncology weekly regimen does not borrow folate plan',!has([med('L01BA01',{actualDose:'1u man'})],'mc-mtx-folate'));
check('coded inflammatory indication on old MTX ATC is recognised',has([med('L01BA01',{actualDose:'1u man',diagnosisSystem:'ICD-10',diagnosisCode:'M05.9'})],'mc-mtx-folate'));
check('patient RA alone cannot redefine cancer treatment',!has([med('L01BA01',{actualDose:'1u man'})],'mc-mtx-folate',{},[dx('M05.9')]));
check('regular opioid no laxative',has([med('N02AA01')],'mc-opioid-bowel'));
check('transdermal fentanyl included',has([med('N02AB03',{form:'Depotplaster'})],'mc-opioid-bowel'));
check('PRN opioid excluded',!has([med('N02AA01',{schedule:'Ved behov'})],'mc-opioid-bowel'));
check('PRN dose despite Fast excluded',!has([med('N02AA01',{actualDose:'1 vb'})],'mc-opioid-bowel'));
check('current laxative suppresses missing prompt',!has([med('N02AA01'),med('A06AD15')],'mc-opioid-bowel'));
check('diarrhea/ileus context suppresses automatic prophylaxis prompt',!has([med('N02AA01')],'mc-opioid-bowel',{},[dx('R19.7')]));
check('young low risk NSAID excluded',!has([med('M01AE01')],'mc-nsaid-gastro'));
check('older NSAID flagged',has([med('M01AE01')],'mc-nsaid-gastro',{age:65}));
check('NSAID with anticoagulant flagged',has([med('M01AE01'),med('B01AF02')],'mc-nsaid-gastro'));
check('PPI protects against missing protection claim',!has([med('M01AE01'),med('A02BC01')],'mc-nsaid-gastro',{age:75}));
check('topical NSAID excluded',!has([med('M02AA13',{form:'Gel'})],'mc-nsaid-gastro',{age:75}));
check('long oral steroid bone review',has([med('H02AB06',{durationWeeks:'14'})],'mc-steroid-bone'));
for(const extra of [{durationWeeks:''},{durationWeeks:'4'},{durationWeeks:'13'},{durationWeeks:'14',form:'Injeksjonsvæske, suspensjon'}])check('no assumed prolonged systemic steroid '+JSON.stringify(extra),!has([med('H02AB06',extra)],'mc-steroid-bone'));
check('three groups needed for renal combination',!has([med('C09AA05'),med('M01AE01')],'mc-triple-renal'));
check('triple combination marks all three',hits([med('C09AA05'),med('M01AE01'),med('C03CA01')]).some(f=>f.rule==='mc-triple-renal'&&f.kind==='triple'&&f.medIds.length===3));
check('stopped NSAID excludes triple',!has([med('C09AA05'),med('M01AE01',{status:'Seponert'}),med('C03CA01')],'mc-triple-renal'));
for(const [atc,id] of [['N05AN01','mc-lithium-monitor'],['C01BD01','mc-amiodarone-monitor'],['B01AF02','mc-doac-monitor'],['C09CA06','mc-raas-monitor'],['C03DA01','mc-spironolactone-monitor']])check('specific monitoring '+atc,has([med(atc)],id));
check('acute amiodarone injection not long-term prompt',!has([med('C01BD01',{form:'Injeksjonsvæske'})],'mc-amiodarone-monitor'));
const combo=catalog.meds.find(p=>p.atc.startsWith('A10BD')&&p.ingredientIds?.length>1&&S.codes({...p,catalogId:p.id},idx).includes('A10BA02'));assert.ok(combo);
check('FEST combination recognises metformin',has([{...combo,catalogId:combo.id}],'mc-metformin-b12'));
check('mismatched catalog ID cannot borrow metformin',!has([{...combo,atc:'C08CA01',catalogId:combo.id}],'mc-metformin-b12'));
check('all references defined and HTTPS',M.rules.every(r=>r.refs.length&&r.refs.every(id=>M.sources[id]&&M.sources[id][1].startsWith('https://'))));
check('unique rule IDs',new Set(M.rules.map(r=>r.id)).size===M.rules.length);
check('never mutate medicine or patient fields',(()=>{const ms=[mtx],p={age:'60'},d=[dx('M05.9')],before=JSON.stringify([ms,p,d]);M.findings(ms,p,d,idx);return before===JSON.stringify([ms,p,d]);})());

const DATA=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8'));DATA.catalog=catalog;DATA.clinical=JSON.parse(fs.readFileSync(__dirname+'/clinical-rules.json','utf8'));DATA.natural=JSON.parse(fs.readFileSync(__dirname+'/natural-products.json','utf8'));DATA.older.translations={...JSON.parse(fs.readFileSync(__dirname+'/start-nb.json','utf8')),...JSON.parse(fs.readFileSync(__dirname+'/stopp-nb.json','utf8'))};DATA.older.parameters=JSON.parse(fs.readFileSync(__dirname+'/criteria-parameters.json','utf8'));
const context={DATA,URL,URLSearchParams,console,crypto:require('node:crypto').webcrypto,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},location:{href:'http://localhost/?private=secret#private',search:''},localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:{dataset:{}}},window:{addEventListener(){}}};vm.createContext(context);let app=JSON.parse(fs.readFileSync(__dirname+'/app-files.json','utf8')).map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');vm.runInContext(app.slice(0,app.lastIndexOf("if(resourceOnly){page='library'")),context);context.IMMCalc=context.window.IMMCalc;context.IMMDose=context.window.IMMDose;const run=s=>vm.runInContext(s,context);
run(`state=blank();state.profile.age='50';var p=DATA.catalog.meds.find(x=>x.atc==='A10BA02'),m={...p,id:'synthetic',catalogId:p.id,actualUses:{patient:{dose:'1x1'}}};state.meds=[m];`);
check('distinct circular icon, not triangle',run(`medicineCheckSymbol().includes('<circle')&&!medicineCheckSymbol().includes('polygon')&&medicineCheckSymbol()!==interactionSymbol(2)`));
check('one category button, source opens new tab',run(`lrpSignalFlags(m).split('Legemiddelkontroll</span>').length===2&&lrpSignalFlags(m).includes('target="_blank"')`));
check('no private query, age, diagnosis or dose exported',run(`(()=>{const u=new URL(lrpSignalUrl(m,lrpSignalFindings()));return [...u.searchParams.keys()].every(k=>['tool','scope','lrpSignal','catalog','atc'].includes(k))&&!u.href.includes('secret')&&!u.hash;})()`));
check('click opens exact clinical source plus SPC',run(`queryParams.set('lrpSignal','mc-metformin-b12');sourceContext={catalogId:p.id,atc:p.atc};lrpSignalSourcePanel().includes(window.IMMMedicineChecks.sources.mcMetformin[1])&&lrpSignalSourcePanel().includes(p.spc)`));
check('metformin panel excludes the general help block',run(`!lrpSignalSourcePanel().includes('Hva undersøkes?')&&!lrpSignalSourcePanel().includes('Mulig dobbeltbehandling:')`));
check('other control categories also exclude the general help block',run(`queryParams.set('lrpSignal','mc-ppi-review,mc-mtx-folate,lab-high-k-raas');sourceContext={atc:'A02BC01'};!lrpSignalSourcePanel().includes('Hva undersøkes?')`));
check('general explanations remain in their Help categories',run(`(()=>{let html='';modal=(t,b)=>html=b;showHelp();return html.includes('Dobbeltbehandling, prøvesvar og legemiddel–sykdom')&&html.includes('Respirasjonsrisiko og legemiddeloverforbrukshodepine')&&html.includes('Legemiddelkontroll og sjekklister');})()`));
run(`queryParams.set('lrpSignal','mc-metformin-b12')`);
check('changing selected drug invalidates old prompt',run(`sourceContext={atc:'C08CA01'};lrpSignalSourcePanel().includes('passer ikke')`));
check('Help and review guide render without downloads',run(`(()=>{let html='';modal=(t,b)=>html=b;showHelp();return html.includes('Legemiddelkontroll')&&html.includes('PINCER')&&html.includes('mc-metformin')===false&&!medicineReviewGuide().includes('download');})()`));
check('guide shares existing source routing',run(`practicalSupport().includes('Kort sjekkliste')&&practicalSupport().includes('tool=sources')`));
const triple=[med('C09AA05'),med('M01AE01'),med('C03CA01')];
check('unknown age and eGFR do not hide combination',has(triple,'mc-triple-renal',{age:''}));
check('topical drug cannot complete systemic trio',!has([triple[0],{...triple[1],form:'Gel'},triple[2]],'mc-triple-renal'));
check('COX2 inhibitor is a systemic NSAID',has([triple[0],med('M01AH01'),triple[2]],'mc-triple-renal'));
check('low-dose aspirin is not systemic NSAID for this rule',!has([triple[0],med('B01AC06'),triple[2]],'mc-triple-renal'));
check('PRN NSAID remains a possible simultaneous exposure',has([triple[0],med('M01AE01',{schedule:'Ved behov'}),triple[2]],'mc-triple-renal'));
check('unrelated drug not marked by triple',!hits([...triple,med('C08CA01')]).find(f=>f.kind==='triple').medIds.includes('C08CA01'));
const comboRaas=catalog.meds.find(p=>p.ingredientIds?.length>1&&S.codes({...p,catalogId:p.id},idx).some(c=>c.startsWith('C09AA')||c.startsWith('C09CA'))&&S.codes({...p,catalogId:p.id},idx).some(c=>c.startsWith('C03')));
assert.ok(comboRaas);check('two products containing the three groups count',has([{...comboRaas,id:'combo',catalogId:comboRaas.id},med('M01AE01')],'mc-triple-renal'));
check('own triple symbol and Help explanation',run(`(()=>{let h='';modal=(t,b)=>h=b;showHelp();return h.includes('Triple whammy')&&lrpSignalSymbol('triple').includes('<circle')&&lrpSignalSymbol('triple')!==medicineCheckSymbol();})()`));
const betulacProduct=catalog.meds.find(p=>p.id==='ID_91FE6159-6BDB-4427-ACE7-009CF013E872');assert.ok(betulacProduct);
const betulac=med('',{...betulacProduct,catalogId:betulacProduct.id,id:'betulac'}),opioid=med('N02AA01');
check('FEST oral Betulac recognised without assigning ATC',!has([opioid,betulac],'mc-opioid-bowel')&&betulac.atc==='');
const duphalacProduct=catalog.meds.find(p=>p.id==='ID_625B965E-C295-498A-8DF4-217BD7463105');assert.ok(duphalacProduct);
check('Duphalac still suppresses omission',!has([opioid,{...duphalacProduct,catalogId:duphalacProduct.id}],'mc-opioid-bowel'));
for(const extra of [{status:'Pausert'},{status:'Seponert'},{actualDose:'0'},{actualDose:'S'},{schedule:'Bruker ikke'}])check('inactive Betulac is not current laxative '+JSON.stringify(extra),has([opioid,{...betulac,...extra}],'mc-opioid-bowel'));
check('a name alone cannot confirm laxative content',has([opioid,med('',{name:'Betulac',ingredients:['Laktulose']})],'mc-opioid-bowel'));
check('mismatched product cannot borrow lactulose',has([opioid,{...betulac,atc:'C08CA01'}],'mc-opioid-bowel'));
check('unrelated supplement does not suppress warning',!M.isLaxative({...betulac,catalogId:'not-in-catalog'},idx));
context.betulacTest=betulac;context.opioidTest=opioid;
run(`state=blank();state.profile.age='78';state.profile.endOfLife='no';state.meds=[opioidTest,betulacTest];`);
check('STOPP L2 excluded when Betulac registered',run(`criterionKnownChecks(olderCriteria.get('STOPP-L2'),state.meds[0]).some(c=>c.label==='Ingen laksantia registrert'&&c.pass===false)`));
check('START identifies Betulac as existing treatment',run(`startPanel().includes('Registrert innen den brede legemiddelgruppen: Betulac')`));
check('removing Betulac updates all three checks',run(`state.meds.pop();registeredLaxatives().length===0&&criterionKnownChecks(olderCriteria.get('STOPP-L2'),state.meds[0]).every(c=>c.pass===true)&&lrpSignalFindings().some(f=>f.rule==='mc-opioid-bowel')`));

for(const [brand,atc,forms,id] of anemiaProducts){
 const product=catalog.meds.find(p=>p.name.startsWith(brand+' ')&&p.atc===atc&&p.form===forms[0]);context.anemiaFixture=med(atc,{...product,catalogId:product.id});context.anemiaRuleId=id;
 check('anemia actual URL opens correct source panel '+brand,run(`(()=>{const u=new URL(lrpSignalUrl(anemiaFixture,[{rule:anemiaRuleId,kind:'medicine',medIds:[anemiaFixture.id]}]));queryParams.set('lrpSignal',u.searchParams.get('lrpSignal'));sourceContext={catalogId:u.searchParams.get('catalog'),atc:u.searchParams.get('atc')};return lrpSignalSourcePanel().includes('lrp-signal-card')&&!lrpSignalSourcePanel().includes('passer ikke')&&[...u.searchParams.keys()].every(k=>['tool','scope','lrpSignal','catalog','atc'].includes(k));})()`));
}
check('typed B03AC does not export broad ATC as verified product',run(`!new URL(lrpSignalUrl({atc:'B03AC',catalogId:'unknown'},[])).searchParams.has('atc')`));
check('wrong ATC cannot borrow verified IV-iron source',run(`queryParams.set('lrpSignal','mc-ferinject-review');sourceContext={catalogId:DATA.catalog.meds.find(p=>p.name.startsWith('Ferinject ')).id,atc:'B03XA05'};lrpSignalSourcePanel().includes('passer ikke')`));
for(const [brand,atc,forms,id] of ckdMbdProducts){
 const product=catalog.meds.find(p=>p.name.startsWith(brand+' ')&&p.atc===atc&&p.form===forms[0]);context.ckdMbdFixture=med(atc,{...product,catalogId:product.id});context.ckdMbdRuleId=id;
 check('ckdMbd actual URL opens correct source panel '+brand,run(`(()=>{const u=new URL(lrpSignalUrl(ckdMbdFixture,[{rule:ckdMbdRuleId,kind:'medicine',medIds:[ckdMbdFixture.id]}]));queryParams.set('lrpSignal',u.searchParams.get('lrpSignal'));sourceContext={catalogId:u.searchParams.get('catalog'),atc:u.searchParams.get('atc')};return lrpSignalSourcePanel().includes('lrp-signal-card')&&!lrpSignalSourcePanel().includes('passer ikke')&&[...u.searchParams.keys()].every(k=>['tool','scope','lrpSignal','catalog','atc'].includes(k));})()`));
}
for(const [brand,atc,forms,id] of ssriProducts){
 const product=catalog.meds.find(p=>p.name.startsWith(brand+' ')&&p.atc===atc&&p.form===forms[0]);context.ssriFixture=med(atc,{...product,catalogId:product.id});context.ssriRuleId=id;
 check('ssri actual URL opens correct source panel '+brand,run(`(()=>{const u=new URL(lrpSignalUrl(ssriFixture,[{rule:ssriRuleId,kind:'medicine',medIds:[ssriFixture.id]}]));queryParams.set('lrpSignal',u.searchParams.get('lrpSignal'));sourceContext={catalogId:u.searchParams.get('catalog'),atc:u.searchParams.get('atc')};return lrpSignalSourcePanel().includes('lrp-signal-card')&&!lrpSignalSourcePanel().includes('passer ikke')&&[...u.searchParams.keys()].every(k=>['tool','scope','lrpSignal','catalog','atc'].includes(k));})()`));
}
for(const [brand,atc,forms,id] of adProducts){
 const product=catalog.meds.find(p=>p.name.startsWith(brand+' ')&&p.atc===atc&&p.form===forms[0]);context.adFixture=med(atc,{...product,catalogId:product.id});context.adRuleId=id;
 check('ad actual URL opens correct source panel '+brand,run(`(()=>{const u=new URL(lrpSignalUrl(adFixture,[{rule:adRuleId,kind:'medicine',medIds:[adFixture.id]}]));queryParams.set('lrpSignal',u.searchParams.get('lrpSignal'));sourceContext={catalogId:u.searchParams.get('catalog'),atc:u.searchParams.get('atc')};return lrpSignalSourcePanel().includes('lrp-signal-card')&&!lrpSignalSourcePanel().includes('passer ikke')&&[...u.searchParams.keys()].every(k=>['tool','scope','lrpSignal','catalog','atc'].includes(k));})()`));
}

// Exact catalog identity is independent of the patient's use. Only findings need both.
const followUpProducts=[
 ["Buspirone Orion","N05BE01",["Tablett"],"mc-buspirone-followup","mcProductbuspirone"],
 ["Atarax","N05BB01",["Tablett, filmdrasjert"],"mc-atarax-followup","mcProductatarax"],
 ["Lyrica","N02BF02",["Kapsel, hard"],"mc-lyrica-followup","mcProductlyrica"],
 ["Sobril","N05BA04",["Tablett"],"mc-sobril-followup","mcProductsobril"],
 ["Seroquel","N05AH04",["Tablett, filmdrasjert"],"mc-seroquel-followup","mcProductseroquel"],
 ["Haldol","N05AD01",["Tablett"],"mc-haldol-followup","mcProducthaldol"],
 ["Abilify","N05AX12",["Tablett"],"mc-abilify-followup","mcProductabilify"],
 ["Risperdal","N05AX08",["Tablett, filmdrasjert"],"mc-risperdal-followup","mcProductrisperdal"],
 ["Imovane","N05CF01",["Tablett, filmdrasjert"],"mc-imovane-followup","mcProductimovane"],
 ["Stilnoct","N05CF02",["Tablett, filmdrasjert"],"mc-stilnoct-followup","mcProductstilnoct"],
 ["Campral","N07BB03",["Enterotablett"],"mc-campral-followup","mcProductcampral"],
 ["Antabus","N07BB01",["Brusetablett"],"mc-antabus-followup","mcProductantabus"],
 ["Sarotex","N06AA09",["Tablett, filmdrasjert"],"mc-sarotex-followup","mcProductsarotex"],
 ["Napren-E","M01AE02",["Enterotablett"],"mc-napren-followup","mcProductnapren"],
 ["Allopurinol Orion","M04AA01",["Tablett"],"mc-allopurinol-followup","mcProductallopurinol"],
 ["Plaquenil","P01BA02",["Tablett, filmdrasjert"],"mc-plaquenil-followup","mcProductplaquenil"],
 ["Imigran","N02CC01",["Tablett, filmdrasjert","Tablett"],"mc-imigran-followup","mcProductimigran"],
 ["OxyNorm","N02AA05",["Kapsel, hard"],"mc-oxynorm-followup","mcProductoxynorm"],
 ["Klexane","B01AB05",["Injeksjonsvæske, oppløsning"],"mc-klexane-followup","mcProductklexane"],
 ["Betmiga","G04BD12",["Depottablett"],"mc-betmiga-followup","mcProductbetmiga"],
 ["Vesicare","G04BD08",["Tablett, filmdrasjert"],"mc-vesicare-followup","mcProductvesicare"],
 ["Proscar","G04CB01",["Tablett, filmdrasjert"],"mc-proscar-followup","mcProductproscar"],
 ["Vancomycin MIP","J01XA01",["Pulver til infusjonsvæske, oppløsning"],"mc-vancomycin-followup","mcProductvancomycin"],
 ["Dalacin","J01FF01",["Kapsel, hard"],"mc-dalacin-followup","mcProductdalacin"],
 ["Meropenem Fresenius Kabi","J01DH02",["Pulver til injeksjons-/infusjonsvæske, oppløsning"],"mc-meropenem-followup","mcProductmeropenem"],
 ["Furadantin","J01XE01",["Tablett"],"mc-furadantin-followup","mcProductfuradantin"],
 ["Montelukast Teva","R03DC03",["Tablett, filmdrasjert"],"mc-montelukast-followup","mcProductmontelukast"],
 ["Daxas","R03DX07",["Tablett","Tablett, filmdrasjert"],"mc-daxas-followup","mcProductdaxas"],
 ["Prolia","M05BX04",["Injeksjonsvæske, oppløsning i ferdigfylt sprøyte"],"mc-prolia-followup","mcProductprolia"],
 ["Behepan","B03BA01",["Tablett, filmdrasjert"],"mc-behepan-followup","mcProductbehepan"],
 ["Imodium","A07DA03",["Tablett, filmdrasjert"],"mc-imodium-followup","mcProductimodium"],
 ["Lamictal","N03AX09",["Tyggetablett/dispergerbar tablett"],"mc-lamictal-followup","mcProductlamictal"]
];
check('all new products tested',M.rules.filter(r=>r.verifiedUse).length===followUpProducts.length);
for(const [brand,atc,forms,id,ref] of followUpProducts){
 const r=M.rules.find(r=>r.id===id);
 check('exact source '+brand,r.refs.includes(ref)&&M.sources[ref][0].endsWith('– '+brand)&&M.sources[ref][1].startsWith('https://www.felleskatalogen.no/medisin/'));
 for(const form of forms){
  const product=catalog.meds.find(p=>p.atc===atc&&p.brand===brand&&p.form===form&&p.ordinary&&p.spc&&!p.withdrawn);
  assert.ok(product,brand+' '+form);
  const item=med(atc,{...product,catalogId:product.id});
  const before=JSON.stringify(item);
  check('actual use, exact medicine '+brand,has([item],id,{age:18}));
  check('only one prompt per product '+brand,hits([item]).filter(f=>f.rule===id).length===1);
  check('same name typed cannot establish product '+brand,!has([med(atc,{name:product.name,form})],id));
  for(const age of ['','ukjent',17,121])check(brand+' age '+age,!has([item],id,{age}));
  for(const actualDose of ['','0','0+0','0 x 3','S','?','ukjent','dose ukjent','ikke i bruk','ikke startet','tar ikke','bruker ikke','pause','avventer','etter liste','eo'])
   check(brand+' unsupported use '+actualDose,!has([{...item,actualDose}],id));
  for(const patch of [{status:'Pausert'},{status:'Seponert'},{schedule:'Bruker ikke'},{atc:'C08CA01'},{catalogId:'missing'},{form:'Øyedråper'}])
   check(brand+' excludes '+JSON.stringify(patch),!has([{...item,...patch}],id));
  for(const patch of [{brand:brand+' Depot'},{brand:''},{ordinary:false},{withdrawn:true},{spc:''},{form:''},{form:'Øyedråper'},{form:'Ukjent'}]){
   const alt=S.index([{...product,...patch}]);
   check(brand+' catalog restriction '+JSON.stringify(patch),!M.matchesSource(r,item,alt)&&!M.findings([item],{age:'70'},[],alt).some(f=>f.rule===id));
  }
  check(brand+' source URL and privacy',(()=>{
   context.followUpFixture=item;context.followUpId=id;context.followUpUrl=M.sources[ref][1];
   return run(`(()=>{
    const u=new URL(lrpSignalUrl(followUpFixture,[{rule:followUpId,kind:'medicine',medIds:[followUpFixture.id]}]));
    queryParams.set('lrpSignal',u.searchParams.get('lrpSignal'));
    sourceContext={catalogId:u.searchParams.get('catalog'),atc:u.searchParams.get('atc')};
    return lrpSignalSourcePanel().includes(followUpUrl)&&[...u.searchParams.keys()].every(k=>['tool','scope','lrpSignal','catalog','atc'].includes(k));
   })()`);
  })());
  check('unchanged '+brand,JSON.stringify(item)===before);
 }
 for(const other of catalog.meds.filter(p=>p.atc===atc&&(p.brand!==brand||!forms.includes(p.form))))
  check(brand+' excludes '+other.name,!has([med(atc,{...other,catalogId:other.id})],id));
}
// CrCl method review: each supported product/form, no renal impairment required.
const crclRules=M.rules.filter(r=>r.renalMethod);
check('seven ingredients have specific method reviews',new Set(crclRules.flatMap(r=>r.atc)).size===7);
for(const r of crclRules){
 const products=catalog.meds.filter(p=>r.atc.includes(p.atc)&&r.forms.includes(p.form)&&(!r.brand||p.name.startsWith(r.brand+' ')));
 check('CrCl catalog coverage '+r.id,products.length>0);
 for(const p of products){const m=med(p.atc,{...p,catalogId:p.id});check('CrCl match '+p.name,has([m],r.id));}
 const p=products[0],m=med(p.atc,{...p,catalogId:p.id});
 for(const age of ['',17,121])check('CrCl adult context '+r.id+age,!has([m],r.id,{age}));
 for(const [key,value] of [['status','Pausert'],['status','Seponert'],['schedule','Bruker ikke'],['actualDose',''],['actualDose','0'],['actualDose','S'],['catalogId','unknown'],['atc','B01AC06']])check('CrCl exclusion '+r.id+key+value,!has([{...m,[key]:value}],r.id));
 check('CrCl no diagnosis or low-eGFR requirement '+r.id,has([m],r.id,{age:'50',egfr:'100'}));
 check('CrCl rule does not authorize calculation during AKI '+r.id,has([m],r.id,{age:'50',stability:'unstable'})&&r.advice.includes('standard-CrCl brukes ikke'));
 check('CrCl source panel validates product/form '+r.id,M.matchesSource(r,m,idx)&&!M.matchesSource(r,{...m,catalogId:'unknown'},idx));
 const wrong={...p,id:'wrong-crcl-'+r.id,form:'Øyedråper, oppløsning'},wrongIdx=S.index([wrong]);
 check('CrCl no local preparation '+r.id,!M.findings([med(p.atc,{...wrong,catalogId:wrong.id})],{age:'50'},[],wrongIdx).some(f=>f.rule===r.id));
 context.crclFixture=m;context.crclRuleId=r.id;
 check('CrCl real source URL and privacy '+r.id,run(`(()=>{const u=new URL(lrpSignalUrl(crclFixture,[{rule:crclRuleId,kind:'medicine',medIds:[crclFixture.id]}]));queryParams.set('lrpSignal',u.searchParams.get('lrpSignal'));sourceContext={catalogId:u.searchParams.get('catalog'),atc:u.searchParams.get('atc')};const h=lrpSignalSourcePanel();return h.includes('lrp-signal-card')&&!h.includes('passer ikke')&&h.includes('Ingen automatisk doseendring')&&[...u.searchParams.keys()].every(k=>['tool','scope','lrpSignal','catalog','atc'].includes(k));})()`));
}
for(const atc of ['B01AC06','B01AA03','C08CA01','J05AB01','J01GB01'])check('CrCl no class spillover '+atc,!hits([med(atc)]).some(f=>f.rule.startsWith('mc-crcl-')));
for(const brand of ['Pradaxa','Xarelto']){const p=catalog.meds.find(p=>p.name.startsWith(brand+' ')&&/Granulat/i.test(p.form));check('CrCl pediatric formulation excluded '+brand,!!p&&!hits([med(p.atc,{...p,catalogId:p.id})]).some(f=>f.rule.startsWith('mc-crcl-')));}
check('CrCl rules leave medication records untouched',(()=>{const p=catalog.meds.find(p=>p.atc==='B01AF02'),m=med(p.atc,{...p,catalogId:p.id}),before=JSON.stringify(m);hits([m]);return JSON.stringify(m)===before;})());
console.log('PASS: '+count+' medicine-specific matching, exclusion, combination, privacy and UI checks.');
