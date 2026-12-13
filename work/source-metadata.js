/* Document metadata ranks search results only; never changes clinical rules. */
const SOURCE_TITLE_COLLATOR=new Intl.Collator('nb');
const SOURCE_TYPES_META={
 'national-guideline':[0,'Nasjonal faglig retningslinje','guidance'],
 'national-advice':[0,'Nasjonale faglige råd','guidance'],
 'specialist-guideline':[1,'Faglig retningslinje','guidance'],
 'clinical-criteria':[1,'Faglige vurderingskriterier','guidance'],
 'local-procedure':[1,'Lokal / regional metodebok','guidance'],
 'international-guideline':[2,'Internasjonal retningslinje','guidance'],
 'product-information':[3,'Preparatomtale / offisiell produktinformasjon','product'],
 'clinical-reference':[4,'Klinisk oppslagsverk','reference'],
 'drug-monograph':[5,'Legemiddel-/gruppeomtale','reference'],
 'interaction-database':[3,'Interaksjonsdatabase','product'],
 'review':[6,'Oversikt / lærestoff','other'],
 'portal':[7,'Portal / søkeverktøy','other'],
 'unknown':[8,'Kildetype ikke avklart','other']
};
function sourceTypeMeta(r){return SOURCE_TYPES_META[r.sourceType]||SOURCE_TYPES_META.unknown;}
function sourceVersionRank(r){return r.olderVersion||['superseded','archived','draft'].includes(r.versionStatus)?2:r.versionStatus==='current'?0:1;}
function sourceRank(r,pass=sourceSearchPass()){
 const directory=sourceDirectoryMode(),tier=r.taxonomy.general?3:r.scope==='book'?2:pass.q.topics.length&&!pass.q.topics.some(t=>r.taxonomy.primary.includes(t))?1:0;
 const retired=sourceVersionRank(r)===2?1:0;
 const relevance=resourceRelevance(r,pass.q,pass.context,()=>pass.match(r));
 // Explicit directory views retain their own curated order, not clinical grouping.
 if(directory)return [sourcePriority(r),filters.referenceWorks?(r.referenceOrder??100):0,sourceVersionRank(r),-relevance];
 return [sourceFocusTier(r,pass,tier),retired,sourceTypeMeta(r)[0],sourceVersionRank(r),-relevance,sourceClinicalPriority(r,pass.rankingTopics||sourceRankingTopics(pass.q)),sourceRegion(r)];
}
function compareSourceRank(a,b,pass=sourceSearchPass()){
 const cached=r=>{pass.rankCache||=new Map();if(!pass.rankCache.has(r))pass.rankCache.set(r,sourceRank(r,pass));return pass.rankCache.get(r);};
 const aa=cached(a),bb=cached(b);
 for(let i=0;i<aa.length;i++)if(aa[i]!==bb[i])return aa[i]-bb[i];
 // A link-check date is never used as a clinical revision date.
 const dates=(b.reviewedAt||'').localeCompare(a.reviewedAt||'');
 return dates||sourcePriority(a)-sourcePriority(b)||Number(favorites.has(b.id))-Number(favorites.has(a.id))||SOURCE_TITLE_COLLATOR.compare(a.title,b.title);
}
function sourceMetadataHtml(r){const status={current:'Gjeldende dokument kontrollert',superseded:'Erstattet utgave',archived:'Arkivutgave',draft:'Høringsutkast',unknown:'Versjonsstatus ikke avklart'}[r.versionStatus]||'Versjonsstatus ikke avklart';return `<p class="smalltext source-document-meta">${esc(sourceTypeMeta(r)[1])}${r.issuer?' · '+esc(r.issuer):''}${r.sourceType==='local-procedure'?' · Lokal målgruppe':''}</p><details class="resource-meta"><summary>Versjon og kildekontroll</summary><p>${esc(status)}. Faglig revisjon: ${esc(r.reviewedAt||'ikke oppgitt')}. Lenke/metadata kontrollert: ${esc(r.lastLinkCheckedAt||'ikke registrert')}.</p>${r.audience?`<p>Målgruppe: ${esc(r.audience)}</p>`:''}${r.supersededBy?'<p>Nyere dokument finnes i kildeoversikten.</p>':''}</details>`;}
function sourceResultGroup(r){if(sourceVersionRank(r)===2)return 'older';return sourceTypeMeta(r)[2];}
function sourceGroupedResults(list,pass){
 if(sourceDirectoryMode())return list.map(r=>resourceRow(r,pass)).join('');
 const labels={guidance:'Retningslinjer og faglige anbefalinger',product:'Preparatomtaler og doseringskilder',reference:'Kliniske oppslagsverk',other:'Andre relevante kilder',older:'Eldre utgaver og utkast'};
 // Preserve ranked group order and individual order; never silently promote an old edition.
 const groups=new Map();for(const r of list){const key=sourceResultGroup(r)==='older'?'older':sourceRank(r,pass)[0]+':'+sourceResultGroup(r);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);}
 return [...groups].map(([key,rows])=>{const label=(key==='older'?'':key.startsWith('1:')?'Relaterte emner – ':key.startsWith('2:')||key.startsWith('3:')?'Generelle oppslag – ':'')+labels[key.split(':').at(-1)];return `<section class="source-result-group" aria-label="${label}"><h2 class="sectiongap">${label}</h2>${rows.map(r=>resourceRow(r,pass)).join('')}</section>`;}).join('');
}
