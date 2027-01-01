// The cast of LARO: eighteen characters that go along into every game. Everyone picks one on their phone.
// buddy(c, x, y, r, ci, o) draws whoever sits on place ci (0 to 7). r is the size of the head.
// o: lx, ly where to look, happy, blink, ko, crown, sq squashed, base: a coloured stand, part: 1 all but the face, 2 the face alone, who: somebody else
// The rules for new ones are in DESIGN.md: a head of 50 units, light from the upper right, an ink line all round, eyes with two sparks.
(globalThis.MV ||= {}).cast = 1;
const Cast=({TAU,clamp,COL,calm})=>{
const INK='#1d1a16';
const PUP=['#cb7d43','#a85f30','#e8ab70','#9d552a'];let pupP;
const pupPaths=()=>{const U=(L)=>{const p=new Path2D();for(const[x,y,r]of L){p.moveTo(x+r,y);p.arc(x,y,r,0,TAU)}return p},ring=(cx,cy,a,b,n,r)=>Array.from({length:n},(_,i)=>[cx+Math.cos(i/n*TAU+.2)*a,cy+Math.sin(i/n*TAU+.2)*b,r]),S=L=>{const p=new Path2D();for(const[x,y,r,a]of L){p.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);p.arc(x,y,r,a,a+4.1)}return p};
 return{head:U([[0,0,44],...ring(0,0,41,40,17,10)]),top:U([[-27,-34,15],[0,-40,18],[27,-34,15],[-15,-45,13],[14,-46,13.5],[0,-49,11]]),ear:U([[0,4,13],[6,16,15],[10,31,16.5],[0,34,14],[14,44,12],[2,47,13],[17,24,10]]),muz:U([[0,0,15],...ring(0,0,15,8.5,11,7.5)]),
 cu:S([[-15,-38,7,2.6],[3,-45,7.5,3],[18,-38,6.5,3.4],[-29,-25,5.5,2.4],[30,-25,5.5,3.3],[-33,22,5,1.4],[33,23,5,4.9]]),ec:S([[5,14,6,2.8],[11,29,7,3.2],[4,42,6,2.5]])}};
function pup(c,o,A){const P=pupP||=pupPaths(),[F,D,L,K]=PUP,q=o.part,e=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()},t=calm?0:performance.now()/1000,lx=clamp(o.lx||0,-1,1),ly=clamp(o.ly||0,-1,1),line=(w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap='round'};
 const wag=o.ear??Math.sin(t*3.1)*.07+(o.happy?Math.abs(Math.sin(t*9))*.22:0);
 if(q!==2){
  c.fillStyle=F;c.fill(P.head);c.fill(P.top);
  c.save();c.clip(P.head);c.fillStyle=D;c.beginPath();c.arc(0,0,54,.9069,3.6392);c.arc(12,-14,57,-2.9463,1.2092,true);c.fill();c.restore();
  line(2.6,D+'b0');c.stroke(P.cu);
  for(const s of[-1,1]){c.save();c.translate(s*39,-25);c.scale(s,1);c.rotate(-wag-(s*lx)*.05);c.fillStyle=s<0?K:D;c.fill(P.ear);line(2.6,s<0?'#7d411e':'#8a4a24');c.stroke(P.ec);c.restore()}
  c.fillStyle=A[1];c.beginPath();c.moveTo(-39,27);c.quadraticCurveTo(0,55,39,27);c.quadraticCurveTo(42,34,37,39);c.quadraticCurveTo(0,64,-37,39);c.quadraticCurveTo(-42,34,-39,27);c.fill();c.fillStyle=A[0];c.beginPath();c.moveTo(-32,36);c.quadraticCurveTo(0,55,32,36);c.quadraticCurveTo(18,58,3,68);c.quadraticCurveTo(0,70,-3,68);c.quadraticCurveTo(-18,58,-32,36);c.fill();for(const[x,y]of[[-15,49],[0,54],[15,49],[-7,59],[7,59]])e(x,y,2,2,'#fff');
 }
 if(q===1)return;
 const X=lx*7,Y=ly*5;
 c.save();c.translate(X*.8,20+Y*.7);c.fillStyle=L;c.fill(P.muz);c.restore();
 for(const s of[-1,1]){const x=s*19+X*.7,y=-8+Y*.6;
  if(o.ko){line(5,'#1d1a16');c.beginPath();c.moveTo(x-8,y-8);c.lineTo(x+8,y+8);c.moveTo(x+8,y-8);c.lineTo(x-8,y+8);c.stroke()}
  else if(o.blink){line(4.5,'#1d1a16');c.beginPath();c.arc(x,y-4,9,.35,Math.PI-.35);c.stroke()}
  else{e(x,y,13,14.5,'#fff');e(x+X*.45,y+1+Y*.45,10.2,11.6,'#24150f');e(x+X*.5+3.4,y-3.5+Y*.4,3.7,4.1,'#fff');e(x+X*.5-3.2,y+5+Y*.4,1.8,1.9,'#ffffffcc')}
  e(s*35+X*.3,12,6,4,'#ff8f7d70')}
 const mx=X*.95,my=13+Y*.8;line(3.6,'#1d1a16');
 if(o.happy){c.fillStyle='#4a1c1c';c.beginPath();c.moveTo(mx-11,my+9);c.quadraticCurveTo(mx,my+13,mx+11,my+9);c.quadraticCurveTo(mx+9,my+24,mx,my+24);c.quadraticCurveTo(mx-9,my+24,mx-11,my+9);c.fill();c.fillStyle='#ff7f96';c.beginPath();c.roundRect(mx-6.5,my+14,13,15+(calm?0:Math.sin(t*12)*1.5),6.5);c.fill()}
 else{c.beginPath();c.moveTo(mx,my+5);c.lineTo(mx,my+9);c.arc(mx-6,my+9,6,0,2.5);c.moveTo(mx,my+9);c.arc(mx+6,my+9,6,Math.PI,Math.PI-2.5,true);c.stroke()}
 e(mx,my,9.5,7.2,'#1d1a16');e(mx+2.5,my-2.8,3.4,1.9,'#ffffffb0',-.2);
}
const PAL=['#fbdcc6','#eebfa3','#231a1d','#4d3a3f','#a82155','#7d143c'];
function pal(c,o){const[F,D,H,S,T,U]=PAL,q=o.part,e=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()},t=calm?0:performance.now()/1000,lx=clamp(o.lx||0,-1,1),ly=clamp(o.ly||0,-1,1),sw=Math.sin(t*2.3)*2.2+(o.happy?Math.sin(t*8)*2:0)-lx*2;
 if(q!==2){
  c.fillStyle=H;c.beginPath();c.moveTo(0,-57);c.bezierCurveTo(-36,-58,-53,-30,-52,2);c.bezierCurveTo(-52,26,-58+sw,40,-54+sw,58);c.quadraticCurveTo(-44+sw,67,-27+sw*.6,62);c.lineTo(-20,40);c.lineTo(20,40);c.lineTo(27+sw*.6,62);c.quadraticCurveTo(44+sw,67,54+sw,58);c.bezierCurveTo(58+sw,40,52,26,52,2);c.bezierCurveTo(53,-30,36,-58,0,-57);c.fill();
  c.fillStyle=D;c.fillRect(-10,38,20,12);c.fillStyle=T;c.beginPath();c.moveTo(-12,44);c.quadraticCurveTo(0,49,12,44);c.quadraticCurveTo(26,50,31,68);c.quadraticCurveTo(0,75,-31,68);c.quadraticCurveTo(-26,50,-12,44);c.fill();c.fillStyle=U;c.beginPath();c.moveTo(-12,44);c.quadraticCurveTo(0,49,12,44);c.lineTo(13,50);c.quadraticCurveTo(0,55,-13,50);c.fill();c.fillStyle=F;c.beginPath();c.moveTo(0,53);c.quadraticCurveTo(7,62,0,66);c.quadraticCurveTo(-7,62,0,53);c.fill();
  c.fillStyle=H;for(const s of[-1,1]){c.beginPath();c.moveTo(s*30,10);c.quadraticCurveTo(s*26,44,s*22+sw*.5,60);c.quadraticCurveTo(s*36+sw,70,s*52+sw,60);c.lineTo(s*50,10);c.fill()}
  e(0,5,40,40,F);c.save();c.beginPath();c.ellipse(0,5,40,40,0,0,TAU);c.clip();c.fillStyle=D;c.beginPath();c.rect(-60,-60,120,120);c.ellipse(5,-2,42,42,0,0,TAU,true);c.fill();
  c.fillStyle=D;c.beginPath();c.moveTo(13,-46);c.bezierCurveTo(4,-20,-18,-12,-44,2);c.lineTo(-60,-60);c.lineTo(60,-60);c.lineTo(46,4);c.bezierCurveTo(34,-8,20,-20,13,-46);c.fill();c.restore();
  c.fillStyle=H;c.beginPath();c.moveTo(13,-44);c.bezierCurveTo(4,-25,-16,-17,-34,-8);c.quadraticCurveTo(-41,8,-35,34);c.quadraticCurveTo(-50,22,-50,0);c.bezierCurveTo(-50,-38,-26,-56,2,-56);c.bezierCurveTo(30,-56,50,-36,50,0);c.quadraticCurveTo(50,22,36,34);c.quadraticCurveTo(41,10,36,-6);c.bezierCurveTo(28,-14,18,-24,13,-44);c.fill();
  c.strokeStyle=S;c.lineCap='round';c.lineWidth=3;for(const[a,b,x,y,u,v]of[[4,-49,-22,-42,-37,-18],[12,-50,34,-42,42,-16],[-46,18,-50,34,-45+sw,54],[46,18,50,34,46+sw,54]]){c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(x,y,u,v);c.stroke()}
 }
 if(q===1)return;
 const X=lx*6,Y=ly*4.5;
 for(const s of[-1,1]){const x=s*16.5+X*.7,y=3+Y*.6;c.strokeStyle='#1d1a16';c.lineCap='round';
  if(o.ko){c.lineWidth=5;c.beginPath();c.moveTo(x-7,y-7);c.lineTo(x+7,y+7);c.moveTo(x+7,y-7);c.lineTo(x-7,y+7);c.stroke()}
  else if(o.blink){c.lineWidth=4;c.beginPath();c.arc(x,y-3,8.5,.3,Math.PI-.3);c.stroke()}
  else{e(x,y,10.8,12.2,'#fff');e(x+X*.4,y+1+Y*.4,8,9.6,'#3a221b');e(x+X*.45+2.6,y-2.8+Y*.4,2.9,3.3,'#fff');e(x+X*.45-2.4,y+4.6+Y*.4,1.5,1.6,'#ffffffcc');c.lineWidth=3.6;c.beginPath();c.arc(x,y+1,12,-Math.PI*.9,-Math.PI*.1);c.stroke();c.beginPath();c.moveTo(x+s*11,y-4);c.lineTo(x+s*15,y-8);c.stroke()}
  c.strokeStyle=S;c.lineWidth=2.8;c.beginPath();c.moveTo(x-s*6,y-15.5);c.quadraticCurveTo(x+s*2,y-18.5,x+s*9,y-15);c.stroke();e(s*26+X*.4,18+Y*.3,6.5,4.2,'#ff8fa088')}
 const mx=X*.9,my=18+Y*.7;e(mx,my-2,2.6,1.7,'#e09c80');
 if(o.ko){c.strokeStyle='#8f2f3d';c.lineWidth=3.6;c.beginPath();c.arc(mx,my+13,6,Math.PI+.4,-.4);c.stroke()}
 else{const w=o.happy?13:10,h=o.happy?13:7.5;c.fillStyle='#8f2235';c.beginPath();c.moveTo(mx-w,my+6);c.quadraticCurveTo(mx,my+9,mx+w,my+6);c.quadraticCurveTo(mx+w*.7,my+6+h,mx,my+6+h);c.quadraticCurveTo(mx-w*.7,my+6+h,mx-w,my+6);c.fill();c.save();c.clip();c.fillStyle='#fff';c.fillRect(mx-w,my+4,w*2,o.happy?6.5:5.5);if(o.happy)e(mx,my+20,7,4,'#ff8296');c.restore();c.strokeStyle='#d0475c';c.lineWidth=2.4;c.lineJoin='round';c.beginPath();c.moveTo(mx-w,my+6);c.quadraticCurveTo(mx,my+9,mx+w,my+6);c.quadraticCurveTo(mx+w*.7,my+6+h,mx,my+6+h);c.quadraticCurveTo(mx-w*.7,my+6+h,mx-w,my+6);c.stroke()}
}
function mate(c,k,o){const[b,d]=COL[k],q=o.part,TU=TAU,e=(x,y,a,b2,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b2,r,0,TU);c.fill()},t=calm?0:performance.now()/1000,lx=clamp(o.lx||0,-1,1),ly=clamp(o.ly||0,-1,1),hop=o.happy?Math.sin(t*9)*.12:0,X=lx*7,Y=ly*5,ink='#1d1a16',cap=()=>{c.lineCap=c.lineJoin='round'},arc=(x,y,r,a,z,w,f)=>{cap();c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,z);c.stroke()},sh=(f,g)=>{c.fillStyle=f;c.beginPath();g();c.fill()};
 if(q!==2){
  for(const s of[-1,1]){c.save();const w=s*(Math.sin(t*2.6+k)*.05+hop);
   if(k===2){c.translate(s*26,-34);c.rotate(w);sh(s<0?d:b,()=>{c.moveTo(s*21,18);c.quadraticCurveTo(s*25,-20,s*17,-38);c.quadraticCurveTo(s*-4,-28,s*-18,-6)});sh('#ffc2d0',()=>{c.moveTo(s*14,6);c.quadraticCurveTo(s*18,-14,s*13,-25);c.quadraticCurveTo(s*0,-18,s*-8,-4)})}
   if(k===4){c.save();c.translate(s*44,-16);c.rotate(s*.35+w);e(s*11,0,17,9,s<0?d:b);e(s*12,1,10,5,'#ffc79a');c.restore();sh(s<0?'#8d7b66':'#a89680',()=>{c.moveTo(s*14,-42);c.quadraticCurveTo(s*58,-36,s*52,-76);c.quadraticCurveTo(s*80,-36,s*40,-22)});cap();c.strokeStyle='#6f5f4d';c.lineWidth=2.4;c.beginPath();c.moveTo(s*49,-35);c.lineTo(s*54,-27);c.moveTo(s*57,-44);c.lineTo(s*64,-38);c.stroke()}
   c.restore()}
  if(k===6)for(const[x,y,r]of[[-17,-50,11],[0,-58,14],[17,-50,11]])e(x+Math.sin(t*3)*1.2,y-hop*9,r,r*1.15,'#e8392f');
  e(0,0,50,50,b);c.fillStyle=d;c.beginPath();c.arc(0,0,50,.9069,3.6392);c.arc(11,-13,56,-2.9463,1.2092,true);c.fill();
  e(21,-35,13,6,'#ffffff59',.5);
  if(k===2){cap();c.strokeStyle=d;c.lineWidth=5;for(const[x,y]of[[-10,-33],[0,-30],[10,-33]]){c.beginPath();c.moveTo(x,-45+Math.abs(x)*.2);c.lineTo(x*.9,y);c.stroke()}sh('#f0443a',()=>{c.moveTo(-35,35);c.quadraticCurveTo(0,55,35,35);c.lineTo(32,42);c.quadraticCurveTo(0,62,-32,42)});e(0,55,8.5,8.5,'#ffc917');e(0,57,2.4,2.4,ink)}
  if(k===4)for(const[x,h]of[[-9,-60],[1,-66],[11,-59]])sh(d,()=>{c.moveTo(x-9,-43);c.quadraticCurveTo(x-4,-54,x+2,h);c.quadraticCurveTo(x+8,-52,x+7,-43)});
  if(k===6)for(const s of[-1,1])sh('#e2dccd',()=>{c.moveTo(s*50,0);c.quadraticCurveTo(s*62,10+hop*40,s*50,30);c.quadraticCurveTo(s*42,22,s*44,8)});
 }
 if(q===1)return;
 const sn={2:['#dff5d8',17,11,15],4:['#ffe0bd',27,17,20]}[k];
 if(sn)e(X*.85,sn[3]+Y*.8,sn[1],sn[2],sn[0]);
 for(const s of[-1,1]){const x=s*19+X*.7,y=-9+Y*.6;
  if(o.ko){c.strokeStyle=ink;c.lineWidth=5;cap();c.beginPath();c.moveTo(x-8,y-8);c.lineTo(x+8,y+8);c.moveTo(x+8,y-8);c.lineTo(x-8,y+8);c.stroke()}
  else if(o.blink)arc(x,y-4,9,.35,Math.PI-.35,4.5,ink);
  else{e(x,y,13,14.5,'#fff');e(x+X*.45,y+1+Y*.45,9.6,11.2,ink);e(x+X*.5+3.2,y-3.5+Y*.4,3.6,4,'#fff');e(x+X*.5-3,y+5+Y*.4,1.7,1.8,'#ffffffcc')}
  e(s*35+X*.3,11,6.5,4.4,k===6?'#ff9d9dbb':'#ff9d9d88')}
 const mx=X*.95,my=11+Y*.8,smile=(y,w=6)=>{if(o.ko){arc(mx,y+8,6,Math.PI+.4,-.4,4,ink);return}if(o.happy){sh('#4a1c1c',()=>{c.moveTo(mx-w*1.8,y);c.quadraticCurveTo(mx,y+4,mx+w*1.8,y);c.quadraticCurveTo(mx+w*1.5,y+15,mx,y+15);c.quadraticCurveTo(mx-w*1.5,y+15,mx-w*1.8,y)});e(mx,y+10.5,w*.9,3.6,'#ff7f96')}else{arc(mx-w*.9,y-1,w*.9,0,2.6,3.6,ink);arc(mx+w*.9,y-1,w*.9,.54,Math.PI,3.6,ink)}};
 if(k===2){cap();c.strokeStyle='#14592c';c.lineWidth=2.4;for(const s of[-1,1])for(const h of[0,1]){c.beginPath();c.moveTo(s*27+X*.7,11+h*7+Y*.6);c.lineTo(s*47+X*.5,7+h*11+Y*.5);c.stroke()}smile(my+7,5);sh('#ff6f8f',()=>{c.moveTo(mx-6,my-3);c.quadraticCurveTo(mx,my-5,mx+6,my-3);c.quadraticCurveTo(mx+4,my+4,mx,my+4);c.quadraticCurveTo(mx-4,my+4,mx-6,my-3)})}
 if(k===4){for(const s of[-1,1])e(mx+s*9,my+4,3.6,4.6,'#8a4208',s*.3);smile(my+17,7);arc(mx,my+9,7,.5,Math.PI-.5,3.4,'#ffc917')}
 if(k===6){e(mx-4,my+17,5,8.5,'#e8392f',.15);e(mx+5,my+17,5,8.5,'#e8392f',-.15);if(o.happy)sh('#d97a00',()=>{c.moveTo(mx-10,my+2);c.lineTo(mx+10,my+2);c.quadraticCurveTo(mx+3,my+17,mx,my+17);c.quadraticCurveTo(mx-3,my+17,mx-10,my+2)});sh('#ffb01e',()=>{c.moveTo(mx-14,my+1);c.quadraticCurveTo(mx,my-13,mx+14,my+1);c.quadraticCurveTo(mx+5,my+(o.happy?6:5),mx,my+(o.happy?7:13));c.quadraticCurveTo(mx-5,my+(o.happy?6:5),mx-14,my+1)});for(const s of[-1,1])e(mx+s*4,my-3,1.3,1.8,'#a86200')}
}
function mart(c,o,A){const q=o.part,F='#f6c79f',D='#e0a679',H='#2b211f',S='#57453f',t=calm?0:performance.now()/1000,lx=clamp(o.lx||0,-1,1),ly=clamp(o.ly||0,-1,1),e=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()},sh=(f,g)=>{c.fillStyle=f;c.beginPath();g();c.fill()},L=(w,f)=>{c.lineWidth=w;c.strokeStyle=f;c.lineCap=c.lineJoin='round'};
 const sway=Math.sin(t*2.7)*1.6+(o.happy?Math.sin(t*9)*2.4:0);
 if(q!==2){
  c.fillStyle=D;c.fillRect(-11,38,22,12);sh(A[0],()=>{c.moveTo(-13,45);c.quadraticCurveTo(0,55,13,45);c.quadraticCurveTo(30,49,36,68);c.quadraticCurveTo(0,76,-36,68);c.quadraticCurveTo(-30,49,-13,45)});L(4,A[1]);c.beginPath();c.moveTo(-14,46);c.quadraticCurveTo(0,57,14,46);c.stroke();
  for(const s of[-1,1]){e(s*43,7,7.5,10.5,s<0?D:F);e(s*43,7,3.4,5.6,s<0?'#cd9064':D)}
  sh(H,()=>{c.ellipse(0,-8,44.5,42,0,Math.PI,TAU);c.lineTo(42,2);c.lineTo(-42,2)});
  e(0,5,41,41,F);c.save();c.beginPath();c.ellipse(0,5,41,41,0,0,TAU);c.clip();c.fillStyle=D;c.beginPath();c.rect(-60,-60,120,120);c.ellipse(6,-3,43,43,0,0,TAU,true);c.fill();c.restore();
  sh(H,()=>{c.moveTo(-42,2);c.lineTo(-45,-16);c.quadraticCurveTo(-52,-30,-50+sway*.5,-44);c.quadraticCurveTo(-42,-42,-36,-38);c.quadraticCurveTo(-38,-54,-30+sway,-67);c.quadraticCurveTo(-22,-60,-17,-52);c.quadraticCurveTo(-13,-70,0+sway,-82);c.quadraticCurveTo(4,-70,6,-58);c.quadraticCurveTo(14,-70,27+sway,-76);c.quadraticCurveTo(27,-62,25,-51);c.quadraticCurveTo(36,-56,47+sway*.6,-57);c.quadraticCurveTo(43,-44,42,-34);c.quadraticCurveTo(48,-20,43,2);c.lineTo(38,-3);c.quadraticCurveTo(38,-14,34,-21);c.quadraticCurveTo(24,-17,17,-26);c.quadraticCurveTo(8,-16,-2,-25);c.quadraticCurveTo(-12,-15,-20,-24);c.quadraticCurveTo(-28,-18,-35,-18);c.quadraticCurveTo(-38,-10,-38,-3)});
  L(3,S);for(const[a,b,x,y,u,v]of[[-27,-33,-30,-46,-27+sway,-57],[-8,-34,-8,-54,-2+sway,-70],[11,-34,14,-52,22+sway,-65],[28,-32,33,-42,40+sway*.6,-50]]){c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(x,y,u,v);c.stroke()}
 }
 if(q===1)return;
 const X=lx*6,Y=ly*4.5;
 for(const s of[-1,1]){const x=s*17+X*.7,y=2+Y*.6;
  L(5,H);c.beginPath();c.moveTo(x-s*8,y-17);c.quadraticCurveTo(x+s*3,y-21,x+s*11,y-15.5);c.stroke();
  e(x,y,13.5,12.5,'#ffffff66');
  if(o.ko){L(4.6,'#1d1a16');c.beginPath();c.moveTo(x-6,y-6);c.lineTo(x+6,y+6);c.moveTo(x+6,y-6);c.lineTo(x-6,y+6);c.stroke()}
  else if(o.blink){L(4,'#1d1a16');c.beginPath();c.arc(x,y-3,7.5,.35,Math.PI-.35);c.stroke()}
  else{e(x,y,10,11,'#fff');e(x+X*.35,y+.8+Y*.4,7.6,9,'#34211a');e(x+X*.4+2.5,y-2.6+Y*.4,2.7,3.1,'#fff');e(x+X*.4-2.2,y+4.2+Y*.4,1.4,1.5,'#ffffffcc')}
  L(2.8,'#2a2530');c.beginPath();c.roundRect(x-14,y-12.5,28,25,11);c.stroke();c.beginPath();c.moveTo(x+s*14,y-3);c.lineTo(s*41,y-5);c.stroke();
  e(s*29+X*.4,18+Y*.3,6,4,'#f58f7e77')}
 L(2.8,'#2a2530');c.beginPath();c.moveTo(-3+X*.7,1+Y*.6);c.quadraticCurveTo(X*.7,-2+Y*.6,3+X*.7,1+Y*.6);c.stroke();
 const mx=X*.9,my=18+Y*.7;e(mx,my-4,4.4,2.9,D);
 if(o.ko){L(4,'#7a3038');c.beginPath();c.arc(mx,my+14,6.5,Math.PI+.4,-.4);c.stroke()}
 else{const w=o.happy?15:13,h=o.happy?15:11;sh('#7c2b36',()=>{c.moveTo(mx-w,my+4);c.quadraticCurveTo(mx,my+8,mx+w,my+4);c.quadraticCurveTo(mx+w*.75,my+4+h,mx,my+4+h);c.quadraticCurveTo(mx-w*.75,my+4+h,mx-w,my+4)});c.save();c.clip();c.fillStyle='#fff';c.fillRect(mx-w,my+2,w*2,7.5);e(mx,my+5+h,8,4,'#ff8296');c.restore()}
}
function dax(c,o,v,A){const q=o.part,[B,S,E,G,T,N]=v?['#70503f','#553a2e','#5f4133','#8a6552','#d68f50','#8f5d57']:['#3a3236','#241e22','#292226','#5d5157','#cf8242','#1a1718'],U='#eab887',t=calm?0:performance.now()/1000,lx=clamp(o.lx||0,-1,1),ly=clamp(o.ly||0,-1,1),X=lx*7,Y=ly*5,e=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()},sh=(f,g)=>{c.fillStyle=f;c.beginPath();g();c.fill()},L=(w,f)=>{c.lineWidth=w;c.strokeStyle=f;c.lineCap=c.lineJoin='round'},open=o.happy||v&&!o.ko&&!o.blink;
 if(q!==2){
  sh(B,()=>{c.moveTo(0,-50);c.bezierCurveTo(30,-50,44,-28,43,0);c.bezierCurveTo(43,28,26,47,0,47);c.bezierCurveTo(-26,47,-43,28,-43,0);c.bezierCurveTo(-44,-28,-30,-50,0,-50)});
  c.save();c.clip();c.fillStyle=S;c.beginPath();c.rect(-60,-60,120,120);c.ellipse(9,-8,48,50,0,0,TAU,true);c.fill();for(const s of[-1,1])e(s*30,24,17,20,T,s*-.5);c.restore();e(15,-37,13,5.5,'#ffffff30',.45);
  for(const s of[-1,1]){c.save();c.translate(s*33,-35);c.scale(s,1);c.rotate(-Math.sin(t*2.8+v*2)*.06-(o.happy?Math.abs(Math.sin(t*9))*.3:0)-s*lx*.05);sh(s<0?S:E,()=>{c.moveTo(-9,-4);c.bezierCurveTo(4,-14,20,0,25,26);c.bezierCurveTo(31,54,30,76,16,77);c.bezierCurveTo(-2,77,-1,52,3,34);c.bezierCurveTo(4,18,-2,8,-9,-4)});L(3,G+'99');c.beginPath();c.moveTo(13,13);c.quadraticCurveTo(21,34,20,56);c.stroke();c.restore()}
  sh(A[1],()=>{c.moveTo(-34,34);c.quadraticCurveTo(0,58,34,34);c.lineTo(32,43);c.quadraticCurveTo(0,68,-32,43)});e(0,59,8.5,8.5,'#ffc917');sh('#fff6e0',()=>{c.roundRect(-4,57.5,8,3,1.5);for(const s of[-1,1])for(const h of[-1,1]){c.moveTo(s*4+2,59+h*1.4);c.arc(s*4,59+h*1.4,2,0,TAU)}});c.save();c.restore();L(3.4,A[0]);c.beginPath();c.moveTo(-32,39);c.quadraticCurveTo(-18,51,-10,54);c.moveTo(32,39);c.quadraticCurveTo(18,51,10,54);c.stroke()}
 if(q===1)return;
 e(X*.8,19+Y*.8,21,19,T);e(X*.8,27+Y*.8,15,9,U);sh(B,()=>{c.moveTo(-11+X*.5,-14+Y*.5);c.quadraticCurveTo(-8+X*.8,4,-9+X,15+Y);c.lineTo(9+X,15+Y);c.quadraticCurveTo(8+X*.8,4,11+X*.5,-14+Y*.5)});
 for(const s of[-1,1]){const x=s*19+X*.7,y=-7+Y*.6;e(x-s*2,y-21,6,4.6,T,s*.35);
  if(o.ko){L(5,'#fff6e0');c.beginPath();c.moveTo(x-7,y-7);c.lineTo(x+7,y+7);c.moveTo(x+7,y-7);c.lineTo(x-7,y+7);c.stroke()}
  else if(o.blink){L(4.5,v?'#1d1a16':'#a8979e');c.beginPath();c.arc(x,y-4,8.5,.35,Math.PI-.35);c.stroke()}
  else{e(x,y,12.5,13.5,'#fff');e(x+X*.45,y+1+Y*.45,9.6,10.8,v?'#9a6b2f':'#4a2c1b');e(x+X*.45,y+1+Y*.45,v?6:8,v?7:9,'#1d1412');e(x+X*.5+3.2,y-3+Y*.4,3.4,3.8,'#fff');e(x+X*.5-3,y+5+Y*.4,1.6,1.7,'#ffffffcc');
   if(!v&&!o.happy){c.save();c.beginPath();c.ellipse(x,y,13.4,14.4,0,0,TAU);c.clip();c.fillStyle=E;c.fillRect(x-15,y-16,30,11);c.restore();L(3,'#151113');c.beginPath();c.moveTo(x-12,y-5);c.lineTo(x+12,y-5);c.stroke()}}}
 const mx=X,my=15+Y;
 if(open){sh('#5a1f26',()=>{c.moveTo(mx-13,my+9);c.quadraticCurveTo(mx,my+14,mx+13,my+9);c.quadraticCurveTo(mx+10,my+25,mx,my+25);c.quadraticCurveTo(mx-10,my+25,mx-13,my+9)});sh('#ff7f96',()=>c.roundRect(mx-6.5,my+14,13,16+Math.sin(t*12)*1.4,6.5))}
 else if(o.ko){L(3.6,'#1d1412');c.beginPath();c.arc(mx,my+17,6,Math.PI+.4,-.4);c.stroke()}
 else{L(3.4,'#1d1412');c.beginPath();c.moveTo(mx,my+4);c.lineTo(mx,my+10);c.arc(mx-6.5,my+10,6.5,0,2.5);c.moveTo(mx,my+10);c.arc(mx+6.5,my+10,6.5,Math.PI,Math.PI-2.5,true);c.stroke()}
 e(mx,my,10.5,7.6,N);e(mx+2.8,my-2.8,3.6,1.9,'#ffffff90',-.2)
}
const KIN={bibi:{F:'#fbd7b4',D:'#e9b38c',H:'#3b241d',S:'#7a4f3c',T:'#9c8277',U:'#7f675d',E:'#5b3a24'},bara:{F:'#eab487',D:'#cf9264',H:'#1f1a1c',S:'#4b4146',T:'#3f4668',U:'#2c3250',E:'#2f1d15'},halo:{F:'#f3c69f',D:'#d9a277',H:'#1e1a1c',S:'#4d4549',T:'#b3aaa8',U:'#857c7c',E:'#2f1d15'}};
function kin(c,o,w){const{F,D,H,S,T,U,E}=KIN[w],q=o.part,bibi=w==='bibi',bara=w==='bara',halo=w==='halo',t=calm?0:performance.now()/1000,lx=clamp(o.lx||0,-1,1),ly=clamp(o.ly||0,-1,1),e=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()},sh=(f,g)=>{c.fillStyle=f;c.beginPath();g();c.fill()},L=(w,f)=>{c.lineWidth=w;c.strokeStyle=f;c.lineCap=c.lineJoin='round'},ln=(w,f,g)=>{L(w,f);c.beginPath();g();c.stroke()},sw=Math.sin(t*2.2)*2+(o.happy?Math.sin(t*8)*2:0);
 if(q!==2){
  if(bibi)sh(H,()=>{c.moveTo(0,-56);c.bezierCurveTo(-38,-58,-55,-28,-54,4);c.bezierCurveTo(-54,26,-64+sw,36,-58+sw,56);c.quadraticCurveTo(-54+sw,70,-36+sw*.6,66);c.lineTo(-20,40);c.lineTo(20,40);c.lineTo(34+sw*.6,62);c.quadraticCurveTo(52+sw,64,54+sw,46);c.bezierCurveTo(56,26,54,20,53,2);c.bezierCurveTo(54,-30,37,-57,0,-56)});
  c.fillStyle=D;c.fillRect(-11,38,22,14);
  sh(T,()=>{c.moveTo(-14,45);c.quadraticCurveTo(0,bibi?60:54,14,45);c.quadraticCurveTo(30,49,36,68);c.quadraticCurveTo(0,76,-36,68);c.quadraticCurveTo(-30,49,-14,45)});
  if(bibi){ln(3,U,()=>{c.moveTo(-14,46);c.quadraticCurveTo(0,61,14,46)});ln(2.6,'#eee6da',()=>{c.moveTo(-11,45);c.quadraticCurveTo(-7,62,0,71);c.quadraticCurveTo(7,62,11,45)})}
  if(bara){sh(F,()=>{c.moveTo(-7,48);c.lineTo(7,48);c.lineTo(0,61)});for(const s of[-1,1]){sh('#cfd0d6',()=>{c.moveTo(s*5,49);c.lineTo(s*15,44);c.lineTo(s*17,57);c.lineTo(s*9,61)});sh(U,()=>{c.moveTo(s*9,46);c.lineTo(s*17,44);c.lineTo(s*21,56);c.lineTo(s*12,61)})}ln(2,U,()=>{c.moveTo(0,61);c.lineTo(0,73)});e(4,67,1.7,1.7,'#e7d9b4')}
  if(halo){for(const[x,y,a]of[[-27,60,.6],[-20,69,0],[22,68,.4],[29,61,-.6],[-31,67,.2]])e(x,y,5,3,U,a);sh(F,()=>{c.moveTo(-9,47);c.lineTo(9,47);c.lineTo(0,69)});for(const s of[-1,1])sh('#857c7c',()=>{c.moveTo(s*7,47);c.lineTo(s*15,43);c.lineTo(s*23,55);c.lineTo(s*8,62)});ln(2.6,'#e9edf2',()=>{c.moveTo(-10,48);c.quadraticCurveTo(0,66,10,48)});ln(1.2,'#8f98a5',()=>{c.moveTo(-9,51);c.quadraticCurveTo(0,67,9,51)})}
  if(!bibi)for(const s of[-1,1]){e(s*42.5,8,7.5,10.5,s<0?D:F);e(s*42.5,8,3.4,5.6,s<0?'#bd7d52':D)}
  if(halo){e(-43,11,4.6,5.2,'#fff');c.fillStyle='#fff';c.beginPath();c.roundRect(-45.5,12,4.6,11,2.3);c.fill();e(-43,10.5,1.7,1.7,'#b9bec8')}
  if(!bibi)sh(H,()=>{c.ellipse(0,-6,bara?46:44,bara?46:42,0,Math.PI,TAU);c.lineTo(bara?44:42,8);c.lineTo(bara?-44:-42,8)});
  const a=bibi?39:40.5;e(0,5,a,41,F);c.save();c.beginPath();c.ellipse(0,5,a,41,0,0,TAU);c.clip();c.fillStyle=D;c.beginPath();c.rect(-60,-60,120,120);c.ellipse(6,-3,43,43.5,0,0,TAU,true);c.fill();c.restore();
  if(bibi){
   sh(H,()=>{c.moveTo(-14,-46);c.bezierCurveTo(-24,-30,-32,-20,-35,0);c.bezierCurveTo(-36,20,-28,34,-26+sw*.5,48);c.bezierCurveTo(-24+sw*.5,60,-30+sw,70,-44+sw,70);c.bezierCurveTo(-64+sw,66,-58+sw,48,-58+sw*.5,38);c.bezierCurveTo(-58,24,-52,16,-52,0);c.bezierCurveTo(-54,-36,-30,-57,-2,-57);c.bezierCurveTo(32,-57,53,-34,52,2);c.bezierCurveTo(52,18,57,28,56+sw*.5,42);c.bezierCurveTo(56+sw,58,44+sw,62,34+sw*.6,58);c.bezierCurveTo(30,46,38,24,37,4);c.bezierCurveTo(34,-18,8,-26,-14,-46)});
   for(const[A,B,x,y,u,v]of[[-18,-49,-42,-36,-44,-6],[-4,-51,30,-44,42,-14],[2,-46,24,-36,34,-20],[-46,12,-50,32,-50+sw*.6,54],[46,12,49,30,48+sw*.6,46]])ln(3,S,()=>{c.moveTo(A,B);c.quadraticCurveTo(x,y,u,v)});
   for(const s of[-1,1]){ln(1.6,'#d9b45c',()=>{c.moveTo(s*35,22);c.lineTo(s*35,29)});sh('#e8c56a',()=>{c.moveTo(s*35,27);c.quadraticCurveTo(s*35+5,34,s*35,40);c.quadraticCurveTo(s*35-5,34,s*35,27)})}}
  if(bara){
   sh(H,()=>{c.moveTo(-44,10);c.bezierCurveTo(-52,-8,-54,-38,-30,-54);c.bezierCurveTo(-16,-64,20,-66,36,-50);c.bezierCurveTo(54,-36,51,-8,44,10);c.quadraticCurveTo(41,0,39,-10);c.quadraticCurveTo(36,-22,26,-29);c.quadraticCurveTo(24,-20,19+sw*.5,-12);c.quadraticCurveTo(17,-20,15,-25);c.quadraticCurveTo(12,-16,5+sw*.5,-9);c.quadraticCurveTo(5,-18,3,-24);c.quadraticCurveTo(-4,-15,-13+sw*.3,-12);c.quadraticCurveTo(-10,-18,-11,-22);c.quadraticCurveTo(-26,-16,-36,-6);c.quadraticCurveTo(-40,0,-44,10)});
   for(const[A,B,x,y,u,v]of[[-34,-44,-44,-32,-43,-12],[-14,-53,-24,-40,-27,-24],[4,-55,2,-42,5,-28],[20,-52,30,-44,31,-32],[36,-42,45,-28,43,-10]])ln(3,S,()=>{c.moveTo(A,B);c.quadraticCurveTo(x,y,u,v)})}
  if(halo){
   sh('#3a3336',()=>{c.moveTo(-41,10);c.quadraticCurveTo(-48,-14,-40,-32);c.lineTo(40,-32);c.quadraticCurveTo(48,-14,41,10);c.quadraticCurveTo(38,0,37,-12);c.lineTo(30,-24);c.lineTo(-30,-24);c.lineTo(-37,-12);c.quadraticCurveTo(-38,0,-41,10)});
   sh(H,()=>{c.moveTo(-43,-18);c.bezierCurveTo(-50,-42,-36,-58,-18,-59);c.bezierCurveTo(-6,-68,18,-69,26+sw*.5,-63);c.bezierCurveTo(44,-60,51,-38,43,-16);c.quadraticCurveTo(39,-24,33,-27);c.quadraticCurveTo(26,-20,17,-20);c.quadraticCurveTo(20,-25,20,-28);c.quadraticCurveTo(8,-18,-6,-19);c.quadraticCurveTo(-2,-24,-3,-28);c.quadraticCurveTo(-16,-18,-30,-20);c.quadraticCurveTo(-37,-20,-43,-18)});
   for(const[A,B,x,y,u,v]of[[-37,-28,-36,-46,-20,-52],[-22,-28,-18,-46,0,-56],[-4,-31,4,-48,20,-56],[16,-31,26,-42,36,-46]])ln(3,S,()=>{c.moveTo(A,B);c.quadraticCurveTo(x,y,u,v)})}
 }
 if(q===1)return;
 const X=lx*6,Y=ly*4.5,ink='#1d1a16';
 for(const s of[-1,1]){const x=s*16.8+X*.7,y=3+Y*.6;
  if(bibi)ln(3,'#5d3b2e',()=>{c.moveTo(x-s*8,y-16);c.quadraticCurveTo(x+s*2,y-20,x+s*10,y-15)});else if(bara)ln(5.6,H,()=>{c.moveTo(x-s*8,y-15);c.quadraticCurveTo(x+s*2,y-19,x+s*11,y-14)});else ln(5,H,()=>{c.moveTo(x-s*7,y-17);c.lineTo(x+s*10,y-18.5)});
  if(halo){c.fillStyle='#f3a034';c.beginPath();c.roundRect(x-14,y-10.5,28,23,7);c.fill()}
  if(o.ko)ln(4.8,ink,()=>{c.moveTo(x-7,y-7);c.lineTo(x+7,y+7);c.moveTo(x+7,y-7);c.lineTo(x-7,y+7)});
  else if(o.blink)ln(4,ink,()=>c.arc(x,y-3,8,.35,Math.PI-.35));
  else{if(halo){c.save();c.beginPath();c.roundRect(x-14,y-10.5,28,23,7);c.clip();e(x,y+1,9.4,9.8,'#ffe3a6')}else e(x,y,10.4,bara?10.6:11.6,'#fff');e(x+X*.4,y+1+Y*.4,halo?7:7.8,halo?8:bara?8.6:9.2,E);e(x+X*.45+2.5,y-2.5+Y*.4,2.7,3,'#fff');e(x+X*.45-2.3,y+4.4+Y*.4,1.4,1.5,'#ffffffcc');if(halo)c.restore();
   if(bibi){ln(3.4,ink,()=>c.arc(x,y+.8,11.4,-Math.PI*.88,-Math.PI*.12));ln(3,ink,()=>{c.moveTo(x+s*10.5,y-3.5);c.lineTo(x+s*14,y-6.5)})}if(bara)ln(3.4,ink,()=>{c.moveTo(x-10.5,y-4);c.quadraticCurveTo(x,y-12.5,x+10.5,y-4)})}
  if(halo){c.fillStyle='#ffffff55';c.beginPath();c.moveTo(x-10,y-9);c.lineTo(x-4,y-9);c.lineTo(x-10,y+3);c.fill();L(4.4,'#17151a');c.beginPath();c.roundRect(x-14.5,y-11,29,24,7.5);c.stroke();ln(3.6,'#17151a',()=>{c.moveTo(x+s*14.5,y-6);c.lineTo(s*41,y-6)})}
  e(s*28+X*.4,19+Y*.3,6.3,4,'#f58f7e66')}
 if(halo)ln(3.8,'#17151a',()=>{c.moveTo(-3+X*.7,-1+Y*.6);c.quadraticCurveTo(X*.7,-4+Y*.6,3+X*.7,-1+Y*.6)});
 const mx=X*.9,my=18+Y*.7;e(mx,my-3,bara?5:bibi?3:4,bara?3.2:bibi?2:2.7,D);
 const grin=(w,h,lip)=>{const g=()=>{c.moveTo(mx-w,my+5);c.quadraticCurveTo(mx,my+9,mx+w,my+5);c.quadraticCurveTo(mx+w*.72,my+5+h,mx,my+5+h);c.quadraticCurveTo(mx-w*.72,my+5+h,mx-w,my+5)};sh('#7c2b36',g);c.save();c.clip();c.fillStyle='#fff';c.fillRect(mx-w,my+3,w*2,6.6);if(h>10)e(mx,my+6+h,7,4,'#ff8296');c.restore();if(lip)ln(2.4,lip,g)};
 if(o.ko)ln(4,'#7a3038',()=>c.arc(mx,my+14,6.5,Math.PI+.4,-.4));
 else if(bibi)grin(o.happy?14:11.5,o.happy?13:8,'#d9716a');
 else if(bara){if(o.happy)grin(14,13);else{ln(4.2,'#b4604f',()=>{c.moveTo(mx-10,my+8);c.quadraticCurveTo(mx+1,my+14,mx+12,my+6)})}}
 else if(o.happy)grin(13,12.5);
 else{sh('#d5707a',()=>{c.moveTo(mx-7.5,my+10);c.quadraticCurveTo(mx-4,my+4,mx,my+6.5);c.quadraticCurveTo(mx+4,my+4,mx+7.5,my+10);c.quadraticCurveTo(mx+4,my+17.5,mx,my+17);c.quadraticCurveTo(mx-4,my+17.5,mx-7.5,my+10)});ln(2.2,'#97404d',()=>{c.moveTo(mx-5,my+10.5);c.quadraticCurveTo(mx,my+9,mx+5,my+10.5)})}
}
const FOLK={lola:['#f2c8a2','#d7a07a','#e4e2e8','#b7b3c0','#8a5fb0','#694389'],kuya:['#dca06f','#bb7c4c','#2a201d','#54423b','#f4f1ea','#c5bdad'],afro:['#a86b43','#87502e','#2a1a16','#5a3c33','#ff8a1e','#c9600a'],hoops:['#b9794c','#955a33','#1d1816','#453a36','#2f6be0','#1d48a8']};
function folk(c,o,w){const[F,D,H,S,T,U]=FOLK[w],q=o.part,t=calm?0:performance.now()/1000,lx=clamp(o.lx||0,-1,1),ly=clamp(o.ly||0,-1,1),e=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()},sh=(f,g)=>{c.fillStyle=f;c.beginPath();g();c.fill()},ln=(w,f,g)=>{c.lineWidth=w;c.strokeStyle=f;c.lineCap=c.lineJoin='round';c.beginPath();g();c.stroke()},sw=Math.sin(t*2.5)*1.6+(o.happy?Math.sin(t*8)*2:0),is=(...a)=>a.includes(w),X=lx*6,Y=ly*4.5,ink='#1d1a16';
 if(q!==2){
  if(w==='afro'){for(let i=0;i<14;i++){const a=i/14*TAU;e(Math.cos(a)*41,-12+Math.sin(a)*38,17,17,H)}e(0,-14,46,44,H)}
  if(w==='lola'){e(0+sw*.4,-58,17,14,H);ln(2.6,S,()=>{c.moveTo(-9,-60);c.quadraticCurveTo(0,-70,9,-60)});sh(H,()=>{c.ellipse(0,-4,46,46,0,Math.PI*.95,TAU*1.025)})}
  if(w!=='hijab'){c.fillStyle=D;c.fillRect(-11,38,22,14);sh(T,()=>{c.moveTo(-14,45);c.quadraticCurveTo(0,w==='hoops'?64:55,14,45);c.quadraticCurveTo(30,49,36,68);c.quadraticCurveTo(0,76,-36,68);c.quadraticCurveTo(-30,49,-14,45)});ln(4,w==='hoops'?'#fff':U,()=>{c.moveTo(-14,46);c.quadraticCurveTo(0,w==='hoops'?65:57,14,46)});
   if(w==='hoops'){sh(F,()=>{c.moveTo(-34,69);c.quadraticCurveTo(-36,54,-22,48);c.quadraticCurveTo(-23,62,-25,71)});sh(F,()=>{c.moveTo(34,69);c.quadraticCurveTo(36,54,22,48);c.quadraticCurveTo(23,62,25,71)})}
   if(w==='kuya'){sh('#ff8fa6',()=>{c.moveTo(14,44);c.quadraticCurveTo(28,47,32,54);c.lineTo(29,73);c.lineTo(17,74);c.quadraticCurveTo(20,58,14,44)});ln(2,'#fff',()=>{c.moveTo(18,67);c.lineTo(30,66);c.moveTo(18.5,62);c.lineTo(31,61)})}
   for(const s of[-1,1]){e(s*42.5,8,7.5,10.5,s<0?D:F);e(s*42.5,8,3.4,5.6,s<0?'#00000033':D)}}
  if(is('kuya','kid','hoops','pix'))sh(H,()=>{c.ellipse(0,-6,43.5,41,0,Math.PI,TAU);c.lineTo(42,6);c.lineTo(-42,6)});
  e(0,5,w==='hijab'?36:40.5,w==='hijab'?38:41,F);c.save();c.beginPath();c.ellipse(0,5,w==='hijab'?36:40.5,w==='hijab'?38:41,0,0,TAU);c.clip();c.fillStyle=D;c.beginPath();c.rect(-60,-60,120,120);c.ellipse(6,-3,43,43.5,0,0,TAU,true);c.fill();c.restore();
  if(w==='lola'){sh(H,()=>{c.moveTo(-44,6);c.bezierCurveTo(-52,-34,-30,-52,0,-52);c.bezierCurveTo(30,-52,52,-34,44,6);c.quadraticCurveTo(38,-20,0,-33);c.quadraticCurveTo(-38,-20,-44,6)});for(const s of[-1,1]){ln(2.6,S,()=>{c.moveTo(s*4,-46);c.quadraticCurveTo(s*30,-38,s*40,-14)});e(s*42,22,3.4,3.4,'#fff6e0')}}
  if(w==='kuya'){sh('#2fb457',()=>{c.moveTo(-45,-14);c.bezierCurveTo(-46,-62,46,-62,45,-14);c.quadraticCurveTo(0,-26,-45,-14)});sh('#f4f1ea',()=>{c.moveTo(-24,-18.5);c.bezierCurveTo(-22,-52,22,-52,24,-18.5);c.quadraticCurveTo(0,-23,-24,-18.5)});sh('#1c8440',()=>{c.moveTo(-43,-15);c.quadraticCurveTo(0,-32,43,-15);c.quadraticCurveTo(30,-7,0,-8);c.quadraticCurveTo(-30,-7,-43,-15)});e(0,-50,4,3,'#1c8440');e(0,-34,7,7,'#f0443a')}
  if(w==='afro'){ln(9,'#ffc917',()=>{c.moveTo(-40,-14);c.quadraticCurveTo(0,-36,40,-14)});for(const x of[-24,0,24])e(x,-25.5+Math.abs(x)*.13,2.6,2.6,'#f0443a');for(const s of[-1,1])ln(3,'#ffc917',()=>{c.arc(s*43,26,7,0,TAU)})}
  if(w==='hoops'){sh(H,()=>{c.moveTo(-41,-8);c.bezierCurveTo(-44,-50,44,-50,41,-8);c.quadraticCurveTo(36,-20,30,-23);c.lineTo(-30,-23);c.quadraticCurveTo(-36,-20,-41,-8)});ln(9,'#fff',()=>{c.moveTo(-40,-13);c.quadraticCurveTo(0,-27,40,-13)});ln(3,'#f0443a',()=>{c.moveTo(-40,-13);c.quadraticCurveTo(0,-27,40,-13)})}
 }
 if(q===1)return;
 for(const s of[-1,1]){const x=s*16.8+X*.7,y=3+Y*.6;
  if(w!=='kuya'||1)ln(w==='lola'?3.4:4.4,w==='lola'?'#b7b3c0':w==='hijab'?'#3b2a22':w==='pix'?'#c94681':H,()=>{c.moveTo(x-s*8,y-16);c.quadraticCurveTo(x+s*2,y-20,x+s*10,y-15)});
  if(o.ko)ln(4.8,ink,()=>{c.moveTo(x-7,y-7);c.lineTo(x+7,y+7);c.moveTo(x+7,y-7);c.lineTo(x-7,y+7)});
  else if(o.blink||w==='lola'&&o.happy)ln(4,ink,()=>o.happy?c.arc(x,y+4,8,-Math.PI+.35,-.35):c.arc(x,y-3,8,.35,Math.PI-.35));
  else{e(x,y,10.6,11.8,'#fff');e(x+X*.4,y+1+Y*.4,7.8,9.4,w==='pix'?'#24566e':'#2f1d15');e(x+X*.45+2.5,y-2.5+Y*.4,2.7,3,'#fff');e(x+X*.45-2.3,y+4.4+Y*.4,1.4,1.5,'#ffffffcc');if(is('hijab','afro','pix'))ln(3.2,ink,()=>{c.arc(x,y+.8,11.6,-Math.PI*.88,-Math.PI*.12);c.moveTo(x+s*10.5,y-3.5);c.lineTo(x+s*14,y-6.5)})}
  if(w==='lola')ln(2.8,'#c0872a',()=>{c.arc(x,y,14,0,TAU);c.moveTo(x+s*14,y-2);c.lineTo(s*41,y-3)});
  e(s*28+X*.4,19+Y*.3,6.3,4,'#f2766a66')}
 if(w==='lola')ln(2.8,'#c0872a',()=>{c.moveTo(-3+X*.7,1+Y*.6);c.quadraticCurveTo(X*.7,-2+Y*.6,3+X*.7,1+Y*.6)});
 const mx=X*.9,my=18+Y*.7;e(mx,my-3,4.2,2.8,D);
 const grin=(w,h)=>{const g=()=>{c.moveTo(mx-w,my+5);c.quadraticCurveTo(mx,my+9,mx+w,my+5);c.quadraticCurveTo(mx+w*.72,my+5+h,mx,my+5+h);c.quadraticCurveTo(mx-w*.72,my+5+h,mx-w,my+5)};sh('#7c2b36',g);c.save();c.clip();c.fillStyle='#fff';c.fillRect(mx-w,my+3,w*2,6.6);if(h>10)e(mx,my+6+h,7,4,'#ff8296');c.restore()};
 if(o.ko)ln(4,'#7a3038',()=>c.arc(mx,my+15,6.5,Math.PI+.4,-.4));else if(o.happy)grin(13,12.5);else if(is('kid','hoops','afro'))grin(11.5,9);else ln(3.8,w==='hijab'||w==='lola'?'#b0505a':'#7a3038',()=>c.arc(mx,my+1,9,.35,Math.PI-.35));
 if(w==='kuya')sh(H,()=>{c.moveTo(mx,my);c.quadraticCurveTo(mx+12,my-2,mx+17,my+8);c.quadraticCurveTo(mx+8,my+8,mx,my+5);c.quadraticCurveTo(mx-8,my+8,mx-17,my+8);c.quadraticCurveTo(mx-12,my-2,mx,my)});
}
function wild(c,o,w){const q=o.part,t=calm?0:performance.now()/1000,lx=clamp(o.lx||0,-1,1),ly=clamp(o.ly||0,-1,1),X=lx*7,Y=ly*5,ink='#1d1a16',e=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()},sh=(f,g)=>{c.fillStyle=f;c.beginPath();g();c.fill()},ln=(w,f,g)=>{c.lineWidth=w;c.strokeStyle=f;c.lineCap=c.lineJoin='round';c.beginPath();g();c.stroke()},wg=Math.sin(t*2.7)*.06+(o.happy?Math.sin(t*9)*.12:0);
 const[B,S]={tars:['#b98a62','#936642'],frog:['#8ed34a','#63a52b'],agila:['#8a5f3c','#68442a']}[w];
 if(q!==2){
  if(w==='tars')for(const s of[-1,1]){c.save();c.translate(s*38,-26);c.rotate(s*(.5+wg));e(0,-14,15,24,s<0?S:B);e(s*-1,-12,8.5,16,'#f0b9a4');c.restore()}
  e(0,0,w==='frog'?52:48,w==='frog'?46:48,B);c.save();c.beginPath();c.ellipse(0,0,w==='frog'?52:48,w==='frog'?46:48,0,0,TAU);c.clip();c.fillStyle=S;c.beginPath();c.rect(-60,-60,120,120);c.ellipse(10,-9,52,52,0,0,TAU,true);c.fill();
  if(w==='tars'){for(const x of[-9,0,9])ln(4.4,S,()=>{c.moveTo(x,-46+Math.abs(x)*.3);c.lineTo(x*.8,-36)})}
 }
 if(q===1)return;
 const R=w==='tars'?[22,20,22]:w==='frog'?[24,-38,14]:[19,-6,13.5];
 if(w==='tars')e(X*.8,22+Y*.8,17,13,'#e7c29d');
 for(const s of[-1,1]){const x=s*(w==='tars'?22:R[0])+X*(w==='frog'?.3:.7),y=(w==='tars'?-6:R[1])+Y*.5,r=w==='tars'?20.5:R[2];
  if(o.ko)ln(5,ink,()=>{c.moveTo(x-8,y-8);c.lineTo(x+8,y+8);c.moveTo(x+8,y-8);c.lineTo(x-8,y+8)});
  else if(o.blink)ln(4.5,ink,()=>c.arc(x,y-4,r*.7,.35,Math.PI-.35));
  else{e(x,y,r,r*1.03,w==='tars'?'#f2a63a':'#fff');if(w==='agila')e(x+X*.4,y+Y*.4,r*.8,r*.84,'#6fb6e8');e(x+X*.5,y+.6+Y*.45,w==='tars'?12:w==='agila'?6.5:9.4,w==='tars'?13:w==='agila'?7.4:10.8,ink);e(x+X*.5+3.6,y-4+Y*.4,4,4.4,'#fff');e(x+X*.5-3.2,y+5+Y*.4,1.9,2,'#ffffffcc');if(w==='agila')ln(5,'#68442a',()=>{c.moveTo(x-s*11,y-10);c.lineTo(x+s*13,y-16)})}
  e(s*35+X*.3,17,6.2,4.2,'#ff8f7d80')}
 const mx=X*.95,my=14+Y*.8;
 if(w==='tars'){ln(3.4,ink,()=>{if(o.ko)c.arc(mx,my+17,6,Math.PI+.4,-.4);else if(!o.happy){c.arc(mx-5,my+10,5,.1,2.6);c.moveTo(mx+10,my+11);c.arc(mx+5,my+10,5,.1,2.9)}});if(o.happy&&!o.ko)sh('#5a1f26',()=>{c.moveTo(mx-10,my+9);c.quadraticCurveTo(mx,my+13,mx+10,my+9);c.quadraticCurveTo(mx+7,my+22,mx,my+22);c.quadraticCurveTo(mx-7,my+22,mx-10,my+9)});sh('#7b4a35',()=>{c.ellipse(mx,my+4,5.5,4,0,0,TAU)});return}
 if(o.ko)ln(4.4,ink,()=>c.arc(mx,my+12,10,Math.PI+.4,-.4));else if(o.happy){sh('#5a1f26',()=>{c.moveTo(mx-24,my-4);c.quadraticCurveTo(mx,my+6,mx+24,my-4);c.quadraticCurveTo(mx+17,my+19,mx,my+19);c.quadraticCurveTo(mx-17,my+19,mx-24,my-4)});e(mx,my+13,11,5,'#ff7f96')}else ln(4.4,'#2c4a12',()=>{c.moveTo(mx-25,my-5);c.quadraticCurveTo(mx,my+13,mx+25,my-5)});for(const s of[-1,1])e(mx+s*5,my-13,1.7,1.7,'#3c6a16');
}
function pinoy(c,o,w){const M=w==='marites',[F,D,H,S,T,U]=M?['#e9b184','#cb8b5c','#3a221b','#6d4534','#e0559b','#b03573']:['#d9cdf2','#b3a2da','#2a1c3a','#5a4278','#f4f1ea','#c9bfd8'],q=o.part,t=calm?0:performance.now()/1000,lx=clamp(o.lx||0,-1,1),ly=clamp(o.ly||0,-1,1),X=lx*6,Y=ly*4.5,ink='#1d1a16',e=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()},sh=(f,g)=>{c.fillStyle=f;c.beginPath();g();c.fill()},ln=(w,f,g)=>{c.lineWidth=w;c.strokeStyle=f;c.lineCap=c.lineJoin='round';c.beginPath();g();c.stroke()},sw=Math.sin(t*2.3)*2+(o.happy?Math.sin(t*8)*2:0);
 if(q!==2){
  if(!M)for(const s of[-1,1]){c.save();c.translate(s*26,34);c.scale(s,1);c.rotate(-.12+Math.sin(t*(o.happy?13:5))*.17);sh(s<0?'#4b2a6b':'#623a8a',()=>{c.moveTo(0,8);c.quadraticCurveTo(10,-30,38,-52);c.quadraticCurveTo(52,-34,62,-8);c.quadraticCurveTo(50,-10,45,4);c.quadraticCurveTo(36,0,30,14);c.quadraticCurveTo(20,8,12,24)});ln(3,'#8d5fc0',()=>{c.moveTo(4,8);c.quadraticCurveTo(16,-24,38,-50);c.moveTo(38,-50);c.quadraticCurveTo(42,-24,45,2);c.moveTo(38,-50);c.quadraticCurveTo(30,-20,30,12)});e(38,-52,3.4,3.4,'#f3e4cb');c.restore()}
  if(M)sh(H,()=>{c.moveTo(0,-52);c.bezierCurveTo(-44,-52,-53,-18,-49,12);c.quadraticCurveTo(-50,32,-38,34);c.lineTo(38,34);c.quadraticCurveTo(50,32,49,12);c.bezierCurveTo(53,-18,44,-52,0,-52)});
  else sh(H,()=>{c.moveTo(0,-56);c.bezierCurveTo(-40,-58,-54,-28,-52,4);c.bezierCurveTo(-51,24,-62+sw,34,-54+sw,48);c.quadraticCurveTo(-60+sw,58,-48+sw,70);c.quadraticCurveTo(-34+sw,64,-24,52);c.lineTo(24,52);c.quadraticCurveTo(34+sw,64,48+sw,70);c.quadraticCurveTo(60+sw,58,54+sw,48);c.bezierCurveTo(62+sw,34,51,24,52,4);c.bezierCurveTo(54,-28,40,-58,0,-56)});
  c.fillStyle=D;c.fillRect(-11,38,22,14);
  if(M){sh(T,()=>{c.moveTo(-14,46);c.quadraticCurveTo(0,58,14,46);c.quadraticCurveTo(33,48,39,68);c.quadraticCurveTo(0,76,-39,68);c.quadraticCurveTo(-33,48,-14,46)});for(const[x,y,f]of[[-25,57,'#ffe27a'],[-12,65,'#fff'],[6,65,'#ffe27a'],[23,58,'#fff'],[-33,67,'#fff']]){for(let i=0;i<5;i++){const a=i/5*TAU;e(x+Math.cos(a)*3.4,y+Math.sin(a)*3.4,2.5,2.5,f)}e(x,y,2,2,'#ff8a1e')}ln(4,'#fff6e0',()=>{c.moveTo(-15,47);c.quadraticCurveTo(0,60,15,47)})}
  else{sh(T,()=>{c.moveTo(-14,46);c.quadraticCurveTo(0,55,14,46);c.quadraticCurveTo(28,48,30,60);c.lineTo(24,70);c.lineTo(17,63);c.lineTo(9,74);c.lineTo(1,64);c.lineTo(-8,74);c.lineTo(-16,63);c.lineTo(-24,70);c.lineTo(-30,60);c.quadraticCurveTo(-28,48,-14,46)});ln(3,U,()=>{c.moveTo(-14,47);c.quadraticCurveTo(0,57,14,47)})}
  for(const s of[-1,1])if(M){e(s*42,9,7,10,s<0?D:F);e(s*43,23,4.6,4.6,'#ffc917');e(s*43,32,5.6,5.6,'#3ad0d8')}else sh(s<0?D:F,()=>{c.moveTo(s*36,-6);c.quadraticCurveTo(s*52,-14,s*64,-20);c.quadraticCurveTo(s*58,10,s*36,18)});
  e(0,5,40,41,F);c.save();c.beginPath();c.ellipse(0,5,40,41,0,0,TAU);c.clip();c.fillStyle=D;c.beginPath();c.rect(-60,-60,120,120);c.ellipse(6,-3,43,43.5,0,0,TAU,true);c.fill();c.restore();
  if(M){sh(H,()=>{c.moveTo(-43,8);c.bezierCurveTo(-52,-30,-32,-53,0,-53);c.bezierCurveTo(32,-53,52,-30,43,8);c.quadraticCurveTo(39,-14,26,-25);c.quadraticCurveTo(0,-34,-26,-25);c.quadraticCurveTo(-39,-14,-43,8)});
   for(const[x,y,a,f]of[[0,-51,0,0],[-25,-43,-.5,1],[25,-43,.5,1],[-42,-22,-1.15,0],[42,-22,1.15,0],[0,-33,0,1]]){c.save();c.translate(x,y);c.rotate(a+Math.sin(t*3+x)*.03);c.fillStyle=f?'#3ad0d8':'#ff86c6';c.beginPath();c.roundRect(-13,-8.5,26,17,7);c.fill();ln(2.4,f?'#1fa4ad':'#d9559d',()=>{for(const k of[-6,0,6]){c.moveTo(k,-5.5);c.lineTo(k,5.5)}});c.restore()}}
  else{sh(H,()=>{c.moveTo(0,-45);c.bezierCurveTo(-8,-26,-26,-18,-36,0);c.quadraticCurveTo(-38,16,-44,28);c.quadraticCurveTo(-51,12,-50,-2);c.bezierCurveTo(-50,-38,-28,-56,0,-56);c.bezierCurveTo(28,-56,50,-38,50,-2);c.quadraticCurveTo(51,12,44,28);c.quadraticCurveTo(38,16,36,0);c.bezierCurveTo(26,-18,8,-26,0,-45)});for(const[a,b,x,y,u,v]of[[-6,-50,-30,-40,-39,-16],[6,-50,30,-40,39,-16],[-50,30,-56+sw,46,-48+sw,60],[50,30,56+sw,46,48+sw,60]])ln(3,S,()=>{c.moveTo(a,b);c.quadraticCurveTo(x,y,u,v)});
   for(let i=0;i<5;i++){const a=i/5*TAU+.3;e(33+Math.cos(a)*6,-38+Math.sin(a)*6,5,5,'#fff')}e(33,-38,3.6,3.6,'#ffc917')}
 }
 if(q===1)return;
 const gx=M&&!o.lx&&!o.happy?4.5:X*.5;
 for(const s of[-1,1]){const x=s*16.8+X*.7,y=3+Y*.6,up=M&&s>0?5:0;
  ln(M?3.8:4,M?'#3a221b':'#3b2750',()=>{c.moveTo(x-s*8,y-16-up*.4);c.quadraticCurveTo(x+s*2,y-20-up*1.3,x+s*10,y-15-up*.6)});
  if(o.ko)ln(4.8,ink,()=>{c.moveTo(x-7,y-7);c.lineTo(x+7,y+7);c.moveTo(x+7,y-7);c.lineTo(x-7,y+7)});
  else if(o.blink)ln(4,ink,()=>c.arc(x,y-3,8,.35,Math.PI-.35));
  else{if(M)e(x,y-3.5,12.4,12,'#8b7fe0');e(x,y,10.6,M&&o.happy?13:11.8,M?'#fff':'#fff3b8');e(x+(M?gx*.8:X*.4),y+1+Y*.4,M?7.2:7.6,M?8.8:9.4,M?'#2f1d15':'#c02a4b');if(!M)e(x+X*.4,y+1+Y*.4,4,6.4,ink);e(x+(M?gx*.8:X*.45)+2.5,y-2.5+Y*.4,2.6,2.9,'#fff');ln(3.3,ink,()=>{c.arc(x,y+.8,11.6,-Math.PI*.88,-Math.PI*.12);c.moveTo(x+s*10.5,y-3.5);c.lineTo(x+s*14.5,y-7)})}
  e(s*28+X*.4,19+Y*.3,6.3,4,M?'#f2665a77':'#ff8fc088')}
 const mx=X*.9,my=18+Y*.7;e(mx,my-3,3.8,2.5,D);
 const grin=(w,h,lip)=>{const g=()=>{c.moveTo(mx-w,my+5);c.quadraticCurveTo(mx,my+9,mx+w,my+5);c.quadraticCurveTo(mx+w*.72,my+5+h,mx,my+5+h);c.quadraticCurveTo(mx-w*.72,my+5+h,mx-w,my+5)};sh('#7c2b36',g);c.save();c.clip();if(M){c.fillStyle='#fff';c.fillRect(mx-w,my+3,w*2,6.6)}if(h>10)e(mx,my+6+h,7,4,'#ff8296');c.restore();if(lip)ln(2.8,lip,g)},fang=()=>{for(const s of[-1,1])sh('#fff',()=>{c.moveTo(mx+s*3.5,my+6.8);c.lineTo(mx+s*9,my+6);c.lineTo(mx+s*6,my+13.5)})};
 if(o.ko)ln(4,'#7a3038',()=>c.arc(mx,my+15,6.5,Math.PI+.4,-.4));
 else if(M){if(o.happy){e(mx,my+12,9.5,10,'#d8253f');e(mx,my+12,6,6.6,'#5a1f26');e(mx,my+16,4,2.4,'#ff8296')}else grin(10.5,7,'#d8253f')}
 else{o.happy?grin(13,13):ln(3.6,'#7a3060',()=>{c.moveTo(mx-10,my+5);c.quadraticCurveTo(mx,my+13,mx+10,my+5)});fang()}
 if(M&&!o.ko){const k=o.happy?Math.sin(t*10)*1.5:Math.sin(t*2)*.8;c.save();c.translate(31+k,38);c.rotate(-.32);sh(D,()=>c.roundRect(-9,4,20,27,8));for(const[x,y,h]of[[-9,-19,24],[-3,-23,28],[3,-22,27],[9,-18,23]]){c.fillStyle=F;c.beginPath();c.roundRect(x-3.6,y,7.2,h,3.6);c.fill();c.fillStyle='#d8253f';c.beginPath();c.roundRect(x-2.4,y+1.4,4.8,6,2.4);c.fill()}sh(F,()=>c.roundRect(-12.6,-5,25.2,19,8));ln(1.6,D,()=>{for(const x of[-6,0,6]){c.moveTo(x,-10);c.lineTo(x,1)}});c.restore()}
}
// key: name, what is drawn, tile colour, how much higher a crown sits, and the look for the toy people in tennis, boxing and the blaster game
const WHO={
 kutsinta:['Kutsinta',(c,o)=>folk(c,o,'lola'),'#d9bdea',-20],pandesal:['Pandesal',pup,'#9cc2ff',-9],kwek:['Kwek\u2011Kwek',(c,o)=>folk(c,o,'hoops'),'#8fbaff',0],barako:['Barako',(c,o)=>kin(c,o,'bara'),'#7fd0e8',-14],espasol:['Espasol',(c,o)=>wild(c,o,'tars'),'#b8e08a',-3],marites:['Marites',(c,o)=>pinoy(c,o,'marites'),'#8fe3dc',-12],
 sago:['Sago',pal,'#ff9fd0',-9],mangga:['Mangga',(c,o)=>mate(c,4,o),'#ffd0a0',2],turon:['Turon',mart,'#ffd34d',-25],manang:['Manang Gal',(c,o)=>pinoy(c,o,'gal'),'#ffd98a',-9],tablea:['Tablea',(c,o,A)=>dax(c,o,1,A),'#ffb062',-3],pares:['Pares',(c,o)=>folk(c,o,'kuya'),'#ffe08a',-7],
 kape:['Kape',(c,o,A)=>dax(c,o,0,A),'#62d284',-3],latik:['Latik',(c,o)=>folk(c,o,'afro'),'#ff9a8a',-9],bibingka:['Bibingka',(c,o)=>kin(c,o,'bibi'),'#ffc98a',-9],polvoron:['Polvoron',(c,o)=>mate(c,6,o),'#ffc46b',-22],halo:['Halo\u2011Halo',(c,o)=>kin(c,o,'halo'),'#b9a4ff',-18],pandan:['Pandan',(c,o)=>mate(c,2,o),'#a9e6b9',2]};
const LIST=Object.keys(WHO),on=['marites','pandesal','mangga','sago','turon','espasol','polvoron','kutsinta']; // on: who sits on which place now
const crown=(c,w)=>{c.save();c.translate(0,WHO[w][3]);c.fillStyle='#ffc917';c.strokeStyle=INK;c.lineWidth=4;c.lineJoin='round';c.beginPath();c.moveTo(-26,-44);c.lineTo(-31,-78);c.lineTo(-13,-62);c.lineTo(0,-84);c.lineTo(13,-62);c.lineTo(31,-78);c.lineTo(26,-44);c.closePath();c.fill();c.stroke();c.restore()};
// A finished little picture with an ink line all round. Small ones are kept, so a game with eight players draws eight pictures and not a thousand lines.
const kept=new Map(),BW=3.7,BH=4.05,MID=2.3;let spare=null;const sheet=(n,h)=>{const k=document.createElement('canvas');k.width=n;k.height=h;return k};
function make(w,ci,o,n,cv,line){const k=n/BW,u=k/50,h=cv.height,a=spare||=sheet(n,h),p=a.getContext('2d');if(a.width!==n){a.width=n;a.height=h}else{p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,n,h)}p.save();p.setTransform(u,0,0,u,n/2,k*MID);WHO[w][1](p,o,COL[ci]);if(o.crown)crown(p,w);p.restore();
 const c=cv.getContext('2d');if(line){const d=3.1*u;for(let i=0;i<16;i++)c.drawImage(a,Math.cos(i*TAU/16)*d,Math.sin(i*TAU/16)*d);c.globalCompositeOperation='source-in';c.fillStyle=INK;c.fillRect(0,0,n,h);c.globalCompositeOperation='source-over'}c.drawImage(a,0,0);return cv}
let big=null;const five=v=>Math.round(clamp(v||0,-1,1)*2)/2;
function buddy(c,x,y,r,ci,o={}){const w=o.who&&WHO[o.who]?o.who:on[ci]||LIST[0];
 if(o.part||o.plain){c.save();c.translate(x,y);c.scale(r/50,r/50*(o.sq||1));WHO[w][1](c,o,COL[ci]);if(o.crown&&o.part!==1)crown(c,w);return c.restore()}
 if(o.base){const[b,d]=COL[ci];c.fillStyle=INK;c.beginPath();c.ellipse(x,y+r*1.12,r*1.3,r*.5,0,0,TAU);c.fill();c.fillStyle=d;c.beginPath();c.ellipse(x,y+r*1.12,r*1.2,r*.41,0,0,TAU);c.fill();c.fillStyle=b;c.beginPath();c.ellipse(x,y+r*1.06,r*1.2,r*.38,0,0,TAU);c.fill()}
 const m=c.getTransform(),px=r*Math.hypot(m.a,m.b);if(px<1)return;let cv;
 if(px<74){const s=Math.pow(1.14,Math.ceil(Math.log(Math.max(px,8))/Math.log(1.14))),n=Math.ceil(s*BW),q={lx:five(o.lx),ly:five(o.ly),happy:o.happy,blink:o.blink,ko:o.ko,crown:o.crown},k=w+ci+'/'+n+(q.happy?'h':'')+(q.blink?'b':'')+(q.ko?'k':'')+(q.crown?'c':'')+q.lx+q.ly;cv=kept.get(k);if(cv)kept.delete(k);else{cv=make(w,ci,q,n,sheet(n,Math.ceil(s*BH)),1);if(kept.size>340)kept.delete(kept.keys().next().value)}kept.set(k,cv)}
 else{const n=Math.min(1300,Math.ceil(px*BW)),h=Math.ceil(n*BH/BW);big||=sheet(n,h);if(big.width!==n){big.width=n;big.height=h}else big.getContext('2d').clearRect(0,0,n,h);cv=make(w,ci,o,n,big,1)}
 const z=r*BW,q=o.sq||1;c.drawImage(cv,x-z/2,y-r*MID*q,z,z*cv.height/cv.width*q)}
const SKIN={kutsinta:'#f2c8a2',kwek:'#b9794c',barako:'#eab487',marites:'#e9b184',sago:'#fbdcc6',turon:'#f6c79f',manang:'#d9cdf2',pares:'#dca06f',latik:'#a86b43',bibingka:'#fbd7b4',halo:'#f3c69f',pandesal:'#cb7d43',espasol:'#b98a62',mangga:'#ffc917',tablea:'#70503f',kape:'#3f363b',polvoron:'#8b5cf6',pandan:'#2fb457'};
const name=w=>WHO[w]?.[0]||'',tile=w=>WHO[w]?.[2]||'#ffd34d';
return Cast.me={buddy,on,LIST,name,tile,skin:w=>SKIN[w]||SKIN.turon,has:w=>Object.hasOwn(WHO,w)}};
if (typeof module === 'object') module.exports = Cast;
