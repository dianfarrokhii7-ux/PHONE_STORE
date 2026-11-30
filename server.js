const express=require('express'),http=require('http'),{Server}=require('socket.io');
const app=express(),srv=http.createServer(app),io=new Server(srv);
app.use(express.static(__dirname+'/public'));
app.get('/health',(q,r)=>r.send('ok'));
const P=new Map(),EV=[];let cnt=0,top=0;
const cl=(s,n=24)=>String(s||'').replace(/[<>&"'`\\]/g,'').slice(0,n),num=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
const board=()=>[...P.values()].sort((a,b)=>b.score-a.score).slice(0,30).map(({id,n,score,sh,cash,ph,on})=>({id,n,score,sh,cash,ph,on}));
const ev=(k,a,b)=>{EV.unshift({k,a,b});EV.length=Math.min(EV.length,25);io.emit('ev',EV)};
const push=()=>{const b=board();io.emit('board',b);if(b.length>1&&b[0].id!==top){top=b[0].id;ev('t',b[0].n)}};
io.on('connection',s=>{let last=0,lr=0;s.emit('board',board());s.emit('ev',EV);
s.on('rep',d=>{if(!d||Date.now()-last<1500)return;last=Date.now();const k=cl(d.id,40);if(!k)return;let p=P.get(k);
if(!p){if(P.size>=500)return;p={id:++cnt};P.set(k,p);ev('j',cl(d.n)||'?')}
Object.assign(p,{n:cl(d.n)||'?',score:num(d.score,-1e6,1e7),sh:num(d.sh,0,100),cash:num(d.cash,-1e6,1e8),ph:num(d.ph,0,999),sock:s.id,on:true});s.data.k=k;s.emit('me',p.id);push()});
s.on('roast',d=>{if(!d||Date.now()-lr<5000)return;lr=Date.now();const me=P.get(s.data.k),to=[...P.values()].find(x=>x.id===+d.to);if(!me||!to||to===me||!to.on)return;io.to(to.sock).emit('roasted',{n:me.n});ev('r',me.n,to.n)});
s.on('disconnect',()=>{const p=P.get(s.data.k);if(p&&p.sock===s.id){p.on=false;push()}})});
srv.listen(process.env.PORT||3000,()=>console.log('Phone Tycoon online'));
