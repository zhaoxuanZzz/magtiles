// Coordinates are in small square edge lengths. +Y is up, +Z faces the viewer.
const shapes=['正方形','等边三角形','直角等腰三角形','长三角形','镂空方框','拱门片','四格窗','H 形片','小长方形','长方窗框','扇形片','U 形栏片','大正方形','小车底盘','圆孔连接片','短直槽','长直槽','下坡槽','90° 弯槽','180° 回转槽','轨道球'],
themes=['全部主题','建筑城堡','交通工具','动物世界','太空探索','创意拼图','滚珠轨道'],
levels=['全部难度','基础','进阶','挑战','大师'],
models=[], sqrt=Math.sqrt,H=sqrt(.75),L=.5/Math.tan(Math.PI/12), tip=sqrt(L*L-.25);
const [B,G,Y,R,P,O,A,M]=[0,1,2,3,4,5,6,7];
const [PORT,SHORT,LONG,DROP,ELBOW,UTURN,BALL]=[14,15,16,17,18,19,20];
const BIG=12,CART=13,deckHeight=.56,hitchGap=.4;
const [FRAME,ARCH,CROSS,LINK,HALF,SLOT,SECTOR,RAIL]=[4,5,6,7,8,9,10,11];
// Only full-height, upright, exposed panels. The side partitions and slabs
// remain continuous. Each list is one facade, from left to right.
const glazing=new Map();
function windows(name,y,z,start,...row){
 row.forEach((shape,i)=>{if(shape)glazing.set([name,start+i,y,z].join('/'),shape)})
}
windows('森林小屋',0,1,0,ARCH,CROSS);
windows('星际火箭',1,1,0,FRAME);
windows('跨海大桥',1,1,1,FRAME,0,FRAME);
windows('月球基地',0,3,0,CROSS,ARCH,CROSS);
windows('月球基地',1,2,1,FRAME);
windows('海边灯塔',2,1,0,CROSS);
windows('海边灯塔',2,0,0,FRAME);
windows('太空卫星',0,1,-2,CROSS,0,FRAME,0,CROSS);
windows('山谷隧道',0,2,0,FRAME,0,FRAME);
windows('山谷隧道',1,2,1,CROSS);
windows('云端宫殿',1,3,0,CROSS,0,CROSS);
windows('云端宫殿',3,2,1,FRAME);
windows('星际空间站',0,3,0,ARCH);
windows('星际空间站',1,1,0,FRAME);
windows('海港小镇',0,1,0,CROSS,ARCH,FRAME);
windows('海港小镇',2,1,3,CROSS);
windows('星海邮轮',1,2,1,FRAME,CROSS,FRAME,CROSS);
windows('星海邮轮',2,2,1,FRAME);
windows('魔法学院',0,2,0,FRAME,ARCH,0,0,0,ARCH,FRAME);
windows('魔法学院',1,1,1,0,CROSS,FRAME,CROSS);
windows('魔法学院',2,1,0,CROSS,0,0,0,0,0,CROSS);
windows('魔法学院',3,1,3,FRAME);
windows('火星发射场',4,2,2,FRAME);
windows('云中廊桥',1,1,0,CROSS,FRAME,0,FRAME,0,FRAME,CROSS);
windows('云中廊桥',2,1,2,FRAME,0,FRAME);
windows('远征号星舰',0,7,5,FRAME);
windows('远征号星舰',1,4,4,CROSS,0,CROSS);
windows('远征号星舰',2,3,5,FRAME);
windows('极光邮轮',1,3,1,FRAME,CROSS,FRAME,ARCH,FRAME,CROSS,FRAME);
windows('极光邮轮',2,3,2,CROSS,FRAME,FRAME,CROSS);
windows('星轨列车',1,2,0,FRAME,CROSS,FRAME,0,FRAME,CROSS,FRAME,0,0,FRAME);
windows('星轨列车',1,0,0,FRAME,CROSS,FRAME,0,FRAME,CROSS,FRAME);
windows('星轨列车',0,2,3,ARCH,0,0,0,ARCH);
windows('银河观测站',0,7,3,ARCH);
windows('银河观测站',2,7,2,FRAME,0,FRAME);
windows('银河观测站',2,5,0,CROSS,0,0,0,0,0,CROSS);
windows('银河观测站',2,4,2,FRAME,0,FRAME);
windows('银河观测站',4,4,3,CROSS);
windows('雾海长桥',1,2,0,CROSS,FRAME,0,0,0,0,0,0,0,FRAME,CROSS);
windows('雾海长桥',2,1,2,FRAME,0,CROSS,0,CROSS,0,FRAME);
windows('琉璃宝塔',0,5,2,ARCH);
windows('琉璃宝塔',1,5,0,FRAME,0,CROSS,0,FRAME);
windows('琉璃宝塔',2,4,1,CROSS,0,CROSS);
windows('琉璃宝塔',3,4,2,FRAME);
windows('琉璃宝塔',5,3,2,FRAME);
function counts(tiles){let c=shapes.map(()=>0);for(const t of tiles)c[t.shape]++;return c}
function model(name,theme,level,tint,view,make){
 let tiles=[],steps=[],keys=new Set(),car=0;
 function assembly(n){car=n}
 function stage(label){steps.push(label)}
 function add(shape,col,...v){
  const key=v.map(p=>p.map(x=>Math.round(x*1000)).join(',')).sort().join(';');
  if(keys.has(key))return;
  keys.add(key);const tile={shape,col,v,step:steps.length,car};tiles.push(tile);return tile
 }
 function base(x,y,z,c){add(0,c,[x,y,z],[x+1,y,z],[x+1,y,z+1],[x,y,z+1])}
 function face(x,y,z,c){add(glazing.get([name,x,y,z].join("/"))||0,c,[x,y,z],[x+1,y,z],[x+1,y+1,z],[x,y+1,z])}
 function side(x,y,z,c){add(0,c,[x,y,z],[x,y,z+1],[x,y+1,z+1],[x,y+1,z])}
 function walls(x,y,z,c,d){face(x,y,z+1,c);face(x,y,z,c);side(x,y,z,d);side(x+1,y,z,d)}
 function block(x,y,z,c,d=c,top=d){base(x,y,z,c);walls(x,y,z,c,d);if(top!=null)base(x,y+1,z,top)}
 function pyramid(x,y,z,c,d,tall=false){
  const a=[x+.5,y+(tall?tip:Math.SQRT1_2),z+.5],type=tall?3:1;
  for(let i of [0,1]){
   add(type,c,[x,y,z+i],[x+1,y,z+i],a);add(type,d,[x+i,y,z],[x+i,y,z+1],a)
  }
 }
 function roof(x,y,z,c,d,ends=2){
  for(let i=0;i<=1;i++){
   if(ends===2||ends===i)add(1,c,[x,y,z+i],[x+1,y,z+i],[x+.5,y+H,z+i]);
   add(0,d,[x+i,y,z],[x+i,y,z+1],[x+.5,y+H,z+1],[x+.5,y+H,z])
  }
 }
 function flat(c,...v){add(v.length===4?0:2,c,...v.map(([x,y])=>[x,y,0]))}
 function tile(x,y,c){face(x,y,0,c)}
 function half(x,y,i,c){let p=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];p.splice(i,1);flat(c,...p)}
 function cells(y,row,x=0){row.forEach((c,i)=>{if(c!=null)tile(x+i,y,c)})}
 function ring(n,cx,cy,palette){
  const r=n===12?Math.hypot(.5,L):1;
  const p=i=>[cx+r*Math.cos(i*2*Math.PI/n),cy+r*Math.sin(i*2*Math.PI/n),0];
  for(let i=0;i<n;i++)add(n===12?3:1,palette[i%palette.length],p(i),p(i+1),[cx,cy,0]);
 }
 make({stage,assembly,base,face,side,walls,block,pyramid,roof,flat,tile,half,cells,ring,add});
 let extent=[0,1,2].map(i=>{let a=tiles.flatMap(t=>t.v.map(p=>p[i]));
  if(i===1)for(const t of tiles)if(t.shape===CART)a.push(t.v[0][1]-deckHeight);
  return(Math.min(...a)+Math.max(...a))/2});
 for(const t of tiles)t.v=t.v.map(p=>p.map((x,i)=>x-extent[i]));
 models.push({id:models.length,name,theme,level,tint,view,tiles,steps,counts:counts(tiles),flat:tiles.every(t=>t.v.every(p=>p[2]===0))})
}
model('彩虹城堡',1,3,'sky',[.48,.27],({stage,block,base,pyramid,roof,face,side})=>{
 stage('铺好左右两侧的地板，留出城门');
 for(let x of [0,1,3,4])base(x,0,0,B);
 stage('搭起城门两侧的墙，盖好平台');
 for(let x of [0,1,3,4])block(x,0,0,[A,G,Y,G,A][x],B,Y);
 stage('在门洞后侧补上承重墙');face(2,0,0,B);
 stage('连接门顶，搭好第二层');
 for(let x of [1,3,0,4,2])block(x,1,0,[Y,M,B,M,Y][x],x===2?P:O,x===1||x===3?null:G);
 stage('把中间的主塔加高一层');
 block(2,2,0,Y,O,R);
 stage('在两侧走廊上合拢小屋顶');
 for(let x of [1,3])roof(x,2,0,G,M);
 stage('合拢左右两座蓝色塔尖');
 for(let x of [0,4])pyramid(x,2,0,B,P,true);
 stage('最后装上红色的主塔尖');
 pyramid(2,3,0,R,O,true)
});
model('星际火箭',4,2,'lilac',[.57,.24],({stage,base,walls,add,pyramid})=>{
 stage('从蓝色底舱开始');base(0,0,0,B);walls(0,0,0,B,A);base(0,1,0,G);
 stage('叠上金色驾驶舱，方框朝前');walls(0,1,0,Y,O);base(0,2,0,Y);
 stage('用直角三角片拼两对尾翼');
 for(let i of [0,1])for(let z of [0,1])add(2,z?R:O,[i,0,z],[i,1,z],[i*3-1,0,z]);
 stage('让四片长三角在顶端相遇');pyramid(0,2,0,R,M,true)
});
model('森林小屋',1,1,'mint',[.68,.39],({stage,base,walls,roof})=>{
 stage('并排放好两块地板');base(0,0,0,G);base(1,0,0,G);
 stage('围好两间房，左边装拱门，右边装四格窗');walls(0,0,0,Y,O);walls(1,0,0,A,B);
 stage('给左侧房间盖上天花板，右侧直接接屋顶');base(0,1,0,Y);
 stage('搭起红色的尖屋顶');roof(0,1,0,A,R);
 stage('搭起另一半橙色屋顶');roof(1,1,0,Y,O)
});
model('热带小鱼',3,1,'sky',[-.17,.22],({stage,half,tile,cells})=>{
 stage('拼出鱼身的彩色条纹');cells(0,[Y,O,R],1);cells(1,[Y,O,M],1);
 stage('用两片三角拼出鱼嘴');half(0,0,0,O);half(0,1,3,R);
 stage('沿上下边加上鱼鳍');half(2,2,3,A);half(2,-1,0,B);
 stage('拼出展开的尾巴');half(4,0,1,G);half(4,1,2,A);half(4,0,3,B);half(4,1,0,G);half(5,0,2,A);half(5,1,1,B)
});
model('跨海大桥',2,3,'peach',[.55,.34],({stage,block,base,pyramid,add})=>{
 stage('搭出两座桥墩，中间空出一格');for(let i of [1,3])block(i,0,0,A,B,B);
 stage('用一块方片连接桥面');base(2,1,0,Y);
 stage('搭好两边的引桥');
 for(let z of [0,1])for(let i of [1,4])add(2,G,[i,0,z],[i,1,z],[i===1?0:5,0,z]);
 stage('在桥墩上各加一层');for(let i of [1,3])block(i,1,0,Y,O,R);
 stage('装上红色的塔顶');for(let i of [1,3])pyramid(i,2,0,R,M)
});
model('彩虹花盘',5,1,'cream',[0,0],({stage,add})=>{
 const p=i=>[Math.cos(i*Math.PI/6)*Math.hypot(L,.5),Math.sin(i*Math.PI/6)*Math.hypot(L,.5),0];
 for(let k=0;k<3;k++){
 stage(['把四片长三角的尖端对齐','沿着圆弧再拼四片','用最后四片围成整圆'][k]);
 for(let i=4*k;i<4*k+4;i++)add(3,[R,O,Y,G,A,B,P,M,R,O,Y,G][i],p(i),p(i+1),[0,0,0])
 }
});
model('远航帆船',2,2,'sky',[.42,.32],({stage,block,add,base,face})=>{
 stage('拼出两格宽的船身');block(0,0,0,B,A,A);block(1,0,0,A,B,Y);
 stage('加上船头和船尾');
 for(let z of [0,1])for(let i of [0,2])add(2,G,[i,0,z],[i,1,z],[i===0?-1:3,1,z]);
 stage('用两块方片固定船头和船尾');base(-1,1,0,B);base(2,1,0,B);
 stage('贴着前沿立起第一层风帆');face(0,1,1,Y);add(2,O,[1,1,1],[2,1,1],[1,2,1]);
 stage('在帆的背面加上支撑，再拼帆尖');add(2,G,[1,1,1],[1,1,0],[1,2,1]);add(2,R,[0,2,1],[1,2,1],[1,3,1])
});
model('蝴蝶仙子',3,2,'lilac',[.11,.19],({stage,half,tile,cells})=>{
 stage('用三块方片拼出身体');[Y,O,Y].forEach((c,i)=>tile(2,i,c));
 stage('给蝴蝶加上一对上翅');cells(2,[P,M,null,M,P]);half(0,3,2,R);half(4,3,3,R);
 stage('从中间向两边拼出翅膀花纹');cells(1,[null,A,null,A]);half(0,1,0,B);half(4,1,1,B);
 stage('在两边补上对称的下翅');cells(0,[null,P,null,P]);half(0,0,3,M);half(4,0,2,M)
});
model('月球基地',4,4,'mint',[.62,.5],({stage,block,base,pyramid,roof})=>{
 stage('搭好基地中央的大厅');block(1,0,1,G,A,Y);
 stage('沿四条边向外连接通道');for(let [x,z] of [[1,0],[0,1],[2,1],[1,2]])block(x,0,z,A,B,G);
 stage('搭建四个角上的休息舱');for(let x of [0,2])for(let z of [0,2])block(x,0,z,Y,O,Y);
 stage('为休息舱装上小尖顶');for(let x of [0,2])for(let z of [0,2])pyramid(x,1,z,P,B);
 stage('围好中央瞭望台');block(1,1,1,B,P,A);
 stage('合拢中央天线塔');pyramid(1,2,1,R,O,true)
});
model('海边灯塔',1,2,'peach',[.64,.33],({stage,block,pyramid})=>{
 stage('搭好蓝色塔基');block(0,0,0,B,A,G);
 stage('在上面搭红色塔身');block(0,1,0,R,M,O);
 stage('前装四格窗，后装方框，围出灯室');block(0,2,0,Y,O,Y);
 stage('装上灯塔顶');pyramid(0,3,0,B,P)
});
model('橘子小狐狸',3,1,'cream',[0,.14],({stage,cells,half})=>{
 stage('拼出狐狸的额头');cells(1,[O,R,R,O]);
 stage('拼出尖尖的脸颊');half(0,0,0,O);cells(0,[Y,Y],1);half(3,0,1,O);
 stage('用两片三角形拼鼻尖');half(1,-1,0,P);half(2,-1,1,P);
 stage('竖起两只耳朵');half(0,2,2,R);half(3,2,3,R)
});
model('六角蜂巢',5,3,'mint',[.18,.23],({stage,ring})=>{
 stage('用六片等边三角拼出中心');ring(6,0,0,[O,Y]);
 for(let k=0;k<3;k++){
 stage(['紧挨着中心拼两个六边形','继续围着中心向外拼','补上另一侧的两个六边形'][k]);
 for(let i=2*k;i<2*k+2;i++){let t=Math.PI/6+i*Math.PI/3;ring(6,sqrt(3)*Math.cos(t),sqrt(3)*Math.sin(t),[[R,O],[A,B],[P,M],[G,A],[M,R],[B,P]][i])}
 }
});
model('太空卫星',4,2,'sky',[.4,.37],({stage,block,face,pyramid})=>{
 stage('拼好中间的方形机身');block(0,0,0,Y,O,G);
 stage('在左侧接出太阳能板');face(-1,0,1,B);face(-2,0,1,A);
 stage('在右侧接出对称的太阳能板');face(1,0,1,B);face(2,0,1,A);
 stage('在机身上方合拢天线罩');pyramid(0,1,0,R,M)
});
model('山谷隧道',2,4,'lilac',[.7,.42],({stage,block,base,roof})=>{
 for(let z of [1,0]){
 stage(z?'先搭好入口两侧的墙体':'向后延伸两侧的墙体');
 for(let x of [0,2])block(x,0,z,z?G:B,A,null);
 stage('连接'+(z?'前':'后')+'半段隧道的顶板');base(1,1,z,Y);
 }
 stage('在左右两侧搭起斜屋顶');
 for(let x of [0,2])for(let z of [1,0])roof(x,1,z,Y,O,z);
 stage('加高隧道中央的两格');for(let z of [1,0])block(1,1,z,B,P,G);
 stage('封上中间的红色长屋顶');for(let z of [1,0])roof(1,2,z,Y,R,z)
});
model('旋转风车',5,2,'peach',[.1,.12],({stage,flat})=>{
 stage('拼出方形的风车轴心');flat(Y,[0,0],[1,0],[1,1],[0,1]);
 for(let i=0;i<4;i++){
 stage('拼接第'+(i+1)+'片叶子');
 const rot=([x,y])=>{for(let k=0;k<i;k++)[x,y]=[1-y,x];return[x,y]};
 flat([B,R,G,P][i],...[[0,1],[1,1],[1,2],[0,2]].map(rot));
 flat([A,O,Y,M][i],...[[1,1],[2,2],[1,2]].map(rot));
 flat([A,O,Y,M][i],...[[0,2],[1,2],[1,3]].map(rot))
 }
});
model('云端宫殿',1,4,'sky',[.55,.36],({stage,block,pyramid,base})=>{
 stage('摆出三乘三的地板');for(let x=0;x<3;x++)for(let z=0;z<3;z++)base(x,0,z,G);
 stage('围好左右两排塔基');for(let x of [0,2])for(let z=0;z<3;z++)block(x,0,z,A,B,Y);
 stage('填好中央大厅，留出大门');for(let z of [0,1])block(1,0,z,Y,O,A);base(1,1,2,B);
 stage('在四角搭起第二层');for(let x of [0,2])for(let z of [0,2])block(x,1,z,Y,O,G);
 stage('为四座角楼装上粉色尖顶');for(let x of [0,2])for(let z of [0,2])pyramid(x,2,z,M,P,true);
 stage('搭建中央塔楼');for(let i=1;i<4;i++)block(1,i,1,i===2?R:A,B,Y);
 stage('合上金色塔顶');pyramid(1,4,1,Y,O,true)
});
model('小小恐龙',3,3,'mint',[-.12,.18],({stage,half,cells,tile})=>{
 stage('拼出长长的身体');cells(1,[G,A,G,G],1);cells(2,[A,G,G,A],1);
 stage('向下拼两条腿');tile(1,0,B);tile(4,0,B);
 stage('向左伸出尾巴');half(0,1,3,G);
 stage('加上脖子和脑袋');tile(4,3,G);cells(4,[Y,G],4);
 stage('沿着后背拼出三块背鳍');for(let x=1;x<4;x++)half(x,3,3,[O,R,Y][x-1])
});
model('星际空间站',4,4,'cream',[.52,.47],({stage,base,block,pyramid})=>{
 stage('搭出中央控制室');block(0,0,0,Y,O,R);
 stage('向四面伸出方形通道');for(let [x,z] of [[1,0],[0,1],[-1,0],[0,-1]])block(x,0,z,B,A,G);
 stage('连接四个停靠舱');for(let [x,z] of [[2,0],[0,2],[-2,0],[0,-2]])block(x,0,z,G,A,G);
 stage('给每个停靠舱加上橙色尖顶');for(let [x,z] of [[2,0],[0,2],[-2,0],[0,-2]])pyramid(x,1,z,O,Y);
 stage('叠起控制塔');block(0,1,0,P,B,M);
 stage('装上红色塔尖');pyramid(0,2,0,R,O,true)
});
model('水晶星球',5,3,'lilac',[.3,.34],({stage,add})=>{
 const r=1/(2*Math.sin(Math.PI/5)),y=.5*Math.sqrt(1-4*r*r*Math.sin(Math.PI/10)**2);
 // Tilt onto the first triangular face so the body does not balance on a vertex.
 const a=Math.atan2(Math.sqrt(1-r*r),r*Math.cos(Math.PI/5));
 const rest=(x,h,z)=>[x,h*Math.cos(a)-z*Math.sin(a),h*Math.sin(a)+z*Math.cos(a)];
 const v=(k,s)=>rest(r*Math.sin((k-1)*Math.PI/5),s*y,r*Math.cos((k-1)*Math.PI/5));
 const pole=s=>rest(0,s*(y+Math.sqrt(1-r*r)),0);
 stage('先放平一片，再接上四片围成小碗');
 for(let i=0;i<10;i+=2)add(1,[B,P,A,B,G][i/2],v(i,-1),v(i+2,-1),pole(-1));
 stage('沿碗口的每条边向上接一片');
 for(let i=0;i<10;i+=2)add(1,[A,M,G,A,P][i/2],v(i,-1),v(i+2,-1),v(i+1,1));
 stage('用倒三角补齐中间一圈');
 for(let i=1;i<11;i+=2)add(1,[Y,R,O,Y,R][(i-1)/2],v(i,1),v(i+2,1),v(i+1,-1));
 stage('用五片等边三角合上球顶');
 for(let i=1;i<11;i+=2)add(1,[R,O,Y,M,O][(i-1)/2],v(i,1),v(i+2,1),pole(1))
});
model('海港小镇',1,4,'peach',[.65,.33],({stage,block,pyramid,roof,base,add})=>{
 stage('并排搭好码头边的三间小屋');for(let i=0;i<3;i++)block(i,0,0,[A,G,Y][i],B,null);
 stage('在右侧搭起灯塔的底层');block(3,0,0,B,P,A);
 stage('把灯塔加高两层');block(3,1,0,R,M,O);block(3,2,0,Y,O,R);
 stage('合拢灯塔上方的长三角');pyramid(3,3,0,B,P,true);
 stage('给三间小屋搭起尖屋顶');for(let i=0;i<3;i++)roof(i,1,0,[Y,A,G][i],[R,O,M][i]);
 stage('向前铺出两格长的码头');for(let z of [1,2])base(2,0,z,B);
 stage('在码头旁搭出小船的船身');block(1,0,2,A,G,Y);
 stage('用直角三角片拼出船头');for(let z of [2,3])add(2,O,[1,0,z],[1,1,z],[0,1,z]);
 stage('在斜边上补好船头甲板');base(0,1,2,O);
 stage('接上船舱的顶篷');pyramid(1,1,2,R,O)
});

// Advanced builds. Keep IDs stable so earlier bookmarks and inventories still work.
model('彩虹摩天轮',5,4,'sky',[.46,.23],({stage,block,add,base})=>{
 const cy=1+L, r=Math.hypot(.5,L);
 const u=(i,z)=>[r*Math.sin((i-.5)*Math.PI/6),cy-r*Math.cos((i-.5)*Math.PI/6),z];
 const rainbow=[R,O,Y,G,A,B,P,M,R,O,Y,G];
 stage('拼出方形轮座');block(-.5,0,0,P,B,Y);
 stage('向左右铺开两块底板');base(-1.5,0,0,A);base(.5,0,0,A);
 stage('前后各放两块三角片撑住轮座');
 for(const z of [0,1])for(const k of [-1,1])add(2,A,[.5*k,0,z],[1.5*k,0,z],[.5*k,1,z]);
 for(let j=0;j<3;j++){
  stage(['在桌上拼出后轮盘的前四片','再接四片，尖端对齐圆心','拼齐后轮盘，请大人扶住竖起'][j]);
  for(let i=j*4;i<j*4+4;i++)add(3,rainbow[i],u(i,0),u(i+1,0),[0,cy,0]);
 }
 for(const k of [1,-1]){
  stage(k===1?'从轮座沿右边接上方形轮圈':'沿左边向上合拢轮圈');
  for(let i=1;i<=(k===1?6:5);i++)add(0,rainbow[(k*i+12)%12],u(k*i,0),u(k*i+1,0),u(k*i+1,1),u(k*i,1));
 }
 for(let j=0;j<3;j++){
  stage(['在前面从下往上装入四片','顺着轮圈补上四片长三角','合拢彩色前轮盘'][j]);
  for(let i=j*4;i<j*4+4;i++)add(3,rainbow[i],u(i,1),u(i+1,1),[0,cy,1]);
 }
 for(let i of [2,10,4,8,6]){
  stage(i===6?'拼好最上方的绿色尖顶':'在'+(i<6?'右':'左')+(i===2||i===10?'下':'上')+'方拼起一个小尖顶');
  const q=[u(i,0),u(i+1,0),u(i+1,1),u(i,1)],t=i*Math.PI/6;
  const a=[(L+Math.SQRT1_2)*Math.sin(t),cy-(L+Math.SQRT1_2)*Math.cos(t),.5];
  for(let j=0;j<4;j++)add(1,[R,O,G,M,B][i/2-1],q[j],q[(j+1)%4],a);
 }
});
model('星海邮轮',2,4,'peach',[.68,.38],({stage,add,base,block,face,side,pyramid})=>{
 stage('船底铺成两排，每排六片');for(let x=0;x<6;x++)for(let z=0;z<2;z++)base(x,0,z,B);
 for(let x of [0,2,4]){
  stage(['先围起船头的两格船舷','再围起中段的船舷','把尾部船舷和船尾封好'][x/2]);
  for(let i of [x,x+1]){for(let z of [0,2])face(i,0,z,i%2?A:B);for(let z of [0,1])side(i,0,z,G)}
  if(x===4)for(let z of [0,1])side(6,0,z,B)
 }
 stage('从船头起铺满甲板');for(let x=0;x<6;x++)for(let z of [0,1])base(x,1,z,G);
 stage('用直角三角片向外挑出船头和船尾');
 for(let i of [0,6])for(let z of [0,1,2])add(2,A,[i,0,z],[i,1,z],[i?7:-1,1,z]);
 stage('在船头和船尾上方补齐甲板');for(let i of [-1,6])for(let z of [0,1])base(i,1,z,A);
 for(let x of [1,2,3,4]){
  stage('从前向后拼好第'+x+'排客舱');
  for(let z of [0,1])block(x,1,z,x%2?Y:O,M,Y)
 }
 stage('拼出二层驾驶室');for(let z of [0,1])block(1,2,z,A,B,z?B:null);
 stage('给驾驶室装上信号灯');for(let z of [0,1])pyramid(1,3,z,R,O);
 stage('在后排竖起两根烟囱');for(let x of [3,4])block(x,2,0,x===3?R:P,M,null);
 stage('给烟囱各加一个彩色顶盖');for(let x of [3,4])pyramid(x,3,0,Y,R);
});
model('魔法学院',1,4,'lilac',[.54,.32],({stage,block,base,pyramid,roof,face})=>{
 stage('两边各铺三格，正中留出校门');for(let x of [0,1,2,4,5,6])base(x,0,0,A);
 for(let x of [0,4]){
  stage(x?'围好东侧教室':'围好西侧教室');for(let i=0;i<3;i++)block(x+i,0,0,[G,B,A][i],B,Y)
 }
 stage('先在门楼后侧立起支撑片');face(3,0,0,B);
 stage('连接门顶，搭好中央门楼');block(3,1,0,Y,O,M);
 for(let x of [0,4]){
  stage(x?'搭起东侧二层':'搭起西侧二层');for(let i=0;i<3;i++)block(x+i,1,0,[Y,O,Y][i],R,(x+i===0||x+i===6)?G:null)
 }
 stage('在两侧最外面各加一层');for(let x of [0,6])block(x,2,0,M,P,B);
 stage('把中央门楼加高两层');for(let y=2;y<4;y++)block(3,y,0,y===2?B:Y,P,G);
 stage('合上四间教室的尖屋顶');for(let x of [1,2,4,5])roof(x,2,0,A,B);
 stage('在校门两边拼出前院的地板');for(let x of [0,1,5,6])base(x,0,1,G);
 for(let x of [0,5]){
  stage(x?'在东侧前院搭起两间小屋':'在西侧前院搭起两间小屋');
  for(let k of [x,x+1])block(k,0,1,Y,O,k===0||k===6?A:null)
 }
 stage('在前院两端竖起小塔');for(let x of [0,6])block(x,1,1,G,A,null);
 stage('给两间小屋装上粉色顶篷');for(let x of [1,5])pyramid(x,1,1,M,R);
 stage('合拢前院两座小塔的屋顶');for(let x of [0,6])pyramid(x,2,1,P,B);
 stage('立起左右的红色尖塔');for(let x of [0,6])pyramid(x,3,0,R,M,true);
 stage('最后在主楼顶部合拢金色塔尖');pyramid(3,4,0,Y,O,true)
});
model('火星发射场',4,4,'cream',[.65,.25],({stage,add,base,block,pyramid})=>{
 stage('用两排方片铺好发射台');for(let x=0;x<5;x++)for(let z of [0,1])base(x,0,z,B);
 stage('在前排中间搭好主发动机');block(2,0,1,R,O,Y);
 stage('两边各加一座助推器底舱');for(let x of [1,3])block(x,0,1,A,B,A);
 stage('装三片尾翼，左后方留给发射架');for(let i of [1,4])for(let z of (i===1?[2]:[1,2]))add(2,R,[i,0,z],[i,1,z],[i===1?0:5,0,z]);
 stage('搭好三个燃料舱');for(let x of [1,2,3])block(x,1,1,x===2?B:Y,O,x===2?G:null);
 stage('给两个助推器装上红色尖顶');for(let x of [1,3])pyramid(x,2,1,R,M);
 stage('向上拼两层主舱');block(2,2,1,G,A,B);block(2,3,1,A,B,Y);
 stage('装上金色的驾驶舱');block(2,4,1,Y,O,R);
 stage('请大人扶住主舱，合上火箭头');pyramid(2,5,1,R,M,true);
 for(let i=0;i<2;i++){
  stage(i?'再把左后方的发射架加高两格':'在左后方搭起两层发射架');
  for(let j of [0,1])block(0,2*i+j,0,j?P:B,A,G)
 }
 stage('在连接舱下面立起落地支柱');for(let y=0;y<3;y++)block(1,y,0,A,B,G);
 stage('在发射架顶搭出连接舱');block(1,3,0,O,Y,Y);
 stage('让连接舱和火箭背面相接');block(2,3,0,O,R,Y);
 stage('在发射架顶装一盏指示灯');pyramid(0,4,0,G,A)
});
model('水晶海龟',3,3,'mint',[.83,.61],({stage,add,block})=>{
 const v=(i,y)=>[Math.sin((i-.5)*Math.PI/3),y,Math.cos((i-.5)*Math.PI/3)];
 const band=[Y,G,A,B,P,G];
 stage('用六片等边三角铺出六边形龟腹');
 for(let i=0;i<6;i++)add(1,band[i],v(i,0),v(i+1,0),[0,0,0]);
 stage('沿着六条边竖起龟壳');for(let i=0;i<6;i++)add(0,band[i],v(i,0),v(i+1,0),v(i+1,1),v(i,1));
 stage('在黄色那边接上方形脑袋');block(-.5,0,H,G,A,G);
 for(let i of [1,5,2,4]){
  stage('用方片和三角片接出'+(i<3?'右':'左')+(i===1||i===5?'前':'后')+'鳍');
  const a=v(i,0),b=v(i+1,0),ext=p=>[p[0]+Math.sin(i*Math.PI/3),0,p[2]+Math.cos(i*Math.PI/3)];
  const q=ext(a),r=ext(b);add(0,A,a,b,r,q);add(1,G,q,r,[q[0]+H*Math.sin(i*Math.PI/3)+(r[0]-q[0])/2,0,q[2]+H*Math.cos(i*Math.PI/3)+(r[2]-q[2])/2])
 }
 stage('在后面加上三角尾巴');add(1,Y,v(3,0),v(4,0),[0,0,-2*H]);
 for(let k of [0,3]){
  stage(k?'补齐另一半，合拢拱形龟背':'用三块长三角围起半边龟背');
  for(let i=k;i<k+3;i++)add(3,[G,A,B,G,A,B][i],v(i,1),v(i+1,1),[0,1+sqrt(L*L-.75),0])
 }
});
model('云中廊桥',2,4,'sky',[.47,.32],({stage,base,block,pyramid,add,roof})=>{
 stage('摆好四个桥墩，彼此隔一格');for(let x of [0,2,4,6])base(x,0,0,B);
 stage('搭起两头的桥墩');for(let x of [0,6])block(x,0,0,A,B,G);
 stage('再搭中间的两座桥墩');for(let x of [2,4])block(x,0,0,G,A,Y);
 stage('用三块方片连通桥面');for(let x of [1,3,5])base(x,1,0,Y);
 stage('在两头用直角三角片拼斜坡边');for(let x of [0,7])for(let z of [0,1])add(2,G,[x,0,z],[x,1,z],[x===0?-1:8,0,z]);
 for(let x of [0,2,4]){
  stage('围起廊桥的第'+(1+x/2)+'段');for(let i of [x,x+1])block(i,1,0,i%2?A:Y,O,i%2?null:B)
 }
 stage('围好最后一格，封住廊桥');block(6,1,0,Y,O,B);
 stage('中间两根桥墩上各加一层');for(let x of [2,4])block(x,2,0,O,R,M);
 stage('合拢走廊的三段屋顶');for(let x of [1,3,5])roof(x,2,0,Y,P);
 stage('在两头搭起小亭顶');for(let x of [0,6])pyramid(x,2,0,M,P);
 stage('合上中间两座红尖塔');for(let x of [2,4])pyramid(x,3,0,R,O,true)
});
model('六角雪花塔',1,4,'lilac',[.34,.42],({stage,add})=>{
 const v=(i,y)=>[Math.sin((i-.5)*Math.PI/3),y,Math.cos((i-.5)*Math.PI/3)];
 function disk(y){for(let i=0;i<6;i++)add(1,i%2?A:B,v(i,y),v(i+1,y),[0,y,0])}
 function wall(y){for(let i=0;i<6;i++)add(0,[B,G,Y,M][y],v(i,y),v(i+1,y),v(i+1,y+1),v(i,y+1))}
 stage('先用六片等边三角拼好中心');disk(0);
 stage('围起最下面的一层，封上六角平台');wall(0);disk(1);
 for(let i=0;i<6;i++){
  stage('搭出第'+(i+1)+'间方形侧厅，装上小尖顶');
  const a=v(i,0),b=v(i+1,0),ext=p=>[p[0]+Math.sin(i*Math.PI/3),0,p[2]+Math.cos(i*Math.PI/3)];
  const floor=[a,b,ext(b),ext(a)],ceil=floor.map(([x,y,z])=>[x,1,z]);
  add(0,B,...floor);
  for(let j=1;j<4;j++)add(0,i%2?A:P,floor[j],floor[(j+1)%4],ceil[(j+1)%4],ceil[j]);
  // Attach the roof directly to the four wall rims.
  const top=[(H+.5)*Math.sin(i*Math.PI/3),1+Math.SQRT1_2,(H+.5)*Math.cos(i*Math.PI/3)];
  for(let j=0;j<4;j++)add(1,i%2?M:B,ceil[j],ceil[(j+1)%4],top)
 }
 for(let i=1;i<=3;i++){stage('搭起中心塔第'+(i+1)+'层，盖好平台');wall(i);disk(i+1)}
 stage('让六片长三角在塔顶相遇');
 for(let i=0;i<6;i++)add(3,i%2?B:P,v(i,4),v(i+1,4),[0,4+sqrt(L*L-.75),0])
});
model('森林迷宫',5,4,'mint',[.36,.76],({stage,base,face,side,block,pyramid})=>{
 for(let z=0;z<6;z+=2){
  stage('铺好第'+(z/2+1)+'组地板，两排各六片');
  for(let k of [z,z+1])for(let x=0;x<6;x++)base(x,0,k,[A,G,B][(x+k)%3])
 }
 stage('围起前后外墙，留出左前和右后的缺口');
 for(let i=0;i<5;i++){face(i+1,0,6,Y);face(i,0,0,O)}
 stage('沿左右两侧各搭一排墙');for(let z=0;z<6;z++){side(0,0,z,B);side(6,0,z,A)}
 for(let i=1;i<6;i++){
  stage('从入口数第'+i+'道横墙，留出转弯的缺口');
  for(let x=0;x<6;x++)if(x!==[0,4,1,5,2,0][i])face(x,0,6-i,i%2?G:M)
 }
 stage('入口左侧搭起一座指路塔');block(-1,0,5,Y,O,R);pyramid(-1,1,5,R,M);
 stage('出口右侧装上蓝色尖顶塔');block(6,0,0,Y,O,B);pyramid(6,1,0,B,P,true)
});

// A digit denotes a load-bearing column of unit bays. Bays share partitions.
// Doorways omit only the front/back walls; their slab rests on both side walls.
levels.push('传奇');
function complex(name,theme,view,rows,doors,finish,paintWall,prompt){
 const w=rows[0].length,d=rows.length,height=(x,z)=>Number(rows[z]?.[x])||0;
 const cells=rows.flatMap((r,z)=>Array.from(r,(n,x)=>({x,z,h:+n})).filter(c=>c.h));
 model(name,theme,5,'sky',view,tools=>{
  const {stage,base,side,face,add,pyramid,roof}=tools;
  const gate=(x,y,z)=>doors.some(([a,b,c])=>x===a&&z===b&&y<(c||1));
  const floorNames=['底座','二层','三层','四层','五层','六层','七层'];
  const zone=group=>{
   const lo=group[0].z+1,hi=group.at(-1).z+1;
   return lo===hi?'第 '+lo+' 排':'第 '+lo+'–'+hi+' 排';
  };
  function groups(list,size,cb){for(let i=0;i<list.length;i+=size)cb(list.slice(i,i+size))}
  groups(cells,12,g=>{
   stage('由后向前铺底板 · '+zone(g));for(const {x,z} of g)base(x,0,z,(x+z)%2?B:A)
  });
  for(let y=0;y<Math.max(...cells.map(c=>c.h));y++){
   const layer=cells.filter(c=>c.h>y);
   groups(layer,4,g=>{
    const open=g.some(({x,z})=>gate(x,y,z));
    stage((open?'留下通道，先立两侧支撑':'搭起'+floorNames[y]+'的承重墙')+' · '+zone(g));
    for(const {x,z,h} of g){
     const [main,accent]=paintWall(x,y,z,h);
     side(x,y,z,accent);
     if(!gate(x,y,z))face(x,y,z,main);
     side(x+1,y,z,accent);
     if(!gate(x,y,z))face(x,y,z+1,main)
    }
   });
   groups(layer,12,g=>{
    stage('封好'+floorNames[y]+'平台 · '+zone(g));
    for(const {x,z,h} of g)base(x,y+1,z,paintWall(x,y,z,h)[0])
   })
  }
  function caps(label,items){
   if(!items.length)return;
   stage(label);
   for(const [x,z,c,k=c,kind=0] of items){
    const y=height(x,z);if(!y)throw Error(name+' missing roof support '+[x,z]);
    if(kind===2)roof(x,y,z,c,k);else pyramid(x,y,z,c,k,!!kind)
   }
  }
  function brace(x,z,dir,c){
   for(let i of [z,z+1])add(2,c,[x,0,i],[x,1,i],[x+dir,0,i])
  }
  finish({...tools,caps,brace,height})
 });
 const m=models.at(-1);
 // An enclosed roof can fasten directly to the four walls. Leave out its
 // lid when a neighboring tower or roof would crowd the joint.
 const slots=new Map(),omit=new Set();
 const edgeKey=(v,w)=>[v,w].map(p=>p.map(n=>Math.round(10000*n)).join()).sort().join('/');
 const edges=t=>t.v.map((p,i)=>edgeKey(p,t.v[(i+1)%t.v.length]));
 for(const t of m.tiles)for(const e of edges(t)){if(!slots.has(e))slots.set(e,[]);slots.get(e).push(t)}
 const lids=[];
 for(const t of m.tiles){
  if(t.shape!==0||!t.v.every(v=>v[1]===t.v[0][1]))continue;
  const y=t.v[0][1],x=t.v[0][0],z=t.v[0][2];
  // A roof has inward-sloping facets, each of which shares an edge with the lid.
  const covered=edges(t).every(e=>slots.get(e).some(n=>n!==t&&n.v.some(p=>p[1]>y+.1&&p[0]>x+.1&&p[0]<x+.9&&p[2]>=z-.01&&p[2]<=z+1.01)));
  if(covered)lids.push(t)
 }
 for(const t of lids){
  if(edges(t).some(e=>slots.get(e).filter(n=>!omit.has(n)).length>4))omit.add(t)
 }
 m.tiles=m.tiles.filter(t=>!omit.has(t));m.counts=counts(m.tiles);
 m.steps=m.steps.map((label,i)=>({label,i:i+1})).filter(o=>m.tiles.some(t=>t.step===o.i)).map(({label,i},k)=>{
  for(const t of m.tiles)if(t.step===i)t.step=k+1;
  return label
 });
 m.tip=prompt;m.layout=rows;m.doors=doors
}
complex('星穹王城',1,[.32,.268],[
 '00011411000',
 '03043634030',
 '02222322220',
 '02000000020',
 '03112221130'
],[[5,4],[5,2]],({caps,stage,brace})=>{
 stage('给外塔底部加上四组斜撑');for(let z of [1,4]){brace(1,z,-1,A);brace(10,z,1,A)}
 caps('合拢后殿的两座蓝色小塔',[[3,0,B,P],[7,0,B,P]]);
 caps('竖起后方两座玫红色的塔尖',[[1,1,M,R,1],[9,1,M,R,1]]);
 caps('给主楼两侧加上蓝色尖塔',[[3,1,B,A,1],[7,1,B,A,1]]);
 caps('给内院走廊装上翡翠色屋顶',[[2,2,G,A,2],[8,2,G,A,2]]);
 caps('搭建金色门楼和两座角亭',[[5,2,Y,O],[3,2,Y,O],[7,2,Y,O]]);
 caps('在前庭两侧合拢蓝色尖塔',[[1,4,B,P,1],[9,4,B,P,1]]);
 caps('拼出两侧低墙的彩色尖顶',[[2,4,G,A],[8,4,G,A],[3,4,Y,O],[7,4,Y,O]]);
 caps('在门洞两侧立起红色尖塔',[[4,4,R,M,1],[6,4,R,M,1]]);
 caps('请大人扶住主楼，合拢最高的金顶',[[5,1,Y,O,1]]);
},(x,y,z,h)=>{
 if(x===5&&z===1)return [[B,A,Y,M,B,Y][y],[P,B,O,R,P,O][y]];
 if(z===4&&x===5)return [Y,O];
 if((x===1||x===9)&&(z===1||z===4))return [[A,Y,M][y],[B,O,R][y]];
 if(z===4&&Math.abs(x-5)===1)return [[P,Y][y],[B,O][y]];
 return [[B,A,Y,M][y]===B?((x+z)%2?A:B):[A,(x+z)%2?G:Y,(x+z)%2?O:M,Y][y],[P,B,R,O][y]]
},'从后排开始，左右同步加高。门洞顶板两边都要吸牢。塔尖下留空的格子直接沿四面墙收顶，主塔封顶时请大人扶稳。');
complex('远征号星舰',4,[.74,.52],[
 '00302020300',
 '00112321100',
 '01112321110',
 '11112221111',
 '00011211000',
 '00001210000',
 '00000100000'
],[],({stage,brace,caps})=>{
 stage('在主翼两边加装直角翼梢');brace(0,3,-1,A);brace(11,3,1,A);
 caps('在船尾加装两座推进塔',[[2,0,M,R,1],[8,0,M,R,1]]);
 caps('立起两侧的信号灯',[[4,0,Y,O],[6,0,Y,O]]);
 caps('合拢导航舱和驾驶舱',[[5,1,B,P],[5,2,B,P],[5,4,A,B]]);
 caps('用斜顶覆盖机翼两端',[[1,2,Y,O,2],[9,2,Y,O,2]]);
 caps('点亮舰首的橙色标灯',[[5,6,O,Y]])
},(x,y,z)=>[Math.abs(x-5)>2?[B,A,P][y]:[A,Y,R][y],y?O:B],'左右机翼直接铺在地面上，先围好低矮的机身，再加装推进塔。不能拿着机头提起整艘星舰。');
complex('彩虹剑龙',3,[.45,.31],[
 '003003000',
 '123333341',
 '003003000'
],[],({caps,stage,brace})=>{
 caps('从尾巴开始合拢三片小背棘',[[0,1,Y,O],[1,1,O,R],[2,1,R,M]]);
 caps('用长三角搭起两块大背棘',[[3,1,R,O,1],[4,1,Y,O,1]]);
 caps('让背棘沿脊柱逐渐变小',[[5,1,R,M],[6,1,O,Y]]);
 caps('在头顶合拢小小的冠',[[7,1,G,A]]);
},(x,y,z)=>[z===1?[G,A,G,Y][y]:[B,A,G][y],z===1?G:B],'用落地的腹部支撑背棘，四条腿向两侧展开。头部靠着肩部逐层搭起。');
complex('极光邮轮',2,[.82,.34],[
 '111111111','122223221','123333221','111111111'
],[],({add,stage,base,caps})=>{
 stage('给船首和船尾加上三角斜撑');for(let x of [0,9])for(let z=0;z<=4;z++)add(2,B,[x,0,z],[x,1,z],[x===0?-1:10,1,z]);
 stage('在斜撑上铺好首尾甲板');for(let x of [-1,9])for(let z=0;z<4;z++)base(x,1,z,A);
 caps('搭起两根红色烟囱顶',[[3,2,R,M,1],[5,2,R,M,1]]);
 caps('为指挥舱盖上斜顶',[[5,1,Y,O,2],[2,2,A,B,2]]);
 caps('搭起船尾的两座小亭',[[7,1,M,R],[7,2,M,R]]);
},(x,y,z)=>[[x%3?B:A,x%2?O:Y,A][y],[P,O,B][y]],'甲板下每格都有竖墙。先安装船头和船尾的三角支撑，再盖上对应的甲板。');
complex('星轨列车',2,[.6,.38],[
 '22202220321','22212221321'
],[],({caps,brace,stage})=>{
 stage('在前端底部拼出三角排障板');for(let z of [0,1])brace(11,z,1,R);
 for(let x of [0,4])caps('给第'+(x?2:1)+'节车厢盖上彩色车顶', [x,x+1,x+2].map(i=>[i,0,Y,x?B:R,2]));
 caps('在驾驶室上装好信号灯',[[8,0,Y,O],[8,1,Y,O]]);
 caps('立起车头上的双烟囱',[[9,0,R,M,1],[9,1,R,M,1]])
},(x,y,z)=>[[x<=2?B:x<=6?G:R,x%2?Y:A,B][y],y?O:P],'每节车厢都是落地的双排箱体。先铺好连接格，最后装上车头的烟囱。');
complex('银河观测站',4,[.67,.48],[
 '0031300','0011100','3123213','1135311','3123213','0011100','0031300'
],[],({caps})=>{
 caps('在后方建起一对观测台',[[2,0,M,R,1],[4,0,M,R,1]]);
 caps('左右各搭起一组蓝色天线',[[0,2,B,A,1],[0,4,B,A,1],[6,2,B,A,1],[6,4,B,A,1]]);
 caps('合拢前方两座金色探测塔',[[2,6,Y,O,1],[4,6,Y,O,1]]);
 caps('在中心控制室四角装上反射罩',[[2,2,P,B],[4,2,P,B],[2,4,P,B],[4,4,P,B]]);
 caps('合上正中心的通讯塔尖',[[3,3,M,R,1]])
},(x,y,z)=>[[B,A,Y,G,P][y],[P,B,O,A,M][y]],'先从中央的十字形支撑向四面展开，再对称地搭外围观测台。每层都要先封顶再向上加高。');
complex('雾海长桥',2,[.53,.32],[
 '22323232322','22121212122'
],[[1,0],[3,0],[5,0],[7,0],[9,0],[1,1],[3,1],[5,1],[7,1],[9,1]],({stage,brace,caps})=>{
 stage('给桥头补上三角斜撑');for(let z of [0,1]){brace(0,z,-1,A);brace(11,z,1,A)}
 caps('在主墩上拼出四座高塔', [2,4,6,8].map(x=>[x,0,R,M,1]));
 caps('给桥两端搭起凉亭',[[0,1,Y,O],[10,1,Y,O]]);
 caps('沿桥面合拢三座低矮屋顶', [3,5,7].map(x=>[x,0,A,B,2]));
},(x,y,z)=>[[B,x%2?G:Y,A][y],[A,B,P][y]],'先立六组桥墩，桥洞宽度固定为一格。每座尖塔正下方都有落地桥墩，别把塔移到桥洞上方。');
complex('琉璃宝塔',1,[.58,.32],[
 '21212','13431','24642','13431','21212'
],[],({caps})=>{
 caps('先合拢底层四角的金顶',[[0,0,Y,O],[4,0,Y,O],[0,4,Y,O],[4,4,Y,O]]);
 caps('沿第二圈拼出宝蓝色小屋顶',[[0,2,B,P],[4,2,B,P],[2,0,B,P],[2,4,B,P]]);
 caps('再给四座角楼装上红色屋顶',[[1,1,R,M],[3,1,R,M],[1,3,R,M],[3,3,R,M]]);
 caps('拼好主楼四周的青色屋顶',[[1,2,G,A],[3,2,G,A],[2,1,G,A],[2,3,G,A]]);
 caps('请大人托住塔身，装好金顶',[[2,2,Y,O,1]])
},(x,y,z)=>[[R,Y,A,O,R,Y][y],[M,O,B,R,M,O][y]],'四面逐层收窄。先完成整层围墙和平台，再向上叠一层。最后两层建议由大人搭建。');
models[20].tip='这是静态造型，不转动。先在桌面平拼轮盘，再由大人扶起，轮圈闭合之前不要松手。吸力不足时可将轮盘平放展示。';
models[18].tip='让一个三角面平放在桌面上。拼下半球时用手托住边缘，最后几片由大人帮忙合上。';

// Dimensions follow the small square. The last two straight edges of a sector
// meet at v[0]. Its arc is drawn in the local basis, with no straight chord.
function facade(add){
 return {
  panel:(type,col,x,y,z,h=1)=>add(type,col,[x,y,z],[x+1,y,z],[x+1,y+h,z],[x,y+h,z]),
  wing:(col,x,z,dir)=>add(SECTOR,col,[x,0,z],[x+dir,0,z],[x,1,z]),
  split:(x,z,col,alt)=>{
   add(2,col,[x,0,z],[x+1,0,z],[x,0,z+1]);
   add(2,alt,[x+1,0,z+1],[x+1,0,z],[x,0,z+1])
  },
  flower:(x,z,dir,cols)=>{
   const p=i=>[x+.5+Math.sin((i-.5)*Math.PI/3),0,z+dir*(H-Math.cos((i-.5)*Math.PI/3))];
   for(let i=0;i<6;i++)add(1,cols[i%cols.length],p(i),p(i+1),[x+.5,0,z+dir*H]);
  }
 }
}
model('晶彩星宫',1,5,'sky',[.29,.292],({stage,add,side,base,face,pyramid})=>{
 const {panel,wing,split,flower}=facade(add);
 // Every tower has side walls continuing to the ground. Openings are on
 // outer walls, never used as horizontal slabs.
 const rows=['030464030','011131110','010000010','021222120'];
 const height=(x,z)=>Number(rows[z]?.[x])||0;
 const bays=rows.flatMap((r,z)=>Array.from(r,(n,x)=>({x,z,h:+n})).filter(q=>q.h));
 for(let z=0;z<4;z++){
  stage(['拼后排五座塔的双色底板','连接七格大厅的地板','在左右两边延伸回廊','拼好七格前厅底板'][z]);
  for(let q of bays.filter(q=>q.z===z))split(q.x,z,B,A)
 }
 const tall=(x,z)=>z===0||z===3&&x!==4&&x!==2&&x!==6;
 const cap=(x,z)=>tall(x,z)||z===1&&[2,4,6].includes(x)||z===3;
 function windowAt(x,y,z,h){
  const dx=Math.abs(4-x);
  if(z===3){
   if(x===4)return y?[CROSS,Y]:[ARCH,O];
   if(dx===1)return y?[FRAME,M]:[ARCH,B];
   if(dx===2)return [LINK,G];
   return y?[CROSS,Y]:[FRAME,A]
  }
  if(z===2)return [FRAME,P];
  if(z===1){
   if(!y&&dx===0)return [FRAME,Y];
   if(!dx&&y===2)return [CROSS,A];
   if(dx===2)return [LINK,Y];
   if(dx===1)return [FRAME,G]
  }
  if(z===0){
   if(y===h-1)return dx===3?[FRAME,M]:dx===1?[CROSS,A]:[FRAME,Y];
   if(y===h-2)return [0,dx===3?Y:dx===1?M:B];
   if(!dx&&y===3)return [0,P]
  }
  return [0,[A,G,Y,O,M,Y][y]]
 }
 for(let y=0;y<6;y++){
  const layer=bays.filter(q=>q.h>y);
  for(let z=0;z<4;z++){
   const row=layer.filter(q=>q.z===z);if(!row.length)continue;
   for(let j=0;j<row.length;j+=4){
    const group=row.slice(j,j+4);
    const label=['后塔','大厅','侧廊','前厅'][z];
    stage(label+'第 '+(y+1)+' 层 · '+(row.length>4?(j?'右段':'左段'):'围合墙面'));
    for(const {x,h} of group){
     const dx=Math.abs(x-4);
     const sideWall=(i,exterior)=>{
      if(exterior&&z===3&&dx===3&&y===0){
       for(let j=0;j<2;j++)add(HALF,j?G:A,[i,j/2,z],[i,j/2,z+1],[i,j/2+.5,z+1],[i,j/2+.5,z]);
      }else if(exterior&&z===2)add(LINK,B,[i,y,z],[i,y,z+1],[i,y+1,z+1],[i,y+1,z]);
      else side(i,y,z,[B,A,P,B,R,O][y])
     };
     sideWall(x,height(x-1,z)<=y);
     if(z===0&&dx===3&&y===1)panel(FRAME,A,x,y,z);
     else if(z===3&&y===0&&dx===0)panel(ARCH,O,x,y,z);
     else if(z===3&&y===0&&dx===1)panel(ARCH,B,x,y,z);
     else face(x,y,z,[B,P,G,A,M,O][y]);
     sideWall(x+1,height(x+1,z)<=y);
     if(height(x,z+1)>y)face(x,y,z+1,[A,B,O,M,P,Y][y]);
     else if(z===1&&dx===0&&y===1){
      panel(HALF,Y,x,y,z+1,.5);panel(SLOT,O,x,y+.5,z+1,.5)
     }else{
      const [type,color]=windowAt(x,y,z,h);
      panel(type,color,x,y,z+1)
     }
    }
   }
  }
  const slabs=layer.filter(({x,z,h})=>h>y+1||!cap(x,z));
  if(slabs.length){
   stage('铺第 '+(y+1)+' 层平台，塔尖下留空');
   for(const {x,z} of slabs)base(x,y+1,z,y%2?G:B)
  }
 }
 stage('在后排两侧和前厅两端加圆弧扶壁');
 for(let z of [0,1,3,4]){wing(A,1,z,-1);wing(A,8,z,1)}
 stage('用矮窗框围住两侧露台');
 for(let x of [1,7]){
  for(let z of [1,2])add(SLOT,O,[x===1?x:x+1,1,z],[x===1?x:x+1,1,z+1],[x===1?x:x+1,1.5,z+1],[x===1?x:x+1,1.5,z]);
  const i=x===1?2:7;add(RAIL,Y,[i,1,2],[i,1,3],[i,1.5,3],[i,1.5,2])
 }
 stage('在前厅左右的低墙上合拢两座小金顶');for(let x of [2,6])pyramid(x,1,3,Y,O);
 stage('封好正门和大厅的小尖顶');pyramid(4,2,3,Y,O);for(let x of [2,4,6])pyramid(x,height(x,1),1,G,A);
 stage('合拢前方左右两座蓝塔');for(let x of [1,7])pyramid(x,2,3,B,P,true);
 stage('给门楼两侧装上玫红塔尖');for(let x of [3,5])pyramid(x,2,3,M,R,true);
 stage('合拢后方两端的红色塔尖');for(let x of [1,7])pyramid(x,3,0,R,M,true);
 stage('在主塔两侧竖起蓝色尖顶');for(let x of [3,5])pyramid(x,4,0,B,A,true);
 stage('请大人扶稳主楼，拼好最高的金色塔尖');pyramid(4,6,0,Y,O,true);
 stage('沿前庭铺出三朵六边形地砖花');
 for(let x of [2,4,6])flower(x,4,1,x===4?[Y,R,O]:[P,A,B]);
});
models.at(-1).tip='先在地面拼好底板。塔楼用完整侧墙承重，前厅拱门朝外，两片半宽片合成一格。搭至高处请大人扶稳。短栏片只用于装饰。';
model('月牙拱廊',1,3,'sky',[.54,.34],({stage,add,base,side,pyramid})=>{
 const {panel,wing,split}=facade(add);
 stage('拼五格长的走廊地板');for(let x=0;x<5;x++)split(x,0,B,A);
 stage('从左右两端开始，立起六面支撑墙');for(let i=0;i<=5;i++)side(i,0,0,B);
 stage('前后各装三扇拱门和两扇方窗');
 for(let z of [0,1])for(let i=0;i<5;i++)panel(i%2?FRAME:ARCH,i%2?M:Y,i,0,z);
 stage('封好两端和中央的塔基');for(let i of [0,2,4])base(i,1,0,G);
 stage('在两头装好圆弧扶壁');for(let z of [0,1]){wing(G,0,z,-1);wing(G,5,z,1)}
 stage('搭起三座窗塔');for(let i of [0,2,4]){
  side(i,1,0,A);side(i+1,1,0,A);
  panel(0,P,i,1,0);panel(i===2?CROSS:LINK,M,i,1,1)
 }
 stage('低处装两座金色亭顶');for(let i of [1,3])pyramid(i,1,0,Y,O);
 stage('封好三座尖塔');for(let i of [0,2,4])pyramid(i,2,0,i===2?R:B,P,true)
});
model('彩窗观光车',2,3,'mint',[.63,.33],({stage,base,side,add,face,pyramid})=>{
 const {panel,wing}=facade(add);
 stage('拼出五格长的车厢底盘');for(let x=0;x<5;x++)base(x,0,0,B);
 stage('用整片做隔墙');for(let x=0;x<=5;x++)side(x,0,0,P);
 stage('前后装上车门与观景窗');for(let z of [0,1]){
  for(let x of [0,3])panel(ARCH,O,x,0,z);
  panel(CROSS,Y,1,0,z);panel(FRAME,A,2,0,z);
  panel(HALF,M,4,0,z,.5);panel(SLOT,Y,4,.5,z,.5)
 }
 stage('铺前四格车顶，车头灯下留空，加圆弧挡板');for(let x=0;x<4;x++)base(x,1,0,G);
 for(let z of [0,1]){wing(A,0,z,-1);wing(M,5,z,1)}
 stage('用半宽片围起露天座位');
 for(let z of [0,1])for(let i=0;i<3;i++)panel(i===1?SLOT:RAIL,O,i,1,z,.5);
 add(HALF,Y,[0,1,0],[0,1,1],[0,1.5,1],[0,1.5,0]);
 stage('用 H 形片搭起驾驶室');for(let x of [3,4])side(x,1,0,B);
 for(let z of [0,1])panel(LINK,R,3,1,z);
 stage('合上驾驶室的尖顶和车头灯');pyramid(3,2,0,B,P);pyramid(4,1,0,Y,O)
});
model('花瓣风铃',5,2,'mint',[.06,.19],({stage,add,tile})=>{
 stage('把四格窗平放在正中央');add(CROSS,Y,[0,0,0],[1,0,0],[1,1,0],[0,1,0]);
 for(let k=0;k<4;k++){
  const rot=(x,y)=>{for(let i=0;i<k;i++)[x,y]=[1-y,x];return[x,y,0]};
  stage('接上第 '+(k+1)+' 组花柄和双弧花瓣');
  add(HALF,[A,M,G,O][k],rot(0,1),rot(1,1),rot(1,1.5),rot(0,1.5));
  add(FRAME,[B,P,A,R][k],rot(0,1.5),rot(1,1.5),rot(1,2.5),rot(0,2.5));
  add(SECTOR,[A,M,G,Y][k],rot(0,2.5),rot(1,2.5),rot(0,3.5));
  add(SECTOR,[B,P,A,O][k],rot(0,2.5),rot(-1,2.5),rot(0,3.5));
 }
});
