// Custom molded faces use tile coordinates and the same cached texture as the
// swatches. The large blue pane has one outer rim and four cut-glass facets.
function largePane(c,ch){
 const tess=[[-2,8,4,-9],[2,-10,5,15],[4,8,-7,12],[-7,13,2,-9]];
 for(let i=0;i<4;i++){
  const x=i%2,y=i>>1,mid=[x+.5,y+.5],p=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];
  for(let j=0;j<4;j++){
   const a=p[j],b=p[(j+1)%4],tone=tess[i][j];
   path(c,[a,b,mid]);
   c.fillStyle=gradient(c.createLinearGradient(...a,...mid),[ch(43+tone,.98),ch(54+tone,.92),ch(64+tone,.86)]);
   c.fill();line(c,a,mid,'#ebffff8a',.008)
  }
 }
 for(const edge of [[[0,1],[2,1]],[[1,0],[1,2]]])line(c,...edge,ch(22,.62),.013);
 for(const [w,col] of [[.102,ch(16)],[.084,ch(78)],[.069,ch(39)],[.04,ch(54)],[.012,ch(89)]]){
  c.beginPath();c.roundRect(.052,.052,1.896,1.896,.034);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(let j=0;j<4;j++){
  c.save();c.translate(1,1);c.rotate(Math.PI/2*j);c.translate(-1,-1);
  for(let x of [.25,.75,1.25,1.75]){
   line(c,[x-.125,.05],[x+.125,.05],ch(17),.054);
   line(c,[x-.119,.042],[x+.119,.042],ch(72),.014)
  }
  for(let x of [.056,1]){disk(c,x,.054,.028,ch(21));disk(c,x,.054,.015,ch(78))}
  c.restore()
 }
}
const wheelR=.235;
function chassis(c,p,color,travel=0){
 // The projected side vectors also encode depth. Their cross product gives
 // the up vector in screen coordinates, even in the animated landing pose.
 const [o,u,,v]=p,dx=u.map((a,i)=>(a-o[i])/2),dz=v.map((a,i)=>a-o[i]);
 const [a,b,d]=dx,[e,f,g]=dz,dy=[b*g-d*f,d*e-a*g,a*f-b*e];
 const point=(x,y,z)=>o.map((n,i)=>n+x*dx[i]+y*dy[i]+z*dz[i]);
 const pieces=[],tone=l=>'hsl('+colors[color]+',95%,'+l+'%)';
 const paint=(depth,fn)=>pieces.push({depth,fn});
 function quad(points,fill,stroke='#081842',w=.008){
  const corners=points.map(q=>point(...q));
  paint(corners.reduce((s,q)=>s+q[2],0)/corners.length,()=>{
   path(c,corners);c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=w;c.stroke()
  })
 }
 function planar(origin,horiz,vert,fn,bias=0){
  if(Math.abs(horiz[0]*vert[1]-horiz[1]*vert[0])<.00001)return;
  paint(origin[2]+bias,()=>{
   c.save();c.transform(horiz[0],horiz[1],vert[0],vert[1],origin[0],origin[1]);fn();c.restore()
  })
 }
 for(let i of [0,1]){
  const z=i,shade=tone(i?44:33);
  for(let x of [0,1]){
   quad([[x,0,z],[x+1,0,z],[x+1,-.19,z],[x,-.19,z]],shade,tone(20),.019);
   quad([[x,-.035,z],[x+1,-.035,z],[x+1,-.066,z],[x,-.066,z]],tone(81),tone(55));
  }
  const x=i*2;
  quad([[x,0,0],[x,0,1],[x,-.19,1],[x,-.19,0]],tone(34),tone(13),.014);
  const dir=i?1:-1,hook=x+dir*hitchGap/2,h=i?-.13:-.072;
  quad([[x,h,.34],[hook,h,.426],[hook,h,.574],[x,h,.66]],tone(53),tone(19),.018);
  planar(point(hook,h,.5),dx,dz,()=>{
   if(i){
    disk(c,0,0,.088,tone(23));disk(c,0,0,.061,tone(66));disk(c,-.012,-.01,.028,'#fff8')
   }else{
    for(const [ink,w] of [[tone(20),.071],[tone(56),.047],['#ffffff94',.009]]){
     c.beginPath();c.arc(0,0,.109,0,TAU);c.strokeStyle=ink;c.lineWidth=w;c.stroke()
    }
   }
  },.012)
 }
 // Subdivide the tray so the two wheel pairs sort correctly from underneath.
 for(let x of [.5,1.5]){
  for(let y of [0,-.19])planar(point(x,y,.5),dx,dz,()=>{
   c.fillStyle=gradient(c.createLinearGradient(-.5,-.5,.5,.5),[tone(67),tone(29),tone(49)]);
   c.fillRect(-.5,-.5,1,1);
   for(let [inset,ink,w] of [[.013,tone(20),.04],[.032,tone(82),.015],[.075,tone(26),.03]]){
    c.strokeStyle=ink;c.lineWidth=w;c.strokeRect(-.5+inset,-.5+inset,1-2*inset,1-2*inset)
   }
   for(let j of [-.38,.38])line(c,[j,-.41],[j,.41],tone(61),.038);
   disk(c,0,0,.055,tone(18));disk(c,0,0,.035,tone(72))
  })
 }
 for(let x of [.385,1.615])for(let s of [-1,1]){
  const z=.5+s*.47,y=wheelR-deckHeight,angle=-travel/wheelR;
  const edge=(t,w)=>[x+wheelR*Math.cos(t),y+wheelR*Math.sin(t),z+w];
  for(let k=0;k<20;k++){
   const l=k*TAU/20+angle,r=(k+1)*TAU/20+angle;
   if(Math.cos((l+r)/2)*dx[2]+Math.sin((l+r)/2)*dy[2]<=0)continue;
   quad([edge(l,-.098),edge(r,-.098),edge(r,.098),edge(l,.098)],k%2?'#293754':'#172341','#0c1229')
  }
  const front=dz[2]>=0?1:-1;
  planar(point(x,y,z+front*.099),dx,dy,()=>{
   disk(c,0,0,wheelR,'#070e22');disk(c,0,0,.215,'#394558');
   disk(c,0,0,.197,'#11182d');disk(c,0,0,.161,'#e1efff');
   disk(c,0,0,.139,'#637ca2');disk(c,0,0,.115,tone(31));
   c.rotate(angle);
   for(let k=0;k<5;k++){
    c.rotate(TAU/5);line(c,[.05,0],[.117,0],'#d8eaff',.022)
   }
   disk(c,0,0,.068,'#fff2bc');disk(c,0,0,.05,'#ffaa28');disk(c,0,0,.025,'#65312d')
  },.004)
 }
 c.save();c.lineJoin='round';c.lineCap='round';
 for(const piece of pieces.sort((a,b)=>a.depth-b.depth))piece.fn();
 c.restore()
}
function carIcon(){
 const out=makeCanvas(154,116),c=out.getContext('2d');
 const a=.34,b=.48;
 const p=(x,z)=>[x*Math.cos(a)-z*Math.sin(a),(x*Math.sin(a)+z*Math.cos(a))*Math.sin(b),(x*Math.sin(a)+z*Math.cos(a))*Math.cos(b)];
 c.translate(77,45);c.scale(56,56);
 chassis(c,[p(-1,-.5),p(1,-.5),p(1,.5),p(-1,.5)],R);
 return out.toDataURL()
}
