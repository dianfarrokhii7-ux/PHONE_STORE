const express=require('express'),http=require('http'),{Server}=require('socket.io');
const app=express(),srv=http.createServer(app),io=new Server(srv,{maxHttpBufferSize:1e5});
app.use(express.static(__dirname+'/public'));
app.get('/health',(q,r)=>r.send('ok'));
const P=new Map(),EV=[],DM=new Map();let cnt=0,top=0;
const cl=(s,n=24)=>String(s||'').replace(/[<>&"'`\\]/g,'').slice(0,n),num=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
const cleanPhone=x=>{if(!x||typeof x!=='object')return null;return {name:cl(x.name,32),price:num(x.price,0,99999),quality:num(x.quality,0,100),os:cl(x.os,32),parts:Array.isArray(x.parts)?x.parts.slice(0,5).map(v=>num(v,0,10)):[],color:num(x.color,0,8),cameras:num(x.cameras,0,8),stock:num(x.stock,0,1e6),launched:!!x.launched}};
const board=()=>[...P.values()].sort((a,b)=>b.score-a.score).slice(0,30).map(({id,n,score,sh,cash,ph,on,phone})=>({id,n,score,sh,cash,ph,on,phone}));
const ev=(k,a,b)=>{EV.unshift({k,a,b});EV.length=Math.min(EV.length,25);io.emit('ev',EV)};
const push=()=>{const b=board();io.emit('board',b);if(b.length&&b[0].id!==top){top=b[0].id;ev('t',b[0].n)}};
const pair=(a,b)=>[String(a),String(b)].sort().join(':');
io.on('connection',s=>{let last=0,lr=0;s.emit('board',board());s.emit('ev',EV);
s.on('rep',d=>{if(!d||Date.now()-last<1500)return;last=Date.now();const k=cl(d.id,40);if(!k)return;let p=P.get(k);if(!p){if(P.size>=500)return;p={id:++cnt};P.set(k,p);ev('j',cl(d.n)||'?')}
Object.assign(p,{n:cl(d.n)||'?',score:num(d.score,-1e6,1e7),sh:num(d.sh,0,100),cash:num(d.cash,-1e6,1e8),ph:num(d.ph,0,999),phone:cleanPhone(d.phone),sock:s.id,on:true});s.data.k=k;s.emit('me',p.id);push()});
s.on('roast',d=>{if(!d||Date.now()-lr<5000)return;lr=Date.now();const me=P.get(s.data.k),to=[...P.values()].find(x=>x.id===+d.to);if(!me||!to||to===me||!to.on)return;io.to(to.sock).emit('roasted',{n:me.n});ev('r',me.n,to.n)});
s.on('dm_history',d=>{const me=P.get(s.data.k),to=[...P.values()].find(x=>x.id===+(d&&d.to));if(!me||!to||me===to)return;s.emit('dm_history',{to:to.id,items:(DM.get(pair(me.id,to.id))||[]).slice(-50)})});
s.on('dm_send',d=>{const me=P.get(s.data.k),to=[...P.values()].find(x=>x.id===+(d&&d.to)),body=cl(d&&d.text,500).trim();if(!me||!to||me===to||!body)return;const key=pair(me.id,to.id),arr=DM.get(key)||[];const msg={from:me.id,to:to.id,n:me.n,text:body,ts:Date.now()};arr.push(msg);if(arr.length>100)arr.shift();DM.set(key,arr);s.emit('dm_new',msg);if(to.on&&to.sock!==s.id)io.to(to.sock).emit('dm_new',msg)});
s.on('disconnect',()=>{const p=P.get(s.data.k);if(p&&p.sock===s.id){p.on=false;push()}})});
srv.listen(process.env.PORT||3000,()=>console.log('Phone Tycoon online'));
