// دنیای باز: شهر low-poly + مغازه‌ی هر بازیکن + ماشین‌ها + مشتری‌ها. به citycore.js و THREE نیاز دارد.
(function(g){
const C=g.CityCore,K=C.K,XL=[-7,-2.98,-0.03,3.02,7.02],ZL=[-7,-2.9,-0.03,3.02,7.02];
const hs=x=>[...String(x)].reduce((a,c)=>a+c.charCodeAt(0),0),keys={},pad={x:0,z:0};
g.cityPad=(x,z)=>{pad.x=x;pad.z=z};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1});addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});
// وضعیت ماشین‌های شبکه (از سرور): هر بازیکن یک ماشین ۴نفره دارد؛ صندلی ۰ = راننده
const netCars={};
g.cityNet=(ev,d)=>{const up=c=>{const n=netCars[c.id]||(netCars[c.id]={id:c.id,x:c.x,z:c.z,a:c.a,seats:[]});n.color=c.color!=null?c.color:n.color;n.tx=c.x;n.tz=c.z;n.ta=c.a;if(c.seats)n.seats=c.seats;n.del=0};
if(ev==='list'){Object.values(netCars).forEach(c=>{c.del=1});d.forEach(up)}else if(ev==='new')up(d);else if(ev==='del'){if(netCars[d.id])netCars[d.id].del=1}else if(ev==='seats'){if(netCars[d.id])netCars[d.id].seats=d.seats}else if(ev==='update'){const c=netCars[d.id];if(c){c.tx=d.x;c.tz=d.z;c.ta=d.a}}};
function need(cb){if(g.THREE)return cb();if(g.__ct)return;g.__ct=1;const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js';s.onload=()=>{g.__ct=0;cb()};s.onerror=()=>{g.__ct=0;g.startWorld3D&&g.startWorld3D()};document.head.appendChild(s)}
function startCity(){if(g.__city)return;need(()=>{g.__city=1;fetch('/assets/city.glb').then(r=>r.arrayBuffer()).then(init).catch(e=>{console.warn('city failed',e);g.__city=0;g.startWorld3D&&g.startWorld3D()})})}
const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:.05},o));
const box=(w,h,d,c,x,y,z,o)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m};
function tex(txt,bg,fg='#fff',w=512,h=128,fs=56){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font='bold '+fs+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(txt).slice(0,16),w/2,h/2);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function tag(name){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(name,'rgba(10,16,30,.75)','#fff',256,64,30),depthTest:false}));s.scale.set(3,.75,1);s.position.y=2.4;s.renderOrder=9;return s}
function human(shirt,skin=0xe8b894,hair=0x2b1d14){const G=new THREE.Group(),limb=(w,h,c,x,y)=>{const p=new THREE.Group();p.position.set(x,y,0);const m=box(w,h,w,c,0,-h/2,0);p.add(m);return p};
const torso=box(.5,.65,.28,shirt,0,1.2,0),head=new THREE.Mesh(new THREE.SphereGeometry(.15,16,12),M(skin)),hr=new THREE.Mesh(new THREE.SphereGeometry(.16,16,10,0,6.3,0,1.5),M(hair));head.position.y=1.72;hr.position.y=1.74;head.castShadow=hr.castShadow=true;
const L=[limb(.13,.6,shirt,-.33,1.5),limb(.13,.6,shirt,.33,1.5),limb(.17,.8,0x2a3550,-.13,.85),limb(.17,.8,0x2a3550,.13,.85)];G.add(torso,head,hr,...L);G.limbs=L;return G}
const swing=(G,t,mv)=>{const s=mv?Math.sin(t*9)*.7:0;G.limbs[0].rotation.x=s;G.limbs[1].rotation.x=-s;G.limbs[2].rotation.x=-s;G.limbs[3].rotation.x=s};
function car(col){const G=new THREE.Group(),dk=0x1b2230;G.add(box(1.8,.6,4.2,col,0,.55,0,{metalness:.6,roughness:.3}),box(1.6,.55,2.1,dk,0,1.1,-.2,{metalness:.8,roughness:.1}),box(1.5,.15,.1,0xfff2b0,0,.6,2.12,{emissive:0xffe9a0}),box(1.5,.15,.1,0xff3030,0,.6,-2.12,{emissive:0xff2020}));
for(const x of[-.9,.9])for(const z of[-1.3,1.3]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.28,14),M(0x111111));w.rotation.z=Math.PI/2;w.position.set(x,.38,z);w.castShadow=true;G.add(w)}return G}
function shop(W,D,name,me,fx,fz){const G=new THREE.Group(),H=4.4,col=new THREE.Color().setHSL(hs(name)%360/360,.5,.42),ac=new THREE.Color().setHSL((hs(name)%360/360+.5)%1,.7,.55);
G.add(box(W,H,D,col,0,H/2,0),box(W+.5,.3,D+.5,0x20242c,0,H+.15,0),box(W-1.4,2.2,.1,0x9fd4ff,0,1.6,D/2+.03,{transparent:true,opacity:.4,metalness:.7,roughness:.1}),box(W,.18,2.2,ac,0,3.05,D/2+1.05),box(W-.6,.7,.12,0xffffff,0,3.9,D/2+.06));
const sg=new THREE.Mesh(new THREE.PlaneGeometry(W-1,1),new THREE.MeshBasicMaterial({map:tex((me?'★ ':'')+name,me?'#16633f':'#0b1220')}));sg.position.set(0,3.9,D/2+.14);G.add(sg);
for(const x of[-2,0,2]){G.add(box(.9,.9,.6,0x2a3142,x,.45,D/2-1),box(.4,.7,.06,0x6fb1ff,x,1.25,D/2-1,{emissive:0x2a6bd1,emissive_:1}))}
if(me)G.add(box(.4,.4,.4,0x3ddc84,0,H+.7,0,{emissive:0x3ddc84}));
G.rotation.y=Math.atan2(fx,fz);G.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return G}
function init(buf){
const m=C.parseGLB(buf),hm=C.buildGrid(m),sites=C.pickSites(hm,XL,ZL,[-.03,-.03],11,2.2);
const el=document.createElement('canvas');el.id='world3d';document.body.prepend(el);
const R=new THREE.WebGLRenderer({canvas:el,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.8));R.setSize(innerWidth,innerHeight);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const sc=new THREE.Scene(),sky=0x9ec9ee;sc.background=new THREE.Color(sky);sc.fog=new THREE.Fog(sky,140,420);
const cam=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.5,700);
sc.add(new THREE.HemisphereLight(0xdcecff,0x6b5b4a,1.1));const sun=new THREE.DirectionalLight(0xfff0d0,2.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sh=sun.shadow.camera;sh.left=-70;sh.right=70;sh.top=70;sh.bottom=-70;sh.far=300;sh.updateProjectionMatrix();sun.shadow.bias=-.0006;sc.add(sun,sun.target);
// شهر
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(m.pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(m.nor,3));geo.setAttribute('uv',new THREE.BufferAttribute(m.uv,2));geo.setIndex(new THREE.BufferAttribute(m.idx,1));
const T=new THREE.TextureLoader().load(URL.createObjectURL(new Blob([m.img],{type:'image/png'})));T.flipY=false;T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=8;
const city=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:T,roughness:.95,metalness:0}));city.scale.setScalar(K);city.castShadow=true;city.receiveShadow=true;sc.add(city);
// بازیکن
const me=human(0x4f8cff);me.add(tag(S.co.n));sc.add(me);const P={x:0,z:0,a:0};me.position.set(0,0,0);
// مغازه‌ها
let sig='',shops={};const av=g.CITY_AV={},npc=[];const shopHit=(x,z,pad)=>Object.values(shops).some(o=>Math.abs(x-o.sx)<5.1+pad&&Math.abs(z-o.sz)<3.7+pad);
function sync(){const list=[{id:MY||0,name:S.co.n,me:1},...OB.filter(x=>x.id!==MY&&x.on).map(x=>({id:x.id,name:x.n}))].sort((a,b)=>String(a.id)<String(b.id)?-1:1).slice(0,sites.length),s2=list.map(x=>x.id+x.name).join();if(s2===sig)return;sig=s2;Object.values(shops).forEach(o=>sc.remove(o.g));shops={};
list.forEach((s,i)=>{const t=sites[i],W=t.fx?7.2:10,D=t.fx?10:7.2,G=shop(W,D,s.name,s.me,t.fx,t.fz);G.position.set(t.x*K,0,t.z*K);sc.add(G);shops[s.id]={g:G,s,sx:t.x*K,sz:t.z*K,dx:t.dx*K,dz:t.dz*K,fx:t.fx,fz:t.fz}})}
// داخل مغازه: اتاق در مختصات دور (IX) ساخته می‌شود و بازیکن با محو شدن صفحه به آنجا می‌رود
const ixOf=id=>5000+(hs(id)%300)*40,obst=[[-3,-.5,.9],[3,-.5,.9],[0,1.4,.9]],fogC=sc.fog;let inside=null;
const phoneOf=s=>s.me?(typeof curPh==='function'?curPh():null):((OB.find(o=>o.id===s.id)||{}).phone||null);
const okIn=(x,z)=>{x-=inside.ix;return Math.abs(x)<5.6&&z>-4.4&&z<5.9&&!(Math.abs(x)>1.3&&z>4.7)&&!(Math.abs(x)<3&&z<-2.6)&&obst.every(o=>Math.hypot(x-o[0],z-o[1])>o[2]+.35)};
function slab(G,p,x,y,z,ry){if(!p||!p.name)return;const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry||0;q.add(box(.46,.9,.06,0x15181f,0,.55,0,{metalness:.7,roughness:.25}));const sr=new THREE.Mesh(new THREE.PlaneGeometry(.4,.82),new THREE.MeshBasicMaterial({map:tex(p.name,'#10243f','#fff',128,256,24)}));sr.position.set(0,.55,.035);q.add(sr);G.add(q)}
function interior(s){const G=new THREE.Group(),hue=hs(s.name)%360/360,wc=new THREE.Color().setHSL(hue,.3,.6),ac=new THREE.Color().setHSL((hue+.5)%1,.7,.55),p=phoneOf(s),r=p&&p.name&&typeof RT!=='undefined'?RT.rate({...p,price:p.sale||p.price}):null;
const fc=document.createElement('canvas');fc.width=fc.height=64;const fx=fc.getContext('2d');fx.fillStyle='#cfc9bd';fx.fillRect(0,0,64,64);fx.fillStyle='#b5aea0';fx.fillRect(0,0,32,32);fx.fillRect(32,32,32,32);const ft=new THREE.CanvasTexture(fc);ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.repeat.set(12,10);ft.colorSpace=THREE.SRGBColorSpace;ft.magFilter=THREE.NearestFilter;
const fl=new THREE.Mesh(new THREE.PlaneGeometry(12,10),new THREE.MeshStandardMaterial({map:ft,roughness:.5}));fl.rotation.x=-Math.PI/2;G.add(fl);
G.add(box(12.4,3.6,.2,wc,0,1.8,-5.1),box(.2,3.6,10,wc,-6.1,1.8,0),box(.2,3.6,10,wc,6.1,1.8,0),box(4.7,.5,.2,0x20242c,-3.65,.25,5.1),box(4.7,.5,.2,0x20242c,3.65,.25,5.1),box(2.4,.03,1.2,ac,0,.02,4.5));
const bn=new THREE.Mesh(new THREE.PlaneGeometry(6,1.1),new THREE.MeshBasicMaterial({map:tex((s.me?'★ ':'')+s.name,'#0b1220')}));bn.position.set(0,2.9,-4.98);G.add(bn);
const rb=new THREE.Mesh(new THREE.PlaneGeometry(5,.8),new THREE.MeshBasicMaterial({map:tex(r?'⭐ '+r.score+'/10 · '+p.name:'—','#16301f','#fff',512,80,34)}));rb.position.set(0,2.05,-4.98);G.add(rb);
G.add(box(5,1,1.2,0x3b2f26,0,.5,-3.6),box(5.2,.08,1.4,0xd8d2c8,0,1.04,-3.6),box(.5,.4,.4,0x20242c,1.8,1.28,-3.6));
obst.forEach(o=>{G.add(box(1.4,.9,1.4,0x2a3142,o[0],.45,o[1]));slab(G,p,o[0],.9,o[1],0)});
for(const y of[1.2,1.9]){G.add(box(.5,.06,6,0x6b4a2f,-5.8,y,0));for(let k=0;k<5;k++)slab(G,p,-5.8,y,-2.4+k*1.2,Math.PI/2)}
const L=new THREE.PointLight(0xfff1dd,70,22,1.6);L.position.set(0,3.2,0);G.add(L);G.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});G.position.set(ixOf(s.id),0,0);return G}
function fade(cb){let f=document.getElementById('cfade');if(!f){f=document.createElement('div');f.id='cfade';f.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .25s;z-index:50';document.body.appendChild(f)}f.style.opacity=1;setTimeout(()=>{cb();f.style.opacity=0},260)}
g.cityEnter=id=>{const o=shops[id];if(!o||inside)return;inside={ix:ixOf(o.s.id),s:o.s,ret:[o.dx+o.fx*1.8,o.dz+o.fz*1.8],fx:o.fx,fz:o.fz,busy:1};fade(()=>{inside.g=interior(o.s);sc.add(inside.g);P.x=inside.ix;P.z=3;P.a=Math.PI;inside.busy=0;sc.background=new THREE.Color(0x161b26);sc.fog=null;cam.position.set(inside.ix,9,11);near=undefined;g.CITY_IN=o.s.id})};
g.cityExit=()=>{if(!inside||inside.busy)return;inside.busy=1;fade(()=>{sc.remove(inside.g);P.x=inside.ret[0];P.z=inside.ret[1];P.a=Math.atan2(inside.fx,inside.fz);cam.position.set(P.x,15,P.z+17);sc.background=new THREE.Color(sky);sc.fog=fogC;inside=null;near=undefined;g.CITY_IN=null})};
// ماشین‌ها
const cars=[],cl=[0xd93a3a,0x3a7bd9,0xe8c13a,0xf2f2f2,0x2a2a2a,0x3dbb6b,0xff8a3d,0x8a5cd9,0x30b8c4];
for(let k=0;k<9;k++){const c=car(cl[k]),i=(k*2)%5,j=(k*3+1)%5;sc.add(c);cars.push({m:c,i,j,ti:i,tj:j,t:1,pi:-1,pj:-1,off:new THREE.Vector3(),sp:.4+Math.random()*.15})}
const nb=(i,j)=>[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>a>=0&&b>=0&&a<5&&b<5);
cars.forEach(c=>{const o=nb(c.i,c.j)[0];c.ti=o[0];c.tj=o[1];c.t=Math.random()});
g.cityCustomer=id=>{if(inside){if(inside.s.id==id&&!inside.busy){const n=human(new THREE.Color().setHSL(Math.random(),.55,.5));const ix=inside.ix;n.position.set(ix+(Math.random()-.5),0,5.6);sc.add(n);npc.push({m:n,ix,tx:ix+(Math.random()-.5)*3,tz:-2.1,w:0,inn:1,sp:1.6})}return}const s=shops[id];if(!s)return;const n=human(new THREE.Color().setHSL(Math.random(),.55,.5)),l=Math.random()<.5?1:-1,d=18+Math.random()*14;n.position.set(s.dx+s.fx*12+(-s.fz)*l*d,0,s.dz+s.fz*12+s.fx*l*d);sc.add(n);npc.push({m:n,tx:s.dx,tz:s.dz,w:0})};
const drive={v:0,send:0};let pm=null;
const curMine=()=>{const me=typeof MY!=='undefined'?MY:null;for(const c of Object.values(netCars)){if(c.del)continue;const i=c.seats.indexOf(me);if(i>=0&&me!=null)return{c,i}}return null};
const carOK=(x,z,a)=>{const fx=Math.sin(a),fz=Math.cos(a),rx=-Math.cos(a),rz=Math.sin(a);for(const f of[-2,2])for(const q of[-.9,.9]){const px=x+fx*f+rx*q,pz=z+fz*f+rz*q;if(!C.walk(hm,px/K,pz/K,.01)||shopHit(px,pz,0))return false}return true};
g.cityCar=()=>{if(inside||typeof sock==='undefined'||!sock)return;const m=curMine();if(m){if(m.i===0&&Math.abs(drive.v)>4)return;sock.emit('car_exit')}else{let b=null,bd=6;Object.values(netCars).forEach(c=>{const d=Math.hypot(c.x-P.x,c.z-P.z);if(d<bd){bd=d;b=c}});if(b)sock.emit('car_enter',{id:b.id})}};
let near,lastEl,last=performance.now(),tm=0,sent=[9e9,9e9],lsend=0,hud=0;
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});
function loop(){requestAnimationFrame(loop);const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;tm+=dt;sync();const mine=curMine();
let ix=pad.x,iz=pad.z;if(keys.a||keys.arrowleft)ix--;if(keys.d||keys.arrowright)ix++;if(keys.w||keys.arrowup)iz--;if(keys.s||keys.arrowdown)iz++;
const act=typeof scr!=='undefined'&&scr==='city',l=Math.hypot(ix,iz),mv=act&&l>0&&!mine;
if(mv){const sp=(keys.shift?10:6)*dt,vx=ix/l*sp,vz=iz/l*sp;if(inside){if(!inside.busy){if(okIn(P.x+vx,P.z))P.x+=vx;if(okIn(P.x,P.z+vz))P.z+=vz}}else{if(C.walk(hm,(P.x+vx)/K,P.z/K,.04)&&!shopHit(P.x+vx,P.z,.3))P.x+=vx;if(C.walk(hm,P.x/K,(P.z+vz)/K,.04)&&!shopHit(P.x,P.z+vz,.3))P.z+=vz}P.a=Math.atan2(vx,vz)}
if(mine&&!pm){P.x=mine.c.x;P.z=mine.c.z;drive.v=0}
if(!mine&&pm){const c=pm.c,rx=-Math.cos(c.a)*3.4,rz=Math.sin(c.a)*3.4,okp=(x,z)=>C.walk(hm,x/K,z/K,.04)&&!shopHit(x,z,.4);let ex=c.x+rx,ez=c.z+rz;if(!okp(ex,ez)){ex=c.x-rx;ez=c.z-rz;if(!okp(ex,ez)){ex=c.x;ez=c.z}}P.x=ex;P.z=ez;drive.v=0}
pm=mine;me.visible=!mine;
if(mine&&mine.i===0){const c=mine.c,th=act?-iz:0,st=act?ix:0;drive.v+=(th>0?th*12:th<0?(drive.v>0?th*22:th*8):0)*dt;if(!th)drive.v*=Math.exp(-1.4*dt);if(keys[' '])drive.v*=Math.exp(-5*dt);drive.v=Math.max(-7,Math.min(22,drive.v));
const na=c.a-st*1.8*Math.max(-1,Math.min(1,drive.v/6))*dt,nx=c.x+Math.sin(na)*drive.v*dt,nz=c.z+Math.cos(na)*drive.v*dt;if(carOK(nx,nz,na)){c.a=na;c.x=nx;c.z=nz}else drive.v*=-.25;c.tx=c.x;c.tz=c.z;c.ta=c.a;P.x=c.x;P.z=c.z;
if(now-drive.send>90&&typeof sock!=='undefined'&&sock){drive.send=now;sock.emit('car_state',{x:c.x,z:c.z,a:c.a})}}else if(mine){P.x=mine.c.x;P.z=mine.c.z}
Object.values(netCars).forEach(c=>{if(c.del){if(c.m)sc.remove(c.m);delete netCars[c.id];return}if(!c.m){c.m=car(c.color==null?0x3a7bd9:c.color);sc.add(c.m)}
if(!c.tg){const o=OB.find(o=>o.id===c.id);if(o){c.m.add(tag(o.n));c.tg=1}}
if(!(mine&&mine.c===c&&mine.i===0)){const k=Math.min(1,dt*10);if(Math.hypot(c.tx-c.x,c.tz-c.z)>30){c.x=c.tx;c.z=c.tz}else{c.x+=(c.tx-c.x)*k;c.z+=(c.tz-c.z)*k}let q=c.ta-c.a;q=Math.atan2(Math.sin(q),Math.cos(q));c.a+=q*k}
c.m.position.set(c.x,0,c.z);c.m.rotation.y=c.a});
me.position.set(P.x,0,P.z);let da=P.a-me.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));me.rotation.y+=da*Math.min(1,dt*12);swing(me,tm,mv);
if(now-lsend>150&&(Math.abs(P.x-sent[0])>.05||Math.abs(P.z-sent[1])>.05)){lsend=now;sent=[P.x,P.z];if(typeof sock!=='undefined'&&sock&&typeof OS!=='undefined'&&OS==='on')sock.emit('walk',{x:P.x,z:P.z})}
// بقیه‌ی بازیکن‌ها
OB.filter(x=>x.id!==MY&&x.on).forEach(x=>{if(!av[x.id]){const a=human(0xff9f43);a.add(tag(x.n));a.lerp=1;a.tx=x.x||0;a.tz=x.z||0;a.position.set(a.tx,0,a.tz);sc.add(a);av[x.id]=a}});
Object.keys(av).forEach(id=>{const a=av[id];if(!OB.some(x=>x.id==id&&x.on)){sc.remove(a);delete av[id];return}const dx=a.tx-a.position.x,dz=a.tz-a.position.z,d=Math.hypot(dx,dz);a.visible=!Object.values(netCars).some(c=>c.seats.some(v=>v==id));if(d>40){a.position.x=a.tx;a.position.z=a.tz}else{a.position.x+=dx*Math.min(1,dt*8);a.position.z+=dz*Math.min(1,dt*8)}if(d>.15)a.rotation.y=Math.atan2(dx,dz);swing(a,tm,d>.15)});
// مشتری‌ها
npc.forEach(n=>{const dx=n.tx-n.m.position.x,dz=n.tz-n.m.position.z,d=Math.hypot(dx,dz);if(d>.5){n.m.position.x+=dx/d*(n.sp||2.2)*dt;n.m.position.z+=dz/d*(n.sp||2.2)*dt;n.m.rotation.y=Math.atan2(dx,dz);swing(n.m,tm,1)}else{n.w+=dt;if(n.w>.8){if(n.inn&&!n.back){n.back=1;n.tx=n.ix;n.tz=5.8;n.w=0}else{sc.remove(n.m);n.dead=1}}}});for(let i=npc.length;i--;)if(npc[i].dead)npc.splice(i,1);
// ماشین‌ها روی خیابان‌ها، سمت راست، با توقف جلوی آدم
cars.forEach(c=>{const ax=XL[c.i]*K,az=ZL[c.j]*K,bx=XL[c.ti]*K,bz=ZL[c.tj]*K,len=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/len,dz=(bz-az)/len,rx=-dz*3.2,rz=dx*3.2;
c.off.x+=(rx-c.off.x)*Math.min(1,dt*3);c.off.z+=(rz-c.off.z)*Math.min(1,dt*3);const px=ax+(bx-ax)*c.t+c.off.x,pz=az+(bz-az)*c.t+c.off.z;
const blk=Math.hypot(px+dx*5-P.x,pz+dz*5-P.z)<4||Object.values(netCars).some(n=>Math.hypot(px+dx*6-n.x,pz+dz*6-n.z)<5.5);if(!blk){c.t+=c.sp*K*dt/len*1.0*(len>0?1:0)}
if(c.t>=1){const o=nb(c.ti,c.tj),f=o.filter(([a,b])=>!(a===c.i&&b===c.j)),pick=(f.length?f:o)[(Math.random()*(f.length||o.length))|0];c.i=c.ti;c.j=c.tj;c.ti=pick[0];c.tj=pick[1];c.t=0}
c.m.position.set(px,0,pz);let a=Math.atan2(dx,dz)-c.m.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));c.m.rotation.y+=a*Math.min(1,dt*5)});
// نزدیک مغازه + HUD
const hel=document.getElementById('mallnear');if(hel!==lastEl){lastEl=hel;near=undefined}
let n=null;if(inside){if(Math.hypot(P.x-inside.ix,P.z+1)<4.8)n=inside.s;if(P.z>5.4)g.cityExit()}else Object.values(shops).forEach(o=>{if(Math.hypot(o.dx-P.x,o.dz-P.z)<5)n=o.s});
if(keys.e){keys.e=0;if(!inside&&n&&act&&!mine)g.cityEnter(n.id)}
if(keys.f){keys.f=0;if(act)g.cityCar()}
const cb=document.getElementById('carbtn');if(cb){let nc=false;if(!inside&&!mine)for(const c of Object.values(netCars))if(Math.hypot(c.x-P.x,c.z-P.z)<6){nc=true;break}cb.style.display=(mine||nc)&&!inside?'':'none';if(mine)cb.textContent='🚗 '+t('carOut')+' · '+mine.c.seats.filter(v=>v!=null).length+'/4';else cb.textContent='🚗 '+t('carIn')}
if(hel&&((n&&n.id)!==(near&&near.id)||near===undefined)){near=n;if(typeof mallNear==='function')mallNear(n)}
const eb=document.getElementById('exitbtn');if(eb)eb.style.display=inside?'':'none';
if(now-hud>500){hud=now;const h=document.getElementById('hudcash');if(h&&typeof M==='function'&&typeof S!=='undefined')h.textContent=M(S.cash)}
// دوربین و سایه دنبال بازیکن
const cz=inside?8:mine?22:17;cam.position.x+=(P.x-cam.position.x)*Math.min(1,dt*6);cam.position.z+=(P.z+cz-cam.position.z)*Math.min(1,dt*6);cam.position.y=inside?9:mine?19:15;cam.lookAt(cam.position.x,1,cam.position.z-cz);
sun.position.set(P.x+60,90,P.z+40);sun.target.position.set(P.x,0,P.z);R.render(sc,cam)}
cam.position.set(0,15,17);loop()}
g.startCity=startCity;
})(window);
