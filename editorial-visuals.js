/* Original editorial scenes for the selected 4 December reports. All pictures
   are conceptual illustrations, not photographs or incident reconstructions. */
(() => {
  const originalScene = window.scene;
  const rect = (x,y,w,h,fill,extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
  const path = (d,fill,extra='') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const line = (x,y,xx,yy,color,width=3,extra='') => `<path d="M${x} ${y}L${xx} ${yy}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;
  const circle = (x,y,r,fill,extra='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  const text = (x,y,copy,size=28,color='#243849',extra='') => `<text x="${x}" y="${y}" font-family="Inter,Arial,sans-serif" font-size="${size}" fill="${color}" ${extra}>${copy}</text>`;
  const backdrop = () => rect(0,0,600,190,'#b9d6e2')+rect(0,143,600,47,'#c9c3ae');
  const person = (x,y,scale,color='#456b7d',bag=false) => `<g transform="translate(${x} ${y}) scale(${scale})">`
    +circle(0,-48,10,'#b98567')+path('M-10-49Q-13-67 3-62Q13-60 10-47L5-54Z','#35434b')
    +path('M-11-35Q0-42 12-34L18 0 9 5-11 3-20-8Z',color)
    +path('M-10 0L-13 36H-4L2 11 8 36H18L12 0Z','#344a57')
    +line(-13,-29,-24,2,'#b98567',7)+line(12,-29,26,-4,'#b98567',7)
    +(bag?path('M22-8H40L43 19H21Z','#a47b4e')+path('M25-8Q26-19 35-15L38-8','none','stroke="#805d3b" stroke-width="3"'):'')+'</g>';
  const fact = key => {
    const item = window.NEWS_EDITION.facts.find(f => f.key === key);
    if (!item) throw new Error(`Missing illustration fact: ${key}`);
    return item;
  };
  const scenes = {
    kyiv: () => rect(0,0,600,190,'#b6d5e2')
      +path('M0 88V42H44V67H81V24H120V64H157V43H199V89H237V66H271V102H0Z','#86aebc')
      +rect(32,66,138,105,'#9caeac')+path('M170 66L193 83V172H170Z','#6d929f')
      +rect(42,75,24,26,'#dae4df')+rect(84,75,24,26,'#dae4df')+rect(126,75,24,26,'#dae4df')
      +rect(42,118,24,27,'#dae4df')+rect(84,118,24,27,'#6f909b')+rect(126,118,24,27,'#dae4df')
      +path('M207 171V79L232 71 255 45 275 65 298 48 327 77 350 73V171Z','#c6bd9f')
      +path('M232 171V108L251 95 267 116 284 89 305 112V171Z','#536d77')
      +path('M213 171L244 148 273 166 300 141 332 166 356 157 370 177Z','#a3a393')
      +path('M257 80L269 103 261 125M308 84L297 96 310 114','none','stroke="#6a7c80" stroke-width="3"')
      +path('M261 59Q232 31 254 10 282-9 285-30H344Q321 3 335 25 326 47 295 64Z','#91a6ac','opacity=".62"')
      +rect(397,132,147,35,'#eee9ce','rx="4"')+path('M414 132V109H478L499 132Z','#f5f0da')
      +rect(424,115,39,20,'#789da9')+rect(397,144,147,9,'#ba5e4d')
      +circle(423,169,12,'#304b5b')+circle(516,169,12,'#304b5b')
      +rect(500,137,6,23,'#b85446')+rect(492,145,22,6,'#b85446')
      +person(376,140,.62,'#c28c3d')+rect(366,103,16,7,'#f2ce68')
      +line(15,177,583,177,'#7f959a',3)+line(61,33,61,67,'#526e7c',3)
      +rect(64,34,33,10,'#4d83a4')+rect(64,44,33,10,'#e8c568'),
    jobs: () => {
      const october = fact('october_payroll_gain');
      const november = fact('november_jobs_lost');
      const baseline = 141;
      const pixelsPerJob = 0.00058;
      const positive = october.value * pixelsPerJob;
      const negative = november.value * pixelsPerJob;
      return rect(0,0,600,190,'#dce9ec')
        +line(94,62,558,62,'#b9cdd3',2)+line(94,102,558,102,'#b9cdd3',2)
        +line(94,baseline,558,baseline,'#547887',3,'data-chart-zero="true"')
        +text(62,149,'0',40,'#476673')
        +rect(177,baseline-positive,78,positive,'#457d99','data-chart-value="'+october.value+'" data-chart-fact="'+october.id+'"')
        +rect(386,baseline,78,negative,'#b64034','data-chart-value="'+(-november.value)+'" data-chart-fact="'+november.id+'"')
        +text(215,baseline-positive-11,'+'+october.display,40,'#245b80','text-anchor="middle" data-chart-fact="'+october.id+'"')
        +text(425,128,'−'+november.display,40,'#a9372d','text-anchor="middle" data-chart-fact="'+november.id+'"')
        +line(425,142,425,153,'#a9372d',3)
        +text(215,179,'OCT',40,'#385f72','text-anchor="middle"')
        +text(425,179,'NOV',40,'#385f72','text-anchor="middle"');
    },
    papua: () => rect(0,0,600,190,'#b5d6dd')
      +path('M0 115L72 55 129 93 205 35 293 107 365 52 451 100 525 49 600 112V190H0Z','#79a88e')
      +path('M0 146L95 92 169 133 245 79 339 141 425 88 523 137 600 96V190H0Z','#508975')
      +rect(29,133,141,41,'#b69a64')+path('M11 134L97 75 187 134Z','#d2b279')
      +line(58,127,94,90,'#a48756',3)+line(93,131,97,90,'#a48756',3)+line(132,130,101,90,'#a48756',3)
      +rect(88,142,26,32,'#506c62')
      +path('M205 190L322 127H485L589 190Z','#d6c59c')
      +path('M413 163L464 89 522 163Z','#efe5c9')+path('M464 89L483 163H522Z','#c7c6a5')
      +path('M453 163L465 127 477 163Z','#5c7b72')
      +person(276,142,.69,'#6c8290',true)+person(318,151,.45,'#b67d58')+person(361,140,.70,'#ba985e',true)
      +rect(389,158,29,22,'#d5b787')+line(402,159,402,177,'#9f825d',2),
    bank: () => backdrop()
      +rect(52,85,330,78,'#a7b4a5')+path('M29 85L218 31 407 85Z','#e4d3a8')
      +rect(42,85,353,13,'#e9dfbb')
      +[73,130,187,244,301,358].map(x=>rect(x,99,19,62,'#efe6c8')+rect(x+16,99,6,62,'#c6bd9b')).join('')
      +rect(37,164,363,14,'#7f9691')
      +path('M449 163V91H426L470 47 514 91H490V163Z','#b45c45')
      +circle(218,66,18,'#c4a55d')+text(218,77,'₹',32,'#f5e8bb','text-anchor="middle"'),
    sydney: () => rect(0,0,600,190,'#ead8af')+circle(516,65,36,'#d69841')
      +[0,1,2,3,4,5,6,7].map(i=>{
        const a=i*Math.PI/4;
        return line(516+Math.cos(a)*45,65+Math.sin(a)*45,516+Math.cos(a)*54,65+Math.sin(a)*54,'#c79140',3);
      }).join('')
      +rect(0,145,600,45,'#75a5b9')
      +path('M36 157L81 138H393L422 163H31Z','#b3a98b')
      +path('M78 143Q92 83 158 58L143 144Z','#f8edca')+path('M137 143Q171 58 244 36L218 145Z','#fff3d0')
      +path('M216 145Q256 87 319 72L297 145Z','#f5e7bd')+path('M298 145Q330 105 377 95L363 146Z','#eee0b4')
      +path('M111 144Q131 99 151 75L143 144Z','#d4c7a5')+path('M182 145Q206 88 234 56L218 145Z','#d4c7a5')
      +rect(448,84,18,72,'#f9efd8','rx="8" stroke="#bd7050" stroke-width="3"')
      +circle(457,158,17,'#b7553d')+rect(452,106,10,51,'#b7553d')
      +path('M28 178Q122 169 215 179T403 178','none','stroke="#bfd6dc" stroke-width="3"'),
    fibre: () => rect(0,0,600,190,'#c7dce2')+rect(0,150,600,40,'#c1bda4')
      +rect(31,63,117,99,'#527b89')+path('M148 63L166 78V162H148Z','#365d70')
      +[81,101,121,141].map(y=>rect(45,y,87,9,'#bdd4d8')+circle(123,y+4,2,'#d0b566')).join('')
      +rect(260,68,47,100,'#957542')+circle(262,116,52,'#a8854e','stroke="#d6bc82" stroke-width="5"')
      +circle(262,116,35,'#35647a')+circle(262,116,10,'#e0c994')
      +[0,1,2,3,4,5,6,7].map(i=>line(262+Math.cos(i*Math.PI/4)*12,116+Math.sin(i*Math.PI/4)*12,262+Math.cos(i*Math.PI/4)*44,116+Math.sin(i*Math.PI/4)*44,'#bd9b61',4)).join('')
      +path('M263 116Q348 98 356 145T527 171','none','stroke="#355e71" stroke-width="6"')
      +person(447,138,.76,'#cc9b48')+path('M437 91Q448 75 458 92Z','#e4bf62'),
    boat: () => rect(0,0,600,190,'#bad3de')+rect(0,96,600,94,'#6c9fb4')
      +path('M0 123Q61 105 122 123T244 123T366 123T488 123T610 123V190H0Z','#3d768f')
      +path('M52 91L253 123 225 159 84 136Z','#d6c49a')+path('M83 108L233 132 219 148 97 128Z','#3a6072')
      +line(156,108,141,146,'#a68f63',4)
      +path('M391 126H553L531 151H412Z','#e9e2c5')+rect(442,99,62,29,'#eef0dc')
      +rect(450,105,28,17,'#739da9')+line(483,100,483,67,'#486d7e',3)
      +circle(320,150,25,'#eee4c9','stroke="#cc8f61" stroke-width="8"')+circle(320,150,12,'#3d768f')
      +path('M9 171Q68 158 127 172M365 176Q448 160 583 176','none','stroke="#b3d0d6" stroke-width="4"'),
    tents: () => rect(0,0,600,190,'#a9c6cf')
      +path('M0 38Q73 12 155 35T325 28T600 30V0H0Z','#92acb7')
      +path('M33 157L122 60 227 157Z','#dfd1ab')+path('M122 60L226 106 248 157H227Z','#b8ba9f')
      +path('M92 157L122 102 157 157Z','#4f727b')
      +path('M283 157L364 83 461 157Z','#e4d6b4')+path('M364 83L459 118 478 157H461Z','#b5b99f')
      +path('M338 157L364 119 394 157Z','#688d94')
      +rect(0,151,600,39,'#719da9')
      +path('M0 163Q66 151 132 164T264 164T396 164T600 163M15 181Q99 169 185 181T356 181T560 180','none','stroke="#b8cfd2" stroke-width="3"')
      +[49,119,189,259,329,399,469,539].map(x=>line(x,50,x-15,79,'#647f91',2.5)).join('')
      +line(121,61,15,161,'#8e9b95',2)+line(365,83,260,162,'#8e9b95',2),
    chips: () => backdrop()
      +rect(28,87,232,66,'#7195a2')+path('M22 87L62 59H239L266 87Z','#456b7d')
      +[48,89,130,171,212].map(x=>rect(x,104,25,27,'#d4e4e4')).join('')
      +circle(411,104,70,'#355d72','stroke="#eef1df" stroke-width="5"')
      +[-40,-20,0,20,40].map(dx=>line(411+dx,45,411+dx,163,'#83adbd',2)).join('')
      +[-40,-20,0,20,40].map(dy=>line(349,104+dy,473,104+dy,'#83adbd',2)).join('')
      +rect(387,79,48,48,'#d3b468')+rect(396,88,30,30,'#244f65')
      +path('M286 151L286 91 314 91 314 151Z','#d2aa63')+path('M277 91L322 91 300 66Z','#d2aa63')
      +line(508,155,508,52,'#45677a',5)+line(508,54,569,54,'#45677a',5)+line(558,55,558,106,'#45677a',2),
    brazil: () => backdrop()
      +rect(48,94,274,63,'#a0afa8')+path('M31 95L184 52 339 95Z','#ecdfbb')
      +[70,122,174,226,278].map(x=>rect(x,101,17,57,'#f4ebd4')).join('')
      +rect(37,158,299,12,'#6e898b')
      +path('M369 48H496L521 73V169H369Z','#fff6dd','stroke="#819b9c" stroke-width="3"')
      +path('M496 48V74H521Z','#d2d5c5')+line(389,92,492,92,'#899e9d',4)+line(389,111,476,111,'#899e9d',4)
      +line(395,137,476,137,'#a57548',12)+line(430,132,450,160,'#a57548',10)
      +rect(544,74,43,30,'#488267')+path('M548 89L565 77 582 89 565 101Z','#e6c66c')+circle(565,89,6,'#315b80'),
    vaccine: () => rect(0,0,600,190,'#d5e5df')
      +rect(36,83,202,81,'#f2ecd7')+path('M20 83L61 55H225L252 83Z','#6e9496')
      +rect(116,103,38,61,'#709f9f')+rect(57,106,37,32,'#92bac2')+rect(178,106,37,32,'#92bac2')
      +rect(111,69,44,9,'#b35246')+rect(128,53,10,40,'#b35246')
      +rect(296,63,83,105,'#e9f0e4','rx="8" stroke="#749a9e" stroke-width="3"')
      +rect(307,43,61,27,'#506e7b')+rect(301,95,73,48,'#a5c7c4')
      +rect(328,103,17,31,'#f9f5df')+rect(321,110,31,17,'#f9f5df')
      +path('M427 59L448 45 514 139 494 153Z','#e9eee1','stroke="#749a9e" stroke-width="3"')
      +line(438,54,420,28,'#567786',4)+line(505,145,530,179,'#567786',3)
      +line(470,102,486,90,'#b05246',6)+line(480,117,495,106,'#b05246',3),
    rescue: () => rect(0,0,600,190,'#add0df')+path('M0 119Q90 103 180 121T360 119T600 120V190H0Z','#507f99')
      +path('M48 87L122 74 145 46 162 47 155 76 209 85 169 92 164 105 147 104 133 90 79 96Z','#36596d')
      +path('M329 88Q363 25 397 88Z','#f1e6bf','stroke="#6c8792" stroke-width="3"')
      +line(331,87,361,122,'#758f96',2)+line(396,87,365,122,'#758f96',2)
      +circle(363,126,6,'#b88467')+line(363,132,363,147,'#e7b257',7)
      +path('M292 158H442L420 180H316Z','#e0d9ba')+rect(345,144,45,14,'#e5e9d7')
      +line(368,145,368,124,'#294e65',3)+circle(368,122,4,'#f5edcf')
      +path('M21 153Q62 144 108 154M465 165Q512 155 572 165','none','stroke="#b3d0d6" stroke-width="3"'),
    constitution: () => backdrop()
      +path('M37 148Q56 89 175 89T313 148Z','#75919c')+rect(37,148,276,19,'#567786')
      +[72,116,160,204,248].map(x=>rect(x,117,20,40,'#e9e0c2')).join('')
      +rect(164,56,10,38,'#5a7682')+rect(174,54,56,12,'#4d9567')+rect(174,66,56,12,'#e8c875')+rect(174,78,56,12,'#b75f4c')
      +path('M354 48H484L511 76V170H354Z','#fff3d6','stroke="#8da2a0" stroke-width="3"')
      +path('M484 48V76H511Z','#d4d8c7')+line(375,96,486,96,'#809998',4)+line(375,116,477,116,'#809998',4)
      +circle(432,145,16,'#699685')+path('M424 145L430 151 442 137','none','stroke="#fff5dd" stroke-width="4"'),
  };
  window.scene = (name, description, variant='lead') => {
    if (!scenes[name]) return originalScene(name, description, variant);
    const title = String(description).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
    return `<svg class="scene" viewBox="0 0 600 190" preserveAspectRatio="xMidYMid ${name==='jobs'?'meet':'slice'}" role="img" aria-label="Conceptual illustration: ${title}"><title>Conceptual illustration: ${title}</title>${scenes[name]()}</svg>`;
  };
})();
