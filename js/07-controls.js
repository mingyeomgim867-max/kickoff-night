/* 킥오프 나이트 · 조작
   선수 교체 · 자동 수비 · 슛과 패스와 태클 입력 · 온라인 상대의 원격 입력과 스킬 */
/* 온라인 대전 호스트: 상대(팀 1) 조작 선수를 원격 입력으로 움직인다 공격 방향은 왼쪽 */
function autoSwitch2(dt){switchCd2-=dt;if(human2.r==='gk'&&ball.owner!==human2&&!(ball.to&&ball.to.t===1)){const c=nearest1();if(c){human2=c;switchCd2=.6;charging2=false}return}if(ball.owner&&ball.owner.t===1)return;if(ball.to&&ball.to.t===1)return;
 const c=nearest1();if(c&&c!==human2&&switchCd2<=0&&dist(c,ball)+80<dist(human2,ball)){human2=c;switchCd2=.8;charging2=false}}
function shootDown2(){if(state!=='play'||!human2)return;if(ball.owner===human2){charging2=true;charge2=0}else if(human2.dcd<=0&&human2.dash<=0){human2.dash=.28;human2.dcd=human2.sk==='steel'?.45:.9}}
function shootUp2(cur){if(ball.owner===human2&&state==='play'){const p=human2,cg=clamp(+PVP.in.cg||charge2,0,1),pw=(380+cg*520)*(1+p.d*.012)*(p.sk==='cannon'?1.18:1)*ttPw(p),dg=p.x-L;let dx=p.fx,dy=p.fy;
  if(cur)curveShot2(p,pw*(p.sk==='magic'?1.05:.93),dg);
  else{if(dx<-.3&&dg<480){const ty=clamp(p.y+dy*dg*1.2,GT+14,GB-14);dx=-dg;dy=ty-p.y}kick(p,dx,dy,pw)}}charging2=false}
function curveShot2(p,v0,dg){const fx=-p.fx;
 if(fx>.3&&dg<560){const top=p.y+p.fy*dg*1.2<CY,ty=top?GT+16:GB-16,cx=R+4-(W-p.x),cy=ty-p.y,d=Math.hypot(cx,cy),a=Math.atan2(cy,cx),th=p.sk==='magic'?.44:.34,sg=top?1:-1;
  const k=.598,r=d*k/v0,t=r<.95?-Math.log(1-r)/k:2;const st=a-sg*th;kick(p,-Math.cos(st),Math.sin(st),v0);ball.cv=-(sg*2*th/t)}
 else{kick(p,p.fx,p.fy,v0);ball.cv=-((p.y<CY?1:-1)*(fx>=0?1:-1)*1.1)}}
function passPress2(){if(state!=='play'||!human2)return;
 if(ball.owner===human2){const p=human2;let best=null,bs=-9;
  for(const m of players){if(m.t!==1||m===p||isTT(m))continue;const dx=m.x-p.x,dy=m.y-p.y,d=Math.hypot(dx,dy)||1,dot=(dx*p.fx+dy*p.fy)/d;if(dot<.35)continue;
   const s=dot-d/1400-(m.r==='gk'?.5:0);if(s>bs){bs=s;best=m}}
  charging2=false;if(best)passTo(p,best);else kick(p,p.fx,p.fy,420)}
 else{const c=nearest1(human2);if(c){human2=c;switchCd2=.8}}}
function throughPress2(){if(state!=='play'||!human2||ball.owner!==human2)return;const p=human2;let best=null,bs=-9;
 for(const m of players){if(m.t!==1||m===p||m.r==='gk'||isTT(m))continue;const dx=m.x-p.x,dy=m.y-p.y,d=Math.hypot(dx,dy)||1,dot=(dx*p.fx+dy*p.fy)/d;
  const sc=dot*.8-dx/400-d/1500;if(sc>bs){bs=sc;best=m}}
 if(!best)return;const tx=clamp(best.x-130,L+40,R-30),ty=clamp(best.y+(CY-best.y)*.3,T+30,B-30),d=Math.hypot(tx-p.x,ty-p.y);
 charging2=false;kick(p,tx-p.x,ty-p.y,clamp(170+.598*d,320,720));ball.to=best;ball.toT=3}
function pvpEvents(){const I=PVP.in,K=PVP.last;for(const k of ['sh','su','sc','ps','th','hs','ac','bd']){const n=+I[k]||0;if(K[k]==null)K[k]=n;let c=0;while(K[k]<n&&c<4){K[k]++;c++;
  if(k==='sh')shootDown2();else if(k==='su')shootUp2(false);else if(k==='sc')shootUp2(true);else if(k==='ps')passPress2();else if(k==='th')throughPress2();else if(k==='hs')pvpSkill();else if(k==='ac')pvpAccel2();else tryBind(1)}K[k]=Math.max(K[k],n)}}
/* 원격 상대의 히든 이상 스킬: 상대 AI용 스킬 동작을 그대로 쓰고 쿨타임만 따로 센다 */
function pvpCd(dt){const C=PVP.cd||(PVP.cd={sp:0,rf:0,ac:0});for(const k in C)if(C[k]>0)C[k]-=dt}
function pvpEv2(){const o=human2;return o?((PVP.gl[o.i]||{}).ev||0):0}
function pvpSkill(){const o=human2,C=PVP.cd||{};if(!o||state!=='play'||ball.owner!==o)return;if(o.hid==='jw'&&!(C.sp>0)){C.sp=10-pvpEv2();charging2=false;spMake(o,1)}else if(o.hid==='dh'&&!(C.rf>0)){if(aiReflect(o)){C.rf=15-pvpEv2()*1.5;charging2=false}}}
function pvpAccel2(){const o=human2,C=PVP.cd||{};if(!o||state!=='play'||o.hid!=='ms'||acc||C.ac>0)return;const ev=pvpEv2();C.ac=30-ev*1.5;charging2=false;SFX.bass();SFX.choir();acc={phase:'intro',t:0,j:o,trail:[],dur:5+ev*.6}}
function pause(){if(view!=='game')return;if(PVP){if(pvpQuit)pvpQuit();return}if(PVP){if(pvpQuit)pvpQuit();return}if(state==='play'){state='pause';if(AC)AC.suspend().catch(()=>{});card(`<h2>일시정지</h2><p>${score[0]} : ${score[1]} &nbsp; ${lastClk}</p><button class="go" data-a="res">계속하기</button>${TOUCH?`<button class="ghost" data-a="pad">조작 편집</button><button class="ghost" data-a="snd">${sndOn?'소리 끄기':'소리 켜기'}</button>`:''}<button class="ghost" data-a="home">${tnM?'기권하고 홈으로 (탈락)':'경기 포기하고 홈으로'}</button>`)}else if(state==='pause')resume()}
function resume(){state='play';if(AC&&sndOn)AC.resume().catch(()=>{});ov.hidden=true;if(document.activeElement)document.activeElement.blur()}
ov.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
 if(a==='go')startGame();else if(a==='tn')startGame(null,true);else if(a==='tnpz')tnWheel();else if(a==='tnv')show('tn');else if(a==='test')startGame(lastTest);else if(a==='res')resume();else if(a==='pad')padEditOpen();else if(a==='snd'){$('bSnd').click();b.textContent=sndOn?'소리 끄기':'소리 켜기'}else if(a==='home')show('home');else if(a==='up')show('up','mine')});

let tab='mine',flt='ALL',pendSell=null,lastMsg=null,rollId=null,notice='';
let lastCoins=null;function coinsUI(){const v=save.coins,t=fmt(v);$('coins').textContent=t;const d=lastCoins==null?0:v-lastCoins;lastCoins=v;document.querySelectorAll('.wc').forEach(e=>{e.textContent=t;if(d){e.classList.remove('up','dn');void e.offsetWidth;e.classList.add(d>0?'up':'dn')}})}
function renderHome(){
 $('seg').innerHTML=Object.entries(DIFF).map(([k,d])=>`<button data-d="${k}" class="${k===save.dk?'on':''}">${d.n}<small>상대 ${d.o}</small></button>`).join('');
 $('ovr').textContent=teamOvr();
 $('roster').innerHTML=lineup().map((o,i)=>{if(!o)return `<li><span style="color:#ff7a70">${POS[SLOT[i]]} 자리가 비어 있다</span><em style="color:#ff7a70">없음</em></li>`;const c=CATM[o.id];return `<li><span>${c.num} <b style="color:${EVC[o.ev||0]||'inherit'}">${nm(c)}</b>${o.ev?` <small style="color:${EVC[o.ev]}">${o.ev}진화</small>`:''} <span style="color:var(--mut)">${POS[c.pos]}</span></span><em>${o.sk?`<span style="color:${RAR[SK[o.sk].r].c}">${SK[o.sk].n}</span> &nbsp;`:''}${ovrP(o)} &nbsp;+${o.lv}</em></li>`}).join('');
 const ms=missing();$('bStart').disabled=ms.length>0;$('bStart').textContent=ms.length?'선발 부족':'킥오프';$('startWarn').hidden=!ms.length;
 $('startWarn').textContent=ms.length?`${ms.map(p=>POS[p]).join(' ')} 자리가 비었다. 이적 시장에서 영입해야 경기를 할 수 있다.`:'';
 coinsUI();checkBroke()}
$('seg').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;save.dk=b.dataset.d;store();renderHome()});

const tierB=c=>c.tier==='mystery'?'<span class="tb mys">???</span>':`<span class="tb" style="--tc:${TIER[c.tier].c}">${TIER[c.tier].n}</span>`;
const jer=c=>`<div class="jer${c.tier==='hidden'?' hid':c.tier==='mystery'?' mys':c.pos==='GK'?' gk':''}">${c.num}</div>`;
const pips=lv=>Array.from({length:MAXLV},(_,k)=>`<i class="${k<lv?'f':''}"></i>`).join('');
function renderUp(){
 $('tabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 $('flt').hidden=tab!=='market';
 $('mkbar').hidden=tab!=='market';$('protbar').hidden=false;if(tab==='market')$('mkodds').innerHTML=oddsHtml();
 $('protbar').innerHTML=tab==='market'?`<span><b style="color:var(--ink)">강화 터짐 보호권</b> 강화에 실패해도 단계가 내려가지 않는다. 실패했을 때만 쓰이고 7강까지 도전은 1장 8강 9강 도전은 2장 10강 도전은 3장이 든다. 보유 ${save.prot}개</span><button class="go" data-x="buyprot" ${save.coins<PROT||rollId?'disabled':''}>${save.coins<PROT?'코인 부족':'구매 '+fmt(PROT)+' 코인'}</button>`
  :`<span><b style="color:var(--ink)">강화 터짐 보호권 ${save.prot}개</b> ${save.prot?(save.useProt?'강화에 실패하면 자동으로 써서 단계를 지킨다. 8강 9강 도전은 2장 10강 도전은 3장이 든다.':'꺼져 있어서 실패하면 단계가 내려간다.'):'이적 시장에서 살 수 있다.'}</span>${save.prot?`<button class="go${save.useProt?'':' alt'}" data-x="tog" ${rollId?'disabled':''}>${save.useProt?'보호권 사용 중':'보호권 꺼짐'}</button>`:''}`;$('bRef').disabled=save.coins<REFRESH||!!rollId;$('bRef').textContent=save.coins<REFRESH?'코인 부족':`새로 고침 ${fmt(REFRESH)} 코인`;
 $('flt').innerHTML=[['ALL','전체'],['GK','골키퍼'],['DF','수비수'],['FW','공격수']].map(([k,n])=>`<button data-f="${k}" class="${k===flt?'on':''}">${n}</button>`).join('');
 $('upmsg').textContent=notice;
 $('upnote').textContent=tab==='mine'?`강화에 성공하면 한 단계 올라가고 실패하면 한 단계 내려간다. 최고 단계는 +${MAXLV}이고 만렙이 되면 스킬 룰렛으로 특수 스킬을 넣을 수 있다. 스킬이 있으면 시세도 오른다. 강화 단계가 높을수록 시세가 크게 오르고 팔 때는 수수료 ${FEE*100}%를 뗀다. 선발 선수를 팔면 같은 포지션 후보가 자동으로 그 자리를 채운다. 선발 4명이 다 차야 경기를 할 수 있다. 기록은 이 브라우저에만 저장된다.`:`등급이 높을수록 기본 능력치와 강화 한 번당 오르는 능력치가 크다. 히든 등급은 기본 능력치 95로 가장 강하다. 강화는 낮은 단계에서 조금 오르고 높은 단계로 갈수록 많이 오른다. 선수단은 최대 ${SQUAD}명까지다.`;
 $('cards').innerHTML=tab==='mine'?(save.own.length?mineCards():'<div class="empty">선수가 한 명도 없다. 이적 시장에서 영입하자.</div>'):marketCards();
 if(lastMsg){const m=$('msg-'+lastMsg.id),p=$('pc-'+lastMsg.id);if(m){m.className='msg '+lastMsg.cls;m.textContent=lastMsg.txt}if(p&&lastMsg.cls!=='wait')p.classList.add(lastMsg.cls)}
 if(rollId){const p=$('pc-'+rollId);if(p)p.classList.add('rolling')}
 coinsUI();checkBroke()}
function mineCards(){
 const order=[...save.own].sort((a,b)=>(save.line.includes(b.id)-save.line.includes(a.id))||ovrP(b)-ovrP(a));
 return order.map(o=>{const c=CATM[o.id],lv=o.lv,mx=lv>=MAXLV,k=upCost(o),st=save.line.includes(o.id),ps=pendSell===o.id,busy=!!rollId;
  return `<div class="pc" id="pc-${o.id}">${jer(c)}<div><div class="pn">${nm(c)} ${tierB(c)}${o.ev?`<span class="tb" style="--tc:${EVC[o.ev]}">${o.ev}진화</span>`:''}<button class="nmb" data-n="${c.id}">이름</button>${st?'<span class="tb" style="--tc:var(--lime)">선발</span>':''}</div><div class="pp">${POS[c.pos]} &nbsp; 능력치 <b>${ovrP(o)}</b> / 최대 ${maxOvr(c)} &nbsp; ${lv<MAXLV?'다음 강화 +'+lvG(c,lv):'만렙'}</div></div><div class="lv">+${lv}</div>
  <div class="pips">${pips(lv)}</div>${skBox(c,o.ev||0)}
  ${mx?`<div class="act skl"><div class="odds"><b style="color:${o.sk?RAR[SK[o.sk].r].c:'var(--ink)'}">${o.sk?SK[o.sk].n+' · '+RAR[SK[o.sk].r].n:'특수 스킬 없음'}</b>${o.sk?SK[o.sk].d:'만렙 달성! 룰렛으로 특수 스킬을 얻을 수 있다'}</div>
   <button class="go" data-r="${o.id}" ${busy?'disabled':''}>스킬 룰렛</button></div>`:`<div class="act"><div class="odds"><b>${ODDS[lv]}%</b>성공 확률${lv>0&&save.useProt&&save.prot?`<br><small style="color:${save.prot>=protNeed(lv)?'var(--lime)':'#ff8a80'}">보호권 ${protNeed(lv)}장</small>`:''}</div><div class="odds"><b>${fmt(k)}</b>강화 비용</div>
   <button class="go" data-u="${o.id}" ${busy||save.coins<k?'disabled':''}>${save.coins<k?'코인 부족':'강화'}</button></div>`}
  <div class="act evr"><div class="odds"><b style="color:${EVC[o.ev||0]||'var(--ink)'}">진화 ${o.ev||0} / ${EVMAX}</b>${o.ev?evDesc(c,o.ev):isSk(c)?'중복 선수를 재료로 스킬을 강화한다':'중복 선수를 재료로 능력치를 올린다'}</div><div class="odds"><b>${o.dup||0}장</b>재료${(o.ev||0)<EVMAX?' · 성공 '+EVO[o.ev||0]+'%':''}</div>
   <button class="go evb" data-e="${o.id}" ${busy||!(o.dup>0)||(o.ev||0)>=EVMAX?'disabled':''}>${(o.ev||0)>=EVMAX?'최대 진화':o.dup>0?'진화':'재료 없음'}</button></div>
  <div class="sell"><div class="odds">${o.dup>0?`<b>${fmt(matNet(o))}</b>재료 1장 판매하면 받는 코인${o.pzd>0?' (토너먼트 보상 재료라 50%)':''}`:`<b>${fmt(sellNet(o))}</b>판매하면 받는 코인 &nbsp; ${o.pz?`토너먼트 보상 선수라 시세 ${fmt(value(o))}의 50%만 받는다`:`시세 ${fmt(value(o))}에서 수수료 ${FEE*100}% 차감`}`}</div>
   <div class="sb">${st?'':`<button class="sm" data-l="${o.id}" ${busy?'disabled':''}>선발로</button>`}<button class="sm${ps?' warn':''}" data-s="${o.id}" ${busy?'disabled':''}>${ps?'정말 판매':o.dup>0?'재료 판매':'판매'}</button></div></div>
  <div class="msg" id="msg-${o.id}"></div></div>`}).join('')}
function marketCards(){
 const full=save.own.length>=SQUAD;
 const list=CAT.filter(c=>save.mk.includes(c.id)&&(flt==='ALL'||c.pos===flt)).sort((a,b)=>a.price-b.price);if(!list.length)return '<div class="empty">'+(save.mk.length?'이 포지션 선수가 지금 시장에 없다. 새로 고침해보자.':'시장에 남은 선수가 없다. 새로 고침해보자.')+'</div>';
 return list.map(c=>{const own=!!ownOf(c.id),pr=dupPrice(c),poor=save.coins<pr;
  return `<div class="pc${c.tier==='hidden'?' hid':c.tier==='mystery'?' mys':''}" id="pc-${c.id}">${jer(c)}<div><div class="pn">${nm(c)} ${tierB(c)}<button class="nmb" data-n="${c.id}">이름</button></div><div class="pp">${POS[c.pos]} &nbsp; 능력치 <b>${c.base}</b> / 최대 ${maxOvr(c)} &nbsp; 강화 +${lvG(c,0)}~${lvG(c,MAXLV-1)}</div></div><div class="lv">${c.base}</div>${skBox(c,(ownOf(c.id)||{}).ev||0)}
  <div class="act"><div class="odds"><b>${fmt(pr)}</b>${pr>c.price?`재료 가격 (${(ownOf(c.id)||{}).ev}진화 +${Math.round((pr/c.price-1)*100)}%)`:'이적료'}</div><div class="odds"><b>${fmt(Math.round(c.price*(1-FEE)/10)*10)}</b>바로 되팔면</div>
  <button class="go" data-b="${c.id}" ${poor||(full&&!own)||rollId?'disabled':''}>${poor?'코인 부족':own?'중복 영입 (진화 재료)':full?'선수단 가득':'영입'}</button></div>
  <div class="msg" id="msg-${c.id}"></div></div>`}).join('')}
function setLine(id){const c=CATM[id];if(save.line.includes(id))return store();const idx=SLOT.map((p,i)=>p===c.pos?i:-1).filter(i=>i>=0),e=idx.find(i=>!save.line[i]),s=e!=null?e:idx.reduce((a,b)=>ovrP(ownOf(save.line[a]))<=ovrP(ownOf(save.line[b]))?a:b);save.line[s]=id;store()}
