const ex=require('express'),app=ex(),h=require('http').createServer(app),io=require('socket.io')(h,{maxHttpBufferSize:4e5});
app.use(ex.static(__dirname+'/public'));
const U={},S={},B={},C={},N={},posts=[],stories=[],msgs=[];let nid=1,pid=1,worldBoxes=[];
// One server clock keeps shifts and customer visits synchronized for every player.
const worldClockStart=Date.now();
const gameMinutesNow=()=>((480+(Date.now()-worldClockStart)/1000*2)%1440);
const shiftJobs={cafe:{title:'باریستا',x:162,z:138,min:8,max:18,items:['قهوه','کروسان','کاپوچینو']},restaurant:{title:'رستوران',x:138,z:162,min:12,max:25,items:['برگر','پیتزا','نوشیدنی']},phone:{title:'فروشنده موبایل',x:138,z:138,min:25,max:60,items:['قاب گوشی','هدفون','گوشی']},clothes:{title:'فروشنده لباس',x:162,z:162,min:15,max:35,items:['تی‌شرت','کفش','کلاه']}};
const rnd=a=>a[Math.random()*a.length|0],ri=(a,b)=>a+(Math.random()*(b-a+1)|0);
const COL=[0xc0392b,0x2980b9,0x27ae60,0xf1c40f,0x8e44ad,0xecf0f1,0x1c1c1c,0xe67e22];
const gb=()=>{const r=Math.random();return r<.4?128:r<.7?256:r<.9?512:1024};
const list=()=>Object.values(U).map(u=>({id:u.id,name:u.name,on:u.on,car:u.car,seat:u.seat,x:u.x,z:u.z,r:u.r,a:0,ph:u.ph,money:u.money||0}));
const pub=m=>({k:m.k,from:m.from,to:m.to,text:m.text,t:m.t});
const IMG=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
const cl=(s,n)=>String(s||'').slice(0,n);
io.on('connection',s=>{let u;
 const g=f=>(...a)=>u&&f(...a);
 const leave=()=>{if(u.car){const c=C[u.car];if(c){if(c.d===u.id)c.d=null;if(c.p===u.id)c.p=null;c.v=0;c.input=null}u.car=u.seat=null}};
 s.on('join',d=>{const cid=cl(d&&d.cid,40);if(!cid)return;let nw=0;u=U[cid];
  if(!u){nw=1;let name=cl(d.name,14).replace(/[<>&"']/g,'')||'Player';while(Object.values(U).some(x=>x.name===name))name+=ri(0,9);
   const n='+1555'+ri(1000000,9999999),x=ri(-3,3)*60,z=ri(-3,3)*60;
   u=U[cid]={id:nid++,name,model:rnd(['iPhone 17 Pro','iPhone 17 Pro Max']),gb:gb(),num:n,apps:[],x:x+3,z:z+10,r:0,on:0,car:null,seat:null,money:100,drivePay:0};
   N[n]=u;C['c'+u.id]={id:'c'+u.id,x:x,z:z+13,r:0,v:0,st:0,color:rnd(COL),d:null,p:null}}
  u.on=1;u.ph=false;S[u.id]=s;B[u.id]=u;
  s.emit('init',{me:u,cars:C,pl:list(),posts,stories,msgs:msgs.filter(m=>m.f===u.id||m.tc===u.id).map(pub),isNew:nw,gameMinutes:gameMinutesNow()});
  io.emit('pl',list());io.emit('cars',C)});
 s.on('enter',g(id=>{const c=C[id];if(!c||u.car)return;if(!c.d){c.d=u.id;u.seat='d'}else if(!c.p){c.p=u.id;u.seat='p'}else return;u.car=id;io.emit('cars',C);io.emit('pl',list())}));
 s.on('world',g(a=>{if(!Array.isArray(a))return;worldBoxes=a.slice(0,600).filter(b=>b&&[b.x,b.z,b.hw,b.hd].every(v=>Number.isFinite(+v))).map(b=>({x:+b.x,z:+b.z,hw:Math.max(0,Math.min(40,+b.hw)),hd:Math.max(0,Math.min(40,+b.hd))}))}));
 s.on('ph',g(v=>{u.ph=!!v;s.broadcast.emit('ph',{id:u.id,v:u.ph})}));
 s.on('exit',g(d=>{if(!u.car)return;const c=C[u.car];if(+d.x===d.x&&+d.z===d.z){u.x=d.x;u.z=d.z}leave();io.emit('cars',C);io.emit('pl',list())}));
 s.on('mv',g(d=>{if(u.car)return;Object.assign(u,{x:+d.x||0,z:+d.z||0,r:+d.r||0});s.broadcast.emit('mv',{id:u.id,x:u.x,z:u.z,r:u.r,a:+d.a||0})}));
 s.on('c1',g(d=>{const c=C[u.car];if(!c||c.d!==u.id)return;
  c.input={f:!!d.f,b:!!d.b,steer:Math.max(-1,Math.min(1,+d.steer||0)),brake:!!d.brake};
 }));

 const mk=(arr,max)=>g(d=>{let img=d.img;if(!(typeof img==='string'&&img.length<250000&&IMG.test(img)))img=null;
  arr.unshift({id:pid++,by:u.name,text:cl(d.text,200),bg:(+d.bg|0)%6,img,likes:[],cm:[],t:Date.now()});arr.length=Math.min(arr.length,max);io.emit(arr===posts?'posts':'stories',arr)});
 s.on('post',mk(posts,40));s.on('story',mk(stories,30));
 s.on('like',g(id=>{const p=posts.find(p=>p.id===id);if(!p)return;const i=p.likes.indexOf(u.name);i<0?p.likes.push(u.name):p.likes.splice(i,1);io.emit('posts',posts)}));
 s.on('comment',g(d=>{const p=posts.find(p=>p.id===d.id),t=cl(d.text,150);if(!p||!t)return;p.cm.push({by:u.name,text:t});io.emit('posts',posts)}));
 s.on('jobComplete',g(d=>{const targets={delivery:{x:-140,z:140,pay:35},barista:{x:-140,z:140,pay:25},shop:{x:-140,z:160,pay:30}};const q=targets[d&&d.kind];if(!q||Math.hypot(u.x-q.x,u.z-q.z)>9)return;u.money=(u.money||0)+q.pay;s.emit('balance',{money:u.money,reason:'کار انجام شد'});io.emit('pl',list())}));
 s.on('startShift',g(kind=>{const j=shiftJobs[kind];if(!j)return; if(u.shift)return s.emit('shiftStatus',{active:true,kind:u.shift.kind,title:shiftJobs[u.shift.kind].title}); if(gameMinutesNow()>=1320)return s.emit('shiftStatus',{active:false,error:'امشب ساعت کاری تمام شده؛ فردا دوباره بیا.'}); if(Math.hypot(u.x-j.x,u.z-j.z)>17)return s.emit('shiftStatus',{active:false,error:'برای شروع شیفت باید داخل محل کار باشی.'}); u.shift={kind,started:Date.now(),lastCustomer:Date.now()+ri(3000,6000)};s.emit('shiftStatus',{active:true,kind,title:j.title,endAt:'22:00'});s.emit('balance',{money:u.money||100,reason:'شیفت کاری شروع شد؛ تا ساعت ۲۲:۰۰ کار کن.'});}));
 s.on('endShift',g(()=>{if(!u.shift)return;u.shift=null;s.emit('shiftEnded',{reason:'شیفت را زودتر تمام کردی.'})}));
 s.on('buyFood',g(cost=>{cost=+cost;if(![5,7,12,15,20,35].includes(cost)||u.money<cost)return s.emit('shopResult',{ok:false,reason:'پول کافی نیست'});u.money-=cost;s.emit('balance',{money:u.money,reason:'خرید انجام شد'});io.emit('pl',list())}));
 s.on('buyPhone',g(model=>{const prices={'iPhone 17 Pro Max':750,'iPhone 17 Pro':700,'iPhone 17':620,'iPhone 16 Pro Max':650,'iPhone 16 Pro':600,'iPhone 16':480,'iPhone 15':390,'iPhone SE':260,'Samsung Galaxy S26 Ultra':820,'Samsung Galaxy S26+':720,'Samsung Galaxy S26':620,'Samsung Galaxy Z Fold 7':900,'Samsung Galaxy Z Flip 7':760,'Samsung Galaxy A56':330,'Google Pixel 10 Pro XL':780,'Google Pixel 10 Pro':700,'Google Pixel 10':540,'Xiaomi 15 Ultra':740,'Xiaomi 15':560,'OnePlus 13':590,'Nothing Phone 3':520};const cost=prices[model];if(!cost||u.money<cost)return s.emit('shopResult',{ok:false,reason:'پول کافی نیست'});u.money-=cost;u.model=model;s.emit('shopResult',{ok:true,model,money:u.money});io.emit('pl',list())}));
 s.on('lookup',(n,cb)=>{const r=N[cl(n,16)];typeof cb==='function'&&cb(r?{name:r.name}:null)});
 s.on('app',g(a=>{if(['ig','im'].includes(a)&&!u.apps.includes(a))u.apps.push(a)}));
 s.on('msg',(d,cb)=>{if(!u||typeof cb!=='function')return;const text=cl(d.text,500),k=d.k==='im'?'im':'ig';if(!text)return cb(false);
  const r=k==='ig'?Object.values(U).find(x=>x.name===d.to):N[cl(d.to,16)];if(!r)return cb(false);
  const m={k,from:k==='ig'?u.name:u.num,to:k==='ig'?r.name:r.num,text,t:Date.now(),f:u.id,tc:r.id};msgs.push(m);
  [u.id,r.id].forEach(i=>S[i]&&S[i].emit('msg',pub(m)));cb(true)});
 s.on('disconnect',()=>{if(!u||S[u.id]!==s)return;u.on=0;u.ph=false;leave();delete S[u.id];io.emit('cars',C);io.emit('pl',list())});
});

// NPC customers visit the player's workplace during a shift. The server decides every sale and payment.
setInterval(()=>{
 const now=Date.now(),gm=gameMinutesNow();
 for(const u of Object.values(U)){
  if(!u.shift||!u.on)continue;
  const j=shiftJobs[u.shift.kind],sock=S[u.id];
  if(gm>=1320){u.shift=null;sock&&sock.emit('shiftEnded',{reason:'ساعت ۲۲:۰۰ شد؛ شیفتت تمام شد. آفرین!'});continue;}
  if(now>=u.shift.lastCustomer){
   u.shift.lastCustomer=now+ri(7000,11000);
   const amount=ri(j.min,j.max),item=rnd(j.items),customer=rnd(['مینا','آراد','سارا','امیر','نیکا','پارسا','هلیا','رایان']);
   u.money=(u.money||100)+amount;
   sock&&sock.emit('shiftCustomer',{kind:u.shift.kind,item,customer,amount,money:u.money});
   sock&&sock.emit('balance',{money:u.money,reason:`${customer}، ${item} خرید؛ +$${amount}`});
  }
 }
},1000);

// Server-authoritative vehicle simulation: clients send controls, never absolute positions.
setInterval(()=>{
 for(const c of Object.values(C)){
  if(!c.d)continue;
  const driver=Object.values(U).find(u=>u.id===c.d);
  if(driver&&Math.abs(c.v||0)>1){driver.drivePay=(driver.drivePay||0)+.05;if(driver.drivePay>=30){driver.drivePay-=30;driver.money=(driver.money||0)+5;S[driver.id]&&S[driver.id].emit('balance',{money:driver.money,reason:'پاداش رانندگی +$5'});}}
  const dt=.05,inp=c.input||{};
  let v=Number.isFinite(c.v)?c.v:0;
  if(inp.f)v+=(v<0?30:15)*dt;else if(inp.b)v-=(v>0?30:11)*dt;
  else v-=Math.sign(v)*Math.min(Math.abs(v),5*dt);
  if(inp.brake)v-=Math.sign(v)*Math.min(Math.abs(v),32*dt);
  v=Math.max(-9,Math.min(24,v));
  const target=(inp.steer||0)*(.55-Math.min(Math.abs(v),24)/24*.3);
  c.st=(c.st||0)+(target-(c.st||0))*.35;
  c.r+=(v*Math.tan(c.st)/2.8)*dt;
  const nx=c.x+Math.sin(c.r)*v*dt,nz=c.z+Math.cos(c.r)*v*dt;
  const blocked=(x,z)=>Math.abs(x)>235||Math.abs(z)>235||worldBoxes.some(b=>Math.abs(x-b.x)<b.hw+1.15&&Math.abs(z-b.z)<b.hd+1.15);
  if(!blocked(nx,nz)){c.x=nx;c.z=nz}
  else if(!blocked(nx,c.z))c.x=nx;
  else if(!blocked(c.x,nz))c.z=nz;
  else v=0;
  c.v=v;
  io.emit('c1',{id:c.id,x:c.x,z:c.z,r:c.r,v:c.v,st:c.st});
 }
},50);
// Ambient NPC social activity: NPC accounts periodically publish posts and stories.
const npcNames=['Mia','Alex','Noah','Luna','Oliver','Sofia','Leo','Emma','Kai','Zoe'];
const npcPosts=['امروز شهر خیلی قشنگه 🌆','یه دور با ماشین توی شهر زدم 🚗','غروب کنار میدان عالیه! 🌇','کافه جدید رو امتحان کردین؟ ☕','شب‌های شهر یه حس دیگه دارن ✨','امروز کلی جای جدید پیدا کردم 🗺️'];
setInterval(()=>{
 const by=rnd(npcNames),text=rnd(npcPosts),t=Date.now();
 posts.unshift({id:pid++,by,text,bg:ri(0,5),img:null,likes:[],cm:[],t,npc:true});posts.length=Math.min(posts.length,40);
 io.emit('posts',posts);
 if(Math.random()<.65){stories.unshift({id:pid++,by,text:rnd(['سلام از شهر! 👋','لحظه قشنگ امروز ✨','دارم شهر رو می‌گردم 🏙️']),bg:ri(0,5),img:null,likes:[],cm:[],t,npc:true});stories.length=Math.min(stories.length,30);io.emit('stories',stories)}
},30000);
h.listen(process.env.PORT||3000,()=>console.log('http://localhost:'+(process.env.PORT||3000)));
