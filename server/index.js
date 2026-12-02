import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: true } });
const players = new Map();

app.get('/health', (_req,res)=>res.json({ok:true, players:players.size}));
io.on('connection', socket => {
  socket.on('join', data => {
    const player = { id:socket.id, name:String(data?.name || 'بازیکن').slice(0,18), x:0, z:0, color:['#60a5fa','#fb7185','#34d399','#fbbf24'][players.size%4] };
    players.set(socket.id, player);
    socket.emit('world:players', [...players.values()]);
    socket.broadcast.emit('player:joined', player);
  });
  socket.on('player:move', pos => {
    const p=players.get(socket.id); if(!p) return;
    p.x=Math.max(-7.5,Math.min(7.5,Number(pos?.x)||0));
    p.z=Math.max(-7.5,Math.min(7.5,Number(pos?.z)||0));
    socket.broadcast.emit('player:moved', p);
  });
  socket.on('disconnect',()=>{players.delete(socket.id);io.emit('player:left',socket.id);});
});
app.use(express.static(path.join(__dirname,'../dist')));
app.get('*',(_req,res)=>res.sendFile(path.join(__dirname,'../dist/index.html')));
const port=process.env.PORT || 3001;
httpServer.listen(port,'0.0.0.0',()=>console.log(`Mobile Store Simulator listening on ${port}`));