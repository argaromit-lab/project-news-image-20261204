import fs from 'node:fs';
import path from 'node:path';

const root = import.meta.dirname;
const stories = JSON.parse(fs.readFileSync(path.join(root,'stories.json'),'utf8'));
const research = JSON.parse(fs.readFileSync('G:/kits/news-image-20261204-samples/evidence/research.json','utf8'));
const exclusions = [
  {headline:'Huang Senate hearing',eventDate:'2026-12-03',reason:'Hearing occurred on the previous day'},
  {headline:'Carney climate plan',eventDate:'2026-12-03',reason:'Announced on 3 December'},
  {headline:'UK steel-plant charges',eventDate:'2026-12-03',reason:'Charges announced on the previous day'},
  {headline:'Haiti raid announcement',eventDate:'2026-12-03',reason:'Previous-day announcement of an earlier operation'},
  {headline:'Minnesota recount',eventDate:'2026-12-03',reason:'Recount result announced on 3 December'}
];
const sources = stories.map(s=>{
  const found=research.find(r=>r.id===s.id);
  const published = found?.published && Number.isFinite(Date.parse(found.published)) ? new Date(found.published).toISOString() : null;
  const raw=fs.readFileSync(`G:/kits/news-image-20261204-samples/evidence/${s.id}.html`,'utf8');
  const changed=raw.match(/dateModified["']?\s*:\s*["']([^"']+)/)?.[1];
  const updated=changed&&Number.isFinite(Date.parse(changed))?new Date(changed).toISOString():null;
  const reportTime=s.id===1&&updated?updated:published;
  return {id:`s${s.id}`,name:s.outlet,abbreviation:s.short,url:s.url,evidence:found?.title||s.headline,publishedUtc:reportTime,firstPublishedUtc:published,updatedUtc:updated,accessedUtc:found?.accessedUtc||null,httpStatus:found?.http||null,verification:found?.http===200&&published?'read':'review_required'};
});
const numberFacts=[
 {story:1,key:'fatalities_reported',value:2,unit:'people',display:'2'},
 {story:1,key:'injuries_at_least',value:11,unit:'people',display:'11'},
 {story:2,key:'november_jobs_lost',value:6000,unit:'jobs',display:'6,000'},
 {story:3,key:'papua_deaths_at_least',value:62,unit:'people',display:'62'},
 {story:6,key:'repo_rate_increase',value:0.5,unit:'percentage_points',display:'0.5'},
 {story:7,key:'sarov_fatalities_reported',value:5,unit:'people',display:'5'},
 {story:9,key:'fibre_project_length',value:90000,unit:'km',display:'90,000'},
 {story:10,key:'boat_fatalities_at_least',value:23,unit:'people',display:'23'},
 {story:15,key:'sextortion_accounts_removed_at_least',value:1.8,unit:'million_accounts',display:'1.8'},
 {story:30,key:'uninsured_people_estimated',value:29.8,unit:'million_people',display:'29.8'},
 {story:32,key:'drugs_incinerated_at_least',value:10.7,unit:'tonnes',display:'10.7'},
 {story:33,key:'additional_investment_pledge',value:100,unit:'billion_USD',display:'100'}
];
const facts=numberFacts.map((f,i)=>({...f,id:`f${i+1}`,scope:`story:${f.story}`,certainty:f.story===30?'estimate':'reported',asOfUtc:sources.find(s=>s.id===`s${f.story}`).publishedUtc,sourceIds:[`s${f.story}`]}));
const map={projection:'equirectangular',bounds:{west:-180,east:180,north:84,south:-60},viewport:{x:8,y:20,width:432,height:230},source:{name:'Natural Earth land, via world-atlas 2',url:'https://github.com/topojson/world-atlas',license:'Natural Earth public domain; world-atlas ISC'},pins:stories.map(s=>({storyId:s.id,lon:s.lon,lat:s.lat,x:(s.lon+180)/360*432+8,y:(84-s.lat)/144*230+20}))};
const edition = {
 schemaVersion:1,kind:'news',title:'Friday, 4 December 2026 — World news',date:'2026-12-04',timezone:'Etc/UTC',cutoffUtc:'2026-12-05T00:00:00Z',
 window:{startUtc:'2026-12-04T00:00:00Z',endUtc:'2026-12-05T00:00:00Z'},
 expectedStoryCount:stories.length,output:{width:1024,height:1024,minTextPx:18},
 stories:stories.map(s=>({...s,id:s.id,category:s.field,certainty:'reported',caption:s.caption||s.headline,eventDate:'2026-12-04',eventUtc:null,publishedUtc:sources.find(x=>x.id===`s${s.id}`).publishedUtc,utcBasis:'publication',sourceIds:[`s${s.id}`],factIds:facts.filter(f=>f.story===s.id).map(f=>f.id),location:{name:s.place,lon:s.lon,lat:s.lat}})),
 facts,assertions:[],sources,exclusions,map,
 editorialNote:'Publication basis means the cited report was published on 4 December UTC, not a claim that every underlying event began that day. Reported source assertions are attributed, not independently confirmed.'
};
const topology = JSON.parse(fs.readFileSync(path.join(root,'assets/world-land.json'),'utf8'));
fs.writeFileSync(path.join(root,'edition.js'),`// Generated from stories.json and the recorded source metadata by build.mjs.\nwindow.NEWS_EDITION=${JSON.stringify(edition)};\nwindow.WORLD_LAND=${JSON.stringify(topology)};\n`);
fs.writeFileSync(path.join(root,'sources.json'),JSON.stringify({date:edition.date,cutoffUtc:edition.cutoffUtc,basis:edition.editorialNote,sources,exclusions},null,2));
console.log(JSON.stringify({stories:stories.length,regions:new Set(stories.map(s=>s.region)).size,fields:new Set(stories.map(s=>s.field)).size,sourcesRead:sources.filter(s=>s.verification==='read').length,sourceReview:sources.filter(s=>s.verification!=='read').map(s=>s.id)}));
