// Octagonal rings use unit edges. Four 45° sloped squares and four
// equilateral corner triangles take them to a one-unit square at either end.
function octagonKit({add},cx=0,cz=0){
 const q=Math.SQRT1_2,a=.5+q;
 const ring=[[-.5,a],[.5,a],[a,.5],[a,-.5],[.5,-a],[-.5,-a],[-a,-.5],[-a,.5]];
 const inner=[[-.5,.5],[.5,.5],[.5,-.5],[-.5,-.5]];
 const pt=(i,y)=>[cx+ring[i%8][0],y,cz+ring[i%8][1]];
 const sq=(i,y)=>[cx+inner[i%4][0],y,cz+inner[i%4][1]];
 function belt(i,y,h,c,shape=0){add(shape,c,pt(i,y),pt(i+1,y),pt(i+1,y+h),pt(i,y+h))}
 function petal(j,y,dir,c,d){
  const h=y+dir*q;
  add(0,c,sq(j,y),sq(j+1,y),pt(j*2+1,h),pt(j*2,h));
  add(1,d,pt(j*2+1,h),pt(j*2+2,h),sq(j+1,y))
 }
 function cap(y,c){add(0,c,...[0,1,2,3].map(i=>sq(i,y)))}
 function spike(i,y,c){add(3,c,pt(i,y),pt(i+1,y),[cx,y+sqrt(L*L-a*a),cz])}
 return {pt,sq,belt,petal,cap,spike,q,a}
}
const rainbow=[R,O,Y,G,A,B,P,M];
function lastPlan(tip,ranges){
 const m=models.at(-1);m.tip=tip;
 if(ranges.length)assemblyPlan(m,ranges)
}
model('彩虹热气球',4,4,'sky',[.46,.22],tools=>{
 const {stage,add}=tools,{cap,petal,belt,sq,q}=octagonKit(tools);
 const neck=1.5,waist=neck+q,top=waist+1+q;
 stage('放下吊篮底板，沿四边围上小长方形');cap(0,O);
 for(let j=0;j<4;j++)add(HALF,j%2?O:Y,sq(j,0),sq(j+1,0),sq(j+1,.5),sq(j,.5));
 stage('竖起四个方框，围成稳固的支架');
 for(let j=0;j<4;j++)add(FRAME,j%2?B:A,sq(j,.5),sq(j+1,.5),sq(j+1,neck),sq(j,neck));
 stage('另放一片蓝方片，作为下半球的底');cap(neck,B);
 stage('扶住两片斜方片，接上相邻的三角片');
 for(let j of [0,1])petal(j,neck,1,[R,G][j],j?A:O);
 stage('接好另一半，围成八边形碗口');
 for(let j of [2,3])petal(j,neck,1,j===2?B:P,j===2?P:M);
 stage('金色顶片朝下平放，倒着拼上半球');cap(top,Y);
 for(let k=0;k<2;k++){
  stage(k?'补齐另一半，合围八边形开口':'用两片方片和两片三角向外扩');
  for(let j of [2*k,2*k+1])petal(j,top,-1,[Y,G,A,M][j],[O,B,P,R][j])
 }
 for(let k=0;k<2;k++){
  stage(k?'加上另外四片，围紧彩虹腰带':'沿碗口竖起四片彩色方片');
  for(let i=k*4;i<k*4+4;i++)belt(i,waist,1,rainbow[i])
 }
});
lastPlan('先搭好吊篮。上下球壳分开拼，扩口时用手扶住斜面。上半球倒着做，最后请大人双手托住八边形边缘，整体翻正并对齐八条边。吸力不足时把球体单独放在桌上。',[
 [3,5,'下半球','托住下半球，把底片对准吊篮的四个方框'],
 [6,10,'上半球','双手托住上半球，翻正后对齐八条边',Math.PI]
]);

// A deep-sea sub and an airship share the same horizontal, octagonal frame.
// The middle section is a strip of eight squares per bay.
function hull(tools,h){
 const {add}=tools;
 const trans=([x,y,z])=>[y,h+x,z];
 const kit=octagonKit({add:(t,c,...v)=>add(t,c,...v.map(trans))});
 const end=(x,dir,col,tip)=>{
  kit.cap(x+dir*kit.q,tip);
  for(let j=0;j<4;j++)kit.petal(j,x+dir*kit.q,-dir,col,j%2?tip:col);
 };
 const skin=(x,i,c,shape)=>kit.belt(i,x,1,c,shape);
 return {skin,end,pt:(i,x)=>trans(kit.pt(i,x)),q:kit.q,a:kit.a}
}
model('深海潜艇',2,4,'sky',[.58,.36],tools=>{
 const {stage,add}=tools,a=.5+Math.SQRT1_2,{skin,end}=hull(tools,a);
 stage('并排放三片深蓝底板');for(let x=0;x<3;x++)skin(x,6,B);
 for(let [index,i] of [5,7,4,0,3,1].entries()){
  stage('沿艇身接第 '+(index+1)+' 条侧带，扶稳两端');
  for(let x=0;x<3;x++)skin(x,i,[Y,O,Y,B,A,B,B,B][i],i===0?FRAME:0)
 }
 stage('合拢顶部，给中间留出瞭望台');for(let x=0;x<3;x++)skin(x,2,Y);
 stage('另围左端的八边形尾罩');end(0,-1,O,B);
 stage('另围右端的黄色艇首');end(3,1,Y,O);
 stage('围起瞭望台和两侧的方窗');
 for(let i of [1,2])add(0,B,[i,2*a,-.5],[i,2*a,.5],[i,2*a+1,.5],[i,2*a+1,-.5]);
 for(let z of [-.5,.5])add(CROSS,A,[1,2*a,z],[2,2*a,z],[2,2*a+1,z],[1,2*a+1,z]);
 add(0,Y,[1,2*a+1,-.5],[2,2*a+1,-.5],[2,2*a+1,.5],[1,2*a+1,.5])
});
lastPlan('艇身从底部开始，两侧交替围合，请大人帮助扶住。两端的罩子分别拼好再从侧面扣上。',[
 [9,9,'尾罩','转正尾罩，向右扣住艇尾',0,'left'],[10,10,'艇首','向左推入整组艇首，沿八边压紧',0,'right']
]);
model('星云飞艇',4,4,'sky',[.49,.29],tools=>{
 const {stage,add,base}=tools,a=.5+Math.SQRT1_2;
 const {skin,pt,end}=hull(tools,a+1);
 stage('两块地板上围起带舷窗的吊舱');
 for(let x of [1,2]){
  base(x,0,-.5,P);
  for(let z of [-.5,.5])add(FRAME,Y,[x,0,z],[x+1,0,z],[x+1,1,z],[x,1,z])
 }
 for(let x of [1,2,3])add(0,B,[x,0,-.5],[x,0,.5],[x,1,.5],[x,1,-.5]);
 stage('在桌面拼出底面，再接起两侧斜面');
 for(let x=0;x<4;x++)for(let i of [6,5,7])skin(x,i,i===6?P:B);
 for(let i of [0,4]){
  stage(i?'合上背面的紫色条带':'接正面的渐变彩条');
  for(let x=0;x<4;x++)skin(x,i,[M,R,O,Y][x])
 }
 stage('两侧往里斜，合上青色顶带');
 for(let x=0;x<4;x++)for(let i of [1,3,2])skin(x,i,i===2?A:G);
 stage('另拼前端的八边形罩');end(4,1,Y,O);
 stage('把底边围成八边形，扶住长三角合拢尾锥');
 for(let i=0;i<8;i++)add(3,i%2?M:P,pt(i,0),pt(i+1,0),[-sqrt(L*L-a*a),a+1,0])
});
lastPlan('先围好吊舱，再在桌上合拢飞艇的筒身。请两人从两端托住筒身，放稳后再对称装好两端。',[
 [2,5,'艇身','从两端托起艇身，底面中央对准吊舱'],[6,6,'前罩','把前罩转正，整组吸到艇身右端',0,'right'],[7,7,'尾锥','扶住尾锥，扣紧左端八条边',-Math.PI/2,'left']
]);

model('极地天文台',4,3,'lilac',[.49,.35],tools=>{
 const {stage,add}=tools,{pt,belt,cap,petal,q}=octagonKit(tools);
 stage('先接四片立墙，正面留拱门');
 for(let i=0;i<8;i++){
  if(i===4)stage('再接四片，围成正八边形');
  belt(i,0,1,i%2?B:A,!i?ARCH:i%2?0:FRAME);
 }
 stage('用四片矮窗和四片小长方形围一圈');
 for(let i=0;i<8;i++)belt(i,1,.5,i%2?O:Y,i%2?HALF:SLOT);
 stage('把顶部方窗平放，接上第一对相邻斜面');cap(1.5+q,A);
 for(let j of [0,1])petal(j,1.5+q,-1,B,P);
 stage('补好另外两面，围成八边形穹顶');
 for(let j of [2,3])petal(j,1.5+q,-1,P,M)
});
lastPlan('先把八面墙在平地围成闭环，短边相接时扶住相邻片。把顶罩倒过来拼，合拢时一人扶墙，一人扣顶。',[[4,5,'穹顶','把穹顶翻正，八条边与矮窗对齐',Math.PI]]);

model('彩虹马戏篷',5,4,'peach',[.38,.24],tools=>{
 const {stage,add}=tools,{pt,belt,spike}=octagonKit(tools);
 stage('用八片小长方形围起彩色矮墙');
 for(let i=0;i<8;i++)belt(i,0,.5,rainbow[i],HALF);
 stage('交替装上方框和拱门，围一圈');
 for(let i=0;i<8;i++)belt(i,.5,1,i%2?Y:M,i%2?FRAME:ARCH);
 stage('在底部向外铺出八瓣花台');
 for(let i=0;i<8;i++){
  const a=pt(i,0),b=pt(i+1,0),t=i*Math.PI/4;
  add(1,rainbow[i],a,b,[(a[0]+b[0])/2+H*Math.sin(t),0,(a[2]+b[2])/2+H*Math.cos(t)])
 }
 stage('扶住相邻的四片长三角，尖端靠拢');
 for(let i=0;i<4;i++)spike(i,1.5,i%2?Y:R);
 stage('合拢另一半，底边摆成八边形');
 for(let i=4;i<8;i++)spike(i,1.5,i%2?Y:R)
});
lastPlan('八片门窗围成马戏团的看台，先合拢彩条篷，再托着底边盖到门框上。',[[4,5,'彩条篷','托住篷底，整体盖到八片门窗上']]);

model('玉兔花灯',3,3,'mint',[.4,.25],({stage,base,side,face,add,pyramid})=>{
 const {panel,wing}=facade(add);
 stage('并排铺好两片底板，围出双格灯座');
 for(let i of [0,1]){base(i,0,0,M);face(i,0,0,P);panel(ARCH,Y,i,0,1);base(i,1,0,O)}
 for(let i of [0,1,2])side(i,0,0,O);
 stage('在两边接上扇形小脚');for(let z of [0,1]){wing(M,0,z,-1);wing(M,2,z,1)}
 stage('另拼两格宽的脸，正面用两个小窗框');
 for(let i of [0,1]){face(i,1,0,B);panel(FRAME,M,i,1,1)}
 for(let i of [0,1,2])side(i,1,0,A);
 stage('用八片长三角合拢两只长耳朵');
 for(let i of [0,1])pyramid(i,2,0,M,P,true)
});
lastPlan('两只耳朵先与脸部连好。抬起时请双手托住脸颊，别拎耳尖。',[[3,4,'兔头','两手托住脸颊，把兔头接到灯座上']]);

model('赤焰穿梭机',4,3,'sky',[.55,.24],({stage,base,add,block,side,face,pyramid})=>{
 const {panel}=facade(add);
 stage('搭出正中的发动机底座');block(0,0,0,R,O,Y);
 stage('两侧搭出落地的副舱');
 for(let x of [-1,1])block(x,0,0,B,A,null);
 stage('用直角三角片做两对斜撑翼');
 for(let z of [0,1])for(let k of [-1,1]){
  const x=k<0?-1:2;
  add(2,O,[x,0,z],[x,1,z],[x+k,0,z])
 }
 stage('给两侧副舱合上小尖顶');for(let i of [-1,1])pyramid(i,1,0,B,P);
 stage('另搭两层驾驶舱，前面装四格窗');
 for(let i of [1,2]){
  side(0,i,0,R);side(1,i,0,R);face(0,i,0,Y);panel(i===1?0:CROSS,i===1?O:A,0,i,1);
  if(i===1)base(0,2,0,O)
 }
 stage('给驾驶舱合上红色长尖顶');pyramid(0,3,0,R,M,true)
});
lastPlan('两侧翼尖贴地。先稳住底座，托住驾驶舱下缘，把舱体接到中间。',[[5,6,'驾驶舱','托住舱体，整组放在正中底座上']]);

model('双帆海湾',2,4,'sky',[.53,.36],({stage,block,add,base,side})=>{
 stage('搭两条并排的船体，中间留一格水道');
 for(let z of [0,2])for(let x=0;x<4;x++)block(x,0,z,x%2?A:B,B,G);
 stage('用两块方片横跨水道，连成甲板');for(let x of [1,2])base(x,1,1,Y);
 for(let x of [0,4]){
  stage(x?'给船尾接上斜撑和小平台':'给船头接上斜撑和小平台');
  for(let z of [0,2]){
   for(let k of [z,z+1])add(2,A,[x,0,k],[x,1,k],[x+(x?1:-1),1,k]);
   base(x?x:-1,1,z,A)
  }
 }
 for(let [x,z,c,d] of [[1,0,Y,O],[2,2,M,R]]){
  stage('在桌上用两片等边三角和两片方片围出帆座');
  for(let k of [z,z+1])add(1,c,[x,1,k],[x+1,1,k],[x+.5,1+H,k]);
  for(let k of [x,x+1])add(0,d,[k,1,z],[k,1,z+1],[x+.5,1+H,z+1],[x+.5,1+H,z]);
 }
});
lastPlan('每面帆都先围成三角柱，再把底部四边扣紧甲板。',[[5,5,'金帆','把金帆放在后侧船体的第二格'],[6,6,'红帆','把红帆放在前侧船体的第三格']]);
models[45].showcase=models[45].groups[1];

// Earlier models keep their IDs and the user's existing bookmarks.
function retrofit(name,ranges,edits={},tip){
 const m=models.find(item=>item.name===name);
 for(const [n,label] of Object.entries(edits))m.steps[n-1]=label;
 if(tip)m.tip=tip;
 assemblyPlan(m,ranges)
}
retrofit('彩虹摩天轮',[
 [4,6,'后轮盘','扶住圆心和底边，把后轮盘立到轮座后沿',-Math.PI/2],
 [9,11,'前轮盘','托住前轮盘，对齐轮圈从正面扣上',-Math.PI/2,'front']
],{6:'补齐最后四片，保持后轮盘平放',9:'另在桌上平拼前轮盘的四片',10:'向同一方向再拼四片长三角'},
 '两面轮盘都要平放拼好。装后轮盘时请大人托住圆心，另一人接上两侧的轮圈，最后扣好前轮盘。这个模型不能转动。');
const planetR=1/(2*Math.sin(Math.PI/5));
retrofit('水晶星球',[[4,4,'五角球冠','拿起球冠，稍微倾斜，贴合球身五条边',-Math.atan2(sqrt(1-planetR*planetR),planetR*Math.cos(Math.PI/5))]],{4:'五片等边三角合拢，底边摆成五边形'});
retrofit('水晶海龟',[[9,10,'龟背','托住六角形底边，把龟背安到龟壳上']]);
retrofit('森林小屋',[[4,4,'红屋顶','托住红屋顶，盖在左边的小屋上'],[5,5,'橙屋顶','把橙屋顶安到右边的小屋上']]);
retrofit('山谷隧道',[[7,7,'长屋顶','双手托住两端，装到隧道正中']],{7:'先拼两片山墙和左右两面斜屋顶'});
retrofit('海港小镇',[[4,4,'灯塔顶','把蓝色尖顶放在灯塔上'],[10,10,'船篷','把整座船篷扣在船舱上']],{4:'四片长三角拼成蓝色尖顶',10:'用四片等边三角围出船篷'});
retrofit('火星发射场',[[9,9,'火箭头','一人扶住火箭主舱，一人对准舱顶放下'],[15,15,'指示灯','把指示灯放到发射架顶端']],{9:'扶住长三角，合拢火箭头',15:'把四片三角形围成指示灯'});
for(const [name,n,unit,target] of [
 ['彩虹城堡',8,'红尖塔','中间的城楼'],['星际火箭',4,'火箭头','驾驶舱'],['月球基地',6,'天线塔','中央瞭望台'],
 ['海边灯塔',4,'灯塔顶','灯室'],['太空卫星',4,'天线罩','机身'],['云端宫殿',7,'金色塔顶','主塔'],
 ['星际空间站',6,'通讯塔尖','控制塔'],['魔法学院',18,'金色塔尖','主楼'],['六角雪花塔',12,'六角塔顶','六角塔身'],
 ['星穹王城',42,'金色塔顶','主楼'],['琉璃宝塔',36,'宝塔金顶','最高一层'],['银河观测站',37,'通讯塔尖','正中间的塔楼'],
 ['晶彩星宫',36,'金色塔尖','主塔'],['彩虹剑龙',22,'头冠','剑龙头部']
]){
 const ts=models.find(m=>m.name===name).tiles.filter(t=>t.step===n);
 retrofit(name,[[n,n,unit,'扶稳'+target+'，对准上沿放下'+unit]],{[n]:'用 '+ts.length+' 片'+shapes[ts[0].shape]+'围成'+unit})
}

model('冰晶雪花',5,2,'sky',[.12,.18],({stage,add,ring})=>{
 stage('用六片等边三角拼好六边形花心');ring(6,0,0,[P,A,B]);
 for(let i=0;i<6;i++){
  stage('第 '+(i+1)+' 枝，接两格方片，再拼三片冰晶');
  const a=(i+.5)*Math.PI/3,cs=Math.cos(a),sn=Math.sin(a);
  const p=(u,v)=>[(H+u)*cs-v*sn,(H+u)*sn+v*cs,0];
  for(let j of [0,1])add(0,j?A:B,p(j,-.5),p(j+1,-.5),p(j+1,.5),p(j,.5));
  for(let k of [-1,1])add(1,i%2?B:P,p(1,k/2),p(2,k/2),p(1.5,k*(H+.5)));
  add(1,A,p(2,-.5),p(2,.5),p(2+H,0))
 }
});
model('喷水鲸鱼',3,2,'sky',[.05,.24],({stage,add,tile,half,cells})=>{
 stage('蓝色大方片放正，左边接眼睛和下巴');
 add(BIG,B,[0,0,0],[2,0,0],[2,2,0],[0,2,0]);
 tile(-1,0,A);add(FRAME,P,[-1,1,0],[0,1,0],[0,2,0],[-1,2,0]);
 stage('两片直角三角拼出圆钝的嘴巴');half(-2,0,0,A);half(-2,1,3,B);
 stage('向右接两格鲸身，收窄尾部');
 tile(2,0,B);tile(2,1,A);half(3,0,1,B);tile(3,1,B);tile(4,1,A);
 stage('让两片尾鳍向上张开');half(4,2,3,P);half(5,1,1,B);
 stage('在肚子下面拼出蓝色鳍');half(1,-1,0,A);
 stage('用两片小长方形并排拼出水柱');
 for(let x of [0,1])add(HALF,A,[x,2,0],[x+1,2,0],[x+1,2.5,0],[x,2.5,0]);
 stage('给水柱左右各接一片扇形');
 add(SECTOR,A,[1,2.5,0],[0,2.5,0],[1,3.5,0]);add(SECTOR,B,[1,2.5,0],[1,3.5,0],[2,2.5,0])
});

model('抱抱企鹅',3,3,'mint',[.36,.29],({stage,block,base,add,side,face})=>{
 const {panel}=facade(add);
 stage('并排铺三格底座，在两边加上小脚');
 for(let x of [0,1,2])base(x,0,0,B);
 for(let x of [0,2])add(SECTOR,O,[x,0,1],[x+1,0,1],[x,0,2]);
 for(let y of [0,1]){
  stage(y?'围起第二层肚皮，盖好隔板':'围起深蓝外套，中间露出浅蓝肚皮');
  for(let x of [0,1,2])block(x,y,0,x===1?A:B,B,B)
 }
 stage('每侧用六片直角三角拼出贴地的翅膀');
 for(let z of [0,1])for(let k of [-1,1]){
  const x=k<0?0:3;
  add(2,P,[x,1,z],[x,0,z],[x+k,0,z]);
  add(2,B,[x,1,z],[x,2,z],[x+k,1,z]);
  add(2,B,[x+k,1,z],[x,1,z],[x+k,0,z])
 }
 stage('围起三格宽的头部，正面两侧各留一扇方窗');
 for(let x of [0,1,2]){face(x,2,0,B);panel(x===1?0:FRAME,x===1?A:P,x,2,1)}
 for(let x of [0,1,2,3])side(x,2,0,B);
 stage('并排盖上三块头顶方片');
 for(let x of [0,1,2])base(x,3,0,B);
 stage('四片等边三角底边朝下，拼出橙色小嘴');
 const p=[[1,2,1],[2,2,1],[2,3,1],[1,3,1]];
 for(let i=0;i<4;i++)add(1,i%2?O:Y,p[i],p[(i+1)%4],[1.5,2.5,1+Math.SQRT1_2])
});
lastPlan('脸和嘴分开做。先安稳头部，再从正面扣上小嘴。翅膀沿地面支撑，搬动时托底。',[
 [5,6,'企鹅头','托住三个方格，把头放在身体上'],[7,7,'小嘴','让尖端朝前，对齐两眼之间的方片',-Math.PI/2,'front']
]);

model('翡翠温室',1,4,'mint',[.68,.38],({stage,base,add,side,face,roof})=>{
 const {panel}=facade(add);
 for(let z of [0,1,2]){
  stage('铺好第 '+(z+1)+' 排地砖，用方片围起左右侧面');
  for(let x of [0,1,2])base(x,0,z,G);
  side(0,0,z,A);side(3,0,z,A)
 }
 stage('封好后墙，向前接两排透明隔墙');
 for(let x of [0,1,2])face(x,0,0,G);
 for(let x of [1,2])for(let z of [0,1,2])side(x,0,z,G);
 stage('正面装一道拱门，左右留窗');
 for(let x of [0,1,2])panel(x===1?ARCH:FRAME,Y,x,0,3);
 stage('给中央长廊盖好顶板，加高两侧');
 for(let z of [0,1,2]){base(1,1,z,A);side(1,1,z,A);side(2,1,z,A)}
 for(let z of [0,3])panel(CROSS,O,1,1,z);
 for(let x of [0,2,1]){
  const y=x===1?2:1;
  stage('先用三片接出一头，再并排延伸两面斜顶');
  for(let z of [0,1])roof(x,y,z,G,x===1?O:A,z===0?0:-1);
  stage('接上最后两片斜面，封好另一头');roof(x,y,2,Y,x===1?Y:G,1)
 }
});
lastPlan('三道屋顶各自拼好。长屋顶中间容易向外滑，请两人各托一头，先装两侧，最后装正中。',[
 [7,8,'左屋顶','托住两头，把左屋顶放在左排墙上'],[9,10,'右屋顶','把右屋顶放在右排墙上'],[11,12,'天窗顶','把金色天窗顶装上最高的长廊']
]);

model('月面探测车',4,3,'lilac',[.44,.38],tools=>{
 const {stage,side,base,add,assembly,roof,pyramid}=tools;
 const {panel}=facade(add),{mount}=carKit(tools),x=2+hitchGap,y=deckHeight;
 stage('扣好两辆小车，红车在前，蓝车在后');mount(1,0,0,B);mount(2,x,0,R);
 stage('搭前车驾驶舱，两侧各留两扇舷窗');
 for(let k of [x,x+2])side(k,y,0,O);
 for(let i of [x,x+1])for(let z of [0,1])panel(i===x?FRAME:CROSS,Y,i,y,z);
 stage('给驾驶舱安装中间隔板和两片车顶');
 side(x+1,y,0,O);for(let i of [x,x+1])base(i,y+1,0,R);
 stage('把两块等边三角和两面斜顶拼成探测罩');roof(x,y+1,0,A,B);
 assembly(1);
 stage('给蓝车装上两端和两侧的半高挡板');
 for(let k of [0,2])add(HALF,B,[k,y,0],[k,y,1],[k,y+.5,1],[k,y+.5,0]);
 for(let i of [0,1])for(let z of [0,1])panel(HALF,A,i,y,z,.5);
 stage('两块方片并排盖好仪器舱');for(let i of [0,1])base(i,y+.5,0,B);
 for(let i of [0,1]){
  stage('扶住相邻两片，合成双色采样器');
  pyramid(i,y+.5,0,i?G:M,i?Y:P)
 }
 assembly(0)
});
lastPlan('前后车厢分开封顶，车钩处留空。'+travelTip,[
 [4,4,'探测罩','把探测罩扣在红车靠近挂钩的一格'],[7,7,'后采样器','把紫色采样器放在蓝车后端'],[8,8,'前采样器','把绿色采样器放在蓝车前端']
]);
models.at(-1).run=.56;

model('钻石沙漏',5,4,'lilac',[.39,.25],tools=>{
 const {stage,add}=tools,{q,sq,cap,belt,petal}=octagonKit(tools);
 const y=1+q,neck=y+.5;
 stage('八片方片两两相接，围成底座');
 for(let i=0;i<8;i++)belt(i,0,1,i%2?B:P);
 stage('平放金色方片，向外扩成八边形碗口');cap(y,Y);
 for(let j=0;j<4;j++)petal(j,y,-1,P,M);
 stage('用四片小长方形围紧金色细腰');
 for(let i=0;i<4;i++)add(HALF,Y,sq(i,y),sq(i+1,y),sq(i+1,neck),sq(i,neck));
 stage('另放一片金色方片，斜着接出四面');cap(neck,O);
 for(let j=0;j<4;j++)petal(j,neck,1,A,G);
 for(let k of [0,4]){
  stage(k?'接齐另一半，把八条边围紧':'沿碗口竖起前四面蓝色方片');
  for(let i=k;i<k+4;i++)belt(i,neck+q,1,i%2?A:B)
 }
});
lastPlan('这是中空的沙漏造型。请大人托住上半部的底片，另一人扶稳下方的金色细腰。',[
 [2,2,'下漏斗','翻正下漏斗，沿底座八边压紧',Math.PI],[4,6,'上漏斗','双手托住上漏斗，底片对准金色细腰']
]);

// Central pavilion has a 2 x 2 blue window and a tiled square pyramid.
// A face is four congruent unit triangles, including an inverted middle one.
model('星钻博物馆',1,5,'sky',[.43,.32],tools=>{
 const {stage,base,add,side,face,roof,pyramid}=tools,{panel,split}=facade(add);
 const colors=[B,P,A,G,Y,O,R,M];
 for(let z of [0,1,2]){
  stage(['后排八格铺平，左右边线对齐','用两片直角三角拼一格，铺好中排','向前铺出八格长的门廊'][z]);
  for(let x=0;x<8;x++)z===1?split(x,z,G,A):base(x,0,z,B)
 }
 for(let y of [0,1]){
  for(let z of y?[0,1]:[0,1,2]){
   stage('第 '+(y+1)+' 层，从左到右围好第 '+(z+1)+' 排的隔墙');
   for(let x=0;x<=8;x++)side(x,y,z,y?P:B);
   for(let x=0;x<8;x++)face(x,y,z,colors[x])
  }
  stage(y?'二楼正面装上彩窗和中庭亮窗':'前厅正中留两扇拱门，门外两侧各接三扇窗');
  for(let x=0;x<8;x++)panel(x===3||x===4?(y?FRAME:ARCH):x%2?CROSS:0,y?M:Y,x,y,y?2:3);
  for(let z of [0,1]){
   stage('第 '+(y+1)+' 层，盖好第 '+(z+1)+' 排的'+(y?'中庭和展塔底板':'八格顶板'));
   for(let x of (y?[0,3,4,7]:[0,1,2,3,4,5,6,7]))base(x,y+1,z,y?Y:A)
  }
 }
 for(let y of [2,3]){
  stage('中庭第 '+(y+1)+' 层，先围后墙，再向前接两侧');
  for(let x of [3,4])face(x,y,0,y===2?P:M);
  for(let x of [3,5])for(let z of [0,1])side(x,y,z,y===2?A:B)
 }
 stage('一人扶住两侧墙，一人竖起蓝色大方窗');
 add(BIG,B,[3,2,2],[5,2,2],[5,4,2],[3,4,2]);
 for(let x of [0,7]){
  stage('围起'+(x?'右':'左')+'侧展塔，前后两格连在一起');
  for(let z of [0,1])for(let k of [x,x+1])side(k,2,z,P);
  face(x,2,0,Y);face(x,2,1,Y);panel(FRAME,Y,x,2,2);
  stage('给展塔前后两格拼上双色长尖顶');
  for(let z of [0,1])pyramid(x,3,z,R,M,true)
 }
 for(let x of [1,2,5,6]){
  stage('给第 '+(x+1)+' 列展厅合上双格斜屋顶');
  for(let z of [0,1])roof(x,2,z,Y,x%2?A:G,z)
 }
 for(let x of [0,5]){
  stage('拼起'+(x?'右':'左')+'侧的三座门廊小尖顶');
  for(let i=x;i<x+3;i++)pyramid(i,1,2,B,P)
 }
 stage('用两段斜屋顶盖好正门入口');
 for(let x of [3,4])roof(x,1,2,O,R,1);
 const corners=[[3,4,2],[5,4,2],[5,4,0],[3,4,0]],top=[4,4+Math.SQRT2,1];
 const mid=(a,b)=>a.map((n,i)=>(n+b[i])/2);
 for(let i=0;i<4;i++){
  stage('穹顶第 '+(i+1)+' 面，两片朝上，中间补倒三角，再接顶片');
  const a=corners[i],b=corners[(i+1)%4],d=mid(a,b),e=mid(a,top),f=mid(b,top);
  add(1,Y,a,d,e);add(1,Y,d,b,f);add(1,i%2?R:O,e,d,f);add(1,Y,e,f,top)
 }
});
const museum=models.at(-1),lastWall=museum.steps.length-4;
lastPlan('展厅用隔墙支撑每层楼板。拼金色穹顶时，每面四片，先合相邻两面，再补齐另外两面。请两位大人托住四角，轻放在蓝色大窗上方。',[
 [lastWall+1,lastWall+4,'金色穹顶','两人托稳四角，整组扣在中庭的八条边上']
]);
