import React,{useEffect,useRef,useState} from 'react';
import{createRoot}from'react-dom/client';
import{io}from'socket.io-client';
import*as THREE from'three';
import './style.css';

const money=n=>new Intl.NumberFormat('fa-IR').format(n)+' تومان';
const models=['iPhone 17 Pro Max','iPhone 17 Pro'];
const parts=[
 {id:'screen',name:'نمایشگر OLED',price:8500000},{id:'battery',name:'باتری',price:3200000},
 {id:'camera',name:'ماژول دوربین',price:6100000},{id:'board',name:'مادربرد',price:12500000},
 {id:'chip',name:'پردازنده',price:9700000},{id:'storage',name:'حافظه داخلی',price:4300000},
 {id:'speaker',name:'اسپیکر',price:1400000},{id:'port',name:'فلت شارژ',price:1100000}
];
function World({onMove,remote}) {
 const mount=useRef(null), keys=useRef({}), player=useRef({x:0,z:0}), remoteMeshes=useRef({});
 useEffect(()=>{
  const el=mount.current, scene=new THREE.Scene(); scene.background=new THREE.Color('#a9c6d4'); scene.fog=new THREE.Fog('#a9c6d4',22,65);
  const camera=new THREE.PerspectiveCamera(60,el.clientWidth/el.clientHeight,.1,150);
  camera.position.set(0,5.2,9); camera.lookAt(0,0,0);
  const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(el.clientWidth,el.clientHeight); renderer.shadowMap.enabled=true; el.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xffffff,0x71808b,2));
  const sun=new THREE.DirectionalLight(0xffffff,2.1);sun.position.set(8,15,7);sun.castShadow=true;scene.add(sun);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:'#647b70'}));floor.rotation.x=-Math.PI/2;floor.position.y=-.04;floor.receiveShadow=true;scene.add(floor);
  const grid=new THREE.GridHelper(40,40,'#b4c7bd','#829b8e');grid.position.y=.005;scene.add(grid);
  const loader=new THREE.ObjectLoader();
  // GLB is loaded with GLTFLoader from Three's examples.
  import('three/examples/jsm/loaders/GLTFLoader.js').then(({GLTFLoader})=>{
   new GLTFLoader().load('/city.glb',g=>{const city=g.scene;city.scale.setScalar(.9);city.position.set(0,0,0);city.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(city);},undefined,()=>{});
  });
  const mat=(c)=>new THREE.MeshStandardMaterial({color:c});
  const shop=new THREE.Group();
  const base=new THREE.Mesh(new THREE.BoxGeometry(3.2,1.8,2.5),mat('#e9edf4'));base.position.set(0,.9,-4);base.castShadow=true;shop.add(base);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(3.35,.18,2.65),mat('#263b59'));roof.position.set(0,1.85,-4);shop.add(roof);
  const sign=new THREE.Mesh(new THREE.BoxGeometry(2.1,.42,.12),mat('#25a7a1'));sign.position.set(0,1.55,-2.72);shop.add(sign);
  const counter=new THREE.Mesh(new THREE.BoxGeometry(2.5,.65,.45),mat('#33465e'));counter.position.set(0,.36,-3.15);shop.add(counter);
  scene.add(shop);
  const avatar=new THREE.Group();
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.65,4,8),mat('#2563eb'));body.position.y=.72;body.castShadow=true;avatar.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),mat('#e6b98d'));head.position.y=1.35;avatar.add(head);scene.add(avatar);
  const clock=new THREE.Clock();let raf;
  function loop(){
   const dt=Math.min(clock.getDelta(),.04),k=keys.current,p=player.current;
   let dx=(k.ArrowRight||k.d?1:0)-(k.ArrowLeft||k.a?1:0),dz=(k.ArrowDown||k.s?1:0)-(k.ArrowUp||k.w?1:0);
   const l=Math.hypot(dx,dz)||1;p.x=THREE.MathUtils.clamp(p.x+dx/l*dt*4,-7.5,7.5);p.z=THREE.MathUtils.clamp(p.z+dz/l*4,-7.5,7.5);
   avatar.position.set(p.x,0,p.z);camera.position.lerp(new THREE.Vector3(p.x,5.2,p.z+8),.08);camera.lookAt(p.x,0.8,p.z-1.2);
   Object.values(remoteMeshes.current).forEach(({mesh,target})=>{mesh.position.lerp(new THREE.Vector3(target.x,0,target.z),.15);});
   renderer.render(scene,camera);raf=requestAnimationFrame(loop);
  }loop();
  const resize=()=>{camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight);};window.addEventListener('resize',resize);
  const down=e=>{keys.current[e.key]=true;};const up=e=>{keys.current[e.key]=false;};window.addEventListener('keydown',down);window.addEventListener('keyup',up);
  const send=setInterval(()=>onMove({...player.current}),150);
  return()=>{cancelAnimationFrame(raf);clearInterval(send);window.removeEventListener('resize',resize);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);renderer.dispose();el.removeChild(renderer.domElement);};
 },[]);
 useEffect(()=>{
  const sceneEl=mount.current; // Remote players are represented by lightweight DOM markers on the minimap.
  remote.forEach(p=>{remoteMeshes.current[p.id]={target:p};});
  Object.keys(remoteMeshes.current).forEach(id=>{if(!remote.some(p=>p.id===id))delete remoteMeshes.current[id];});
 },[remote]);
 return <div className="world" ref={mount}><div className="world-tip">حرکت: WASD یا کلیدهای جهت‌دار</div><div className="shop-tag">📱 فروشگاه موبایل</div></div>;
}
function App(){
 const [tab,setTab]=useState('world'),[cash,setCash]=useState(45000000),[level,setLevel]=useState(1),[stock,setStock]=useState(3),[repair,setRepair]=useState(null);
 const [phone,setPhone]=useState(models[Math.floor(Math.random()*models.length)]),[locked,setLocked]=useState(true),[pin,setPin]=useState(''),[phoneTab,setPhoneTab]=useState('home');
 const [posts,setPosts]=useState([{user:'mobile_world',text:'به شهر موبایل خوش اومدی 📱',likes:24},{user:'tech_daily',text:'امروز وقت ارتقای فروشگاهه!',likes:12}]);
 const [remote,setRemote]=useState([]),[players,setPlayers]=useState(1),[name]=useState('بازیکن'),[notice,setNotice]=useState('به شهر خوش آمدی!');
 const socket=useRef(null);
 useEffect(()=>{const s=io();socket.current=s;s.emit('join',{name});s.on('world:players',p=>{setRemote(p.filter(x=>x.id!==s.id));setPlayers(p.length);});s.on('player:joined',p=>{setRemote(v=>[...v.filter(x=>x.id!==p.id),p]);setPlayers(n=>n+1);});s.on('player:moved',p=>setRemote(v=>v.map(x=>x.id===p.id?p:x)));s.on('player:left',id=>{setRemote(v=>v.filter(x=>x.id!==id));setPlayers(n=>Math.max(1,n-1));});return()=>s.disconnect();},[]);
 const move=pos=>socket.current?.emit('player:move',pos);
 const toast=t=>{setNotice(t);setTimeout(()=>setNotice(''),2400);};
 const buy=()=>{if(cash<12000000)return toast('موجودی کافی نیست');setCash(c=>c-12000000);setStock(s=>s+1);toast('یک گوشی جدید به انبار اضافه شد');};
 const sell=()=>{if(stock<1)return toast('موجودی گوشی تمام شده');setStock(s=>s-1);setCash(c=>c+18500000);toast('گوشی با موفقیت فروخته شد؛ سود ثبت شد');};
 const upgrade=()=>{let cost=level*18000000;if(cash<cost)return toast('برای ارتقا پول کافی نداری');setCash(c=>c-cost);setLevel(l=>l+1);toast('فروشگاه ارتقا پیدا کرد!');};
 const fix=part=>{if(cash<part.price)return toast('پول کافی برای خرید قطعه نداری');setCash(c=>c-part.price);setRepair(part.name);toast(part.name+' نصب شد');};
 const unlock=()=>{if(pin==='0000'){setLocked(false);setPin('');}else{setPin('');toast('رمز اشتباه است');}};
 return <div className="app">
  <header><div className="brand"><span className="brand-icon">📱</span><div><b>موبایل استور</b><small>شبیه‌ساز جهان‌باز</small></div></div><div className="stats"><span>💰 {money(cash)}</span><span>⭐ سطح {level}</span><span>📦 {stock} گوشی</span><span>🟢 {players} آنلاین</span></div></header>
  <main><World onMove={move} remote={remote}/><aside className="sidebar">
   <div className="side-title">پنل مدیریت</div>
   <button className={tab==='world'?'active':''} onClick={()=>setTab('world')}>🌆 شهر و فروشگاه</button>
   <button className={tab==='business'?'active':''} onClick={()=>setTab('business')}>🏪 مدیریت فروشگاه</button>
   <button className={tab==='repair'?'active':''} onClick={()=>setTab('repair')}>🛠 تعمیرگاه و قطعات</button>
   <button className={tab==='phone'?'active':''} onClick={()=>{setTab('phone');setLocked(true);setPin('');}}>📱 گوشی شخصی</button>
   <button className={tab==='players'?'active':''} onClick={()=>setTab('players')}>👥 بازیکنان آنلاین</button>
   <div className="side-foot"><span className="online-dot"></span> اتصال سرور فعال</div>
  </aside><section className="panel">
   {tab==='world'&&<><h2>به شهر خوش آمدی!</h2><p className="muted">در شهر حرکت کن و کسب‌وکارت رو بساز. فروشگاه در مقابل شخصیت تو قرار دارد.</p><div className="mission"><b>🎯 مأموریت روز</b><p>اولین گوشی خودت رو بفروش و سرمایه جمع کن.</p></div><div className="quick-grid"><div><strong>{money(cash)}</strong><small>سرمایه</small></div><div><strong>{stock}</strong><small>موجودی</small></div></div><button className="primary" onClick={()=>setTab('business')}>ورود به مدیریت فروشگاه</button></>}
   {tab==='business'&&<><h2>🏪 مدیریت موبایل‌فروشی</h2><div className="product"><div className="phone-art">📱</div><div><b>{phone}</b><small>مدل انتخاب‌شده برای این بازیکن</small><strong>قیمت خرید: {money(12000000)}</strong></div></div><div className="actions"><button onClick={buy}>خرید برای انبار</button><button className="primary" onClick={sell}>فروش گوشی + سود</button></div><div className="mission"><b>🏬 ارتقای فروشگاه — سطح {level}</b><p>هزینه ارتقا: {money(level*18000000)}</p><button onClick={upgrade}>ارتقای فروشگاه</button></div></>}
   {tab==='repair'&&<><h2>🛠 تعمیرگاه تخصصی</h2><p className="muted">قطعه موردنیاز رو انتخاب کن؛ هزینه از سرمایه کم می‌شه.</p><div className="parts">{parts.map(p=><div className="part" key={p.id}><div><b>{p.name}</b><small>{money(p.price)}</small></div><button onClick={()=>fix(p)}>خرید و نصب</button></div>)}</div>{repair&&<div className="success">آخرین قطعه نصب‌شده: {repair}</div>}</>}
   {tab==='phone'&&<><h2>📱 گوشی شخصی</h2><div className="phone-shell"><div className="phone-screen">{locked?<div className="lock"><div className="lock-time">{new Date().toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})}</div><div className="lock-date">چهارشنبه، ۱۱ آذر</div><div className="pin-dots">{'● '.repeat(pin.length)}{'○ '.repeat(4-pin.length)}</div><input value={pin} maxLength="4" type="password" inputMode="numeric" placeholder="رمز گوشی (0000)" onChange={e=>setPin(e.target.value)}/><button onClick={unlock}>باز کردن قفل</button><small>رمز همه گوشی‌ها: 0000</small></div>:<><div className="phone-status">●●●  Wi-Fi　100%</div><div className="phone-apps"><button onClick={()=>setPhoneTab('social')}>📸<small>InstaLife</small></button><button onClick={()=>setPhoneTab('settings')}>⚙️<small>تنظیمات</small></button><button onClick={()=>setPhoneTab('profile')}>👤<small>پروفایل</small></button></div>{phoneTab==='social'&&<div className="social"><b>InstaLife</b><div className="story">داستان‌ها　 🟣 🟠 🔵</div>{posts.map((p,i)=><div className="post" key={i}><b>@{p.user}</b><p>{p.text}</p><button onClick={()=>setPosts(v=>v.map((x,j)=>j===i?{...x,likes:x.likes+1}:x))}>❤️ {p.likes} پسند</button></div>)}<button onClick={()=>setPosts(v=>[{user:'you',text:'امروز فروشگاه رو توسعه دادم 🚀',likes:0},...v])}>＋ انتشار پست</button></div>}{phoneTab==='settings'&&<div className="phone-settings"><b>تنظیمات گوشی</b><p>مدل: {phone}</p><p>سیستم‌عامل: MobileOS 17.0</p><p>زبان: فارسی</p><p>اعلان‌ها: روشن</p><p>حالت تاریک: فعال</p><button onClick={()=>{setLocked(true);setPhoneTab('home');}}>قفل صفحه</button></div>}{phoneTab==='profile'&&<div className="phone-settings"><b>حساب کاربری</b><p>نام: {name}</p><p>مدل دستگاه: {phone}</p></div>}</>}</div></div><p className="muted center">گوشی شخصی بازیکن • {phone}</p></>}
   {tab==='players'&&<><h2>👥 بازیکنان آنلاین</h2><div className="mission"><b>{players} بازیکن متصل</b><p>حرکت بازیکنان از طریق سرور همگام‌سازی می‌شود.</p></div>{remote.map(p=><div className="part" key={p.id}><b>{p.name}</b><small>موقعیت: {p.x.toFixed(1)}، {p.z.toFixed(1)}</small><span className="online-dot"/></div>)}</>}
  </section></main>
  {notice&&<div className="toast">{notice}</div>}
  <footer>Mobile Store Simulator <span>نسخه آزمایشی 1.0</span></footer>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);