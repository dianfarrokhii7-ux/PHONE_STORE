import express from 'express';
import {createServer} from 'node:http';
import {Server} from 'socket.io';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const __dirname=path.dirname(fileURLToPath(import.meta.url));const root=path.resolve(__dirname,'..');
const app=express();
const distDir=path.join(root,'dist');
app.use(express.static(distDir));
app.use('/assets',express.static(path.join(root,'public/assets')));
app.get('/health',(req,res)=>res.json({ok:true,game:'OPEN WORLD LIFE'}));
// Vite builds a single-page app: send index.html for browser navigation routes.
app.get('*',(req,res,next)=>{
  const indexFile=path.join(distDir,'index.html');
  if (fs.existsSync(indexFile)) return res.sendFile(indexFile);
  return res.status(503).type('text').send('Game build not found. Check Render Root Directory and Build Command.');
});
const http=createServer(app);const io=new Server(http,{cors:{origin:true,credentials:true},maxHttpBufferSize:2e6});
const dataDir=path.join(root,'data');fs.mkdirSync(dataDir,{recursive:true});const dbFile=path.join(dataDir,'world.json');let db={profiles:{},posts:[],contacts:{},cars:[]};try{db={...db,...JSON.parse(fs.readFileSync(dbFile,'utf8'))}}catch{}
function save(){fs.writeFileSync(dbFile,JSON.stringify(db,null,2))}const online=new Map();const colors=[0xe74c3c,0x2980b9,0x16a085,0x8e44ad,0xf39c12];
function phoneNumber(){let n;do{n='+49 15'+String(Math.floor(100000000+Math.random()*899999999))}while(Object.values(db.profiles).some(p=>p.phone===n));return n}
function newCar(id){return{id,kind:'zamyad',color:0xffffff,x:0,z:4.5,yaw:0,driver:null,passenger:null}}
function pubProfile(p){return{model:p.model,storage:p.storage,phone:p.phone,installed:p.installed}}
function publicPlayer(p){return{id:p.playerId||p.id,name:p.name,x:Number(p.x)||0,z:Number(p.z)||0,yaw:Number(p.yaw)||0,carId:p.carId||null,color:p.color||0x36d5a5}}
function socialFor(id){const ids=db.contacts[id]||[];const contacts=ids.map(pid=>{const p=Object.values(db.profiles).find(x=>x.playerId===pid);return p?{id:pid,name:p.name,phone:p.phone}:null}).filter(Boolean);return{posts:db.posts.slice(-60).reverse(),contacts}}
function broadcastSocial(){for(const [id,s] of online){s.emit('social-updated',socialFor(id))}}
io.on('connection',socket=>{
 socket.on('join',({deviceId,name})=>{if(!deviceId)return;let p=db.profiles[deviceId];if(!p){p={deviceId,playerId:socket.id,name:String(name||'Player').slice(0,18),phone:phoneNumber(),model:Math.random()<.5?'iPhone 17 Pro':'iPhone 17 Pro Max',storage:['128GB','256GB','512GB','1TB'][Math.floor(Math.random()*4)],installed:[],x:0,z:0,yaw:0,color:colors[Math.floor(Math.random()*colors.length)],carId:null};db.profiles[deviceId]=p;save()}if(!Array.isArray(p.installed))p.installed=[];if(p.installed.length===2&&p.installed.includes('instagram')&&p.installed.includes('imessage'))p.installed=[];p.playerId=socket.id;p.name=String(name||p.name).slice(0,18);p.carId=null;p.x=0;p.z=0;const giftId='gift-'+deviceId;db.cars=db.cars.filter(c=>c.id!==giftId);const car=newCar(giftId);p.carId=null;db.cars.push(car);save();online.set(socket.id,socket);socket.emit('welcome',{player:publicPlayer(p),profile:pubProfile(p),car});socket.emit('state',{players:[...online.values()].map(s=>{const q=[...db.cars].find(x=>x.driver===s.id||x.passenger===s.id);const pp=Object.values(db.profiles).find(x=>x.playerId===s.id);return pp?publicPlayer(pp):{id:s.id}}),cars:db.cars});socket.broadcast.emit('player-joined',publicPlayer(p));io.emit('car-updated',car);socket.emit('social-data',socialFor(socket.id));socket.emit('profile-updated',pubProfile(p));});
 socket.on('move',pos=>{const p=Object.values(db.profiles).find(x=>x.playerId===socket.id);if(!p||p.carId)return;p.x=Number(pos.x)||0;p.z=Number(pos.z)||0;p.yaw=Number(pos.yaw)||0;socket.broadcast.emit('player-moved',publicPlayer(p))});
 socket.on('enter-car',({carId},ack)=>{const car=db.cars.find(c=>c.id===carId);const p=Object.values(db.profiles).find(x=>x.playerId===socket.id);if(!car||!p){ack?.({ok:false,message:'ماشین پیدا نشد'});return}let seat=null;if(!car.driver){car.driver=socket.id;seat='driver'}else if(!car.passenger&&car.driver!==socket.id){car.passenger=socket.id;seat='passenger'}else{const message='این ماشین دو سرنشین دارد یا صندلی خالی نیست.';socket.emit('error-message',message);ack?.({ok:false,message});return}p.carId=car.id;p.x=car.x;p.z=car.z;socket.emit('car-entered',{playerId:socket.id,carId,seat,driver:car.driver,passenger:car.passenger});ack?.({ok:true,carId,seat});io.emit('car-updated',car)});
 socket.on('leave-car',()=>{const p=Object.values(db.profiles).find(x=>x.playerId===socket.id);if(!p||!p.carId)return;const car=db.cars.find(c=>c.id===p.carId);if(car){if(car.driver===socket.id)car.driver=null;if(car.passenger===socket.id)car.passenger=null;io.emit('car-updated',car)}p.carId=null;socket.emit('car-left',{playerId:socket.id})});
 socket.on('drive',pos=>{const car=db.cars.find(c=>c.driver===socket.id);if(!car)return;car.x=Math.max(-95,Math.min(95,Number(pos.x)||0));car.z=Math.max(-95,Math.min(95,Number(pos.z)||0));car.yaw=Number(pos.yaw)||0;io.emit('car-updated',car)});
 socket.on('install-app',appName=>{const p=Object.values(db.profiles).find(x=>x.playerId===socket.id);if(!p||!['instagram','imessage'].includes(appName))return;if(!p.installed.includes(appName))p.installed.push(appName);save();socket.emit('profile-updated',pubProfile(p))});
 socket.on('social-refresh',()=>socket.emit('social-data',socialFor(socket.id)));
 socket.on('post-create',({text,image})=>{const p=Object.values(db.profiles).find(x=>x.playerId===socket.id);if(!p||!p.installed.includes('instagram'))return;const photo=typeof image==='string'&&/^data:image\/(png|jpeg|webp);base64,/i.test(image)&&image.length<=1150000?image:'';db.posts.push({id:Math.random().toString(36).slice(2),playerId:socket.id,name:p.name,text:String(text||'').slice(0,500),image:photo,likes:[],comments:[],story:false,createdAt:Date.now()});save();broadcastSocial()});
 socket.on('story-create',({text,image})=>{const p=Object.values(db.profiles).find(x=>x.playerId===socket.id);if(!p||!p.installed.includes('instagram'))return;const photo=typeof image==='string'&&/^data:image\/(png|jpeg|webp);base64,/i.test(image)&&image.length<=1150000?image:'';db.posts.push({id:Math.random().toString(36).slice(2),playerId:socket.id,name:p.name,text:String(text||'').slice(0,250),image:photo,likes:[],comments:[],story:true,createdAt:Date.now()});save();broadcastSocial()});
 socket.on('post-like',id=>{const p=db.posts.find(x=>x.id===id);if(!p)return;p.likes=p.likes||[];p.likes=p.likes.includes(socket.id)?p.likes.filter(x=>x!==socket.id):[...p.likes,socket.id];save();broadcastSocial()});
 socket.on('post-comment',({postId,text})=>{const p=db.posts.find(x=>x.id===postId);const me=Object.values(db.profiles).find(x=>x.playerId===socket.id);if(!p||!me)return;p.comments.push({name:me.name,text:String(text||'').slice(0,300)});save();broadcastSocial()});
 socket.on('contact-add',number=>{const me=Object.values(db.profiles).find(x=>x.playerId===socket.id);const target=Object.values(db.profiles).find(x=>x.phone===number);if(!me||!target){socket.emit('error-message','این شماره در بازی ثبت نشده است.');return}const a=db.contacts[socket.id]||(db.contacts[socket.id]=[]);const b=db.contacts[target.playerId]||(db.contacts[target.playerId]=[]);if(!a.includes(target.playerId))a.push(target.playerId);if(!b.includes(socket.id))b.push(socket.id);save();broadcastSocial();socket.emit('social-data',socialFor(socket.id))});
 socket.on('dm-send',({to,text})=>{const me=Object.values(db.profiles).find(x=>x.playerId===socket.id);if(!me||!(db.contacts[socket.id]||[]).includes(to)){socket.emit('error-message','ابتدا باید مخاطب را با شماره اضافه کنی.');return}const target=online.get(to);if(target)target.emit('dm-received',{from:socket.id,name:me.name,text:String(text||'').slice(0,1000)});socket.emit('dm-sent',{to,text})});
 socket.on('disconnect',()=>{online.delete(socket.id);for(const car of db.cars){if(car.driver===socket.id)car.driver=null;if(car.passenger===socket.id)car.passenger=null}for(const p of Object.values(db.profiles))if(p.playerId===socket.id)p.carId=null;io.emit('player-left',socket.id);save()});
});
const port=process.env.PORT||3000;http.listen(port,'0.0.0.0',()=>console.log(`OPEN WORLD LIFE server on ${port}`));
