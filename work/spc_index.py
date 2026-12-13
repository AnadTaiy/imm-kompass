"""Create a local, versioned 4.8 concordance. A text hit is NOT a clinical finding."""
import datetime as dt
import json
import re
import hashlib
import time
import unicodedata
from pathlib import Path
from spc_fetch import inventory, key, save, W, ALLOWED

# The keys are the labels in the local symptom picker. Only word-boundary terms.
# Do not expand across organ systems or infer a symptom from a diagnosis.
TERMS = {
    'Svimmelhet':'svimmelhet', 'Tretthet':'tretthet|trøtthet', 'Utmattelse':'utmattelse|fatigue',
    'Døsighet':'døsighet|søvnighet|somnolens', 'Uro':'uro|rastløshet', 'Angst':'angst',
    'Kvalme':'kvalme', 'Oppkast':'oppkast|brekninger', 'Hodepine':'hodepine',
    'Diaré':'diaré|diare', 'Forstoppelse':'forstoppelse|obstipasjon|konstipasjon',
    'Munntørrhet':'munntørrhet|tørr munn', 'Magesmerter':'magesmerter|abdominalsmerter|abdominale smerter',
    'Hjertebank':'hjertebank|palpitasjoner', 'Rask puls':'takykardi', 'Langsom puls':'bradykardi',
    'Hudutslett':'hudutslett|utslett', 'Kløe':'kløe|pruritus','Elveblest':'urtikaria|elveblest',
    'Tungpust':'tungpust|dyspné|dyspne', 'Ødem':'ødem|ødemer', 'Hevelse i beina':'ankelødem|ankelhevelse',
    'Vekttap':'vekttap|vektreduksjon|redusert vekt','Vektøkning':'vektøkning|økt vekt',
    'Besvimelse':'besvimelse|synkope', 'Ustøhet':'ustøhet', 'Søvnvansker':'søvnvansker|insomni|søvnløshet',
    'Hallusinasjoner':'hallusinasjoner|hallusinasjon','Forvirring':'forvirring|forvirringstilstand',
    'Skjelving':'tremor|skjelving','Muskelsmerter':'myalgi|myalgier|muskelsmerter',
    'Leddsmerter':'artralgi|artralgier|leddsmerter','Muskelkramper':'muskelkramper',
    'Ryggsmerter':'ryggsmerter','Muskelsvakhet':'muskelsvakhet','Hoste':'hoste','Tørrhoste':'tørrhoste|tørr hoste',
    'Tørste':'tørste','Urinretensjon':'urinretensjon','Svie ved vannlating':'svie ved vannlating',
    'Hyppig vannlating':'hyppig vannlating|pollakisuri','Nattlig vannlating':'nokturi',
    'Urininkontinens':'urininkontinens','Blod i urinen':'hematuri|blod i urinen','Blødning':'blødning|blødninger',
    'Neseblod':'neseblod|neseblødning|epistakse','Blåmerker':'blåmerker|ekkymose',
    'Tåkesyn':'tåkesyn|sløret syn','Synsforstyrrelser':'synsforstyrrelser','Øresus':'øresus|tinnitus',
    'Nedsatt hørsel':'hørselstap|nedsatt hørsel','Hukommelsesvansker':'hukommelsessvikt|svekket hukommelse',
    'Konsentrasjonsvansker':'konsentrasjonsvansker','Nedstemthet':'nedstemthet',
    'Nummenhet':'nummenhet','Prikking':'prikking','Kramper':'kramper','Stivhet':'stivhet',
    'Dehydrering':'dehydrering','Svette':'økt svetting|svetting|hyperhidrose',
    'Feber':'feber|pyreksi','Frysninger':'frysninger','Fall':'fall','Nedsatt matlyst':'redusert appetitt|nedsatt appetitt|nedsatt matlyst',
    'Svelgevansker':'svelgevansker|dysfagi','Smaksforstyrrelser':'smaksforstyrrelser|dysgeusi',
    'Tørr hud':'tørr hud','Tett nese':'tett nese|nesetetthet','Sår hals':'sår hals','Rennende nese':'rennende nese|rhinoré',
    'Halsbrann':'halsbrann','Oppblåsthet':'oppblåsthet','Brystsmerter':'brystsmerter','Blod i avføring':'blod i avføringen',
    'Svart avføring':'svart avføring','Redusert urinmengde':'redusert urinmengde|oliguri',
    'Tungpust ved aktivitet':'anstrengelsesdyspné','Pipende pust':'pipende pust','Nedsatt allmenntilstand':'nedsatt allmenntilstand',
    'Uregelmessig puls':'uregelmessig puls','Svimmelhet ved oppreisning':'ortostatisk svimmelhet',
    'Tungpust i liggende stilling':'ortopné','Slimhoste':'slimhoste','Nedsatt funksjonsnivå':'nedsatt funksjonsnivå',
    'Redusert fysisk kapasitet':'redusert fysisk kapasitet'
}
LEX = {s:i for i,x in enumerate(TERMS.values()) for s in x.split('|')}
MATCH = re.compile(r'(?<![\w–-])(?:'+'|'.join(re.escape(s) for s in sorted(LEX,key=len,reverse=True))+r')(?![\w–-])')
START = re.compile(r'(?im)^[ \t]*4[.,]8[. \t]+bivirkninger\b')
END = re.compile(r'(?im)^[ \t]*4[.,]9[. \t]+overdosering\b')
PUBLIC = re.compile(r'(?i)\bmelding av (?:mistenkte|mulige) bivirkninger')
FREQ = {'svært vanlige':1,'vanlige':2,'mindre vanlige':3,'sjeldne':4,'svært sjeldne':5,'ikke kjent':6}
LABEL = re.compile(r'\b(svært vanlige|mindre vanlige|svært sjeldne|vanlige|sjeldne|ikke kjent)\b')
SPECIAL = re.compile(r'\b(?:pediat\w*|barn\w*|ungdom\w*|seponering\w*|abstinens\w*|overdos\w*|placebo\w*|kombinasjon\w*|undergruppe\w*|indikasjon\w*|doseavhengig\w*)\b')
NOT_ROW = re.compile(r'\b(?:uten|ikke|ingen|unntatt|aldri|fravær|nektet|manglende|sjelden gang|reduserer|forebygger)\b')
VERSION = hashlib.sha256(Path(__file__).read_bytes()).hexdigest()[:16]

def sections(pages):
    # Preserve actual PDF page numbers. A damaged boundary never leaks section 4.9.
    text='\f'.join(unicodedata.normalize('NFKC',t).replace('\r','').replace('\u00ad','').lower().strip()+'\n' for t in pages).replace('\f','\f\n')
    starts=list(START.finditer(text))
    for j,m in enumerate(starts):
        end=END.search(text,m.end(),starts[j+1].start() if j+1<len(starts) else len(text))
        if end is None:continue
        body=PUBLIC.split(text[m.end():end.start()],1)[0]
        if not body.strip():continue
        yield text.count('\f',0,m.start())+1,body

def concordance(pages):
    blocks=list(sections(pages))
    result={}
    for first,body in blocks:
        # Repeated sections, footnotes, split headers and special populations:
        # keep page references only. Never read frequency across lines or columns.
        restricted=len(blocks)!=1 or bool(SPECIAL.search(body))
        for page,part in enumerate(body.split('\f'),first):
            previous=''
            for raw in part.splitlines():
                line=' '.join(raw.split())
                if not line:continue
                matches=list(MATCH.finditer(line))
                if matches and not NOT_ROW.search(line.replace('ikke kjent','')):
                    labels=list(LABEL.finditer(line))
                    freq=0
                    if not restricted and len(labels)==1 and not re.search(r'[\d*/†‡%()]',line):
                        lab=labels[0]
                        tail=line[lab.end():].lstrip(' :')
                        if (not line[:lab.start()].strip() and ':' in line[lab.end():lab.end()+3]
                            and not re.search(r'(?:svært|mindre)$',previous)
                            and all(w in LEX for w in re.split(r',\s*| og | eller ',tail.rstrip('.')))):
                            freq=FREQ[lab.group()]
                    for hit in matches:
                        term=LEX[hit.group()]
                        if term==LEX['fall'] and not re.fullmatch(r'(?:\w+ ){0,2}\w+:? fall[.,]?',line):continue
                        found=result.setdefault(term,[])
                        if (page,freq) not in found:found.append((page,freq))
                previous=line
    entries=[]
    for term,hits in sorted(result.items()):
        pages=sorted(set(p for p,_ in hits))
        entries.append([term,hits[0][1] if len(hits)==1 else 0,*pages])
    return {'sections':len(blocks),'terms':entries}

def layout_labels(tp):
    """Only consider labels with supporting coordinates on the same PDF page."""
    raw=tp.get_text_range()
    if len(raw)!=tp.count_chars():return {}
    text=raw.lower()
    if len(text)!=len(raw):return {}
    def xy(m):
        x,y,_,_=tp.get_charbox(m.start())
        return (x,y)
    labels=[]
    for m in LABEL.finditer(text):
        x,y=xy(m)
        if not 0<x<2000:continue
        # A frequency label broken over lines may look like a different class.
        if m.group() in ('vanlige','sjeldne') and re.search(r'(?:svært|mindre)\s*$',text[max(0,m.start()-16):m.start()]):continue
        if re.match(r'[\s:]*[<(≥>0-9]',text[m.end():m.end()+10]):continue
        labels.append((x,y,FREQ[m.group()],m.start(),m.end()))
    out={}
    for m in MATCH.finditer(text):
        x,y=xy(m)
        line=text[text.rfind('\n',0,m.start())+1:text.find('\n',m.end()) if '\n' in text[m.end():] else len(text)]
        if re.search(r'[\d*†‡%()\[\]]',line) or NOT_ROW.search(line.replace('ikke kjent','')):continue
        inline=[p for p in labels if p[0]<x and abs(p[1]-y)<3 and 0<m.start()-p[4]<140]
        if len(inline)!=1:continue
        lx,ly,level,start,end=inline[0]
        # Require a literal label or a fixed frequency column repeated on this page.
        if not (text[end:end+2].startswith(':') or sum(1 for a,b,*_ in labels if abs(a-lx)<3 and abs(ly-b)>6)>=2):continue
        if '\n' in text[end:m.start()] or len(LABEL.findall(line))!=1:continue
        if re.search(r'\b(?:ved|etter|hos|dersom|dose|pasienter|barn|eldre|voksne|inkludert)\b',line):continue
        if ' ' in text[m.end():].split('\n')[0].strip(' .,\r') and text[m.end():].strip()[:1] not in ',;.':continue
        out.setdefault(LEX[m.group()],[]).append(level)
    return {k:v[0] for k,v in out.items() if len(v)==1}

def extract(path):
    import pypdfium2 as pdf
    with pdf.PdfDocument(path) as doc:
        if len(doc)>1250:raise ValueError('Page count')
        pages=[]
        for page in doc:
            try:
                text=page.get_textpage()
                try:pages.append(text.get_text_bounded())
                finally:text.close()
            finally:page.close()
        table=concordance(pages)
        if table['sections']==1:
            first,body=next(sections(pages))
            if not re.search(r'\b(?:pediat\w*|barn\w*|ungdom\w*|seponering\w*|abstinens\w*)\b',body):
                for n in {r[2] for r in table['terms'] if len(r)==3 and not r[1]}:
                    page=doc[n-1]
                    try:
                        text=page.get_textpage()
                        try:freq=layout_labels(text)
                        finally:text.close()
                    finally:page.close()
                    for r in table['terms']:
                        if len(r)==3 and r[2]==n and not r[1] and r[0] in freq:
                            term=list(TERMS.values())[r[0]]
                            if len(re.findall(r'(?<!\w)(?:'+term+r')(?!\w)',pages[n-1].lower()))==1:
                                r[1]=freq[r[0]]
        return table

def compile_one(url,folder):
    stem=key(url)
    item=folder/(stem+'.json')
    if not item.exists():return None
    meta=json.loads(item.read_text(encoding='utf8'))
    if meta.get('url')!=url or meta.get('state')!='ok':return None
    pdf=folder/(stem+'.pdf')
    if not pdf.is_file():return None
    if hashlib.sha256(pdf.read_bytes()).hexdigest()!=meta['sha256']:return None
    try:
        data=extract(pdf)
    except Exception as ex:
        print('SPC parse failed',stem[:12],type(ex).__name__,flush=True)
        return None
    return dict(**data,sha256=meta['sha256'],date=meta['date'],version=VERSION,etag=meta.get('etag'),modified=meta.get('modified'))

def compile_available(meds,folders,store):
    records=json.loads(store.read_text(encoding='utf8')) if store.exists() else {}
    urls=inventory(meds)
    active={u:records[u] for u in urls if u in records and records[u].get('version')==VERSION}
    updated=0
    for url in urls:
        for folder in folders:
            item=folder/(key(url)+'.json')
            if not item.exists():continue
            meta=json.loads(item.read_text(encoding='utf8'))
            if meta.get('state')!='ok':continue
            old=active.get(url)
            if old and old['date']>meta['date']:continue
            if old and old['sha256']==meta['sha256']:
                old['date']=meta['date']
                break
            row=compile_one(url,folder)
            if row is None:active.pop(url,None)
            else:active[url]=row
            updated+=1
            if updated%100==0:save(store,active)
            break
    save(store,active)
    print('SPC files',len(active),'new',updated,'bounded sections',sum(bool(v['sections']) for v in active.values()),'with terms',sum(bool(v['terms']) for v in active.values()),flush=True)
    return active
