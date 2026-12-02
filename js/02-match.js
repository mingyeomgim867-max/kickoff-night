/* 킥오프 나이트 · 경기 엔진
   선수 배치 · 킥오프 · 상대 AI(빈 공간 움직임, 수비 대형, 스루 패스) · 공 물리 · 경기 진행 · 전광판 · 슛과 패스와 감아차기 */

function mk(){players=[];ttStack=[0,0];rwUsed=[0,0];bindUsed=[0,0];bind=null;rwH=[];rw=null;rwOut=null;for(let t=0;t<2;t++)FORM.forEach((f,i)=>{const hx=t?W-f.x:f.x;const lo=t?(PVP?PVP.gl[i]:null):lineup()[i],sk=lo&&lo.sk||null,all=!!(t&&!PVP&&diff.all&&!demo),ov=t&&!PVP?70+(demo?0:diff.od||0):!lo?70:ovrP(lo)+(sk==='ace'?6:0);players.push({t,i,ov,sk,all,oid:lo&&!t?lo.id:null,hid:lo&&t&&['hidden','mystery'].includes(CATM[lo.id].tier)?lo.id:undefined,nick:lo&&t?lo.nm:undefined,ev:lo&&!t?(lo.ev||0):0,d:ov-70,r:f.r,hx,hy:f.y,x:hx,y:f.y,vx:0,vy:0,fx:t?-1:1,fy:0,cd:0,dcd:0,dash:0,hold:0,think:0,wob:0,st:1,ph:0,job:'shape'})})}
function kickoff(t){
 bindClr();
 for(const p of players){p.x=p.t?Math.max(p.hx,CX+20):Math.min(p.hx,CX-20);p.y=p.hy;p.vx=p.vy=0;p.fx=p.t?-1:1;p.fy=0;p.cd=.6;p.dash=0;p.st=1;if(isTT(p)&&p.rested){p.x=p.t?R-22:L+22;p.y=GT-55}}
 rwH=[];ball={x:CX,y:CY,vx:0,vy:0,owner:null,no:null,noT:0,to:null,toT:0,pt:-1,ptT:0,rot:0,cv:0,tr:[]};
 const fw=players.find(p=>p.t===t&&p.r==='fw'),of=players.find(p=>p.t!==t&&p.r==='fw');
 fw.x=CX+(t?16:-16);fw.y=CY;of.x=CX+(t?-100:100);
 human=demo?null:players.find(p=>p.t===0&&p.r==='fw');if(PVP)human2=players.find(p=>p.t===1&&p.r==='fw');give(fw);charging=false;charging2=false;koH=!demo&&(t===0||PVP)?{kp:fw,t:0,tm:t}:null;
}
function give(p){ball.owner=p;ball.to=null;ball.cv=0;ball.acc=false;p.hold=0;p.think=diff.think*.8;p.wob=(Math.random()-.5)*160;
 if(demo)return;
 if(p.t===0)human=p;
 if(p.t===1){human=nearest0();switchCd=.5;charging=false}if(PVP){if(p.t===1){human2=p;charging2=false}else{human2=nearest1();switchCd2=.5;charging2=false}}}
function nearest1(ex){let b=null,bd=1e9;for(const p of players)if(p.t===1&&p.r!=='gk'&&p!==ex&&!isTT(p)){const d=dist(p,ball);if(d<bd){bd=d;b=p}}return b}
function nearest0(ex){let b=null,bd=1e9;for(const p of players)if(p.t===0&&p.r!=='gk'&&p!==ex&&!isTT(p)){const d=dist(p,ball);if(d<bd){bd=d;b=p}}return b}
function kick(p,dx,dy,s){const d=Math.hypot(dx,dy)||1;if(!demo)sKick(s,p.t);ball.owner=null;ball.to=null;ball.vx=dx/d*s;ball.vy=dy/d*s;ball.no=p;ball.noT=.25;ball.sid=Math.random();ball.cv=0;ball.acc=accOn(p);ball.pt=p.r==='gk'?p.t:-1;ball.ptT=p.r==='gk'?.45:0;p.cd=.3}
function passTo(p,m){const tx=m.x+m.vx*.35,ty=m.y+m.vy*.35,d=Math.hypot(tx-p.x,ty-p.y);kick(p,tx-p.x,ty-p.y,clamp(250+d*1.05,300,640));ball.to=m;ball.toT=2.5;if(p===human)charging=false}
function inBox(t,x,y){return y>CY-155&&y<CY+155&&(t?x>R-140:x<L+140)}
function bestMate(p){const atk=p.t?-1:1;let b=null,bs=-1e9;
 for(const m of players){if(m.t!==p.t||m===p||m.r==='gk'||isTT(m))continue;let open=1e9;for(const q of players)if(q.t!==p.t)open=Math.min(open,dist(q,m));
  const s=atk*(m.x-p.x)/300+Math.min(open,120)/120-dist(m,p)/1200;if(s>bs){bs=s;b=m}}return b}
function mv(p,tx,ty,s,dt){const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);let vx=0,vy=0;if(d>3){const k=s*Math.min(1,d/40);vx=dx/d*k;vy=dy/d*k}const a=Math.min(1,dt*8);p.vx+=(vx-p.vx)*a;p.vy+=(vy-p.vy)*a}
function roles(){for(let t=0;t<2;t++){const c=players.filter(p=>p.t===t&&p.r!=='gk'&&p!==human&&!isTT(p)).sort((a,b)=>dist(a,ball)-dist(b,ball));
 players.forEach(p=>{if(p.t===t)p.job='shape'});
 if(t===1||demo){if(c[0])c[0].job='chase';if(c[1])c[1].job='cover'}else if(c[0]&&ball.owner&&ball.owner.t===1)c[0].job='cover'}}

function ai(p,dt){
 if(isTT(p))return restAI(p,dt,150*spM(p));
 const sp=150*spM(p),o=ball.owner,atk=p.t?-1:1,own=p.t?R:L;
 /* 공 밖 움직임: 몇 초마다 새 빈 공간을 찾아 계속 움직인다 */
 p.wt=(p.wt||0)-dt;if(p.wt<=0){p.wt=1+Math.random()*1.4;const r=25+Math.random()*60,a=Math.random()*6.283;p.wx=Math.cos(a)*r;p.wy=Math.sin(a)*r}
 if(p.r==='gk'){const gx=p.t?R-20:L+20;if(p.dvCd>0)p.dvCd-=dt;
  if(p.bnd&&o!==p){p.dv=null;p.down=0;p.vx=p.vy=0;return}
  if(p.dv){p.dv.t+=dt;p.vx=p.dv.vx;p.vy=p.dv.vy;if(p.dv.t>=(p.dv.du||.45)){p.dv=null;p.down=.55;p.dvCd=.8}return}
  if(p.down>0){p.down-=dt;p.vx*=.75;p.vy*=.75;return}
  if(!o&&ball.sid&&p.dvS!==ball.sid&&!(p.dvCd>0)){const lx=p.t?R:L,bv=ball.vx;if((p.t?bv>300:bv<-300)&&(p.t?ball.x<lx:ball.x>lx)){const tt=(lx-ball.x)/bv;if(tt>0&&tt<.9){const yy=ball.y+ball.vy*tt;if(yy>GT-20&&yy<GB+20){const dy=yy-p.y;if(Math.abs(dy)>sp*1.05*tt*.9+12){p.dvS=ball.sid;{const ac=clamp(.15+(p.ov-70)*.008+(has(p,'glove')?.1:has(p,'wall')?.05:0),.1,.46)*(p.t&&!PVP?1:.55),d2=dy+(Math.random()*2-1)*(1-ac)*150,du=clamp(tt+.04,.2,.45),v=Math.min(600,Math.abs(d2)/du);p.dv={t:0,du,vx:(lx-p.x)*.4*(.45/du),vy:Math.sign(d2)*v};if(!demo)noise(.18,.22,800,.7,'bandpass')}}}}}}
  if(o===p){p.hold+=dt;mv(p,p.x,p.y,0,dt);if(p.hold>(p.sk==='throw'?.25:.9)){const m=bestMate(p);if(m)passTo(p,m);else kick(p,atk,0,600)}return}
  if(inBox(p.t,ball.x,ball.y)&&(!o||o.t!==p.t)&&dist(p,ball)<120)return mv(p,ball.x,ball.y,sp*1.1,dt);
  return mv(p,gx,clamp(CY+(ball.y-CY)*.55,GT+14,GB-14),sp*1.05,dt)}
 if(o===p)return carry(p,dt,sp);
 if(!o&&ball.to===p){const s2=sp*1.2;let tx=ball.x,ty=ball.y;for(let n=0;n<3;n++){const t=Math.hypot(tx-p.x,ty-p.y)/s2,f=(1-Math.exp(-.598*t))/.598;tx=ball.x+ball.vx*f;ty=ball.y+ball.vy*f}return mv(p,clamp(tx,L+6,R-6),clamp(ty,T+6,B-6),s2,dt)}
 if(o&&o.t===p.t){const still=o===human?Math.min(1.6,idleT):0;let tx=p.hx+atk*130+(ball.x-CX)*.55+p.wx+atk*Math.abs(p.wx)*.6,ty=p.hy+(ball.y-CY)*.3+p.wy;if(p.r==='fw')ty=p.hy-(ball.y-CY)*.45+p.wy;
  if(still>.5){tx+=atk*(still*90);if(p.r==='fw')tx=Math.max(tx*atk,(ball.x+atk*200)*atk)*atk}
  return mv(p,clamp(tx,L+40,R-40),clamp(ty,T+30,B-30),sp*(still>.5?1:.9),dt)}
 const passing=!o&&ball.to&&ball.to.t===p.t;
 if(o&&o.t!==p.t&&!(p.job==='cover'&&(o===human?idleT:0)>.8))return defend(p,o,dt,sp,own,atk);
 if(p.job==='chase'&&!passing){const bs=Math.hypot(ball.vx,ball.vy),ms=sp*(p.t===1&&!demo&&!PVP&&diff.smart&&dist(p,ball)>70?1.15:1);if(bs>140){for(let t=.05;t<=1.4;t+=.05){const k=(1-Math.pow(.55,t))/.598,ix=clamp(ball.x+ball.vx*k,L+6,R-6),iy=clamp(ball.y+ball.vy*k,T+6,B-6);if(Math.hypot(ix-p.x,iy-p.y)<=ms*t*1.05)return mv(p,ix,iy,ms,dt)}}return mv(p,ball.x+ball.vx*.15,ball.y+ball.vy*.15,ms,dt)}
 if(!o&&ball.to&&ball.to.t!==p.t&&p.r!=='gk'){const q=ball.to,mx=ball.x+(q.x-ball.x)*.6,my=ball.y+(q.y-ball.y)*.6;if(Math.hypot(mx-p.x,my-p.y)<150)return mv(p,mx,my,sp*1.05,dt)}
 if(p.job==='cover'&&o&&o.t!==p.t&&(o===human?idleT:0)>.8)return mv(p,ball.x,ball.y,sp*.9,dt);
 if(p.job==='cover'){const d=Math.hypot(own-ball.x,CY-ball.y)||1,k=Math.min(70,d*.4);return mv(p,ball.x+(own-ball.x)/d*k,ball.y+(CY-ball.y)/d*k,sp*.95,dt)}
 mv(p,clamp(p.hx-atk*30+(ball.x-CX)*.5+p.wx*.7,L+40,R-40),clamp(p.hy+(ball.y-CY)*.4+p.wy*.7,T+30,B-30),sp*.85,dt);
}
/* 실제 축구 같은 수비: 한 명만 압박하고 한 명은 뒤를 받치고 나머지는 자기 자리를 지키며 근처 공격수를 막는다 */
function defend(p,o,dt,sp,own,atk){const dx=own-o.x,dy=CY-o.y,dd=Math.hypot(dx,dy)||1,ux=dx/dd,uy=dy/dd,d=dist(p,o);
 if(p.job==='chase'){p.lg=(p.lg||0)-dt;if(p.lg>0)return mv(p,o.x,o.y,sp*1.2,dt);
  if(d<36&&Math.random()<dt*(p.t&&!PVP?(demo?2:1.2+diff.steal*2.5):1.8)){p.lg=.35;return mv(p,o.x,o.y,sp*1.2,dt)}
  return mv(p,o.x+ux*24,o.y+uy*24,sp*(d>120?1.05:.9),dt)}
 const deep=Math.abs(o.x-own)<380;if(p.job==='cover'){if(deep&&d<90&&Math.random()<dt*(p.t&&!PVP?.8+diff.steal:1.2)){p.lg=.3}if(p.lg>0){p.lg-=dt;return mv(p,o.x,o.y,sp*1.15,dt)}const k=Math.min(deep?60:110,dd*(deep?.3:.45));return mv(p,o.x+ux*k,o.y+uy*k,sp*1.0,dt)}
 let zx=p.hx+(o.x-CX)*(p.r==='fw'?.3:.45),zy=p.hy+(o.y-CY)*.35;if(deep&&p.r!=='fw'){zx=own+(o.x-own)*.5+(p.hx-(p.t?R-270:L+270))*.3;zy=CY+(zy-CY)*.7+(o.y-CY)*.25}
 if(p.r!=='fw'){zx=atk>0?Math.min(zx,o.x-30):Math.max(zx,o.x+30);let mk=null,md=140;for(const q of players)if(q.t!==p.t&&q!==o&&q.r!=='gk'){const m=Math.hypot(q.x-zx,q.y-zy);if(m<md){md=m;mk=q}}
  if(mk){const mx=own-mk.x,my=CY-mk.y,m=Math.hypot(mx,my)||1;zx=mk.x+mx/m*28;zy=mk.y+my/m*28}}
 return mv(p,clamp(zx,L+40,R-40),clamp(zy,T+30,B-30),sp*.85,dt)}
function carry(p,dt,sp){
 p.hold+=dt;p.think-=dt;const gx=p.t?L:R;let near=null,nd=1e9;
 for(const q of players)if(q.t!==p.t){const d=dist(q,p);if(d<nd){nd=d;near=q}}
 let dx=gx-p.x,dy=CY+p.wob-p.y;const dg=Math.hypot(dx,dy)||1;dx/=dg;dy/=dg;
 if(near&&nd<75){dx+=(p.x-near.x)/nd*.5;dy+=(p.y-near.y)/nd*1.1;const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m}
 if(p.y<T+40)dy=Math.abs(dy);if(p.y>B-40)dy=-Math.abs(dy);
 const sm=p.t===1&&!demo&&!PVP&&diff.smart?diff.smart:0,open=!near||nd>90;
 mv(p,p.x+dx*60,p.y+dy*60,sp*(sm&&open?1.08:.9),dt);
 if(p.think>0)return;p.think=diff.think*(.6+Math.random()*.8);
 if(dg<310&&Math.random()<(dg<210?.85:.4)){const pw=Math.min(1100,(600+Math.random()*200)*(1+p.d*.012)*(has(p,'cannon')?1.18:1)*ttPw(p));
  if(sm&&Math.random()<sm)return aiCurve(p,pw*.95);
  const ty=CY+(Math.random()<.5?-1:1)*(35+Math.random()*35)+(Math.random()-.5)*diff.aim;kick(p,gx-p.x,ty-p.y,pw);return}
 if(sm&&Math.random()<sm*.9){const m=thruMate(p);if(m)return aiThru(p,m)}
 if(near&&nd<60&&Math.random()<.55){const m=bestMate(p);if(m)passTo(p,m)}
}
/* 어려움 이상 상대: 스루 패스와 감아차기를 쓴다 */
function thruMate(p){const atk=p.t?-1:1;let b=null,bs=-1e9;for(const m of players){if(m.t!==p.t||m===p||m.r==='gk'||isTT(m))continue;const fw=atk*(m.x-p.x);if(fw<25)continue;let op=1e9;for(const q of players)if(q.t!==p.t)op=Math.min(op,dist(q,m));const sc=fw/200+Math.min(op,120)/120;if(sc>bs){bs=sc;b=m}}return b}
function aiThru(p,m){const atk=p.t?-1:1,tx=clamp(m.x+atk*130,L+40,R-40),ty=clamp(m.y+(CY-m.y)*.3,T+30,B-30),d=Math.hypot(tx-p.x,ty-p.y);kick(p,tx-p.x,ty-p.y,clamp(170+.598*d,320,720));ball.to=m;ball.toT=3}
function aiCurve(p,v0){const gx=p.t?L-4:R+4,top=Math.random()<.5,ty=top?GT+16:GB-16,cx=gx-p.x,cy=ty-p.y,d=Math.hypot(cx,cy),a=Math.atan2(cy,cx),th=has(p,'magic')?.44:.34,k=.598,r=d*k/v0,t=r<.95?-Math.log(1-r)/k:2;
 const s1=Math.sin(a+th),s2=Math.sin(a-th),up=top?(s1<s2?1:-1):(s1>s2?1:-1),st=a+up*th;kick(p,Math.cos(st),Math.sin(st),v0);ball.cv=-up*2*th/t}
function humanUpd(p,dt,ix,iy,m,inp){
 if(p.bnd&&ball.owner!==p){p.vx=p.vy=0;return}
 if(p.dash>0){p.dash-=dt;p.vx=p.fx*320;p.vy=p.fy*320;return}
 let ar=false;const o=ball.owner;
 if((inp?inp.auto:autoDef())&&(!o||o.t!==p.t)){const lead=o?.22:.18,tx=ball.x+(o?o.vx:ball.vx)*lead,ty=ball.y+(o?o.vy:ball.vy)*lead,dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);
  if(d>4){ix=dx/d;iy=dy/d;m=Math.min(1,d/12)}else{ix=iy=m=0}ar=d>70}
 if(m>.15){const n=Math.hypot(ix,iy);p.fx=ix/n;p.fy=iy/n}
 const run=((inp?inp.run:(keys.run||runArm))||ar)&&p.st>.05&&m>.15;p.st=clamp(p.st+(run?(p.sk==='engine'||accOn(p)?0:p.sk==='bolt'?-.2:-.4):.18)*dt,0,1);
 const s=158*PSPD*ttSp(p)*(1+p.d*.008)*(p.sk==='bolt'?1.12:1)*(accOn(p)?1.8:1)*(run?1.33:1)*(ball.owner===p?.93:1)*((inp?inp.chg:charging)?.8:1),a=Math.min(1,dt*10);
 p.vx+=(ix*s-p.vx)*a;p.vy+=(iy*s-p.vy)*a;
}
function steals(){const o=ball.owner;if(!o||o.r==='gk'||accOn(o))return;
 for(const p of players){if(p.t===o.t||p.cd>0||isTT(p))continue;
  if(Math.hypot(p.x-ball.x,p.y-ball.y)<17){p.cd=.45;
   let c=p===human||(PVP&&p===human2)?(p.dash>0?.85+p.d*.003:.42+p.d*.009):p.t===1&&!PVP?diff.steal:.3+p.d*.006;
   if(o.t===0||PVP)c-=o.d*.005;if(has(o,'shield'))c-=.15;if(has(p,'steel'))c+=.15;
   if(Math.random()<c){if(!demo)SFX.tackle();o.cd=.7;o.vx*=.3;o.vy*=.3;give(p);return}}}}
function pickup(){if(ball.owner)return;const sp=Math.hypot(ball.vx,ball.vy);let best=null,bd=1e9;
 for(const p of players){if(isTT(p)||ball.no===p&&ball.noT>0)continue;if(ball.ptT>0&&p.t!==ball.pt)continue;const d=Math.hypot(p.x-ball.x,p.y-ball.y),rcv=ball.to===p&&(p.t===0||PVP||(!!diff.smart&&!demo)),rad=rcv?22:p.r==='gk'&&inBox(p.t,ball.x,ball.y)?clamp(24+p.d*.4+(p.sk==='glove'?10:has(p,'wall')?4:0),18,p.t&&!PVP?38:60)+(p.dv?(p.t&&!PVP?14:8):0):15;if(d<rad&&d<bd){bd=d;best=p}}
 if(!best)return;const p=best;
 if(p.r==='gk'&&inBox(p.t,ball.x,ball.y)){if(sp<Math.min(p.t&&!PVP?1000:1600,700+p.d*8+(has(p,'glove')?320:has(p,'wall')?200:0))||Math.random()<Math.min(.9,.45+p.d*.01+(has(p,'glove')?.35:0)))give(p);else{ball.vx*=-.45;ball.vy=ball.vy*.4+(Math.random()-.5)*380;ball.no=p;ball.noT=.35}return}
 if(sp<(ball.to===p&&(p.t===0||PVP||(!!diff.smart&&!demo))?620:470))give(p);else{ball.vx*=.45;ball.vy*=.45;ball.no=p;ball.noT=.12}}
function updBall(dt){const ox=ball.x,oy=ball.y;
 if(ball.owner){const o=ball.owner;ball.x=o.x+o.fx*14;ball.y=o.y+o.fy*14;ball.rot+=Math.hypot(o.vx,o.vy)*dt*.12}
 else{if(ball.cv){const sp=Math.hypot(ball.vx,ball.vy);if(sp<160)ball.cv=0;else{const a=ball.cv*dt,c=Math.cos(a),s=Math.sin(a),vx=ball.vx;ball.vx=vx*c-ball.vy*s;ball.vy=vx*s+ball.vy*c}}ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;const f=Math.pow(.55,dt);ball.vx*=f;ball.vy*=f;ball.rot+=Math.hypot(ball.vx,ball.vy)*dt*.12;if(ball.noT>0)ball.noT-=dt;if(ball.ptT>0)ball.ptT-=dt;if(ball.to){ball.toT-=dt;if(ball.toT<=0)ball.to=null}}
 if(!ball.owner&&ox!==ball.x){const cr=gx=>{if((ox-gx)*(ball.x-gx)>0)return false;const yy=oy+(ball.y-oy)*(gx-ox)/(ball.x-ox);return yy>GT+4&&yy<GB-4};if(ball.x>R&&ox<=R&&cr(R)){ball.y=clamp(ball.y,GT+6,GB-6);return goal(0)}if(ball.x<L&&ox>=L&&cr(L)){ball.y=clamp(ball.y,GT+6,GB-6);return goal(1)}}
 if(ball.y>GT+4&&ball.y<GB-4){if(ball.x<L-6)return goal(1);if(ball.x>R+6)return goal(0)}
 else if(!ball.owner){if(ball.x<L+5){ball.x=L+5;ball.vx=Math.abs(ball.vx)*.6;ball.cv=0}if(ball.x>R-5){ball.x=R-5;ball.vx=-Math.abs(ball.vx)*.6;ball.cv=0}}
 if(!ball.owner){if(ball.y<T+5){ball.y=T+5;ball.vy=Math.abs(ball.vy)*.6;ball.cv=0}if(ball.y>B-5){ball.y=B-5;ball.vy=-Math.abs(ball.vy)*.6;ball.cv=0}}
}
function goal(t){if(!demo&&tryRewind(t))return;acc=null;rf=null;kickTeam=1-t;state='goal';charging=false;ball.owner=null;ball.vx*=.15;ball.vy*=.15;
 if(demo){banner('',1.2);return}SFX.goal(t);score[t]++;hud();banner(PVP?(t?PVP.gn:PVP.hn)+' 골!':t?oppN+' 골':'골!',2)}
function banner(s,t){bannerTxt=s;bannerT=bannerMax=t;bannerSeq++}
function autoSwitch(dt){switchCd-=dt;if(human.r==='gk'&&ball.owner!==human&&!(ball.to&&ball.to.t===0)){const c=nearest0();if(c){human=c;switchCd=.6;charging=false}return}if(ball.owner&&ball.owner.t===0)return;if(ball.to&&ball.to.t===0)return;
 const c=nearest0();if(c&&c!==human&&switchCd<=0&&dist(c,ball)+80<dist(human,ball)){human=c;switchCd=.8;charging=false}}

function step(dt){
 if(PVP&&PVP.role==='guest')return;
 if(bannerT>0)bannerT-=dt;
 if(state==='goal'){for(const p of players){p.vx*=.9;p.vy*=.9;p.x+=p.vx*dt;p.y+=p.vy*dt}
  if(!demo)clock=Math.min(mEnd,clock+dt),hud();
  if(bannerT<=0){if(!demo&&(clock>=mEnd||tnM&&tnM.gg))return finish();kickoff(kickTeam);state='play';if(!demo)banner('킥오프',.9)}return}
 if(state==='special')return stepSpecial(dt);
 if(state==='repair')return stepRepair(dt);
 if(state==='reflect')return stepReflect(dt);
 if(state==='rewind')return stepRewind(dt);
 if(state==='bind')return stepBind(dt);
 if(state!=='play')return;
 if(bind&&bind.phase==='lock'&&!(acc&&acc.phase==='intro')){bind.t+=dt;if(bind.t>=bind.dur){bindClr();SFX.up()}}
 if(accCd>0&&!(acc&&acc.phase==='intro'))accCd=Math.max(0,accCd-dt);
 if(spCd>0)spCd=Math.max(0,spCd-dt);if(rfCd>0)rfCd=Math.max(0,rfCd-dt);
 if(!demo&&!PVP&&!(acc&&acc.phase==='intro')){oppSkills(dt);if(state!=='play')return}
 if(!(acc&&acc.phase==='intro'))ttStep(dt);
 if(acc&&acc.phase==='intro'){acc.t+=dt;if(acc.t>=1.95&&!acc.st){acc.st=1;SFX.sting();msBoom()}if(acc.t>=2.05&&!acc.vo){acc.vo=1;msVoice()}if(acc.t>=2.5&&!acc.b2){acc.b2=1;if(AC&&sndOn){tone(48,1.4,'sawtooth',.14,.5);noise(1,.25,180,.8,'lowpass')}}if(acc.t>=3.9){acc.phase='buff';acc.t=0}return}
 const sf=acc?.1:1,sfp=acc?.3:1;if(acc){acc.t+=dt;acc.hb=(acc.hb||0)-dt;if(acc.hb<=0){acc.hb=.55;SFX.beat()}if(acc.t>=(acc.dur||5))acc=null}
 if(!demo){clock+=dt*sf;if(clock>=mEnd)return finish()}
 let ix=(keys.r?1:0)-(keys.l?1:0)+joy.x,iy=(keys.d?1:0)-(keys.u?1:0)+joy.y;const m=Math.hypot(ix,iy);if(m>1){ix/=m;iy/=m}
 let ix2=0,iy2=0,m2=0;if(PVP){const I=PVP.in;ix2=+I.ix||0;iy2=+I.iy||0;m2=Math.hypot(ix2,iy2);if(m2>1){ix2/=m2;iy2/=m2;m2=1}pvpCd(dt);pvpEvents();if(state!=='play')return}
 if(koH){koH.t+=dt;const k=koH.kp;if(ball.owner!==k||Math.hypot(k.x-CX,k.y-CY)>45||koH.t>4)koH=null}
 if(!demo){autoSwitch(dt);if(PVP&&human2)autoSwitch2(dt);idleT=human&&Math.hypot(human.vx,human.vy)<25?idleT+dt:0;if(!PVP&&!testLine){afkT=m>.1||charging?0:afkT+dt*sf;if(afkT>=6&&!afk){afk=1;banner('6초 동안 움직이지 않아서 이번 경기는 보상이 없다',2.2)}}}roles();
 for(const p of players){const pd=accOn(p)||!acc?dt:dt*sfp;if(koH&&p.t!==(koH.tm||0)){p.vx=p.vy=0;continue}if(p===human)humanUpd(p,pd,ix,iy,Math.min(1,m));else if(PVP&&p===human2)humanUpd(p,pd,ix2,iy2,m2,{auto:!!PVP.in.auto,run:!!PVP.in.run,chg:charging2});else ai(p,pd)}
 for(const p of players){const pd=accOn(p)||!acc?dt:dt*sfp;p.x=clamp(p.x+p.vx*pd,L+6,R-6);p.y=clamp(p.y+p.vy*pd,T+6,B-6);const s=Math.hypot(p.vx,p.vy);
  if(p!==human&&p!==human2&&s>25){p.fx=p.vx/s;p.fy=p.vy/s}p.ph+=s*pd*.09;p.cd-=pd;p.dcd-=pd}
 {const k=ball.owner;if(k&&k.r==='gk'){for(const q of players)if(q.t!==k.t){const dx=q.x-k.x,dy=q.y-k.y,d=Math.hypot(dx,dy)||1;if(d<70){q.x=k.x+dx/d*70;q.y=k.y+dy/d*70}}
  if(k===human){human.x=clamp(human.x,L+6,L+136);human.y=clamp(human.y,CY-150,CY+150);human.hold+=dt;if(human.hold>6){const m=bestMate(human);charging=false;if(m)passTo(human,m);else kick(human,1,0,600)}}if(PVP&&k===human2){human2.x=clamp(human2.x,R-136,R-6);human2.y=clamp(human2.y,CY-150,CY+150);human2.hold+=dt;if(human2.hold>6){const m=bestMate(human2);charging2=false;if(m)passTo(human2,m);else kick(human2,-1,0,600)}}}}
 for(let i=0;i<players.length;i++)for(let j=i+1;j<players.length;j++){const a=players[i],b=players[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  if(d>0&&d<21&&!isTT(a)&&!isTT(b)){const k=(21-d)/2/d;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k}}
 updBall(!acc||ball.acc||accOn(ball.owner)?dt:dt*sfp);if(state!=='play')return;
 if(!demo){const a=[];for(const q of players)a.push(q.x,q.y);rwH.push({p:a,b:[ball.x,ball.y]});if(rwH.length>160)rwH.shift()}
 steals();pickup();
 if(charging){if(ball.owner!==human)charging=false;else charge=Math.min(1,charge+dt*1.3)}
 if(charging2){if(ball.owner!==human2)charging2=false;else charge2=Math.min(1,charge2+dt*1.3)}
 if(!demo)hud();
}
function hud(){$('s0').textContent=score[0];$('s1').textContent=score[1];const c=clock>MATCH?'90+'+Math.ceil((clock-MATCH)/MATCH*90)+"'":Math.min(90,Math.floor(clock/MATCH*90))+"'";if(c!==lastClk){lastClk=c;$('clk').textContent=c}}

function shootDown(){if(PVP&&PVP.role==='guest'){if(state==='play'){if(ball.owner===human){charging=true;charge=0}if(pvpSend)pvpSend('sh')}return}if(state==='reflect'&&rf&&rf.phase==='aim'){if(!rf.ai)rfShoot();return}if(state!=='play'||demo||!human)return;
 if(ball.owner===human){charging=true;charge=0}
 else if(human.dcd<=0&&human.dash<=0){human.dash=.28;human.dcd=human.sk==='steel'?.45:.9}}
let curveArm=false;
let autoArm=false,runArm=false;
const autoDef=()=>!!keys.auto||autoArm;
const curveOn=()=>!!keys.curve||curveArm;
function shootUp(){if(PVP&&PVP.role==='guest'){if(charging&&pvpSend){const c=curveOn();if(c){curveArm=false;$('bCurve').classList.remove('arm')}PVP.cg=charge;pvpSend(c?'sc':'su')}charging=false;return}if(charging&&ball.owner===human&&state==='play'){const p=human,pw=(380+charge*520)*(1+p.d*.012)*(p.sk==='cannon'?1.18:1)*(accOn(p)?1.5:1)*ttPw(p),dg=R-p.x;let dx=p.fx,dy=p.fy;
  if(curveOn()){curveArm=false;$('bCurve').classList.remove('arm');curveShot(p,pw*(p.sk==='magic'?1.05:.93),dg)}
  else{if(dx>.3&&dg<480){const ty=clamp(p.y+dy*dg*1.2,GT+14,GB-14);dx=dg;dy=ty-p.y}kick(p,dx,dy,pw)}}charging=false}
/* 감아차기: 골문 바깥쪽으로 출발해서 반대쪽 구석으로 휘어 들어간다 */
function curveShot(p,v0,dg){
 if(p.fx>.3&&dg<560){const top=p.y+p.fy*dg*1.2<CY,ty=top?GT+16:GB-16,cx=R+4-p.x,cy=ty-p.y,d=Math.hypot(cx,cy),a=Math.atan2(cy,cx),th=p.sk==='magic'?.44:.34,sg=top?1:-1;
  const k=.598,r=d*k/v0,t=r<.95?-Math.log(1-r)/k:2;const st=a-sg*th;kick(p,Math.cos(st),Math.sin(st),v0);ball.cv=sg*2*th/t}
 else{kick(p,p.fx,p.fy,v0);ball.cv=(p.y<CY?1:-1)*(p.fx>=0?1:-1)*1.1}}
/* 스루 패스: 앞쪽 공간으로 찔러주고 받는 선수가 뛰어 들어간다 */
function throughPress(){if(PVP&&PVP.role==='guest'){if(pvpSend)pvpSend('th');return}if(state!=='play'||demo||!human||ball.owner!==human)return;const p=human;let best=null,bs=-9;
 for(const m of players){if(m.t||m===p||m.r==='gk'||isTT(m))continue;const dx=m.x-p.x,dy=m.y-p.y,d=Math.hypot(dx,dy)||1,dot=(dx*p.fx+dy*p.fy)/d;
  const sc=dot*.8+dx/400-d/1500;if(sc>bs){bs=sc;best=m}}
 if(!best)return;const tx=clamp(best.x+130,L+30,R-40),ty=clamp(best.y+(CY-best.y)*.3,T+30,B-30),d=Math.hypot(tx-p.x,ty-p.y);
 charging=false;kick(p,tx-p.x,ty-p.y,clamp(170+.598*d,320,720));ball.to=best;ball.toT=3}

