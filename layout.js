const edition = window.NEWS_EDITION;
const escapeHtml = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const sourceFor = story => edition.sources.find(source => source.id === story.sourceIds[0]);
const sourceLink = (story, compact = false) => {
  const source = sourceFor(story);
  return `<a href="${escapeHtml(source.url)}" data-source-id="${source.id}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(source.name)} · ${story.publishedUtc} · ${escapeHtml(story.headline)}">${escapeHtml(compact ? story.short : story.displayOutlet || story.outlet)}</a>`;
};
if (!edition.brief || edition.brief.requestedDate !== edition.date) throw new Error('Bounty date does not match the news edition');
const editionInstant = new Date(`${edition.date}T12:00:00Z`);
const editionFormat = options => new Intl.DateTimeFormat('en-GB',{timeZone:edition.timezone,...options}).format(editionInstant);
document.querySelector('#artboard').dataset.editionDate = edition.date;
document.querySelector('#artboard').dataset.timezone = edition.timezone;
document.querySelector('[data-edition-date-text]').textContent = editionFormat({weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(',','');
document.querySelector('.edition-dek').textContent = `Bounty: ${edition.brief.title} · ${editionFormat({weekday:'long'})} · UTC`;
document.querySelector('#edition-count').innerHTML = `${edition.stories.length} SOURCED STORIES<br>${new Set(edition.stories.map(s => s.region)).size} REGIONS · UTC`;
const featureIds = edition.presentation.featureIds;
const featured = featureIds.map(id => edition.stories.find(s => s.id === id));
document.querySelector('#features').innerHTML = featured.map((story,index) => `<article class="story lead" data-story-id="${story.id}" data-layout="feature" data-utc-basis="publication">
  <div class="art-frame">${scene(story.art,story.headline,'lead')}<span class="story-number" data-story-number="${story.id}" data-feature-order="${index+1}" aria-label="Featured report ${index+1}">${index+1}</span><span class="art-fact">${escapeHtml(story.metric)}</span></div>
  <div class="story-body"><h2 data-story-headline="${story.id}" title="${escapeHtml(story.headline)}">${escapeHtml(story.displayHeadline || story.headline)}</h2>
  <p class="caption" data-story-caption="${story.id}" title="${escapeHtml(story.caption)}">${escapeHtml(story.displayCaption || story.caption)}</p>
  <div class="source"><div class="source-info">${sourceLink(story)}<time datetime="${story.publishedUtc}">· ${story.publishedUtc.slice(11,16)}</time></div><span class="status ${story.status}" data-story-status="${story.id}">${story.status.toUpperCase()}</span></div></div>
</article>`).join('');
const briefs = edition.stories.filter(story => !featureIds.includes(story.id));
document.querySelector('#briefs').innerHTML = briefs.map((story,index) => {
  // Keep the existing 25 positions; fill the two vacant bottom-row cells.
  const column = index < 9 ? 1 : index < 17 ? 2 : index < 25 ? 3 : index - 23;
  const row = index < 9 ? index + 1 : index < 17 ? index - 8 : index < 25 ? index - 16 : 9;
  return `<p class="brief" style="grid-column:${column};grid-row:${row}" data-story-id="${story.id}" data-layout="brief" data-utc-basis="publication"><span class="brief-copy" data-story-headline="${story.id}" title="${escapeHtml(story.headline)}">${escapeHtml(story.displayHeadline || story.headline)}</span><span class="outlet">${sourceLink(story,true)}</span></p>`;
}).join('');
document.querySelector('#reporting-key').innerHTML = '<p><span class="status official">OFFICIAL</span> primary statement/data</p><p><span class="status">REPORTED</span> publisher account</p>';

// Natural Earth regional overview. No tiny numbered labels compete with the news.
const topo = window.WORLD_LAND;
const arcs = topo.arcs.map(arc => { let x=0,y=0; return arc.map(p => {x+=p[0];y+=p[1];return [x*topo.transform.scale[0]+topo.transform.translate[0],y*topo.transform.scale[1]+topo.transform.translate[1]];}); });
const project = ([lon,lat]) => [(lon+180)/360*432+8,(84-lat)/144*172.8+20];
const ring = ids => ids.flatMap(id => id<0 ? [...arcs[~id]].reverse() : arcs[id]);
const polygons = topo.objects.land.geometries.flatMap(g => g.type==='MultiPolygon' ? g.arcs : [g.arcs]).filter(p => p.some(ids => ring(ids).some(c => c[1]>-60)));
const paths = polygons.map(p => p.map(ids => ring(ids).map((c,i) => (i?'L':'M')+project(c).map(v => v.toFixed(1)).join(' ')).join('')+'Z').join('')).join('');
const dots = edition.stories.map(story => {const [x,y]=project([story.lon,story.lat]);return `<circle data-map-story-id="${story.id}" class="${featureIds.includes(story.id)?'feature-dot':'map-dot'}" cx="${x}" cy="${y}" r="${featureIds.includes(story.id)?4:2.5}"><title>${story.id}: ${escapeHtml(story.place)}</title></circle>`;}).join('');
document.querySelector('#map-wrap').innerHTML = `<svg viewBox="0 12 448 188" role="img" aria-label="Natural Earth map with all ${edition.stories.length} regional reference locations. Red locators indicate the six illustrated reports. Locations may coincide; they are regional references, not exact incident coordinates."><path class="land" d="${paths}"/>${dots}</svg>`;
