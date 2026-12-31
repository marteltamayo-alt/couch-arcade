// The first three party games: Rug rally, Sandbox tanks and Ice shove. Each one has the same shape as the games in party.js.
(globalThis.MV ||= {}).classic = 2;
const Classic=({W,H,TAU,rnd,clamp,adiff,COL,buddy,label,rr,burst,pop,say,ord})=>{
/* ---------- game: kart ---------- */
const track=(()=>{const P=[[330,775],[720,785],[960,650],[1190,775],[1430,700],[1465,430],[1350,200],[1090,200],[960,400],[720,480],[620,290],[400,190],[180,330],[145,600]],n=P.length,raw=[];
 for(let i=0;i<n;i++){const [a,b,c,d]=[-1,0,1,2].map(k=>P[(i+k+n)%n]);for(let j=0;j<60;j++){const t=j/60,q=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);raw.push([q(0),q(1)])}}
 let L=0;const ac=[0];for(let i=1;i<=raw.length;i++){const p=raw[i%raw.length],q=raw[i-1];L+=Math.hypot(p[0]-q[0],p[1]-q[1]);ac.push(L)}
 const N=400,S=[];let k=0;for(let i=0;i<N;i++){const d=i/N*L;while(ac[k+1]<d)k++;const f=(d-ac[k])/(ac[k+1]-ac[k]),p=raw[k],q=raw[(k+1)%raw.length];S.push({x:p[0]+(q[0]-p[0])*f,y:p[1]+(q[1]-p[1])*f})}
 S.forEach((p,i)=>{const q=S[(i+1)%N],o=S[(i+N-1)%N];p.a=Math.atan2(q.y-o.y,q.x-o.x)});return S})();
const TN=track.length,START=24,LAPS=3,ROAD=68;
const kart={...Games.kart,
 init(s){s.ps.forEach((p,i)=>{const back=8+Math.floor(i/2)*11,q=track[(START-back+TN)%TN],o=i%2?28:-28;Object.assign(p,{px:q.x-Math.sin(q.a)*o,py:q.y+Math.cos(q.a)*o,a:q.a,v:0,vx:0,vy:0,idx:(START-back+TN)%TN,prog:-back,ch:1,bt:0,off:0,fin:0,skill:rnd(.86,.97)+[-.13,0,.05,.08][s.cpu],wob:rnd(0,9)})});s.place=0;s.endT=0},
 step(s,dt){for(const p of s.ps){
  let st=p.x;
  if(p.bot||p.fin){const q=track[(p.idx+13)%TN],w=Math.sin(s.t*.8+p.wob)*30,d=adiff(Math.atan2(q.y+Math.cos(q.a)*w-p.py,q.x-Math.sin(q.a)*w-p.px),p.a);st=clamp(d*2.6,-1,1);if(!p.fin&&Math.abs(d)<.12&&Math.random()<dt*[.08,.35,.6,1][s.cpu])p.tap=1}
  let bi=0,bd=1e9;for(let k=-14;k<=26;k++){const q=track[(p.idx+k+TN)%TN],d=(q.x-p.px)**2+(q.y-p.py)**2;if(d<bd){bd=d;bi=k}}
  p.idx=(p.idx+bi+TN)%TN;p.prog+=bi;bd=Math.sqrt(bd);const off=bd>ROAD+6;
  if(p.tap&&p.ch>=1&&!p.fin){p.ch=0;p.bt=.95;say(s,220,.4,'sawtooth',.05,660)}
  p.bt=Math.max(0,p.bt-dt);if(!p.bt)p.ch=Math.min(1,p.ch+dt/4.5);if(p.hk)p.ch=1;
  const max=(p.fin?200:p.bt?560:360)*(off&&!p.hk?.5:1)*(p.bot?p.skill:1)*(p.hk&&!p.fin?1.15:1);
  p.v+=(max-p.v)*dt*(p.v>max?4:1.9);p.a+=st*3.1*dt*Math.min(1,p.v/160);
  p.vx+=(Math.cos(p.a)*p.v-p.vx)*Math.min(1,dt*8);p.vy+=(Math.sin(p.a)*p.v-p.vy)*Math.min(1,dt*8);
  p.px=clamp(p.px+p.vx*dt,30,W-30);p.py=clamp(p.py+p.vy*dt,85,H-30);
  if(p.bt&&Math.random()<.7)s.fx.push({x:p.px-Math.cos(p.a)*30,y:p.py-Math.sin(p.a)*30,vx:rnd(-30,30),vy:rnd(-30,30),t:.35,r:12,c:Math.random()<.5?'#ff8a1e':'#ffc917'});
  p.off=bd>150?p.off+dt:Math.max(0,p.off-dt);
  const wrong=Math.cos(adiff(p.a,track[p.idx].a))<-.5;p.wrong=wrong?(p.wrong||0)+dt:0;
  if(p.off>1.1||p.wrong>1.8){const q=track[p.idx];p.px=q.x;p.py=q.y;p.a=q.a;p.v=80;p.vx=p.vy=0;p.off=p.wrong=0;burst(s,q.x,q.y,'#fff',10)}
  if(!p.fin&&p.prog>=LAPS*TN){p.fin=++s.place;pop(s,ord(p.fin),p.px,p.py-50,'#ffc917');say(s,520,.3,'triangle',.12,1040);if(!s.endT)s.endT=s.t+14}
  p.score=p.fin?100-p.fin:0}
  for(let i=0;i<s.ps.length;i++)for(let j=i+1;j<s.ps.length;j++){const a=s.ps[i],b=s.ps[j],dx=b.px-a.px,dy=b.py-a.py,d=Math.hypot(dx,dy)||1;if(d<44){const o=(44-d)/2,nx=dx/d,ny=dy/d,fa=a.hk?0:b.hk?2:1,fb=b.hk?0:a.hk?2:1,ka=b.hk?6:1,kb=a.hk?6:1;a.px-=nx*o*fa;a.py-=ny*o*fa;b.px+=nx*o*fb;b.py+=ny*o*fb;a.vx-=nx*40*fa*ka;a.vy-=ny*40*fa*ka;b.vx+=nx*40*fb*kb;b.vy+=ny*40*fb*kb}}
 },
 rank:s=>[...s.ps].sort((a,b)=>b.score-a.score||b.prog-a.prog),
 done:s=>s.ps.filter(p=>!p.bot).every(p=>p.fin)&&(s.ps.some(p=>!p.bot)||s.ps.every(p=>p.fin))||s.endT&&s.t>s.endT,
 stat(p,s){if(p.fin)return ord(p.fin);return ord(kart.rank(s).indexOf(p)+1)+', lap '+clamp(Math.floor(p.prog/TN)+1,1,LAPS)+'/'+LAPS},
 hud:(p,s)=>p.fin?ord(p.fin):clamp(Math.floor(p.prog/TN)+1,1,LAPS)+'/'+LAPS,
 ready:p=>p.ch>=1,
 bg(c){rr(c,0,0,W,H,0,'#137f86');rr(c,14,14,W-28,H-28,40,'#1a969d');
  c.fillStyle='#137f8688';for(let y=60;y<H;y+=90)for(let x=40+(y/90%2|0)*45;x<W;x+=90){c.beginPath();c.moveTo(x,y-13);c.lineTo(x+13,y);c.lineTo(x,y+13);c.lineTo(x-13,y);c.fill()}
  const path=()=>{c.beginPath();track.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath()};c.lineJoin='round';
  c.save();c.translate(-7,9);path();c.lineWidth=ROAD*2+22;c.strokeStyle='#0d5f65';c.stroke();c.restore();
  path();c.lineWidth=ROAD*2+20;c.strokeStyle='#fff';c.stroke();c.setLineDash([34,34]);c.strokeStyle='#f0443a';c.stroke();c.setLineDash([]);
  path();c.lineWidth=ROAD*2;c.strokeStyle='#474d5c';c.stroke();path();c.lineWidth=6;c.setLineDash([26,30]);c.strokeStyle='#ffe9a6';c.stroke();c.setLineDash([]);
  const q=track[START];c.save();c.translate(q.x,q.y);c.rotate(q.a);for(let i=0;i<8;i++)for(let j=0;j<3;j++){c.fillStyle=(i+j)%2?'#fff':'#1d1a16';c.fillRect(j*14-21,-ROAD+i*17,14,17)}c.restore();
  const block=(x,y,s,a,f,d,t)=>{c.save();c.translate(x,y);c.rotate(a);rr(c,-s/2-8,-s/2+10,s,s,10,'#0d5f65');rr(c,-s/2,-s/2,s,s,10,d);rr(c,-s/2+4,-s/2,s-4,s-8,8,f);rr(c,-s/2+16,-s/2+12,s-28,s-32,6,'#fff');label(c,t,2,-1,s*.5,d,null);c.restore()};
  block(355,430,96,-.2,'#ff8a1e','#c9600a','A');block(450,520,84,.25,'#2d7ff9','#1b55c0','B');block(1240,440,100,.15,'#ff86c6','#d9559d','C');block(850,205,80,-.1,'#ffc917','#c98f00','7');
  const pen=(x,y,l,a,f,d)=>{c.save();c.translate(x,y);c.rotate(a);rr(c,-6,10,l,28,6,'#0d5f65');rr(c,0,0,l,28,4,d);rr(c,0,0,l,17,4,f);c.fillStyle='#f3d3a2';c.beginPath();c.moveTo(l,0);c.lineTo(l+34,14);c.lineTo(l,28);c.fill();c.fillStyle=d;c.beginPath();c.moveTo(l+22,9);c.lineTo(l+34,14);c.lineTo(l+22,19);c.fill();c.restore()};
  pen(1050,560,190,-.12,'#f0443a','#b52822');pen(480,650,170,.12,'#2fb457','#1c8440');
  for(const [x,y,f,d] of[[1270,560,'#ffc917','#c98f00'],[800,320,'#f0443a','#b52822'],[600,560,'#8b5a9e','#633a75']]){c.fillStyle='#0d5f65';c.beginPath();c.arc(x-6,y+8,28,0,TAU);c.fill();c.fillStyle=d;c.beginPath();c.arc(x,y,28,0,TAU);c.fill();c.fillStyle=f;c.beginPath();c.arc(x,y,22,0,TAU);c.fill();c.fillStyle='#0d5f65';for(const[u,v]of[[-6,-6],[6,-6],[-6,6],[6,6]]){c.beginPath();c.arc(x+u,y+v,3.4,0,TAU);c.fill()}}
 },
 draw(c,s){for(const p of [...s.ps].sort((a,b)=>a.py-b.py)){const[b,d]=COL[p.ci];
   c.save();c.translate(p.px-4,p.py+7);c.rotate(p.a);rr(c,-34,-21,68,42,14,'#0005');c.restore();
   c.save();c.translate(p.px,p.py);c.rotate(p.a);for(const[x,y]of[[-25,-25],[-25,15],[13,-25],[13,15]])rr(c,x,y,17,10,4,'#1d1a16');rr(c,-34,-18,64,36,12,d);rr(c,-30,-16,62,28,11,b);rr(c,20,-11,12,22,5,'#fff');rr(c,-37,-21,9,42,4,'#1d1a16');c.restore();
   buddy(c,p.px-Math.cos(p.a)*4,p.py-14,20,p.ci,{lx:Math.cos(p.a),ly:Math.sin(p.a),happy:p.bt>0||p.fin});
   if(!p.bot||p.fin)label(c,p.fin?ord(p.fin):p.nm,p.px,p.py-60,24)}}};

/* ---------- game: tanks ---------- */
const WALL=[[330,215,64,190],[330,545,64,190],[1206,215,64,190],[1206,545,64,190],[620,300,360,62],[620,588,360,62],[768,110,64,96],[768,744,64,96],[110,444,130,62],[1360,444,130,62]];
const SPAWN=[[120,170],[1480,780],[1480,170],[120,780],[800,475],[560,140],[1040,810],[500,475]],TWIN=Games.tanks.goal,TTIME=100;
const los=(a,b,x,y)=>{const n=Math.ceil(Math.hypot(x-a,y-b)/24);for(let i=1;i<n;i++){const u=a+(x-a)*i/n,v=b+(y-b)*i/n;for(const w of WALL)if(u>w[0]-8&&u<w[0]+w[2]+8&&v>w[1]-8&&v<w[1]+w[3]+8)return 0}return 1};
const hitWall=(p,r)=>{for(const[x,y,w,h]of WALL){const cx=clamp(p.px,x,x+w),cy=clamp(p.py,y,y+h),dx=p.px-cx,dy=p.py-cy,d=Math.hypot(dx,dy);if(d<r&&d>0){p.px+=dx/d*(r-d);p.py+=dy/d*(r-d)}}p.px=clamp(p.px,40+r,W-40-r);p.py=clamp(p.py,90+r,H-40-r)};
const tanks={...Games.tanks,
 init(s){s.ps.forEach((p,i)=>Object.assign(p,{px:SPAWN[i][0],py:SPAWN[i][1],a:Math.atan2(450-SPAWN[i][1],800-SPAWN[i][0]),cool:0,dead:0,inv:1.5,tri:0,score:0,bx:0,by:0,bT:0,mv:0,skill:rnd(.8,1.5)}));s.sh=[];s.star=null;s.starT=6},
 step(s,dt){
  if(!s.star&&(s.starT-=dt)<0)s.star={x:800,y:475};
  for(const p of s.ps){
   if(p.dead>0){p.dead-=dt;if(p.dead<=0){let b=SPAWN[0],m=-1;for(const q of SPAWN){const d=Math.min(...s.ps.filter(o=>o!==p&&o.dead<=0).map(o=>Math.hypot(o.px-q[0],o.py-q[1])),9999)+rnd(0,150);if(d>m){m=d;b=q}}p.px=b[0];p.py=b[1];p.inv=1.8;p.tri=0;burst(s,p.px,p.py,'#fff',10,180)}continue}
   p.inv=Math.max(0,p.inv-dt);p.cool=Math.max(0,p.cool-dt);
   let x=p.x,y=p.y,f=p.h||p.tap;
   if(p.bot){let t=null,m=1e9;for(const o of s.ps)if(o!==p&&o.dead<=0){const d=Math.hypot(o.px-p.px,o.py-p.py)+(o.inv?500:0);if(d<m){m=d;t=o}}
    p.bT-=dt;const see=t&&los(p.px,p.py,t.px,t.py);
    if(p.bT<=0){p.bT=rnd(.35,.9);let a=t?Math.atan2(t.py-p.py,t.px-p.px):rnd(0,TAU);if(p.mv<30)a+=rnd(1,2.2)*(Math.random()<.5?-1:1);else if(see&&m<320)a+=1.5*(Math.random()<.5?-1:1);const sp=[.55,.8,.9,1][s.cpu];p.bx=Math.cos(a)*sp;p.by=Math.sin(a)*sp;p.mv=0}
    x=p.bx;y=p.by;f=0;if(see&&m<620&&p.cool<=0&&Math.random()<dt*p.skill*[.6,1.5,2.7,4.5][s.cpu]){const er=[.36,.16,.08,.03][s.cpu];p.a=Math.atan2(t.py-p.py,t.px-p.px)+rnd(-er,er);f=1}}
   const mag=Math.min(1,Math.hypot(x,y));
   if(mag>.15){const ta=Math.atan2(y,x);p.a+=clamp(adiff(ta,p.a),-9*dt,9*dt);const ox=p.px,oy=p.py;const sp=p.hk?340:250;p.px+=x*sp*dt;p.py+=y*sp*dt;hitWall(p,31);p.mv+=Math.hypot(p.px-ox,p.py-oy);p.tr=(p.tr||0)+mag*dt*14}
   if(p.hk)p.tri=5;if(f&&p.cool<=0){p.cool=p.hk?.16:.5;let a=p.a;if(!p.bot){let m=.38;for(const o of s.ps)if(o!==p&&o.dead<=0){const t=Math.atan2(o.py-p.py,o.px-p.px),d=Math.abs(adiff(t,p.a));if(d<m&&los(p.px,p.py,o.px,o.py)){m=d;a=t}}p.a=a}
    for(const k of p.tri>0?[-.2,0,.2]:[0])s.sh.push({px:p.px+Math.cos(a+k)*36,py:p.py+Math.sin(a+k)*36,vx:Math.cos(a+k)*640,vy:Math.sin(a+k)*640,b:1,t:1.9,o:p});if(p.tri>0)p.tri--;p.inv=0;say(s,320,.09,'square',.04,120)}
   if(s.star&&Math.hypot(s.star.x-p.px,s.star.y-p.py)<56){s.star=null;s.starT=11;p.tri=5;pop(s,'Triple shot',p.px,p.py-60,'#ffc917');say(s,500,.25,'triangle',.1,1000)}
  }
  for(let i=0;i<s.ps.length;i++)for(let j=i+1;j<s.ps.length;j++){const a=s.ps[i],b=s.ps[j];if(a.dead>0||b.dead>0)continue;const dx=b.px-a.px,dy=b.py-a.py,d=Math.hypot(dx,dy)||1;if(d<62){const o=(62-d)/2;a.px-=dx/d*o;a.py-=dy/d*o;b.px+=dx/d*o;b.py+=dy/d*o;hitWall(a,31);hitWall(b,31)}}
  for(const b of s.sh){b.t-=dt;for(const ax of['x','y']){const k='p'+ax,v='v'+ax;b[k]+=b[v]*dt;let hit=ax=='x'?b.px<48||b.px>W-48:b.py<98||b.py>H-48;for(const w of WALL)if(b.px>w[0]-8&&b.px<w[0]+w[2]+8&&b.py>w[1]-8&&b.py<w[1]+w[3]+8)hit=1;
     if(hit){b[k]-=b[v]*dt;b[v]*=-1;if(--b.b<0)b.t=0;s.fx.push({x:b.px,y:b.py,vx:0,vy:0,t:.2,r:14,c:'#fff'})}}
   for(const p of s.ps)if(b.t>0&&p!==b.o&&p.dead<=0&&Math.hypot(p.px-b.px,p.py-b.py)<38){b.t=0;if(p.inv||p.hk)continue;p.dead=1.6;b.o.score++;burst(s,p.px,p.py,COL[p.ci][0],22,420);burst(s,p.px,p.py,'#fff',8,200);pop(s,'+1',p.px,p.py-30,'#fff');s.shake=.25;say(s,180,.35,'sawtooth',.1,40)}}
  s.sh=s.sh.filter(b=>b.t>0)},
 rank:s=>[...s.ps].sort((a,b)=>b.score-a.score),done:s=>s.t>TTIME||s.ps.some(p=>p.score>=TWIN),
 stat:p=>p.dead>0?'Popped! Back in a second':p.score+(p.score==1?' pop':' pops')+(p.tri>0&&!p.hk?', triple shot':''),hud:p=>p.score,ready:p=>p.dead<=0,
 bg(c){rr(c,0,0,W,H,0,'#d99a45');rr(c,18,68,W-36,H-86,30,'#8c5426');rr(c,18,68,W-36,H-94,30,'#b97638');rr(c,40,90,W-80,H-130,16,'#c98f42');rr(c,46,90,W-86,H-136,14,'#f6cf85');
  c.strokeStyle='#e9b962';c.lineWidth=7;c.lineCap='round';for(let i=0;i<34;i++){const x=80+(i*397)%1400,y=130+(i*211)%680;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+26,y-16,x+54,y);c.stroke()}
  c.fillStyle='#e9b962';for(let i=0;i<120;i++){c.beginPath();c.arc(60+(i*733)%1480,110+(i*389)%730,3,0,TAU);c.fill()}
  const star=(x,y,r)=>{c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-1.57,k=i%2?r*.5:r;c.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}c.closePath()};c.lineJoin='round';star(480,790,24);c.fillStyle='#f58d6b';c.lineWidth=12;c.strokeStyle='#f58d6b';c.fill();c.stroke();star(1110,150,20);c.fill();c.stroke();
  WALL.forEach(([x,y,w,h],i)=>{const[b,d]=COL[[0,1,2,4,1,0,5,3,2,5][i]];rr(c,x-10,y+12,w,h,10,'#c98f4299');rr(c,x,y,w,h,10,d);rr(c,x,y,w,h-10,10,b);const v=h>w,n=Math.round((v?h:w)/62);for(let k=0;k<n;k++){const u=(k+.5)*(v?h-10:w)/n,px=v?x+w/2:x+u,py=v?y+u:y+(h-10)/2;c.fillStyle=d;c.beginPath();c.arc(px-2,py+4,17,0,TAU);c.fill();c.fillStyle='#ffffff38';c.beginPath();c.arc(px,py,17,0,TAU);c.fill();c.fillStyle=b;c.beginPath();c.arc(px,py,14.5,0,TAU);c.fill()}})},
 draw(c,s){if(s.star){const r=26+Math.sin(s.t*5)*3;c.fillStyle='#c98f42';c.beginPath();c.ellipse(800,508,24,8,0,0,TAU);c.fill();c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-1.57,k=i%2?r*.5:r;c.lineTo(800+Math.cos(a)*k,475+Math.sin(a)*k)}c.closePath();c.fillStyle='#ffe04d';c.strokeStyle='#1d1a16';c.lineWidth=5;c.lineJoin='round';c.stroke();c.fill()}
  for(const p of[...s.ps].sort((a,b)=>a.py-b.py)){if(p.dead>0)continue;const[b,d]=COL[p.ci];
   c.save();c.translate(p.px-6,p.py+8);c.rotate(p.a);rr(c,-32,-30,64,60,12,'#8c542655');c.restore();
   c.save();c.translate(p.px,p.py);c.rotate(p.a);for(const y of[-32,17]){rr(c,-34,y,68,15,6,'#33302c');c.fillStyle='#6b655c';for(let i=0;i<5;i++)c.fillRect(-30+((i*14+(p.tr||0)*4)%64),y+2,5,11)}rr(c,-29,-21,58,42,9,d);rr(c,-26,-19,55,34,8,b);rr(c,10,-8,42,16,6,'#1d1a16');rr(c,42,-11,13,22,4,p.tri>0&&!p.hk?'#ffe04d':'#1d1a16');c.restore();
   buddy(c,p.px,p.py-10,22,p.ci,{lx:Math.cos(p.a),ly:Math.sin(p.a)});
   if(p.inv){c.strokeStyle='#fff';c.lineWidth=5;c.setLineDash([16,12]);c.lineDashOffset=-s.t*40;c.beginPath();c.arc(p.px,p.py,48,0,TAU);c.stroke();c.setLineDash([])}
   if(!p.bot)label(c,p.nm,p.px,p.py-60,24)}
  for(const b of s.sh){c.fillStyle='#1d1a16';c.beginPath();c.arc(b.px,b.py,12,0,TAU);c.fill();c.fillStyle=COL[b.o.ci][0];c.beginPath();c.arc(b.px,b.py,8.5,0,TAU);c.fill()}
  if(s.live){const l=Math.max(0,Math.ceil(TTIME-s.t));label(c,l+' s',W/2,H-24,30,l<11?'#ffe04d':'#fff')}}};

/* ---------- game: sumo ---------- */
const CX=800,CY=490,SWIN=Games.sumo.goal;
const sumo={...Games.sumo,
 init(s){s.ps.forEach(p=>p.score=0);sumo.round(s)},
 round(s){s.rt=0;s.gap=0;s.tie=0;s.R=375;const n=s.ps.length;s.ps.forEach((p,i)=>{const a=i/n*TAU+.4;Object.assign(p,{px:CX+Math.cos(a)*250,py:CY+Math.sin(a)*250,vx:0,vy:0,cd:0,ds:0,out:0,a:a+Math.PI,by:null,skill:Math.min(1,rnd(.7,1)+[-.25,0,.15,.3][s.cpu])})})},
 step(s,dt){s.rt+=dt;s.R=Math.max(120,375-Math.max(0,s.rt-3)*7.5);const up=s.ps.filter(p=>!p.out);
  for(const p of s.ps){if(p.out){p.out+=dt;continue}
   let x=p.x,y=p.y,t=p.tap;const dc=Math.hypot(p.px-CX,p.py-CY);
   if(p.bot){let q=null,m=1e9;for(const o of up)if(o!==p){const d=Math.hypot(o.px-p.px,o.py-p.py);if(d<m){m=d;q=o}}
    const danger=Math.hypot(p.px+p.vx*.45-CX,p.py+p.vy*.45-CY)>s.R-45;const tx=danger||!q?CX:q.px,ty=danger||!q?CY:q.py,a=Math.atan2(ty-p.py,tx-p.px)+Math.sin(s.t*2+p.ci)*[.6,.3,.15,.05][s.cpu];x=Math.cos(a)*p.skill;y=Math.sin(a)*p.skill;if(!danger&&q&&m<190&&dc<s.R*.75&&Math.random()<dt*[.5,1.6,2.8,4.5][s.cpu])t=1}
   if(Math.hypot(x,y)>.15)p.a=Math.atan2(y,x);
   p.cd=Math.max(0,p.cd-dt);p.ds=Math.max(0,p.ds-dt);
   if(t&&!p.cd){p.cd=p.hk?.3:1.5;p.ds=.4;p.vx+=Math.cos(p.a)*500;p.vy+=Math.sin(p.a)*500;burst(s,p.px,p.py+20,'#fff',8,150);say(s,240,.15,'triangle',.1,500)}
   const f=Math.exp(-1.6*dt);p.vx=(p.vx+x*680*dt)*f;p.vy=(p.vy+y*680*dt)*f;p.px+=p.vx*dt;p.py+=p.vy*dt;
   if(p.hk){const q=Math.hypot(p.px-CX,p.py-CY),m=s.R-34;if(q>m){p.px=CX+(p.px-CX)*m/q;p.py=CY+(p.py-CY)*m/q;p.vx*=-.2;p.vy*=-.2}}
   if(Math.hypot(p.px-CX,p.py-CY)>s.R+8){p.out=.01;burst(s,p.px,p.py,'#fff',20,300);burst(s,p.px,p.py,'#7fd0f5',14,220);pop(s,'Splash!',p.px,p.py-50);say(s,500,.4,'sine',.14,90)}}
  for(let i=0;i<up.length;i++)for(let j=i+1;j<up.length;j++){const a=up[i],b=up[j],dx=b.px-a.px,dy=b.py-a.py,d=Math.hypot(dx,dy)||1;if(d<84){const nx=dx/d,ny=dy/d,o=(84-d)/2;a.px-=nx*o;a.py-=ny*o;b.px+=nx*o;b.py+=ny*o;const v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(v>0){const ka=a.hk?0:(a.ds?.55:1)*(b.hk?1.9:1),kb=b.hk?0:(b.ds?.55:1)*(a.hk?1.9:1),J=v*1.12+30;a.vx-=nx*J*ka;a.vy-=ny*J*ka;b.vx+=nx*J*kb;b.vy+=ny*J*kb;if(v>120){s.fx.push({x:a.px+nx*42,y:a.py+ny*42,vx:0,vy:0,t:.22,r:26,c:'#ffc917'});say(s,140,.12,'square',.07,70)}}}}
  const left=s.ps.filter(p=>!p.out);if(!s.gap&&left.length>1&&left.every(p=>p.hk)&&(s.tie+=dt)>14){s.gap=.01;for(const p of left)p.score++;pop(s,'Draw!',CX,CY-140,'#ffc917')}
  if(!s.gap&&left.length<2){s.gap=.01;if(left[0]){left[0].score++;pop(s,left[0].nm+' wins the round',CX,CY-140,'#ffc917');say(s,520,.4,'triangle',.12,1040)}}
  if(s.gap){s.gap+=dt;if(s.gap>2.2){if(s.ps.some(p=>p.score>=SWIN))s.end=1;else sumo.round(s)}}},
 rank:s=>[...s.ps].sort((a,b)=>b.score-a.score),done:s=>s.end,
 stat:p=>(p.out?'Splash! Out until next round. ':'')+p.score+(p.score==1?' round won':' rounds won'),hud:p=>p.score,ready:p=>!p.out&&!p.cd,
 bg(c){rr(c,0,0,W,H,0,'#1479bd');c.strokeStyle='#2b93d8';c.lineWidth=8;c.lineCap='round';for(let i=0;i<46;i++){const x=20+(i*431)%1560,y=70+(i*197)%820;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+18,y-16,x+36,y);c.quadraticCurveTo(x+54,y-16,x+72,y);c.stroke()}
  const berg=(x,y,k)=>{c.save();c.translate(x,y);c.scale(k,k);c.fillStyle='#0f64a0';c.beginPath();c.ellipse(0,20,120,24,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(-100,18);c.lineTo(-66,-60);c.lineTo(-30,-42);c.lineTo(14,-128);c.lineTo(52,-60);c.lineTo(76,-48);c.lineTo(108,18);c.closePath();c.fill();c.fillStyle='#b5dcf2';c.beginPath();c.moveTo(-100,18);c.lineTo(-66,-60);c.lineTo(-44,-10);c.lineTo(-10,-52);c.lineTo(14,-128);c.lineTo(4,-20);c.lineTo(34,18);c.closePath();c.fill();c.restore()};berg(190,300,1);berg(1420,250,.8);berg(1390,770,1.15);berg(230,770,.7)},
 draw(c,s){const R=s.R,wob=Math.sin(s.t*1.3)*4,disc=(o,f,dy)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<=36;i++){const a=i/36*TAU,k=R+o+Math.sin(a*5+1)*7+Math.sin(a*9)*4;c.lineTo(CX+Math.cos(a)*k,CY+dy+Math.sin(a)*k)}c.fill()};
  const sunk=s.ps.filter(p=>p.out&&p.out<.6);disc(34,'#4fb0e6',wob);disc(16,'#8fcbe8',26);disc(8,'#eef9ff',0);
  c.strokeStyle='#c9e8f6';c.lineWidth=9;c.lineCap='butt';c.beginPath();for(let i=0;i<7;i++){const n=Math.hypot(230,800),ux=230/n,uy=-800/n,x=i*130-420,d=x*uy-400*ux,h=(R-4)**2-d*d;if(h<=0)continue;for(const e of[-1,1]){const v=e*Math.sqrt(h);c[e<0?'moveTo':'lineTo'](CX+d*uy+v*ux,CY-d*ux+v*uy)}}c.stroke();
  c.strokeStyle='#f0443a';c.lineWidth=7;c.setLineDash([22,16]);c.beginPath();c.arc(CX,CY,R-20,0,TAU);c.stroke();c.setLineDash([]);
  for(const p of sunk)buddy(c,p.px,p.py,42*(1-p.out/.6),p.ci,{ko:1});
  for(const p of s.ps.filter(p=>!p.out).sort((a,b)=>a.py-b.py)){c.fillStyle='#8fcbe8';c.beginPath();c.ellipse(p.px-4,p.py+38,36,12,0,0,TAU);c.fill();buddy(c,p.px,p.py,42,p.ci,{lx:Math.cos(p.a),ly:Math.sin(p.a),happy:p.ds>0||s.gap});if(!p.bot)label(c,p.nm,p.px,p.py-(p.ci==1?96:76),24)}}};
return{kart,tanks,sumo}};
