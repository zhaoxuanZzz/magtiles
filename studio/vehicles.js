// A wheeled base is a single part. Each wagon and the station form independent
// assemblies. A pin and loop connect the wagons, never a rigid wall or roof.
function carKit(tools){
 const {stage,add,side,base,pyramid,assembly}=tools;
 const {panel}=facade(add),y=deckHeight;
 function mount(id,x,z,col){
  assembly(id);
  add(CART,col,[x,y,z],[x+2,y,z],[x+2,y,z+1],[x,y,z+1])
 }
 function end(x,z,col,type=HALF,height=.5){
  add(type,col,[x,y,z],[x,y,z+1],[x,y+height,z+1],[x,y+height,z])
 }
 function engine(x,z){
  stage('红车后半部先装后墙和两扇窗，再合上隔墙');
  side(x,y,z,R);
  for(let k of [z,z+1])panel(FRAME,R,x,y,k);
  side(x+1,y,z,Y);
  stage('把三片小长方形围成半高的车头');
  end(x+2,z,O);
  for(let k of [z,z+1])panel(HALF,O,x+1,y,k,.5);
  stage('用一片方片盖住车头，四片三角合拢驾驶室');
  base(x+1,y+.5,z,Y);pyramid(x,y+1,z,R,O)
 }
 function coach(x,z){
  stage('竖起蓝车一端和相邻方窗，再装另一端');
  side(x,y,z,B);panel(FRAME,A,x,y,z);side(x+2,y,z,B);
  stage('接上另一扇方窗和两侧的拱门');
  panel(FRAME,A,x,y,z+1);
  for(let k of [z,z+1])panel(ARCH,Y,x+1,y,k);
  stage('两片蓝色方片并排封好车顶');
  for(let i of [x,x+1])base(i,y+1,z,B)
 }
 function pickup(x,z){
  stage('先立前窗和两片窗格，最后接上中间隔墙');
  end(x+2,z,A,FRAME,1);
  for(let k of [z,z+1])panel(CROSS,Y,x+1,y,k);
  side(x+1,y,z,B);
  stage('盖上驾驶室，车尾装一片矮挡板');
  base(x+1,y+1,z,R);end(x,z,O);
  stage('在两侧用小长方形围出货斗');
  for(let k of [z,z+1])panel(HALF,O,x,y,k,.5)
 }
 function express(center,z){
  const left=center-2-hitchGap/2,right=center+hitchGap/2;
  stage('蓝车在左、红车在右，先把插销扣进圆环');
  mount(1,left,z,B);mount(2,right,z,R);
  engine(right,z);
  assembly(1);coach(left,z);
  assembly(0)
 }
 return {mount,express,engine,pickup,coach}
}
const travelTip='先核对底盘的磁吸边和挂钩方向。扶住底盘装好车厢，推底盘慢行，别推车顶。';
model('星光总站',2,5,'sky',[.33,.30],tools=>{
 const {stage,add,side,base,face,pyramid}=tools;
 const {wing,split,panel}=facade(add);
 const rows=['32455423','21233212','13100131'];
 const height=(x,z)=>Number(rows[z]?.[x])||0;
 const cells=rows.flatMap((row,z)=>Array.from(row,(h,x)=>({x,z,h:+h})).filter(q=>q.h));
 const middle=x=>x===3||x===4;
 for(let z=0;z<3;z++){
  stage(['后排用直角三角拼八格底板','铺候车厅地板，前后边线对齐','铺两边的站台，正中留出入口'][z]);
  for(const q of cells.filter(q=>q.z===z)){
   if(z!==1)split(q.x,z,B,A);else base(q.x,0,z,G)
  }
 }
 for(let y=0;y<5;y++){
  const layer=cells.filter(q=>q.h>y);
  for(let z=0;z<3;z++){
   const row=layer.filter(q=>q.z===z);
   for(let j=0;j<row.length;j+=4){
    const group=row.slice(j,j+4);
    stage(['后楼','候车厅','站台'][z]+'第 '+(y+1)+' 层 · '+(row.length>4?(j?'右区':'左区'):'合拢墙面'));
    for(const {x,h} of group){
     const k=Math.min(x,7-x),tone=[B,G,M,B,Y][y];
     side(x,y,z,y%2?P:B);
     face(x,y,z,tone);
     side(x+1,y,z,y%2?P:B);
     if(height(x,z+1)>y){face(x,y,z+1,tone);continue}
     if(z===1&&middle(x)){
      if(!y)panel(ARCH,O,x,0,2);
      // Above the doors, one two-unit square closes both bays at once.
     }else if(z===2){
      if(k===1)panel([ARCH,CROSS,FRAME][y],[B,Y,M][y],x,y,3);
      else panel(k===2?LINK:FRAME,k===2?G:A,x,y,3)
     }else if(z===1)panel(CROSS,Y,x,y,2);
     else if(y===h-1)panel(k===0?FRAME:CROSS,[A,Y,A,Y][k],x,y,1);
     else panel(0,k===2?M:tone,x,y,1)
    }
   }
  }
  // The blue panel is attached vertically at the front. No middle slab
  // terminates against the center of the large plate.
  if(y===2){
   stage('在双拱门上竖起一整片蓝色大正方形');
   add(BIG,B,[3,1,2],[5,1,2],[5,3,2],[3,3,2])
  }
  const floor=layer.filter(q=>q.h>y+1&&!(q.z===1&&middle(q.x)&&y===1));
  if(floor.length){
   stage(y===1?'铺二层平台，中间大窗后面留空':'铺第 '+(y+1)+' 层平台，塔尖下面留空');
   for(let q of floor)base(q.x,y+1,q.z,y%2?A:G)
  }
 }
 stage('在侧翼底部装四片弧形扶壁');
 for(let z of [0,3]){wing(G,0,z,-1);wing(G,8,z,1)}
 stage('给两侧的低站台加上矮窗和栏杆');
 for(let x of [0,7]){
  base(x,1,2,B);panel(SLOT,O,x,1,3,.5);
  const i=x===0?0:8;
  add(RAIL,Y,[i,1,2],[i,1,3],[i,1.5,3],[i,1.5,2])
 }
 // Keep the platform above the outer bay flat. All pointed roofs bear
 // directly on their four walls, with no redundant lid.
 for(let z of [2,1,0]){
  for(let k of [0,1,2,3]){
   const x=k,h=height(x,z);
   if(!h||z===2&&k===0)continue;
   const long=z===0&&(k===0||k===2||k===3)||z===2&&k===1;
   const col=z===0?[B,G,B,Y][k]:z===1?[A,Y,G,M][k]:k===1?R:Y;
   stage(['后楼','候车厅','站台'][z]+' · 从两边数第 '+(k+1)+' 格，合拢'+(long?'长尖顶':'小尖顶'));
   for(let i of [x,7-x])pyramid(i,h,z,col,({[R]:M,[Y]:O,[B]:P,[G]:A,[M]:R,[A]:B})[col],long)
  }
 }
 carKit(tools).express(4,3.65)
});
models.at(-1).tip='大正方形边长是小方片的两倍，放在双拱门上方。先搭稳两侧再装大窗。列车单独放在站前，留出一条直线车道。'+travelTip;
models.at(-1).run=2.15;
model('双城小火车',2,3,'sky',[.48,.32],tools=>carKit(tools).express(0,0));
models.at(-1).tip='蓝色客车和红色车头只靠挂钩相连。每节车都能单独搭。'+travelTip;
models.at(-1).run=.56;
model('极光车库',2,3,'mint',[.56,.38],tools=>{
 const {stage,add,base,side,assembly}=tools;
 const {panel,wing}=facade(add);
 stage('拼四格车库地板，门朝前');
 for(let z of [0,1])for(let x of [0,1])base(x,0,z,B);
 stage('从后墙接出左右侧墙');
 for(let x of [0,1])panel(CROSS,A,x,0,0);
 for(let x of [0,2])for(let z of [0,1])side(x,0,z,P);
 stage('给左右墙加高一层，门口保持畅通');
 for(let x of [0,1])panel(FRAME,G,x,1,0);
 for(let x of [0,2])for(let z of [0,1])add(z?FRAME:0,B,[x,1,z],[x,1,z+1],[x,2,z+1],[x,2,z]);
 stage('把大正方形平放在三面墙顶');
 add(BIG,B,[0,2,0],[2,2,0],[2,2,2],[0,2,2]);
 stage('在车库两侧各装一对弧形片');
 for(let z of [0,2]){wing(G,0,z,-1);wing(G,2,z,1)}
 stage('把四片矮窗安在左右墙正上方');
 for(let x of [0,2])for(let z of [0,1])add(SLOT,Y,[x,2,z],[x,2,z+1],[x,2.5,z+1],[x,2.5,z]);
 stage('把蓝色小车底盘放在车库前面');
 const kit=carKit(tools);kit.mount(1,0,2.55,B);kit.pickup(0,2.55);assembly(0)
});
models.at(-1).tip='车库正面留出两格宽、两格高的开口。先在门外搭车，再转九十度试着推进去。尺寸不合时不要硬推。'+travelTip;
models.at(-1).run=.9;
model('橘子小货车',2,2,'peach',[.57,.38],tools=>{
 const kit=carKit(tools);
 tools.stage('取一辆红色小车，平放在地上');kit.mount(1,0,0,R);kit.pickup(0,0)
});
models.at(-1).tip='车斗用三片小长方形围起，靠驾驶室的那一边共用隔墙。'+travelTip;
models.at(-1).run=.42;
model('蓝鲸风车',5,2,'mint',[.12,.18],({stage,add})=>{
 stage('把蓝色大正方形平放在中心');
 add(BIG,B,[0,0,0],[2,0,0],[2,2,0],[0,2,0]);
 for(let i=0;i<4;i++){
  stage('第 '+(i+1)+' 片叶子 · 两片小长方形接一片扇形');
  function p(x,y){for(let j=0;j<i;j++)[x,y]=[2-y,x];return[x,y,0]}
  const c=[O,M,G,Y][i];
  for(let j of [0,1])add(HALF,c,p(j,2),p(j+1,2),p(j+1,2.5),p(j,2.5));
  add(SECTOR,[Y,P,A,R][i],p(1,2.5),p(2,2.5),p(1,3.5))
 }
});
models.at(-1).tip='平铺拼图。大正方形每条边接两片小长方形，扇形片的两条直边朝同一个旋转方向排开。';
