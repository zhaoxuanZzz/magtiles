// Sweep a translucent half-pipe between the projected cross sections.
// Split long channels for depth sorting with the columns and sockets.
function pipeSlices(p,small=false){
 const rings=[];
 for(let j=0;j<p.length;j+=3){
  const c=p[j],lip=p[j+1],base=p[j+2];
  const ring=[];
  for(let k=0;k<=10;k++){
   const u=Math.cos(Math.PI*k/10),v=Math.sin(Math.PI*k/10);
   ring.push(c.map((x,i)=>x+u*(lip[i]-x)+v*(base[i]-x)))
  }
  rings.push(ring)
 }
 const out=[],stride=small?10:5;
 for(let j=0;j<rings.length-1;j+=stride)out.push(rings.slice(j,j+stride+1));
 return out
}
function trough(c,rings,col,hot=false){
 const hue=colors[col],tone=(l,a)=>'hsla('+hue+',99%,'+l+'%,'+a+')';
 const strips=Array.from({length:10},(_,k)=>k);
 const paths=rings[0].map((_,k)=>rings.map(r=>r[k]));
 const profile=[59,45,51,63,73,66,50,41,47,60];
 const left=rings[0][0][2]<rings[0][10][2];
 if(!left)strips.reverse();
 c.save();c.lineJoin='round';
 for(const k of strips){
  path(c,[...paths[k],...paths[k+1].slice().reverse()]);
  c.fillStyle=tone(profile[k]+(hot?9:0),.78);
  c.fill();c.lineWidth=.008;c.strokeStyle=tone(profile[k],.75);c.stroke()
 }
 function stripe(k,width,color){
  c.beginPath();paths[k].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 stripe(5,.019,'#fff7');stripe(3,.023,'#ffffff40');stripe(7,.011,'#e8ffff9e');
 for(const k of [0,10]){
  stripe(k,.051,tone(19,.93));stripe(k,.039,tone(59,1));stripe(k,.012,hot?'#fff':'#fdfffdcc')
 }
 c.restore()
}
function marble(c,p,rotation=0,bright=false){
 const [x,y]=p,r=ballRadius;
 c.save();c.translate(x,y);c.scale(r,r);
 glow(c,0,0,bright?2.65:2,bright?2.65:2,'#ffee50',bright?.83:.46);
 const glass=gradient(c.createRadialGradient(-.4,-.45,0,0,0,1),['#fffffd','#ffff9f','#ffdc27','#ff8b00','#cd3c00']);
 disk(c,0,0,1,glass);
 c.save();c.rotate(rotation);c.beginPath();c.ellipse(.25,0,.32,.88,0,-Math.PI/2,Math.PI/2);
 c.strokeStyle='#fff8ac9c';c.lineWidth=.13;c.stroke();c.restore();
 c.beginPath();c.arc(0,0,.983,0,TAU);c.strokeStyle='#fffcaf';c.lineWidth=.063;c.stroke();
 disk(c,-.33,-.41,.23,'#fff');disk(c,-.61,-.1,.087,'#ffffda');
 c.restore()
}
function trackIcon(kind){
 const out=makeCanvas(120,120),c=out.getContext('2d');
 if(kind===BALL){c.translate(60,60);c.scale(225,225);marble(c,[0,0]);return out.toDataURL()}
 const {v}=trackSection([0,0,0],[1,0],kind);
 const p=v.map(([x,y,z])=>[x*.87-z*.49,-y*.83+(x*.49+z*.87)*.56,y*.56+(x*.49+z*.87)*.83]);
 const rings=pipeSlices(p),pts=rings.flat(2),bounds=k=>[Math.min(...pts.map(q=>q[k])),Math.max(...pts.map(q=>q[k]))];
 const [x0,x1]=bounds(0),[y0,y1]=bounds(1),scale=105/Math.max(x1-x0,y1-y0);
 c.translate(60,60);c.scale(scale,scale);c.translate(-(x1+x0)/2,-(y1+y0)/2);
 rings.forEach(r=>trough(c,r,[O,B,A,P,G][kind-SHORT]));
 return out.toDataURL()
}
