const edition = window.NEWS_EDITION;
const escapeHtml = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const padId = id => String(id).padStart(2,'0');
const time = s => s.publishedUtc ? new Date(s.publishedUtc).toISOString().slice(11,16) : '4 Dec';
const sourceLine = s => `${escapeHtml(s.short)} · ${time(s)} UTC`;
const themes={1:'conflict',2:'economy',3:'conflict',4:'politics',5:'politics',6:'economy',7:'conflict',8:'health',9:'economy',10:'conflict',11:'health',12:'politics',13:'health'};
const numbers = [['43','reports'],[String(new Set(edition.stories.map(s=>s.region)).size),'regions'],['−6k','US jobs'],['62+','Papua toll'],['23','boat deaths'],['½ pt','RBI hike']];
document.querySelector('#kpis').innerHTML=numbers.map(([n,l])=>`<div class="kpi"><strong>${n}</strong><span>${l}</span></div>`).join('');
document.querySelector('#timeline').innerHTML='<span>THE DAY IN UTC</span><span>03:50 Sydney heat</span><span>07:57 Papua toll</span><span>15:30 US jobs</span><span>23:02 Tunisia</span>';
document.querySelector('#leads').innerHTML=edition.stories.slice(0,3).map(s=>`<article class="story lead theme-${themes[s.id]}" data-story-id="${s.id}"><div class="story-top"><span class="story-id">${padId(s.id)} · ${escapeHtml((s.id===2?'USA':s.place).toUpperCase())}</span><span class="status">REPORTED</span></div>${scene(s.art,s.headline)}<h2 data-story-headline="${s.id}">${escapeHtml(s.headline)}</h2><p class="caption" data-story-caption="${s.id}">${escapeHtml(s.caption)}</p><p class="source" data-source-id="s${s.id}">${sourceLine(s)}</p></article>`).join('');
document.querySelector('#mediums').innerHTML=edition.stories.slice(3,13).map(s=>`<article class="story medium theme-${themes[s.id]}" data-story-id="${s.id}">${scene(s.art,s.headline)}<h3 data-story-headline="${s.id}"><span class="story-id">${padId(s.id)}</span> ${escapeHtml(s.headline)}</h3><p class="source" data-source-id="s${s.id}">${sourceLine(s)}</p></article>`).join('');
document.querySelector('#briefs').innerHTML=edition.stories.slice(13).map(s=>`<p class="brief" data-story-id="${s.id}"><span class="story-id">${padId(s.id)}</span><span class="brief-copy" data-story-headline="${s.id}">${escapeHtml(s.headline)}</span><span class="outlet" data-source-id="s${s.id}">· ${s.short}</span></p>`).join('');

// Decode Natural Earth topology once, and apply the same projection to land and pins.
const topo=window.WORLD_LAND;
const arcs=topo.arcs.map(arc=>{let x=0,y=0;return arc.map(p=>{x+=p[0];y+=p[1];return [x*topo.transform.scale[0]+topo.transform.translate[0],y*topo.transform.scale[1]+topo.transform.translate[1]];});});
const project=([lon,lat])=>[(lon+180)/360*432+8,(84-lat)/144*230+20];
const ring=ids=>ids.flatMap(id=>(id<0?[...arcs[~id]].reverse():arcs[id]));
const polygons=topo.objects.land.geometries.flatMap(g=>g.type==='MultiPolygon'?g.arcs:[g.arcs]).filter(p=>p.some(ids=>ring(ids).some(c=>c[1]>-60)));
const paths=polygons.map(p=>p.map(ids=>ring(ids).map((c,i)=>(i?'L':'M')+project(c).map(v=>v.toFixed(1)).join(' ')).join('')+'Z').join('')).join('');
// Offset labels retain leader lines to actual projected source coordinates.
const labelPositions=[[279,28],[128,83],[392,179],[323,89],[103,171],[331,140],[330,30],[397,240],[196,171],[203,90],[212,26],[422,102],[266,132]];
const numbered=edition.stories.slice(0,13).map((s,i)=>{const [x,y]=project([s.lon,s.lat]),[lx,ly]=labelPositions[i];return `<path class="map-line" d="M${x} ${y}L${lx} ${ly}"/><circle cx="${x}" cy="${y}" r="4" fill="#193347"/><circle class="map-pin" cx="${lx}" cy="${ly}" r="24"/><text class="map-number" x="${lx}" y="${ly}">${s.id}</text>`;}).join('');
const dots=edition.stories.slice(13).map(s=>{const [x,y]=project([s.lon,s.lat]);return `<circle cx="${x}" cy="${y}" r="3.5" fill="#174c6d"/>`;}).join('');
document.querySelector('#leads').insertAdjacentHTML('beforeend',`<aside class="map-panel"><h2>Countries &amp; regions</h2><svg viewBox="0 0 448 280" role="img" aria-label="Natural Earth world map. Numbers link to stories 1 to 13; dots locate the remaining reports. Country and regional reference locations, not exact incident coordinates."><path class="land" d="${paths}"/>${dots}${numbered}</svg><p class="map-key">Pins 1–13 · Dots 14–43</p></aside>`);
