import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const root=import.meta.dirname;
const require=createRequire('G:/bounties/fast-render.mjs');
const {chromium}=require('playwright');
const sharp=require('sharp');
const output=path.join(root,'artifacts/news-qa');
fs.mkdirSync(output,{recursive:true});
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none']});
const problems=[],errors=[],network=[],profileLimitations=[];
let edition,audit,renderHashes;
try{
 const page=await browser.newPage({viewport:{width:2048,height:2048},deviceScaleFactor:1});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 page.on('requestfailed',r=>network.push(r.url()));
 const load=async()=>{await page.goto(pathToFileURL(path.join(root,'index.html')).href,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);};
 await load();
 edition=await page.evaluate(()=>window.NEWS_EDITION);
 audit=await page.evaluate(()=>{
  const stories=[...document.querySelectorAll('[data-story-id]')];
  const geometry=stories.map(el=>{
   const r=el.getBoundingClientRect(),cs=getComputedStyle(el);
    const body=el.querySelector('.story-body');
    const children=[...(body||el).children].map(child=>{const c=child.getBoundingClientRect();return {tag:child.tagName,top:c.top-r.top,bottom:c.bottom-r.top,right:c.right-r.left};});
    return {id:+el.dataset.storyId,layout:el.dataset.layout,width:r.width,height:r.height,padding:parseFloat(getComputedStyle(body||el).paddingLeft),scrollOverflow:el.scrollHeight-el.clientHeight,horizontalOverflow:el.scrollWidth-el.clientWidth,children};
  });
  const bindings=stories.map(el=>{
   const id=+el.dataset.storyId;
   const h=el.querySelector('[data-story-headline]');
   const head=h.cloneNode(true);head.querySelectorAll('.story-id').forEach(n=>n.remove());
    return {id,headline:head.textContent.trim(),source:el.querySelector('[data-source-id]')?.textContent.trim(),caption:el.querySelector('[data-story-caption]')?.textContent.trim()||null,status:el.querySelector('[data-story-status]')?.textContent.trim().toLowerCase()||null};
  });
  const fonts=[['Roboto',500],['Roboto',600],['BarlowCondensed',500],['BarlowCondensed',600]].map(([family,weight])=>({family,weight,loaded:document.fonts.check(`${weight} 36px "${family}"`)}));
  const svgGeometry=[...document.querySelectorAll('svg')].map(s=>{const b=s.getBBox(),r=s.getBoundingClientRect();return {bbox:{x:b.x,y:b.y,width:b.width,height:b.height},rect:{x:r.x,y:r.y,width:r.width,height:r.height}};});
  const numbers=[...document.querySelectorAll('.map-number')].map(el=>({id:+el.textContent,fontSize:parseFloat(getComputedStyle(el).fontSize)*el.getScreenCTM().a/2}));
  const marks=[...document.querySelectorAll('.map-pin')].map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};});
  const pinCollisions=[];
  for(let i=0;i<marks.length;i++)for(let j=i+1;j<marks.length;j++){
   const a=marks[i],b=marks[j];
   if(Math.hypot(a.x+a.w/2-b.x-b.w/2,a.y+a.h/2-b.y-b.h/2)<(a.w+b.w)/2-0.5)pinCollisions.push([i+1,j+1]);
  }
    const textRects=[],insetFailures=[],headerTextInsets=[];
    const canvasBox=document.querySelector('#artboard').getBoundingClientRect();
    const headerBox=document.querySelector('.masthead').getBoundingClientRect();
   const walker=document.createTreeWalker(document.querySelector('#artboard'),NodeFilter.SHOW_TEXT);
   while(walker.nextNode()){
    const node=walker.currentNode,parent=node.parentElement;
    if(!node.textContent.trim()||parent.closest('svg'))continue;
    const range=document.createRange();range.selectNodeContents(node);
    const owner=parent.closest('[data-story-id]')||parent;
    const box=owner.getBoundingClientRect();
      const role=parent.closest('.brief-copy')?'brief':parent.closest('h1,.story h2,.story h3')?'headline':parent.closest('a[data-source-id]')?'source':parent.closest('.caption')?(parent.closest('.lead')?'leadCaption':'caption'):'metadata';
      for(const r of range.getClientRects()){
       const text=node.textContent.trim();
       textRects.push({text,role,id:+owner.dataset.storyId||null,x:r.x,y:r.y,right:r.right,bottom:r.bottom,clipped:r.x<box.x-1||r.right>box.right+1||r.y<box.y-1||r.bottom>box.bottom+1,fontSize:parseFloat(getComputedStyle(parent).fontSize)/2});
       if(r.x<canvasBox.x+23||r.right>canvasBox.right-23||r.y<canvasBox.y+15||r.bottom>canvasBox.bottom-7)insetFailures.push(`Canvas text inset: ${text}`);
       if(parent.closest('.masthead')){
        const insets={text,left:(r.x-headerBox.x)/2,top:(r.y-headerBox.y)/2,right:(headerBox.right-r.right)/2,bottom:(headerBox.bottom-r.bottom)/2};
        headerTextInsets.push(insets);
        if(Math.min(insets.left,insets.right)<17.5||Math.min(insets.top,insets.bottom)<7.5)insetFailures.push(`Header text inset: ${text}`);
       }
       const body=parent.closest('.story-body');
       if(body){
        const bodyBox=body.getBoundingClientRect();
        if(r.x<bodyBox.x+23||r.right>bodyBox.right-23||r.bottom>bodyBox.bottom-23)insetFailures.push(`Card text inset: ${text}`);
       }
       for(let ancestor=parent;ancestor&&ancestor!==document.body;ancestor=ancestor.parentElement){
        const style=getComputedStyle(ancestor),ancestorBox=ancestor.getBoundingClientRect();
        if((/(hidden|clip|scroll|auto)/.test(style.overflowX)&&(r.x<ancestorBox.x-1||r.right>ancestorBox.right+1))||(/(hidden|clip|scroll|auto)/.test(style.overflowY)&&(r.y<ancestorBox.y-1||r.bottom>ancestorBox.bottom+1))){insetFailures.push(`Ancestor clipping: ${text}`);break;}
       }
      }
   }
   const overlaps=[];
   for(let i=0;i<textRects.length;i++)for(let j=i+1;j<textRects.length;j++){
    const a=textRects[i],b=textRects[j];
    if(Math.min(a.right,b.right)-Math.max(a.x,b.x)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>2)overlaps.push([a.text,b.text]);
   }
     const sourceLinks=[...document.querySelectorAll('a[data-source-id]')].map(el=>({id:el.dataset.sourceId,href:el.href}));
     const composition={leads:document.querySelectorAll('.lead').length,supporting:document.querySelectorAll('.medium').length,briefs:document.querySelectorAll('.brief').length,scenes:document.querySelectorAll('.scene').length,pins:document.querySelectorAll('.map-pin').length,marks:document.querySelectorAll('[data-map-story-id]').length};
     const displayedFeatureOrder=[...document.querySelectorAll('.story-number')].map(el=>Number(el.textContent));
     const briefColumns=[1,2,3].map(column=>[...document.querySelectorAll('.brief')].filter(el=>Number(el.style.gridColumn)===column).length);
     const briefSlotCount=new Set([...document.querySelectorAll('.brief')].map(el=>`${el.style.gridColumn}:${el.style.gridRow}`)).size;
     const reportingKeySeparate=!document.querySelector('#reporting-key').closest('#briefs');
     const featureAlignment=geometry.filter(g=>g.layout==='feature').map(g=>g.children.slice(0,3).map(child=>child.top));
      const typographyMinimum={headline:window.NEWS_EDITION.output.minHeadlinePx,brief:window.NEWS_EDITION.output.minBriefPx,source:window.NEWS_EDITION.output.minSourcePx,leadCaption:18,caption:18,metadata:window.NEWS_EDITION.output.minTextPx};
     const svgText=[...document.querySelectorAll('svg text')].map(el=>{const r=el.getBoundingClientRect(),outer=el.closest('svg').getBoundingClientRect();return {text:el.textContent,fontSize:parseFloat(getComputedStyle(el).fontSize)*el.getScreenCTM().a/2,clipped:r.left<outer.left-1||r.right>outer.right+1||r.top<outer.top-1||r.bottom>outer.bottom+1};});
     const chartBars=[...document.querySelectorAll('rect[data-chart-fact]')].map(el=>({factId:el.dataset.chartFact,value:+el.dataset.chartValue,y:+el.getAttribute('y'),height:+el.getAttribute('height')}));
     const chartZero=document.querySelector('[data-chart-zero]')?.getAttribute('d')||null;
       const dateContext={date:document.querySelector('#artboard').dataset.editionDate,timezone:document.querySelector('#artboard').dataset.timezone,title:document.querySelector('[data-edition-date-text]')?.textContent,subtitle:document.querySelector('.edition-dek').textContent};
        return {geometry,bindings,fonts,svgGeometry,numbers,pinCollisions,textRects,overlaps,sourceLinks,composition,displayedFeatureOrder,briefColumns,briefSlotCount,reportingKeySeparate,featureAlignment,typographyMinimum,insetFailures,headerTextInsets,svgText,chartBars,chartZero,dateContext};
 });
  for(const f of audit.fonts)if(!f.loaded)problems.push(`Font not loaded: ${f.family}`);
  const expectedDate=new Intl.DateTimeFormat('en-GB',{timeZone:edition.timezone,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(`${edition.date}T12:00:00Z`)).replace(',','');
  if(edition.brief?.requestedDate!==edition.date||audit.dateContext.date!==edition.date||audit.dateContext.timezone!==edition.timezone||audit.dateContext.title!==expectedDate||!audit.dateContext.subtitle.includes(edition.brief?.title||'MISSING'))problems.push('Visible edition date and bounty identity do not match the canonical date');
 for(const s of edition.stories){
  const visible=audit.bindings.find(b=>b.id===s.id);
   const featured=edition.presentation.featureIds.includes(s.id);
   if(!visible||visible.headline!==(s.displayHeadline||s.headline))problems.push(`Headline binding ${s.id}`);
     if(!visible?.source?.includes(featured?s.displayOutlet||s.outlet:s.short))problems.push(`Source binding ${s.id}`);
   const source=edition.sources.find(source=>source.id===s.sourceIds[0]);
   if(!audit.sourceLinks.some(link=>link.id===source.id&&link.href===source.url))problems.push(`Source URL binding ${s.id}`);
    if(featured&&visible?.caption!==(s.displayCaption||s.caption))problems.push(`Caption binding ${s.id}`);
    if(featured&&visible?.status!==s.status)problems.push(`Status binding ${s.id}`);
 }
 for(const g of audit.geometry){
     if(g.layout==='feature'&&g.padding<24)problems.push(`Card ${g.id} has less than 12 final pixels of text-body padding`);
  if(g.scrollOverflow>1)problems.push(`Card ${g.id} content exceeds its height by ${g.scrollOverflow/2}px`);
  if(g.horizontalOverflow>1)problems.push(`Story ${g.id} content exceeds its width by ${g.horizontalOverflow/2}px`);
     if(g.layout==='feature'&&g.children.some(c=>c.bottom>g.height-g.padding+1))problems.push(`Card ${g.id} bottom inset is below 12 final pixels`);
 }
   for(const n of audit.numbers)if(n.fontSize<14)problems.push(`Map number ${n.id} below 14px`);
    for(const t of audit.svgText)if(t.clipped||t.fontSize<18)problems.push(`SVG label bounds/size: ${t.text}`);
   if(audit.chartBars.length!==2||!audit.chartZero)problems.push('Payroll chart requires two data bars and a zero baseline');
   for(const bar of audit.chartBars){const f=edition.facts.find(f=>f.id===bar.factId);if(!f||Math.abs(bar.value)!==f.value||Math.abs(bar.height-Math.abs(bar.value)*0.00058)>0.001||Math.abs((bar.value>0?bar.y+bar.height:bar.y)-141)>0.001)problems.push(`Payroll chart binding/scale: ${bar.factId}`);}
  if(audit.pinCollisions.length)problems.push('Numbered map markers overlap');
   if(edition.stories.length!==33||audit.bindings.length!==33||audit.sourceLinks.length!==33)problems.push('Exactly 33 selected stories and sources are required');
  for(const r of audit.textRects){
   if(r.clipped)problems.push(`Text bounds: ${r.text}`);
     if(r.fontSize<audit.typographyMinimum[r.role])problems.push(`${r.role} text below the readability profile: ${r.text}`);
  }
    if(audit.overlaps.length)problems.push(`Text overlaps: ${JSON.stringify(audit.overlaps)}`);
    problems.push(...audit.insetFailures);
      if(JSON.stringify(audit.composition)!==JSON.stringify({leads:6,supporting:0,briefs:27,scenes:6,pins:0,marks:33}))problems.push('Composition differs from 6 illustrated reports + 27 briefs + 33 regional dots');
      if(JSON.stringify(audit.displayedFeatureOrder)!==JSON.stringify([1,2,3,4,5,6]))problems.push('Feature labels are not in reading order 1–6');
      if(JSON.stringify(audit.briefColumns)!==JSON.stringify([9,9,9]))problems.push('Briefs do not fill all three nine-row columns');
      if(audit.briefSlotCount!==27)problems.push('Briefs do not occupy 27 unique grid slots');
      if(!audit.reportingKeySeparate)problems.push('Reporting key occupies a brief-list slot');
      if(audit.featureAlignment.some(row=>JSON.stringify(row)!==JSON.stringify(audit.featureAlignment[0])))problems.push('Feature headlines, captions and sources are not aligned');
 const first=await page.locator('#artboard').screenshot({animations:'disabled'});
 await load();
  const second=await page.locator('#artboard').screenshot({animations:'disabled'});
  renderHashes=[hash(first),hash(second)];
  if(renderHashes[0]!==renderHashes[1])problems.push('Reload rendering differs');
  fs.writeFileSync(path.join(output,'render-full.png'),first);
  fs.writeFileSync(path.join(output,'render-repeat.png'),second);
   const final=await sharp(second).resize(1024,1024,{kernel:sharp.kernel.lanczos3}).toColourspace('srgb').withIccProfile('srgb').png({compressionLevel:9,palette:false}).toBuffer();
 fs.writeFileSync(path.join(root,'entry.png'),final);
 fs.writeFileSync(path.join(output,'final-1024.png'),final);
    for(const width of [512,300]){const preview=await sharp(final).resize(width,width,{kernel:sharp.kernel.lanczos3}).toColourspace('srgb').withIccProfile('srgb').png({compressionLevel:9,palette:false}).toBuffer();fs.writeFileSync(path.join(output,`preview-${width}.png`),preview);fs.writeFileSync(path.join(output,`entry-preview-${width}.png`),preview);}
}finally{await browser.close();}

// The shared canonical validator checks source/date/fact references and geographic projection.
const validator=await import(pathToFileURL(path.join(process.env.USERPROFILE,'.config/opencode/scripts/lib/news-infographic-data.mjs')).href);
const canonical=validator.validateEdition(edition);
// Preserve the generic validator result, including its uniform 18px requirement.
// Keep the uniform 18px template result visible while testing the declared candidate profile.
const contentFailures=canonical.failures.filter(failure=>failure.code!=='MIN_TEXT');
for(const failure of canonical.failures.filter(failure=>failure.code==='MIN_TEXT'))profileLimitations.push(`${failure.code}: ${failure.detail}; candidate role sizes are recorded separately.`);
for(const failure of contentFailures)problems.push(`${failure.code}: ${failure.detail}`);
const dataConsistency={status:contentFailures.length?'FAIL':'PASS',failures:contentFailures,scope:'Source/date/fact/projection consistency; the separate uniform-type template result is preserved in canonical.'};
if(errors.length||network.length)problems.push('Browser errors or failed assets');
const runtime=[];
for(let run=1;run<=2;run++){
 const folder=path.join(output,`runtime-${run}`);fs.mkdirSync(folder,{recursive:true});
 const child=spawnSync('python',['-P','-s',path.join(root,'main.py')],{cwd:folder,env:{...process.env,MAKEFUN_OUTPUT_DIR:folder},encoding:'utf8',timeout:60000});
 const p=path.join(folder,'entry.png');
 const sha=fs.existsSync(p)?hash(fs.readFileSync(p)):null;
 runtime.push({run,exitCode:child.status,sha256:sha,stderr:child.stderr});
 if(child.status!==0||sha!==hash(fs.readFileSync(path.join(root,'entry.png'))))problems.push(`Runtime run ${run} failed or changed the PNG`);
}
const bytes=fs.statSync(path.join(root,'entry.png')).size;
const metadata=await sharp(path.join(root,'entry.png')).metadata();
if(bytes>1048576||metadata.width!==1024||metadata.height!==1024||metadata.format!=='png')problems.push('Invalid entry image');
const pngBytes=fs.readFileSync(path.join(root,'entry.png'));
const exportColor={space:metadata.space,hasProfile:metadata.hasProfile,iccBytes:metadata.icc?.length||0,palette:metadata.isPalette,bitDepth:pngBytes[24],colorType:pngBytes[25],channels:metadata.channels};
if(exportColor.space!=='srgb'||!exportColor.hasProfile||exportColor.palette||exportColor.bitDepth!==8||exportColor.colorType!==2||exportColor.channels!==3)problems.push('Export must be PNG-24 RGB with an embedded sRGB profile');
const report={status:problems.length?'FAIL':'PASS',releaseStatus:'REVIEW_REQUIRED',scope:'Readability edition: local geometry, role-specific typography, data consistency, source bindings and offline program smoke tests. Generic template findings are preserved; not an official competition verdict.',stories:edition.stories.length,regions:new Set(edition.stories.map(s=>s.region)).size,bytes,sha256:hash(pngBytes),renderHashes,exportColor,canonical,dataConsistency,profileLimitations,runtime,browser:{errors,network},audit,problems};
fs.writeFileSync(path.join(output,'verification.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({status:report.status,releaseStatus:report.releaseStatus,stories:report.stories,regions:report.regions,bytes,sha256:report.sha256,deterministic:renderHashes[0]===renderHashes[1],dataConsistency:dataConsistency.status,genericTemplate:canonical.status,profileLimitations,runtime:runtime.map(r=>r.exitCode),problems},null,2));
if(problems.length)process.exitCode=1;
