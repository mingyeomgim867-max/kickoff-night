/* 킥오프 나이트 · 토너먼트와 육성
   8팀 녹아웃 토너먼트 · 상대 히든 선수의 AI 스킬 · 우승 보상 룰렛 · 진화 · 박영진 텐텐과 시간 되돌리기 · 질주 키 설정 */
/* 성동현 반사각 스킬: 클로즈업 뒤 시간이 멈추고 벽을 이용해서만 찰 수 있다 4번 튕기면 시간이 다시 흐른다 */
/* 토너먼트: 8팀 녹아웃 8강 보통 4강 어려움 결승 프로 */
const RN=['8강','4강','결승'],TNDK=['pro','legend','legend'],TNPR=[10000,20000,50000],TNFEE=30000,TNN=['레드 폭스','블랙 이글스','썬더 울브즈','아이언 베어스','골든 라이온즈','실버 샤크','스톰 호크스','나이트 타이거즈','블레이즈 FC','프로스트 유나이티드','그린 바이퍼스','퍼플 드래곤즈'];
let tnM=null,mEnd=MATCH,oppN='레드 폭스',oSpCd=0,oRfCd=0,oAcCd=0;
/* 상대 히든 이상 선수: 공을 잡으면 일정 확률로 자기 스킬을 쓴다 */
function oppSkills(dt){if(oSpCd>0)oSpCd-=dt;if(oRfCd>0)oRfCd-=dt;if(oAcCd>0)oAcCd-=dt;const o=ball.owner;
 if(o&&o.t===1&&!bindUsed[1]&&!acc&&o.x<L+380&&Math.random()<dt*1.4&&tryBind(1))return;if(!o||o.t!==1||!o.hid)return;
 if(o.hid==='jw'&&oSpCd<=0&&o.x<CX&&Math.random()<dt*4){oSpCd=12;spMake(o,1)}
 else if(o.hid==='dh'&&oRfCd<=0&&o.x<CX+100&&Math.random()<dt*3)aiReflect(o);
 else if(o.hid==='ms'&&oAcCd<=0&&!acc&&Math.random()<dt*3){oAcCd=30;charging=false;SFX.bass();SFX.choir();acc={phase:'intro',t:0,j:o,trail:[]}}}
function addOppHid(n,dk,must){const lv={easy:0,normal:2,hard:5,pro:8,legend:10}[dk]||0,got=[];must=must||[];
 for(let k=0;k<n;k++){const ids=['jw','dh','pyj','ms'].filter(id=>!got.includes(id)),w=ids.map(id=>id==='ms'?(tnM?3:1):4.5);let r=Math.random()*w.reduce((a,b)=>a+b),id=ids[0];for(let i=0;i<ids.length;i++){r-=w[i];if(r<0){id=ids[i];break}}const mf=must.find(x=>!got.includes(x));if(mf)id=mf;
  const sl=(CATM[id].pos==='FW'?[4,5]:[1,2,3]).sort(()=>Math.random()-.5),q=sl.map(x=>players.find(p=>p.t===1&&!p.hid&&p.i===x)).find(Boolean);if(!q)continue;
  q.ov=ovrP({id,lv});q.d=q.ov-70;q.hid=id;q.hlv=lv;q.nick=nm(CATM[id]);got.push(id)}
 if(got.length)banner('상대팀에 '+got.map(id=>TIER[CATM[id].tier].n+' '+nm(CATM[id])).join(' · ')+' 등장!',2.4)}
function tnPairs(r){const a=r?save.tn.w[r-1]:[0,1,2,3,4,5,6,7],o=[];for(let i=0;i+1<a.length;i+=2)o.push([a[i],a[i+1]]);return o}
const tnOpp=()=>tnPairs(save.tn.r)[0][1];
function tnSim(r,mine){save.tn.w[r]=tnPairs(r).map((q,i)=>i===0&&mine!=null?mine:q[Math.random()<.5?0:1])}
function tnRes(win){const Tn=save.tn,r=Tn.r;if(win){tnSim(r,0);if(r===2){Tn.st='champ';Tn.pz=1}else{Tn.r++;Tn.st='on'}}else{tnSim(r,tnOpp());for(let k=r+1;k<3;k++)tnSim(k);Tn.st='out'}store()}
function renderTn(){const Tn=save.tn,b=$('bTnGo'),m=$('tnMsg');coinsUI();
 $('tnBr').innerHTML=[0,1,2].map(r=>{const n=4>>r,ps=Tn&&(r===0||(Tn.w[r-1]||[]).length)?tnPairs(r):null;
  return `<div class="tnc"><b>${RN[r]}</b>${Array.from({length:n},(_,i)=>{const q=ps?ps[i]:null,wn=Tn&&Tn.w[r]&&Tn.w[r].length?Tn.w[r][i]:null;
   return `<div class="tnm">${[0,1].map(j=>{if(!q)return '<span class="q">?</span>';const id=q[j];return `<span class="${id===0?'me ':''}${wn==null?'':wn===id?'win':'lose'}">${Tn.teams[id]}</span>`}).join('')}</div>`}).join('')}</div>`}).join('');
 const ch=Tn&&Tn.w[2]&&Tn.w[2].length?Tn.w[2][0]:null;$('tnCh').textContent=ch==null?'':`🏆 우승 ${Tn.teams[ch]}`;
 if(Tn&&Tn.st==='on'){const r=Tn.r;b.disabled=false;b.textContent=`${RN[r]} 시작 vs ${Tn.teams[tnOpp()]}`;m.className='msg wait';m.textContent=`${DIFF[TNDK[r]].n} 난이도 · 이기면 상금 +${fmt(TNPR[r])} 코인${' · 상대 히든 이상 '+(r===0?'2명':r===1?'2~3명':'3명 (김민승 포함)')}`;return}
 if(Tn&&Tn.st==='champ'&&Tn.pz===1){b.disabled=false;b.textContent='우승 보상 룰렛 돌리기';m.className='msg ok';m.textContent='토너먼트 우승! 레전드 이상 선수 뽑기가 남아 있다';return}
 b.disabled=save.coins<TNFEE;b.textContent=save.coins<TNFEE?`코인 부족 (참가비 ${fmt(TNFEE)})`:`참가하기 (참가비 ${fmt(TNFEE)} 코인)`;
 if(!Tn){m.className='msg';m.textContent='참가하면 상대 7팀이 무작위로 정해진다'}else if(Tn.st==='champ'){m.className='msg ok';m.textContent='토너먼트 우승! 다시 참가할 수 있다'}else{m.className='msg no';m.textContent=`${RN[Tn.r]}에서 ${Tn.quit?'기권으로 ':''}탈락했다 다시 도전해봐`}}
/* 우승 보상 룰렛: 레전드 40% 히든 45% ??? 15% */
const PZW=[['legend',40,0,144],['hidden',45,144,306],['mystery',15,306,360]];
function tnWheel(){const Tn=save.tn;if(!Tn||Tn.st!=='champ'||Tn.pz!==1)return;const lb=(a,t,c)=>`<span style="left:${106+70*Math.sin(a*Math.PI/180)}px;top:${106-70*Math.cos(a*Math.PI/180)}px;color:${c}">${t}</span>`;
 dlg(`<h3>우승 보상 룰렛</h3><p class="note">레전드 40% · 히든 45% · ??? 15%</p><div class="wh"><i class="whp"></i><div class="whw" id="whw">${lb(72,'레전드','#3a0a2a')}${lb(225,'히든','#2a1400')}${lb(333,'???','#ff5a5a')}</div></div><div class="note" id="whr" style="min-height:44px">무조건 레전드 이상 선수 한 명을 뽑는다</div><button class="go" id="whb">룰렛 돌리기</button>`);
 $('dlg').dataset.lock='1';$('whb').onclick=tnSpin}
function tnSpin(){const Tn=save.tn,b=$('whb');if(!Tn||Tn.pz!==1)return;let r=Math.random()*100,pz=PZW[0];for(const z of PZW){r-=z[1];if(r<0){pz=z;break}}
 const tier=pz[0],all=CAT.filter(c=>c.tier===tier),full=save.own.length>=SQUAD;let c=all[Math.random()*all.length|0],coin=0,dupd=0;const ow=ownOf(c.id),cands=[1];
 if(ow){ow.dup=Math.min(99,(ow.dup||0)+1);ow.pzd=Math.min(ow.dup,(ow.pzd||0)+1);dupd=ow.dup}else if(!full){save.own.push({id:c.id,lv:0,pz:1});save.mk=save.mk.filter(x=>x!==c.id);autoFill()}else{coin=Math.round(c.price*.5);save.coins+=coin}
 Tn.pz=2;store();scNeed('토너먼트 우승!');au();b.disabled=true;b.textContent='돌아가는 중...';const a=pz[2]+8+Math.random()*(pz[3]-pz[2]-16),w=$('whw');
 requestAnimationFrame(()=>requestAnimationFrame(()=>{w.style.transform=`rotate(${360*6+360-a}deg)`}));
 for(let i=1;i<=30;i++)setTimeout(()=>SFX.tick(),4200*(1-Math.pow(1-i/30,1/3)));
 setTimeout(()=>{SFX.cash();if(tier==='mystery')SFX.choir();$('whr').innerHTML=`${tierB(c)} <b style="font-size:20px">${nm(c)}</b> ${POS[c.pos]} 능력치 ${c.base}<br>${coin?`선수단이 꽉 차서 대신 ${fmt(coin)} 코인을 받았다`:dupd?`이미 가진 선수라 진화 재료가 됐다 (재료 ${dupd}장)`:'내 선수에 추가됐다!'}`;
  b.disabled=false;b.textContent='확인';b.onclick=()=>{$('dlg').hidden=true;delete $('dlg').dataset.lock;show('tn')};coinsUI()},4400)}
/* 진화: 중복 선수 한 장을 재료로 쓴다 성공하면 진화 단계가 오르고 실패하면 재료만 사라진다 */
let evoRun=null;
function evoStart(id){const o=ownOf(id);if(!o||!(o.dup>0)||(o.ev||0)>=EVMAX||evoRun)return;const ev0=o.ev||0,ok=Math.random()*100<EVO[ev0];
 o.dup--;if((o.pzd||0)>o.dup)o.pzd=o.dup;if(ok){o.ev=ev0+1;scNeed(`${nm(CATM[id])} ${ev0+1}진화 성공!`)}store();pendSell=null;lastMsg=null;
 const c=CATM[id],cv=$('evc'),ov=$('evo'),dpr=Math.min(2,window.devicePixelRatio||1);ov.hidden=false;$('evb').hidden=true;$('evt').innerHTML='';
 const W2=cv.width=Math.round(innerWidth*dpr),H2=cv.height=Math.round(innerHeight*dpr),x=cv.getContext('2d');
 evoRun={c,o,ok,ev0,t0:performance.now(),W2,H2,x,dpr,pt:[],bs:[],done:0};au();bgmDuck(1);evoMusic(ok);requestAnimationFrame(evoDraw)}
function evoMusic(ok){if(!AC||!sndOn)return;const T0=AC.currentTime+.05;
 const voice=(f,t,d,v)=>{const o=AC.createOscillator(),lf=AC.createOscillator(),lg=AC.createGain(),f1=AC.createBiquadFilter(),f2=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=f;lf.frequency.value=4.8+Math.random();lg.gain.value=f*.007;lf.connect(lg);lg.connect(o.frequency);
  f1.type='bandpass';f1.frequency.value=750;f1.Q.value=5;f2.type='bandpass';f2.frequency.value=1150;f2.Q.value=6;o.connect(f1);o.connect(f2);f1.connect(g);f2.connect(g);const a=T0+t;g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+d*.45);g.gain.exponentialRampToValueAtTime(.0001,a+d);g.connect(MG);[o,lf].forEach(n=>{n.start(a);n.stop(a+d+.1)})};
 const pad=(f,t,d,v)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;const a=T0+t;g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+d*.5);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g);g.connect(MG);o.start(a);o.stop(a+d+.1)};
 const CH=[[0,[261.6,329.6,392,523.3]],[2.4,[220,261.6,329.6,440]],[4.8,[174.6,220,261.6,349.2]],[7.2,[196,246.9,293.7,392,493.9]]];
 CH.forEach(([t,fs],i)=>{fs.forEach((f,k)=>{voice(f,t,3.2,.035+i*.008);pad(f/2,t,3.2,.03)});tone(fs[fs.length-1]*2,1.6,'sine',.07,null,T0-AC.currentTime+t+.3);tone(fs[1]*2,1.6,'sine',.05,null,T0-AC.currentTime+t+1.5)});
 [523.3,659.3,784,1046.5].forEach((f,k)=>voice(f,8.6,1.6,.03+k*.006));for(let i=0;i<10;i++)tone(800+i*120,.25,'sine',.03,null,T0-AC.currentTime+8.8+i*.12);
 const dl=T0-AC.currentTime+10;noise(1.4,.55,ok?700:1800,.6,'lowpass',dl);tone(55,1.2,'sine',.55,.4,dl);
 if(ok){[523.3,659.3,784,1046.5,1318.5].forEach(f=>{voice(f,10.05,2.2,.04);tone(f*2,1.8,'sine',.06,null,dl+.1)});pad(130.8,10.05,2.2,.07)}
 else{[130.8,155.6,196].forEach(f=>voice(f,10.1,1.9,.035));tone(220,1.2,'triangle',.12,.5,dl+.15)}
 setTimeout(()=>{try{SFX.choir()}catch(e){}},300)}
function evoDraw(now){const R=evoRun;if(!R)return;const t=(now-R.t0)/1000,x=R.x,W2=R.W2,H2=R.H2,cx=W2/2,cy=H2*.52,U=Math.min(W2,H2),c=R.c,tc=c.tier==='mystery'?'#1b1b1b':TIER[c.tier].c,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 x.setTransform(1,0,0,1,0,0);x.fillStyle='#05020d';x.fillRect(0,0,W2,H2);
 const sh=t>8.3&&t<10?(t-8.3)*6*R.dpr:0;x.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
 const bg=x.createRadialGradient(cx,cy,0,cx,cy,U*.75);const glow=cl(t/9,0,1);bg.addColorStop(0,`rgba(${t<10?'120,60,220':R.ok?'150,70,255':'230,230,255'},${.15+glow*.35})`);bg.addColorStop(1,'rgba(5,2,13,0)');x.fillStyle=bg;x.fillRect(-50,-50,W2+100,H2+100);
 const ca=t<10?cl((t-.4)/1.4,0,1):Math.max(0,1-(t-10)*1.2);if(ca>0){x.save();x.translate(cx,cy);for(let k=0;k<2;k++){const rr=U*(.3+k*.07),rot=t*(k?-.5:.35)*(1+glow*2);x.rotate(rot);x.strokeStyle=`rgba(${k?'220,190,255':'170,120,255'},${ca*.7})`;x.lineWidth=(k?1.5:2.5)*R.dpr;x.beginPath();x.arc(0,0,rr,0,7);x.stroke();
   for(let i=0;i<24;i++){const a=i/24*6.283;x.beginPath();x.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);x.lineTo(Math.cos(a)*(rr-(i%3?8:18)*R.dpr),Math.sin(a)*(rr-(i%3?8:18)*R.dpr));x.stroke()}x.rotate(-rot)}
  x.strokeStyle=`rgba(200,160,255,${ca*.35})`;x.beginPath();for(let i=0;i<=6;i++){const a=i/6*6.283*2+t*.2,rr=U*.26;i?x.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):x.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}x.stroke();x.restore()}
 if(t<9.6&&Math.random()<.6+glow){const a=Math.random()*6.283,r=U*(.35+Math.random()*.2);R.pt.push({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,l:1})}
 for(const q of R.pt){q.x+=(cx-q.x)*.035;q.y+=(cy-q.y)*.035;q.l-=.012;x.fillStyle=`rgba(225,200,255,${Math.max(0,q.l)})`;x.fillRect(q.x,q.y,2*R.dpr,2*R.dpr)}R.pt=R.pt.filter(q=>q.l>0);
 const jer=(jx,jy,s,al,aura)=>{x.save();x.globalAlpha=al;if(aura){const g=x.createRadialGradient(jx,jy,0,jx,jy,70*s);g.addColorStop(0,aura);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(jx,jy,70*s,0,7);x.fill()}
  x.fillStyle=tc;x.strokeStyle=c.tier==='mystery'?'#ff4040':'#fff';x.lineWidth=3*s;x.beginPath();x.moveTo(jx-30*s,jy-26*s);x.lineTo(jx-12*s,jy-34*s);x.lineTo(jx+12*s,jy-34*s);x.lineTo(jx+30*s,jy-26*s);x.lineTo(jx+38*s,jy-6*s);x.lineTo(jx+24*s,jy);x.lineTo(jx+24*s,jy+34*s);x.lineTo(jx-24*s,jy+34*s);x.lineTo(jx-24*s,jy);x.lineTo(jx-38*s,jy-6*s);x.closePath();x.fill();x.stroke();
  x.fillStyle=c.tier==='mystery'?'#ff5050':'#0b1a2e';x.font=`${26*s}px "Black Han Sans",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(c.num,jx,jy+8*s);x.restore()};
 const s0=R.dpr*Math.min(1.3,U/R.dpr/420);
 if(t<9.2){const k=cl((t-1)/8,0,1),e=k*k,rad=U*.3*(1-e),ang=t*(1+e*7)+e*12,al=cl(t/.8,0,1);for(let i=0;i<2;i++){const a=ang+i*Math.PI;jer(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad*.6,s0*(1-e*.4),al,`rgba(170,110,255,${.25+e*.4})`)}
  if(t<2.6){x.globalAlpha=cl(t/.6,0,1)*cl((2.6-t)/.6,0,1);x.fillStyle='#fff';x.font=`${18*R.dpr}px "Noto Sans KR",sans-serif`;x.textAlign='center';x.fillText(`${nm(c)} 두 명이 하나가 된다`,cx,cy+U*.36);x.globalAlpha=1}}
 if(t>=8.6&&t<10){const k=(t-8.6)/1.4,r=(20+k*60+Math.sin(t*40)*6)*R.dpr;const g=x.createRadialGradient(cx,cy,0,cx,cy,r*3);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(220,190,255,.9)');g.addColorStop(1,'rgba(140,80,255,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r*3,0,7);x.fill();
  for(let i=0;i<14;i++){const a=i/14*6.283+t*2,l=U*(.2+k*.4);x.strokeStyle=`rgba(230,210,255,${.25+k*.4})`;x.lineWidth=2*R.dpr;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l);x.stroke()}}
 if(t>=10&&!R.bs.length){const cols=R.ok?['#b26bff','#d9b8ff','#8b3dff','#f0e2ff']:['#ffffff','#e6ecff','#cfd8ff','#f4f4f4'];for(let i=0;i<260;i++){const a=Math.random()*6.283,v=(200+Math.random()*900)*R.dpr;R.bs.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1+Math.random()*.8,c:cols[i%4],r:(1.5+Math.random()*3.5)*R.dpr})}}
 if(t>=10){const u=t-10;for(let k=0;k<3;k++){const rr=(u-k*.12)*U*1.1;if(rr>0){x.strokeStyle=R.ok?`rgba(190,120,255,${Math.max(0,.9-u*.7)})`:`rgba(255,255,255,${Math.max(0,.9-u*.8)})`;x.lineWidth=(14-k*4)*R.dpr;x.beginPath();x.arc(cx,cy,rr,0,7);x.stroke()}}
  for(const q of R.bs){q.x+=q.vx/60;q.y+=q.vy/60;q.vx*=.95;q.vy*=.95;q.l-=1/60*.8;if(q.l>0){x.globalAlpha=Math.min(1,q.l);x.fillStyle=q.c;x.beginPath();x.arc(q.x,q.y,q.r,0,7);x.fill()}}x.globalAlpha=1;
  if(R.ok)jer(cx,cy,s0*1.15*(1+.04*Math.sin(t*4)),cl(u*2,0,1),`rgba(178,107,255,${.55+.2*Math.sin(t*3)})`);else{jer(cx,cy,s0,cl(u*2,0,1)*.85,'rgba(255,255,255,.18)');x.fillStyle=`rgba(230,230,240,${Math.max(0,.35-u*.12)})`;for(let i=0;i<8;i++){x.beginPath();x.arc(cx+Math.sin(i*2.1+t)*60*R.dpr,cy-u*40*R.dpr-i*10*R.dpr,(30+i*6)*R.dpr,0,7);x.fill()}}
  const f=Math.max(0,1-u*2.2);if(f>0){x.setTransform(1,0,0,1,0,0);x.fillStyle=R.ok?`rgba(200,150,255,${f})`:`rgba(255,255,255,${f})`;x.fillRect(0,0,W2,H2)}
  if(!R.txt&&u>.35){R.txt=1;const ev=R.o.ev||0;$('evt').innerHTML=R.ok?`<h2 style="color:#d9b8ff;text-shadow:0 0 24px #8b3dff">진화 성공!</h2><p>${nm(c)} <b style="color:${EVC[ev]}">${ev}진화</b> 달성 · ${evDesc(c,ev)}</p>`:`<h2 style="color:#fff;text-shadow:0 0 24px #9fb3ff">진화 실패...</h2><p>재료로 쓴 ${nm(c)} 한 명이 사라졌다 · 진화 ${R.ev0}단계 유지</p>`;R.ok?SFX.up():SFX.down()}}
 if(t>=12&&!R.done){R.done=1;const b=$('evb');b.hidden=false;b.onclick=()=>{evoRun=null;$('evo').hidden=true;bgmDuck(0);if(view==='up')renderUp();else if(view==='home')renderHome()}}
 requestAnimationFrame(evoDraw)}
/* 박영진 휴식 버퍼: 골대 옆에서 쉬면서 5초마다 팀 전체에 쌓이는 텐텐 버프를 주고 실점 한 번을 시간 되돌리기로 취소한다 */
let ttStack=[0,0],rwUsed=[0,0],rwH=[],rw=null,rwOut=null;
/* 반짝이 240개도 보기용이라 네트워크로 보내지 않고 각자 기기에서 만든다 */
function rwSp(){return Array.from({length:240},()=>({x:Math.random()*W,y:Math.random()*H,s:2+Math.random()*7,d:Math.random()*.5,ph:Math.random()*6.3}))}
function drawRwOut(){const u=(performance.now()-rwOut.t0)/1000;if(u>1.3){rwOut=null;return}ctx.save();const fl=Math.max(0,.85-u*1.6);if(fl>0){ctx.fillStyle=`rgba(255,255,255,${fl})`;ctx.fillRect(0,0,W,H)}
 for(const q of rwOut.sp){const k=u-q.d;if(k<0||k>.8)continue;const a=Math.sin(k/.8*Math.PI)*(.6+.4*Math.sin(q.ph+u*20)),s2=q.s*(.6+k);ctx.fillStyle=`rgba(255,255,255,${a})`;ctx.beginPath();ctx.moveTo(q.x,q.y-s2*2);ctx.lineTo(q.x+s2*.3,q.y-s2*.3);ctx.lineTo(q.x+s2*2,q.y);ctx.lineTo(q.x+s2*.3,q.y+s2*.3);ctx.lineTo(q.x,q.y+s2*2);ctx.lineTo(q.x-s2*.3,q.y+s2*.3);ctx.lineTo(q.x-s2*2,q.y);ctx.lineTo(q.x-s2*.3,q.y-s2*.3);ctx.closePath();ctx.fill();ctx.fillStyle=`rgba(200,225,255,${a*.35})`;ctx.beginPath();ctx.arc(q.x,q.y,s2*1.6,0,7);ctx.fill()}ctx.restore()}const TTMAX=20;
function isTT(p){return !!p&&(p.oid==='pyj'||p.hid==='pyj')}
function ttSp(p){return isTT(p)?1:1+ttStack[p.t]*.03}
function ttPw(p){return isTT(p)?1:1+ttStack[p.t]*.04}
function restAI(p,dt,sp){const tx=p.t?R-22:L+22,ty=GT-55;p.zz=Math.hypot(tx-p.x,ty-p.y)<12;if(p.zz){p.rested=1;p.vx=p.vy=0;p.fx=p.t?-1:1;p.fy=0;return}mv(p,tx,ty,sp*.7,dt)}
function ttSnd(){if(!AC||!sndOn)return;for(let i=0;i<3;i++)tone(700+i*180,.08,'sine',.08,1.3,i*.06);setTimeout(()=>{if(!AC||!sndOn)return;tone(880,.07,'sine',.1,.5);for(let i=0;i<3;i++){noise(.07,.12,1200+i*150,1.2,'bandpass',.08+i*.13)}},700)}
function ttStep(dt){for(const p of players){if(p.eat>0)p.eat-=dt;if(!isTT(p))continue;const ev=evOf(p);
 if(p.shT>0){p.shT-=dt;if(p.shT<=0&&p.shTo){ttStack[p.t]=Math.min(TTMAX,ttStack[p.t]+1);for(const q of p.shTo)q.eat=1.1;if(!demo)ttMsg={t0:performance.now(),op:p.t,n:ttStack[p.t]}}}
 p.ttT=(p.ttT||0)+dt;if(p.ttT<5-ev*.5||ttStack[p.t]>=TTMAX)continue;p.ttT=0;p.shT=.7;p.shTo=players.filter(q=>q.t===p.t&&q!==p);if(!demo)ttSnd()}}
let ttMsg=null;const ttName=()=>{const n=nm(CATM.pyj);return n==='박영진'?'영진':n};
function drawTTMsg(){const u=(performance.now()-ttMsg.t0)/1000;if(u>1.5){ttMsg=null;return}const al=Math.min(1,u*6,(1.5-u)*3),y=74-Math.max(0,.25-u)*40,n=ttMsg.n,txt=(isOpp(ttMsg.op)?'상대 ':'')+ttName()+'의 텐텐! ×'+n;ctx.save();ctx.globalAlpha=al;ctx.font='30px "Black Han Sans","Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(txt).width+44;
 ctx.fillStyle=ttMsg.op?'rgba(90,10,10,.78)':'rgba(40,26,0,.78)';ctx.beginPath();ctx.roundRect?ctx.roundRect(CX-w/2,y-22,w,44,22):ctx.rect(CX-w/2,y-22,w,44);ctx.fill();ctx.strokeStyle='#ffcf2e';ctx.lineWidth=2;ctx.stroke();ttCandy(CX-w/2+22,y,1.3,1);ttCandy(CX+w/2-22,y,1.3,1);ctx.fillStyle='#ffe27a';ctx.fillText(txt,CX,y+1);
 ctx.font='700 13px "Noto Sans KR",sans-serif';ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillText((ttMsg.op?'상대 팀':'우리 팀')+` 전원 속도 +${n*3}% · 슛 +${n*4}%`,CX,y+36);ctx.restore()}
function ttCandy(x,y,s,al){ctx.save();ctx.globalAlpha*=al;ctx.translate(x,y);ctx.rotate(-.35);const w=9*s,h=7*s,r=2.5*s;ctx.fillStyle='#ffcf2e';ctx.strokeStyle='#c77800';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-w/2+r,-h/2);ctx.lineTo(w/2-r,-h/2);ctx.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);ctx.lineTo(w/2,h/2-r);ctx.quadraticCurveTo(w/2,h/2,w/2-r,h/2);ctx.lineTo(-w/2+r,h/2);ctx.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);ctx.lineTo(-w/2,-h/2+r);ctx.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(-w/2+r,-h/2+1.2*s,w*.45,1.4*s);ctx.restore()}
function drawTT(p){const tt=performance.now()/1000;
 if(p.eat>0&&!demo){const k=1.1-p.eat;ttCandy(10,-24-k*16,1.2,Math.min(1,p.eat*2));ctx.fillStyle=`rgba(255,240,170,${Math.min(1,p.eat*1.8)})`;ctx.font='800 12px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('냠!',-14,-26-k*10)}
 if(!isTT(p))return;
 if(p.shT>0&&p.shTo){const k=1-p.shT/.7;for(const q of p.shTo)ttCandy((q.x-p.x)*k,(q.y-p.y)*k-Math.sin(k*Math.PI)*60,1,1)}
 if(p.zz){ctx.fillStyle='rgba(220,235,255,.85)';ctx.font='800 13px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';for(let i=0;i<3;i++){const u=(tt*.6+i/3)%1;ctx.globalAlpha=1-u;ctx.fillText('z',14+u*14+i*2,-18-u*26)}ctx.globalAlpha=1}
 if(demo)return;const iv=5-evOf(p)*.5,f=clamp((p.ttT||0)/iv,0,1),cy0=-32;ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.arc(0,cy0,8,0,7);ctx.fill();ctx.strokeStyle='#ffcf2e';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,cy0,8,-Math.PI/2,-Math.PI/2+f*6.283);ctx.stroke();
 ctx.fillStyle='#fff';ctx.font='800 9px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(ttStack[p.t]),0,cy0+.5);
 if(rwUsed[p.t]===0){ctx.fillStyle='#9fd3ff';ctx.font='800 10px "Noto Sans KR",sans-serif';ctx.fillText('⏪',16,cy0)}}
/* 시간 되돌리기 */
function tryRewind(t,fromSp){const c=1-t;if(demo||rwUsed[c]||!players.some(p=>p.t===c&&isTT(p))||rwH.length<20)return false;rwUsed[c]=1;bindClr();if(fromSp)score[t]=Math.max(0,score[t]-1);
 acc=null;rf=null;spx=null;charging=false;ball.owner=null;rw={t:0,dur:3,h:rwH.slice(),team:c,c0:clock};rwH=[];state='rewind';rwSnd();hud();return true}
function holyV(f,t,d,v){const T0=AC.currentTime+t,o=AC.createOscillator(),lf=AC.createOscillator(),lg=AC.createGain(),f1=AC.createBiquadFilter(),f2=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=f;lf.frequency.value=5+Math.random();lg.gain.value=f*.006;lf.connect(lg);lg.connect(o.frequency);
 f1.type='bandpass';f1.frequency.value=800;f1.Q.value=5;f2.type='bandpass';f2.frequency.value=1200;f2.Q.value=6;o.connect(f1);o.connect(f2);f1.connect(g);f2.connect(g);g.gain.setValueAtTime(.0001,T0);g.gain.exponentialRampToValueAtTime(v,T0+d*.35);g.gain.exponentialRampToValueAtTime(.0001,T0+d);g.connect(MG);[o,lf].forEach(n=>{n.start(T0);n.stop(T0+d+.1)})}
function holyBell(f,t,v){[[1,1],[2.01,.5],[2.4,.35],[3,.25],[4.2,.15],[5.4,.08]].forEach(([r,a])=>tone(f*r,3.2/r**.3,'sine',v*a,null,t))}
function rwSnd(){if(!AC||!sndOn)return;holyBell(392,0,.16);holyBell(523.3,1,.13);holyBell(392,2,.14);holyBell(784,3.05,.12);
 [[0,[261.6,329.6,392,523.3]],[1.5,[220,277.2,329.6,440]]].forEach(([t,fs])=>fs.forEach((f,k)=>{holyV(f,t,1.9,.03);tone(f/2,1.9,'sine',.025,null,t)}));
 [523.3,659.3,784,1046.5,1318.5].forEach((f,k)=>{holyV(f,2.9,1.8,.035);tone(f*2,1.2,'sine',.03,null,3+k*.06)});for(let i=0;i<14;i++)tone(1800+Math.random()*2200,.35,'sine',.025,null,2.95+i*.05);noise(1.2,.08,6000,.5,'highpass',3)}
function stepRewind(dt){const F=rw;F.t+=dt;const n=F.h.length,k=Math.min(1,F.t/F.dur),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,s0=F.h[Math.max(0,Math.round((1-e)*(n-1)))];
 players.forEach((p,i)=>{p.x=s0.p[i*2];p.y=s0.p[i*2+1];p.vx=p.vy=0});ball.x=s0.b[0];ball.y=s0.b[1];ball.vx=ball.vy=0;clock=Math.max(0,F.c0-e*2.5);hud();
 if(F.t>=F.dur+.4){rw=null;rwOut={t0:performance.now(),sp:rwSp()};kickoff(F.team);state='play';banner((isOpp(F.team)?'상대 ':'')+ttName()+'의 시간 되돌리기! 골 취소',1.8)}}
function drawRewind(){const F=rw,u=F.t,tt=performance.now()/1000,D=F.dur,fx=F.fx||(F.fx={sp:[],bu:[],nb:0});ctx.save();
 const vg=ctx.createRadialGradient(CX,CY,80,CX,CY,W*.7);vg.addColorStop(0,'rgba(60,90,170,.18)');vg.addColorStop(1,'rgba(8,14,40,.6)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='rgba(220,235,255,.06)';for(let y=(tt*300)%12;y<H;y+=12)ctx.fillRect(0,y,W,2);
 const gear=(x,y,r,n,a,al)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=`rgba(210,225,255,${al})`;ctx.beginPath();for(let i=0;i<n*2;i++){const rr=i%2?r:r*1.18,aa=i/(n*2)*6.283;ctx.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr)}ctx.closePath();ctx.fill();ctx.strokeStyle=`rgba(230,240,255,${al*2})`;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,r*.45,0,7);ctx.stroke();ctx.beginPath();ctx.arc(0,0,r*.15,0,7);ctx.stroke();ctx.restore()};
 gear(140,150,90,12,-tt*1.2,.12);gear(250,90,48,9,tt*2,.1);gear(W-150,H-150,110,14,tt,.12);gear(W-280,H-80,52,9,-tt*2.2,.1);gear(W-130,120,60,10,-tt*1.6,.08);gear(130,H-120,64,10,tt*1.4,.08);
 const ap=Math.min(1,u/.45),sc=ap<1?1+2.70158*Math.pow(ap-1,3)+1.70158*Math.pow(ap-1,2):1,Rr=118*sc,cx=CX,cy=CY-34;
 ctx.save();ctx.translate(cx,cy);ctx.rotate(tt*.4);for(let i=0;i<16;i++){ctx.rotate(6.283/16);ctx.fillStyle=`rgba(255,255,255,${.05+.04*Math.sin(tt*3+i)})`;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-22,-W);ctx.lineTo(22,-W);ctx.closePath();ctx.fill()}ctx.restore();
 if(u>=fx.nb&&u<D){fx.nb=u+.42;fx.bu.push({t:u,x:cx,y:cy});for(let i=0;i<26;i++){const a=Math.random()*6.283,v=180+Math.random()*520;fx.sp.push({x:cx+Math.cos(a)*Rr,y:cy+Math.sin(a)*Rr,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1})}
  for(let i=0;i<2;i++){const a=Math.random()*6.283,r=Rr*(1.4+Math.random()*1.2);fx.bu.push({t:u,x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,star:1})}}
 for(const b of fx.bu){const k=(u-b.t)/.9;if(k>1)continue;if(b.star){const s2=(1-k)*28+6;ctx.fillStyle=`rgba(255,255,255,${1-k})`;ctx.beginPath();ctx.moveTo(b.x,b.y-s2*2);ctx.lineTo(b.x+s2*.25,b.y-s2*.25);ctx.lineTo(b.x+s2*2,b.y);ctx.lineTo(b.x+s2*.25,b.y+s2*.25);ctx.lineTo(b.x,b.y+s2*2);ctx.lineTo(b.x-s2*.25,b.y+s2*.25);ctx.lineTo(b.x-s2*2,b.y);ctx.lineTo(b.x-s2*.25,b.y-s2*.25);ctx.closePath();ctx.fill()}
  else{ctx.strokeStyle=`rgba(255,255,255,${(1-k)*.9})`;ctx.lineWidth=10*(1-k)+1;ctx.beginPath();ctx.arc(b.x,b.y,Rr+k*420,0,7);ctx.stroke()}}
 for(const q of fx.sp){q.x+=q.vx/60;q.y+=q.vy/60;q.vx*=.95;q.vy*=.95;q.l-=.025;if(q.l>0){ctx.fillStyle=`rgba(255,255,255,${q.l})`;ctx.fillRect(q.x-1.5,q.y-1.5,3,3);ctx.fillStyle=`rgba(190,220,255,${q.l*.5})`;ctx.fillRect(q.x-4,q.y-.5,8,1);ctx.fillRect(q.x-.5,q.y-4,1,8)}}fx.sp=fx.sp.filter(q=>q.l>0);
 ctx.strokeStyle='#d9b24a';ctx.lineWidth=3;for(let i=0;i<14;i++){const k=i/14,sw=Math.sin(tt*2)*.15,ax=cx-Rr*.2-k*Rr*2.4,ay=cy-Rr-20-Math.sin(k*Math.PI)*-60*(1+sw)-k*40;ctx.beginPath();ctx.ellipse(ax,ay,7,4.5,k*2+sw,0,7);ctx.stroke()}
 ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.sin(tt*2.2)*.05);
 ctx.fillStyle='#e8c35a';ctx.fillRect(-9,-Rr-30,18,18);ctx.beginPath();ctx.arc(0,-Rr-36,11,0,7);ctx.lineWidth=5;ctx.strokeStyle='#e8c35a';ctx.stroke();
 const cg=ctx.createLinearGradient(-Rr,-Rr,Rr,Rr);cg.addColorStop(0,'#fff1b8');cg.addColorStop(.35,'#e0b54a');cg.addColorStop(.7,'#a7781e');cg.addColorStop(1,'#f3d27a');ctx.fillStyle=cg;ctx.beginPath();ctx.arc(0,0,Rr+16,0,7);ctx.fill();
 ctx.strokeStyle='rgba(120,80,10,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,Rr+5,0,7);ctx.stroke();for(let i=0;i<48;i++){const a=i/48*6.283;ctx.beginPath();ctx.moveTo(Math.cos(a)*(Rr+8),Math.sin(a)*(Rr+8));ctx.lineTo(Math.cos(a)*(Rr+14),Math.sin(a)*(Rr+14));ctx.stroke()}
 const fg=ctx.createRadialGradient(-Rr*.3,-Rr*.3,10,0,0,Rr);fg.addColorStop(0,'#ffffff');fg.addColorStop(1,'#e9e3d2');ctx.fillStyle=fg;ctx.beginPath();ctx.arc(0,0,Rr,0,7);ctx.fill();
 ctx.strokeStyle='#3a2f1c';for(let i=0;i<60;i++){const a=i/60*6.283,l=i%5?5:11;ctx.lineWidth=i%5?1:2.5;ctx.beginPath();ctx.moveTo(Math.sin(a)*(Rr-4),-Math.cos(a)*(Rr-4));ctx.lineTo(Math.sin(a)*(Rr-4-l),-Math.cos(a)*(Rr-4-l));ctx.stroke()}
 const RN2=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];ctx.fillStyle='#2b2214';ctx.font=`700 ${Math.round(Rr*.15)}px Georgia,serif`;ctx.textAlign='center';ctx.textBaseline='middle';RN2.forEach((n,i)=>{const a=i/12*6.283;ctx.fillText(n,Math.sin(a)*Rr*.74,-Math.cos(a)*Rr*.74)});
 ctx.strokeStyle='rgba(60,40,10,.35)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,Rr*.42,Rr*.16,0,7);ctx.stroke();ctx.save();ctx.translate(0,Rr*.42);ctx.rotate(-tt*25);ctx.strokeStyle='#a01010';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-Rr*.14);ctx.stroke();ctx.restore();
 const hand=(a,len,w,c)=>{ctx.save();ctx.rotate(a);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-w,Rr*.08);ctx.lineTo(0,-len);ctx.lineTo(w,Rr*.08);ctx.closePath();ctx.fill();ctx.restore()};
 hand(-u*6.283*1.5,Rr*.5,5,'#1d1a14');hand(-u*6.283*9,Rr*.78,3.5,'#1d1a14');ctx.save();ctx.rotate(-u*6.283*30);ctx.strokeStyle='#c0392b';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,Rr*.15);ctx.lineTo(0,-Rr*.88);ctx.stroke();ctx.restore();
 ctx.fillStyle='#d9b24a';ctx.beginPath();ctx.arc(0,0,7,0,7);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,Rr*.82,3.6,4.5);ctx.stroke();ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,Rr*.7,3.75,4.2);ctx.stroke();ctx.restore();
 const ta=Math.min(1,Math.max(0,(u-.3)*3));ctx.globalAlpha=ta;ctx.textAlign='center';ctx.textBaseline='middle';const t1=(isOpp(F.team)?'상대 ':'')+ttName()+'의 시간 되돌리기';ctx.font='40px "Black Han Sans","Noto Sans KR",sans-serif';ctx.shadowColor='#9fd0ff';ctx.shadowBlur=24;ctx.lineWidth=7;ctx.strokeStyle='rgba(0,20,60,.85)';ctx.strokeText(t1,CX,cy+Rr+62);ctx.fillStyle='#ffffff';ctx.fillText(t1,CX,cy+Rr+62);ctx.shadowBlur=0;
 ctx.font='700 17px "Noto Sans KR",sans-serif';ctx.fillStyle='#d6ecff';ctx.fillText('⏪ 실점이 취소된다 ⏪',CX,cy+Rr+100);ctx.globalAlpha=1;
 if(u>D-.5){const k=(u-D+.5)/.9;for(let i=0;i<40;i++){const x=(Math.sin(i*91.7+Math.floor(u*12)*3.1)*.5+.5)*W,y=(Math.sin(i*47.3+Math.floor(u*12)*1.7)*.5+.5)*H,s2=3+((i*37)%7);ctx.fillStyle=`rgba(255,255,255,${Math.min(1,k)*(.5+.5*Math.sin(u*30+i))})`;ctx.beginPath();ctx.moveTo(x,y-s2*2);ctx.lineTo(x+s2*.3,y);ctx.lineTo(x,y+s2*2);ctx.lineTo(x-s2*.3,y);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(x-s2*2,y);ctx.lineTo(x,y-s2*.3);ctx.lineTo(x+s2*2,y);ctx.lineTo(x,y+s2*.3);ctx.closePath();ctx.fill()}}
 const fl=u<.3?1-u/.3:u>D?Math.min(1,(u-D)/.4)*.95:0;if(fl>0){ctx.fillStyle=`rgba(255,255,255,${fl})`;ctx.fillRect(0,0,W,H)}ctx.restore()}
let koH=null,rkWait=false;
const KNM={ShiftLeft:'왼 Shift',ShiftRight:'오른 Shift',ControlLeft:'왼 Ctrl',ControlRight:'오른 Ctrl',AltLeft:'왼 Alt',AltRight:'오른 Alt',Space:'Space',Tab:'Tab',CapsLock:'CapsLock',Enter:'Enter',Backspace:'Backspace',Quote:"'",Semicolon:';',Comma:',',Period:'.',Slash:'/',BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`'};
const keyName=c=>KNM[c]||c.replace(/^Key/,'').replace(/^Digit/,'').replace(/^Numpad/,'숫자패드 ');
const runKey=()=>save.rk||'KeyE';
function updRk(t){document.querySelectorAll('.rkL').forEach(el=>el.textContent=t||keyName(runKey()))}
function setRunKey(c){rkWait=false;if(c==='Escape'){updRk();return}const used=[...Object.keys(K),'KeyA','KeyP','KeyR'];if(used.includes(c)&&c!==runKey()){updRk('이미 쓰는 키');setTimeout(()=>updRk(),1200);return}save.rk=c;store();updRk()}
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.rkB');if(!b)return;e.preventDefault();rkWait=true;updRk('키를 누르세요')});
