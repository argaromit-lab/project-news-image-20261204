const edition=window.NEWS_EDITION;
const escapeHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const padId=id=>String(id).padStart(2,'0');
const sourceFor=story=>edition.sources.find(source=>source.id===story.sourceIds[0]);
const sourceLink=(story,compact=false)=>{
 const source=sourceFor(story);
  return `<a href="${escapeHtml(source.url)}" data-source-id="${source.id}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(source.name)} · ${story.publishedUtc}">${escapeHtml(compact?story.short:story.displayOutlet||story.outlet)}</a>`;
};
const sourceLine=(story,lead=false)=>`<div class="source"><div class="source-info">${sourceLink(story)}${lead?`<time datetime="${story.publishedUtc}">· ${story.publishedUtc.slice(11,16)} UTC</time>`:''}</div><span class="status ${story.status}" data-story-status="${story.id}">${story.status.toUpperCase()}</span></div>`;
const artwork=(story,lead=false)=>{
  return `<div class="art-frame">${scene(story.art,story.headline,lead?'lead':'support')}<span class="story-number" data-story-number="${story.id}">${story.id}</span><span class="art-fact">${escapeHtml(story.metric)}</span></div>`;
};
document.querySelector('#edition-count').textContent=`${edition.stories.length} SOURCED STORIES · 13 ILLUSTRATED · 18 BRIEFS · UTC`;
const figure=key=>edition.facts.find(fact=>fact.key===key);
const figures=[
 ['fatalities_reported',1,'reported killed in Kyiv',value=>value],
 ['november_jobs_lost',2,'US jobs in November',value=>'−'+value],
  ['papua_deaths_reported',3,'Papua deaths, police say',value=>value],
  ['additional_investment_pledge',4,'TSMC investment pledge',value=>'$'+value+'bn'],
  ['repo_rate',5,'India repo, +0.5 point',value=>value],
  ['boat_fatalities_at_least',9,'Tunisia boat deaths',value=>value+'+']
];
document.querySelector('#kpis').innerHTML='<div class="kpi-label">FRIDAY<br>FIGURES</div>'+figures.map(([key,story,label,format])=>{
 const fact=figure(key);
 return `<div class="kpi" data-kpi-fact="${fact.id}"><strong>${escapeHtml(format(fact.display))}<sup>${story}</sup></strong><p>${escapeHtml(label)}</p></div>`;
}).join('');
document.querySelector('#leads').innerHTML=edition.stories.slice(0,3).map(story=>`<article class="story lead" data-story-id="${story.id}" data-layout="lead" data-utc-basis="publication">${artwork(story,true)}<div class="story-body"><p class="dateline">${escapeHtml(story.dateline)}</p><h2 data-story-headline="${story.id}">${escapeHtml(story.headline)}</h2><p class="caption" data-story-caption="${story.id}">${escapeHtml(story.caption)}</p><p class="why"><strong>${escapeHtml(story.contextLabel)}</strong>${escapeHtml(story.context)}</p>${sourceLine(story,true)}</div></article>`).join('');
document.querySelector('#mediums').innerHTML=edition.stories.slice(3,13).map(story=>`<article class="story medium" data-story-id="${story.id}" data-layout="support" data-utc-basis="publication">${artwork(story)}<div class="story-body"><p class="dateline">${escapeHtml(story.dateline)}</p><h3 data-story-headline="${story.id}">${escapeHtml(story.headline)}</h3><p class="caption" data-story-caption="${story.id}">${escapeHtml(story.caption)}</p>${sourceLine(story)}</div></article>`).join('');
document.querySelector('#briefs').innerHTML=edition.stories.slice(13).map(story=>`<p class="brief" data-story-id="${story.id}" data-layout="brief" data-utc-basis="publication"><span class="brief-number" data-story-number="${story.id}">${padId(story.id)}</span><span class="brief-copy" data-story-headline="${story.id}">${escapeHtml(story.headline)}</span><span class="outlet">${sourceLink(story,true)}</span></p>`).join('');

// Decode Natural Earth once. The canonical projection is also used by the ledger.
const topo=window.WORLD_LAND;
const arcs=topo.arcs.map(arc=>{let x=0,y=0;return arc.map(p=>{x+=p[0];y+=p[1];return [x*topo.transform.scale[0]+topo.transform.translate[0],y*topo.transform.scale[1]+topo.transform.translate[1]];});});
const project=([lon,lat])=>[(lon+180)/360*432+8,(84-lat)/144*172.8+20];
const ring=ids=>ids.flatMap(id=>(id<0?[...arcs[~id]].reverse():arcs[id]));
const polygons=topo.objects.land.geometries.flatMap(g=>g.type==='MultiPolygon'?g.arcs:[g.arcs]).filter(p=>p.some(ids=>ring(ids).some(coordinate=>coordinate[1]>-60)));
const paths=polygons.map(p=>p.map(ids=>ring(ids).map((coordinate,index)=>(index?'L':'M')+project(coordinate).map(value=>value.toFixed(1)).join(' ')).join('')+'Z').join('')).join('');
const labelPositions=[[260,48],[133,71],[396,132],[85,84],[326,105],[168,145],[408,169],[220,112],[231,80],[261,80],[254,139],[293,78],[282,112]];
const numbered=edition.stories.slice(0,13).map((story,index)=>{
 const [x,y]=project([story.lon,story.lat]),[labelX,labelY]=labelPositions[index];
  return `<path class="map-line" d="M${x} ${y}L${labelX} ${labelY}"/><circle cx="${x}" cy="${y}" r="2.5" fill="#315a6a"/><circle class="map-pin" data-map-story-id="${story.id}" cx="${labelX}" cy="${labelY}" r="14"/><text class="map-number" x="${labelX}" y="${labelY}">${story.id}</text>`;
}).join('');
const dots=edition.stories.slice(13).map(story=>{const [x,y]=project([story.lon,story.lat]);return `<circle data-map-story-id="${story.id}" cx="${x}" cy="${y}" r="2.5" fill="#315a6a"/>`;}).join('');
document.querySelector('#map-panel').innerHTML=`<h2 class="panel-title">THE DAY ON THE MAP<span>PINS 1–13</span></h2><div class="map-wrap"><svg viewBox="0 0 448 220" role="img" aria-label="Natural Earth geographic reference map. Numbers identify the thirteen illustrated reports; dots identify reports fourteen to thirty-one. These are country and regional reference locations, not exact incident coordinates."><title>13 numbered country/regional locators and 18 additional geographic dots.</title><path class="land" d="${paths}"/>${dots}${numbered}</svg></div><p class="map-note">Pins 1–13 · dots 14–31 · regional locators</p>`;
