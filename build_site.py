"""Build only public reference data. Reviews and browser storage are never inputs."""
import base64,hashlib,json,re,shutil,sys,os,argparse,subprocess
from pathlib import Path
from urllib.request import urlopen,Request
ROOT=Path(__file__).resolve().parent;W=ROOT/'work';OUT=ROOT/'outputs';SITE=ROOT/'site'
sys.path.insert(0,str(W))
from spc_public import concordance,shards,catalog_review
from sync_engine import sync_once,read_json,write_json,run_checks,node_executable,process_options
FILES=json.loads((W/'app-files.json').read_text(encoding='utf-8'))
STATE=['catalog/fest.zip','catalog/icd.xlsx','catalog/icpc.xlsx','catalog/catalog.json','catalog/download_sources.json','catalog/refresh-meta.json','sync-status.json','sync-cache.json','sync-cache/icd.html','sync-cache/icpc.html']
def compact(data):return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')

MAX_SCRIPT_BYTES=1_500_000  # Margin below Googlebot's 2 MB uncompressed resource limit.

def stats_site():
 # Only a public collection address belongs in the build. Never accept credentials/tokens.
 value=os.environ.get('IMM_GOATCOUNTER_SITE','').strip().rstrip('/')
 if value and not re.fullmatch(r'https://[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.goatcounter\.com',value):
  raise ValueError('IMM_GOATCOUNTER_SITE must be an HTTPS GoatCounter site address without credentials, query or path')
 return value

def js_json_text(value):
 # A JS string containing JSON. Count the escaped bytes, including backslashes.
 return compact(value).replace('\\','\\\\').replace("'","\\'")

def catalog_scripts(key,rows):
 """Native JSON parsing avoids compiling each catalog entry as application code."""
 target='DATA.catalog.'+key
 first=True;records=[];size=0
 def wrapper():
  return (target+"=JSON.parse('[","]');") if first else (target+'='+target+".concat(JSON.parse('[","]'));")
 for row in rows:
  encoded=js_json_text(row);row_bytes=len(encoded.encode('utf-8'))
  prefix,suffix=wrapper()
  if records and len((prefix+suffix).encode('utf-8'))+size+1+row_bytes>MAX_SCRIPT_BYTES:
   yield prefix+','.join(records)+suffix
   first=False;records=[];size=0;prefix,suffix=wrapper()
  if len((prefix+suffix).encode('utf-8'))+row_bytes>MAX_SCRIPT_BYTES:
   raise ValueError(f'A {key} record exceeds the script size limit')
  size+=row_bytes+(1 if records else 0);records.append(encoded)
 if records or first:
  prefix,suffix=wrapper();yield prefix+','.join(records)+suffix

def interaction_scripts(rows):
 """Intern repeated FEST fields without delaying or dropping any clinical checks."""
 if not rows:
  yield from catalog_scripts('interactions',rows)
  return
 fields=list(rows[0])
 if any(list(r)!=fields or len(r['groups'])!=2 for r in rows):
  raise ValueError('Unexpected FEST interaction schema')
 # Preserve field order too. Saved assessments compare serialized rule content.
 values=set()
 def values_for(row):
  for k in fields:
   if k=='groups':yield from row[k]
   elif k not in ('id','level'):yield row[k]
 for row in rows:values.update(compact(v) for v in values_for(row))
 table=sorted(values)
 lookup={v:i for i,v in enumerate(table)}
 yield from catalog_scripts('_terms',[json.loads(v) for v in table])
 yield from catalog_scripts('_rows',[[r['id'],r['level'],*[lookup[compact(v)] for v in values_for(r)]] for r in rows])
 yield """(()=>{
 const c=DATA.catalog,fields="""+compact(fields)+""";
 const term=i=>{if(!Number.isInteger(i)||i<0||i>=c._terms.length)throw Error('Invalid FEST reference');return c._terms[i];};
 if(c._terms?.length==="""+str(len(table))+"""&&c._rows?.length==="""+str(len(rows))+"""){
  c.interactions=c._rows.map(row=>{
   let pos=2;const record={};
   for(const field of fields)record[field]=field==='id'?row[0]:field==='level'?row[1]:field==='groups'?[term(row[pos++]),term(row[pos++])]:term(row[pos++]);
   return record;
  });
 }
 delete c._terms;delete c._rows;
})();"""

def catalog_guard(parts):
 expected={key:len(rows) for key,rows in parts.items()}
 return """(()=>{
 const expected="""+compact(expected)+""";
 if(typeof DATA==='undefined'||!DATA.catalog||Object.entries(expected).some(([key,count])=>!Array.isArray(DATA.catalog[key])||DATA.catalog[key].length!==count)){
  document.getElementById('main').innerHTML='<section class="panel sectiongap"><div class="panelbody"><h1>Datagrunnlaget er ikke ferdig lastet</h1><p class="sectiongap">En eller flere datafiler mangler. Last siden på nytt for å åpne gjennomgangen.</p><a class="button sectiongap" href="./">Last siden på nytt</a></div></section>';
  throw new Error('IMM catalog incomplete; app startup stopped');
 }
})();
/* IMM_CATALOG_READY */
"""
def build_data():
 data=read_json(W/'data.json');data['natural']=read_json(W/'natural-products.json');data['documents']=[];data['older']['translations']={**read_json(W/'start-nb.json'),**read_json(W/'stopp-nb.json')};data['older']['translationNotes']=read_json(W/'stopp-notes-nb.json');data['older']['parameters']=read_json(W/'criteria-parameters.json');data['catalog']=read_json(W/'catalog/catalog.json');data['clinical']=read_json(W/'clinical-rules.json');return data
def template(name):
 # The main page, offline build and about page share theme initialization before first paint.
 return (W/name).read_text(encoding='utf-8').replace('/*THEME*/',(W/'theme.js').read_text(encoding='utf-8'))
def spc_scripts(data,asset):
 files=[]
 for i,part in enumerate(shards(data)):
  code="window.IMM_SPC_SHARDS["+str(i)+"]=JSON.parse('"+js_json_text(part)+"');"
  integrity='sha256-'+base64.b64encode(hashlib.sha256(code.encode()).digest()).decode('ascii')
  files.append([asset('spc-pages',code),integrity])
 return files
def monolith(data,pages):
 html=template('index.template.html').replace('/*LOGO_INTRO*/',(W/'logo-intro.js').read_text(encoding='utf-8'))
 html=re.sub(r'<style>.*?</style>',lambda m:'<style>'+(W/'style-v2.css').read_text(encoding='utf-8')+'</style>',html,count=1,flags=re.S)
 return html.replace('/*DATA*/','const DATA='+compact(data)+';').replace('/*APP*/',"DATA.spcPages=JSON.parse('"+js_json_text(pages)+"');\n"+'\n'.join((W/f).read_text(encoding='utf-8') for f in FILES))
def cache_copy(source,destination):
 for name in STATE:
  p=source/name
  if p.is_file():
   d=destination/name;d.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,d)
def restore_catalog(source,work):
 # A new code edition must not roll an independently updated FEST feed back.
 folder=work/'catalog'
 cached=read_json(source/'catalog/catalog.json')
 seed=read_json(folder/'catalog.json')
 prior,current=cached['meta'],seed['meta']
 if prior['festExtracted']<current['festExtracted']:return False
 refresh=any(cached[k]!=seed[k] for k in ('meds','atc'))
 if prior['diagnosisYear']>=current['diagnosisYear']:
  cache_copy(source,work)
  return refresh
 # Preserve the verified annual pair including its own aliases and file hashes.
 fest=source/'catalog/fest.zip'
 if hashlib.sha256(fest.read_bytes()).hexdigest()!=prior['hashes']['fest.zip']:
  raise ValueError('Cached FEST archive does not match the catalog')
 for filename in ('icd.xlsx','icpc.xlsx'):
  if hashlib.sha256((folder/filename).read_bytes()).hexdigest()!=current['hashes'][filename]:
   raise ValueError('Annual code workbook does not match the catalog')
  prior['hashes'][filename]=current['hashes'][filename]
  prior['sources'][filename]=current['sources'][filename]
 for key in ('diagnosisYear','diagnosisReference'):
  prior[key]=current[key]
 cached['diagnoses']=seed['diagnoses']
 shutil.copy2(fest,folder/'fest.zip')
 write_json(folder/'catalog.json',cached)
 write_json(folder/'download_sources.json',prior['sources'])
 write_json(folder/'refresh-meta.json',{'downloaded':prior['downloaded'],'diagnosisYear':prior['diagnosisYear']})
 return refresh
def main():
 parser=argparse.ArgumentParser();parser.add_argument('--sync',action='store_true');args=parser.parse_args()
 stats=stats_site()
 OUT.mkdir(exist_ok=True);SITE.mkdir(exist_ok=True);(SITE/'assets').mkdir(exist_ok=True)
 refresh_product_ids=False
 if args.sync and (ROOT/'.state/catalog/catalog.json').exists():
  refresh_product_ids=restore_catalog(ROOT/'.state',W)
 # Upgrade locally cached reference parsing even when network data are unchanged.
 old_catalog=read_json(W/'catalog/catalog.json')
 if old_catalog['meta'].get('parserVersion',0)<5 or old_catalog['meta'].get('diagnosisReference',{}).get('sha256')!=read_json(W/'diagnosis-reference.json')['sha256']:
  subprocess.run([sys.executable,str(W/'catalog/build_catalog.py')],check=True,timeout=180,**process_options())
  upgraded=read_json(W/'catalog/catalog.json');upgraded['meta']={**old_catalog['meta'],'parserVersion':5,'diagnosisReference':upgraded['meta']['diagnosisReference']};write_json(W/'catalog/catalog.json',upgraded)
 # Cached FEST can be newer than the checkout, while its clinical rules can be older.
 # Derive product IDs from the active catalog and rules from this commit even on a no-change sync.
 if refresh_product_ids:
  subprocess.run([sys.executable,str(W/'clinical-rules.py')],check=True,timeout=90,**process_options())
 pages,locked=concordance(args.sync)
 def current_data():
  data=build_data()
  data.pop('calibration',None)
  data['spcBlocked']=locked
  return data
 page=OUT/'index.html';page.write_text(monolith(current_data(),pages),encoding='utf-8')
 if args.sync:
  try:
   sync_once(W,page,read_json(W/'sync-status.json',{}))
  except Exception as error:
   status=read_json(W/'sync-status.json',{});status.update(phase='error',error=type(error).__name__+': '+str(error)[:200]);write_json(W/'sync-status.json',status)
  cache_copy(W,ROOT/'.state')
 run_checks(W)
 data=current_data();html=monolith(data,pages);asset_paths=[]
 review=catalog_review(pages['documents'],data['catalog']['meds'])
 write_json(OUT/'spc-kontroll.json',review)
 print('SPC / FEST', {k:len(v) for k,v in review.items()})
 page.write_text(html,encoding='utf-8')
 def asset(label,content,suffix='js'):
  if suffix=='js' and len(content.encode('utf-8'))>MAX_SCRIPT_BYTES:raise ValueError(f'Script too large: {label}')
  name=f'{label}-{hashlib.sha256(content.encode()).hexdigest()[:20]}.{suffix}';(SITE/'assets'/name).write_text(content,encoding='utf-8');asset_paths.append(name);return 'assets/'+name
 parts={k:data['catalog'].pop(k) for k in ['meds','diagnoses','interactions']}
 scripts=[asset('grunnlag','const DATA='+compact(data)+';')]
 for key,rows in parts.items():
  chunks=interaction_scripts(rows) if key=="interactions" else catalog_scripts(key,rows)
  for i,chunk in enumerate(chunks,1):scripts.append(asset(f'{key}-{i:02d}',chunk))
 spc_asset=spc_scripts(pages,asset)
 code=catalog_guard(parts)+'\n'.join((W/f).read_text(encoding='utf-8') for f in FILES)
 app=asset('app',code);style=asset('style',(W/'style-v2.css').read_text(encoding='utf-8'),'css')
 pdf_assets={key:asset(key,(W/name).read_text(encoding='utf-8')) for key,name in [('pdf','pdf-lib.min.js'),('fontkit','fontkit.umd.min.js')]}
 font=(W/'export-font.ttf').read_bytes();font_name='export-font-'+hashlib.sha256(font).hexdigest()[:20]+'.ttf';(SITE/'assets'/font_name).write_bytes(font);asset_paths.append(font_name);pdf_assets['font']='assets/'+font_name
 for name in ['pdf-lib-LICENSE.txt','fontkit-LICENSE.txt','export-font-LICENSE.txt']:
  shutil.copy2(W/name,SITE/'assets'/name)
 counter=asset('visits',(W/'visit-counter.js').read_text(encoding='utf-8')) if stats else ''
 stats_tags=('<meta name="imm-stats-site" content="'+stats+'"><script defer src="'+counter+'"></script>') if stats else ''
 stats_privacy=('<p>En enkel besøksteller hos GoatCounter brukes til samlet besøksstatistikk. Bare appens faste sideadresse og navn sendes; innhold, søk og valg fra gjennomgangene inngår ikke. Tjenesten mottar tekniske tilkoblingsopplysninger for å telle besøk. Statistikkoversikten krever innlogging. <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener noreferrer">GoatCounters personverninformasjon</a>.</p>') if stats else ''
 revision=hashlib.sha256('|'.join(asset_paths+[stats,(W/'theme.js').read_text(encoding='utf-8')]).encode()).hexdigest()[:24]
 html=re.sub(r'<script>\s*const DATA=.*?</script>\s*<script>.*?</script>\s*</body>',lambda m:'<script>window.IMM_WEB_VERSION='+json.dumps(revision)+';window.IMM_SPC_PAGES='+json.dumps(spc_asset)+';window.IMM_PDF_ASSETS='+compact(pdf_assets)+';</script>\n'+'\n'.join('<script defer src="'+p+'"></script>' for p in scripts+[app])+'\n</body>',html,flags=re.S)
 html=re.sub(r'<style>.*?</style>',lambda m:'<link rel="stylesheet" href="'+style+'">',html,count=1,flags=re.S)
 url='https://anadtaiy.github.io/imm-kompass/'
 html=html.replace('<title>IMM Kompass · Klinisk farmasi</title>','<title>IMM Kompass – Mohanad Taiy | Klinisk farmasi</title>')
 html=re.sub(r'<meta name="description"[^>]*>','<meta name="description" content="IMM Kompass av Mohanad Taiy. Et selvstendig studentprosjekt for læring i klinisk farmasi: legemiddelsamstemming, legemiddelgjennomgang og journalutkast.">',html)
 metadata={'@context':'https://schema.org','@type':'LearningResource','name':'IMM Kompass','url':url,'inLanguage':'nb','isAccessibleForFree':True,'author':{'@type':'Person','name':'Mohanad Taiy'},'description':'Selvstendig studentprosjekt for læring i klinisk farmasi.'}
 html=html.replace('</head>','<meta name="author" content="Mohanad Taiy"><link rel="canonical" href="'+url+'"><script type="application/ld+json">'+compact(metadata)+'</script></head>')
 html=html.replace('<main id="main" tabindex="-1"></main>','<main id="main" tabindex="-1"><section class="panel sectiongap" id="startup"><div class="panelbody"><h1>IMM Kompass</h1><p>Et læringsverktøy for klinisk farmasi av Mohanad Taiy.</p><p>Samstem legemiddellisten, undersøk interaksjoner og sammenlign med behandlingsoversikter. Her finner du også nyrekalkulator og fagkilder.</p><p role="status">Klargjør pasientoversikten og kontrollerer datagrunnlaget …</p><a href="om-meg.html">Om prosjektet</a> · <a href="./">Last på nytt</a></div></section></main>')
 html=html.replace('<body>','<body><noscript><h1>IMM Kompass av Mohanad Taiy</h1><p>Læringsverktøy for klinisk farmasi. Aktiver JavaScript for å bruke appen.</p></noscript>')
 html=html.replace('</head>',stats_tags+'</head>')
 (SITE/'index.html').write_text(html,encoding='utf-8');(SITE/'.nojekyll').touch()
 status=read_json(W/'sync-status.json',{'phase':'waiting'});status.update(service='IMM-Kompass-sync',revision=revision);write_json(SITE/'version.json',status)
 from datetime import date
 about=template('about.template.html').replace('{{YEAR}}',str(date.today().year)).replace('/*STYLE*/',style)
 about=about.replace('<!--FAVICON-->',re.search(r'<link\b[^>]*rel=["\']icon["\'][^>]*>',html)[0])
 about=about.replace('</head>',stats_tags+'</head>').replace('<!--VISIT_PRIVACY-->',stats_privacy)
 (SITE/'om-meg.html').write_text(about,encoding='utf-8')
 shutil.copytree(ROOT/'public',SITE,dirs_exist_ok=True)
 (SITE/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+url+path+'</loc></url>' for path in ['', 'om-meg.html'])+'</urlset>',encoding='utf-8')
 assert 'base64' not in compact(data.get('documents',[]))
 # Repeated builds must not retain a previous auto-generated, hashed payload.
 for file in (SITE/'assets').iterdir():
  if file.name not in asset_paths and re.fullmatch(r'(?:app|style|grunnlag|spc-pages|meds-\d+|diagnoses-\d+|interactions-\d+|fontkit|pdf|visits|export-font)-[a-f0-9]{20}\.(?:js|css|ttf)',file.name):
   file.unlink()
 subprocess.run([sys.executable,'-B',str(W/'test_spc_versions.py')],check=True,timeout=30,**process_options())
 subprocess.run([node_executable(),str(ROOT/'test_web_build.cjs')],check=True,encoding='utf-8',timeout=60,**process_options())
 print(json.dumps({'revision':revision,'assets':asset_paths,'status':status.get('phase'),'bytes':sum(p.stat().st_size for p in SITE.rglob('*') if p.is_file())}))
if __name__=='__main__':main()
