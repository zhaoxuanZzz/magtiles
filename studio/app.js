const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paths={
 track:'<circle cx="7" cy="5" r="3"/><path d="M2 10h16a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h14"/>',
 full:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
 shrink:'M3 9h6V3m6 0v6h6M9 21v-6H3m12 6v-6h6',
 orbit:'M7 8a7.5 7.5 0 1 1-2 7m-1-4 3-3-4-1M2 15c5 1 15-3 19-6 4-4-1-4-2-4',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 step:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M12 5v14M6 9h3m-3 4h3m6-4h3m-3 4h3"/>',
 skipback:'M5 5v14M20 5 9 12l11 7z',skip:'M19 5v14M4 5l11 7-11 7z',
 expand:'M3 5l9-4 9 4-9 4ZM3 19l9-4 9 4-9 4ZM3 10v4m18-4v4m-9-3v2',
 crown:'M4 17 2 6l5 4 5-7 5 7 5-4-2 11ZM5 21h14',
 list:'M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1',
 bulb:'M9 21h6m-6-4c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Z',

 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 heart:'M20.7 5.8a5.35 5.35 0 0 0-7.6 0L12 6.9l-1.1-1.1a5.38 5.38 0 0 0-7.6 7.6L12 21.6l8.7-8.2a5.36 5.36 0 0 0 0-7.6Z',
 blocks:'M12 2 2 7.5l10 5.6 10-5.6zM2 7.5v10L12 23l10-5.5v-10M12 13v10M7 5l10 5.5',
 star:'M12 2 15 8.4l7 .8-5.1 4.9 1.4 7L12 17.6l-6.3 3.5 1.4-7L2 9.2l7-.8Z',
 left:'M15 5 8 12l7 7',right:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',arrow:'M3 12h17m-7-7 7 7-7 7',
 sliders:'M3 6h4m4 0h10M3 17h10m4 0h4M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 11a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 search:'M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 castle:'M2 21V7h3v3h3V7h2v6h4V7h2v3h3V7h3v14ZM9 21v-3a3 3 0 0 1 6 0v3M12 12V2l5 2-5 2',
 car:'M2 16v-4l2-1 3-5h9l3 5 3 1v5h-3M9 17h6M4 17H2M4 11h15M9 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M20 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.5" ry="3.2"/><ellipse cx="9" cy="5" rx="2.4" ry="3.1"/><ellipse cx="15" cy="5" rx="2.4" ry="3.1"/><ellipse cx="20" cy="10" rx="2.5" ry="3.2"/><path d="M5 18Q5 16 9 12Q12 8 15 12Q21 17 19 20Q18 22 14 21Q12 20 10 21Q5 23 5 18"/></g>',
 rocket:'M7 13Q11 2 22 2Q22 13 11 17ZM8 11l-6-1 4-4 5 .3m2 10.7 1 5 4-4-.4-5M7 17l-4 4M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 art:'M12 2l5 8H7ZM3 14h7v7H3ZM22 17.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 x:'M5 5l14 14M5 19 19 5',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',turn:'M8 10 3 14l5 4m-4-4c18 2 22-7 8-7q-8 0-9 3M12 4v3m0 7v6',
 pause:'M8 5v14M16 5v14',play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',check:'M4 12l5 5 11-11'
};
function icon(name,size=20){
 let p=paths[name];return '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(p.startsWith('<')?p:'<path d="'+p+'"/>')+'</svg>'
}
$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
function grade(l){
 return '<span class="grade"><i class="bars" style="--tone:'+['','#1abb8d','#4785ff','#ff9426','#a55fe5','#ffbc46'][l]+'">'+[1,2,3,4].map(i=>'<b class="'+(i>l?'off':'')+'"></b>').join('')+'</i>'+levels[l]+'</span>'
}
const swatches=new Map();
function swatch(i,finish=1){
 const id=i+'/'+finish;
 if(i>PORT&&!swatches.has(id))swatches.set(id,trackIcon(i));
 if(i===CART&&!swatches.has(id))swatches.set(id,carIcon());
 if(!swatches.has(id)){
  const h=[SLOT,HALF,RAIL].includes(i)?.5:1;
  const v=i===BIG?[[0,0,0],[2,0,0],[2,2,0],[0,2,0]]:i===1?[[0,0,0],[1,0,0],[.5,H,0]]:i===3?[[0,0,0],[1,0,0],[.5,L,0]]:i===2||i===SECTOR?[[0,0,0],[1,0,0],[0,1,0]]:[[0,0,0],[1,0,0],[1,h,0],[0,h,0]];
  const demo={v,shape:i,col:[B,R,Y,G,A,B,P,M,O,O,O,Y,B,B,P][i],finish};
  const prev=materialStyle;materialStyle=finish;const tx=surface(demo,1);materialStyle=prev;const out=makeCanvas(110,110),ctx=out.getContext('2d');
  const size=107/Math.max(tx.img.width,tx.img.height);
  ctx.translate(55,55);ctx.scale(size,-size);ctx.drawImage(tx.img,-tx.img.width/2,-tx.img.height/2);
  swatches.set(id,out.toDataURL())
 }
 return swatches.get(id)
}
function parts(i){return '<img class="partIcon" alt="" src="'+swatch(i)+'">'}
const storage={get(key,def){try{return JSON.parse(localStorage.getItem('tiles-'+key))||def}catch{return def}},save(key,value){try{localStorage.setItem('tiles-'+key,JSON.stringify(value))}catch{}}};
materialStyle=Number(storage.get('finish',0));
const oldStock=storage.get('inventory',[]);
const units=i=>i===CART?'辆':i===BALL?'个':i>PORT?'段':'片';
const knownStock=()=>stock.some(n=>n!=null);
let likes=new Set(storage.get('likes',[])),stock=storage.get('shape-stock',shapes.map((_,i)=>oldStock[i]||null));
stock=shapes.map((_,i)=>stock[i]??null);
const order=[models[40],models[65],models[45],models[59],...models.slice(60,65),...models.slice(66),...models.slice(46,59),...models.slice(41,45),...models.slice(36,40),...models.slice(28,36),...models.slice(20,28),...models.slice(0,20)];
let theme=0,level=0,favs=false,index=0,current,step=0,focusShape=-1,stepFocus=-1;
let yaw,pitch,zoom,pan,expansion=0,target=0,turning=false,playing=false,playhead=null,speed=1,request=0,last=0,follow=false;
let driving=false,rideTime=0,stopAt=null;
let slow=false,trace=false;
const amount=m=>m.tiles.length+(m.counts[CART]||m.ride?' 件':' 片');
function drive(on,reset=false){
 driving=on;if(reset)rideTime=0;
 $('#drive').setAttribute('aria-pressed',on);
 if(current.ride){
  const done=rideTime>=current.ride.duration;
  $('#drive').innerHTML=icon(on?'pause':done?'reset':'play',18)+(on?'暂停':done?'再放一次':rideTime?'继续':'放球');
 }else $('#drive').innerHTML=icon(on?'pause':'car',18)+(on?'停车':'发车');
 queue()
}
$('#drive').onclick=()=>{
 if(!driving){explode(false);expansion=0;clearFocus();if(current.ride&&rideTime>=current.ride.duration)rideTime=0}
 drive(!driving)
};
$('#railSeek').oninput=e=>{
 explode(false);expansion=0;clearFocus();rideTime=+e.target.value;drive(false)
};
$('#slow').onclick=()=>{slow=!slow;$('#slow').setAttribute('aria-pressed',slow)};
$('#trace').onclick=()=>{trace=!trace;$('#trace').setAttribute('aria-pressed',trace);clearFocus();queue()};
$('#rides').onclick=()=>selectModel(order.indexOf(models[65]));
const canvas=$('#space'),library=$('#library'),motionOK=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function shotView(){
 if(playhead==null||!follow||!motionOK||current.flat)return [yaw,pitch,zoom];
 const t=playhead/current.duration;
 // Ease into a front three-quarter view to keep the two work areas apart.
 const open=assemblyFrame(current,step,playhead)?.open||0;
 const dir=yaw+Math.sin(t*TAU*1.5)*.62;
 const tilt=pitch+(1-t)*.36;
 return [dir*(1-open)+.34*open,tilt*(1-open)+.38*open,zoom*(1+.08*Math.sin(t*Math.PI)*(1-open))]
}
function draw(){
 const [dir,tilt,size]=shotView(),move=pan;
 if(current.ride&&!step){
  const bar=$('#railSeek');bar.value=rideTime;
  bar.style.setProperty('--progress',(rideTime/current.ride.duration*100)+'%')
 }
 render(canvas,current,dir,tilt,size,move,playhead,step,step?stepFocus:focusShape,expansion,false,(current.run||0)*Math.sin(rideTime),rideTime,trace)
}
function queue(){if(!request)request=requestAnimationFrame(frame)}
function frame(now){
 request=0;
 let dt=last?clamp((now-last)/1000,0,.12):0;last=now;
 if(playing){
  playhead=Math.min(stopAt??current.duration,playhead+dt*speed);
  if(stopAt!=null&&playhead>=stopAt){
   stopAt=null;playing=false;playhead=null;stepInfo();draw();last=0;return
  }
  const chapter=chapterAt(current,playhead);
  if(chapter!==step){step=chapter;stepInfo()}
  clock();
  if(playhead>=current.duration)pause()
 }
 if(driving&&current.ride){
  rideTime=Math.min(current.ride.duration,rideTime+dt*(slow?.38:1));
  if(rideTime>=current.ride.duration)drive(false)
 }else if(driving)rideTime+=dt*(current.id===40?.72:1.25);
 if(turning)yaw+=dt*.24;
 if(expansion!==target){
  expansion+=(target-expansion)*(1-Math.exp(-9*dt));
  if(Math.abs(target-expansion)<.003||!motionOK)expansion=target
 }
 draw();
 if(driving||turning||playing||expansion!==target)queue();else last=0
}
function orbit(on){turning=on;$('#orbit').setAttribute('aria-pressed',on);queue()}
function explode(on){if(on)drive(false,true);target=on?1:0;$('#explode').setAttribute('aria-pressed',on);queue()}
function clearFocus(){focusShape=-1;$('#unfocus').hidden=true}
$('#unfocus').onclick=()=>{clearFocus();queue()};
function resetView(n=0){
 follow=false;orbit(false);
 if(!n||!current.ride)drive(false,true);
 if(!n){trace=false;$('#trace').setAttribute('aria-pressed',false)}
 const options=current.flat?[[.28,.28],[0,0],[Math.PI,0],[.95,.22]]:[current.view,[0,0],[0,Math.PI/2],[Math.PI/2,0]];
 [yaw,pitch]=options[n];zoom=1;pan=[0,0];$('#angleMenu').hidden=true;
 if(!n){explode(false);clearFocus()}
 queue()
}
function selectModel(n){
 index=(n+order.length)%order.length;current=order[index];endBuild();expansion=0;resetView();
 $('#featureName').textContent=current.name;
 document.body.classList.toggle('railMode',!!current.ride);
 $('#drive').hidden=!current.run&&!current.ride;
 $('#railControls').hidden=!current.ride;
 if(current.ride)$('#railSeek').max=current.ride.duration;
 $('#rides').hidden=index!==0;
 $('#learn').hidden=!!current.ride||(!current.groups&&index!==0);
 $('#learn').innerHTML=icon('layers',17)+(current.groups?'看整组安装':'热气球拼装');
 $('#heroGrade').innerHTML=(current.level===5?icon('crown',18):icon('star',16))+levels[current.level]+'级<span></span>'+themes[current.theme];
 $('#stats').innerHTML='<b>'+current.tiles.length+'</b> '+(current.counts[CART]||current.ride?'件':'片')+'<i></i><b>'+current.steps.length+'</b> 步<i></i><b>'+current.shapeCount+'</b> '+(current.counts[CART]||current.ride?'种用料':'种片型');
 $('#serial').innerHTML='<b>'+String(index+1).padStart(2,'0')+'</b> / '+order.length;
 $('#star').innerHTML=icon('heart');like(current.id,$('#star'));
 $$('#angleMenu button').forEach((b,i)=>b.textContent=(current.flat?['立体','正面','背面','斜看']:['立体','正面','俯视','侧面'])[i]);
 $('#space').setAttribute('aria-label',current.name+' 三维模型，可拖动旋转，双指缩放，方向键调整角度');
 queue()
}
$('#home').onclick=()=>selectModel(0);
$('#learn').onclick=()=>{
 if(!current.groups){selectModel(order.indexOf(models[45]));return}
 resetView();expansion=0;toStep((current.showcase||current.groups[0]).join,true)
};
$('#prev').onclick=()=>selectModel(index-1);
$('#next').onclick=()=>selectModel(index+1);
$('#orbit').onclick=()=>orbit(!turning);
$('#explode').onclick=()=>explode(!target);
$('#reset').onclick=()=>resetView();
$('#views').onclick=()=>$('#angleMenu').hidden=!$('#angleMenu').hidden;
$$('#angleMenu button').forEach((b,i)=>b.onclick=()=>resetView(i));
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#angleMenu,#views'))$('#angleMenu').hidden=true});
$('#full').onclick=async()=>{
 if(!document.fullscreenEnabled)document.body.classList.toggle('cinema');
 else try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('cinema')}
 fullIcon()
};
function fullIcon(){
 const full=document.fullscreenElement||document.body.classList.contains('cinema');
 $('#full').innerHTML=icon(full?'shrink':'full');$('#full').title=full?'退出全屏':'全屏';$('#full').setAttribute('aria-label',$('#full').title)
}
document.addEventListener('fullscreenchange',fullIcon);
function like(id,btn){const v=likes.has(id);btn.setAttribute('aria-pressed',v);btn.setAttribute('aria-label',(v?'取消收藏':'收藏')+models[id].name)}
function toggleLike(id){
 if(likes.has(id))likes.delete(id);else likes.add(id);
 storage.save('likes',[...likes]);$('#star').innerHTML=icon('heart');like(current.id,$('#star'));
 if(library.open){if(favs)gallery();else like(id,$('#save'+id))}
}
$('#star').onclick=()=>toggleLike(current.id);
function show(dialog){drive(false);pause();orbit(false);dialog.showModal();dialog.scrollTop=0}
$$('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
$$('dialog').forEach(d=>d.onclick=e=>{
 const r=d.getBoundingClientRect();
 if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()
});
$('#themes').innerHTML=themes.map((t,i)=>'<button>'+icon(['grid','castle','car','paw','rocket','art','track'][i],18)+t+'</button>').join('');
$('#level').innerHTML=levels.map((t,i)=>'<option value="'+i+'">'+t+'</option>').join('');
$$('#themes button').forEach((b,i)=>b.onclick=()=>{theme=i;gallery()});
$('#level').onchange=e=>{level=+e.target.value;gallery()};
$('#shapeChoice').innerHTML='<option value="-1">全部片型</option>'+shapes.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('');
$('#search').oninput=$('#only').onchange=$('#shapeChoice').onchange=()=>gallery();
const groupFilter=$('#groupOnly');
groupFilter.onclick=()=>{groupFilter.setAttribute('aria-pressed',groupFilter.getAttribute('aria-pressed')!=='true');gallery()};
function browse(liked=false,only=false){
 groupFilter.setAttribute('aria-pressed','false');
 theme=level=0;$('#shapeChoice').value=-1;favs=liked;$('#search').value='';$('#only').checked=only;$('#level').value=0;
 $('#title').textContent=liked?'我的收藏':'模型库';
 if(!library.open)show(library);gallery()
}
$('#browse').onclick=$('#empty button').onclick=()=>browse();
$('#faves').onclick=()=>browse(true);
const thumbnails=new IntersectionObserver(entries=>{
 for(const {target:el,isIntersecting} of entries)if(isIntersecting&&el.isConnected){
  const m=models[+el.dataset.id];render(el,m,...m.view,1,[0,0],null,0,-1,0,true)
 }
});
function gallery(){
 const phrase=$('#search').value.trim().replace(/大方块|大方片|大正方片/g,'大正方形').replace(/半宽长方片|半宽片|小长方片/g,'小长方形');
 const shown=order.filter(m=>(groupFilter.getAttribute("aria-pressed")!=="true"||m.groups)&&(+$("#shapeChoice").value<0||m.counts[+$("#shapeChoice").value]>0)&&(!favs||likes.has(m.id))&&(!theme||m.theme===theme)&&(!level||m.level===level)&&(!$('#only').checked||m.counts.every((n,i)=>stock[i]==null||stock[i]>=n))&&[m.name,themes[m.theme],m.ride?'滚珠轨道 滚球 滑道 小球 过山车 轨道球 弯道 直道 圆孔片':'',...shapes.filter((t,i)=>m.counts[i])].some(t=>t.includes(phrase)));
 $('#resultCount').textContent=shown.length+' 个模型';
 $('#levelLabel').textContent=levels[level];
 $('#stockFilter').hidden=!knownStock();
 $$('#themes button').forEach((el,i)=>el.setAttribute('aria-pressed',theme===i));
 thumbnails.disconnect();
 $('#cards').innerHTML=shown.map(m=>'<article><button class="cardMain" data-id="'+m.id+'"><canvas aria-hidden="true" data-id="'+m.id+'" class="thumbnail"></canvas>'+grade(m.level)+'<strong>'+m.name+(m.groups?'<em class="groupTag">整组</em>':'')+'</strong><small>'+amount(m)+' · '+m.steps.length+' 步 · '+m.shapeCount+' 种</small></button><button class="save" id="save'+m.id+'">'+icon('heart',18)+'</button></article>').join('');
 $('#empty').hidden=shown.length>0;
 $('#empty h3').textContent=favs&&!likes.size?'点一下爱心，收藏想搭的模型':'没有符合条件的模型';
 $$('.cardMain').forEach(el=>{
  const id=+el.dataset.id,btn=$('#save'+id);
  el.onclick=()=>{library.close();selectModel(order.indexOf(models[id]))};like(id,btn);btn.onclick=()=>toggleLike(id);
  thumbnails.observe(el.querySelector('canvas'))
 })
}
function inventorySum(){
 const filled=$$('#stockRows input').filter(el=>el.value!=='');
 let total=filled.reduce((s,input)=>s+Number(input.value),0);
 $('#stockSum').textContent=filled.length?filled.length+' 种 · '+total+' 件':'尚未填写'
}
$('#stockRows').oninput=inventorySum;
const finishes=['混合片材','钻面彩窗','炫彩晶钻'];
function openFinish(){
 $('#finishes').innerHTML=finishes.map((name,k)=>'<button aria-pressed="'+(k===materialStyle)+'"><span><img alt="" src="'+swatch(0,k===2?2:1)+'"><img alt="" src="'+swatch(1,k===1?1:2)+'"></span>'+name+'</button>').join('');
 $$('#finishes button').forEach((btn,i)=>btn.onclick=()=>{
  materialStyle=i;storage.save('finish',i);
  for(const m of models)for(const t of m.tiles)delete t.texture;
  $('#finishName').textContent=finishes[i];$('#styleDialog').close();queue()
 });
 show($('#styleDialog'))
}
$('#finishName').textContent=finishes[materialStyle];
$('#finishBtn').onclick=openFinish;
$('#stockBtn').onclick=()=>{
 $('#stockRows').innerHTML=shapes.map((s,i)=>'<label>'+parts(i)+s+'<input type="number" min="0" max="9999" step="1" inputmode="numeric" placeholder="—" value="'+(stock[i]??'')+'">'+units(i)+'</label>').join('');
 inventorySum();show($('#inventory'))
};
$('#clear').onclick=()=>{$$('#stockRows input').forEach(el=>el.value='');inventorySum()};
$('#inventory form').onsubmit=e=>{
 e.preventDefault();stock=$$('#stockRows input').map(el=>el.value===''?null:Number(el.value));
 storage.save('shape-stock',stock);$('#inventory').close();browse(false,knownStock())
};
$('#listBtn').onclick=()=>{
 const m=current;
 const cars=m.counts[CART];
 $('#partTitle').textContent=m.name+' · '+(cars?m.tiles.length-cars+' 片磁力片 + '+cars+' 辆底盘':m.shapeCount+' 种片型 · 共 '+amount(m));
 $('#sizing').hidden=!cars&&!m.counts[BIG]&&!m.counts[HALF];
 $('#sizing').textContent=['按小方片边长计算',m.counts[BIG]?'大正方形 2×2':'',m.counts[HALF]?'小长方形 1×½':'',cars?'底盘约 2×1':''].filter(Boolean).join('，')+'。';
 if(m.ride){
  $('#partTitle').textContent=m.name+' · '+(m.tiles.length-m.ride.sections-1)+' 片磁力片 + '+m.ride.sections+' 段轨道 + 1 个球';
  $('#sizing').hidden=false;
  $('#sizing').textContent='按照片估算。短直槽跨 1 格，长直槽跨 2 格，下坡槽跨 2 格降 1 层。请先核对圆孔、卡扣和配套球的尺寸。'
 }
 $('#materials').innerHTML=m.counts.map((n,i)=>{
  const lack=stock[i]!=null?Math.max(0,n-stock[i]):0;
  return n?'<button class="mat" aria-pressed="'+(focusShape===i)+'" data-shape="'+i+'">'+parts(i)+'<span>'+shapes[i]+(lack?'<em>还差 '+lack+' '+units(i)+'</em>':'')+'</span><strong>× '+n+'</strong></button>':''
 }).join('');
 $('#tip p').textContent=m.tip||(m.flat?'平铺在桌面或地垫上，沿相邻的边依次拼合。':'在平整的地面上搭建。先围合底层，封好顶板再叠高，搭斜顶时请大人扶住两侧。');
 $$('.mat').forEach(el=>el.onclick=()=>{
  const i=+el.dataset.shape,v=focusShape===i;
  $('#parts').close();endBuild();clearFocus();
  if(!v){
   focusShape=i;$('#unfocus').innerHTML=shapes[i]+' × '+m.counts[i]+icon('x',17);$('#unfocus').hidden=false
  }
  queue()
 });
 show($('#parts'))
};
function fmt(t){const sec=Math.floor(t+.001);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
function clock(){
 const t=playhead??current.chapters[step-1].landed;
 $('#seek').value=t;$('#time').textContent=fmt(t)+' / '+fmt(current.duration);
 $('#seek').style.setProperty('--progress',(t/current.duration*100)+'%')
}
function playLabel(){
 const end=playhead!==null&&playhead>=current.duration;
 $('#play').innerHTML=icon(playing?'pause':end?'reset':'play',20);
 $('#play').setAttribute('aria-label',playing?'暂停':end?'重播':'播放');
}
function pause(){playing=false;if(current)playLabel()}
function stepParts(ch){
 const {pieces,group,type}=ch;
 const totals=counts(pieces),types=totals.filter(Boolean).length;
 const bar=$('#needed');
 bar.classList.toggle('crowded',types>=3);bar.classList.toggle('many',types>4);
 if(type==='join'){
  bar.innerHTML='<small class="joining">整组安装</small><b>'+group.name+' · '+group.tiles.length+(current.ride?' 件':' 片')+'</b><button id="rejoin">'+icon('reset',14)+'重播安装</button>';
  return
 }
 bar.innerHTML='<small>'+(group?'单独拼 · '+group.name:'本步新增')+'</small>'+totals.map((n,i)=>{
  if(!n)return '';
  const label=shapes[i]+' × '+n;
  return '<button data-shape="'+i+'" aria-label="查看本步的'+label+'" title="'+label+'" aria-pressed="false">'+parts(i)+'<span>'+shapes[i]+'</span><b>×'+n+'</b></button>'
 }).join('');
}
$('#needed').onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return;
 if(btn.id==='rejoin'){toStep(step,true);return}
 const i=+btn.dataset.shape;
 detach();pause();playhead=null;clock();
 stepFocus=stepFocus===i?-1:i;
 $$('#needed button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.shape===stepFocus));
 queue()
};
function stepInfo(){
 stepFocus=-1;
 document.body.classList.toggle('building',!!step);$('#normal').hidden=!!step;$('#movie').hidden=!step;
 if(!step)return;
 $('#back').disabled=step===1;$('#forward').disabled=step===current.steps.length;
 $('#task').textContent=current.steps[step-1];
 $('#stepLabel').textContent='第 '+step+' / '+current.steps.length+' 步';
 stepParts(current.chapters[step-1]);
 $('#seek').max=current.duration;clock();playLabel()
}
function endBuild(){
 stopAt=null;pause();step=0;playhead=null;follow=false;stepInfo();queue()
}
function toStep(n,replay=false){
 detach();pause();playhead=null;stopAt=null;step=clamp(n,1,current.steps.length);follow=false;
 const ch=current.chapters[step-1];
 if(ch.type==='join'&&(replay||motionOK)){
  playhead=ch.start;stopAt=ch.landed+.82;playing=true
 }
 stepInfo();queue()
}
function playMovie(){
 if(playing){pause();return}
 if(playhead===null){stopAt=null;playhead=current.chapters[step-1].start;}
 if(playhead>=current.duration)playhead=0;
 step=chapterAt(current,playhead);playing=true;stepInfo();queue()
}
function begin(auto){
 resetView();expansion=0;toStep(1);follow=auto;
 if(!auto&&!current.flat)pitch=Math.max(.54,pitch);
 if(auto)playMovie()
}
$('#auto').onclick=()=>begin(true);$('#manual').onclick=()=>begin(false);
$('#play').onclick=playMovie;$('#back').onclick=()=>toStep(step-1);$('#forward').onclick=()=>toStep(step+1);
$('#finish').onclick=()=>{endBuild();resetView()};
$('#speed').onclick=()=>{speed=speed===1?1.5:speed===1.5?2:speed===2?.5:1;$('#speed').textContent=speed+'×'};
$('#seek').oninput=e=>{stopAt=null;pause();playhead=+e.target.value;step=chapterAt(current,playhead);stepInfo();queue()};
$('#steps').onclick=()=>{
 $('#chapters').innerHTML=current.steps.map((s,i)=>'<button class="'+(current.actions?.[i+1]?.type||'')+'" aria-pressed="'+(i+1===step)+'">'+(i+1)+' · '+(current.actions?.[i+1]?.type==='join'?'整组安装 · ':'')+s+'</button>').join('');
 $$('#chapters button').forEach((b,i)=>b.onclick=()=>{$('#chapterList').close();toStep(i+1)});
 show($('#chapterList'));$('#chapters [aria-pressed=true]').scrollIntoView({block:'center'})
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();orbit(false);drive(false)}});
function detach(){
 [yaw,pitch,zoom]=shotView();
 follow=false;orbit(false)
}
function scale(f){detach();zoom=clamp(zoom*f,.52,4.2);queue()}
$('#shrink').onclick=()=>scale(1/1.2);$('#enlarge').onclick=()=>scale(1.2);
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0014))};
let points=new Map();
const dist=()=>{let [p,q]=points.values();return Math.hypot(p[0]-q[0],p[1]-q[1])};
function rotate(dx,dy){detach();yaw+=dx;pitch+=dy;queue()}
canvas.onpointerdown=e=>{detach();canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY])};
canvas.onlostpointercapture=e=>points.delete(e.pointerId);
canvas.onpointermove=e=>{
 const prev=points.get(e.pointerId);if(!prev)return;
 let dx=e.clientX-prev[0],dy=e.clientY-prev[1],dual=points.size===2,len=dual?dist():0;
 points.set(e.pointerId,[e.clientX,e.clientY]);
 if(dual||e.shiftKey){
  if(dual&&len>0)scale(dist()/len);
  pan=pan.map((v,i)=>{const limit=(i?canvas.clientHeight:canvas.clientWidth)*zoom*.42;return clamp(v+(i?dy:dx)/(dual?2:1),-limit,limit)});queue()
 }else rotate(-dx*.009,dy*.009)
};
canvas.onkeydown=e=>{
 const d={ArrowLeft:[.15,0],ArrowRight:[-.15,0],ArrowDown:[0,.15],ArrowUp:[0,-.15]}[e.key];
 if(d){e.preventDefault();rotate(...d)}
 if(e.key===' '){e.preventDefault();if(step)playMovie();else begin(true)}
};
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||$('dialog[open]'))return;
 if(!$('#angleMenu').hidden)$('#angleMenu').hidden=true;
 else if(step)endBuild();else if(focusShape>=0){clearFocus();queue()}else{document.body.classList.remove('cinema');fullIcon();resetView()}
});
function openLinkedModel(){
 const params=new URLSearchParams(location.hash.slice(1));
 const n=order.findIndex(m=>String(m.id)===params.get('model'));
 selectModel(n<0?0:n);
 const requested=Number(params.get('step'));
 if(n>=0&&Number.isInteger(requested)&&requested>0&&requested<=current.steps.length)toStep(requested);
 else if(current.ride&&params.get('roll')==='1'&&motionOK)drive(true)
}
openLinkedModel();
window.addEventListener('hashchange',openLinkedModel);
let resizeTimer;
window.addEventListener('resize',()=>{queue();clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{night();if(library.open)gallery()},140)});
night();
