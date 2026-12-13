// A build consumes pieces once. A join moves the SAME pieces, and has no
// inventory of its own. Plans are based on the original, one-based steps.
function assemblyPlan(model,ranges){
 const old=model.steps,steps=[],actions=[null],renumber=[];
 let active=null;
 for(let i=1;i<=old.length;i++){
  const range=ranges.find(r=>r[0]===i);
  if(range){
   const [from,to,name,label,angle=0,approach='top']=range;
   if(active||to<from||to>old.length||from<2)throw Error('Invalid section '+model.name);
   const tiles=model.tiles.filter(t=>t.step>=from&&t.step<=to);
   const pts=tiles.flatMap(t=>t.v);
   function limits(ps,k){
    const a=ps.map(p=>p[k]);return [Math.min(...a),Math.max(...a)]
   }
   const [x0,x1]=limits(pts,0),[y0,y1]=limits(pts,1),[z0,z1]=limits(pts,2);
   const prev=model.tiles.filter(t=>t.step<from).flatMap(t=>t.v);
   const ground=Math.min(...model.tiles.flatMap(t=>t.v.map(p=>p[1]-(t.shape===CART?deckHeight:0))));
   const pivot=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];
   const end=approach==='left'||approach==='right';
   const turnZ=end?(angle||(approach==='left'?Math.PI/2:-Math.PI/2)):0;
   const reach=end?Math.hypot((x1-x0)/2,(y1-y0)/2):Math.max(...pts.map(p=>Math.hypot(p[1]-pivot[1],p[2]-pivot[2])));
   const minY=end?pivot[1]-(x1-x0)/2:Math.min(...pts.map(p=>pivot[1]+(p[1]-pivot[1])*Math.cos(angle)-(p[2]-pivot[2])*Math.sin(angle)));
   const side=approach==='left'?limits(prev,0)[0]-pivot[0]-reach-.62:
      limits(prev,0)[1]-pivot[0]+(end?reach:(x1-x0)/2)+Math.max(.7,(x1-x0)*.23);
   const lift=Math.max(limits(prev,1)[1]-y0+.55,.68,ground+reach-pivot[1]+.4);
   const front=limits(prev,2)[1]-z0+.7;
   active={tiles,name,label,angle,turnZ,approach,to,pivot,side,ground,reach,lift,front,
           rest:ground-minY,start:steps.length+1,width:x1-x0,depth:z1-z0};
  }
  steps.push(old[i-1]);renumber[i]=steps.length;
  actions.push(active?{type:'prepare',group:active}:null);
  if(active&&active.to===i){
   steps.push(active.label);active.join=steps.length;
   actions.push({type:'join',group:active});active=null
  }
 }
 if(active||actions.filter(a=>a?.type==='join').length!==ranges.length)throw Error('Missing join '+model.name);
 for(const t of model.tiles)t.step=renumber[t.step];
 model.steps=steps;model.actions=actions;
 model.groups=actions.filter(a=>a?.type==='join').map(a=>a.group)
}
// All vertices use a common rigid transform. Raise clear of the table,
// turn if needed, move across and then seat the part on its mating edges.
function groupPose(g,u){
 const ramp=(lo,hi)=>{const t=Math.max(0,Math.min(1,(u-lo)/(hi-lo)));return t*t*(3-2*t)};
 const up=ramp(.05,.31),move=ramp(.43,.74),seat=ramp(.74,1);
 const angle=(g.turnZ||g.angle)*(1-ramp(.31,.49)),cs=Math.cos(angle),sn=Math.sin(angle);
 const side=g.side*(1-(g.turnZ?ramp(.68,1):move)),inFront=g.approach==='front';
 const dz=inFront?g.front*up*(1-seat):0;
 const dy=g.rest*(1-up)+g.lift*up*(1-(g.turnZ?ramp(.49,.67):inFront?move:seat));
 const [cx,cy,cz]=g.pivot;
 if(g.turnZ)return ([x,y,z])=>[cx+side+(x-cx)*cs-(y-cy)*sn,cy+dy+(y-cy)*cs+(x-cx)*sn,z];
 return ([x,y,z])=>[x+side,cy+dy+(y-cy)*cs-(z-cz)*sn,cz+dz+(z-cz)*cs+(y-cy)*sn]
}
