// A port is centered in a vertical unit square. Each sample stores the
// center of the opening, the right lip and the bottom of a U-shaped channel.
// These three points share all transforms, including the assembly animation.
const tubeRadius=.29,ballRadius=.19;
const isTrack=t=>t.shape>PORT&&t.shape<BALL;
function trackSection(start,dir,kind,bend=1){
 const [x,y,z]=start,[dx,dz]=dir,span=kind===LONG||kind===DROP?2:1;
 const theta=kind===ELBOW?Math.PI/2:kind===UTURN?Math.PI:0;
 const count=theta?Math.round(theta*9):kind===DROP?22:span*5;
 const v=[];
 let end,heading;
 for(let j=0;j<=count;j++){
  const t=j/count,c=Math.cos(t*theta),s=Math.sin(t*theta);
  const a=theta?s/2:span*t,b=bend*(1-c)/2;
  const px=x+a*dx-b*dz,pz=z+a*dz+b*dx,py=y-(kind===DROP?(1-Math.cos(t*Math.PI))/2:0);
  const ux=dx*c-dz*bend*s,uz=dz*c+dx*bend*s;
  end=[px,py,pz];heading=[Math.round(ux),Math.round(uz)];
  v.push(end,[px-tubeRadius*uz,py,pz+tubeRadius*ux],[px,py-tubeRadius,pz])
 }
 return {v,kind,bend,start,dir,end:end.map(n=>Math.round(n*2)/2),heading}
}
function trackCenters(t){return t.v.filter((_,i)=>i%3===0)}
function ballSeat(p){return [p[0],p[1]-tubeRadius+ballRadius,p[2]]}
function designRun(code,startDir=1){
 // D descends one level in two units, 1/2 are straights, R/L turn,
 // U/N reverse with the exit one lane to the right/left.
 let origin=[0,code.split('D').length-.5,.5],dir=[startDir,0];
 return Array.from(code,ch=>{
  const kind=({D:DROP,1:SHORT,2:LONG,R:ELBOW,L:ELBOW,U:UTURN,N:UTURN})[ch];
  if(!kind)throw Error('Invalid track code '+ch);
  const part=trackSection(origin,dir,kind,ch==='L'||ch==='N'?-1:1);
  origin=part.end;dir=part.heading;
  return part
 })
}
// Build the pillars under the actual sockets. The back braces are only
// installed on free edges, never across a crossing or the mouth of a run.
function marbleModel(name,level,view,code,advice,{dir=1,park=false}={}){
 const route=designRun(code,dir),last=route.at(-1),ranges=[];
 const sockets=[...route.map(s=>s.start),last.end],floor=new Map(),columns=new Map();
 const bed=(x,z)=>{const p=[Math.floor(x),Math.floor(z)];floor.set(p.join(),p)};
 const top=Math.floor(sockets[0][1]),trackColor=[A,O,G,B,M,Y,P];
 const beams=new Map();
 for(const s of route){
  for(const [x,y,z] of trackCenters(s).slice(1,-1))bed(x+1e-7,z+1e-7);
  // A two-unit span crosses a grid edge halfway through its run.
  if(s.kind===UTURN){
   const pts=trackCenters(s),p=pts[(pts.length-1)/2],key=[p[0],p[2]].map(q=>Math.round(q*2)/2).join();
   beams.set(key,Math.min(beams.get(key)??Infinity,Math.floor(p[1])))
  }
  if(s.kind===LONG||s.kind===DROP){
   const x=s.start[0]+s.dir[0],z=s.start[2]+s.dir[1];
   beams.set([x,z].join(),Math.min(beams.get([x,z].join())??Infinity,Math.floor(s.end[1])))
  }
 }
 if(park)for(let x=-5;x<=-3;x++)bed(x+.5,.5);
 const end=last.end,dx=last.heading[0],dz=last.heading[1];
 const bin=[Math.floor(end[0]+dx*.5),Math.floor(end[2]+dz*.5)];
 bed(...bin);
 function pillar(x,z,y,port=-1,brace=false){
  const key=[x,z].join();
  if(y<0||((beams.get(key)??Infinity)<=y))return;
  let col=columns.get(key);
  if(!col){col={x,z,y,holes:new Map(),brace};columns.set(key,col)}
  col.y=Math.max(col.y,y);
  if(port>=0){col.holes.set(y,port);col.brace=false}
 }
 for(const [i,[x,y,z]] of sockets.entries())pillar(x,z,Math.floor(y),i);
 // Add a perpendicular return behind each upright. At a corner two
 // adjacent socket panels already form an L, so no extra panel is needed.
 for(const {x,y,z} of [...columns.values()]){
  const alongX=Number.isInteger(x);
  const choices=[-1,1].flatMap(a=>[-1,1].map(b=>[x+a*.5,z+b*.5]));
  const touching=choices.filter(([a,b])=>columns.get([a,b].join())?.y>=y);
  if(touching.length)continue;
  const best=choices.find(([a,b])=>{
   const key=[a,b].join(),cell=alongX?[a,z]:[x,b];
   return !beams.has(key)&&floor.has(cell.map(Math.floor).join())&&!columns.get(key)?.holes.size
  });
  if(best)pillar(...best,y,-1,true)
 }
 if(park){
  // Full-height launch tower, enclosed on three sides below the feed hole.
  for(let x of [-5,-3,-2])pillar(x,.5,x===-2?4:2,-1,true);
  for(let x of [-.5,-1.5])pillar(x,0,4,-1,true);
  pillar(-.5,1,4,-1,true)
 }
 model(name,6,level,'sky',view,tools=>{
  const {stage,base,add}=tools;
  let n=0;
  const phase=label=>{n++;stage(label)};
  const wall=(x,y,z,type,color,h=1)=>{
   const a=Number.isInteger(z)?.5:0,b=Number.isInteger(x)?.5:0;
   return add(type,color,[x-a,y,z-b],[x+a,y,z+b],[x+a,y+h,z+b],[x-a,y+h,z-b])
  };
  const laid=new Set(),mounted=new Set();
  function fitPort(i){
   const [x,y,z]=sockets[i];
   const t=wall(x,Math.floor(y),z,PORT,trackColor[(i+3)%7]);
   t.port=i;laid.add(i)
  }
  function fitSpan(i){
   const s=route[i],t=add(s.kind,s.kind===DROP?A:s.kind===UTURN?G:s.kind===ELBOW?P:s.kind===SHORT?O:B,...s.v);
   t.section=i;t.bend=s.bend;mounted.add(i)
  }
  const cells=[...floor.values()];
  for(let i=0;i<cells.length;i+=6){
   phase(i?'接长底板，留出接球区':'从起点下方开始，沿线路铺底板');
   for(let [x,z] of cells.slice(i,i+6))base(x,0,z,(x+z)%2?A:B)
  }
  for(let y=0;y<=top;y++){
   const supports=[...columns.values()].filter(col=>col.y>=y&&!col.holes.has(y));
   for(let k=0;k<supports.length;k+=6){
    phase('第 '+(y+1)+' 层 · '+(k?'接好其余支撑和侧墙':'先接直立片，再用侧片撑稳'));
    for(const {x,z,brace} of supports.slice(k,k+6)){
     const j=Math.abs(Math.floor(x+z*2)+y);
     const shape=(j+y)%5===0?FRAME:!brace&&j%4===0?CROSS:0;
     wall(x,y,z,shape,[A,G,B,R,Y,P][(j+2*y)%6])
    }
   }
   if(park&&y===0){
    phase('后墙用两片方片打底，右边接四格窗');
    for(let x of [-5,-4])wall(x+.5,0,0,0,x===-5?R:O);
    wall(-2.5,0,0,CROSS,B);phase('扶好两端的侧墙，立起绿色大方窗');
    add(BIG,G,[-5,1,0],[-3,1,0],[-3,3,0],[-5,3,0]);
   }
   if(park&&y===1){phase('给大窗右侧补上黄色方片');wall(-2.5,1,0,0,Y)}
   if(park&&y===2){phase('加一片蓝色方框，与大窗顶对齐');wall(-2.5,2,0,FRAME,A)}
   // Clip curved modules on the workbench before lowering the pair of
   // plates. Leave intermediate straights and slopes as connecting pieces.
   for(const kind of [UTURN,ELBOW,LONG,SHORT])for(const [i,s] of route.entries()){
    if(s.kind!==kind||Math.floor(s.start[1])!==y||laid.has(i)||laid.has(i+1))continue;
    const label=shapes[kind];
    phase('将'+label+'两端分别卡进圆孔片，槽口朝上');
    fitPort(i);fitSpan(i);fitPort(i+1);
    ranges.push([n,n,label,y?'托住两端的连接片，落在第 '+(y+1)+' 层支架上':'托住两端的圆孔片，吸在接球区底板上'])
   }
   const single=sockets.flatMap((p,i)=>Math.floor(p[1])===y&&!laid.has(i)?[i]:[]);
   if(single.length){
    phase('第 '+(y+1)+' 层 · 立好圆孔片，孔心对正来球方向');
    for(let i of single)fitPort(i)
   }
   for(let [i,s] of route.entries())if(!mounted.has(i)&&laid.has(i)&&laid.has(i+1)){
    phase(s.kind===DROP?'先接下端，再扶稳上层圆孔片，扣紧斜槽':'在两个圆孔间扣入'+shapes[s.kind]);
    fitSpan(i)
   }
   if(!y){
    phase('围住出口三边，做一个接球盒');
    const [x,z]=bin;
    for(let [a,b] of [[x,z+.5],[x+1,z+.5],[x+.5,z],[x+.5,z+1]]){
     if(columns.has([a,b].join()))continue;
     wall(a,0,b,HALF,O,.5)
    }
   }
  }
  if(park){
   phase('后墙两角各用两块直角三角片，沿竖边互相支撑');
   for(const [x,sign,col] of [[-5,1,O],[-3,-1,G]]){
    add(2,col,[x,3,0],[x+sign,3,0],[x,4,0]);
    add(2,col,[x,3,0],[x,3,1],[x,4,0])
   }
   phase('在高塔盖上粉色顶板，旁边横放黄色圆孔片');
   base(-2,5,0,M);
   const gate=add(PORT,Y,[-1,5,0],[0,5,0],[0,5,1],[-1,5,1]);gate.feed=true;
   phase('从塔顶投球，向粉色顶板方向轻推');
   add(BALL,Y,[-.5,5.29,.5])
  }else{
   phase('检查所有卡口，把配套球放到最高处');
   add(BALL,Y,ballSeat(trackCenters(route[0])[1]))
  }
 });
 const m=models.at(-1);
 lastPlan(advice+' 采用圆孔片和配套卡扣槽。先逐段试滚，再从最高处放球。请成人全程看护，避免孩子把小球放入口中。',ranges);
 m.ride=makeRide(m);
}
// Integrate along the same sampled centerline as the channel. This is a
// slow-motion visual guide with rolling inertia and drag, not a timing test.
function makeRide(m){
 const parts=m.tiles.filter(isTrack).sort((a,b)=>a.section-b.section);
 let pts=parts.flatMap(t=>trackCenters(t).slice(1).map(ballSeat));
 const feed=m.tiles.find(t=>t.feed);
 let v=feed?.98:.7,time=0,dist=0;
 const frames=[];
 if(feed){
  const src=m.tiles.find(t=>t.shape===BALL).v[0],land=ballSeat(feed.v[0].map((n,k)=>(n+feed.v[2][k])/2));
  land[1]-=.5;
  const first=trackCenters(parts[0]),startIndex=first.findIndex(p=>p[0]<src[0]);
  pts=[land,...pts.slice(startIndex-1)];
  const fall=src[1]-land[1];
  time=Math.sqrt(2*fall/9.8);dist=fall;
  for(let j=0;j<16;j++){
   const u=j/16;
   frames.push({p:[src[0],src[1]-fall*u*u,src[2]],time:time*u,dist:fall*u*u})
  }
 }
 frames.push({p:pts[0],time,dist});
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],d=Math.hypot(...b.map((n,k)=>n-a[k]));
  const speed=Math.sqrt(Math.max(0,v*v*Math.exp(-.19*d)+(a[1]-b[1])*6.2-.055*d));
  if(!speed)throw Error('Insufficient drop in '+m.name);
  time+=2*d/(v+speed);dist+=d;v=speed;
  frames.push({p:b,time,dist})
 }
 const p=pts.at(-1),a=pts.at(-2),dx=p[0]-a[0],dz=p[2]-a[2],r=Math.hypot(dx,dz);
 const bottom=Math.min(...m.tiles.flatMap(t=>t.v.map(q=>q[1])))+ballRadius;
 const fall=Math.sqrt(2*(p[1]-bottom)/9.8);
 const travel=v*fall,stop=.79-travel;
 if(stop<=0||fall<=0)throw Error('Catch box too short for '+m.name);
 for(let j=1;j<=24;j++){
  const u=j/24,h=fall*u,l=travel*u;
  frames.push({p:[p[0]+l*dx/r,p[1]-4.9*h*h,p[2]+l*dz/r],time:time+h,dist:dist+l})
 }
 for(let j=1;j<=24;j++){
  const u=j/24,l=travel+stop*(1-(1-u)**2);
  frames.push({p:[p[0]+l*dx/r,bottom,p[2]+l*dz/r],time:time+fall+2*stop*u/v,dist:dist+l})
 }
 return {frames,duration:frames.at(-1).time,sections:parts.length}
}
function rollAt(ride,time){
 const a=ride.frames;
 if(time<=0)return a[0];
 if(time>=ride.duration)return a.at(-1);
 let l=0,r=a.length-1;
 while(l+1<r){const i=(l+r)>>1;if(a[i].time>time)r=i;else l=i}
 const t=(time-a[l].time)/(a[r].time-a[l].time);
 return {p:a[l].p.map((n,k)=>n+(a[r].p[k]-n)*t),dist:a[l].dist+(a[r].dist-a[l].dist)*t}
}
marbleModel('极光回旋城',4,[.39,.49],'D2R1RD1N1D1UD1','四段下坡串起两处回转。先从最下面的接球盒往上搭，注意两个回转槽的开口方向。');
marbleModel('彩虹小滑道',2,[.53,.37],'D1','先搭两层高的起点，试试一段下坡接短直槽。');
marbleModel('海湾折返桥',3,[.52,.46],'D1U1D','先在桌上扣好绿色回转槽。两条平行轨道相隔一格。');
marbleModel('流星绕塔',4,[.54,.48],'DR1RDR1RDR1RD','上下轨道共用一组立柱。按从下到上的顺序施工，先接好内侧的槽。');
marbleModel('星光跨线桥',4,[.54,.59],'D2RDR1RD1LD','长直槽跨过底下的轨道，桥洞中间不能加挡板。');
marbleModel('双层回旋乐园',5,[.48,.63],'1LDR21UD12RDR11R1L11UDR11','从右侧高塔出发，经过左侧上下两道回转弯，穿过中间交叉区。若球停在起点，先取下顶板，轻推入弯。',{dir:-1,park:true});
marbleModel('流星速降坡',3,[.32,.36],'DDD1','连续接三段下坡槽，每隔两格降低一层。先用一颗配套球试跑，注意接球盒的挡边。');
marbleModel('银河蛇形湾',4,[-.4,.57],'D1U1DND1U1DND','四个回转弯交替向左右开口。把两端的圆孔片摆在同一条直线上，能减少弯槽错位。');
marbleModel('水晶峡谷',3,[.33,.51],'DR1LDL1RD','四个直角弯绕出一道弯曲的峡谷。安装相邻的弯槽时注意检查转向。');
marbleModel('迷你旋转台',2,[-.61,.56],'DRR1','从一段斜坡开始，用两片直角弯绕回起点旁边。两个弯共用中间的圆孔片。');
