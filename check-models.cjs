// Run from the project root with node check-models.cjs. No browser required.
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {models,shapes,L,counts,CART,BIG,hitchGap,deckHeight,groupPose,PORT,BALL,isTrack,trackCenters,trackSection,tubeRadius,ballRadius,rollAt}=vm.runInNewContext(
 ['models','vehicles','assembly','collection','tracks'].map(file=>fs.readFileSync('studio/'+file+'.js','utf8')).join('\n')+
 '\n;({models,shapes,L,counts,CART,BIG,hitchGap,deckHeight,groupPose,PORT,BALL,isTrack,trackCenters,trackSection,tubeRadius,ballRadius,rollAt})'
);
const key=p=>p.map(x=>Math.round(x*1e5)).join(',');
const key2=ab=>ab.map(key).sort().join('|');
const eq=(a,b)=>Math.abs(a-b)<1e-6;
const pairs=p=>p.map((v,i)=>[v,p[(i+1)%p.length]]);
// A sector has two magnetic radii. The arc itself is not an attaching edge.
const edgesOf=t=>pairs(t.v).filter((_,i)=>t.shape!==10||i!==1);
const unit=[1,1,1,1],half=[.5,.5,1,1],long=Math.hypot(.5,L);
const lengths=[unit,[1,1,1],[1,1,Math.SQRT2],[1,long,long],unit,unit,unit,unit,half,half,[1,1],half,[2,2,2,2],[1,1,2,2],unit];
assert.equal(lengths.length,PORT+1);
// Two-unit edges have two sets of magnet positions. Keep the geometric
// perimeter intact, but compare the individual unit segments at each join.
function attachments(t){
 return edgesOf(t).flatMap(([a,b])=>{
  if(![BIG,CART].includes(t.shape)||!eq(Math.hypot(...diff(a,b)),2))return [[a,b]];
  const mid=a.map((v,j)=>(v+b[j])*.5);
  return [[a,mid],[mid,b]]
 })
}
function railChecks(m,neighbors){
 const join=(i,j)=>{neighbors[i].add(j);neighbors[j].add(i)};
 const sockets=m.tiles.filter(t=>t.shape===PORT&&!t.feed).sort((a,b)=>a.port-b.port);
 const rails=m.tiles.filter(isTrack).sort((a,b)=>a.section-b.section);
 const ball=m.tiles.find(t=>t.shape===BALL);
 assert.equal(sockets.length,rails.length+1);
 assert.equal(m.counts[BALL],1);
 const plates=m.tiles.filter(t=>t.shape<=PORT).map(t=>({t,...poly(t)}));
 const ground=Math.min(...plates.map(f=>f.min[1]));
 function clearance(p,r,where,panels=plates){
  for(const {min,max,t} of panels){
   const distance=Math.hypot(...p.map((n,k)=>Math.max(0,min[k]-n,n-max[k])));
   if(distance>=r-eps)continue;
   if(t.shape===PORT){
    const radial=Math.hypot(...p.map((n,k)=>eq(min[k],max[k])?0:n-(min[k]+max[k])/2));
    if(radial+Math.sqrt(Math.max(0,r*r-distance*distance))<.345)continue
   }
   assert.fail(m.name+' '+where+' hits panel '+JSON.stringify([p,t.shape,min,max]))
  }
 }
 for(const [i,t] of rails.entries()){
  assert.equal(t.section,i);
  const path=trackCenters(t);
  const {v}=trackSection(path[0],tDir(sockets[i],path),t.shape,t.bend);
  assert.equal(v.length,t.v.length);
  v.forEach((p,k)=>assert.equal(key(p),key(t.v[k]),m.name+' section geometry '+i));
  for(let j of [0,1]){
   const panel=sockets[i+j],p=panel.v[0].map((n,k)=>(n+panel.v[2][k])/2);
   assert.equal(key(p),key(j?path.at(-1):path[0]),m.name+' socket '+(i+j));
   join(m.tiles.indexOf(t),m.tiles.indexOf(panel))
  }
  for(const p of path)clearance(p,tubeRadius,'channel '+i);
  for(const other of rails.slice(0,Math.max(0,i-1)))for(const p of path)for(const q of trackCenters(other)){
   assert(Math.hypot(...diff(p,q))>=tubeRadius*2-eps,m.name+' intersecting tracks')
  }
 }
 // A prefitted run and its two sockets are moved together. Sample the
 // open channel against older panels, and vice versa, along the lift.
 for(const g of m.groups){
  const channel=g.tiles.find(isTrack),old=plates.filter(f=>f.t.step<g.start);
  const earlier=rails.filter(t=>t.step<g.start).flatMap(trackCenters);
  const guides=trackCenters(channel);
  for(let n=0;n<40;n++){
   const pose=groupPose(g,n/40);
   const moving=g.tiles.filter(t=>t.shape===PORT).map(t=>({t,...poly({...t,v:t.v.map(pose)})}));
   for(const p of earlier)clearance(p,tubeRadius,g.name+' moving port',moving);
   for(const p of guides.map(pose)){
    clearance(p,tubeRadius,g.name+' moving channel',old);
    // At either end a channel may meet a previously fitted neighbor.
    for(const q of earlier)assert(Math.hypot(...diff(p,q))>=2*tubeRadius-eps,m.name+' moving tracks intersect')
   }
  }
 }
 function tDir(socket,path){
  const axis=eq(socket.v[0][0],socket.v[1][0])?0:2;
  const d=Math.sign(path[1][axis]-path[0][axis]);return axis?[0,d]:[d,0]
 }
 join(m.tiles.indexOf(ball),m.tiles.indexOf(rails[0]));
 assert.equal(key(ball.v[0]),key(rollAt(m.ride,0).p));
 let prior=-1;
 for(const f of m.ride.frames){
  assert(f.time>prior&&f.p.every(Number.isFinite),m.name+' invalid travel');
  prior=f.time;clearance(f.p,ballRadius,'ball')
 }
 const end=rollAt(m.ride,m.ride.duration).p;
 assert(eq(end[1],ground+ballRadius),m.name+' missing catch');
 const tray=plates.find(({min,max})=>eq(max[1],ground)&&[0,2].every(k=>min[k]<=end[k]&&end[k]<=max[k]));
 assert(tray&&attachments(tray.t).every(edge=>plates.some(({t,min,max})=>max[1]>ground&&
  attachments(t).some(e=>key2(e)===key2(edge)))),m.name+' open catch box');
 for(const {t,min,max} of plates)if(min[1]>ground+eps){
  if(eq(min[1],max[1])){assert(attachments(t).filter(e=>m.tiles.some(q=>q.step<t.step&&q.shape<=PORT&&attachments(q).some(a=>key2(a)===key2(e)))).length>=2,m.name+" unsupported roof");continue}
  const idx=m.tiles.indexOf(t);
  for(const bottom of attachments(t).filter(e=>e.every(p=>eq(p[1],min[1]))))
  assert([...neighbors[idx]].some(j=>m.tiles[j].shape<=PORT&&m.tiles[j].step<t.step&&
   attachments(m.tiles[j]).some(edge=>key2(edge)===key2(bottom))),m.name+' unsupported pillar at '+min)
 }
}
function check(m){
 const joins=new Map(),neighbors=m.tiles.map(()=>new Set());
 assert.deepEqual(m.counts,counts(m.tiles));
 assert.deepEqual([...new Set(m.tiles.map(t=>t.step))],Array.from({length:m.steps.length},(_,i)=>i+1).filter(i=>m.actions?.[i]?.type!=="join"),m.name);
 for(let [i,t] of m.tiles.entries()){
  if(t.shape>PORT)continue;
  for(const [p,q] of attachments(t)){
   const k=key2([p,q]);
   if(!joins.has(k))joins.set(k,[]);
   const others=joins.get(k);
   for(const j of others){neighbors[i].add(j);neighbors[j].add(i)}
   others.push(i);
   assert(others.length<=4,m.name+' crowded joint '+k);
   }
  const ls=edgesOf(t).map(([p,q])=>Math.hypot(...diff(p,q))).sort((a,b)=>a-b);
  const expected=lengths[t.shape];
  assert(ls.length===expected.length&&ls.every((n,j)=>eq(n,expected[j])),m.name+' invalid size of tile '+i);
 }
 if(m.ride)railChecks(m,neighbors);
 const groups=new Set(m.tiles.map(t=>t.car));
 const carts=m.tiles.filter(t=>t.shape===CART);
 assert(carts.length<=2&&m.counts[BIG]<=1,m.name+' chassis or large plate budget');
 for(const car of groups){
  const ids=m.tiles.map((t,i)=>t.car===car?i:-1).filter(i=>i>=0);
  const seen=new Set([ids[0]]);
  for(const i of seen)for(const j of neighbors[i]){
   assert.equal(m.tiles[j].car,car,'joined moving and stationary parts');
   seen.add(j)
  }
  assert.equal(seen.size,ids.length,m.name+' disconnected assembly '+car);
  if(car){
   const deck=m.tiles[ids[0]];assert.equal(deck.shape,CART);
   assert.equal(carts.filter(t=>t.car===car).length,1);
   const [x,y,z]=deck.v[0];
   for(const i of ids)for(const [a,b,c] of m.tiles[i].v){
    assert(a>=x-eps&&a<=x+2+eps&&b>=y-eps&&c>=z-eps&&c<=z+1+eps,m.name+' overhang')
   }
   for(const t of m.tiles.filter(t=>!t.car))for(const v of t.v){
    assert(v[2]<z-.1,m.name+' station in the train lane');
    assert(v[1]>=y-deckHeight-eps)
   }
  }
 }
 if(carts.length===2){
  const [left,right]=carts.map(t=>t.v[0]);
  assert(eq(right[0]-left[0],2+hitchGap)&&eq(left[1],right[1])&&eq(left[2],right[2]),'hook mismatch')
 }
 const pp=m.tiles.map(t=>t.shape>PORT?null:poly(t));
 for(const g of m.groups||[]){
  const tag=m.name+' / '+g.name, ids=new Set(g.tiles.map(t=>m.tiles.indexOf(t)));
  const old=m.tiles.flatMap((t,i)=>t.step<g.start?[i]:[]);
  assert(g.tiles.length>1&&ids.size===g.tiles.length&&!ids.has(-1),tag+' invalid members');
  assert.equal(m.actions[g.join].type,'join');
  assert(!m.tiles.some(t=>t.step===g.join),tag+' duplicate inventory');
  for(let step=g.start;step<g.join;step++)assert.equal(m.actions[step].group,g);
  const seen=new Set([ids.values().next().value]);
  for(const i of seen)for(const j of neighbors[i])if(ids.has(j))seen.add(j);
  assert.equal(seen.size,ids.size,tag+' disconnected subassembly');
  assert(old.some(j=>[...ids].some(i=>neighbors[i].has(j))),tag+' no mating edge');
  const points=g.tiles.flatMap(t=>t.v);
  assert(eq(Math.min(...points.map(groupPose(g,0)).map(p=>p[1])),g.ground),tag+' floating on workbench');
  assert(points.every(p=>Math.hypot(...diff(p,groupPose(g,1)(p)))<eps),tag+' incorrect landing');
  for(let n=0;n<40;n++){
   const pose=groupPose(g,n/40);
   for(const p of points){
    assert(pose(p)[1]>=g.ground-eps,tag+' below table');
    assert(eq(Math.hypot(...diff(p,points[0])),Math.hypot(...diff(pose(p),pose(points[0])))),tag+' joint deformation');
   }
   for(const i of ids){
    if(!pp[i])continue;
    const tile=m.tiles[i],moving=poly({...tile,v:tile.v.map(pose)});
    for(const j of old)if(pp[j])assert(!intersects(moving,pp[j]),tag+' intersects at '+n+'/40, tiles '+i+' and '+j);
   }
  }
 }
 for(let i=0;i<pp.length;i++)for(let j=0;j<i;j++){
  if(pp[i]&&pp[j])assert(!intersects(pp[i],pp[j]),m.name+' overlap '+i+' and '+j)
 }
}
// Approximate the outside perimeter of each molded shape as a convex face.
// Shared edges and point contacts are allowed. Check joins and completed models.
const diff=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
const eps=1e-6;
function poly(t){
 const vs=t.v;
 let p=vs;
 if(t.shape===10){
  const v1=diff(vs[1],vs[0]),v2=diff(vs[2],vs[0]);
  p=[vs[0],...Array.from({length:19},(_,j)=>vs[0].map((x,k)=>x+Math.cos(Math.PI*j/36)*v1[k]+Math.sin(Math.PI*j/36)*v2[k]))]
 }
 const edges=p.map((v,i)=>diff(v,p[(i+1)%p.length]));
 let normal=cross(edges[0],edges[1]),size=Math.hypot(...normal);
 normal=normal.map(v=>v/size);
 const min=[0,1,2].map(i=>Math.min(...p.map(v=>v[i]))),max=[0,1,2].map(i=>Math.max(...p.map(v=>v[i])));
 return {p,edges,normal,min,max,inner:edges.map(e=>cross(e,normal))}
}
const intersects=(a,b)=>{
 if(a.min.some((v,i)=>v>b.max[i]+eps||b.min[i]>a.max[i]+eps))return false
 const coplanar=Math.hypot(...cross(a.normal,b.normal))<eps;
 if(coplanar&&Math.abs(dot(a.normal,diff(a.p[0],b.p[0])))>eps)return false;
 const axes=coplanar?[...a.inner,...b.inner]:[a.normal,b.normal,...a.edges.flatMap(e=>b.edges.map(f=>cross(e,f)))];
 for(let dir of axes){
  if(Math.hypot(...dir)<eps)continue
  let u=a.p.map(v=>dot(v,dir)),v=b.p.map(w=>dot(w,dir));
  if(Math.max(...u)<=Math.min(...v)+eps||Math.max(...v)<=Math.min(...u)+eps)return false;
 }
 return true
}
for(const model of models)check(model);
// For rectilinear tower models, test the order of attachment using the edges
// of the walls and slabs below. This does not test magnet forces or balance.
for(const m of models.filter(m=>(m.level===5&&!m.ride)||['月牙拱廊','彩窗观光车','极光车库','橘子小货车','双城小火车'].includes(m.name))){
 const y0=Math.min(...m.tiles.flatMap(t=>t.v.map(p=>p[1]-(t.shape===CART?deckHeight:0)))),to=v=>Math.round((v[1]-y0)*1e5)/1e5;
 const divider=new Set(),bridge=new Set(),posts=new Set(),down=new Set(),edges=new Set();
 for(const tile of m.tiles){
  const {v,shape,step}=tile,heights=v.map(to),min=Math.min(...heights),max=Math.max(...heights);
  const es=attachments(tile),label=m.name+' #'+step+' '+JSON.stringify(v);
  if(shape===CART){
   assert(eq(min,deckHeight)&&eq(max,min));
   for(const e of es)down.add(key2(e));
   // A center partition rests on the tray, but only the perimeter is
   // assumed magnetic. The windows on BOTH sides must already be present.
   const [x,y,z]=v[0];
   divider.add(key2([[x+1,y,z],[x+1,y,z+1]]));
   continue
  }
  if(eq(min,max)&&min>0){
   const meets=es.map(e=>down.has(key2(e)));
   const support=shape===BIG?[0,2,4,6].map(i=>meets[i]&&meets[i+1]):meets;
   assert((support[0]&&support[2])||(support[1]&&support[3]),label+' lacks supports');
   for(const e of es)bridge.add(key2(e));
  }
  if(!eq(min,max)){
   const borne=e=>down.has(key2(e))||(bridge.has(key2(e))&&e.every(p=>posts.has(key(p))));
   const lower=es.filter(e=>e.every(p=>eq(to(p),min)));
   if(tile.car&&lower.length&&divider.has(key2(lower[0]))){
    const sides=es.filter(([a,b])=>!eq(a[1],b[1]));
    assert(sides.length===2&&sides.every(e=>edges.has(key2(e))),label+' unbraced center partition');
    down.add(key2(lower[0]))
   }
   if(shape===BIG)assert(lower.length===2&&lower.every(borne),label+' big window needs both supports');
   if(v.length===4&&lower.length&&(eq(max-min,1)||eq(max-min,.5))){
    assert(min===0||borne(lower[0]),label+' vertical wall without foundation')
   }
   if(shape===1||shape===3){
    // An inverted filler on the workbench must meet BOTH adjacent
    // triangles along its sloping edges before the top row goes on.
    const slopes=es.filter(([a,b])=>!eq(a[1],b[1]));
    const infill=shape===1&&m.actions?.[step]?.type==='prepare'&&lower.length===0&&
     slopes.length===2&&slopes.every(e=>edges.has(key2(e)));
    assert(infill||(lower.length===1&&edges.has(key2(lower[0]))),label+' missing roof attachment')
   }
   if(min===0||lower.some(borne)){
    for(const p of v)if(eq(to(p),max))posts.add(key(p));
    for(const e of es)if(e.every(p=>eq(to(p),max)))down.add(key2(e))
   }
  }
  for(const e of es)edges.add(key2(e))
 }
}
console.log(models.length+' models, '+shapes.length+' tile shapes, '+models.reduce((n,m)=>n+m.steps.length,0)+' steps, '+
 models.flatMap(m=>m.groups||[]).length+' joins checked.');
