/* 킥오프 나이트 · 히든 이상 고유 스킬
   최주원 시공간 정지 특별 슛 · 김민승 브레인 악셀 · 성동현 방정식 속박 · 연출과 남자 저음 음성 합성 · 잠수 방지 */
/* 최주원 특별 슛: 시간 정지 연출 후 골대를 부수고 경기 종료 */
/* 잠수 방지: 경기 시간으로 6초 동안 아무 조작이 없으면 그 경기 보상 코인을 주지 않는다 */
addEventListener('keydown',()=>{afkT=0});addEventListener('pointerdown',()=>{afkT=0});
let afkT=0,afk=0,spx=null,shake=0,idleT=0,spUsed=false,spCd=0;
/* 최주원 특별 슛 성공 확률: 위치 구역과 강화 단계로 정해진다 */
function spChance(p){const lv=p.t?(p.hlv||0):(lineup().find(o=>o&&o.id===p.oid)||{lv:0}).lv,px=p.t?W-p.x:p.x,inY=(a,b)=>p.y>a&&p.y<b,z=px>R-50&&inY(CY-70,CY+70)?0:px>R-140&&inY(CY-155,CY+155)?1:px>R-290?2:px>=CX?3:4;
 return Math.min(95,Math.round([50+lv*3,40+lv*3,30+lv*2.5,25+lv*2,13+lv*1.2][z]+evOf(p)*4))}
function trySpecial(){if(state!=='play'||demo||!human||ball.owner!==human||tierOf(human)!=='hidden'||spCd>0)return false;spCd=10-evOf(human);spMake(human,0);return true}
function spMake(j,op){charging=false;SFX.freeze();state='special';ball.owner=null;ball.vx=ball.vy=0;ball.cv=0;
 const ch=spChance(j),ok=Math.random()*100<ch,ty=ok?CY:(Math.random()<.5?GT:GB);
 spx={t:0,j,op,bx:ball.x,by:ball.y,ch,ok,ty,hit:false,pc:[],sk:[],orb:spOrb()}}
/* 연출용 입자는 그냥 보기용이라 온라인 대전에서 네트워크로 보내지 않는다.
   보내면 한 번에 수백 개가 1초에 15번씩 오가서 참가자 화면이 멈춰버린다.
   대신 양쪽 기기가 각자 똑같은 방식으로 만들어 쓴다 (어차피 무작위라 달라도 된다) */
function spOrb(){return Array.from({length:44},()=>({a:Math.random()*6.28,r:60+Math.random()*140,s:.6+Math.random()*1.2,z:1+Math.random()*2.5}))}
function spBurst(S){const G=S.op?L:R,dr=S.op?-1:1;S.pc=[];S.sk=[];
 if(S.ok||S.brk){
  if(S.brk){const seg=(x0,y0,x1,y1,n)=>{for(let i=0;i<n;i++){const f=(i+.5)/n,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f,a=Math.atan2(y-CY,x-R+30)+(Math.random()-.5)*.8,v=260+Math.random()*520;
    S.pc.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a:Math.atan2(y1-y0,x1-x0),va:(Math.random()-.5)*18,l:(Math.hypot(x1-x0,y1-y0)/n)*.9,w:4,c:'#fff'})}};
   seg(R,GT,R+30,GT,3);seg(R,GB,R+30,GB,3);seg(R+30,GT,R+30,GB,7);
   for(let i=0;i<22;i++){const a=(Math.random()-.5)*2.6,v=200+Math.random()*500;S.pc.push({x:R+4+Math.random()*26,y:GT+Math.random()*(GB-GT),vx:Math.cos(a)*v,vy:Math.sin(a)*v,a:Math.random()*6,va:(Math.random()-.5)*12,l:6+Math.random()*10,w:1.2,c:'rgba(255,255,255,.6)'})}}
  for(let i=0;i<90;i++){const a=Math.random()*6.28,v=150+Math.random()*700;S.sk.push({x:G+dr*10,y:CY,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.6+Math.random()*.9})}}
 else{for(let i=0;i<40;i++){const a=(S.op?0:Math.PI)+(Math.random()-.5)*2.4,v=120+Math.random()*420;S.sk.push({x:G,y:S.ty,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.4+Math.random()*.6})}}}
function spParts(S,dt){for(const q of S.pc){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=Math.pow(.25,dt);q.vy*=Math.pow(.25,dt);q.a+=q.va*dt;q.va*=Math.pow(.4,dt)}
 for(const q of S.sk){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=Math.pow(.2,dt);q.vy*=Math.pow(.2,dt);q.life-=dt}}
function stepSpecial(dt){const S=spx,G=S.op?L:R,dr=S.op?-1:1,tm=S.op?1:0;S.t+=dt;if(shake>0)shake=Math.max(0,shake-dt*.8);
 if(S.t>=1.7&&!S.hit){if(!S.wh){S.wh=1;SFX.whoosh()}const k=Math.min(1,(S.t-1.7)/.38),e=k*k;ball.x=S.bx+(G+dr*(S.ok?16:0)-S.bx)*e;ball.y=S.by+(S.ty-S.by)*e;ball.rot+=dt*60}
 if(S.t>=2.08&&!S.hit){S.hit=true;if(!S.op)gHits++;S.brk=!S.op&&gHits>=GBRK;
  if(S.ok||S.brk){shake=S.brk?1:.7;if(S.brk)SFX.smash();else SFX.goal(tm);if(S.ok){score[tm]++;hud()}else{ball.x=G-dr*8;ball.y=S.ty;ball.vx=-dr*450;ball.vy=0}}
  else{shake=.55;SFX.clang();ball.x=G-dr*8;ball.y=S.ty;const up=S.ty<CY?1:-1;ball.vx=-dr*(520+Math.random()*200);ball.vy=up*(120+Math.random()*220);ball.no=null;ball.noT=0}
  spBurst(S)}
 if(S.hit){if(S.ok)ball.x+=dr*900*dt;else{ball.x+=ball.vx*dt;ball.y=clamp(ball.y+ball.vy*dt,T+5,B-5);const f=Math.pow(.55,dt);ball.vx*=f;ball.vy*=f}
  spParts(S,dt)}
 const endT=S.brk?4.6:S.ok?3.6:3.3;if(S.t>=endT){const b=S.brk,o=S.ok;spx=null;shake=0;if(b){gBroken=true;rp={t:0,k:o?1:0,hm:0,bub:0};state='repair';SFX.whistle(.6)}else if(o){if(tryRewind(tm,1))return;kickoff(1-tm);state='play';banner(tm?oppN+' 골':'골!',1);if(tnM&&tnM.gg)finish()}else state='play'}}
function drawSpecial(){const S=spx,t=S.t,j=S.j,jx=j.x,jy=j.y,u=t-2.08,G=S.op?L:R,dr=S.op?-1:1;
 const dk=!S.hit?Math.min(.78,t*2.4):Math.max(0,.78-u*(S.ok?.9:1.2));
 if(dk>0){ctx.fillStyle=`rgba(10,4,28,${dk})`;ctx.fillRect(-40,-40,W+80,H+80)}
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(!S.hit){const pw=Math.min(1,t/1.2);
  for(let i=0;i<16;i++){const a=t*1.3+i*Math.PI/8,len=(90+40*Math.sin(t*7+i))*pw+20,g=ctx.createRadialGradient(jx,jy,0,jx,jy,len);
   g.addColorStop(0,'rgba(255,240,170,.75)');g.addColorStop(1,'rgba(255,160,30,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(jx,jy);
   ctx.lineTo(jx+Math.cos(a-.07)*len,jy+Math.sin(a-.07)*len);ctx.lineTo(jx+Math.cos(a+.07)*len,jy+Math.sin(a+.07)*len);ctx.fill()}
  for(const o of S.orb){const r=((o.r-t*110*o.s)%180+180)%180+14,a=o.a+t*o.s*2.2;ctx.fillStyle=o.z>2.2?'rgba(120,220,255,.9)':'rgba(255,220,120,.9)';ctx.beginPath();ctx.arc(jx+Math.cos(a)*r,jy+Math.sin(a)*r,o.z,0,7);ctx.fill()}}
 const gr=(S.hit?40:52+10*Math.sin(t*12))*(S.hit?Math.max(0,1-u):1);
 if(gr>0){const g=ctx.createRadialGradient(jx,jy,0,jx,jy,gr);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.4,'rgba(255,214,90,.6)');g.addColorStop(1,'rgba(255,140,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(jx,jy,gr,0,7);ctx.fill()}
 if(t>=1.7&&t<2.6){const al=t<2.08?1:Math.max(0,1-u*2),ex=S.hit?(S.ok?G+dr*16:G):ball.x,ey=S.hit?S.ty:ball.y;ctx.lineCap='round';
  ctx.strokeStyle=`rgba(255,190,60,${.55*al})`;ctx.lineWidth=26;ctx.beginPath();ctx.moveTo(S.bx,S.by);ctx.lineTo(dr>0?Math.min(ex,G+16):Math.max(ex,G-16),ey);ctx.stroke();
  ctx.strokeStyle=`rgba(255,255,255,${.95*al})`;ctx.lineWidth=8;ctx.stroke()}
 if(!S.hit&&t>=1.7){const g=ctx.createRadialGradient(ball.x,ball.y,0,ball.x,ball.y,26);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,170,40,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(ball.x,ball.y,26,0,7);ctx.fill()}
 if(S.hit){const cx=S.ok?G+dr*10:G,cy=S.ok?CY:S.ty,n=S.ok?3:1,sp=S.ok?720:420;
  for(let k=0;k<n;k++){const r=(u-k*.12)*sp;if(r>0&&r<900){ctx.strokeStyle=`rgba(255,230,160,${Math.max(0,.8-u*(S.ok?.7:1.6))})`;ctx.lineWidth=10-k*3;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke()}}
  for(const q of S.sk)if(q.life>0){ctx.fillStyle=`rgba(255,${180+Math.random()*60|0},80,${Math.min(1,q.life)})`;ctx.fillRect(q.x-2,q.y-2,4,4)}}
 ctx.restore();
 if(S.hit&&!S.ok){ctx.strokeStyle='rgba(30,30,30,.85)';ctx.lineWidth=1.6;ctx.beginPath();const sy=S.ty,d=S.ty<CY?1:-1;
  ctx.moveTo(G,sy);ctx.lineTo(G+dr*9,sy+d*4);ctx.lineTo(G+dr*14,sy-d*3);ctx.moveTo(G+dr*4,sy);ctx.lineTo(G+dr*7,sy+d*10);ctx.moveTo(G+dr*18,sy);ctx.lineTo(G+dr*24,sy+d*5);ctx.stroke()}
 if(!S.hit)drawP(j);
 if(!S.hit){ctx.fillStyle='#fff';ctx.strokeStyle='#333';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(ball.x,ball.y,5.5,0,7);ctx.fill();ctx.stroke()}
 for(const q of S.pc){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);ctx.fillStyle=q.c;ctx.fillRect(-q.l/2,-q.w/2,q.l,q.w);ctx.restore()}
 if(S.hit){const f=Math.max(0,(S.ok?1:.45)-u*2.6);if(f>0){ctx.fillStyle=`rgba(255,255,255,${f})`;ctx.fillRect(-40,-40,W+80,H+80)}}
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='60px "Black Han Sans","Noto Sans KR",sans-serif';
 const txt=(s,y,a,c)=>{ctx.globalAlpha=a;ctx.shadowColor='rgba(255,170,40,.9)';ctx.shadowBlur=24;ctx.fillStyle=c;ctx.fillText(s,CX,y);ctx.shadowBlur=0;ctx.globalAlpha=1};
 if(t>.25&&t<1.7){const a=Math.min(1,(t-.25)*3,(1.7-t)*4);txt('시공간 정지',110,a,'#fff');ctx.font='34px "Black Han Sans","Noto Sans KR",sans-serif';txt((isOpp(S.op)?'상대 ':'')+nm(CATM[j.oid||j.hid])+' 특별 슛',168,a,'#ffd84a');ctx.font='26px "Black Han Sans","Noto Sans KR",sans-serif';txt('성공 확률 '+S.ch+'%',212,a,'#fff')}
 if(S.hit&&t>2.4){const a=Math.min(1,(t-2.4)*3,S.brk?9:((S.ok?3.6:3.3)-t)*3);ctx.font='84px "Black Han Sans","Noto Sans KR",sans-serif';if(S.brk)txt('골대 파괴!',CY,a,'#fff');else if(S.ok)txt('골!',CY,a,'#ffd84a');else{ctx.font='64px "Black Han Sans","Noto Sans KR",sans-serif';txt('골대가 버텼다!',CY,a,'#ffb4a8')}}}

/* 김민승 브레인 악셀: 개기일식과 눈 연출 뒤 5초 동안 다른 모든 것이 90% 느려진다 */
let acc=null,accCd=0;
const accOn=p=>!!(acc&&acc.phase==='buff'&&p&&p===acc.j);
function glowR(t,x,y){ctx.save();ctx.fillStyle='#000';ctx.shadowColor='rgba(255,30,30,1)';for(const b of [3,10,22,34]){ctx.shadowBlur=b;ctx.fillText(t,x,y)}ctx.restore()}
/* 성동현 Q 방정식 속박: 상대 키퍼를 방정식으로 그 자리에 묶는다 경기당 1번 */
let bind=null,bindUsed=[0,0];
const bindDur=ev=>2.5+(ev||0)*.3;
function bindClr(){if(bind&&bind.gk)bind.gk.bnd=0;if(bind&&bind.phase==='cast')shake=0;bind=null}
function tryBind(tm){if(PVP&&PVP.role==='guest'){if(pvpSend)pvpSend('bd');return true}if(state!=='play'||demo||bindUsed[tm]||bind||(acc&&acc.phase==='intro'))return false;const c=players.find(q=>q.t===tm&&(tm?q.hid==='dh':q.oid==='dh')),g=players.find(q=>q.t!==tm&&q.r==='gk');if(!c||!g)return false;
 bindUsed[tm]=1;charging=false;bind={phase:'cast',t:0,c,gk:g,tm,dur:bindDur(tm?(c.hlv||0)/5:evOf(c)),fx:[]};state='bind';if(!tm)$('bBind').disabled=true;
 if(AC&&sndOn){try{SFX.think()}catch(e){}for(let i=0;i<8;i++)tone(520+i*90,.12,'triangle',.06,.9,i*.09);noise(.9,.08,2400,2,'bandpass')}return true}
function stepBind(dt){const B=bind;if(!B){shake=0;state='play';return}B.t+=dt;shake=B.lk?Math.max(0,.35-(B.t-1.28)*.9):0;
 if(B.t>=1.28&&!B.lk){B.lk=1;shake=Math.max(shake,.35);if(AC&&sndOn){tone(1320,.35,'square',.07,.5);tone(660,.5,'triangle',.12,.7);tone(55,.8,'sine',.4,.5);noise(.35,.3,5200,.8,'highpass');noise(.6,.25,300,.8,'lowpass')}}
 if(B.t>=1.75){shake=0;B.phase='lock';B.t=0;B.gk.bnd=1;B.gk.dv=null;B.gk.vx=B.gk.vy=0;state='play';banner((isOpp(B.tm)?'상대 ':'')+'방정식 속박!',.9)}}
const BFM=['F = ma','a = 0','v(t) = 0','x(t) = x₀','∂x/∂t = 0','Σ F = 0','lim v → 0','∫ v dt = 0','Δx = 0','p = mv = 0'];
function drawBind(){const B=bind,g=B.gk,c=B.c;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 if(B.phase==='cast'){const t=B.t,dk=Math.min(.6,t*2);ctx.fillStyle=`rgba(2,10,28,${dk})`;ctx.fillRect(-40,-40,W+80,H+80);
  /* 시전자 마법진 */
  ctx.save();ctx.translate(c.x,c.y);ctx.rotate(t*2);ctx.strokeStyle='rgba(120,220,255,.9)';ctx.shadowColor='#38bdf8';ctx.shadowBlur=14;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,34,0,7);ctx.stroke();ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.lineTo(Math.cos(a)*34,Math.sin(a)*34)}ctx.closePath();ctx.stroke();ctx.rotate(-t*4);ctx.beginPath();ctx.arc(0,0,22,0,7);ctx.stroke();ctx.restore();
  /* 시전자와 키퍼 다시 그리기 */
  drawP0(c);drawP0(g);
  /* 수식이 키퍼에게 날아간다 */
  ctx.font='700 20px "Noto Sans KR",sans-serif';ctx.shadowColor='#38bdf8';ctx.shadowBlur=16;
  BFM.forEach((f,i)=>{const st=.08+i*.075,k=clamp((t-st)/.5,0,1);if(k<=0||k>=1)return;const e=k*k*(3-2*k),mx=(c.x+g.x)/2,my=(c.y+g.y)/2-140+(i%2?-1:1)*60,u=1-e,x=u*u*c.x+2*u*e*mx+e*e*g.x,y=u*u*c.y+2*u*e*my+e*e*g.y;ctx.globalAlpha=Math.min(1,k*5,(1-k)*4+.3);ctx.fillStyle=i%3?'#d8f6ff':'#7fdcff';ctx.fillText(f,x,y)});ctx.globalAlpha=1;
  /* 수식 고리가 조여든다 */
  if(t>.6){const k=clamp((t-.6)/.68,0,1),rr=170-136*k*k;ctx.save();ctx.translate(g.x,g.y);for(let r2=0;r2<2;r2++){ctx.save();ctx.rotate((r2?-1:1)*t*3);ctx.strokeStyle=`rgba(120,220,255,${.4+.5*k})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,rr+r2*12,0,7);ctx.stroke();ctx.font='700 12px "Noto Sans KR",sans-serif';ctx.fillStyle='#bff0ff';const str='x(t)=x₀ · v=0 · a=0 · ΣF=0 · ';for(let i=0;i<str.length;i++){const a=i/str.length*6.283;ctx.save();ctx.rotate(a);ctx.translate(0,-(rr+r2*12)-9);ctx.fillText(str[i],0,0);ctx.restore()}ctx.restore()}ctx.restore()}
  /* 잠김 순간 */
  if(t>1.28){const k=(t-1.28)/.47;ctx.fillStyle=`rgba(200,245,255,${Math.max(0,.7-k*1.4)})`;ctx.fillRect(-40,-40,W+80,H+80);ctx.strokeStyle=`rgba(255,255,255,${1-k})`;ctx.lineWidth=6*(1-k)+1;ctx.beginPath();ctx.arc(g.x,g.y,30+k*260,0,7);ctx.stroke();
   ctx.font='46px "Black Han Sans","Noto Sans KR",sans-serif';ctx.shadowColor='#38bdf8';ctx.shadowBlur=24;ctx.fillStyle='#fff';ctx.fillText('x(t) = x₀',clamp(g.x,180,W-180),g.y-70)}
  ctx.shadowBlur=0;ctx.font='30px "Black Han Sans","Noto Sans KR",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.fillStyle='#bff0ff';const m=(isOpp(B.tm)?'상대 ':'')+nm(CATM.dh)+' · 방정식 속박';ctx.globalAlpha=Math.min(1,t*4);ctx.strokeText(m,CX,40);ctx.fillText(m,CX,40);ctx.globalAlpha=1}
 else{const t=B.t,left=Math.max(0,B.dur-t),tt=performance.now()/1000,fl=left<.6?(.5+.5*Math.sin(tt*30)):1;ctx.translate(g.x,g.y);ctx.globalAlpha=fl;
  /* 바닥 고정점과 사슬 */
  ctx.strokeStyle='rgba(120,220,255,.85)';ctx.shadowColor='#38bdf8';ctx.shadowBlur=10;ctx.lineWidth=2;for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,ax=Math.cos(a)*38,ay=Math.sin(a)*38;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(ax,ay);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#7fdcff';ctx.fillRect(ax-4,ay-4,8,8)}
  for(let r2=0;r2<2;r2++){ctx.save();ctx.rotate((r2?-1:1)*tt*1.6);ctx.font='700 10px "Noto Sans KR",sans-serif';ctx.fillStyle='rgba(200,245,255,.95)';const str=r2?'ΣF=0 · Δx=0 · ':'x(t)=x₀ · v=0 · ',rr=26+r2*11;for(let i=0;i<str.length;i++){const a=i/str.length*6.283;ctx.save();ctx.rotate(a);ctx.translate(0,-rr);ctx.fillText(str[i],0,0);ctx.restore()}ctx.restore()}
  ctx.lineWidth=3;ctx.strokeStyle='#38bdf8';ctx.beginPath();ctx.arc(0,0,48,-Math.PI/2,-Math.PI/2+6.283*left/B.dur);ctx.stroke();ctx.shadowBlur=0;
  ctx.font='700 13px "Noto Sans KR",sans-serif';ctx.fillStyle='#e6f9ff';ctx.fillText('v = 0  '+left.toFixed(1)+'s',0,-60);ctx.globalAlpha=1}
 ctx.restore()}
function tryAccel(){if(PVP&&PVP.role==='guest'){if(pvpSend)pvpSend('ac');return true}if(state!=='play'||demo||!human||tierOf(human)!=='mystery'||acc||accCd>0)return false;SFX.bass();SFX.choir();const ev=evOf(human);acc={phase:'intro',t:0,j:human,trail:[],dur:5+ev*.6};accCd=30-ev*1.5;charging=false;return true}
/* 김민승 브레인 악셀 연출 강화: 코로나 번개 충격파 불씨 대사 */
let msVc=null;function msMale(){try{if(msVc)return msVc;const vs=speechSynthesis.getVoices().filter(v=>/^ko/i.test(v.lang)),M=/injoon|hyunsu|bongjin|gookmin|minsu|jian|x-ko[cd]|male|남성|남자/i,F=/female|여성|heami|sunhi|yuna|jimin|seohyeon|soonbok|yujin|sora|suhyun/i;msVc=vs.find(v=>M.test(v.name+' '+(v.voiceURI||''))&&!F.test(v.name))||null;return msVc}catch(e){return null}}
try{if(window.speechSynthesis){speechSynthesis.getVoices();speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',()=>{msVc=null;msMale()})}}catch(e){}
function msVoice(){let said=0;try{const mv0=window.speechSynthesis&&msMale();if(sndOn&&mv0&&window.SpeechSynthesisUtterance){said=1;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance('허 쥐이이랄');u.lang='ko-KR';const mv=msMale();if(mv)u.voice=mv;u.pitch=0;u.rate=.66;u.volume=.62;speechSynthesis.speak(u)}}catch(e){said=0}if(!said)msSynth();if(AC&&sndOn){tone(55,1.5,'sawtooth',.12,.7);tone(82,1.3,'sawtooth',.07,.6,.05);tone(41,1.6,'sine',.25,.8);noise(1.3,.14,260,1.5,'bandpass',.02)}}
/* 남자 저음 목소리 합성: 성대 톱니파를 모음 포먼트 필터로 깎아서 '허 쥐이이랄'을 만든다 */
function msSynth(){if(!AC||!sndOn)return;try{const T=AC.currentTime+.03,src=AC.createOscillator(),sub=AC.createOscillator(),sbg=AC.createGain(),sg=AC.createGain(),out=AC.createGain(),lfo=AC.createOscillator(),lg=AC.createGain();
 src.type='sawtooth';sub.type='sawtooth';sbg.gain.value=.5;lfo.frequency.value=5.5;lg.gain.value=2.5;lfo.connect(lg);lg.connect(src.frequency);
 const ramp=(pr,arr,k)=>arr.forEach((r,i)=>{const v=r[k];i?pr.linearRampToValueAtTime(v,T+r[0]):pr.setValueAtTime(v,T+r[0])});
 const PT=[[0,92],[.32,78],[.45,76],[.6,82],[.92,96],[1.15,88],[1.5,64],[1.8,56]];ramp(src.frequency,PT,1);ramp(sub.frequency,PT.map(r=>[r[0],r[1]/2]),1);
 ramp(sg.gain,[[0,0],[.09,0],[.13,1],[.34,.9],[.41,0],[.55,0],[.6,.7],[.7,1],[1.12,.95],[1.16,.2],[1.21,1],[1.46,.9],[1.64,.45],[1.8,0]],1);
 const FT=[[0,640,1180,2500],[.42,640,1180,2500],[.56,300,820,2250],[.7,280,2250,3000],[1.13,280,2250,3000],[1.18,420,1500,2600],[1.23,760,1240,2550],[1.48,740,1220,2550],[1.62,360,1050,2550],[1.8,360,1050,2550]];
 src.connect(sg);sub.connect(sbg);sbg.connect(sg);
 [[1,6,1],[2,9,.75],[3,12,.38]].forEach(([k,q,gv])=>{const b=AC.createBiquadFilter(),g=AC.createGain();b.type='bandpass';b.Q.value=q;ramp(b.frequency,FT,k);g.gain.value=gv;sg.connect(b);b.connect(g);g.connect(out)});
 {const lp=AC.createBiquadFilter(),g=AC.createGain();lp.type='lowpass';lp.frequency.value=320;g.gain.value=.22;sg.connect(lp);lp.connect(g);g.connect(out)}
 out.gain.value=1.5;out.connect(MG);
 const nz=(f,ty,q,env)=>{const n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=nbuf();n.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=q;ramp(g.gain,env,1);n.connect(b);b.connect(g);g.connect(MG);n.start(T);n.stop(T+2)};
 nz(1100,'bandpass',.8,[[0,0],[.03,.2],[.12,.11],[.18,0]]);
 nz(3600,'highpass',.7,[[0,0],[.47,0],[.5,.26],[.56,.19],[.6,0]]);
 nz(900,'bandpass',.6,[[0,0],[1.6,0],[1.7,.06],[1.85,0]]);
 [src,sub,lfo].forEach(o=>{o.start(T);o.stop(T+1.95)})}catch(e){}}
function msBoom(){if(!AC||!sndOn)return;tone(40,2,'sine',.5,.4);noise(1.6,.45,240,.7,'lowpass');noise(.5,.3,3000,.6,'highpass');for(let i=0;i<6;i++)tone(220-i*25,.5,'sawtooth',.05,.5,.1+i*.06);try{SFX.choir()}catch(e){}}
function msCorona(t,ex,ey,sr,al){ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(ex,ey);for(let i=0;i<28;i++){const a=i/28*6.283+t*.35,l=sr*(1.6+.9*Math.abs(Math.sin(i*3.7+t*4)));ctx.strokeStyle=`rgba(255,${120+i%3*40},${60+i%2*80},${al*(.25+.2*Math.sin(t*9+i))})`;ctx.lineWidth=3+i%3*2;ctx.beginPath();ctx.moveTo(Math.cos(a)*sr*1.05,Math.sin(a)*sr*1.05);ctx.lineTo(Math.cos(a)*l,Math.sin(a)*l);ctx.stroke()}ctx.restore()}
function msGrand(A,t,ex,ey,sr,ecx,ecy){const u=t-1.95,sh=u<.8?(1-u/.8)*14:u>1.05&&u<1.5?6:0;ctx.save();if(sh)ctx.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
 msCorona(t,ex,ey,sr,1);ctx.save();ctx.globalCompositeOperation='lighter';const rg=ctx.createRadialGradient(ecx,ecy,30,ecx,ecy,420);rg.addColorStop(0,'rgba(255,40,40,.55)');rg.addColorStop(1,'rgba(120,0,0,0)');ctx.fillStyle=rg;ctx.beginPath();ctx.arc(ecx,ecy,420,0,7);ctx.fill();
 ctx.translate(ecx,ecy);ctx.rotate(t*.6);for(let i=0;i<18;i++){ctx.rotate(6.283/18);ctx.fillStyle=`rgba(255,30,30,${.06+.05*Math.sin(t*6+i)})`;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-30,-W);ctx.lineTo(30,-W);ctx.closePath();ctx.fill()}ctx.restore();
 for(const st of [0,.5,1.1]){const k=(u-st)/.8;if(k>0&&k<1){ctx.strokeStyle=`rgba(255,${80+120*(1-k)},${80*(1-k)},${1-k})`;ctx.lineWidth=16*(1-k)+2;ctx.beginPath();ctx.arc(ecx,ecy,60+k*700,0,7);ctx.stroke()}}
 const seed=Math.floor(t*9);if(u<1.9)for(let b=0;b<3;b++){const rr=n=>{const x=Math.sin((seed*13+b*7+n)*12.9898)*43758.5453;return x-Math.floor(x)};if(rr(0)<.55)continue;let x=rr(1)*W,y=-10;const tx=ecx+(rr(2)-.5)*300,ty2=ecy;ctx.strokeStyle='rgba(255,90,90,.95)';ctx.shadowColor='#ff2020';ctx.shadowBlur=18;ctx.lineWidth=3+rr(3)*3;ctx.beginPath();ctx.moveTo(x,y);for(let s2=1;s2<=9;s2++){const k=s2/9;x=x+(tx-x)*k*.5+(rr(10+s2)-.5)*70;y=y+(ty2-y)*k*.55+12;ctx.lineTo(x,y)}ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,230,230,.9)';ctx.lineWidth=1;ctx.stroke()}
 for(let i=0;i<70;i++){const ph=(i*0.137+u*.45)%1,x=(Math.sin(i*91.3)*.5+.5)*W+Math.sin(u*2+i)*20,y=H-ph*(H+40),s2=1.5+(i%4);ctx.fillStyle=`rgba(255,${60+(i%5)*30},40,${(1-ph)*.9})`;ctx.fillRect(x,y,s2,s2*2.2)}
 ctx.fillStyle='rgba(255,60,60,.9)';ctx.font='700 18px "Noto Sans KR",sans-serif';ctx.textAlign='left';ctx.fillText((isOpp(A.j.t)?'상대 ':'')+'??? 등급 · '+nm(CATM.ms),26,34);ctx.textAlign='center';
 if(u>.1){const full='허 쥐이이랄',n=Math.min(full.length,Math.floor((u-.1)/.13)+1),txt=full.slice(0,n),by=H-150,bw=Math.max(260,txt.length*62+80);ctx.globalAlpha=Math.min(1,(u-.1)*5);
  ctx.fillStyle='rgba(10,0,0,.82)';ctx.strokeStyle='#ff3030';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect?ctx.roundRect(CX-bw/2,by-46,bw,92,18):ctx.rect(CX-bw/2,by-46,bw,92);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ff6060';ctx.font='700 15px "Noto Sans KR",sans-serif';ctx.fillText(nm(CATM.ms),CX-bw/2+48,by-58);
  const js=n===full.length&&u<1.6?(Math.random()-.5)*6:0;ctx.font='60px "Black Han Sans","Noto Sans KR",sans-serif';ctx.shadowColor='#ff0000';ctx.shadowBlur=26;ctx.fillStyle='#ffffff';ctx.fillText('“'+txt+'”',CX+js,by+4+js);ctx.shadowBlur=0;ctx.globalAlpha=1}
 ctx.restore()}
function drawAccel(){const A=acc,t=A.t,j=A.j;ctx.textAlign='center';ctx.textBaseline='middle';
 if(A.phase==='intro'){ctx.fillStyle=`rgba(0,0,0,${Math.min(.92,t*3)})`;ctx.fillRect(-40,-40,W+80,H+80);
  const ey=128,sr=56,mk=clamp((t-.3)/.9,0,1),em=1-(1-mk)*(1-mk),ex=CX+150-150*em,mx=CX-150+150*em,full=mk>=1;
  ctx.save();ctx.globalCompositeOperation='lighter';const cg=ctx.createRadialGradient(ex,ey,sr*.8,ex,ey,sr*(full?2.7:1.8));cg.addColorStop(0,full?'rgba(255,244,225,.95)':'rgba(255,214,110,.85)');cg.addColorStop(1,'rgba(255,110,40,0)');ctx.fillStyle=cg;ctx.beginPath();ctx.arc(ex,ey,sr*2.7,0,7);ctx.fill();
  if(full&&t<1.55){const f=1-(t-1.2)/.35,bx=ex+sr*.72,by=ey-sr*.72;if(f>0){const g=ctx.createRadialGradient(bx,by,0,bx,by,46);g.addColorStop(0,`rgba(255,255,255,${f})`);g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(bx,by,46,0,7);ctx.fill()}}ctx.restore();
  ctx.fillStyle='#fff6d6';ctx.beginPath();ctx.arc(ex,ey,sr,0,7);ctx.fill();ctx.fillStyle='#040404';ctx.beginPath();ctx.arc(mx,ey,sr+1,0,7);ctx.fill();
  const op=t<1.25?clamp(t/.4,0,1):t<1.55?1-(t-1.25)/.3:t<1.75?0:clamp((t-1.75)/.65,0,1),ew=330,eh=128*op,ecx=CX,ecy=CY+70,red=t>1.75;
  if(op>.01){ctx.save();ctx.beginPath();ctx.moveTo(ecx-ew/2,ecy);ctx.quadraticCurveTo(ecx,ecy-eh,ecx+ew/2,ecy);ctx.quadraticCurveTo(ecx,ecy+eh,ecx-ew/2,ecy);ctx.closePath();ctx.fillStyle='#efe9e2';ctx.fill();ctx.clip();
   const ig=ctx.createRadialGradient(ecx,ecy,4,ecx,ecy,50);ig.addColorStop(0,red?'#ff4040':'#8a6cff');ig.addColorStop(.7,red?'#a00000':'#3a2a99');ig.addColorStop(1,'#120000');ctx.fillStyle=ig;ctx.beginPath();ctx.arc(ecx,ecy,50,0,7);ctx.fill();
   ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(ecx,ecy,red?6:15,red?32:15,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(ecx-16,ecy-16,6,0,7);ctx.fill();ctx.restore()}
  ctx.strokeStyle='#d8d2cc';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ecx-ew/2,ecy);ctx.quadraticCurveTo(ecx,ecy-eh,ecx+ew/2,ecy);ctx.moveTo(ecx-ew/2,ecy);ctx.quadraticCurveTo(ecx,ecy+eh,ecx+ew/2,ecy);ctx.stroke();
  if(t>1.95){const a=Math.min(1,(t-1.95)*3);ctx.fillStyle=`rgba(190,0,20,${.5*a})`;ctx.fillRect(-40,-40,W+80,H+80);msGrand(A,t,ex,ey,sr,ecx,ecy);ctx.globalAlpha=a;ctx.font='76px "Black Han Sans","Noto Sans KR",sans-serif';glowR('브레인 악셀',CX,H-60);ctx.globalAlpha=1}
  else if(full)msCorona(t,ex,ey,sr,.6);
  return}
 const dur=A.dur||5,left=Math.max(0,dur-t);ctx.fillStyle='rgba(170,0,20,.26)';ctx.fillRect(-40,-40,W+80,H+80);
 const v=ctx.createRadialGradient(CX,CY,220,CX,CY,660);v.addColorStop(0,'rgba(60,0,0,0)');v.addColorStop(1,'rgba(60,0,0,.55)');ctx.fillStyle=v;ctx.fillRect(-40,-40,W+80,H+80);
 A.trail.push(j.x,j.y);if(A.trail.length>26)A.trail.splice(0,2);for(let i=0;i<A.trail.length;i+=2){ctx.fillStyle=`rgba(255,40,40,${i/A.trail.length*.5})`;ctx.beginPath();ctx.arc(A.trail[i],A.trail[i+1],11,0,7);ctx.fill()}
 drawP(j);ctx.font='22px "Black Han Sans","Noto Sans KR",sans-serif';glowR('브레인 악셀 '+left.toFixed(1)+'초',CX,22);
 ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(CX-120,36,240,5);ctx.fillStyle='#ff4040';ctx.fillRect(CX-120,36,240*left/dur,5)}

