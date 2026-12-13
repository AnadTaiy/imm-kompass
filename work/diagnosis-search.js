/* Search presentation only. Official labels, codes, aliases and row identities stay intact.
   No prevalence claims or disease-specific hardcoded code lists. Rebuilt with each catalog. */
function diagnosisLabel(value){return normCatalog(value).replace(/\bmellitus\b/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');}
function diagnosisSearchText(d,abbr){
 const aliases=d[3]&&d[3]!=='nonreportable'?d[3]:'';
 return normCatalog(d.slice(0,3).join(' ')+' '+d[1].replace(/\./g,'')+' '+aliases+' '+aliases.replace(/\./g,'')+' '+abbr);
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
 return words.every(w=>/^\d+$/.test(w)?prepareDiagnosisRank(row).tokens.includes(w):row.search.includes(w));
}
function diagnosisSearchRank(row,q){
 prepareDiagnosisRank(row);
 const compact=q.replace(/\./g,''),label=diagnosisLabel(q),words=label.split(' ');
 const codeMatch=row.compactCode===compact||row.compactAliases.includes(compact);
 const semantic=row.label===label?0:row.generalLabel===label?1:row.primary&&row.segments.includes(label)?2:words.every(w=>row.tokens.some(t=>t.startsWith(w)))?3:4;
 const position=row.label.indexOf(label),negative=position>0&&/\buten\b/.test(row.label.slice(0,position));
 return [codeMatch?0:1,negative?1:0,semantic,row.primary?0:1,row.tokens.length,row.label.length,row.i];
}
function compareDiagnosisRanks(a,b){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0;}
