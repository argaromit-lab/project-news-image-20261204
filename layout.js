const edition=window.NEWS_EDITION;
const escapeHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const padId=id=>String(id).padStart(2,'0');
const sourceFor=story=>edition.sources.find(s=>s.id===story.sourceIds[0]);
const sourceLink=(story,compact=false)=>{
 const source=sourceFor(story);
 return `<a href="${escapeHtml(source.url)}" data-source-id="${source.id}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(source.name)} · ${story.publishedUtc}">${escapeHtml(compact?story.short:story.outlet)}</a>`;
};
const sourceLine=story=>`<p class="source">${sourceLink(story)}<time datetime="${story.publishedUtc}">${story.publishedUtc.slice(11,16)} UTC</time></p>`;
document.querySelector('#edition-dek').innerHTML=`${edition.stories.length} reports · ${new Set(edition.stories.map(s=>s.region)).size} regions · Worldwide<br>Publication/update basis · 4 Dec UTC`;
document.querySelector('#leads').innerHTML=edition.stories.slice(0,3).map(story=>`<article class="story lead" data-story-id="${story.id}" data-utc-basis="publication"><div class="story-top"><span class="story-id">${padId(story.id)} · ${escapeHtml(story.place.toUpperCase())}</span><span class="status" data-story-status="${story.id}">REPORTED</span></div>${scene(story.art,story.headline,'lead')}<h2 data-story-headline="${story.id}">${escapeHtml(story.headline)}</h2><p class="caption" data-story-caption="${story.id}">${escapeHtml(story.caption)}</p>${sourceLine(story)}</article>`).join('');
document.querySelector('#mediums').innerHTML=edition.stories.slice(3,10).map(story=>`<article class="story medium" data-story-id="${story.id}" data-utc-basis="publication">${scene(story.art,story.headline,'support')}<h3 data-story-headline="${story.id}"><span class="story-id">${padId(story.id)}</span> ${escapeHtml(story.headline)}</h3>${sourceLine(story)}</article>`).join('');
document.querySelector('#briefs').innerHTML=edition.stories.slice(10).map(story=>`<p class="brief" data-story-id="${story.id}" data-utc-basis="publication"><span class="story-id">${padId(story.id)}</span><span class="brief-copy" data-story-headline="${story.id}">${escapeHtml(story.headline)}</span><span class="outlet">${sourceLink(story,true)}</span></p>`).join('');

// Natural Earth topology and canonical coordinates use one common projection.
const topo=window.WORLD_LAND;
const arcs=topo.arcs.map(arc=>{let x=0,y=0;return arc.map(p=>{x+=p[0];y+=p[1];return [x*topo.transform.scale[0]+topo.transform.translate[0],y*topo.transform.scale[1]+topo.transform.translate[1]];});});
const project=([lon,lat])=>[(lon+180)/360*432+8,(84-lat)/144*230+20];
const ring=ids=>ids.flatMap(id=>(id<0?[...arcs[~id]].reverse():arcs[id]));
const polygons=topo.objects.land.geometries.flatMap(g=>g.type==='MultiPolygon'?g.arcs:[g.arcs]).filter(p=>p.some(ids=>ring(ids).some(c=>c[1]>-60)));
const paths=polygons.map(p=>p.map(ids=>ring(ids).map((c,i)=>(i?'L':'M')+project(c).map(v=>v.toFixed(1)).join(' ')).join('')+'Z').join('')).join('');
const labels=[[268,30],[100,80],[400,191]];
const numbered=edition.stories.slice(0,3).map((story,i)=>{
 const [x,y]=project([story.lon,story.lat]),[lx,ly]=labels[i];
 return `<path class="map-line" d="M${x} ${y}L${lx} ${ly}"/><circle cx="${x}" cy="${y}" r="4" fill="#365b6c"/><circle class="map-pin" data-map-story-id="${story.id}" cx="${lx}" cy="${ly}" r="40"/><text class="map-number" x="${lx}" y="${ly}">${story.id}</text>`;
}).join('');
const dots=edition.stories.slice(3).map(story=>{const [x,y]=project([story.lon,story.lat]);return `<circle data-map-story-id="${story.id}" cx="${x}" cy="${y}" r="4" fill="#18557b"/>`;}).join('');
document.querySelector('#map-panel').innerHTML=`<h2>Where it happened</h2><svg viewBox="0 -8 448 260" role="img" aria-label="Natural Earth map. Numbered locators: 1 Ukraine, 2 United States, 3 Indonesia. Dots locate the other 34 reports. Country or regional reference locations, not exact incident coordinates."><title>37 country or regional locators; 1–3 identify the lead reports.</title><path class="land" d="${paths}"/>${dots}${numbered}</svg><p>1–3 leads · 34 other dots</p>`;
