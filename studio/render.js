// World units are the edge length of one square magnetic tile.
const colors=[218,157,43,352,265,22,187,322],TAU=Math.PI*2;
const flightTime=.85, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t*t*(3-2*t);
function timeline(m){
 let t=0;const every=m.tiles.length>170?.15:.245;
 m.chapters=m.steps.map((label,i)=>{
  const start=t,pieces=m.tiles.filter(p=>p.step===i+1),action=m.actions?.[i+1];
  if(action?.type==='join'){
   const landed=start+3.85;
   t=landed+(i===m.steps.length-1?1.65:1);
   return {start,landed,end:t,pieces,...action}
  }
  pieces.forEach((piece,j)=>{
   piece.at=start+(action?(action.group.start===i+1?.62:0)+j*.39:j*every);piece.serial=m.tiles.indexOf(piece);
   piece.center=piece.v[0].map((_,k)=>piece.v.reduce((sum,v)=>sum+v[k],0)/piece.v.length)
  });
  const landed=pieces.at(-1).at+flightTime;
  t=landed+(i===m.steps.length-1?1.2:.65);
  return {start,landed,end:t,pieces,...action}
 });
 m.duration=t;
 m.bounds=[0,1,2].map(i=>Math.max(...m.tiles.flatMap(t=>t.v.map(p=>Math.abs(p[i])))));
 if(m.counts[CART])m.bounds[1]=Math.max(m.bounds[1],...m.tiles.filter(t=>t.shape===CART).map(t=>-t.center[1]+deckHeight));
 m.radius=Math.max(...m.tiles.flatMap(t=>t.v.map(p=>Math.hypot(p[0],p[2]))));
 m.shapeCount=m.counts.filter(Boolean).length
}
models.forEach(timeline);
function chapterAt(m,time){
 let i=m.chapters.findIndex(c=>c.end>time);return i<0?m.steps.length:i+1
}
function makeCanvas(w,h){let b=document.createElement('canvas');b.width=w;b.height=h;return b}
function path(c,p){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
function disk(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()}
function line(c,a,b,ink,size){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=ink;c.lineWidth=size;c.stroke()}
function gradient(g,stops){for(let k=0;k<stops.length;k++)g.addColorStop(k/(stops.length-1),stops[k]);return g}
function glow(c,x,y,w,h,col,a=1){
 c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=a;
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
const mix2=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
let materialStyle=0;
function finishOf(t){
 if(t.shape>=FRAME&&t.shape!==HALF&&t.shape!==SECTOR)return 1;
 if(materialStyle)return materialStyle;
 if(t.shape===SECTOR)return 2;
 return t.finish??((t.serial*7+t.col*5+t.step)%11<6?2:1)
}
function diamondCut(c,vertices,color){
 c.save();path(c,vertices);c.clip();
 const pitch=.19,row=pitch*Math.sqrt(.75);
 for(let y=-1;y<14;y++)for(let x=-10;x<14;x++){
  const u=(x+(y%2===0?.5:0))*pitch,v=y*row;
  const a=[u,v],b=[u+pitch,v],d=[u+pitch/2,v+row];
  const center=[u+pitch/2,v+row*.36],shine=((x+4*y+60)%5===0);
  for(const [p,q,fill] of [[a,b,color(24,.55)],[b,d,shine?'#ffffffdd':color(89,.6,5)],[d,a,'#ffffff35']]){
   path(c,[p,q,center]);c.fillStyle=fill;c.fill()
  }
  line(c,a,d,'#ffffff8a',.007);
  line(c,d,b,color(28,.6),.006)
 }
 c.restore()
}
// Apertures and cut edges share the same local basis as the rigid tile.
function mold(c,type,w,h,ch,rim){
 const clipOut=fn=>{
  c.save();c.globalCompositeOperation='destination-out';c.beginPath();fn();c.fillStyle='black';c.fill();c.restore()
 };
 function bevel(fn){
  c.beginPath();fn();
  for(const [col,size] of [[ch(18),.07],[ch(72),.056],[rim,.042],['#fffe',.011]]){
   c.strokeStyle=col;c.lineWidth=size;c.stroke()
  }
 }
 function opening(fn){clipOut(fn);bevel(fn)}
 const rect=(x,y,a,b,r=.03)=>()=>c.roundRect(x,y,a,b,r);
 if(type===FRAME||type===SLOT)opening(rect(.138,.132,w-.276,h-.264,.04));
 if(type===PORT){
  opening(()=>c.arc(.5,.5,.35,0,TAU));
  c.beginPath();c.arc(.5,.5,.391,0,TAU);c.strokeStyle='#fff9';c.lineWidth=.009;c.stroke();
  for(let k of [-1,1])line(c,[.5+k*.356,.454],[.5+k*.356,.546],ch(77),.028)
 }
 if(type===CROSS)for(let x of [.12,.556])for(let y of [.12,.556])opening(rect(x,y,.324,.324,.026));
 if(type===ARCH){
  opening(()=>{c.moveTo(.144,.055);c.lineTo(.144,.524);c.arc(.5,.524,.356,Math.PI,0,true);c.lineTo(.856,.055);c.closePath()});
  c.beginPath();c.arc(.5,.524,.407,Math.PI,0,true);c.strokeStyle='#fff9';c.lineWidth=.011;c.stroke();
  for(let x of [.086,.914])line(c,[x-.051,.484],[x+.051,.484],ch(86),.04)
 }
 if(type===LINK||type===RAIL){
  function notch(upper){
   c.save();if(upper){c.translate(0,h);c.scale(1,-1)}
   const end=type===RAIL?.34:.387;
   clipOut(rect(.203,-.12,.594,end+.12,.032));
   bevel(()=>{c.moveTo(.203,.045);c.lineTo(.203,end);c.lineTo(.797,end);c.lineTo(.797,.045)});
   c.restore()
  }
  notch(true);if(type===LINK)notch(false)
 }
}
function sectorSurface(c,ch){
 c.save();c.beginPath();c.moveTo(.02,.02);c.lineTo(.979,.02);c.arc(.02,.02,.959,0,Math.PI/2);c.closePath();
 c.fillStyle=gradient(c.createRadialGradient(0,0,0,0,0,1),[ch(40),ch(60,.91),ch(46,.94)]);c.fill();
 for(const [col,size] of [[ch(20),.054],[ch(84),.035],[ch(40),.019]]){c.strokeStyle=col;c.lineWidth=size;c.stroke()}
 for(let k=0;k<6;k++){
  const a=k*Math.PI/12,b=(k+1)*Math.PI/12;
  c.beginPath();c.moveTo(.04,.04);c.arc(.04,.04,.882,a,b);c.closePath();
  c.fillStyle=k%2?'#ffffff46':'#0e125028';c.fill();c.strokeStyle='#ffffff8c';c.lineWidth=.009;c.stroke()
 }
 for(let r of [.22,.48,.76,.92]){
  c.beginPath();c.arc(.026,.026,r,0,Math.PI/2);c.strokeStyle=ch(26,.74);c.lineWidth=.014;c.stroke();
  c.strokeStyle='#ffffff80';c.lineWidth=.006;c.stroke()
 }
 for(let k of [.24,.68]){
  for(let [x,y] of [[1,0],[0,1]])line(c,[x*k+.05,y*k+.05],[x*(k+.16)+.05,y*(k+.16)+.05],ch(21),.039)
 }
 c.restore()
}

const textures=new Map();
// Build each surface once at high resolution, including molded facets and embedded magnets.
function surface(tile,lighting){
 const [a,b,,e]=tile.v,d=e||tile.v[2];
 const diff=(u,v)=>u.map((s,i)=>s-v[i]),edge=diff(b,a),other=diff(d,a);
 const w=Math.hypot(...edge),off=edge.reduce((s,n,i)=>s+n*other[i],0)/w,h=Math.sqrt(Math.max(.001,other.reduce((s,n)=>s+n*n,0)-off*off));
 const finish=finishOf(tile);
 const key=[tile.col,tile.shape,lighting,w.toFixed(3),off.toFixed(3),h.toFixed(3),finish].join('/');
 if(textures.has(key))return textures.get(key);
 const res=192,margin=.04,x0=Math.min(0,off)-margin,y0=-margin;
 const img=makeCanvas(Math.ceil((Math.max(w,off)-x0+margin)*res),Math.ceil((h+2*margin)*res));
 const c=img.getContext('2d');c.setTransform(res,0,0,res,-x0*res,-y0*res);
 c.lineCap='round';c.lineJoin='round';
 const p=e?[[0,0],[w,0],[w,h],[0,h]]:[[0,0],[w,0],[off,h]],n=p.length;
 const mid=[p.reduce((s,v)=>s+v[0]/n,0),p.reduce((s,v)=>s+v[1]/n,0)];
 const inset=t=>p.map(v=>mix2(v,mid,t));
 const tint=colors[tile.col],ch=(l,a=1,shift=0)=>'hsla('+(tint+shift)+',100%,'+clamp(l+lighting,9,96)+'%,'+a+')';
 function shape(t,color,stroke){path(c,inset(t));if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}}
 const pane=gradient(c.createLinearGradient(0,0,w,h),[ch(72,.92,-5),ch(54,.81),ch(47,.77),ch(40,.87,6),ch(65,.9)]);
 if(tile.shape===SECTOR||tile.shape===BIG){
  if(tile.shape===BIG)largePane(c,ch);else sectorSurface(c,ch);
  const tex={img,x0,y0,w,h,off,sw:img.width/res,sh:img.height/res};textures.set(key,tex);return tex
 }
 shape(.033,pane);
 const inner=inset(.16),glass='#f0ffff8a';
 for(let i=0;i<n;i++){
  const u=inner[i],v=inner[(i+1)%n],b=inner[(i+2)%n],l=mix2(u,v,.5),r=mix2(v,b,.5);
  path(c,[u,l,mid]);c.fillStyle=i%2?'#ffffff20':'#01054020';c.fill();
  path(c,[v,r,l]);c.fillStyle=['#ffffff30','#04084624','#14084935','#ffffff17'][i];c.fill();
  line(c,l,r,ch(21,.48),.018);line(c,mix2(l,mid,.018),mix2(r,mid,.018),glass,.01);
  line(c,u,mid,'#ffffff40',.005)
 }
 if(finish===2)diamondCut(c,inner,ch);
 // Rounded, bevelled rims.
 const rim=gradient(c.createLinearGradient(0,0,w*.55,h),[ch(78),ch(40),ch(61),ch(36),ch(72)]);
 shape(.061,ch(16),.117);shape(.059,ch(76),.098);shape(.066,rim,.082);shape(.129,ch(25,.9),.025);
 shape(.155,ch(75,.86),.013);shape(.19,ch(35,.36),.01);
 const points=inset(.071);
 for(let i=0;i<n;i++){
  const u=points[i],v=points[(i+1)%n],len=Math.hypot(u[0]-v[0],u[1]-v[1]);
  const shine=mix2(u,mid,-.042),stop=mix2(v,mid,-.042);
  line(c,shine,stop,'#ffffffbd',.012);
  for(let k of [.225,.775]){
   const half=.095/len,l=mix2(u,v,k-half),r=mix2(u,v,k+half);
   line(c,l,r,ch(22,.95),.057);line(c,l,r,ch(48,.76),.036);
   line(c,l,r,ch(78,.84),.011);line(c,mix2(l,r,.12),mix2(l,r,.26),'#e8ffffc7',.016)
  }
  line(c,mix2(u,v,.4),mix2(u,v,.6),glass,.016);
  const j=mix2(u,mid,.04);disk(c,...j,.033,ch(18));disk(c,...j,.023,ch(82));disk(c,...j,.012,ch(35))
 }
 c.save();path(c,inset(.026));c.clip();
 const glare=c.createLinearGradient(0,h,w,0);
 for(let [k,a] of [[0,.23],[.13,.01],[.6,0],[.61,.12],[.82,0],[1,.4]])glare.addColorStop(k,'rgba(255,255,255,'+a+')');
 c.fillStyle=glare;c.fillRect(x0,y0,img.width/res,img.height/res);c.restore();
 if(tile.shape>=FRAME)mold(c,tile.shape,w,h,ch,rim);
 const tex={img,x0,y0,w,h,off,sw:img.width/res,sh:img.height/res};textures.set(key,tex);return tex
}
const round=(v)=>Math.round(v*1e4)/1e4;
function fly(t,u,flat){
 const [cx,cy,cz]=t.center,k=1-ease(clamp(u)),turn=k*(cx<0?-1:1),ca=Math.cos(turn),sa=Math.sin(turn);
 const tilt=(t.serial%2?1:-1)*k*.7,cr=Math.cos(tilt),sr=Math.sin(tilt);
 const dx=Math.tanh(cx)*.75*k,dy=(flat?.65:1.55)*k+.5*Math.sin(u*Math.PI)*k,dz=(flat?1.4:.6*Math.tanh(cz))*k;
 return t.v.map(([x,y,z])=>{
  x-=cx;y-=cy;z-=cz;
  const ax=x*ca-z*sa,az=z*ca+x*sa;
  return [cx+dx+ax,cy+dy+y*cr-az*sr,cz+dz+y*sr+az*cr]
 })
}
function sizeCanvas(el,small=false){
 const w=el.clientWidth,h=el.clientHeight;
 if(!w||!h)return null;
 const d=small?1.35:Math.min(2,Math.max(1.25,devicePixelRatio));
 const W=Math.round(w*d),H=Math.round(h*d);
 if(el.width!==W||el.height!==H){el.width=W;el.height=H}
 const c=el.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);return {w,h,d,c}
}
// Derive pose from the playhead so pause, scrubbing and reverse stepping
// use the exact same rigid transforms as a continuous build.
function assemblyFrame(m,step,time){
 const ch=m.chapters[step-1];
 if(!ch?.group)return null;
 const g=ch.group,joining=ch.type==='join';
 const u=!joining?0:time==null?1:clamp((time-ch.start-.3)/(ch.landed-ch.start-.3));
 const open=time==null?(joining?0:1):ease(clamp((time-m.chapters[g.start-1].start)/.62))*
  (1-ease(clamp((time-m.chapters[g.join-1].landed)/.78)));
 return {g,u,pose:groupPose(g,u),open,joining,landed:ch.landed}
}
function camera(m,w,h,yaw,pitch,zoom,pan,thumb,explode=0,step,time,work){
 const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),s=Math.sin(pitch);
 const proj=([x,y,z])=>[x*a-z*b,(x*b+z*a)*s-y*c,y*s+(x*b+z*a)*c];
 const pts=m.tiles.flatMap(t=>t.v.map(proj));
 // Fit the full rolling lane even at the two end points of the ride.
 const travel=thumb||step?0:(m.run||0);
 for(const t of m.tiles)if(t.car&&travel){
  for(const [x,y,z] of t.v)for(const sign of [-1,1])pts.push(proj([x+sign*travel,y,z]))
 }
 for(const t of m.tiles)if(t.shape===CART){
  for(let [x,y,z] of t.v)pts.push(proj([x+(x<t.center[0]?-1:1)*(.31+travel),y-deckHeight,z]))
 }
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 for(let p of pts){left=Math.min(p[0],left);right=Math.max(p[0],right);top=Math.min(p[1],top);bottom=Math.max(p[1],bottom)}
 const mobile=w<700&&h>w,wide=w>h*1.45,compact=h<575&&!mobile;
 let ceiling=top;
 if(step&&!m.flat&&c>.15&&s>=0){
  ceiling=bottom-.5;
  for(const t of m.tiles){
   if(t.step>step)break;
   const u=time==null?1:ease(clamp((time-t.at+.45)/1.16));
   for(const v of t.v)ceiling=Math.min(ceiling,bottom-(bottom-proj(v)[1])*u)
  }
  ceiling=clamp(ceiling,top,bottom-.25)
 }
 const roomY=thumb?h*.89:mobile&&m.ride&&!step?Math.min(h*.51,Math.max(136,h-344)):mobile?h*.51:compact?h*(step?.47:.54):step?h*.60:h*.69;
 const single=m.run&&m.tiles.every(t=>t.car);
 const roomX=thumb?w*.91:mobile?w*.91:m.ride&&!step?w*.60:single?w*.68:wide?w*.71:w*.77;
 let scale=zoom*Math.min(roomX/Math.max(right-left,m.bounds[1]*.87,.5),roomY/Math.max(bottom-ceiling,(bottom-top)*.73,m.bounds[0]*.8,.8))/(1+explode*.70);
 const cy=thumb?h*.51:mobile&&m.ride&&!step?Math.max(h*.526,h*.5+30):mobile?h*(step?.503:.526):step?h*(compact?.419:.447):compact?h*.484:h*.486;
 let ox=w*((single||m.ride&&!step)&&!mobile&&!thumb?.555:.5)+pan[0]-(right+left)*scale/2,oy=cy+pan[1]-(bottom+ceiling)*scale/2;
 if(work?.open){
  const {g,pose,open}=work;
  const frame=m.tiles.filter(t=>t.step<g.join).flatMap(t=>t.v.map(v=>proj(t.step<g.start?v:pose(v))));
  const xs=frame.map(p=>p[0]),ys=frame.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const inScale=zoom*Math.min((mobile?.86:compact?.57:.64)*w/Math.max(x1-x0,1.9),
     (mobile?.395:compact?.44:.53)*h/Math.max(y1-y0,2.4));
  const centerX=w*(mobile?.5:.532),centerY=h*(mobile?.515:compact?.425:.455);
  ox+=open*(centerX+pan[0]-inScale*(x1+x0)/2-ox);
  oy+=open*(centerY+pan[1]-inScale*(y1+y0)/2-oy);
  scale+=open*(inScale-scale)
 }
 const ground=oy+m.bounds[1]*c*scale;
 return {a,b,c,s,proj,scale,ox,oy,ground,top,bottom,left,right}
}
function platform(c,w,h,cam,m,zoom){
 const {scale,ox,ground,s}=cam;
 if(m.flat||s<.02)return;
 const rad=Math.min(w*.68*zoom,(m.radius+.72)*scale),height=rad*Math.max(.075,Math.abs(s)),opacity=clamp(s*8);
 c.save();c.globalAlpha=opacity;c.translate(ox,ground);
 function ring(k,y,color,l){
  c.beginPath();c.ellipse(0,y,rad*k,height*k,0,0,TAU);c.lineWidth=l;c.strokeStyle=color;c.stroke()
 }
 glow(c,0,height*.4,rad*1.55,height*2.2,'#3439b1',.48);
 c.beginPath();c.ellipse(0,6,rad,height,0,0,TAU);c.fillStyle='#0b1438';c.fill();
 ring(1,6,'#415bc7',2);
 const g=gradient(c.createLinearGradient(-rad,0,rad,0),['#1452a5','#151c58','#152355','#383182','#1865b4']);
 c.beginPath();c.ellipse(0,0,rad,height,0,0,TAU);c.fillStyle=g;c.fill();
 c.save();c.clip();
 const shade=gradient(c.createLinearGradient(0,-height,0,height),['#172776a6','#050e30bf','#050e3094']);
 c.fillStyle=shade;c.fillRect(-rad,-height,2*rad,2*height);
 c.save();c.scale(1,height/rad);c.rotate(-Math.atan2(cam.b,cam.a));
 for(let i=-16;i<=16;i++){
  const x=(i+.5)*scale;line(c,[x,-rad],[x,rad],'#92adff36',.8);line(c,[-rad,x],[rad,x],'#92adff36',.8)
 }
 c.restore();
 glow(c,0,0,rad*.95,height,'#010924',.95);
 c.restore();
 ring(.93,0,'#78aaff63',1);ring(.974,0,'#449dffb5',1.1);
 c.shadowColor='#4d7fff';c.shadowBlur=15;ring(1,0,'#449dff99',5);
 ring(1,0,gradient(c.createLinearGradient(-rad,0,rad,0),['#8cffff','#487afa','#a9edff','#7e77fa','#dfb8ff']),1.8);
 c.shadowBlur=0;ring(1.07,2,'#68b4ff60',.95);
 for(let j=0;j<96;j++){
  const t=j/96*TAU,r=j%4?1.037:1.052;
  line(c,[rad*1.025*Math.cos(t),height*1.025*Math.sin(t)],[rad*r*Math.cos(t),height*r*Math.sin(t)],'#76c4ffaa',1.25)
 }
 for(let u of [.1,.9,.36,.64]){
  const x=rad*Math.cos(u*Math.PI),y=height*Math.sin(u*Math.PI);
  glow(c,x,y,rad*.12,9,'#75edff',.72);glow(c,x,y,rad*.034,3,'white')
 }
 c.restore()
}
function render(el,m,yaw,pitch,zoom=1,pan=[0,0],time=null,step=0,focus=-1,explode=0,thumb=false,travel=0,railTime=0,trace=false){
 const env=sizeCanvas(el,thumb);if(!env)return;
 const {w,h,c,d}=env;
 const work=step?assemblyFrame(m,step,time):null;
 const cam=camera(m,w,h,yaw,pitch,zoom,pan,thumb,explode,step,time,work);
 const {scale,ox,oy,proj}=cam;
 if(!thumb)platform(c,w,h,cam,m,zoom);
 if(work?.open&&cam.s>.04){
  const {g,open,u}=work;
  const r=Math.max(g.width,g.depth,1)*.76+.26,base=proj([g.pivot[0]+g.side,g.ground,g.pivot[2]]);
  c.save();c.globalAlpha=open*(1-u);c.translate(ox+base[0]*scale,oy+base[1]*scale);
  c.scale(scale,scale*cam.s);
  c.beginPath();c.arc(0,0,r,0,TAU);
  c.fillStyle='#0d2c50ee';c.fill();
  c.strokeStyle='#77f7e7';c.lineWidth=2/scale;c.stroke();
  c.beginPath();c.arc(0,0,r*.91,0,TAU);c.setLineDash([.1,.09]);
  c.strokeStyle='#82fcff77';c.stroke();
  glow(c,0,0,r,r,'#1b8bba',.65);
  c.restore()
 }
 const faces=[],sparks=[];
 const roller=m.ride&&!step?rollAt(m.ride,railTime):null;
 const running=roller&&railTime>0&&!explode&&!thumb;
 let sphere=null;
 const live=time!=null;
 if(live&&time<1.5){
  const amount=clamp(time/1.5);
  c.save();c.translate(ox,cam.ground);c.globalCompositeOperation='lighter';
  c.beginPath();c.ellipse(0,0,scale*m.radius*amount,scale*m.radius*Math.abs(cam.s)*amount,0,0,TAU);
  c.shadowColor='#48ddff';c.shadowBlur=20;c.lineWidth=4;c.strokeStyle='rgba(94,228,255,'+(1-amount)+')';c.stroke();c.restore()
 }
 for(const t of m.tiles){
  if(step&&t.step>step)break;
  const age=live?time-t.at:3;if(age<0)break;
  const flying=age<flightTime;
  const member=work&&t.step>=work.g.start;
  let pos=member?t.v.map(work.pose):t.v;
  let motion=t;
  if(flying){
   if(member)motion={...t,v:pos,center:work.pose(t.center)};
   pos=fly(motion,age/flightTime,m.flat)
  }
  if(t.shape===BALL&&roller)pos=[roller.p];
  const offs=explode?proj(t.center.map(v=>v*.85*explode)):[0,0,0];
  if(t.car&&travel){
   offs[0]+=cam.a*travel;offs[1]+=cam.b*cam.s*travel;offs[2]+=cam.b*cam.c*travel
  }
  const p=pos.map(v=>{const s=proj(v);return [s[0]+offs[0],s[1]+offs[1],s[2]+offs[2]]});
  const center=p.reduce((sum,v)=>sum.map((x,i)=>x+v[i]/p.length),[0,0,0]);
  if(isTrack(t)){
   for(const rings of pipeSlices(p,thumb)){
    const center=rings[Math.floor(rings.length/2)][5];
    faces.push({t,p,center,age,member,rings})
   }
  }else if(t.shape===BALL)sphere={p:center,age};
  else faces.push({t,p,center,flying,age,motion,member})
 }
 faces.sort((a,b)=>a.center[2]-b.center[2]);
 c.save();c.translate(ox,oy);c.scale(scale,scale);
 if(!thumb&&!m.flat&&cam.s>.01){
  for(const {t,center} of faces){
   if(t.shape===CART&&!explode){
    const ground=proj([t.center[0]+travel,t.center[1]-deckHeight,t.center[2]]);
    glow(c,ground[0],ground[1],1.5,.34,'#00020f',.92)
   }
   if(t.center[1]>-m.bounds[1]+.05)continue;
   glow(c,center[0],center[1],1.09,.33,'hsla('+colors[t.col]+',100%,60%,.45)')
  }
 }
 for(const {t,p,center,flying,age,motion,member,rings} of faces){
  const o=p[0],u=p[1],v=p.at(-1);
  const area=(u[0]-o[0])*(v[1]-o[1])-(v[0]-o[0])*(u[1]-o[1]);
  const muted=focus!==-1&&(focus!==t.shape||step&&step!==t.step);
  const old=work?.joining?!member&&(!live||work.u<1):step&&!live&&t.step<step;
  c.globalAlpha=muted?.105:old&&focus===-1?.43:1;
  if(m.ride&&!step&&t.shape<=PORT&&focus<0){
   if(trace)c.globalAlpha*=t.shape===PORT?.22:.055;
   else if(t.shape!==PORT)c.globalAlpha*=running?.27:thumb?.75:t.shape===0?.54:.75;
   else if(running)c.globalAlpha*=.68
  }
  if(rings){
   if(age<flightTime)c.globalAlpha*=Math.min(1,age*6);
   trough(c,rings,t.col,member&&work.joining);
   continue
  }
  const side=t.v.every(v=>Math.abs(v[0]-t.v[0][0])<.0001);
  const light=side?-11:t.v.every(v=>v[1]===t.v[0][1])?6:0;
  if(flying){
   const u=age/flightTime;
   c.globalAlpha*=Math.min(1,age*6);
   const co='hsla('+colors[t.col]+',100%,72%,.65)';
   const last=proj(fly(motion,Math.max(0,u-.22),m.flat).reduce((a,p)=>a.map((v,i)=>v+p[i]/t.v.length),[0,0,0]));
   c.save();c.globalCompositeOperation='lighter';
   const trail=gradient(c.createLinearGradient(center[0],center[1],last[0],last[1]),[co,'transparent']);
   line(c,center,last,trail,.12);glow(c,center[0],center[1],1,1,co,.54);
   for(let j=0;j<2;j++){
    const q=p[j],end=[q[0]+(last[0]-center[0])*1.2,q[1]+(last[1]-center[1])*1.2];
    line(c,q,end,gradient(c.createLinearGradient(q[0],q[1],end[0],end[1]),['#c6ffffdf','transparent']),.028)
   }
   c.restore()
  }
  if(!thumb&&t.shape<FRAME){
   path(c,p);c.lineWidth=.048;c.lineJoin='round';c.strokeStyle='hsl('+colors[t.col]+',89%,23%)';c.stroke();
   c.lineWidth=.019;c.strokeStyle='hsl('+colors[t.col]+',100%,72%)';c.stroke()
  }
  if(t.shape===CART)chassis(c,p,t.col,travel);
  else if(Math.abs(area)>.00001){
   const tx=t.texture??(t.texture=surface(t,light));
   const ax=(u[0]-o[0])/tx.w,ay=(u[1]-o[1])/tx.w;
   c.save();c.transform(ax,ay,(v[0]-o[0]-ax*tx.off)/tx.h,(v[1]-o[1]-ay*tx.off)/tx.h,o[0],o[1]);
   let src=tx.img;
   if(scale*d<95){
    if(!tx.small){
     tx.small=makeCanvas(Math.ceil(tx.img.width/3),Math.ceil(tx.img.height/3));
     const g=tx.small.getContext('2d');g.imageSmoothingQuality='high';
     g.drawImage(tx.img,0,0,tx.small.width,tx.small.height)
    }
    src=tx.small
   }
   c.drawImage(src,tx.x0,tx.y0,tx.sw,tx.sh);c.restore()
  }
  if(work?.joining&&member&&live){
   const elapsed=time-work.landed;
   if(elapsed<.58&&t.shape<FRAME){
    c.save();path(c,p);c.lineWidth=.022;
    c.strokeStyle=elapsed<0?'#aafffbc9':'rgba(255,255,255,'+clamp(1-elapsed/.58)+')';
    c.stroke();c.restore()
   }
   if(elapsed>=0&&elapsed<.44)sparks.push({p,center,q:elapsed/.44,t});
  }
  if(age<flightTime+.44&&age>=flightTime){
   const q=(age-flightTime)/.44;
   c.globalAlpha=t.shape>=FRAME?0:1-q;path(c,p);c.lineWidth=.04;c.strokeStyle='#faffff';c.stroke();
   sparks.push({p,center,q,t})
  }
 }
 c.globalAlpha=1;c.globalCompositeOperation='lighter';
 for(const {p,center,q,t} of sparks){
  for(let j=0;j<10;j++){
   const theta=TAU*j/10+t.serial,dist=.35+q*.61;
   const x=center[0]+Math.cos(theta)*dist,y=center[1]+Math.sin(theta)*dist-.3*q;
   c.globalAlpha=1-q;disk(c,x,y,.022,'#d3fdff');glow(c,x,y,.09,.09,'#9ad8ff')
  }
  glow(c,p[0][0],p[0][1],.45,.38,'#78eaff',1-q);
  glow(c,p[0][0],p[0][1],1.35,.045,'white',1-q);
  glow(c,p[0][0],p[0][1],.045,.62,'white',1-q)
 }
 if(sphere){
  c.globalCompositeOperation='source-over';
  c.globalAlpha=focus!==-1&&focus!==BALL?.13:Math.min(1,sphere.age*6);
  if(running&&focus<0&&railTime<m.ride.duration){
   let prior=sphere.p;
   for(let i=1;i<=13;i++){
    const behind=proj(rollAt(m.ride,railTime-i*.019).p);
    line(c,behind,prior,'rgba(255,239,111,'+(.76-i*.055)+')',.095*(1-i/15));
    prior=behind
   }
  }
  marble(c,sphere.p,(roller?.dist||0)/ballRadius,!!running)
 }
 c.restore()
 if(live&&time>m.duration-1.2){
  const k=clamp((time-m.duration+1.2)/1.2);
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.sin(k*Math.PI);
  for(let i=0;i<80;i++){
   const ang=i*2.4,r=(.13+.3*k)*(1+.4*Math.sin(i*47))*Math.min(w,h);
   const x=ox+Math.cos(ang)*r,y=h*.48+Math.sin(ang)*r;
   glow(c,x,y,8,8,'hsl('+colors[i%8]+',100%,75%)');disk(c,x,y,1.5,'white')
  }
  c.restore()
 }
}
