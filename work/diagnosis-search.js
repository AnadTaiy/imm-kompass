/* Search presentation only. Official labels, codes, aliases and row identities stay intact.
   No prevalence claims or disease-specific hardcoded code lists. Rebuilt with each catalog. */
function diagnosisLabel(value){return normCatalog(value).replace(/\bmellitus\b/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');}
function diagnosisSearchText(d,abbr){
 const aliases=d[3]&&d[3]!=='nonreportable'?d[3]:'';
 return normCatalog(d[0]+' '+d[1]+' '+d[2]+' '+d[1].replace(/\./g,'')+' '+aliases+' '+aliases.replace(/\./g,'')+' '+abbr);
}
function prepareDiagnosisRank(row){
 if(!row.tokens)Object.assign(row,diagnosisSearchEntry(row.d,row.i,row.abbr));
 return row;
}
function diagnosisSearchEntry(d,i,abbr){
 const label=diagnosisLabel(d[2]),code=normCatalog(d[1]),aliases=normCatalog(d[3]&&d[3]!=='nonreportable'?d[3]:'');
 return {d,i,abbr,code,label,tokens:label.split(' '),compactCode:code.replace(/\./g,''),compactAliases:aliases.split(' ').map(x=>x.replace(/\./g,'')),
  segments:String(d[2]).split('/').map(diagnosisLabel),
  generalLabel:label.replace(/^(?:uspesifisert|essensiell) /,'').replace(/ (?:uspesifisert|ika|ina|ikke klassifisert annet sted)$/,''),
  primary:d[3]==='nonreportable'||/\.0000(?: |$)/.test(d[3]||''),
  search:diagnosisSearchText(d,abbr)};
}
function diagnosisQueryWordsMatch(row,words){
 // A clinical number must occur in the label, never just in E10.2 or an alias ID.
 return words.every(w=>row.search.includes(w)&&(!/^\d+$/.test(w)||prepareDiagnosisRank(row).tokens.includes(w)));
}
// Until the idle index is complete, skip a row only when the required
// word cannot occur outside its label. Unusual systems, codes and aliases
// always go through the full matcher, as do abbreviations and code searches.
let diagnosisPrefixHits;
function diagnosisCandidates(q,words){
 const rows=DATA.catalog.diagnoses;
 const anchor=words.find(w=>/^[a-z]{2,}$/.test(w)&&!'icd icpc'.includes(w)&&
  !abbreviationEntries.some(([,a])=>normCatalog(a).includes(w)));
 if(!anchor||rows.length===indexedDiagnoses.length){
  diagnosisPrefixHits=null;
  prepareDiagnoses();
  const exact=diagnosisAbbreviations.get(q);
  return exact&&q.length<=4?exact:indexedDiagnoses.filter(x=>diagnosisQueryWordsMatch(x,words)||exact?.includes(x));
 }
 // Only reuse untruncated, single-word hits from both systems. The anchor
 // excludes abbreviations, so a longer word cannot acquire an extra match.
 if(diagnosisPrefixHits&&anchor.startsWith(diagnosisPrefixHits.anchor)){
  return diagnosisPrefixHits.rows.filter(x=>diagnosisQueryWordsMatch(x,words));
 }
 const hits=[],labelMatch=new RegExp(anchor,'i');
 for(let i=0;i<rows.length;i++){
  let x=indexedDiagnoses[i];
  if(!x){
   const d=rows[i];
   if((d[0]==='ICD-10'||d[0]==='ICPC-2')&&/^[a-z]\d[\d.]*$/i.test(d[1])&&
     (!d[3]||d[3]==='nonreportable'||/^[a-z]\d[\d.]*$/i.test(d[3]))&&
     !labelMatch.test(d[2])&&(!/[^\x00-\x7f]/.test(d[2])||!normCatalog(d[2]).includes(anchor)))continue;
   const abbr=normCatalog(abbreviation(d));
   x={d,i,abbr,search:diagnosisSearchText(d,abbr)};
  }
  if(diagnosisQueryWordsMatch(x,words))hits.push(x);
 }
 if(words.length===1)diagnosisPrefixHits={anchor,rows:hits};
 return hits;
}
function diagnosisRankQuery(q){
 const label=diagnosisLabel(q);
 return {compact:q.replace(/\./g,''),label,words:label.split(' ')};
}
function diagnosisSearchRank(row,q){
 prepareDiagnosisRank(row);
 const {compact,label,words}=typeof q==='string'?diagnosisRankQuery(q):q;
 const codeMatch=row.compactCode===compact||row.compactAliases.includes(compact);
 const semantic=row.label===label?0:row.generalLabel===label?1:row.primary&&row.segments.includes(label)?2:words.every(w=>row.tokens.some(t=>t.startsWith(w)))?3:4;
 const position=row.label.indexOf(label),negative=position>0&&/\buten\b/.test(row.label.slice(0,position));
 return [codeMatch?0:1,negative?1:0,semantic,row.primary?0:1,row.tokens.length,row.label.length,row.i];
}
function compareDiagnosisRanks(a,b){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0;}
