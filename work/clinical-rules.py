"""Reviewed ATC reminders and a separately labelled renal source index.
No dosing, stopping, or patient-specific treatment decisions. Refresh manually after evidence review.
"""
import json,re,html,unicodedata,csv,io,hashlib
from pathlib import Path
P=Path(__file__).parent
CAT=json.loads((P/'catalog/catalog.json').read_text(encoding='utf-8'))
RENAL='https://www.legemiddelhandboka.no/extended/spesielle-pasientgrupper/legemiddelbruk-og-dosering-ved-nedsatt-nyrefunksjon/dosering-ved-nedsatt-nyrefunksjon-alfabetisk-liste'
TAPER='https://www.legemiddelhandboka.no/forslag-til-nedtrapping-for-legemidler-som-bor-trappes-ned-gradvis-for-seponering'
KDIGO='https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf'
def norm(s):return ''.join(c for c in unicodedata.normalize('NFD',s.casefold().replace('ø','o').replace('æ','ae')) if unicodedata.category(c)!='Mn').strip()
rules=[]
def rule(kind,label,prefixes,source,detail):
 rules.append(dict(id=f'{kind}-{len(rules)+1}',kind=kind,label=label,atc=prefixes.split(),source=source,detail=detail,reviewed='2026-10-22'))
for label,codes in [
 ('Benzodiazepiner og Z-hypnotika','N05BA N05CD N05CF'),('Sederende antihistaminer','R06AD01 R06AD02 R06AA09'),
 ('Antipsykotika','N05AA N05AB N05AC N05AD N05AE N05AF N05AG N05AH N05AL N05AX'),
 ('Antidepressiva','N06A'),('Antiepileptika / gabapentinoider','N03A N02BF'),('Opioidanalgetika','N02A'),
 ('Protonpumpehemmere','A02BC'),('H2-blokkere','A02BA'),('Systemiske glukokortikoider','H02AB'),
 ('Betablokkere','C07'),('Isosorbidmononitrat','C01DA14')]:
 rule('taper',label,codes,TAPER,'Hvis avslutning vurderes: planlegg individuelt etter indikasjon, dose, varighet og formulering.')
for label,codes in [
 ('NSAID (systemisk)','M01A'),('Aminoglykosider (systemisk)','J01G'),('Vankomycin (systemisk)','J01XA01'),
 ('Litium','N05AN01'),('Kalsineurinhemmere (systemisk)','L04AD'),('Protonpumpehemmere','A02BC')]:
 rule('renal',label,codes,KDIGO,'Mulig nyrepåvirkning. Vurder prøvetrend, eksponering og samtidig behandling; KDIGO tabell 31.')
for label,codes in [('RAAS-legemidler','C09'),('Kaliumsparende diuretika','C03D'),('Trimetoprim','J01EA01 J01EE01'),('Hepariner','B01AB01 B01AB04 B01AB05 B01AB06 B01AB07 B01AB08 B01AB10 B01AB12 B01AB51')]:
 rule('renal',label,codes,KDIGO,'Vurder kalium og nyrefunksjon; KDIGO tabell 26. Nyrebeskyttende behandling skal ikke stoppes ut fra dette symbolet.')
for label,codes in [
 ('Metformin','A10BA02'),('Sulfonylurea','A10BB'),('Insulin','A10A'),('Gliptiner, unntatt linagliptin','A10BH01 A10BH02 A10BH03 A10BH04'),
 ('DOAK','B01AE07 B01AF'),('Fondaparinuks','B01AX05'),('Digoksin','C01AA05'),('Sotalol','C07AA07'),('Atenolol','C07AB03'),
 ('Diuretika','C03A C03B C03C'),('Kaliumtilskudd','A12BA'),('Magnesium','A12CC A02AA'),('Aktivt vitamin D','A11CC03 A11CC04'),
 ('Gabapentinoider','N02BF N03AX12 N03AX16'),('Baklofen','M03BX01'),('Levetiracetam','N03AX14'),('Topiramat','N03AX11'),('Memantin','N06DX01'),
 ('Morfin / kodein / petidin / tramadol','N02AA01 N02AA59 N02AB02 N02AX02 N02AJ06 N02AJ13 R05DA04'),
 ('Metotreksat','L01BA01 L04AX03'),('Allopurinol','M04AA01'),('Kolkisin','M04AC01'),('Bisfosfonater','M05BA M05BB'),
 ('Penicilliner','J01C'),('Andre betalaktamantibiotika (J01D)','J01D'),('Kinoloner','J01M'),('Nitrofurantoin','J01XE01'),
 ('Aciklovir / valaciklovir','J05AB01 J05AB11'),('Ganciklovir / valganciklovir','J05AB06 J05AB14'),('Tenofovir','J05AF07 J05AF13'),
 ('Flukonazol','J02AC01'),('Amfotericin B (systemisk)','J02AA01'),('Mesalazin / sulfasalazin','A07EC'),
 ('Platinaforbindelser','L01XA'),('Ifosfamid','L01AA06'),('Pemetreksed','L01BA04'),('Kapecitabin','L01BC06'),
 ('Amisulprid / risperidon / paliperidon','N05AL05 N05AX08 N05AX13'),('Metoklopramid','A03FA01')]:
 rule('renal',label,codes,RENAL,'Kontroller legemiddelspesifikke nyrehensyn: dose/eksponering, elektrolytter eller monitorering i oppdatert preparatomtale.')
rule('renal','SGLT2-hemmere','A10BK',KDIGO,'Nyrebeskyttende behandling med indikasjonsspesifikke nyregrenser og råd ved akutt sykdom; ikke et generelt nefrotoksisitetsvarsel.')
# More specific evidence than the general renal alphabetical index.
adjustments={
 'renal-16':(KDIGO,'Kontroller nyrefunksjon og kalium ved systemisk behandling. KDIGO tabell 26 omtaler hyperkalemirisiko ved ciklosporin og takrolimus. Se preparatomtalen for det valgte legemidlet.'),
 'renal-32':('https://www.legemiddelhandboka.no/extended/hjerte-og-karsykdommer','Kontroller indikasjon, nyrefunksjon, kalium og samtidig behandling ved kaliumtilskudd. Vurder behov for hyppigere prøver ved nedsatt nyrefunksjon.'),
 'renal-33':('https://www.legemiddelhandboka.no/pdf/T23#page=32','Vurder samlet magnesiumtilførsel og risiko for hypermagnesemi ved nedsatt nyrefunksjon. Ta med tilskudd, syrenøytraliserende og avførende midler.'),
 'renal-51':(RENAL,'Kontroller hvilken tenofovirform preparatet inneholder. Nyretabellen omtaler tenofovirdisoproksil. Ved tenofoviralafenamid må nyrevilkårene kontrolleres i det aktuelle preparatets egen omtale.')
}
for item in rules:
 if item['id'] in adjustments:
  item['source'],item['detail']=adjustments[item['id']]
  item['reviewed']='2026-12-12'


# The optional name index is reviewed reference content, not part of the FEST feed.
# A background FEST update must not depend on the availability or changed HTML of NLH.
# For a deliberate reference review, place a verified renal-source.html beside this script.
names=[]
if (P/'renal-source.html').exists():
 source_html=(P/'renal-source.html').read_text(encoding='utf-8')
 source_hash=hashlib.sha256(source_html.encode()).hexdigest()
 for match in re.findall(r'<p[^>]*>\s*<strong[^>]*>(.*?)</strong>',source_html,re.S):
  text=html.unescape(re.sub('<[^>]+>','',match)).strip()
  if 2<len(text)<110 and text not in names:names.append(text)
else:
 previous=json.loads((P/'clinical-rules.json').read_text(encoding='utf-8'))
 names=previous.get('renalSourceNames') or sorted({n for e in previous['entries'] for n in e.get('renalIndex',[])})
 source_hash=previous.get('sourceHash','')
lookup={norm(n):n for n in names}
def indexed(name):
 n=norm(name)
 if n in lookup:return lookup[n]
 for base,original in lookup.items():
  if n.startswith(base+' ') and n[len(base)+1:] in ['hydroklorid','hydrobromid','natrium','kalium','sulfat','kalsium','dihydrat','monohydrat','hemihydrat','hydrogenmaleat','maleat']:return original
 return None
atc={c:n for c,n,p in CAT['atc'] if len(c)==7}
direct={code:[r['id'] for r in rules if any(code.startswith(pre) for pre in r['atc'])] for code in atc}
# Direct class rules apply to ATC. Exceptions require the selected product,
# an explicitly reviewed combination and the actual ingredient. Never pool
# ingredient-specific rules across products with the same ATC.
systemic=lambda code:bool(code) and (code[0] in 'ABCGHJLMNPV' or code.startswith(('R05','R06')))
combination_rules={
 'A03CA02':{'Klordiazepoksid':'taper-1'},
 'R06AA59':{'Doksylamin':'taper-2'},
 'N06CA02':{'Flupentiksol':'taper-3','Melitracen':'taper-4'},
 'M01AE52':{'Esomeprazol':'taper-7 renal-17'},
 'A06AB58':{'Magnesiumoksid':'renal-33'},
 'N02AJ07':{'Magnesiumoksid':'renal-33','Kodein':'renal-40'},
 'R05DA20':{'Kodein':'renal-40'},
 'A07DA02':{'Morfin':'renal-40 taper-6'},
 'A08AA51':{'Topiramat':'renal-38 taper-5'},
 'C03EA01':{'Amilorid':'renal-19','Hydroklortiazid':'renal-31'},
}
for code in 'C07BB07 C09BA02 C09BA03 C09DA01 C09DA02 C09DA03 C09DA04 C09DA06 C09DA07 C09DA08 C09DX01'.split():
 combination_rules[code]={'Hydroklortiazid':'renal-31'}
for code in 'A10BD05 A10BD07 A10BD08 A10BD11 A10BD15 A10BD19 A10BD20'.split():
 combination_rules[code]={'Metformin':'renal-22','Sitagliptin':'renal-25','Vildagliptin':'renal-25',
                          'Dapagliflozin':'renal-61','Empagliflozin':'renal-61'}
for code in 'J05AR03 J05AR06 J05AR08 J05AR09 J05AR17 J05AR18 J05AR19 J05AR20 J05AR22 J05AR24'.split():
 combination_rules[code]={'Tenofovirdisoproksil':'renal-51','Tenofoviralafenamid':'renal-51'}
entries={}
for code,name in atc.items():
 if not systemic(code):continue
 ids=direct[code];mention=indexed(name)
 if ids or mention:entries[code]={'atc':code,'name':name,'rules':ids.copy(),'renalIndex':[mention] if mention else []}
for med in CAT['meds']:
 code=med['atc']
 if not systemic(code):continue
 extra=set();mentions=set()
 for ingredient in med['ingredients']:
  extra.update(combination_rules.get(code,{}).get(ingredient,'').split())
  mention=indexed(ingredient)
  if mention:mentions.add(mention)
 if extra or mentions:
  e=entries.setdefault(code,dict(atc=code,name=atc.get(code,med['substance']),rules=[],renalIndex=[]))
  if extra:e.setdefault('productRules',{})[med['id']]=sorted(extra)
  e['renalIndex']=sorted(set(e['renalIndex'])|mentions)
# B01AB also includes antithrombin III, danaparoid and sulodexide. See ATC index and Fragmin, section 4.4.
for reviewed_rule in rules:
 if reviewed_rule['id'] in ('renal-21','renal-46'):reviewed_rule['reviewed']='2026-12-12'
data=dict(reviewed='2026-10-22',renalIndexSource=RENAL,renalIndexRevision='08.11.2021 (dato oppgitt på nettsiden)',sourceHash=source_hash,renalSourceNames=names,rules=rules,entries=sorted(entries.values(),key=lambda e:e['atc']),coverage='Kuratert regelsett og navneindeks fra Legemiddelhåndbokas nyretabell, koblet til humane FEST-ATC-koder. Ikke komplett. Ingen automatisk doseendring eller seponering. Kliniske regler oppdateres kun etter ny faglig gjennomgang.')
(P/'clinical-rules.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
out=io.StringIO(newline='');w=csv.writer(out,delimiter=';');w.writerow(['ATC','Virkestoff / ATC-navn','Seponeringsplan','Nyrehensyn','Omtalt i nyrekilde','Regler','Kilder','Kun for utvalgte preparater'])
rulemap={r['id']:r for r in rules}
for e in data['entries']:
 rs=[rulemap[k] for k in e['rules']];w.writerow([e['atc'],e['name'],any(r['kind']=='taper' for r in rs),any(r['kind']=='renal' for r in rs),', '.join(e['renalIndex']),', '.join(r['label'] for r in rs),' | '.join(sorted({r['source'] for r in rs}|({RENAL} if e['renalIndex'] else set()))),', '.join(sorted({rulemap[k]['label'] for group in e.get('productRules',{}).values() for k in group}))])
(P.parent/'outputs/ATC-kontrollpunkter.csv').write_text(out.getvalue(),encoding='utf-8-sig')
print(json.dumps({'rules':len(rules),'ATC_entries':len(entries),'renal_source_names':len(names)}))
