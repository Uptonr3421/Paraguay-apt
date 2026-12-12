import {shops} from './shops.js'
import {crowd} from './people.js'
import {sound} from './audio.js'
import * as T from './three.js'
const $=s=>document.querySelector(s),scene=new T.Scene(),cam=new T.PerspectiveCamera(69,1,.05,340),r=new T.WebGLRenderer({antialias:true});
document.body.append(r.domElement);r.domElement.id='world'
function size(){r.setPixelRatio(Math.min(devicePixelRatio,1.35));r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}size();onresize=size
scene.background=new T.Color(0x192952);scene.fog=new T.FogExp2(0x29365b,.0105)
scene.add(new T.HemisphereLight(0xc2ceff,0xb68f91,1.05))
const moon=new T.DirectionalLight(0xb6d6ff,1.25);moon.position.set(-30,50,20);scene.add(moon)
let seed=392,rand=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rand()*a.length)]
const cube=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(1,1),groups=new Map(),mat=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial(),dummy=new T.Object3D()
function part(x,y,z,w,h,d,c,m=mat,g=cube,rot=0){
 let key=m.uuid+g.uuid+":"+Math.floor(x/45)+":"+Math.floor(z/45);if(!groups.has(key))groups.set(key,{m,g,list:[]})
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,rot,0);dummy.updateMatrix();groups.get(key).list.push([dummy.matrix.clone(),new T.Color(c)])
}
function flush(){for(let {g,m,list} of groups.values()){let mesh=new T.InstancedMesh(g,m,list.length);list.forEach(([a,c],i)=>{mesh.setMatrixAt(i,a);mesh.setColorAt(i,c)});scene.add(mesh)}groups.clear()}
function texture(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const surface=(sidewalk)=>{
const t=texture(512,512,(c,w,h)=>{
c.fillStyle=sidewalk?'#88848a':'#414454';c.fillRect(0,0,w,h)
for(let i=0;i<48000;i++){c.fillStyle=rand()<.5?'#ffffff12':'#00000025';c.fillRect(rand()*w,rand()*h,rand()*3,rand()*3)}
if(sidewalk)for(let k=0;k<512;k+=128){c.fillStyle='#20233988';c.fillRect(k,0,2,512);c.fillRect(0,k,512,2);c.fillStyle='#ffffff38';c.fillRect(k+2,0,1,512);c.fillRect(0,k+2,512,1)}
})
t.wrapS=t.wrapT=T.RepeatWrapping
let m=new T.MeshLambertMaterial({map:t})
m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv=(instanceMatrix*vec4(position,1.)).xz / 4.;')}
return m}
const asphalt=surface(false),paving=surface(true)
const leaves=texture(256,256,c=>{
for(let i=0;i<4000;i++){let a=rand()*6.28,d=118*Math.sqrt(rand()),x=128+Math.cos(a)*d,y=128+Math.sin(a)*d
c.fillStyle=pick(['#1c383e','#284b43','#37614a','#5c7548','#243934']);c.beginPath();c.ellipse(x,y,2+rand()*5,3,rand()*3,0,7);c.fill()}})
const canopy=new T.MeshBasicMaterial({map:leaves,side:T.DoubleSide,alphaTest:.48}),sheet=new T.PlaneGeometry()
const panes=Array.from({length:6},(_,i)=>new T.MeshBasicMaterial({map:texture(128,128,c=>{
let g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#6a4738');g.addColorStop(.24,i%2?'#fff0c3':'#ffd39c');g.addColorStop(.78,'#b68762');g.addColorStop(1,'#332a34');c.fillStyle=g;c.fillRect(0,0,128,128)
c.fillStyle='#302337aa';c.fillRect(0,100-rand()*40,45,80)
for(let j=0;j<30;j++){c.fillStyle=j%2?'#fff9e52e':'#3d263637';c.fillRect(128-j*2,0,2,128)}
c.fillStyle='#161c29';c.fillRect(0,23,128,3);c.fillRect(29,0,3,128)
})}))

const glow=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.25,'#fff6');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,128,128)})
function halo(x,y,z,s,color=0xffb054){let a=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));a.position.set(x,y,z);a.scale.setScalar(s);scene.add(a)}
const pool=new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,opacity:.39,blending:T.AdditiveBlending})
function sign(x,y,z,text,rot=0,w=6,col='#ffc985'){
let t=texture(768,128,c=>{c.fillStyle='#101c2c';c.fillRect(0,0,768,128);c.fillStyle=col;c.textAlign='center';c.font='bold 69px sans-serif';c.fillText(text,384,90,730)})
part(x,y,z,w,1,.1,0xffffff,new T.MeshBasicMaterial({map:t}),cube,rot)}
const xs=[-80,0,92,178],zs=[0,78]
part(50,-.15,0,600,.2,600,0x273947)
for(let x of xs)part(x,.01,0,9,.08,380,0xffffff,asphalt)
for(let z of zs){part(40,.01,z,470,.08,9,0xffffff,asphalt);for(let x=-130;x<245;x+=6)if(xs.every(a=>Math.abs(a-x)>6))part(x,.055,z,2,.01,.09,0xd4b980)}
function near(x,z){return Math.min(...xs.map(a=>Math.abs(a-x)),...zs.map(a=>Math.abs(a-z)))}
for(let x of xs)for(let z of zs)for(let i=-4;i<=4;i++){part(x+i,.06,z-5, .45,.01,2,0xb5b6b3);part(x-5,.06,z+i,2,.01,.45,0xb5b6b3)}
function lamp(x,z){
part(x,2.45,z,.105,4.9,.105,0x26303b);part(x,4.95,z,.52,.18,.52,0xffebbc,lit);part(x,5.1,z,.65,.1,.65,0x252635);halo(x,4.9,z,3.8);part(x,.18,z,15,.002,15,0xffbb76,pool,new T.PlaneGeometry().rotateX(-Math.PI/2))}
function tree(x,z){
let h=3+rand()*2;part(x,h/2,z,.27,h,.28,0x48352a)
for(let k=0;k<7;k++)part(x+rand()*2-1,h+1+rand(),z+rand()*2-1,5.5,4.9,1,0xffffff,canopy,sheet,rand()*3.14);for(let k=0;k<4;k++)part(x+rand()*3-1.5,h+rand()*2,z+rand()*3-1.5,1.2+rand(),1.1+rand(),1.3+rand(),pick([0x285348,0x37664c,0x17403c,0x456c4c]),mat,sphere)}
for(let x of xs)for(let s of [-1,1]){part(x+s*6.55,.06,0,4.1,.2,300,0xffffff,paving);for(let z=-96;z<140;z+=12)if(zs.every(a=>Math.abs(a-z)>8)){if(x===0&&z===-24)continue;if(z%24)lamp(x+s*4.85,z);else tree(x+s*5,z)}}
for(let z of zs)for(let s of [-1,1]){part(45,.065,z+s*6.5,365,.2,4,0xffffff,paving);for(let x=-125;x<230;x+=12)if(xs.every(a=>Math.abs(a-x)>8)){if((x+125)%24)lamp(x,z+s*4.9);else tree(x,z+s*5)}}
function building(x,z,w,d,n,home=false){
let color=home?0xd2b79c:pick([0x99928d,0x7b6c6c,0x606c81,0xbaa795,0x938779]),h=n*3.25
part(x,h/2,z,w,h,d,color);part(x,h+.2,z,w+.3,.4,d+.3,0x454553)
for(let side=0;side<4;side++){if(!home&&((side%2===0&&near(x,z+(side===0?1:-1)*d/2)>13)||(side%2===1&&near(x+(side===1?1:-1)*w/2,z)>13)))continue;
let a=side*Math.PI/2,L=side%2?d:w,D=side%2?w:d
function box(u,y,f,b,H,t,c,m){part(x+Math.cos(a)*u+Math.sin(a)*(D/2+f),y,z-Math.sin(a)*u+Math.cos(a)*(D/2+f),b,H,t,c,m,cube,a)}
for(let j=0;j<n;j++){
let y=j*3.25+1.7
for(let k=0;k<Math.floor(L/3);k++){
let u=(k+.5)*L/Math.floor(L/3)-L/2,light=rand()<.31||(!j&&rand()<.6)
box(u,y,.04,2.48,2.3,.1,0x182131)
box(u,y,.11,2.21,2,.05,light?pick([0xffdc99,0xd79559,0xffefcf,0xe5b989,0xc49569]):pick([0x142544,0x293959,0x172339]),light?panes[Math.floor(rand()*6)]:lit)
box(u,y,.15,.07,2.1,.04,0x292738)
if(light){box(u+.72,y,.15,.63,2,.035,0xb98a61,lit);box(u,y+.8,.16,2.22,.12,.03,0x563632)}
}
if(home||n>=5){
box(0,y-1.46,.62,L+2.2,.23,1.32,0xcab9aa)
box(0,y-.51,1.22,L+2.2,.07,.08,0x242332)
for(let u=-L/2;u<L/2;u+=1.5)box(u,y-.95,1.21,.045,.9,.045,0x292735)
if(home&&j%2===0)box(0,y-1.57,1.28,L+2,.05,.065,0xffcb81,lit)
}
}}
}
let plots=[-162,...xs,260],bands=[-100,0,78,175]
for(let i=1;i<plots.length;i++)for(let j=1;j<bands.length;j++){
let l=plots[i-1]+10,R=plots[i]-10,t=bands[j-1]+10,b=bands[j]-10
let N=Math.floor((R-l)/14),W=(R-l)/N
for(let k=0;k<N;k++)for(let s of [0,1]){
let x=l+(k+.5)*W,z=s?b-8:t+8,home=i===3&&j===1&&k===0&&s
building(x,z,W-1.4,16,home?5:pick([1,2,2,3,4,6]),home)}
for(let s of [l+7,R-7])for(let z=t+24;z<b-19;z+=15)building(s,z,14,14,Math.abs(s-17)<1&&z<0?2:pick([1,2,3,4]))
}
sign(8.42,3,-15,'DON JULIO B',-Math.PI/2,6)
sign(8.45,3,-57,'OVEJA NEGRA',-Math.PI/2,7)
sign(-69,3,-8.35,'Biggie Express',0,7,'#8bffcb')
sign(169.5,3,17,'+ Farmacenter',Math.PI/2,8,'#91eeff')
for(let [x,z] of [[8,-15],[8,-57],[-69,-8],[169,17]]){
let light=new T.PointLight(0xffae62,38,11);light.position.set(x,2.8,z);scene.add(light);halo(x,2.8,z,3)}
function store(x,z,angle,width,accent,cafe=false){
function box(a,y,b,w,h,d,color,m=mat){part(x+a*Math.cos(angle)+b*Math.sin(angle),y,z-a*Math.sin(angle)+b*Math.cos(angle),w,h,d,color,m,cube,angle)}
box(0,1.45,0,width,2.65,.2,0x202130)
for(let i=0;i<width-1;i++){
let u=i-width/2+1
box(u,1.44,.12,.96,2.3,.15,cafe?0x996748:0xa0acb2,lit)
for(let j=0;j<3;j++){
box(u,.65+j*.47,.23,1,.06,.1,0x332733)
for(let k=0;k<5;k++)box(u-.4+k*.2,.8+j*.47,.215,.16,.12+rand()*.22,.06,pick(cafe?[0xe5ac5c,0xab6331,0xd79657]:[0xffb64a,0x244565,0xfff6d4,0x8d3535,0x3b7676]),lit)}
box(u-.48,1.45,.27,.06,2.45,.08,0x1a1f27)}
box(0,2.52,.45,width,.12,1.35,0x252532);box(0,2.43,.9,width,.04,.1,accent,lit)
box(0,1.33,.36,1.45,2.2,.1,0x1c2932);box(0,1.35,.43,1.27,2,.1,0x574638)
if(cafe)for(let side of [-1,1]){box(side*2,.9,.9,1,.08,.7,0xa67b52);box(side*2,.54,.9,.12,.72,.12,0x323445);for(let dir of [-1,1]){box(side*2+dir*.73,.58,.93,.43,.08,.43,0xb27c4d);box(side*2+dir*.73,.36,.93,.13,.39,.13,0x372829)}}
}
store(8.9,-57,-Math.PI/2,8,0xffb867,true);store(-69,-8.85,0,9,0x75ffb6);store(169.1,17,Math.PI/2,9,0x55deff)
for(let i=0;i<25;i++){
let x=7.9,z=-53-i*.34
part(x,2.84+.12*Math.cos(i*.55),z,.055,.08,.055,0xffda93,lit,sphere);halo(x,2.84+.12*Math.cos(i*.55),z,.47)}
for(let z of [-12,-18,-23]){
part(8.38,.48,z,.68,.67,1.5,0x383a48)
for(let k=0;k<7;k++)part(8.37,.97+rand()*.36,z+rand()*1.1-.55,.37,.47,.36,0x366446,mat,sphere)}

const starMat=new T.MeshBasicMaterial({fog:false});for(let k=0;k<850;k++)part(rand()*500-250,65+rand()*100,rand()*500-250,.18,.18,.18,0xcddfff,starMat,sphere)
flush()
const moving=new T.InstancedMesh(cube,mat,2500),cars=new T.InstancedMesh(cube,lit,200);scene.add(moving,cars);moving.frustumCulled=cars.frustumCulled=false
const animateCrowd=crowd(scene)
let count,ic;const tint=new T.Color()
function dynamic(x,y,z,w,h,d,c,a=0,axis=false,glow=false){
let m=glow?cars:moving,i=glow?ic++:count++;dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(a,axis?Math.PI/2:0,0,'YXZ');dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,tint.set(c))}
function city(t){
count=ic=0
animateCrowd(t)
for(let i=0;i<8;i++){
let s=i%2?1:-1,x=((t*6+i*87)%370-145)*s+45,z=s*2
dynamic(x,.59,z,4.15,.73,1.78,[0x9daabe,0x852b32,0x29394a,0xd4d3d0][i%4]);dynamic(x,1.2,z,2.38,.63,1.65,0x182537);dynamic(x,1.55,z,2.45,.09,1.67,0x878891)
for(let k of [-1,1])for(let l of [-1,1]){
dynamic(x+1.28*k,.37,z+l*.83,.64,.62,.23,0x171824)
dynamic(x+2.08*k,.73,z+l*.56,.05,.17,.45,k===s?0xfff5cf:0xff3434,0,false,true)}}
for(let m of [moving,cars]){m.count=m===moving?count:ic;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}}
const stops=[['Home',6,-12],['Café',6,-57],['Groceries',-69,-6],['Pharmacy',172,17]],paths=[[],[[6,-51]],[[6,-6],[-63,-6]],[[6,-6],[172,-6],[172,11]]]
let X=6,Z=-12,yaw=-.27,pitch=.035,keys={},route=[],goal=0,drag=null,elapsed=0,walk=0
const msg=$('#msg'),mini=$('#mini').getContext('2d')
function start(i){X=i?6:-6;Z=i?-12:-29;yaw=i===1?0:i===2?2:i===3?-2:-2.29;pitch=i?.035:.205;route=paths[i].slice();goal=i;document.querySelectorAll('#dest button').forEach((e,n)=>e.classList.toggle('active',n===i));msg.textContent=i?'Walking to '+stops[i][0]:'Santa Ana   ·   Federación Rusa'}
stops.forEach(([name],i)=>{let b=document.createElement('button');b.textContent=['⌂ Home','Café · 1 min','Groceries · 1 min','Pharmacy · 3 min'][i];b.onclick=()=>start(i);$('#dest').append(b)})
start(0);$('#about').onclick=()=>$('#info').hidden=false
function stop(){route=[];msg.textContent='Free walk · Santa Ana / Federación Rusa'}
onkeydown=e=>{if(e.key==='Escape')$('#info').hidden=true;else{keys[e.key.toLowerCase()]=true;stop()}}
onkeyup=e=>keys[e.key.toLowerCase()]=false;onblur=()=>{keys={};drag=null}
document.querySelectorAll('#pad button').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true;stop()};b.onlostpointercapture=()=>keys[b.dataset.k]=false})
r.domElement.onpointerdown=e=>{drag=e;r.domElement.setPointerCapture(e.pointerId);stop()}
r.domElement.onpointermove=e=>{if(drag){yaw-=(e.clientX-drag.clientX)*.005;pitch=T.MathUtils.clamp(pitch-(e.clientY-drag.clientY)*.004,-1,1.2);drag=e}}
r.domElement.onlostpointercapture=()=>drag=null
function radar(){
let c=mini;c.clearRect(0,0,540,252);c.save();c.translate(180,150);c.scale(1.83,1.83);c.fillStyle='#394961'
for(let x of xs)c.fillRect(x-4,-100,8,200)
for(let z of zs)c.fillRect(-120,z-4,400,8)
c.strokeStyle='#fac27c';c.lineWidth=1.5;c.setLineDash([3,2]);for(let path of paths){c.beginPath();c.moveTo(6,-12);path.forEach(p=>c.lineTo(...p));c.stroke()}
c.font='bold 12px sans-serif';for(let [n,x,z] of stops){c.fillStyle='#ffe3ab';c.beginPath();c.arc(x,z,3,0,7);c.fill();c.fillText(n,x+(x>150?-62:5),z-4)}
c.translate(X,Z);c.rotate(-yaw);c.fillStyle='#63efff';c.beginPath();c.moveTo(0,-9);c.lineTo(-5,6);c.lineTo(0,4);c.lineTo(5,6);c.fill();c.restore()}
let last=performance.now()
function frame(now){
let dt=Math.min(.16,(now-last)/1000);last=now;elapsed+=dt
if(route.length){
let [x,z]=route[0],dx=x-X,dz=z-Z,len=Math.hypot(dx,dz),a=Math.atan2(-dx,-dz)-yaw
yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*6)
let d=Math.min(dt*(goal===3?5:3.2),len);X+=dx*d/len;Z+=dz*d/len;walk+=dt*8
if(len<.4){route.shift();if(!route.length){yaw=[0,-.42,1.15,2.72][goal];pitch=.115;msg.textContent=['Home','Oveja Negra','Biggie Express','Farmacenter'][goal]+' · Drag to explore'}}}
else{
let v=+!!(keys.w||keys.arrowup)-!!(keys.s||keys.arrowdown),u=+!!keys.d-!!keys.a
yaw+=dt*1.65*(+!!(keys.left||keys.arrowleft)-!!(keys.right||keys.arrowright))
let step=dt*(keys.shift?5:2.35),x=X+step*(-v*Math.sin(yaw)+u*Math.cos(yaw)),z=Z+step*(-v*Math.cos(yaw)-u*Math.sin(yaw))
if(near(x,Z)<7.86&&x>-91&&x<188)X=x
if(near(X,z)<7.86&&z>-72&&z<48)Z=z
if(u||v)walk+=dt*8}
cam.position.set(X,1.79+.024*Math.sin(walk),Z);cam.rotation.set(pitch,yaw,0,'YXZ');city(elapsed);shops(X,Z);sound(X,Z,yaw,elapsed,walk);radar();r.render(scene,cam);requestAnimationFrame(frame)}
requestAnimationFrame(frame)
