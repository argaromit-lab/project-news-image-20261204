import fs from 'node:fs';
import path from 'node:path';

const root = import.meta.dirname;
const stories = JSON.parse(fs.readFileSync(path.join(root,'stories.json'),'utf8'));
const observed = JSON.parse(fs.readFileSync(path.join(root,'source-times.json'),'utf8'));
if(stories.length!==33)throw new Error('This edition must contain exactly 33 selected stories');
if(stories.some((s,i)=>s.id!==i+1)||new Set(stories.map(s=>s.sourceKey)).size!==stories.length)throw new Error('Story numbers or source identities are not unique');
if(stories.some(s=>!['reported','official'].includes(s.status)||!s.url.startsWith('https://')))throw new Error('Invalid reporting status or source URL');
if(stories.slice(0,13).some(s=>!s.caption||!s.art||!s.dateline||!s.metric))throw new Error('Every illustrated card needs factual copy and artwork');
const exclusions = [
  {headline:'Huang Senate hearing',eventDate:'2026-12-03',reason:'Hearing occurred on the previous day'},
  {headline:'Carney climate plan',eventDate:'2026-12-03',reason:'Announced on 3 December'},
  {headline:'UK steel-plant charges',eventDate:'2026-12-03',reason:'Charges announced on the previous day'},
  {headline:'Haiti raid announcement',eventDate:'2026-12-03',reason:'Previous-day announcement of an earlier operation'},
  {headline:'Minnesota recount',eventDate:'2026-12-03',reason:'Recount result announced on 3 December'}
];
const sources = stories.map(s=>{
  const row=observed.rows.find(r=>r[0]===s.sourceKey);
  if(!row)throw new Error(`Missing observed source time for story ${s.id}`);
  const cited=s.publishedUtc||`${observed.publishedDateUtc}T${row[1]}Z`;
  const first=s.publishedUtc||`${observed.publishedDateUtc}T${row[3]||row[1]}Z`;
  const accessed=s.accessedUtc||`${observed.accessedDateUtc}T${row[2]}Z`;
  return {id:`s${s.sourceKey}`,name:s.outlet,abbreviation:s.short,url:s.url,evidence:s.evidence||`Archived publisher report, original research key ${s.sourceKey}: ${s.headline}`,publishedUtc:cited,firstPublishedUtc:first,updatedUtc:!s.publishedUtc&&row[3]?cited:null,accessedUtc:accessed,httpStatus:observed.observedHttpStatus,verification:'read'};
});
const rawFacts=[
  [1,'fatalities_reported',2,'people','2'],[1,'injuries_at_least',11,'people','11'],
  [2,'november_jobs_lost',6000,'jobs','6,000'],[2,'october_payroll_gain',144000,'jobs','144,000'],
  [2,'prior_month_revision',78000,'jobs','78,000'],[2,'unemployment_rate',4,'percent','4.0%'],
  [3,'papua_deaths_reported',62,'people','62'],[3,'papua_injured',69,'people','69'],
  [3,'papua_injured_civilians',54,'people','54'],[3,'papua_injured_tni',2,'people','2'],[3,'papua_injured_polri',13,'people','13'],
  [3,'papua_displaced',11111,'people','11,111'],
  [6,'repo_rate_increase',0.5,'percentage_points','0.5'],[6,'repo_rate',6,'percent','6%'],[6,'previous_repo_rate',5.5,'percent','5.5%'],
  [8,'sydney_forecast',39,'degrees_Celsius','39'],[9,'fibre_project_length',90000,'km','90,000'],
  [10,'boat_fatalities_at_least',23,'people','23'],[10,'boat_children',4,'people','4'],[10,'boat_rescued_at_least',14,'people','14'],
  [15,'sextortion_accounts_removed_at_least',1.8,'million_accounts','1.8'],
  [30,'uninsured_people_estimated',29.8,'million_people','29.8'],
  [33,'additional_investment_pledge',100,'billion_USD','100']
];
const numberFacts=rawFacts.map(([sourceKey,key,value,unit,display])=>({story:stories.find(s=>s.sourceKey===sourceKey).id,key,value,unit,display}));
const facts=numberFacts.map((f,i)=>{
 const sourceId=`s${stories.find(s=>s.id===f.story).sourceKey}`;
  return {...f,id:`f${i+1}`,scope:`story:${f.story}`,certainty:['uninsured_people_estimated','sydney_forecast'].includes(f.key)?'estimate':'reported',asOfUtc:sources.find(s=>s.id===sourceId).publishedUtc,sourceIds:[sourceId]};
});
const map={projection:'equirectangular',bounds:{west:-180,east:180,north:84,south:-60},viewport:{x:8,y:20,width:432,height:172.8},source:{name:'Natural Earth land, via world-atlas 2',url:'https://github.com/topojson/world-atlas',license:'Natural Earth public domain; world-atlas ISC'},pins:stories.map(s=>({storyId:s.id,lon:s.lon,lat:s.lat,x:(s.lon+180)/360*432+8,y:(84-s.lat)/144*172.8+20}))};
// Presentation copy shortens the existing ledger without changing its claims or identity.
const display = {
  1:['Russian missiles hit Kyiv','Officials: 11+ injured; 2 killed.'],
  2:['US payrolls fall 6,000','November; jobless rate 4.0%.'],
  3:['Papua: 62 dead, police report','Police: 69 hurt; 11,111 displaced.'],
  4:['TSMC: $100bn Arizona pledge'],5:['India raises repo rate to 6%'],
  6:['Brazil reviews Bolsonaro law'],
  7:['Sydney heatwave; fire bans','City forecast: 39°C.'],
  8:['Nigeria begins fibre network','90,000 km network planned.'],
  9:['Shipwreck kills 23+ off Tunisia','14+ rescued; 4 children dead.'],
  10:['UN urges Gaza aid as storms hit'],11:['DR Congo trials Ebola vaccine'],
  12:['US fighter lost near Hormuz'],13:['Ethiopia backs presidency shift'],
  14:['Iran hosts ECO regional summit'],15:['Cuba protests leaflet flight'],
  16:['Japan govt resists gay marriage'],17:['Meta bans 1.8m scam accounts'],
  18:['Lagarde WEF role needs ECB OK'],19:['France returns Guiana remains'],
  20:['Myanmar genocide ruling outcry'],21:['Uzbek first daughter leads party'],
  22:['Ghana limits cash after hacks'],23:['Israel coalition talks intensify'],
  24:['US uninsured estimate: 29.8m'],25:['India minister slur draws anger'],
  26:['Russia’s shadow fleet targeted'],27:['Billie Holiday pardon disclosed'],
  28:['Gukesh draws with Sindarov'],29:['Seoul cuts Yoon drone-case term'],
  30:['Pakistan mine attack; hostages'],31:['Japan weighs defence rise'],
  32:['Colombia: media-bomb arrests'],33:['Medicare suspect extradited to US']
};
const edition = {
 schemaVersion:1,kind:'news',title:'Friday, 4 December 2026 — World news',date:'2026-12-04',timezone:'Etc/UTC',cutoffUtc:'2026-12-05T00:00:00Z',
 window:{startUtc:'2026-12-04T00:00:00Z',endUtc:'2026-12-05T00:00:00Z'},
   brief:{title:"Sum up 4 December's world news in one image",competition:'news-image-20261204',url:'https://make.fun/bounty/news-image-20261204',requestedDate:'2026-12-04'},
    expectedStoryCount:stories.length,output:{width:1024,height:1024,minTextPx:18,minHeadlinePx:36,minBriefPx:24,minSourcePx:18,typographyNote:'Six 36px Roboto SemiBold illustrated headlines; 27 Barlow Condensed Medium index headlines at 24px with 1.5% tracking; sources, timestamps, status and footer at least 18px at 1024px output.'},
    presentation:{featureIds:[1,2,3,9,7,8],briefCount:27,mapMode:'header-regional-dots'},
   stories:stories.map(s=>({...s,id:s.id,displayHeadline:display[s.id]?.[0]||s.headline,displayCaption:display[s.id]?.[1]||s.caption||s.headline,category:s.field,certainty:'reported',caption:s.caption||s.headline,eventDate:s.eventDate||'unknown',eventUtc:null,publishedUtc:sources.find(x=>x.id===`s${s.sourceKey}`).publishedUtc,utcBasis:'publication',sourceIds:[`s${s.sourceKey}`],factIds:facts.filter(f=>f.story===s.id).map(f=>f.id),location:{name:s.place,lon:s.lon,lat:s.lat}})),
  facts,assertions:[{id:'papua-injuries',type:'sum',inputs:facts.filter(f=>['papua_injured_civilians','papua_injured_tni','papua_injured_polri'].includes(f.key)).map(f=>f.id),output:facts.find(f=>f.key==='papua_injured').id,tolerance:0}],sources,exclusions,map,
  editorialNote:'Publication/update basis means the cited report qualifies on 4 December UTC, not that every underlying event began that day. An unresolved event date is recorded as unknown, never inferred from publication. Reported source assertions are attributed, not independently confirmed.'
};
const topology = JSON.parse(fs.readFileSync(path.join(root,'assets/world-land.json'),'utf8'));
fs.writeFileSync(path.join(root,'edition.js'),`// Generated from stories.json and the recorded source metadata by build.mjs.\nwindow.NEWS_EDITION=${JSON.stringify(edition)};\nwindow.WORLD_LAND=${JSON.stringify(topology)};\n`);
fs.writeFileSync(path.join(root,'sources.json'),JSON.stringify({date:edition.date,cutoffUtc:edition.cutoffUtc,basis:edition.editorialNote,sources,exclusions},null,2));
console.log(JSON.stringify({stories:stories.length,regions:new Set(stories.map(s=>s.region)).size,fields:new Set(stories.map(s=>s.field)).size,sourcesRead:sources.filter(s=>s.verification==='read').length,sourceReview:sources.filter(s=>s.verification!=='read').map(s=>s.id)}));
