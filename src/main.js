import{setup,cube}from'./gl.js';import{downloadZip}from'./zip.js';
const $=id=>document.getElementById(id),cv=$('c'),R=setup(cv);
if(!R){$('menu').innerHTML='<p>Perangkat ini tidak mendukung WebGL.</p>';throw Error('no webgl')}
const{g,U,mesh,draw}=R,G=40,N=8,MAX=G*N;let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const w=[],solid=[];cube(w,160,-.6,160,340,1,340,[.16,.17,.2]);
for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=i*G+20,z=j*G+20,id=i*N+j;cube(w,x,0,z,28,.3,28,[.42,.42,.44]);
if(id%11==5){cube(w,x,.2,z,24,.2,24,[.15,.4,.18]);for(let t=0;t<6;t++){const a=x-9+rnd()*18,b=z-9+rnd()*18;cube(w,a,1.5,b,.6,3,.6,[.3,.2,.1]);cube(w,a,3.8,b,3,2.4,3,[.1,.35,.15])}continue}
const h=8+rnd()*(i>2&&i<6?45:16),c=id==9?[.85,.85,.88]:id==18?[.15,.25,.55]:id==27?[.8,.2,.15]:[.25+rnd()*.35,.28+rnd()*.3,.34+rnd()*.3];
cube(w,x,h/2,z,20,h,20,c);solid.push([x-10,x+10,z-10,z+10,h]);for(let y=3;y<h-1;y+=4){cube(w,x,y,z,20.2,1.3,17,[.75,.65,.35]);cube(w,x,y,z,17,1.3,20.2,[.45,.6,.75])}}
for(let k=0;k<=N;k++)for(let t=4;t<MAX;t+=8){if(t%G<8||t%G>32)continue;cube(w,k*G,0,t,.3,.02,3,[.9,.75,.3]);cube(w,t,0,k*G,3,.02,.3,[.9,.75,.3])}
const world=mesh(w),one=[];cube(one,0,0,0,1,1,1,[1,1,1]);const box=mesh(one);
const part=(o,x,y,z,sx,sy,sz,col)=>{const s=Math.sin(o.a),c=Math.cos(o.a);draw(box,[o.x+x*c+z*s,o.y+y,o.z+z*c-x*s],o.a,[sx,sy,sz],col)};
const car=(o)=>{if(o.type=='Motor'){part(o,0,.7,0,.4,.5,1.8,o.c);for(const z of[-.8,.8])part(o,0,.35,z,.25,.7,.7,[.03,.03,.03]);return}
const h=o.type=='SUV'?1:.7;part(o,0,.75,0,2,.7,4.2,o.c);part(o,0,1.1+h/2,-.3,1.8,h,2.2,[.25,.4,.55]);for(const x of[-1,1])for(const z of[-1.4,1.4])part(o,x,.4,z,.4,.8,.8,[.04,.04,.04]);for(const x of[-.6,.6]){part(o,x,.8,2.11,.4,.25,.1,[2,2,1.4]);part(o,x,.8,-2.11,.4,.25,.1,[1.5,.1,.1])}};
const person=(o,shirt,phase)=>{const s=Math.sin(phase)*.35;part(o,0,1.25,0,.7,.8,.4,shirt);part(o,0,1.9,0,.45,.45,.45,[.8,.6,.45]);for(const x of[-.18,.18])part(o,x,.45,x>0?s:-s,.28,.9,.3,[.12,.14,.25]);for(const x of[-.48,.48])part(o,x,1.25,x>0?-s:s,.18,.75,.22,shirt)};
let P,cars,ride=null,cam={a:0,p:.35,d:9},running=false,phase=0,clock=20,ac,engine,gain;
function reset(s){P=Object.assign({x:40,y:0,z:20,a:0,vy:0,hp:100,st:100,money:0,done:0},s);ride=null;cam.a=P.a;
cars=[['Sedan',44,26,[.7,.1,.12]],['SUV',44,38,[.1,.25,.6]],['Motor',36,28,[.9,.7,.1]]].map(([type,x,z,c])=>({type,x,y:0,z,a:0,v:0,c}))}
reset();
const traffic=Array.from({length:18},(_,i)=>{const axis=i%2,dir=i%4<2?1:-1;return{type:i%5?'Sedan':'SUV',axis,dir,road:(1+i%7)*G,pos:rnd()*MAX,y:0,c:[rnd(),rnd(),rnd()]}});
const npcs=Array.from({length:30},(_,i)=>({bx:(i%5)*G+20,bz:((i/5|0)%6)*G+20,t:rnd()*104,y:0,c:[rnd(),rnd(),rnd()]}));
const goals=[[60,40],[160,80],[240,200],[80,280],[300,300],[200,40]],names=['Antar paket ke toko','Jemput dokumen kantor','Kirim obat','Cek taman','Antar makanan','Kembali ke pusat'];
const keys={},joy={x:0,y:0};
const hit=(x,z,r)=>x<1||z<1||x>MAX-1||z>MAX-1||solid.some(b=>x>b[0]-r&&x<b[1]+r&&z>b[2]-r&&z<b[3]+r);
let msgT;const say=t=>{$('msg').textContent=t;clearTimeout(msgT);msgT=setTimeout(()=>$('msg').textContent='',3000)};
function db(mode,val){return new Promise((ok,no)=>{const o=indexedDB.open('skybound',1);o.onupgradeneeded=()=>o.result.createObjectStore('s');o.onerror=no;o.onsuccess=()=>{const s=o.result.transaction('s',mode).objectStore('s'),r=val?s.put(val,'save'):s.get('save');r.onsuccess=()=>ok(r.result);r.onerror=no}})}
const save=()=>db('readwrite',{x:P.x,z:P.z,a:P.a,hp:P.hp,money:P.money,done:P.done}).catch(()=>say('Penyimpanan tidak tersedia'));
function toggleCar(){if(ride){if(Math.abs(ride.v)>3)return say('Berhenti dulu');for(const s of[1,-1]){const x=ride.x-Math.cos(ride.a)*2.4*s,z=ride.z+Math.sin(ride.a)*2.4*s;if(!hit(x,z,.5)){P.x=x;P.z=z;ride.v=0;ride=null;return}}return say('Tidak ada ruang untuk keluar')}
const c=cars.find(c=>Math.hypot(c.x-P.x,c.z-P.z)<4.5);if(c){ride=c;P.y=0;say(c.type+' dikendarai')}else say('Dekati kendaraan yang diparkir')}
function interact(){const[x,z]=goals[P.done%goals.length];if(Math.hypot(P.x-x,P.z-z)<7){P.money+=150;P.done++;P.hp=100;say(P.done==1?'Pencapaian: kurir pertama! +Rp150':'Misi selesai! +Rp150');save()}else say('Ikuti titik emas di peta, lalu tekan Aksi')}
function press(k){if(k=='Escape')return pause(running);if(!running)return;if(k=='KeyF')toggleCar();if(k=='KeyE')interact();if(k=='Space'&&!ride&&P.y<=0)P.vy=6}
function pause(on){running=!on;$('menu').hidden=!on;for(const k in keys)keys[k]=false;if(gain)gain.gain.value=0}
function start(){pause(false);if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)();engine=ac.createOscillator();engine.type='triangle';gain=ac.createGain();gain.gain.value=0;engine.connect(gain).connect(ac.destination);engine.start()}catch{}ac?.resume()}
$('new').onclick=()=>{reset();start()};$('cont').onclick=async()=>{const s=await db('readonly').catch(()=>null);if(s)reset(s);start()};
$('save').onclick=async()=>{await save();$('save').textContent='Tersimpan'};$('pause').onclick=()=>pause(true);
$('zip').onclick=()=>downloadZip().catch(()=>$('zip').textContent='Gagal, coba saat online');
let prompt_;addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt_=e;$('inst').hidden=false});$('inst').onclick=()=>{prompt_.prompt();$('inst').hidden=true};
addEventListener('keydown',e=>{if(!e.repeat)press(e.code);keys[e.code]=true});addEventListener('keyup',e=>keys[e.code]=false);
let drag=null;cv.onpointerdown=e=>{drag=[e.pointerId,e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!drag||drag[0]!=e.pointerId)return;cam.a-=(e.clientX-drag[1])*.006;cam.p=Math.max(.05,Math.min(1.1,cam.p+(e.clientY-drag[2])*.004));drag=[e.pointerId,e.clientX,e.clientY]};
cv.onpointerup=cv.onpointercancel=()=>drag=null;addEventListener('wheel',e=>cam.d=Math.max(5,Math.min(18,cam.d+e.deltaY*.01)));
const J=$('joy'),knob=J.firstChild,move=e=>{const r=J.getBoundingClientRect();let x=(e.clientX-r.left-55)/45,y=(e.clientY-r.top-55)/45,l=Math.max(1,Math.hypot(x,y));joy.x=x/l;joy.y=y/l;knob.style.transform=`translate(${joy.x*35}px,${joy.y*35}px)`};
J.onpointerdown=e=>{J.setPointerCapture(e.pointerId);move(e)};J.onpointermove=e=>{if(J.hasPointerCapture(e.pointerId))move(e)};J.onpointerup=J.onpointercancel=()=>{joy.x=joy.y=0;knob.style.transform=''};
for(const b of document.querySelectorAll('[data-k]')){const k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();keys[k]=true;press(k)};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>keys[k]=false}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){save();pause(true)}});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();save();say('Memulihkan grafik...')});cv.addEventListener('webglcontextrestored',()=>location.reload());
function update(dt){clock+=dt;const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y,r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;
if(ride){const c=ride,top=c.type=='Motor'?32:26;c.v+=f*16*dt;if(!f)c.v*=1-dt;if(keys.Space)c.v*=1-4*dt;c.v=Math.max(-8,Math.min(top,c.v));c.a-=r*1.8*dt*Math.max(-1,Math.min(1,c.v/6));
const x=c.x+Math.sin(c.a)*c.v*dt,z=c.z+Math.cos(c.a)*c.v*dt;if(hit(x,z,1.6))c.v*=-.25;else{c.x=x;c.z=z}P.x=c.x;P.z=c.z;P.a=c.a;if(!drag){const d=Math.atan2(Math.sin(c.a-cam.a),Math.cos(c.a-cam.a));cam.a+=d*Math.min(1,dt*3)}}
else{const m=Math.hypot(f,r),run=keys.ShiftLeft&&P.st>1&&m>.1;P.st=Math.max(0,Math.min(100,P.st+(run?-20:12)*dt));
if(m>.1){const s=(run?12:6)*dt/Math.max(1,m),sn=Math.sin(cam.a),cs=Math.cos(cam.a),dx=(f*sn-r*cs)*s,dz=(f*cs+r*sn)*s;if(!hit(P.x+dx,P.z,.5))P.x+=dx;if(!hit(P.x,P.z+dz,.5))P.z+=dz;P.a=Math.atan2(dx,dz);phase+=dt*(run?14:9)}else phase=0;
P.vy-=16*dt;P.y=Math.max(0,P.y+P.vy*dt);if(!P.y)P.vy=0}
for(const t of traffic){const lane=t.road-t.dir*(t.axis?-3:3),ahead=((t.axis?P.x:P.z)-t.pos)*t.dir,side=Math.abs((t.axis?P.z:P.x)-lane),block=ahead>0&&ahead<9&&side<2.5;
if(!block)t.pos=(t.pos+t.dir*11*dt+MAX)%MAX;t.x=t.axis?t.pos:lane;t.z=t.axis?lane:t.pos;t.a=t.axis?t.dir*Math.PI/2:(t.dir>0?0:Math.PI);
if(!ride&&P.y<1&&Math.hypot(P.x-t.x,P.z-t.z)<2){P.hp-=30*dt;if(P.hp<=0){P.hp=100;P.x=40;P.z=20;say('Kamu dirawat di rumah sakit')}}}
for(const n of npcs){n.t=(n.t+dt*2)%104;const s=n.t/26|0,u=n.t%26-13;[n.x,n.z,n.a]=[[u,-13,1.57],[13,u,0],[-u,13,-1.57],[-13,-u,3.14]][s];n.x+=n.bx;n.z+=n.bz}
if(gain){engine.frequency.value=50+Math.abs(ride?.v||0)*6;gain.gain.value=ride?$('vol').value*.12:0}}
const drops=Array.from({length:120},()=>[rnd()*40-20,rnd()*20,rnd()*40-20]);
function render(){const q=+$('q').value*scale,dpr=Math.min(devicePixelRatio||1,1.5)*q,W=innerWidth*dpr|0,H=innerHeight*dpr|0;if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}g.viewport(0,0,W,H);
const day=.5+.5*Math.cos(clock*.02),rain=$('rain').checked,sky=[.04+.45*day,.06+.6*day,.14+.72*day].map(v=>rain?v*.6:v);g.clearColor(...sky,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
const t=[P.x,P.y+2,P.z];let d=cam.d+(ride?3:0)+(W<H?2:0),C;for(;;d-=.5){const h=d*Math.cos(cam.p);C=[t[0]-Math.sin(cam.a)*h,t[1]+d*Math.sin(cam.p),t[2]-Math.cos(cam.a)*h];if(d<3||!solid.some(b=>C[0]>b[0]&&C[0]<b[1]&&C[2]>b[2]&&C[2]<b[3]&&C[1]<b[4]))break}
g.uniform3fv(U.C,C);g.uniform3fv(U.sky,sky);g.uniform1f(U.cy,cam.a);g.uniform1f(U.cp,cam.p);g.uniform1f(U.asp,W/H);g.uniform1f(U.sun,.45+.65*day);draw(world);
const near=o=>Math.hypot(o.x-P.x,o.z-P.z)<110;cars.forEach(car);traffic.filter(o=>o.x!=null&&near(o)).forEach(car);npcs.filter((n,i)=>n.x!=null&&near(n)&&(q>=1||i%2==0)).forEach(n=>person(n,n.c,n.t*4));
if(!ride)person(P,[.95,.75,.25],phase);const[gx,gz]=goals[P.done%goals.length];draw(box,[gx,8,gz],clock,[1,16,1],[2,1.6,.4]);
if(rain)for(const p of drops)draw(box,[P.x+p[0],(p[1]-clock*18%20+20)%20,P.z+p[2]],0,[.03,.6,.03],[.6,.7,1]);
const m=$('map').getContext('2d'),k=120/MAX,dot=(x,z,c,s)=>{m.fillStyle=c;m.fillRect(120-x*k-s/2,120-z*k-s/2,s,s)};m.fillStyle='#0a1020';m.fillRect(0,0,120,120);for(const b of solid)dot(b[0]+10,b[2]+10,'#33415e',9);cars.forEach(c=>dot(c.x,c.z,'#6fa8ff',4));dot(gx,gz,'#f0cf7a',7);dot(P.x,P.z,'#fff',5);
const text=`Rp${P.money}  Level ${1+(P.done/3|0)}\nNyawa ${P.hp|0}  Stamina ${P.st|0}\n${ride?Math.abs(ride.v*3.6|0)+' km/jam':'Jalan kaki'}\nMisi: ${names[P.done%6]}\nJarak ${Math.hypot(P.x-gx,P.z-gz)|0} m\nTas: ${P.done} paket terkirim`;if($('stat').textContent!=text)$('stat').textContent=text}
let last=0,scale=1,slow=0;function loop(t){const dt=Math.min(.05,(t-last)/1000);slow=t-last>40&&running?slow+1:Math.max(0,slow-1);if(slow>60&&scale>.5){scale-=.15;slow=0}last=t;if(running)update(dt);if(!document.hidden&&!g.isContextLost())render();requestAnimationFrame(loop)}requestAnimationFrame(loop);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
