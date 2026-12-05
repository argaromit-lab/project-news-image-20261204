import fs from 'node:fs';
import path from 'node:path';

const root = import.meta.dirname;
const stories = JSON.parse(fs.readFileSync(path.join(root,'stories.json'),'utf8'));
const observed = JSON.parse(fs.readFileSync(path.join(root,'source-times.json'),'utf8'));
if(stories.length!==37)throw new Error('This edition must contain exactly 37 stories');
if(stories.some((s,i)=>s.id!==i+1)||new Set(stories.map(s=>s.sourceKey)).size!==37)throw new Error('Story numbers or source identities are not unique');
if(stories.some(s=>s.status!=='reported'||!s.url.startsWith('https://')))throw new Error('Invalid reporting status or source URL');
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
  const cited=`${observed.publishedDateUtc}T${row[1]}Z`;
  const first=`${observed.publishedDateUtc}T${row[3]||row[1]}Z`;
  const accessed=`${observed.accessedDateUtc}T${row[2]}Z`;
  return {id:`s${s.sourceKey}`,name:s.outlet,abbreviation:s.short,url:s.url,evidence:`Archived publisher report, original research key ${s.sourceKey}: ${s.headline}`,publishedUtc:cited,firstPublishedUtc:first,updatedUtc:row[3]?cited:null,accessedUtc:accessed,httpStatus:observed.observedHttpStatus,verification:'read'};
});
const numberFacts=[
 {story:1,key:'fatalities_reported',value:2,unit:'people',display:'2'},
 {story:1,key:'injuries_at_least',value:11,unit:'people',display:'11'},
 {story:2,key:'november_jobs_lost',value:6000,unit:'jobs',display:'6,000'},
 {story:3,key:'papua_deaths_at_least',value:62,unit:'people',display:'62'},
  {story:6,key:'repo_rate_increase',value:0.5,unit:'percentage_points',display:'0.5'},
  {story:6,key:'repo_rate',value:6,unit:'percent',display:'6%'},
  {story:11,key:'sarov_fatalities_reported',value:5,unit:'people',display:'5'},
  {story:8,key:'fibre_project_length',value:90000,unit:'km',display:'90,000'},
  {story:9,key:'boat_fatalities_at_least',value:23,unit:'people',display:'23'},
  {story:13,key:'sextortion_accounts_removed_at_least',value:1.8,unit:'million_accounts',display:'1.8'},
  {story:27,key:'uninsured_people_estimated',value:29.8,unit:'million_people',display:'29.8'},
  {story:29,key:'additional_investment_pledge',value:100,unit:'billion_USD',display:'100'}
];
const facts=numberFacts.map((f,i)=>{
 const sourceId=`s${stories.find(s=>s.id===f.story).sourceKey}`;
 return {...f,id:`f${i+1}`,scope:`story:${f.story}`,certainty:f.story===27?'estimate':'reported',asOfUtc:sources.find(s=>s.id===sourceId).publishedUtc,sourceIds:[sourceId]};
});
const map={projection:'equirectangular',bounds:{west:-180,east:180,north:84,south:-60},viewport:{x:8,y:20,width:432,height:230},source:{name:'Natural Earth land, via world-atlas 2',url:'https://github.com/topojson/world-atlas',license:'Natural Earth public domain; world-atlas ISC'},pins:stories.map(s=>({storyId:s.id,lon:s.lon,lat:s.lat,x:(s.lon+180)/360*432+8,y:(84-s.lat)/144*230+20}))};
const edition = {
 schemaVersion:1,kind:'news',title:'Friday, 4 December 2026 — World news',date:'2026-12-04',timezone:'Etc/UTC',cutoffUtc:'2026-12-05T00:00:00Z',
 window:{startUtc:'2026-12-04T00:00:00Z',endUtc:'2026-12-05T00:00:00Z'},
  expectedStoryCount:stories.length,output:{width:1024,height:1024,minTextPx:10,minHeadlinePx:18,minBriefPx:14.5,minSourcePx:12,typographyNote:'The user-selected reference uses tiered editorial type. Headlines and sources retain distinct measured role sizes; compact metadata is smaller than the previous uniform 18px edition.'},
  stories:stories.map(s=>({...s,id:s.id,category:s.field,certainty:'reported',caption:s.caption||s.headline,eventDate:s.eventDate||'unknown',eventUtc:null,publishedUtc:sources.find(x=>x.id===`s${s.sourceKey}`).publishedUtc,utcBasis:'publication',sourceIds:[`s${s.sourceKey}`],factIds:facts.filter(f=>f.story===s.id).map(f=>f.id),location:{name:s.place,lon:s.lon,lat:s.lat}})),
 facts,assertions:[],sources,exclusions,map,
  editorialNote:'Publication/update basis means the cited report qualifies on 4 December UTC, not that every underlying event began that day. An unresolved event date is recorded as unknown, never inferred from publication. Reported source assertions are attributed, not independently confirmed.'
};
const topology = JSON.parse(fs.readFileSync(path.join(root,'assets/world-land.json'),'utf8'));
fs.writeFileSync(path.join(root,'edition.js'),`// Generated from stories.json and the recorded source metadata by build.mjs.\nwindow.NEWS_EDITION=${JSON.stringify(edition)};\nwindow.WORLD_LAND=${JSON.stringify(topology)};\n`);
fs.writeFileSync(path.join(root,'sources.json'),JSON.stringify({date:edition.date,cutoffUtc:edition.cutoffUtc,basis:edition.editorialNote,sources,exclusions},null,2));
console.log(JSON.stringify({stories:stories.length,regions:new Set(stories.map(s=>s.region)).size,fields:new Set(stories.map(s=>s.field)).size,sourcesRead:sources.filter(s=>s.verification==='read').length,sourceReview:sources.filter(s=>s.verification!=='read').map(s=>s.id)}));
