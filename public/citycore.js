// منطق خالص شهر (بدون THREE): خواندن GLB، نقشه برخورد، خیابان‌ها، انتخاب جای مغازه‌ها. واحدها: واحد مدل (هر ۱ واحد = K متر)
(function(g){
const K=18,CS=.1,MIN=-8.2,N=176,WALL=.12;
function parseGLB(buf){const dv=new DataView(buf),jl=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),bo=20+jl+8;
const acc=i=>{const a=j.accessors[i],bv=j.bufferViews[a.bufferView],o=bo+(bv.byteOffset||0)+(a.byteOffset||0),nc={SCALAR:1,VEC2:2,VEC3:3}[a.type],n=a.count*nc,s=buf.slice(o,o+n*(a.componentType==5123?2:4));return a.componentType==5126?new Float32Array(s):a.componentType==5125?new Uint32Array(s):new Uint16Array(s)};
const p=j.meshes[0].primitives[0],bv=j.bufferViews[j.images[0].bufferView];
return{pos:acc(p.attributes.POSITION),nor:acc(p.attributes.NORMAL),uv:acc(p.attributes.TEXCOORD_0),idx:acc(p.indices),img:buf.slice(bo+(bv.byteOffset||0),bo+(bv.byteOffset||0)+bv.byteLength)}}
const ci=v=>Math.max(0,Math.min(N-1,Math.floor((v-MIN)/CS)));
function buildGrid(m){const hm=new Float32Array(N*N).fill(-9),P=m.pos,I=m.idx;for(let t=0;t<I.length;t+=3){let h=-9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let k=0;k<3;k++){const q=I[t+k]*3;h=Math.max(h,P[q+1]);x0=Math.min(x0,P[q]);x1=Math.max(x1,P[q]);z0=Math.min(z0,P[q+2]);z1=Math.max(z1,P[q+2])}for(let z=ci(z0);z<=ci(z1);z++)for(let x=ci(x0);x<=ci(x1);x++){const k=z*N+x;if(h>hm[k])hm[k]=h}}return hm}
const free=(hm,x,z)=>{const h=hm[ci(z)*N+ci(x)];return h>-1&&h<=WALL};
// عبور پیاده: شعاع کوچک اطراف نقطه
const walk=(hm,x,z,r=.05)=>free(hm,x-r,z-r)&&free(hm,x+r,z-r)&&free(hm,x-r,z+r)&&free(hm,x+r,z+r);
function pickSites(hm,XL,ZL,seed,max=16,minD=2.2){const reach=new Uint8Array(N*N),st=[ci(seed[1])*N+ci(seed[0])];reach[st[0]]=1;while(st.length){const k=st.pop(),x=k%N,z=(k/N)|0;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz;if(a<0||b<0||a>=N||b>=N)continue;const q=b*N+a;if(reach[q]||!(hm[q]>-1&&hm[q]<=WALL))continue;reach[q]=1;st.push(q)}}
const R=(x,z)=>reach[ci(z)*N+ci(x)],hx=.28,hz=.2,cand=[];
for(let x=-7;x<=7;x+=.2)for(let z=-7;z<=7;z+=.2){let ok=true;
for(let a=-hx-.1;a<=hx+.1&&ok;a+=.1)for(let b=-hz-.1;b<=hz+.1;b+=.1)if(!free(hm,x+a,z+b)){ok=false;break}if(!ok)continue;
const dX=XL.map(v=>[Math.abs(x-v),v]).sort((p,q)=>p[0]-q[0])[0],dZ=ZL.map(v=>[Math.abs(z-v),v]).sort((p,q)=>p[0]-q[0])[0];if(Math.min(dX[0],dZ[0])<.75)continue;
// رو به نزدیک‌ترین خیابان؛ در باید به شبکه‌ی قابل‌دسترس وصل باشد
const dirs=dX[0]<dZ[0]?[[Math.sign(dX[1]-x),0],[0,Math.sign(dZ[1]-z)]]:[[0,Math.sign(dZ[1]-z)],[Math.sign(dX[1]-x),0]];
for(const[fx,fz]of dirs){if(!fx&&!fz)continue;const d=[x+fx*(fx?hx+.2:hz+.2),z+fz*(fx?hx+.2:hz+.2)];if(R(d[0],d[1])&&free(hm,d[0],d[1])){cand.push({x,z,fx,fz,dx:d[0],dz:d[1]});break}}}
const out=[];let best=null;cand.forEach(c=>{const d=Math.hypot(c.x-seed[0],c.z-seed[1]);if(!best||d<best[0])best=[d,c]});if(!best)return out;out.push(best[1]);
while(out.length<max){let b=null,bd=0;for(const c of cand){const d=Math.min(...out.map(o=>Math.hypot(o.x-c.x,o.z-c.z)));if(d>bd){bd=d;b=c}}if(!b||bd<minD)break;out.push(b)}return out}
const api={K,CS,MIN,N,WALL,parseGLB,buildGrid,free,walk,pickSites};
if(typeof module!=='undefined')module.exports=api;else g.CityCore=api;
})(typeof window!=='undefined'?window:globalThis);
