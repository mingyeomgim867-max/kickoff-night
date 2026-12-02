/* 킥오프 나이트 · 반사각 슛과 그리기
   성동현 반사각 슛 · 선수와 경기장 그리기 · 화면 전환 · 경기 시작과 종료 */
let rf=null,rfCd=0,lastTest=null;const FSPD=2100,RFB=4,RFV=2,RGK=1;
/* 반사각 스킬 중에도 상대 키퍼는 60% 느려진 채로 움직이고 공에 닿으면 막는다 */
function rfKeeper(F,dt){const g=players.find(q=>q.t===(F.ai?0:1)&&q.r==='gk');if(!g)return;ai(g,dt);g.x=clamp(g.x+g.vx*dt,L+6,R-6);g.y=clamp(g.y+g.vy*dt,T+6,B-6);
 if(F.phase==='fly'&&Math.hypot(g.x-ball.x,g.y-ball.y)<Math.max(18,24+g.d*.4)){rf=null;state='play';give(g);SFX.tackle();banner('키퍼 선방',.9)}}
function aiReflect(o){const opts=[];for(let a=0;a<6.283;a+=.004){const pv=rayPath(ball.x,ball.y,a);if(pv.goal==='L'&&pv.gk>=RGK&&!pv.direct)opts.push(a)}if(!opts.length){oRfCd=3;return false}
 oRfCd=18;charging=false;rf={phase:'intro',t:0,j:o,ai:1,tg:opts[Math.random()*opts.length|0],ang:Math.PI,pv:null,trail:[],b:0};state='reflect';SFX.think();return true}
function tryHidden(){if(PVP&&PVP.role==='guest'){if(pvpSend)pvpSend('hs');return true}return human&&human.oid==='dh'?tryReflect():human&&human.oid==='pyj'?false:trySpecial()}
function tryReflect(){if(state!=='play'||demo||!human||human.oid!=='dh'||ball.owner!==human||rfCd>0)return false;charging=false;
 rf={phase:'intro',t:0,j:human,ev:evOf(human),ang:human.y>CY?-.9:.9,pv:null,trail:[],b:0};state='reflect';SFX.think();return true}
function rayPath(x,y,a){let dx=Math.cos(a),dy=Math.sin(a);const pts=[[x,y]];let goal=null,gk=-1,direct=false;
 for(let k=0;k<=RFB;k++){let tx=Infinity,ty=Infinity;if(dx>0)tx=(R-5-x)/dx;else if(dx<0)tx=(L+5-x)/dx;if(dy>0)ty=(B-5-y)/dy;else if(dy<0)ty=(T+5-y)/dy;
  if(tx<=ty){const ny=y+dy*tx;if(ny>GT+6&&ny<GB-6){goal=dx>0?'R':'L';gk=k;const gx=dx>0?R+14:L-14;pts.push([gx,y+dy*(gx-x)/dx]);if(k===0)direct=true;break}x+=dx*tx;y=ny;dx=-dx}
  else{x+=dx*ty;y+=dy*ty;dy=-dy}pts.push([x,y])}
 return{pts,goal,gk,direct,good:goal==='R'&&gk>=RGK}}
function rfShoot(){const F=rf;if(!F||F.phase!=='aim'||!F.pv||F.pv.direct){if(F)SFX.down();return}F.phase='fly';{const lv=F.ai?(F.j.hlv||0):(lineup().find(o=>o&&o.id===F.j.oid)||{lv:0}).lv,er=(3-lv*.2)*(1-(F.ev||0)*.15)*Math.PI/180*(Math.random()*2-1);let an=F.ang+er;if(rayPath(ball.x,ball.y,an).direct)an=F.ang;F.dx=Math.cos(an);F.dy=Math.sin(an)}F.b=0;F.trail=[ball.x,ball.y];ball.owner=null;ball.vx=ball.vy=0;if(!F.ai)rfCd=15-(F.ev||0)*1.5;SFX.shot(1)}
function stepReflect(dt){const F=rf;F.t+=dt;if(F.fl>0)F.fl-=dt;if(F.nog>0)F.nog-=dt;
 if(F.phase==='intro'){if(F.t>=2.6){F.phase='aim';F.t=0}return}
 rfKeeper(F,dt);if(!rf)return;
 if(F.phase==='aim'){if(F.ai){const d=((F.tg-F.ang)%6.2832+9.4248)%6.2832-3.1416;F.ang+=d*Math.min(1,dt*3.2)}else if(Math.hypot(joy.x,joy.y)>.4)F.ang=Math.atan2(joy.y,joy.x);else F.ang+=((keys.r?1:0)-(keys.l?1:0))*.8*dt+((keys.d?1:0)-(keys.u?1:0))*.2*dt;
  const j=F.j;j.fx=Math.cos(F.ang);j.fy=Math.sin(F.ang);ball.owner=null;ball.x=clamp(j.x+j.fx*14,L+6,R-6);ball.y=clamp(j.y+j.fy*14,T+6,B-6);F.pv=rayPath(ball.x,ball.y,F.ang);
  if(F.ai&&F.t>=1.8){if(!F.pv.direct)rfShoot();else{rf=null;state='play';give(j)}return}
  if(F.t>=4+(F.ev||0)*.4){if(!F.pv.direct)rfShoot();else{rf=null;state='play';rfCd=3;give(j)}}return}
 let x=ball.x,y=ball.y,dx=F.dx,dy=F.dy,dist=FSPD*dt;
 for(let n=0;n<20&&dist>0;n++){let tx=Infinity,ty=Infinity;if(dx>0)tx=(R-5-x)/dx;else if(dx<0)tx=(L+5-x)/dx;if(dy>0)ty=(B-5-y)/dy;else if(dy<0)ty=(T+5-y)/dy;const tm=Math.min(tx,ty);
  if(tm>dist){x+=dx*dist;y+=dy*dist;dist=0;break}x+=dx*tm;y+=dy*tm;dist-=tm;
  if(tx<=ty){if(y>GT+6&&y<GB-6){if(F.b>=RGK){ball.x=dx>0?R+10:L-10;ball.y=y;ball.vx=dx*300;ball.vy=dy*300;F.trail.push(ball.x,ball.y);state='play';goal(dx>0?0:1);return}F.nog=1.1;SFX.clang()}dx=-dx}else dy=-dy;
  F.b++;F.trail.push(x,y);SFX.ping(F.b);F.fl=.25;
  if(F.b>=RFB){ball.x=x;ball.y=y;ball.vx=dx*FSPD*.42;ball.vy=dy*FSPD*.42;ball.no=F.j;ball.noT=.4;ball.cv=0;rf=null;state='play';SFX.whoosh();banner('시간 재개',.8);return}}
 ball.x=x;ball.y=y;F.dx=dx;F.dy=dy;F.trail.push(x,y);if(F.trail.length>400)F.trail.splice(0,2)}
function drawThinker(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 ctx.fillStyle='#2f6fe0';ctx.beginPath();ctx.ellipse(0,150,130,70,0,Math.PI,0);ctx.fill();ctx.fillStyle='#f0c9a0';ctx.fillRect(-24,60,48,40);
 ctx.fillStyle='#e8bb8e';ctx.beginPath();ctx.ellipse(-80,8,13,22,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(80,8,13,22,0,0,7);ctx.fill();
 ctx.fillStyle='#f0c9a0';ctx.beginPath();ctx.ellipse(0,5,80,95,0,0,7);ctx.fill();
 ctx.fillStyle='#1d1410';ctx.beginPath();ctx.ellipse(0,-45,86,58,0,Math.PI,0);ctx.fill();ctx.beginPath();ctx.ellipse(-34,-56,48,26,-.35,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(32,-60,46,24,.3,0,7);ctx.fill();
 ctx.strokeStyle='#2a1a10';ctx.lineCap='round';ctx.lineWidth=4.5;ctx.beginPath();ctx.arc(-30,8,15,.15*Math.PI,.85*Math.PI);ctx.stroke();ctx.beginPath();ctx.arc(30,8,15,.15*Math.PI,.85*Math.PI);ctx.stroke();
 ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-50,-14);ctx.lineTo(-15,-7);ctx.moveTo(50,-14);ctx.lineTo(15,-7);ctx.stroke();
 ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-12,55);ctx.lineTo(12,55);ctx.stroke();ctx.restore()}
function drawReflect(){const F=rf,t=F.t;ctx.setTransform(scale,0,0,scale,0,0);ctx.textAlign='center';ctx.textBaseline='middle';
 if(F.phase==='intro'){const a=t<.45?0:t<.75?(t-.45)/.3:t<2?1:t<2.25?1-(t-2)/.25:0;if(a<=0)return;ctx.globalAlpha=a;ctx.fillStyle='rgba(6,10,28,.9)';ctx.fillRect(0,0,W,H);
  for(let k=0;k<4;k++){const r=(t*120+k*60)%240+100;ctx.strokeStyle=`rgba(90,200,255,${.35*(1-(r-100)/240)})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(CX,CY-10,r,0,7);ctx.stroke()}
  drawThinker(CX,CY-10,.9+.02*Math.sin(t*3));
  const FM=['입사각 = 반사각','sin θ','tan θ = y / x','a² + b² = c²','v = d / t','y = −x + b','∠i = ∠r','cos 2θ','Σ','π','√2','dy / dx','2θ'];
  ctx.font='700 22px "Noto Sans KR",sans-serif';ctx.shadowColor='rgba(80,190,255,.9)';ctx.shadowBlur=12;
  FM.forEach((f,i)=>{const an=i/FM.length*6.283+t*.5,x=CX+Math.cos(an)*300*(1+.06*Math.sin(t*2+i)),y=CY-10+Math.sin(an)*200,al=clamp((t-.7-i*.06)*3,0,1);ctx.fillStyle=i%2?`rgba(150,230,255,${al})`:`rgba(255,255,255,${al})`;ctx.fillText(f,x,y)});
  ctx.shadowBlur=0;ctx.font='26px "Black Han Sans","Noto Sans KR",sans-serif';ctx.fillStyle='#9fe3ff';ctx.fillText(nm(CATM[F.j.oid]||CATM.dh)+' 계산 중...',CX,H-36);ctx.globalAlpha=1;return}
 ctx.fillStyle='rgba(10,30,60,.18)';ctx.fillRect(0,0,W,H);
 if(F.phase==='aim'&&F.pv){const pv=F.pv,col=pv.direct?'255,90,80':'200,240,255';ctx.lineCap='round';
  for(let i=0;i<Math.min(pv.pts.length-1,RFV+1);i++){const a=pv.pts[i],b0=pv.pts[i+1],q4=i===RFV,b=q4?[a[0]+(b0[0]-a[0])*.25,a[1]+(b0[1]-a[1])*.25]:b0,late=false;ctx.strokeStyle=`rgba(${col},${late?.3:.9})`;ctx.lineWidth=late?2:3;ctx.setLineDash(late?[4,8]:[10,7]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
  ctx.setLineDash([]);for(let i=1;i<pv.pts.length&&i<=RFV;i++){const q=pv.pts[i];if(pv.goal&&i===pv.pts.length-1)break;ctx.fillStyle=`rgba(${col},.95)`;ctx.beginPath();ctx.arc(q[0],q[1],9,0,7);ctx.fill();ctx.fillStyle='#0b1a2e';ctx.font='700 11px "Noto Sans KR",sans-serif';ctx.fillText(i,q[0],q[1]+.5)}
  const msg=F.ai?'상대 '+nm(CATM.dh)+' 반사각 조준 중!':pv.direct?'골대로 바로는 찰 수 없다! 벽에 튕겨서 넣어라':'벽에 한 번 이상 튕겨 들어가면 골  ←→ 각도  D로 차기';
  ctx.font='24px "Black Han Sans","Noto Sans KR",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.fillStyle=pv.direct?'#ff8a80':'#e8f8ff';ctx.strokeText(msg,CX,32);ctx.fillText(msg,CX,32);
  ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(CX-120,52,240,5);ctx.fillStyle='#9fe3ff';ctx.fillRect(CX-120,52,240*Math.max(0,1-t/(F.ai?1.8:4+(F.ev||0)*.4)),5)}
 if(F.phase==='fly'){const tr=F.trail;ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='rgba(120,220,255,.35)';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(tr[0],tr[1]);for(let i=2;i<tr.length;i+=2)ctx.lineTo(tr[i],tr[i+1]);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;ctx.stroke();if(F.fl>0){ctx.fillStyle=`rgba(180,240,255,${F.fl*3})`;ctx.beginPath();ctx.arc(ball.x,ball.y,30*(1-F.fl*2),0,7);ctx.fill()}ctx.restore();
  ctx.font='26px "Black Han Sans","Noto Sans KR",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.fillStyle='#e8f8ff';const m='반사 '+F.b+' / '+RFB;ctx.strokeText(m,CX,32);ctx.fillText(m,CX,32);
  if(F.nog>0){ctx.globalAlpha=Math.min(1,F.nog*2);ctx.font='44px "Black Han Sans","Noto Sans KR",sans-serif';ctx.strokeText('노골! 벽에 튕겨야 인정',CX,CY);ctx.fillStyle='#ff8a80';ctx.fillText('노골! 벽에 튕겨야 인정',CX,CY);ctx.globalAlpha=1}}}

function passPress(){if(PVP&&PVP.role==='guest'){if(pvpSend)pvpSend('ps');return}if(state!=='play'||demo||!human)return;
 if(ball.owner===human){const p=human;let best=null,bs=-9;
  for(const m of players){if(m.t||m===p||isTT(m))continue;const dx=m.x-p.x,dy=m.y-p.y,d=Math.hypot(dx,dy)||1,dot=(dx*p.fx+dy*p.fy)/d;if(dot<.35)continue;
   const s=dot-d/1400-(m.r==='gk'?.5:0);if(s>bs){bs=s;best=m}}
  charging=false;if(best)passTo(p,best);else kick(p,p.fx,p.fy,420)}
 else{const c=nearest0(human);if(c){human=c;switchCd=.8}}}

function drawP(p){const fd=rf&&rf.phase!=='intro'&&p!==rf.j&&!(p.t===1&&p.r==='gk');if(fd)ctx.globalAlpha=.28;drawP0(p);if(fd)ctx.globalAlpha=1}
function drawP0(p){
 let gk=p.r==='gk',c=gk?(p.t?'#34d399':'#facc15'):(p.t?'#ef4444':'#3b82f6'),dk2=gk?(p.t?'#0f7a55':'#9a7600'):(p.t?'#8f1d1d':'#1e3a8a'),a=Math.atan2(p.fy,p.fx),me=p===human;if(tierOf(p)==='mystery'){c='#0b0b0b';dk2='#e8e8e8'}
 ctx.save();ctx.translate(p.x,p.y);
 if(isTT(p)||p.eat>0)drawTT(p);
 if(acc&&acc.j===p){const tt=performance.now()/1000,g=ctx.createRadialGradient(0,0,6,0,0,36);g.addColorStop(0,'rgba(0,0,0,.8)');g.addColorStop(.6,'rgba(8,0,16,.45)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,36,0,7);ctx.fill();
  for(let i=0;i<6;i++){const a=tt*2.2+i*Math.PI/3,r=23+4*Math.sin(tt*5+i);ctx.fillStyle='rgba(0,0,0,.6)';ctx.beginPath();ctx.ellipse(Math.cos(a)*r,Math.sin(a)*r,8,3.5,a+1.2,0,7);ctx.fill()}
  ctx.strokeStyle='rgba(140,0,0,.4)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,28+2*Math.sin(tt*4),0,7);ctx.stroke()}
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(4,6,13,8,0,0,7);ctx.fill();
 if(me){ctx.strokeStyle=autoDef()&&(!ball.owner||ball.owner.t===1)?'#38bdf8':'rgba(255,255,255,.92)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,19,0,7);ctx.stroke()}
 if(p.sk||p.all){ctx.fillStyle=p.all?'#ffd84a':RAR[SK[p.sk].r].c;ctx.beginPath();ctx.moveTo(0,-27);ctx.lineTo(4,-22);ctx.lineTo(0,-17);ctx.lineTo(-4,-22);ctx.fill()}
 if(p.t===0&&p.ov>=85){ctx.strokeStyle=p.ov>=100?'rgba(255,216,74,.9)':'rgba(198,244,50,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,15,0,7);ctx.stroke()}
 ctx.rotate(a);if(p.dv||p.down>0)ctx.scale(1.5,.8);
 if(me){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(30,0);ctx.lineTo(22,-5.5);ctx.lineTo(22,5.5);ctx.fill()}
 const s=Math.sin(p.ph)*5;ctx.fillStyle='#161616';
 ctx.beginPath();ctx.ellipse(s,-5,4,3,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(-s,5,4,3,0,0,7);ctx.fill();
 ctx.fillStyle=c;ctx.strokeStyle=dk2;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,8,12.5,0,0,7);ctx.fill();ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.ellipse(-2,-4,3.5,6,0,0,7);ctx.fill();
 ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.arc(1.5,0,5.8,0,7);ctx.fill();
 ctx.restore();
 const nn=demo?null:p.t===0?(p.hn||(p.oid&&CATM[p.oid]?nm(CATM[p.oid]):null)):p.nick||null;
 if(nn){ctx.font='700 11px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const nw=ctx.measureText(nn).width+10;const ht=p.hid?CATM[p.hid].tier:null,ev=!p.t&&p.ev?p.ev:0;ctx.fillStyle=ev?EVC[ev]:ht==='mystery'?'rgba(0,0,0,.9)':ht==='hidden'?'rgba(255,159,28,.92)':p.t?'rgba(110,10,10,.6)':me?'rgba(0,0,0,.72)':'rgba(0,0,0,.5)';ctx.fillRect(p.x-nw/2,p.y+15,nw,15);if(me&&ev){ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.strokeRect(p.x-nw/2,p.y+15,nw,15)}ctx.fillStyle=ev?(ev===3||ev===5?'#fff':'#06110a'):ht==='mystery'?'#ff5a5a':ht==='hidden'?'#1a0f00':me?'#fff':'rgba(235,245,238,.92)';ctx.fillText(nn,p.x,p.y+23)}
 if(me&&p.r==='gk'&&ball.owner===p&&!charging){ctx.font='700 13px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const tx='S 패스  D 킥',w=ctx.measureText(tx).width+14;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(p.x-w/2,p.y-46,w,20);ctx.fillStyle='#fff';ctx.fillText(tx,p.x,p.y-36)}
 if(me){if(charging){ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(p.x-18,p.y-34,36,6);ctx.fillStyle=curveOn()?'#38bdf8':charge>.8?'#ef4444':'#c6f432';ctx.fillRect(p.x-18,p.y-34,36*charge,6)}
  if(p.st<.98){ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(p.x-14,p.y+33,28,3.5);ctx.fillStyle='#fff';ctx.fillRect(p.x-14,p.y+33,28*p.st,3.5)}}
}
function draw(){
 if(!cv.width)return;
 const sx=shake>0?(Math.random()-.5)*shake*26:0,sy=shake>0?(Math.random()-.5)*shake*26:0;let zz=1,zx=CX,zy=CY;if(rf&&rf.phase==='intro'){const t=rf.t,k=t<.5?t/.5:t>2.2?1-(t-2.2)/.4:1,e=clamp(k,0,1)*clamp(k,0,1)*(3-2*clamp(k,0,1));zz=1+1.8*e;zx=CX+(rf.j.x-CX)*e;zy=CY+(rf.j.y-CY)*e}
 ctx.setTransform(scale*zz,0,0,scale*zz,scale*(CX-zx*zz)+sx*scale,scale*(CY-zy*zz)+sy*scale);ctx.drawImage(bg,0,0,W,H);
 if(gBroken||(spx&&spx.hit&&spx.brk))ctx.drawImage(bg,(R+2)*2,100,60,308,R+2,GT-2,30,154);
 else if(gHits>0)drawCracks();
 const sp=Math.hypot(ball.vx,ball.vy);
 if(ball.cv&&!ball.owner){ball.tr.push(ball.x,ball.y);if(ball.tr.length>36)ball.tr.splice(0,2);ctx.strokeStyle='rgba(56,189,248,.55)';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(ball.tr[0],ball.tr[1]);for(let i=2;i<ball.tr.length;i+=2)ctx.lineTo(ball.tr[i],ball.tr[i+1]);ctx.stroke()}else{ball.tr=[]}
 if(!ball.cv&&!ball.owner&&sp>340){ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(ball.x,ball.y);ctx.lineTo(ball.x-ball.vx*.06,ball.y-ball.vy*.06);ctx.stroke()}
 const list=[...players].sort((a,b)=>a.y-b.y);
 for(const p of list)if(p.y<=ball.y)drawP(p);
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(ball.x+3,ball.y+4,6,3.5,0,0,7);ctx.fill();
 ctx.fillStyle='#fff';ctx.strokeStyle='#333';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(ball.x,ball.y,5.5,0,7);ctx.fill();ctx.stroke();
 ctx.fillStyle='#222';ctx.beginPath();ctx.arc(ball.x+Math.cos(ball.rot)*2.4,ball.y+Math.sin(ball.rot)*2.4,1.9,0,7);ctx.fill();
 for(const p of list)if(p.y>ball.y)drawP(p);
 if(spx)drawSpecial();if(rp)drawRepair();if(bind)drawBind();if(rf)drawReflect();
 if(acc)drawAccel();else if(!demo&&!(PVP&&PVP.role==='guest')&&state==='play'&&human&&tierOf(human)==='mystery'){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 12px "Noto Sans KR",sans-serif';ctx.fillStyle=accCd>0?'rgba(255,255,255,.7)':'#ff5050';ctx.fillText(accCd>0?'악셀 '+Math.ceil(accCd)+'초':'A 악셀',human.x,human.y+46)}else if(!demo&&!(PVP&&PVP.role==='guest')&&state==='play'&&human&&tierOf(human)==='hidden'&&human.oid!=='pyj'){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 12px "Noto Sans KR",sans-serif';const hcd=human.oid==='dh'?rfCd:spCd,hn=human.oid==='dh'?'반사각':'특별 슛';ctx.fillStyle=hcd>0?'rgba(255,255,255,.7)':'#ffd84a';ctx.fillText(hcd>0?hn+' '+Math.ceil(hcd)+'초':'F+D '+hn,human.x,human.y+46)}
 if(!demo&&!(PVP&&PVP.role==='guest')&&state==='play'&&!bindUsed[0]){const d=players.find(q=>q.t===0&&q.oid==='dh');if(d){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 12px "Noto Sans KR",sans-serif';ctx.fillStyle='#7fdcff';ctx.fillText('Q 방정식 속박',d.x,d.y+(d===human&&tierOf(human)==='hidden'?62:46))}}
 if(rw)drawRewind();if(rwOut)drawRwOut();if(ttMsg)drawTTMsg();
 if(bannerT>0&&bannerTxt){const al=Math.min(1,bannerT*3,(bannerMax-bannerT)*6+.2);ctx.globalAlpha=al;
  ctx.fillStyle='rgba(4,14,8,.62)';ctx.fillRect(0,CY-52,W,104);ctx.fillStyle='#fff';ctx.font='68px "Black Han Sans","Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(bannerTxt,CX,CY+3);ctx.globalAlpha=1}
}

/* 화면 전환 */
function show(v,t){view=v;if(v!=='game'&&PVP&&pvpLeave)pvpLeave();if(v!=='game'){testLine=null;crowdOff();gmOff();if(save.tn&&save.tn.st==='live'){save.tn.quit=1;tnRes(false)}}if(v==='game')bgmOff();else bgmOn();if(t){tab=t;pendSell=null;lastMsg=null;notice=''}const g=v==='game';
 $('home').hidden=v!=='home';$('up').hidden=v!=='up';$('bet').hidden=v!=='bet';$('stk').hidden=v!=='stk';$('tn').hidden=v!=='tn';$('board').hidden=!g;$('pad').hidden=!g&&!padEdit;layoutPad();$('gkeys').hidden=!g;$('bPause').hidden=!g;$('tag').hidden=g;
 if(!g)startDemo();if(v==='home')renderHome();if(v==='up')renderUp();if(v==='bet')renderBet();if(v==='stk')renderStk();if(v==='tn')renderTn();window.scrollTo({top:0})}
function startDemo(){demo=true;diff=DIFF.normal;mk();kickoff(Math.random()<.5?0:1);state='play';ov.hidden=true;bannerT=0}
function startGame(test,tn){autoFill();if(missing().length){show('home');return}lastTest=test||null;const tl=test?(()=>{const c=CATM[test],sl=c.pos==='GK'?0:c.pos==='FW'?4:1;return save.line.includes(test)?save.line.map(ownOf):save.line.map((id,i)=>i===sl?{id:test,lv:0,sk:null}:ownOf(id))})():null;au();crowdOn();gmOn();SFX.whistle(.5);diff=DIFF[save.dk];tnM=tn&&!test&&save.tn&&save.tn.st==='on'?{r:save.tn.r,gg:0}:null;if(tnM)diff=DIFF[TNDK[tnM.r]];mEnd=MATCH;oppN=tnM?save.tn.teams[tnOpp()]:'레드 폭스';$('oppN').textContent=oppN;demo=false;score=[0,0];clock=0;lastClk='';spx=null;shake=0;spCd=0;rfCd=0;oSpCd=8;oRfCd=10;oAcCd=12;rf=null;acc=null;gHits=0;gBroken=false;rp=null;accCd=0;afkT=0;afk=0;show('game');testLine=tl;$('bAcc').hidden=!lineup().some(o=>o&&CATM[o.id].tier==='mystery');$('bSp').hidden=!lineup().some(o=>o&&CATM[o.id].tier==='hidden'&&o.id!=='pyj');$('bSp').disabled=false;$('bBind').hidden=!lineup().some(o=>o&&o.id==='dh');$('bBind').disabled=false;mk();{const NK=['철벽','번개발','폭풍','강철','그림자','불꽃','질풍','황금발','야수','독수리','저격수','돌주먹','바람','괴물'],NM=['카를로','미겔','토르','에밀','하비','니콜','루카','마르코','펠릭스','알도','디노','오스카','빅토르','라파','이반','파블로','안톤','시몬','브루노','마테','휴고','엘리아스'].sort(()=>Math.random()-.5);players.filter(q=>q.t===1).forEach((q,i)=>q.nick=NK[Math.random()*NK.length|0]+' '+NM[i])}kickoff(0);state='play';ov.hidden=true;banner('킥오프',1);hud();
 {const nH=test?0:tnM?(tnM.r===0?2:tnM.r===1?(Math.random()<.5?3:2):3):(['pro','legend'].includes(save.dk)&&Math.random()<.15?1:0);if(nH)addOppHid(nH,tnM?TNDK[tnM.r]:save.dk,tnM&&tnM.r===2?['ms']:[])}
 if(tnM){save.tn.st='live';store()}if(document.activeElement)document.activeElement.blur()}
function card(h){ov.innerHTML='<div class="card">'+h+'</div>';ov.hidden=false}
function finish(spc){if(PVP){state='end';if(pvpEnd)pvpEnd(spc?'brk':0);return}if(!spc&&tnM&&!tnM.gg&&score[0]===score[1]){const fg=state==='goal';tnM.gg=1;mEnd=MATCH+30;if(fg)kickoff(kickTeam);state='play';banner('동점! 연장전 골든골',2);SFX.whistle(.6);return}
 state='end';crowdOff();gmOff();SFX.end();const w=spc||score[0]>score[1],d=!w&&score[0]===score[1],r=spc?'골대 파괴 승리!':w?'승리!':d?'무승부':'패배';
 if(tnM){const rd=tnM.r;let win=w,pk='';if(!spc&&score[0]===score[1]){const a=3+(Math.random()*3|0);win=Math.random()<.5;pk=win?`승부차기 ${a}:${a-1} 승리`:`승부차기 ${a-1}:${a} 패배`}
  const pr=win&&!afk?TNPR[rd]:0;tnRes(win);save.coins+=pr;store();coinsUI();if(win)SFX.cash();const Tn=save.tn;
  card(`<h2>${win?(rd===2?'토너먼트 우승!':RN[rd]+' 승리!'):RN[rd]+' 탈락'}</h2><p>${RN[rd]} vs ${oppN}${tnM.gg?' · 연장전':''}</p><div class="big">${score[0]} : ${score[1]}</div>${pk?`<p>${pk}</p>`:''}<div class="rw">${win&&afk?'6초 넘게 움직이지 않아서 상금 없음':win?'+'+fmt(pr)+' 코인 상금':'상금 없음'}</div>${Tn.st==='on'?`<button class="go" data-a="tn">${RN[Tn.r]} 바로 시작</button>`:''}${Tn.st==='champ'&&Tn.pz===1?'<button class="go" data-a="tnpz">우승 보상 룰렛 돌리기</button>':''}<button class="ghost" data-a="tnv">대진표 보기</button><button class="ghost" data-a="home">홈으로</button>`);return}
 const rw=testLine||afk?0:8000+score[0]*(diff.gp||1200);save.coins+=rw;store();coinsUI();
 card(`<h2>${r}</h2><p>${spc?nm(CATM.jw)+'의 특별 슛으로 경기 종료':'경기 종료'} ${diff.n} 난이도</p><div class="big">${score[0]} : ${score[1]}</div><div class="rw">${testLine?'테스트 경기라 보상이 없다':afk?'6초 넘게 움직이지 않아서 보상이 없다':'+'+rw.toLocaleString()+' 코인 획득'}</div><button class="go" data-a="${testLine?'test':'go'}">${testLine?'테스트 다시 하기':'다시 하기'}</button><button class="ghost" data-a="up">선수 강화·이적</button><button class="ghost" data-a="home">홈으로</button>`)}
