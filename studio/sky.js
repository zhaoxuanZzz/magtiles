// Seeded nebula and shaded planets; generated locally once per viewport.
function night(){
 const env=sizeCanvas($('#sky'));if(!env)return;
 const {c,w,h}=env;let seed=8247;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const noise=new Float32Array(65536);for(let i=0;i<65536;i++)noise[i]=rand();
 function sample(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j),k=(i+256*j)&65535;
  return (noise[k]*(1-u)+noise[(k+1)&65535]*u)*(1-v)+(noise[(k+256)&65535]*(1-u)+noise[(k+257)&65535]*u)*v
 }
 function turbulence(x,y){
  let sum=0,a=.55;for(let i=0;i<6;i++){sum+=sample(x,y)*a;x=x*2.13+13;y=y*2.03-9;a*=.51}return sum
 }
 const W=Math.min(1200,Math.round(w)),H=Math.round(W*h/w),b=makeCanvas(W,H),bc=b.getContext('2d'),img=bc.createImageData(W,H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=x/W,v=y/H,k=(x+y*W)*4;
  const cloud=turbulence(u*5,v*5),wisps=turbulence(u*8+cloud*3,v*8+cloud*2);
  const r=Math.pow(cloud*.7+wisps*.5,3);
  const belt=Math.exp(-Math.pow((v-.68+.28*u+.14*Math.sin(5*u+1)+.15*(wisps-.5))/.22,2))*(.32+1.9*r);
  const aura=Math.exp(-((u-.5)**2/.22+(v-.61)**2/.14));
  const fade=clamp((1-v)*4.6);
  const right=clamp(u*1.4-.22);
  const grain=(rand()-.5)*3;
  img.data[k]=5+grain+(7*r+9*aura+(7+58*right)*belt)*fade;
  img.data[k+1]=10+grain+(10*r+28*aura+(36-19*right)*belt)*fade;
  img.data[k+2]=30+grain+(25*r+61*aura+77*belt)*fade;img.data[k+3]=255
 }
 bc.putImageData(img,0,0);c.drawImage(b,0,0,w,h);
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<w*h/680;i++){
  const x=rand()*w,y=rand()*h*.93,sz=rand()**7+.26;
  c.globalAlpha=(.24+rand()*.72)*clamp((.96-y/h)*3);
  disk(c,x,y,sz,rand()<.4?'#87b8fd':'#ebf5ff');
  if(i%19===0){glow(c,x,y,5,5,'#71a0ff',.6);glow(c,x,y,sz*1.2,5+sz*3,'#c1e6ff',.86);glow(c,x,y,5+sz*3,sz*1.2,'#d4f4ff',.86)}
 }
 for(let [u,v,s] of [[.35,.19,.9],[.92,.48,.63],[.09,.61,1.3],[.65,.09,.68]]){
  const x=u*w,y=v*h,l=w*.09*s;
  line(c,[x,y],[x+l,y-l*.52],gradient(c.createLinearGradient(x,y,x+l,y-l*.52),['#afebff99','#7279ff00']),1.15);
  glow(c,x,y,3,3,'#bbd9ff',.8)
 }
 c.restore();
 function planet(x,y,r,ringed){
  c.save();c.translate(x,y);c.rotate(ringed?-.32:.36);
  c.globalCompositeOperation='screen';
  glow(c,0,0,r*1.7,r*1.7,ringed?'#6869e6':'#318ce9',.6);
  c.globalCompositeOperation='source-over';
  function rings(front){
   for(let k=0;k<40;k++){
    const a=1.28+k*.018;
    c.beginPath();c.ellipse(0,0,r*a,r*a*.179,0,front?0:Math.PI,front?Math.PI:TAU);
    c.lineWidth=.02*r;c.strokeStyle='rgba(177,170,255,'+((k===30?.8:rand()*.5)*Math.sin(k/40*Math.PI))+')';c.stroke()
   }
  }
  if(ringed)rings(false);
  const n=280,surf=makeCanvas(n,n),sc=surf.getContext('2d'),pix=sc.createImageData(n,n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const u=i*2/n-1,v=j*2/n-1,s=u*u+v*v;if(s>1)continue;
   const z=Math.sqrt(1-s),k=(i+j*n)*4,band=turbulence(5*u,26*v+3*z);
   const lit=clamp(-u*.65-v*.64+.16*z),edge=Math.pow(1-z,3)*(.24+lit);
   const a=lit*(.54+band*.65);
   pix.data[k]=16+a*(ringed?115:35)+edge*115;pix.data[k+1]=22+a*(ringed?90:137)+edge*145;pix.data[k+2]=63+a*193+edge*168;pix.data[k+3]=255;
  }
  sc.putImageData(pix,0,0);c.drawImage(surf,-r,-r,r*2,r*2);
  if(ringed)rings(true);c.restore()
 }
 const small=w<700;
 planet(w*(small?.83:.852),h*(small?.269:.23),Math.min(w*.046,h*.068)*(small?1.28:1),true);
 if(!small)planet(w*.113,h*.598,Math.min(w*.015,h*.024),false);
}
