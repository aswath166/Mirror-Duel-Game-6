const cv=document.getElementById('cv'),ctx=cv.getContext('2d'),$=i=>document.getElementById(i);
const W=960,FY=470;
let SV={coins:0,unl:0,up:{pow:0,vit:0,sta:0,spd:0,grd:0}};
try{const j=JSON.parse(localStorage.getItem('mirrorDuel'));if(j&&j.up)SV=Object.assign(SV,j,{up:Object.assign(SV.up,j.up)})}catch(e){}
const save=()=>{try{localStorage.setItem('mirrorDuel',JSON.stringify(SV))}catch(e){}};
const NAMES=['Warm-up ring','Shifting ring','Narrow ring','Iron mirror','Final mirror'];
const TXT=['A calm, fixed ring. The CPU throws the attack you made BEFORE your latest one. The label above P2 shows what is coming.','The ring slides and shrinks, and walls crush you for extra damage. The countdown is shorter.','A narrower ring and a CPU that guards more often.','The CPU answers fast. Keep moving and mix up your attacks.','Final stage. Everything at full speed.'];
const lvl=i=>({time:[60,55,50,45,45][i]||45,delay:Math.max(.25,.62-.07*i),idle:Math.max(1.1,2.8-.35*i),guard:Math.min(.9,.5+.08*i),dm:1+.08*i,hp:100+8*i,geo:i>0,name:NAMES[i]||'Endless '+(i-4),txt:TXT[i]||'Endless stage: the CPU hits harder and faster every level.'});
let LC=lvl(0),practice=false,roundCoins=0;
const AT={light:{w:.12,a:.08,r:.2,reach:135,dmg:7,st:9,stun:.28,kb:45},heavy:{w:.3,a:.1,r:.38,reach:150,dmg:17,st:24,stun:.5,kb:100},kick:{w:.2,a:.1,r:.3,reach:175,dmg:11,st:14,stun:.35,kb:70}};
const TY={lt:'light',hv:'heavy',kk:'kick'};
const COL=[{sk:'#6ee7df',dk:'#1e6b73'},{sk:'#ffbd78',dk:'#8a5a3a'}];
let state='menu',level=0,score=0,time=60,el=0,pl,cpu,last,shake=0,fx=[],tx=[],combo=0,comboT=0,held={},perf=0,ac;
const mk=(x,face)=>({x,face,hp:100,st:100,s:'idle',t:0,atk:null,crouch:false,guard:false,flash:0,dash:0,dv:0,stun:0,buf:null,bt:0,moving:false,q:null,cd:2,wg:false,mx:100,mh:100});
function beep(f,d=.08,v=.04,ty='square'){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.stop(ac.currentTime+d)}catch(e){}}
function bounds(){if(!LC.geo)return[90,870];const k=Math.min(1.6,.6+.25*level),sh=55*k*Math.sin(el*.9),sk=Math.min(60+level*15,el*3.2);return[90+sk+sh,870-sk+sh]}
function ov(h,p,btns){const o=$('ov');o.className='';o.innerHTML='<h2>'+h+'</h2><p>'+p+'</p><div></div>';btns.forEach(b=>{const e=document.createElement('button');e.textContent=b[0];e.onclick=b[1];o.lastChild.append(e,' ')});}
function hide(){$('ov').className='h'}
function load(l,pr){level=l;LC=lvl(l);practice=!!pr;pl=mk(380,1);cpu=mk(580,-1);const u=SV.up;pl.mh=pl.hp=100+12*u.vit;pl.mx=pl.st=100+10*u.sta;cpu.mh=cpu.hp=LC.hp;cpu.cpu=1;
 last={type:'light',low:false};el=0;time=LC.time;fx=[];tx=[];combo=0;roundCoins=0;state='intro';
 ov(pr?'Practice':'Level '+(l+1)+': '+LC.name,pr?'No timer and no coins. Try every move and watch the label above P2.':LC.txt+' Win the round for 100 coins; every good hit pays 10.',[['Fight',()=>{hide();state='play'}],['Menu',menu]])}
function coin(n){if(practice)return;SV.coins+=n;roundCoins+=n;save();if(n<100)txt(cpu.x+40,FY-150,'+'+n,'#ffd54a')}
const mkb=(t,f,c)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;if(c)b.className=c;return b};
function menu(){state='menu';ov('Mirror Duel','Beat an opponent who copies your last move. Earn coins, train up and climb the levels.',[['Play',levels],['Tutorial',()=>tut(0)],['Upgrades',shop]])}
function levels(){state='menu';ov('Choose a level','Win a level to unlock the next. Levels keep going past 5.',[]);const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(5,1fr);gap:8px;width:100%;max-width:440px';
 for(let i=0;i<Math.max(5,Math.min(30,SV.unl+2));i++){const b=mkb(i+1,()=>load(i),i>SV.unl?'g':'');b.disabled=i>SV.unl;g.append(b)}$('ov').append(g,mkb('Back',menu,'g'))}
const UP=[['pow','Power','+8% damage'],['vit','Vitality','+12 max health'],['sta','Stamina','+10 max stamina, faster recovery'],['spd','Speed','+5% move and dash speed'],['grd','Guard','Less stamina lost blocking, 3% less damage taken']],cost=l=>100+80*l,MAXU=8;
function shop(){state='menu';ov('Training gym','You have <b>'+SV.coins+'</b> coins. Spend them to train your fighter.',[]);const d=document.createElement('div');d.style.cssText='display:grid;gap:8px;width:100%;max-width:520px;text-align:left';
 UP.forEach(([k,n,t])=>{const l=SV.up[k],r=document.createElement('div');r.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:10px;background:#1b2b38;padding:8px 12px;border-radius:10px';
  r.innerHTML='<span><b>'+n+'</b> level '+l+'/'+MAXU+'<br><small>'+t+'</small></span>';const b=mkb(l>=MAXU?'MAX':cost(l)+' coins',()=>{if(SV.coins>=cost(l)&&l<MAXU){SV.coins-=cost(l);SV.up[k]++;save();beep(600,.1);shop()}});b.disabled=l>=MAXU||SV.coins<cost(l);r.append(b);d.append(r)});
 $('ov').append(d,mkb('Back',menu,'g'))}
const TUT=[['Goal','Knock out P2, or have more health when time runs out. P2 copies your previous attack, so every move you make decides what hits you next.'],['Controls','Move A/D, crouch S, guard L or Shift, dash Space. Light J or left click, Heavy K or right click, Kick U or middle click. On phones use the buttons.'],['The mirror','Watch the label above P2: it shows the attack coming next. P2 also copies your stance. After a high attack it stands guard, after a low one it crouches.'],['Counters','Light checks movement. Crouch + Light beats standing guard. Heavy beats crouch guard. Kick has the longest reach and beats standing guard, but crouch guard blocks it.'],['Coins and training','Win a round for 100 coins. Every good hit pays 10. Spend coins in Upgrades on power, health, stamina, speed and guard. Levels keep going past 5.']];
function tut(i){state='menu';ov(TUT[i][0]+' ('+(i+1)+'/'+TUT.length+')',TUT[i][1],[...(i?[['Back',()=>tut(i-1)]]:[]),i<TUT.length-1?['Next',()=>tut(i+1)]:['Practice fight',()=>load(0,1)],['Menu',menu]])}
function startAtk(f,type,low){if(f.s!=='idle')return false;const a=AT[type];if(f.st<a.st)return false;f.st-=a.st;f.atk={type,low,w:a.w+(f.cpu?.08:0),a:a.a,r:a.r};f.s='wind';f.t=0;f.crouch=low;f.guard=false;f.dash=0;beep(type==='heavy'?150:260,.06,.03);
 if(f===pl){cpu.q={type:last.type,low:last.low,at:LC.delay};last={type,low};cpu.wg=Math.random()<LC.guard}return true}
function txt(x,y,s,c){tx.push({x,y,s,c,l:.8})}
function spark(x,y,c,n=10){for(let i=0;i<n;i++)fx.push({x,y,vx:(Math.random()-.5)*420,vy:(Math.random()-.8)*360,l:.4,c})}
function strike(a,d){const A=a.atk,S=AT[A.type],mul=a===cpu?LC.dm:1+.08*SV.up.pow;if(Math.abs(a.x-d.x)>S.reach)return;
 const chk=A.type==='light'&&(d.dash>0||d.moving);let r='hit';
 if(d.guard&&d.s==='idle'&&!chk){r=A.type==='heavy'?(d.crouch?'break':'block'):A.type==='kick'?(d.crouch?'block':'break'):((A.low&&!d.crouch)?'hit':'block')}
 const dir=a.x<d.x?1:-1,y=FY-(d.crouch?90:140);
 if(r==='block'){d.hp-=1;d.st=Math.max(0,d.st-12*(d===pl?1-.06*SV.up.grd:1));d.x+=dir*18;txt(d.x,y-30,'BLOCK','#cfe');spark(d.x,y,'#9cf',6);beep(120,.06);if(a===pl)combo=0;return}
 let dmg=S.dmg*mul*(r==='break'?.85:1)*(d===pl?1-.03*SV.up.grd:1);d.stun=S.stun;d.s='stun';d.atk=null;d.flash=.1;d.guard=false;d.q&&0;
 const[L,R]=bounds(),nx=d.x+dir*S.kb;
 if(LC.geo&&(nx<L+20||nx>R-20)){dmg+=4;txt(d.x,y-60,'WALL!','#f66');shake=10}
 d.x=nx;d.hp-=dmg;shake=Math.max(shake,A.type==='heavy'?9:4);spark(d.x,y,a===pl?'#6ee7df':'#ffbd78',14);beep(A.type==='heavy'?90:180,.1,.06,'sawtooth');
 txt(d.x,y-30,chk?'CHECK!':r==='break'?'GUARD BREAK':'HIT',chk?'#fff27a':'#fff');
 if(a===pl){coin(10);combo=comboT>0?combo+1:1;comboT=1.6;score+=Math.round((S.dmg*10+(chk?50:0)+(r==='break'?60:0))*(1+combo*.2))}
 else combo=0}
function upd(f,dt){f.flash-=dt;f.bt-=dt;
 if(f.s==='idle')f.st=Math.min(f.mx,f.st+(f.guard?7:20)*(f===pl?1+.08*SV.up.sta:1)*dt);
 if(f.dash>0){f.x+=f.dv*dt*(f.dash/.18);f.dash-=dt;f.moving=true}
 const o=f===pl?cpu:pl;f.face=o.x>f.x?1:-1;
 if(f.s==='wind'){f.t+=dt;if(f.t>=f.atk.w){f.s='act';f.t=0;strike(f,o)}}
 else if(f.s==='act'){f.t+=dt;if(f.t>=f.atk.a){f.s='rec';f.t=0}}
 else if(f.s==='rec'){f.t+=dt;if(f.t>=f.atk.r){f.s='idle';f.atk=null}}
 else if(f.s==='stun'){f.stun-=dt;if(f.stun<=0)f.s='idle'}
 const[L,R]=bounds();f.x=Math.max(L,Math.min(R,f.x));}
function updP(dt){const p=pl,mv=(held.R?1:0)-(held.L?1:0);p.moving=false;
 if(p.s==='idle'){p.crouch=!!held.D;p.guard=!!held.G;
  if(p.buf&&p.bt>0){if(startAtk(p,TY[p.buf],p.crouch))p.buf=null}
  else if(mv&&!p.guard&&p.dash<=0){p.x+=mv*(p.crouch?90:250*(1+.05*SV.up.spd))*dt;p.moving=true}}
 else if(p.s!=='stun'){p.guard=false}}
function updC(dt){const c=cpu,p=pl,L=LC;c.moving=false;c.cpu=1;
 if(c.s!=='idle'){return}
 c.crouch=last.low;const d=Math.abs(p.x-c.x),pa=p.s==='wind'||p.s==='act';
 c.guard=pa&&c.wg&&d<AT[p.atk.type].reach+60;
 c.cd-=dt;if(!c.q&&c.cd<=0)c.q={type:last.type,low:last.low,at:0};
 if(c.q){c.q.at-=dt;if(c.q.at<=0&&!c.guard){if(d>AT[c.q.type].reach-25){c.x+=(p.x>c.x?1:-1)*230*dt;c.moving=true}
  else if(startAtk(c,c.q.type,c.q.low)){c.q=null;c.cd=L.idle}else c.q.at=.1}}
 else if(!c.guard){if(d>190){c.x+=(p.x>c.x?1:-1)*120*dt;c.moving=true}else if(d<100){c.x-=(p.x>c.x?1:-1)*120*dt;c.moving=true}}}
function end(win,why){state='end';beep(win?520:90,.4,.06);
 if(practice){ov('Practice done','Nice. Head to the levels when you feel ready.',[['Practice again',()=>load(0,1)],['Menu',menu]]);return}
 if(win){const b=Math.round(time*10+pl.hp*5);score+=b;coin(100);if(level+1>SV.unl)SV.unl=level+1;save();
  ov('Round won!',why+' +100 coins for the win. You earned '+roundCoins+' coins this round. Score '+score+'.',[['Next level',()=>load(level+1)],['Upgrades',shop],['Menu',menu]])}
 else ov('You lose',why+' You kept '+roundCoins+' coins from good hits. Train up and try again.',[['Retry',()=>load(level)],['Upgrades',shop],['Menu',menu]])}
function step(dt){perf+=dt;shake=Math.max(0,shake-40*dt);comboT-=dt;if(comboT<=0)combo=0;
 fx.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=900*dt;p.l-=dt});fx=fx.filter(p=>p.l>0);tx.forEach(t=>{t.y-=40*dt;t.l-=dt});tx=tx.filter(t=>t.l>0);
 if(state!=='play'){return}
 el+=dt;if(!practice)time-=dt;updP(dt);updC(dt);upd(pl,dt);upd(cpu,dt);
 const gap=Math.abs(pl.x-cpu.x);if(gap<70){const m=(70-gap)/2,s=pl.x<cpu.x?1:-1;pl.x-=s*m;cpu.x+=s*m}
 if(cpu.hp<=0)end(true,'KO!');else if(pl.hp<=0)end(false,'You were knocked out.');
 else if(time<=0){time=0;pl.hp>cpu.hp?end(true,'Time up, you led on health.'):end(false,'Time up, the CPU led on health.')}}
function pl_(pts,c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke()}
function glove(x,y,c,r){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.ellipse(x-r*.3,y-r*.4,r*.35,r*.18,-.5,0,7);ctx.fill()}
function drawF(f,col){const h=f.crouch?46:78,fl=f.flash>0,C=fl?{sk:'#fff',dk:'#d5e6e8'}:col;
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(f.x,FY+8,75,9,0,0,7);ctx.fill();
 ctx.save();ctx.translate(f.x,FY);ctx.scale(f.face,1);ctx.lineCap='round';ctx.lineJoin='round';
 const lean=f.s==='stun'?-16:f.s==='wind'?-7:f.s==='act'?12:0,bob=f.s==='idle'?Math.sin(perf*6)*2:0,k=f.crouch?20:8,ka=f.atk&&f.atk.type==='kick'?f.atk:null,kp=ka?(f.s==='act'?1:f.s==='rec'?1-f.t/ka.r:f.s==='wind'?-.25*f.t/ka.w:0):0,kx=AT.kick.reach*.7*kp,ky=ka&&ka.low?-14:-h-14;
 pl_([[-8,-h],[-30-k,-h*.45],[-28,0]],C.dk,20);pl_([[-30,-3],[-8,-3]],C.dk,9);if(kp){pl_([[8,-h],[8+kx*.5,-h*.7+ky*.3],[kx,ky]],C.sk,20);glove(kx,ky,C.sk,13)}else{pl_([[8,-h],[24+k,-h*.5],[18,0]],C.sk,20);pl_([[10,-3],[34,-3]],C.sk,9)}
 pl_([[lean*.3,-h-4],[lean+6,-h-60]],C.sk,44);pl_([[lean-8,-h-10],[lean-4,-h-52]],C.dk,14);pl_([[-18,-h+4],[22,-h+4]],C.dk,16);pl_([[-18,-h-6],[22,-h-6]],C.sk,7);
 ctx.fillStyle=C.sk;ctx.beginPath();ctx.arc(lean+10,-h-88+bob,22,0,7);ctx.fill();ctx.fillStyle=C.dk;ctx.fillRect(lean-12,-h-96+bob,44,9);
 let g1=[lean+34,-h-84],g2=[lean+22,-h-62];
 if(f.guard){g1=[lean+34,-h-84];g2=[lean+44,-h-60]}
 if(f.atk&&f.atk.type!=='kick'&&(f.s==='wind'||f.s==='act'||f.s==='rec')){const A=f.atk,ex=AT[A.type].reach*.72,ey=A.low?-h-26:-h-80;let p=f.s==='act'?1:f.s==='rec'?1-f.t/A.r:0;
  const wd=f.s==='wind'?f.t/A.w:0;g1=[g1[0]+(ex-g1[0])*p-14*wd,g1[1]+(ey-g1[1])*p];
  if(f.s==='act'){ctx.globalAlpha=.3;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(g1[0]-30,g1[1],40,A.type==='heavy'?16:8,0,0,7);ctx.fill();ctx.globalAlpha=1}}
 pl_([[lean-2,-h-56],g2],C.dk,14);glove(g2[0],g2[1],C.dk,15);pl_([[lean+10,-h-58],g1],C.sk,15);glove(g1[0],g1[1],C.sk,17);
 ctx.restore()}
function draw(){const g=ctx.createLinearGradient(0,0,0,540);g.addColorStop(0,'#101b25');g.addColorStop(1,'#1b2c39');ctx.fillStyle=g;ctx.fillRect(0,0,W,540);
 ctx.save();if(shake>0)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 ctx.fillStyle='rgba(60,95,115,.28)';for(let r=0;r<3;r++)for(let i=-1;i<9;i++)ctx.fillRect(((i*150+r*75+perf*10)%1200)-100,255+r*36,100,9);
 const[L,R]=bounds();ctx.strokeStyle='#4a6676';ctx.lineWidth=3;[300,372].forEach(y=>{ctx.beginPath();ctx.moveTo(L-40,y);ctx.lineTo(R+40,y);ctx.stroke()});
 ctx.fillStyle='#43606f';ctx.fillRect(L-52,250,14,230);ctx.fillRect(R+38,250,14,230);ctx.fillStyle='#1f6c74';[290,360].forEach(y=>{ctx.fillRect(L-40,y,22,12);ctx.fillRect(R+18,y,22,12)});
 ctx.fillStyle='#17262f';ctx.fillRect(0,FY,W,70);ctx.strokeStyle='#6a8595';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,FY);ctx.lineTo(W,FY);ctx.stroke();
 ctx.strokeStyle='#44606f';ctx.lineWidth=3;for(let x=50;x<W;x+=75){ctx.beginPath();ctx.moveTo(x,FY+8);ctx.lineTo(x,FY+22);ctx.stroke()}
 if(pl){drawF(cpu,COL[1]);drawF(pl,COL[0]);
  ctx.textAlign='center';ctx.font='700 20px "Trebuchet MS",sans-serif';ctx.fillStyle='#6ee7df';ctx.fillText('P1',pl.x,FY+48);ctx.fillStyle='#ffbd78';ctx.fillText('P2',cpu.x,FY+48);
  ctx.fillStyle='#f3e9c8';ctx.font='700 22px "Trebuchet MS",sans-serif';ctx.fillText(last.low?'LOW':'HIGH',cpu.x,FY-(cpu.crouch?160:205)+Math.sin(perf*5)*2);
  ctx.font='13px "Trebuchet MS",sans-serif';ctx.fillStyle='#9fb3bf';ctx.fillText(last.type.toUpperCase()+' NEXT',cpu.x,FY-(cpu.crouch?142:187));}
 fx.forEach(p=>{ctx.globalAlpha=Math.max(0,p.l*2.5);ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,5,5)});ctx.globalAlpha=1;
 tx.forEach(t=>{ctx.globalAlpha=Math.min(1,t.l*2);ctx.fillStyle=t.c;ctx.font='700 20px "Trebuchet MS",sans-serif';ctx.textAlign='center';ctx.fillText(t.s,t.x,t.y)});ctx.globalAlpha=1;ctx.restore()}
function hud(){$('co').textContent=SV.coins;if(!pl)return;const a=Math.max(0,Math.round(pl.hp)),b=Math.max(0,Math.round(cpu.hp));
 $('h1').style.width=Math.max(0,100*pl.hp/pl.mh)+'%';$('h2').style.width=Math.max(0,100*cpu.hp/cpu.mh)+'%';$('n1').textContent=a;$('n2').textContent=b;$('s1').style.width=100*pl.st/pl.mx+'%';$('s2').style.width=cpu.st+'%';
 $('tm').textContent=practice?'∞':Math.ceil(time);$('rd').textContent='ROUND '+(level+1);$('scv').textContent=score;$('cb').textContent='x'+combo}
let lt=0;function loop(ts){const dt=Math.min(.05,(ts-lt)/1000||0);lt=ts;if(state!=='pause')step(dt);draw();hud();requestAnimationFrame(loop)}
function press(a){if(state==='menu'||state==='end'||state==='intro')return;
 if(a==='lt'||a==='hv'||a==='kk'){pl.buf=a;pl.bt=.25}
 else if(a==='dash'){if(state==='play'&&pl.s==='idle'&&pl.dash<=0&&pl.st>=12){pl.st-=12;pl.dash=.18;const mv=(held.R?1:0)-(held.L?1:0);pl.dv=(mv||-pl.face)*650*(1+.05*SV.up.spd);beep(400,.05,.02)}}
 else if(a==='P')pause();else held[a]=true}
function pause(){if(state==='play'){state='pause';ov('Paused','Take a breath. The CPU is waiting.',[['Resume',pause]])}else if(state==='pause'){hide();state='play'}}
const KM={KeyA:'L',ArrowLeft:'L',KeyD:'R',ArrowRight:'R',KeyS:'D',ArrowDown:'D',KeyL:'G',KeyC:'G',ShiftLeft:'G',ShiftRight:'G',KeyJ:'lt',KeyZ:'lt',KeyK:'hv',KeyX:'hv',KeyU:'kk',KeyV:'kk',Space:'dash',KeyP:'P'};
addEventListener('keydown',e=>{if(e.code==='KeyR'&&pl&&state!=='menu'){load(level,practice);return}
 if(e.code==='Enter'&&(state==='intro')){hide();state='play';return}
 const a=KM[e.code];if(!a)return;e.preventDefault();if(!e.repeat)press(a)});
addEventListener('keyup',e=>{const a=KM[e.code];if(a&&held[a])held[a]=false});
document.querySelectorAll('#tc button').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();press(k)});['pointerup','pointerleave','pointercancel'].forEach(v=>b.addEventListener(v,()=>{held[k]=false}))});
$('bp').onclick=pause;$('br').onclick=()=>{if(pl&&state!=='menu')load(level,practice)};$('bm').onclick=menu;
cv.addEventListener('mousedown',e=>{e.preventDefault();if(state==='play')press(e.button===0?'lt':e.button===2?'hv':'kk')});
cv.addEventListener('contextmenu',e=>e.preventDefault());
menu();
requestAnimationFrame(loop);
