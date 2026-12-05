const edition=window.NEWS_EDITION;
const escapeHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const padId=id=>String(id).padStart(2,'0');
const sourceFor=story=>edition.sources.find(source=>source.id===story.sourceIds[0]);
const sourceLink=(story,compact=false)=>{
 const source=sourceFor(story);
 return `<a href="${escapeHtml(source.url)}" data-source-id="${source.id}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(source.name)} · ${story.publishedUtc}">${escapeHtml(compact?story.short:story.outlet)}</a>`;
};
const cardCopy={
 1:{line:'UKRAINE · WAR',metric:'2 KILLED',why:'Renewed strikes endanger civilians.'},
 2:{line:'UNITED STATES · JOBS',metric:'−6,000 JOBS',why:'November data, released Friday.'},
 3:{line:'INDONESIA · UNREST',metric:'62+ REPORTED',why:'Unrest spans several days.'},
 4:{line:'IRAN · DIPLOMACY',metric:'ECO SUMMIT'},
 5:{line:'VENEZUELA · POLITICS',metric:'RETURN FROM EXILE'},
 6:{line:'INDIA · ECONOMY',metric:'+½ POINT'},
 7:{line:'AUSTRALIA · WEATHER',metric:'SUMMER HEAT'},
 8:{line:'NIGERIA · CONNECTIVITY',metric:'90,000 KM'},
 9:{line:'TUNISIA · MIGRATION',metric:'23+ DEAD'},
 10:{line:'GAZA · HUMANITARIAN',metric:'AID APPEAL'},
 11:{line:'RUSSIA · INDUSTRIAL SAFETY',metric:'5 REPORTED DEAD',art:'workshop'},
 12:{line:'JAPAN · CIVIL RIGHTS',metric:'LEGAL RESPONSE',art:'court'},
 13:{line:'WEST AFRICA · ONLINE CRIME',metric:'1.8M ACCOUNTS',art:'accounts'}
};
const sourceLine=(story,lead=false)=>`<div class="source"><div class="source-info">${sourceLink(story)}${lead?`<time datetime="${story.publishedUtc}">· ${story.publishedUtc.slice(11,16)} UTC</time>`:''}</div><span class="status" data-story-status="${story.id}">REPORTED</span></div>`;
const artwork=(story,lead=false)=>{
 const copy=cardCopy[story.id];
 return `<div class="art-frame">${scene(story.art||copy.art,story.headline,lead?'lead':'support')}<span class="story-number" data-story-number="${story.id}">${story.id}</span><span class="art-fact">${escapeHtml(copy.metric)}</span></div>`;
};
document.querySelector('#edition-count').textContent=`${edition.stories.length} SOURCED REPORTS · 13 ILLUSTRATED · 24 BRIEFS · UTC`;
const figure=key=>edition.facts.find(fact=>fact.key===key);
const figures=[
 ['fatalities_reported',1,'reported killed in Kyiv',value=>value],
 ['november_jobs_lost',2,'US jobs in November',value=>'−'+value],
 ['papua_deaths_at_least',3,'Papua toll, police report',value=>value+'+'],
 ['repo_rate_increase',6,'India repo-rate increase',value=>'+'+value+' pt'],
 ['fibre_project_length',8,'Nigeria fibre network',value=>value+' km'],
 ['boat_fatalities_at_least',9,'Tunisia boat deaths',value=>value+'+']
];
document.querySelector('#kpis').innerHTML='<div class="kpi-label">FRIDAY<br>IN NUMBERS</div>'+figures.map(([key,story,label,format])=>{
 const fact=figure(key);
 return `<div class="kpi" data-kpi-fact="${fact.id}"><strong>${escapeHtml(format(fact.display))}<sup>${story}</sup></strong><p>${escapeHtml(label)}</p></div>`;
}).join('');
document.querySelector('#leads').innerHTML=edition.stories.slice(0,3).map(story=>`<article class="story lead" data-story-id="${story.id}" data-layout="lead" data-utc-basis="publication">${artwork(story,true)}<div class="story-body"><p class="dateline">${cardCopy[story.id].line}</p><h2 data-story-headline="${story.id}">${escapeHtml(story.headline)}</h2><p class="caption" data-story-caption="${story.id}">${escapeHtml(story.caption)}</p><p class="why"><strong>WHY IT MATTERS</strong>${escapeHtml(cardCopy[story.id].why)}</p>${sourceLine(story,true)}</div></article>`).join('');
document.querySelector('#mediums').innerHTML=edition.stories.slice(3,13).map(story=>`<article class="story medium" data-story-id="${story.id}" data-layout="support" data-utc-basis="publication">${artwork(story)}<div class="story-body"><p class="dateline">${cardCopy[story.id].line}</p><h3 data-story-headline="${story.id}">${escapeHtml(story.headline)}</h3>${sourceLine(story)}</div></article>`).join('');
document.querySelector('#briefs').innerHTML=edition.stories.slice(13).map(story=>`<p class="brief" data-story-id="${story.id}" data-layout="brief" data-utc-basis="publication"><span class="brief-number" data-story-number="${story.id}">${padId(story.id)}</span><span class="brief-copy" data-story-headline="${story.id}">${escapeHtml(story.headline)}</span><span class="outlet">${sourceLink(story,true)}</span></p>`).join('');

// Decode Natural Earth once. The canonical projection is also used by the ledger.
const topo=window.WORLD_LAND;
const arcs=topo.arcs.map(arc=>{let x=0,y=0;return arc.map(p=>{x+=p[0];y+=p[1];return [x*topo.transform.scale[0]+topo.transform.translate[0],y*topo.transform.scale[1]+topo.transform.translate[1]];});});
const project=([lon,lat])=>[(lon+180)/360*432+8,(84-lat)/144*230+20];
const ring=ids=>ids.flatMap(id=>(id<0?[...arcs[~id]].reverse():arcs[id]));
const polygons=topo.objects.land.geometries.flatMap(g=>g.type==='MultiPolygon'?g.arcs:[g.arcs]).filter(p=>p.some(ids=>ring(ids).some(coordinate=>coordinate[1]>-60)));
const paths=polygons.map(p=>p.map(ids=>ring(ids).map((coordinate,index)=>(index?'L':'M')+project(coordinate).map(value=>value.toFixed(1)).join(' ')).join('')+'Z').join('')).join('');
const labelPositions=[[266,35],[117,71],[405,192],[307,69],[100,152],[316,150],[411,241],[205,167],[213,98],[266,129],[307,30],[410,94],[239,197]];
const numbered=edition.stories.slice(0,13).map((story,index)=>{
 const [x,y]=project([story.lon,story.lat]),[labelX,labelY]=labelPositions[index];
 return `<path class="map-line" d="M${x} ${y}L${labelX} ${labelY}"/><circle cx="${x}" cy="${y}" r="2.5" fill="#315a6a"/><circle class="map-pin" data-map-story-id="${story.id}" cx="${labelX}" cy="${labelY}" r="16"/><text class="map-number" x="${labelX}" y="${labelY}">${story.id}</text>`;
}).join('');
const dots=edition.stories.slice(13).map(story=>{const [x,y]=project([story.lon,story.lat]);return `<circle data-map-story-id="${story.id}" cx="${x}" cy="${y}" r="2.5" fill="#315a6a"/>`;}).join('');
document.querySelector('#map-panel').innerHTML=`<h2 class="panel-title">THE DAY ON THE MAP<span>PINS 1–13</span></h2><div class="map-wrap"><svg viewBox="0 -10 448 280" role="img" aria-label="Natural Earth geographic reference map. Numbers identify the thirteen illustrated reports; dots identify reports fourteen to thirty-seven. These are country and regional reference locations, not exact incident coordinates."><title>13 numbered country/regional locators and 24 additional geographic dots.</title><path class="land" d="${paths}"/>${dots}${numbered}</svg></div><p class="map-note">Pins 1–13 · dots 14–37 · regional locators</p>`;
