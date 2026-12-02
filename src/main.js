import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { io } from 'socket.io-client';
import './style.css';

const $ = (s)=>document.querySelector(s);
const toast=(s)=>{const t=$('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2400)};
const socket=io();

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bc7df);
scene.fog=new THREE.Fog(0x9bc7df,180,430);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,900);
const isMobile=matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const renderer=new THREE.WebGLRenderer({antialias:!isMobile, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,isMobile?1.2:1.65));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.22;
renderer.shadowMap.enabled=!isMobile;
renderer.shadowMap.type=THREE.PCFShadowMap;
$('#game').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf5ff,0x66705c,2.8));
scene.add(new THREE.AmbientLight(0xffffff,0.65));
const sun=new THREE.DirectionalLight(0xffffff,3.0);
sun.position.set(80,120,55);sun.castShadow=!isMobile;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-180;sun.shadow.camera.right=180;
sun.shadow.camera.top=180;sun.shadow.camera.bottom=-180;
scene.add(sun);

const ground=new THREE.Mesh(new THREE.PlaneGeometry(340,340),new THREE.MeshStandardMaterial({color:0x667d62,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.08;ground.receiveShadow=true;scene.add(ground);

const loader=new GLTFLoader();let city=null,zamyad=null;
function setShadows(root){
  root.traverse(o=>{
    if(!o.isMesh)return;
    o.castShadow=!isMobile;
    o.receiveShadow=!isMobile;
    const mats=Array.isArray(o.material)?o.material:[o.material];
    for(const material of mats){
      if(!material)continue;
      if(material.map){material.map.colorSpace=THREE.SRGBColorSpace;material.map.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),isMobile?2:8);material.map.needsUpdate=true;}
      if(material.color && material.color.r+material.color.g+material.color.b<0.08)material.color.setRGB(1,1,1);
      material.needsUpdate=true;
    }
    if(o.geometry && o.geometry.attributes.position && !o.geometry.attributes.normal)o.geometry.computeVertexNormals();
  });
}
loader.load('/assets/city.glb',g=>{
  city=g.scene;
  city.scale.setScalar(10);
  city.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(city);
  const center=bounds.getCenter(new THREE.Vector3());
  city.position.x-=center.x;city.position.z-=center.z;city.position.y-=bounds.min.y;
  setShadows(city);
  city.traverse(o=>{if(o.isMesh){o.frustumCulled=true;o.castShadow=false;o.receiveShadow=false;}});
  scene.add(city);
  toast('بافت‌ها و نورپردازی شهر بارگذاری شد');
},undefined,e=>console.warn('City model failed',e));
loader.load('/assets/zamyad.glb',g=>{
  zamyad=g.scene;
  zamyad.scale.setScalar(.68);
  setShadows(zamyad);
  // Replace any temporary gift-car meshes created before the model finished loading.
  for(const c of cars.values())if(c.kind==='zamyad'){
    const old=c.mesh;const fresh=makeCarMesh('zamyad',c.color);
    fresh.position.set(c.x,0,c.z);fresh.rotation.y=c.yaw||0;scene.add(fresh);
    if(old)scene.remove(old);c.mesh=fresh;
  }
},undefined,e=>console.warn('Zamyad model failed',e));

// Expand the supplied map into a proper city-sized playable district.
function mat(color,roughness=.9){return new THREE.MeshStandardMaterial({color,roughness})}
const roadMat=mat(0x30363c),sideMat=mat(0x9a9b91),lineMat=mat(0xe8dfb2),buildingMats=[0xb8a995,0xc3b7a4,0x8e9ba1,0xd1c4ad,0x9b9a91].map(c=>mat(c));
function block(w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function addOuterCity(){
  // Broad connecting avenues and sidewalks around the imported central city.
  for(const p of [-145,-100,100,145]){
    block(340,.12,13,roadMat,p,.015,0);
    block(340,.16,2.2,sideMat,p,.11,-8);
    block(340,.16,2.2,sideMat,p,.11,8);
    block(13,.12,340,roadMat,0,.02,p);
    block(2.2,.16,340,sideMat,-8,.11,p);
    block(2.2,.16,340,sideMat,8,.11,p);
  }
  // Broken lane markings on the main avenues.
  for(const p of [-145,-100,100,145]){
    for(let n=-16;n<=16;n++){
      block(1.1,.025,0.22,lineMat,p,.09,n*9);
      block(.22,.025,1.1,lineMat,n*9,.09,p);
    }
  }
  // Four outer neighborhoods with varied building footprints and heights.
  let seed=8127;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for(const sx of [-1,1])for(const sz of [-1,1]){
    for(let ix=0;ix<4;ix++)for(let iz=0;iz<4;iz++){
      const x=sx*(112+ix*8.5),z=sz*(112+iz*8.5);
      const w=5+rnd()*3.5,d=5+rnd()*3.5,h=7+rnd()*23;
      const b=block(w,h,d,buildingMats[Math.floor(rnd()*buildingMats.length)],x,h/2,z);
      // Simple contrasting roof cap and rows of windows on the street-facing side.
      block(w+.25,.35,d+.25,mat(0x59636a),x,h+.15,z);
      const winMat=mat(0x527080,.35);
      for(let row=1;row<Math.floor(h/3);row++){
        for(let col=0;col<2;col++){
          block(.85,1.05,.06,winMat,x+(col?1:-1),row*2.6,z-sz*(d/2+.035));
        }
      }
    }
  }
  // Street trees at selected corners.
  const trunk=mat(0x70503a),leaf=mat(0x39734b);
  for(const x of [-92,-54,54,92])for(const z of [-92,-54,54,92]){
    if(Math.abs(x)<90&&Math.abs(z)<90)continue;
    const t=new THREE.Mesh(new THREE.CylinderGeometry(.28,.38,2.2,7),trunk);t.position.set(x,1.1,z);t.castShadow=true;scene.add(t);
    const crown=new THREE.Mesh(new THREE.SphereGeometry(1.7,8,7),leaf);crown.position.set(x,3,z);crown.castShadow=true;scene.add(crown);
  }
}
addOuterCity();

const keys={};
document.addEventListener('keydown',e=>{
  const tag=(e.target?.tagName||'').toLowerCase();
  if(tag==='input'||tag==='textarea')return;
  keys[e.key.toLowerCase()]=true;
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault();
  if(e.key.toLowerCase()==='e')interact();
  if(e.key==='Escape'){closePhone();if(document.pointerLockElement)document.exitPointerLock();}
});
document.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
window.addEventListener('blur',()=>{for(const k of Object.keys(keys))keys[k]=false;});
let player={id:null,name:'Player',x:0,z:0,yaw:0,carId:null,seat:null};
let myCar=null;const remotePlayers=new Map(),cars=new Map(),remoteMeshes=new Map();
let cameraYaw=0,cameraPitch=.22,cameraDistance=9,mouseDown=false;
renderer.domElement.addEventListener('click',()=>{
  if(isMobile||!$('#phone').classList.contains('hidden'))return;
  if(document.pointerLockElement!==renderer.domElement&&renderer.domElement.requestPointerLock)renderer.domElement.requestPointerLock();
});
renderer.domElement.addEventListener('mousedown',e=>{if(e.button===2)return;mouseDown=true;});
window.addEventListener('mouseup',()=>mouseDown=false);
window.addEventListener('mousemove',e=>{
  if(document.pointerLockElement===renderer.domElement){cameraYaw-=e.movementX*.0032;cameraPitch=Math.max(-.3,Math.min(.8,cameraPitch+e.movementY*.0025));}
  else if(mouseDown&&$('#phone').classList.contains('hidden')){cameraYaw-=e.movementX*.004;cameraPitch=Math.max(-.3,Math.min(.8,cameraPitch+e.movementY*.0025));}
});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
renderer.domElement.addEventListener('wheel',e=>{cameraDistance=Math.max(5,Math.min(20,cameraDistance+e.deltaY*.008));},{passive:true});

// Mobile virtual joystick + action button. Camera is controlled by swiping the right side.
const touchUI=document.createElement('div');
touchUI.id='mobile-controls';
touchUI.innerHTML=`<div id="move-stick"><div id="stick-knob"></div></div><div id="look-hint">برای چرخاندن دوربین، سمت راست را بکش</div><button id="touch-action" type="button">E<br><small>سوار / پیاده</small></button>`;
$('#hud').appendChild(touchUI);
const stick=$('#move-stick'),knob=$('#stick-knob'),actionButton=$('#touch-action');
const virtual={x:0,y:0};let stickPointer=null,lookPointer=null,lastLookX=0,lastLookY=0;
function resetStick(){virtual.x=0;virtual.y=0;stickPointer=null;knob.style.transform='translate(-50%,-50%)';}
stick.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e);});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer){e.preventDefault();moveStick(e);}});
stick.addEventListener('pointerup',e=>{if(e.pointerId===stickPointer)resetStick();});
stick.addEventListener('pointercancel',resetStick);
function moveStick(e){
  const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;const max=r.width*.34,len=Math.hypot(dx,dy);
  if(len>max){dx=dx/len*max;dy=dy/len*max;}
  virtual.x=dx/max;virtual.y=dy/max;knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;
}
actionButton.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();interact();});
renderer.domElement.addEventListener('pointerdown',e=>{
  if(!isMobile||e.pointerType!=='touch'||e.clientX<innerWidth*.42)return;
  lookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(e.pointerId!==lookPointer)return;
  const dx=e.clientX-lastLookX,dy=e.clientY-lastLookY;lastLookX=e.clientX;lastLookY=e.clientY;
  cameraYaw-=dx*.006;cameraPitch=Math.max(-.3,Math.min(.8,cameraPitch+dy*.004));
});
const endLook=e=>{if(e.pointerId===lookPointer)lookPointer=null;};
renderer.domElement.addEventListener('pointerup',endLook);
renderer.domElement.addEventListener('pointercancel',endLook);

function makeCarMesh(kind='sports',color=0x26a6e8){
  if(kind==='zamyad'&&zamyad){const m=zameClone();return m;}
  const group=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(kind==='van'?1.9:1.75,.48,kind==='van'?3.4:3.1),new THREE.MeshStandardMaterial({color,metalness:.55,roughness:.35}));
  body.position.y=.62;body.castShadow=true;group.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.42,.62,1.45),new THREE.MeshStandardMaterial({color:0x172b3b,metalness:.2,roughness:.22}));
  cabin.position.set(0,1.12,-.1);group.add(cabin);
  for(const x of [-.9,.9])for(const z of [-1.05,1.05]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.2,16),new THREE.MeshStandardMaterial({color:0x101318,roughness:.9}));w.rotation.z=Math.PI/2;w.position.set(x,.35,z);group.add(w)}
  return group;
}
function zameClone(){return zamyad.clone(true)}
function addCar(data){if(cars.has(data.id))return cars.get(data.id);const kind=data.kind||'sports';const mesh=makeCarMesh(kind,data.color);mesh.position.set(data.x||0,0,data.z||0);mesh.rotation.y=data.yaw||0;scene.add(mesh);const c={...data,mesh,driver:null,passenger:null};cars.set(data.id,c);return c;}
function makePlayer(color=0x243b53){const g=new THREE.Group();const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.65,4,8),new THREE.MeshStandardMaterial({color}));torso.position.y=.85;torso.castShadow=true;g.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),new THREE.MeshStandardMaterial({color:0xe6b995}));head.position.y=1.48;g.add(head);return g;}
const avatar=makePlayer(0x36d5a5);scene.add(avatar);
function renderRemote(p){let m=remoteMeshes.get(p.id);if(!m){m=makePlayer(p.color||0x638bd9);scene.add(m);remoteMeshes.set(p.id,m)}m.position.set(p.x,p.carId?-.2:0,p.z);m.rotation.y=p.yaw||0;m.visible=!p.carId;}
function updateRemoteCar(c){if(!c.mesh)c.mesh=makeCarMesh(c.kind,c.color);c.mesh.position.set(c.x,0,c.z);c.mesh.rotation.y=c.yaw||0;}
function interact(){if(!player.id)return;if(player.carId){socket.emit('leave-car');return}let nearest=null,dist=5;for(const c of cars.values()){const d=Math.hypot(c.x-player.x,c.z-player.z);if(d<dist){dist=d;nearest=c}}if(nearest){socket.emit('enter-car',{carId:nearest.id});return}toast('به یک ماشین نزدیک شو تا سوار بشی')}
function updateMovement(dt){
  if(!player.id)return;
  avatar.visible=!player.carId;
  const forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-virtual.y;
  const side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+virtual.x;
  if(player.carId){
    if(player.seat==='driver'){const c=cars.get(player.carId);if(c){c.yaw-=side*dt*1.65;const speed=forward*dt*12;c.x+=Math.sin(c.yaw)*speed;c.z+=Math.cos(c.yaw)*speed;networkTick+=dt;if(networkTick>=.09){socket.emit('drive',{x:c.x,z:c.z,yaw:c.yaw});networkTick=0;}}}
  }else if(forward||side){
    const len=Math.hypot(forward,side)||1;
    const f=forward/len,s=side/len,speed=dt*7;
    const dx=Math.sin(cameraYaw)*f+Math.cos(cameraYaw)*s;
    const dz=Math.cos(cameraYaw)*f-Math.sin(cameraYaw)*s;
    player.x+=dx*speed;player.z+=dz*speed;
    player.yaw=Math.atan2(dx,dz);avatar.position.set(player.x,0,player.z);avatar.rotation.y=player.yaw;
    networkTick+=dt;if(networkTick>=.09){socket.emit('move',{x:player.x,z:player.z,yaw:player.yaw});networkTick=0;}
  }
}
let last=performance.now(),networkTick=0;
function animate(now){
  requestAnimationFrame(animate);
  const dt=Math.min((now-last)/1000,.05);last=now;updateMovement(dt);
  let target;
  if(player.carId){const c=cars.get(player.carId);if(c)target=new THREE.Vector3(c.x,1,c.z)}
  else target=avatar.position.clone();
  if(target){
    const horizontal=Math.cos(cameraPitch)*cameraDistance;
    const behind=new THREE.Vector3(Math.sin(cameraYaw)*horizontal,3.2+Math.sin(cameraPitch)*cameraDistance,Math.cos(cameraYaw)*horizontal);
    camera.position.lerp(target.clone().add(behind),.12);
    camera.lookAt(target.x,target.y+1.15,target.z);
  }
  for(const c of cars.values())if(c.mesh){c.mesh.position.set(c.x,0,c.z);c.mesh.rotation.y=c.yaw||0}
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,isMobile?1.2:1.65));
  renderer.setSize(innerWidth,innerHeight);
});
// Phone and persistent profile
const deviceKey='owl-device-id';let deviceId=localStorage.getItem(deviceKey);if(!deviceId){deviceId=crypto.randomUUID();localStorage.setItem(deviceKey,deviceId)}let profile=null;let posts=[];let contacts=[];let currentApp='';
$('#join-button').onclick=()=>{player.name=$('#player-name').value.trim()||'Player';socket.emit('join',{deviceId,name:player.name})};
socket.on('welcome',data=>{profile=data.profile;player.id=data.player.id;player.name=data.player.name;player.x=data.player.x;player.z=data.player.z;avatar.position.set(player.x,0,player.z);const c=addCar(data.car);myCar=c;$('#phone-model').textContent=`${profile.model} · ${profile.storage} · شماره: ${profile.phone}`;$('#join-modal').classList.add('hidden');toast(`خوش اومدی ${player.name}! ماشین هدیه‌ات آماده است.`);refreshSocial()});
socket.on('state',s=>{for(const p of s.players){if(p.id!==player.id){remotePlayers.set(p.id,p);renderRemote(p)}}for(const c of s.cars)addCar(c);$('#online').textContent=`آنلاین: ${s.players.length}`});
socket.on('player-joined',p=>{remotePlayers.set(p.id,p);renderRemote(p)});socket.on('player-left',id=>{remotePlayers.delete(id);const m=remoteMeshes.get(id);if(m){scene.remove(m);remoteMeshes.delete(id)}});socket.on('player-moved',p=>{remotePlayers.set(p.id,p);renderRemote(p)});socket.on('car-updated',c=>{const old=cars.get(c.id)||addCar(c);Object.assign(old,c);updateRemoteCar(old)});socket.on('car-entered',d=>{const c=cars.get(d.carId);if(c){c.driver=d.driver;c.passenger=d.passenger}if(d.playerId===player.id){player.carId=d.carId;player.seat=d.seat;toast(d.seat==='driver'?'راننده شدی!':'به‌عنوان سرنشین سوار شدی.')}});socket.on('car-left',d=>{if(d.playerId===player.id){player.carId=null;player.seat=null;toast('از ماشین پیاده شدی')}});socket.on('error-message',toast);socket.on('social-data',d=>{posts=d.posts;contacts=d.contacts;});
function openPhone(){if(!profile)return toast('اول وارد بازی شو');$('#phone').classList.remove('hidden');$('#phone-home').classList.remove('hidden');$('#app-screen').classList.add('hidden')};function closePhone(){$('#phone').classList.add('hidden')};$('#phone-toggle').onclick=openPhone;$('#phone-close').onclick=closePhone;
document.querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>openApp(b.dataset.app));$('#app-back').onclick=()=>{$('#app-screen').classList.add('hidden');$('#phone-home').classList.remove('hidden')};
function appHeader(title){$('#phone-home').classList.add('hidden');$('#app-screen').classList.remove('hidden');$('#app-title').textContent=title;$('#app-content').innerHTML=''}
function refreshSocial(){socket.emit('social-refresh')}
function openApp(app){currentApp=app;const content=$('#app-content');if(app==='instagram'){appHeader('Instagram');renderInstagram()}else if(app==='imessage'){appHeader('iMessage');renderMessages()}else if(app==='store'){appHeader('App Store');content.innerHTML=`<div class="app-card"><b>برنامه‌های پیشنهادی</b><p>Instagram <span class="pill">20 MB</span></p><button data-install="instagram">${profile?.installed?.includes('instagram')?'نصب شده':'باز کردن / دانلود'}</button><p>iMessage <span class="pill">10 MB</span></p><button data-install="imessage">${profile?.installed?.includes('imessage')?'نصب شده':'باز کردن / دانلود'}</button></div><div class="muted">فروشگاه برنامه‌های شهر شما</div>`;content.querySelectorAll('[data-install]').forEach(b=>b.onclick=()=>{socket.emit('install-app',b.dataset.install);toast('برنامه نصب شد');setTimeout(()=>openApp(b.dataset.install),250)})}else if(app==='settings'){appHeader('تنظیمات');content.innerHTML=`<div class="app-card"><b>${profile.model}</b><p>حافظه: ${profile.storage}</p><p>شماره تلفن: ${profile.phone}</p><p>برنامه‌های نصب‌شده: ${profile.installed.join('، ')||'هیچ‌کدام'}</p></div>`}else if(app==='search'){appHeader('جستجو');content.innerHTML=`<div class="app-card"><b>جستجوی وب</b><input id="web-query" placeholder="چی می‌خوای پیدا کنی؟"><button id="web-search">جستجو</button><div id="web-results" class="muted">جستجوی داخل دنیای بازی</div></div>`;$('#web-search').onclick=()=>{$('#web-results').textContent=`نتیجه‌ای برای «${$('#web-query').value}» در موتور جستجوی آزمایشی بازی پیدا نشد.`}}}
function renderInstagram(){const c=$('#app-content');c.innerHTML=`<div class="app-card"><b>استوری جدید</b><input id="story-text" placeholder="چی تو ذهنته؟"><button id="story-send">انتشار استوری</button></div><div class="app-card"><b>پست جدید</b><textarea id="post-text" rows="2" placeholder="چی می‌خوای با بقیه به اشتراک بذاری؟"></textarea><button id="post-send">انتشار پست</button></div><div id="feed"></div>`;$('#story-send').onclick=()=>{const text=$('#story-text').value.trim();if(text){socket.emit('story-create',{text});$('#story-text').value='';toast('استوری منتشر شد')}};$('#post-send').onclick=()=>{const text=$('#post-text').value.trim();if(text){socket.emit('post-create',{text});$('#post-text').value='';toast('پست منتشر شد')}};drawFeed()}
function drawFeed(){const feed=$('#feed');if(!feed)return;feed.innerHTML=posts.map(p=>`<div class="post"><strong>${escapeHtml(p.name)} <span class="pill">${p.story?'استوری':'پست'}</span></strong><div>${escapeHtml(p.text)}</div><div class="post-actions"><button data-like="${p.id}">♥ ${p.likes?.length||0}</button><button data-comment="${p.id}">💬 نظر</button><button data-dm="${p.playerId}">✉ پیام</button></div>${(p.comments||[]).map(x=>`<div class="muted">${escapeHtml(x.name)}: ${escapeHtml(x.text)}</div>`).join('')}</div>`).join('')||'<p class="muted">هنوز پستی وجود ندارد. اولین نفر باش!</p>';feed.querySelectorAll('[data-like]').forEach(b=>b.onclick=()=>socket.emit('post-like',b.dataset.like));feed.querySelectorAll('[data-comment]').forEach(b=>b.onclick=()=>{const t=prompt('نظر شما:');if(t)socket.emit('post-comment',{postId:b.dataset.comment,text:t})});feed.querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{const t=prompt('پیام خصوصی:');if(t)socket.emit('dm-send',{to:b.dataset.dm,text:t})})}
function renderMessages(){const c=$('#app-content');c.innerHTML=`<div class="app-card"><b>شماره اختصاصی تو</b><h2>${profile.phone}</h2><p class="muted">برای پیام دادن، شماره بازیکن را اضافه کن.</p><input id="contact-number" placeholder="شماره تلفن بازیکن"><button id="add-contact">افزودن مخاطب</button></div><div id="contact-list"></div><div id="chat-area"></div>`;$('#add-contact').onclick=()=>{socket.emit('contact-add',$('#contact-number').value.trim());$('#contact-number').value='';toast('درخواست افزودن مخاطب ارسال شد')};drawContacts()}
function drawContacts(){const list=$('#contact-list');if(!list)return;list.innerHTML=contacts.map(c=>`<div class="contact"><span>${escapeHtml(c.name)}<br><small class="muted">${c.phone}</small></span><button data-chat="${c.id}">پیام</button></div>`).join('')||'<p class="muted">مخاطبی نداری؛ شماره بازیکن‌ها را اضافه کن.</p>';list.querySelectorAll('[data-chat]').forEach(b=>b.onclick=()=>{const id=b.dataset.chat;const area=$('#chat-area');area.innerHTML=`<div class="app-card"><b>گفتگو</b><div id="chat-history" class="muted">پیام‌ها در این نمونه اولیه نمایش داده می‌شوند.</div><input id="chat-text" placeholder="پیام..."><button id="chat-send">ارسال</button></div>`;$('#chat-send').onclick=()=>{const text=$('#chat-text').value.trim();if(text){socket.emit('dm-send',{to:id,text});$('#chat-text').value='';$('#chat-history').textContent='پیام ارسال شد.'}}})}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
socket.on('social-updated',d=>{posts=d.posts;contacts=d.contacts;if(currentApp==='instagram')drawFeed();if(currentApp==='imessage')drawContacts()});socket.on('profile-updated',p=>{profile=p;$('#phone-model').textContent=`${p.model} · ${p.storage} · شماره: ${p.phone}`});
