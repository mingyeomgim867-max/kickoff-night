/* 킥오프 나이트 · 온라인 모드 (Firebase)
   로그인 · 클라우드 자동 저장 · 방 코드 1대1 실시간 대전 · 코인 내기 · 전적과 이용 정지 */
/* ===================== 온라인 모드 (Firebase) =====================
   로그인 · 클라우드 자동 저장 · 1대1 실시간 대전
   방장(호스트)이 경기를 계산하고 참가자(게스트)는 입력만 보내고 화면만 받는다 */
ONLINE=true;
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
{const bt=$('bTest');if(bt){bt.innerHTML='';bt.hidden=true;bt.style.display='none'}}
const MAILD='kickoff-night.game',MOCK=/[?&]mock=1/.test(location.search);
/* 보안: 아이디 형식 검사 · 상대가 보낸 선발 명단과 금액은 믿지 않고 다시 다듬는다 */
const okName=n=>typeof n==='string'&&/^[a-z0-9]{4,12}$/.test(n),COINMAX=1e10;
const sanL=l=>SLOT.map((_,i)=>{const o=Array.isArray(l)?l[i]:(l&&typeof l==='object'?l[i]:null);if(!o||typeof o!=='object'||!CATM[o.id])return null;
 return{id:o.id,lv:clamp(Math.floor(+o.lv||0),0,MAXLV),ev:clamp(Math.floor(+o.ev||0),0,EVMAX),sk:SK[o.sk]&&poolOf(o.id).includes(o.sk)?o.sk:null,nm:cleanName(o.nm)||CATM[o.id].name}});
const sanBet=b=>{b=Math.floor(+b||0);return b>0&&b<=COINMAX?b:0};
const sanMeta=m=>Object.assign({},m,{hn:okName(m.hn)?m.hn:'상대',gn:okName(m.gn)?m.gn:'상대',hl:sanL(m.hl),gl:sanL(m.gl),bet:sanBet(m.bet)});
let NET=null,ME=null,cloudReady=false,cloudT=null,banOff=null,allowOff=null;

/* ---------- 네트워크 계층: Firebase 또는 테스트용 가짜 서버 ---------- */
function netFirebase(){const FB=firebase;FB.initializeApp(FBCFG);const au=FB.auth(),db=FB.database();
 return{auth:{onChange:cb=>au.onAuthStateChanged(u=>{const e=(u&&u.email)||'',n=e.split('@')[0];if(u&&(!okName(n)||e!==n+'@'+MAILD)){au.signOut();cb(null);return}cb(u?{uid:u.uid,name:n}:null)}),
   signIn:(id,pw)=>au.signInWithEmailAndPassword(id+'@'+MAILD,pw),signUp:(id,pw)=>au.createUserWithEmailAndPassword(id+'@'+MAILD,pw),signOut:()=>au.signOut()},
  get:p=>db.ref(p).get().then(s=>s.val()),set:(p,v)=>db.ref(p).set(v),update:(p,v)=>db.ref(p).update(v),remove:p=>db.ref(p).remove(),
  on:(p,cb)=>{const r=db.ref(p),f=s=>cb(s.val());r.on('value',f);return()=>r.off('value',f)},
  onDisc:(p,v)=>v===null?db.ref(p).onDisconnect().remove():db.ref(p).onDisconnect().set(v),cancelDisc:p=>db.ref(p).onDisconnect().cancel(),
  tx:(p,fn)=>db.ref(p).transaction(fn).then(r=>({ok:r.committed,val:r.snapshot.val()}))}}
function netMock(){/* 테스트 전용: 로컬 중계 서버(/ev 이벤트 스트림 + POST)로 두 기기를 흉내 낸다 */
 let D={},ready=false;const subs=[],seg=p=>p.split('/').filter(Boolean),wait=[];
 const getAt=p=>{let o=D;for(const k of seg(p)){if(o==null||typeof o!=='object')return null;o=o[k]}return o===undefined?null:JSON.parse(JSON.stringify(o))};
 const setAt=(p,v)=>{const s=seg(p);let o=D;for(let i=0;i<s.length-1;i++){if(typeof o[s[i]]!=='object'||o[s[i]]===null)o[s[i]]={};o=o[s[i]]}if(v==null)delete o[s[s.length-1]];else o[s[s.length-1]]=JSON.parse(JSON.stringify(v))};
 const notify=p=>{for(const s of subs.slice())if(p.startsWith(s.p)||s.p.startsWith(p))try{s.cb(getAt(s.p))}catch(e){console.error('cb error',e&&e.message)}};
 const es=new EventSource('/ev');es.onmessage=e=>{const m=JSON.parse(e.data);if(m.all){D=m.all||{};ready=true;wait.splice(0).forEach(f=>f());return}for(const o of m.ops){setAt(o.p,o.v)}for(const o of m.ops)notify(o.p)};
 const rd=()=>ready?Promise.resolve():new Promise(r=>wait.push(r));
 const post=ops=>fetch('/w',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ops})});
 let acb=null,cur=null;const fire=()=>setTimeout(()=>acb&&acb(cur),30);
 return{auth:{onChange:cb=>{acb=cb;try{cur=JSON.parse(sessionStorage.getItem('kn-mu')||'null')}catch(e){}rd().then(fire)},
   signIn:async(id,pw)=>{await rd();const u=getAt('auth/'+id);if(!u||u.pw!==pw)throw{code:'auth/invalid-credential'};cur={uid:u.uid,name:id};sessionStorage.setItem('kn-mu',JSON.stringify(cur));fire()},
   signUp:async(id,pw)=>{await rd();if(getAt('auth/'+id))throw{code:'auth/email-already-in-use'};const uid='u'+Math.random().toString(36).slice(2,10);await post([{p:'auth/'+id,v:{pw,uid}}]);cur={uid,name:id};sessionStorage.setItem('kn-mu',JSON.stringify(cur));fire()},
   signOut:async()=>{cur=null;sessionStorage.removeItem('kn-mu');fire()}},
  get:async p=>{await rd();return getAt(p)},set:async(p,v)=>{await post([{p,v}])},update:async(p,v)=>{await post(Object.keys(v).map(k=>({p:p+'/'+k,v:v[k]})))},remove:async p=>{await post([{p,v:null}])},
  on:(p,cb)=>{const s={p,cb};subs.push(s);rd().then(()=>setTimeout(()=>{if(subs.includes(s))cb(getAt(p))},0));return()=>{const i=subs.indexOf(s);if(i>=0)subs.splice(i,1)}},
  onDisc:()=>{},cancelDisc:()=>{},tx:async(p,fn)=>{await rd();const v=fn(getAt(p));if(v===undefined)return{ok:false,val:getAt(p)};await post([{p,v}]);return{ok:true,val:v}}}}

/* ---------- 로그인 화면 ---------- */
const authEl=document.createElement('div');authEl.className='auth';authEl.id='auth';
authEl.innerHTML=`<div class="ab"><h2>킥오프 나이트 온라인</h2><p class="note">아이디와 비밀번호로 로그인한다. 처음이면 아이디와 비밀번호를 정하고 가입하기를 누른다. 기록은 계정에 자동으로 저장된다.</p>
 <input id="aid" class="nin" placeholder="아이디 (영문 소문자와 숫자 4~12자)" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="12">
 <input id="apw" class="nin" type="password" placeholder="비밀번호 (6자 이상)" autocomplete="current-password">
 <p class="scw er" id="amsg"></p><div class="two"><button class="go" id="aIn">로그인</button><button class="ghost" id="aUp">가입하기</button></div>
 <p class="note" style="margin-top:10px">비밀번호를 잊으면 되찾을 수 없으니 꼭 기억해 둔다.</p></div>`;
document.body.appendChild(authEl);
const aMsg=t=>{$('amsg').textContent=t};
const AERR={'auth/invalid-credential':'아이디나 비밀번호가 틀렸다','auth/wrong-password':'아이디나 비밀번호가 틀렸다','auth/user-not-found':'없는 아이디다','auth/email-already-in-use':'이미 있는 아이디다','auth/weak-password':'비밀번호는 6자 이상이어야 한다','auth/too-many-requests':'시도가 너무 많다. 잠시 뒤에 다시 해 줘','auth/network-request-failed':'인터넷 연결을 확인해 줘'};
async function authGo(up){const id=$('aid').value.trim().toLowerCase(),pw=$('apw').value;
 if(!/^[a-z0-9]{4,12}$/.test(id))return aMsg('아이디는 영문 소문자와 숫자로 4~12자여야 한다');if(pw.length<6)return aMsg('비밀번호는 6자 이상이어야 한다');
 aMsg('');$('aIn').disabled=$('aUp').disabled=true;try{await(up?NET.auth.signUp(id,pw):NET.auth.signIn(id,pw))}catch(e){aMsg(AERR[e&&e.code]||'로그인하지 못했다 ('+((e&&e.code)||'오류')+')')}$('aIn').disabled=$('aUp').disabled=false}
$('aIn').onclick=()=>authGo(false);$('aUp').onclick=()=>authGo(true);$('apw').addEventListener('keydown',e=>{if(e.key==='Enter')authGo(false)});

/* ---------- 홈 화면 계정 영역 ---------- */
{const box=$('bStat').parentNode,acc=document.createElement('div');acc.className='acct';acc.innerHTML=`<span id="accN"></span><button class="ghost" id="bOut">로그아웃</button>`;box.insertBefore(acc,box.firstChild);
 const pv=document.createElement('button');pv.className='go';pv.id='bPvp';pv.textContent='온라인 1대1 대전';pv.style.marginTop='8px';$('bTn').after(pv);
 for(const id of ['bSave','bLoad'])$(id).parentNode.style.display='none';}
$('bOut').onclick=()=>dlg(`<h3>로그아웃할까?</h3><p class="note">기록은 계정에 저장되어 있어서 다시 로그인하면 그대로 이어진다.</p><button class="go" data-g="close" id="bOutOk">로그아웃</button><button class="ghost" data-g="close">취소</button>`)||0;
document.addEventListener('click',e=>{if(e.target&&e.target.id==='bOutOk'){cloudFlush();setTimeout(()=>NET.auth.signOut(),300)}});

/* ---------- 클라우드 저장 ---------- */
/* 같은 계정을 창 두 개로 켜놓고 도박에 지면 예전 코인을 든 다른 창으로 덮어쓰는 짓을 막는다.
   저장할 때마다 번호(sv)를 1씩 올리고 서버 규칙이 "지금보다 딱 1 큰 번호"만 받아준다.
   예전 상태를 든 창은 번호가 뒤처져 있어서 서버가 거부하고 그 창은 그 자리에서 멈춘다.
   접속 번호(sid)는 같은 계정에 새 창이 들어왔을 때 먼저 켜둔 창을 바로 세우는 용도다 */
let saveErr=0,svNum=0,mySid='',sidOff=null,locked=false,flying=false,dirty=false;
const newSid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
function lockOut(){if(locked)return;locked=true;cloudReady=false;clearTimeout(cloudT);cloudT=null;
 if(sidOff){try{sidOff()}catch(e){}sidOff=null}
 try{if(PVP)pvpQuit()}catch(e){}
 dlg(`<h3>다른 곳에서 접속했다</h3><p class="note">같은 계정을 다른 창이나 다른 기기에서 열었다. 기록이 섞이지 않게 이 창은 여기서 멈춘다. 계속하려면 새로고침해 줘.</p><button class="go" id="lkR">새로고침</button>`);
 try{$('dlg').dataset.lock=1;$('lkR').onclick=()=>location.reload()}catch(e){}}
/* 서버에 들어 있는 번호가 내 번호보다 앞서 있으면 다른 창이 먼저 저장한 것이다 */
async function svConflict(){let cur=null;try{cur=await NET.get('saves/'+ME.uid)}catch(e){return false}
 return !!(cur&&Math.floor(+cur.sv||0)>svNum)}
/* 저장은 반드시 한 번에 하나씩만 보낸다.
   앞의 저장이 아직 서버에 가 있는 동안 또 보내면 둘 다 같은 번호를 달게 되고
   늦게 도착한 쪽이 거부당해서 최신 상태가 통째로 날아간다. 탭을 바꾸거나 창을 닫을 때
   바로 한 번 더 저장하기 때문에 하필 가장 중요한 마지막 상태가 이렇게 사라졌다.
   그래서 보내는 중이면 표시만 해두고(dirty) 끝난 뒤에 이어서 보낸다 */
function cloudFlush(){if(!ME||!cloudReady||locked)return;clearTimeout(cloudT);cloudT=null;
 if(flying){dirty=true;return}
 if(!(save.coins>=0))save.coins=0;if(save.coins>COINMAX)save.coins=COINMAX;
 const nv=svNum+1,body=JSON.parse(JSON.stringify(save));body.sv=nv;body.sid=mySid;flying=true;dirty=false;
 NET.set('saves/'+ME.uid,body).then(()=>{svNum=nv;saveErr=0;flying=false;if(dirty)cloudFlush()})
  .catch(async e=>{flying=false;
   if(await svConflict()){lockOut();return}
   /* 인터넷이 잠깐 끊긴 것일 수 있으니 조금 기다렸다가 세 번까지 다시 보낸다 */
   if(++saveErr<4){setTimeout(()=>{if(!locked)cloudFlush()},500*saveErr);return}
   try{banner('저장이 서버에서 거부됐다. 관리자에게 알려줘',2.5)}catch(x){}})}
/* 로그인 직후 내 접속 번호를 서버에 올려서 이 창이 주인이라고 알린다.
   먼저 켜져 있던 창은 이 값이 바뀌는 걸 보고 스스로 멈춘다 */
function claimSid(){mySid=newSid();locked=false;saveErr=0;flying=true;dirty=false;
 if(sidOff){try{sidOff()}catch(e){}sidOff=null}
 const nv=svNum+1,body=JSON.parse(JSON.stringify(save));body.sv=nv;body.sid=mySid;
 NET.set('saves/'+ME.uid,body).then(()=>{svNum=nv;flying=false;
  sidOff=NET.on('saves/'+ME.uid+'/sid',v=>{if(v&&mySid&&v!==mySid)lockOut()});
  if(dirty)cloudFlush()}).catch(async()=>{flying=false;if(await svConflict())lockOut()})}
saveHook=()=>{if(!ME||!cloudReady||locked)return;clearTimeout(cloudT);cloudT=setTimeout(cloudFlush,1200)};
addEventListener('visibilitychange',()=>{if(document.hidden)cloudFlush()});addEventListener('pagehide',cloudFlush);
const hasProgress=s=>s&&(s.coins!==10000||(s.own||[]).length>6||(s.own||[]).some(o=>o.lv>0||o.ev>0));
function useSave(s){const old=JSON.stringify(save);try{applySave(s)}catch(e){save=JSON.parse(old)}save.pend=null;if(!save.mk||!save.mk.length)save.mk=genMarket();diff=DIFF[save.dk];autoFill();try{localStorage.setItem('kn-save',JSON.stringify(save))}catch(e){}try{updRk()}catch(e){}show('home')}
async function onLogin(u){ME=u;cloudReady=false;$('accN').textContent=u.name+' 님';
 const ban=await NET.get('bans/'+u.uid).catch(()=>null);if(ban){banned();return}
 if(banOff)banOff();banOff=NET.on('bans/'+u.uid,v=>{if(v)banned()});
 NET.update('profiles/'+u.uid,{n:u.name,t:Date.now()}).catch(()=>{});
 let cs=null;try{cs=await NET.get('saves/'+u.uid)}catch(e){authEl.hidden=false;aMsg('기록을 불러오지 못했다. 인터넷 연결을 확인하고 다시 로그인해 줘');return}
 /* 처음 들어온 계정은 관리자가 승인해야 시작할 수 있다. 밴당한 사람이 계정을 새로 파서
    돌아오는 걸 막으려는 것이다. 이미 기록이 있는 사람은 그대로 통과한다 (규칙도 같은 조건) */
 if(!cs){const al=await NET.get('allow/'+u.uid).catch(()=>null);if(!al){pending(u);return}}
 authEl.hidden=true;
 if(cs){svNum=Math.max(0,Math.floor(+cs.sv||0));useSave(cs);cloudReady=true;claimSid();return}
 const local=null;
 if(hasProgress(local)){dlg(`<h3>처음 로그인했다</h3><p class="note">이 기기에 예전에 하던 기록이 있다 (코인 ${fmt(+local.coins||0)} 선수 ${(local.own||[]).length}명). 이 기록을 계정으로 가져올까?</p><button class="go" id="impY" data-g="close">가져오기</button><button class="ghost" id="impN" data-g="close">새로 시작</button>`);
  $('dlg').dataset.lock=1;const fin=yes=>{delete $('dlg').dataset.lock;useSave(yes?local:null);cloudReady=true;store()};$('impY').onclick=()=>fin(true);$('impN').onclick=()=>fin(false)}
 else{svNum=0;useSave(null);cloudReady=true;claimSid();store()}}
function banned(){cloudReady=false;authEl.hidden=false;authEl.querySelector('.ab').innerHTML='<h2>이용 정지</h2><p class="note">이 계정은 이용이 정지되었다. 게임 관리자에게 문의해 줘.</p>'}
/* 승인 대기 화면. 자기 계정 번호를 보여주고 관리자가 승인하면 알아서 넘어간다 */
function pending(u){cloudReady=false;authEl.hidden=false;
 authEl.querySelector('.ab').innerHTML=`<h2>승인 대기 중</h2><p class="note">새로 만든 계정은 관리자가 승인해야 게임을 할 수 있다. 아래 계정 번호를 관리자에게 보내 줘.</p>
  <p class="note">아이디 <b style="color:var(--lime)">${esc(u.name)}</b></p>
  <input id="pdU" class="nin" readonly value="${esc(u.uid)}" style="font-size:12px">
  <button class="go" id="pdC">계정 번호 복사</button>
  <p class="scw" style="color:var(--mut)">승인되면 이 화면이 저절로 넘어간다. 창을 열어 둔 채로 기다리면 된다.</p>
  <button class="ghost" id="pdO">로그아웃</button>`;
 $('pdC').onclick=()=>{try{const e=$('pdU');e.select();e.setSelectionRange(0,99);document.execCommand('copy');$('pdC').textContent='복사됐다'}catch(x){}};
 $('pdO').onclick=()=>{if(allowOff){try{allowOff()}catch(x){}allowOff=null}NET.auth.signOut()};
 if(allowOff){try{allowOff()}catch(x){}}
 allowOff=NET.on('allow/'+u.uid,v=>{if(v)location.reload()})}

/* 온라인에서는 저장 코드로 불러오기를 막는다 (숨긴 버튼을 개발자 도구로 되살려도 동작하지 않게) */
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-g],#bLoad,#bSave');if(!b)return;const g=b.dataset.g;if(b.id==='bLoad'||b.id==='bSave'||g==='sload'||g==='sapply'){e.stopImmediatePropagation();e.preventDefault()}},true);
try{$('bLoad').onclick=null;$('bSave').onclick=null}catch(e){}

/* ---------- 1대1 대전 로비 ---------- */
let room=null,offs=[];
const unsub=()=>{for(const f of offs)try{f()}catch(e){}offs=[]};
const myLine=()=>lineup().map(o=>o&&{id:o.id,lv:o.lv|0,ev:o.ev|0,sk:o.sk||null,nm:nm(CATM[o.id])});
$('bPvp').onclick=()=>{autoFill();if(missing().length){$('startWarn').hidden=false;$('startWarn').textContent='선발 6명을 먼저 채워야 대전을 할 수 있다';return}
 dlg(`<h3>온라인 1대1 대전</h3><p class="note">방을 만들고 방 코드를 친구에게 알려주거나 친구가 만든 방 코드로 들어간다. 각자 자기 선발 선수로 싸운다. 히든 이상 등급의 고유 스킬도 쓸 수 있다.</p>
  <p class="note">방을 만들 때 걸 코인을 정할 수 있다. 들어오는 친구가 수락하면 둘 다 그만큼 걸고 이긴 사람이 가져간다. 딴 코인에서 수수료 ${BETFEE*100}%를 뗀다. 비기면 돌려받고 중간에 나가면 진 걸로 친다. 내 코인 <b>${fmt(save.coins)}</b></p>
  <input id="pvBet" class="nin" inputmode="numeric" placeholder="걸 코인 (비우면 안 걸기)"><button class="go" id="pvMk">방 만들기</button><input id="pvCode" class="nin" inputmode="numeric" maxlength="4" placeholder="방 코드 4자리"><p class="scw er" id="pvMsg"></p><button class="go alt" id="pvJn">코드로 들어가기</button><button class="ghost" data-g="close">닫기</button>`);
 $('pvMk').onclick=pvCreate;$('pvJn').onclick=pvJoin};
async function pvCreate(){const m=$('pvMsg'),bv=$('pvBet').value.replace(/[^0-9]/g,''),bet=bv?parseInt(bv,10):0;
 if(bet>save.coins){m.textContent=`코인이 모자라다 (내 코인 ${fmt(save.coins)})`;return}$('pvMk').disabled=true;
 for(let k=0;k<8;k++){const code=String(1000+Math.floor(Math.random()*9000)),meta={h:ME.uid,hn:ME.name,hl:myLine(),st:'wait',t:Date.now(),bet};
  const r=await NET.tx('rooms/'+code+'/meta',cur=>cur&&Date.now()-(cur.t||0)<36e5?undefined:meta).catch(()=>({ok:false}));
  if(r.ok){room={code,role:'host',bet};NET.onDisc('rooms/'+code,null);waitDlg(code,bet);
   offs.push(NET.on('rooms/'+code+'/meta',v=>{if(!room||room.code!==code)return;if(v&&v.g&&v.gl&&v.st==='wait'&&!PVP){NET.update('rooms/'+code+'/meta',{st:'play'});pvpStart('host',code,Object.assign({},v,{h:ME.uid,hn:ME.name,hl:myLine(),bet:room.bet}))}}));return}}
 m.textContent='방을 만들지 못했다. 다시 시도해 줘';$('pvMk').disabled=false}
function waitDlg(code,bet){dlg(`<h3>방 코드 <span style="color:var(--lime);letter-spacing:4px">${code}</span></h3><p class="note">친구에게 이 코드를 알려줘. 친구가 들어오면 바로 경기가 시작된다.</p>${bet?`<p class="note">건 코인 <b style="color:var(--lime)">${fmt(bet)}</b> · 이기면 +${fmt(betNet(bet))} (수수료 ${fmt(bet-betNet(bet))} 코인 제외) 지면 -${fmt(bet)}</p>`:''}<p class="scw" style="color:var(--mut)">친구를 기다리는 중...</p><button class="ghost" id="pvCancel" data-g="close">방 없애기</button>`);
 $('dlg').dataset.lock=1;$('pvCancel').onclick=()=>{delete $('dlg').dataset.lock;unsub();NET.remove('rooms/'+code).catch(()=>{});NET.cancelDisc('rooms/'+code);room=null}}
async function pvJoin(){const m=$('pvMsg'),code=$('pvCode').value.trim();if(!/^\d{4}$/.test(code)){m.textContent='방 코드는 숫자 4자리다';return}
 $('pvJn').disabled=true;const meta=await NET.get('rooms/'+code+'/meta').catch(()=>null);$('pvJn').disabled=false;
 if(!meta||meta.st!=='wait'||Date.now()-(meta.t||0)>36e5){m.textContent='그 코드의 방이 없거나 이미 경기 중이다';return}if(meta.h===ME.uid){m.textContent='내가 만든 방이다. 다른 기기의 친구가 들어와야 한다';return}
 const bet=sanBet(meta.bet);if(bet>0){if(save.coins<bet){m.textContent=`이 방은 ${fmt(bet)} 코인을 걸어야 한다. 코인이 모자라다`;return}
  dlg(`<h3>코인 내기 방</h3><p class="note">${esc(okName(meta.hn)?meta.hn:'상대')}이(가) <b style="color:var(--lime)">${fmt(bet)}</b> 코인을 걸었다. 들어가면 나도 똑같이 건다. 이기면 +${fmt(betNet(bet))} (수수료 ${fmt(bet-betNet(bet))} 코인 제외) 지면 -${fmt(bet)} 비기면 돌려받는다.</p><button class="go" id="pvOk">수락하고 들어가기</button><button class="ghost" data-g="close">거절</button>`);
  $('pvOk').onclick=()=>pvEnter(code,meta);return}
 pvEnter(code,meta)}
async function pvEnter(code,meta){const cur=await NET.get('rooms/'+code+'/meta').catch(()=>null);if(cur&&sanBet(cur.bet)!==sanBet(meta.bet)){dlg('<h3>들어갈 수 없다</h3><p class="note">방장이 건 코인 금액을 바꿨다. 다시 확인하고 들어가 줘.</p><button class="ghost" data-g="close">닫기</button>');return}
 if(!cur||cur.st!=='wait'||cur.g){dlg('<h3>들어갈 수 없다</h3><p class="note">방이 사라졌거나 다른 사람이 먼저 들어갔다.</p><button class="ghost" data-g="close">닫기</button>');return}
 room={code,role:'guest',bet:sanBet(meta.bet)};await NET.update('rooms/'+code+'/meta',{g:ME.uid,gn:ME.name,gl:myLine()});NET.onDisc('rooms/'+code+'/meta/gq',1);
 dlg('<h3>방에 들어갔다</h3><p class="note">곧 경기가 시작된다...</p>');$('dlg').dataset.lock=1;
 offs.push(NET.on('rooms/'+code+'/meta',v=>{if(!room||room.code!==code)return;if(!v){pvGone();return}if(v.st==='play'&&!PVP&&v.hl&&v.gl)pvpStart('guest',code,Object.assign({},v,{g:ME.uid,gn:ME.name,gl:myLine(),bet:room.bet}));if(PVP&&PVP.role==='guest'){if(v.hq)pvGone();else if(v.st==='end')pvResult(v)}}))}

/* ---------- 대전 시작 ---------- */
function pvpStart(role,code,meta){meta=sanMeta(meta);delete $('dlg').dataset.lock;$('dlg').hidden=true;autoFill();
 PVP={role,code,hn:meta.hn,gn:meta.gn,gl:meta.gl,hl:meta.hl,in:{},last:{sh:0,su:0,sc:0,ps:0,th:0,hs:0,ac:0,bd:0},cnt:{sh:0,su:0,sc:0,ps:0,th:0,hs:0,ac:0,bd:0},cg:0,buf:[],sendT:0,lastIn:'',bn:-1,sc:[0,0],owner:-1,done:false,rc:null,pr:null,prP:null,bo:null,gp:[],lr:null,pd:PVDELAY};
 PVP.bet=meta.bet;if(PVP.bet){save.coins=Math.max(0,save.coins-PVP.bet);save.pvb=PVP.bet;store();coinsUI();cloudFlush()}
 au();crowdOn();gmOn();SFX.whistle(.5);diff=DIFF.hard;tnM=null;mEnd=MATCH;oppN=meta.gn;demo=false;score=[0,0];clock=0;lastClk='';spx=null;shake=0;spCd=0;rfCd=0;rf=null;acc=null;gHits=0;gBroken=false;rp=null;accCd=0;
 testLine=role==='guest'?meta.hl.map(o=>o&&{id:o.id,lv:o.lv,ev:o.ev,sk:o.sk}):null;
 show('game');$('myN').textContent=meta.hn+(role==='host'?' (나)':'');$('oppN').textContent=meta.gn+(role==='guest'?' (나)':'');
 {const own=(role==='host'?meta.hl:meta.gl).filter(Boolean),tr=o=>CATM[o.id].tier;$('bAcc').hidden=!own.some(o=>tr(o)==='mystery');$('bSp').hidden=!own.some(o=>tr(o)==='hidden'&&o.id!=='pyj');$('bBind').hidden=!own.some(o=>o.id==='dh');for(const id of ['bAcc','bSp','bBind'])$(id).disabled=false}
 mk();players.filter(q=>q.t===0).forEach((q,i)=>{const o=meta.hl[i];if(o)q.hn=o.nm});players.filter(q=>q.t===1).forEach((q,i)=>{const o=meta.gl[i];if(o)q.hlv=o.lv});kickoff(0);state='play';ov.hidden=true;banner(PVP.bet?`킥오프 · ${fmt(PVP.bet)} 코인 내기`:'킥오프',PVP.bet?1.6:1);hud();
 if(role==='host'){offs.push(NET.on('rooms/'+code+'/i',v=>{if(v&&PVP)PVP.in=v}));
  offs.push(NET.on('rooms/'+code+'/meta/gq',v=>{if(v&&PVP&&!PVP.done&&state!=='end'){banner(PVP.gn+' 나감',1.5);pvpEnd(true)}}))}
 else{human=null;offs.push(NET.on('rooms/'+code+'/s',v=>{if(!v||!PVP)return;const B=PVP.buf,lt=B.length?B[B.length-1].s.ts:-1;if(!(+v.ts>lt))return;const nr=performance.now();if(PVP.lr!=null){PVP.gp.push(nr-PVP.lr);if(PVP.gp.length>PVDWIN)PVP.gp.shift()}PVP.lr=nr;B.push({r:nr,s:v});if(B.length>24)B.shift()}))}}

/* ---------- 호스트: 상태 보내기 / 게스트: 입력 보내기와 화면 맞추기 ---------- */
const r1=v=>Math.round(v*10)/10,idx=p=>p?players.indexOf(p):-1;
/* 스킬 연출 상태도 같이 보낸다: 선수와 공은 번호로 바꾸고 시각은 경과 시간으로 바꾼다 */
const FXK=['spx','rf','acc','bind','rw','rwOut','ttMsg'],fxGet=k=>({spx,rf,acc,bind,rw,rwOut,ttMsg})[k];
/* 연출용 입자와 궤적은 보내지 않는다. 최주원 특별슛만 해도 입자가 수백 개라
   1초에 15번씩 보내면 참가자 쪽 화면이 통째로 멈춘다. 보기용일 뿐이라
   받는 쪽에서 똑같은 방식으로 직접 만들어 쓴다 */
const FXSKIP=['h','fx','orb','pc','sk','sp','_bst'];
function fxEnc(v,d){if(v===null||v===undefined)return null;if(typeof v==='number')return Math.round(v*100)/100;if(typeof v!=='object')return v;if(d>6)return null;const pi=players.indexOf(v);if(pi>=0)return{'@':pi};if(v===ball)return{'@b':1};
 if(Array.isArray(v))return v.map(x=>fxEnc(x,d+1));const o={};for(const k in v){if(FXSKIP.includes(k))continue;if(k==='t0'){o._age=Math.round(performance.now()-v.t0);continue}o[k]=fxEnc(v[k],d+1)}return o}
function fxDec(v,prev){if(v===null||typeof v!=='object')return v;if(v['@']!==undefined)return players[v['@']]||null;if(v['@b'])return ball;if(Array.isArray(v))return v.map(x=>fxDec(x));const o={};for(const k in v){if(k==='_age'){o.t0=performance.now()-v._age;continue}o[k]=fxDec(v[k])}
 if(prev&&typeof prev==='object'){for(const k of FXSKIP)if(prev[k]!==undefined&&o[k]===undefined)o[k]=prev[k]}return o}
function fxSnap(){const f={};for(const k of FXK){const v=fxGet(k);if(v)f[k]=fxEnc(v,0)}return f}
/* 보간 지연. 받은 상태를 얼마나 과거로 그릴지다. 이 시간보다 오래 스냅샷이 끊기면
   그려줄 게 없어서 화면이 그 자리에 얼어붙는다 (실측: 110 고정이면 20초에 23번 멈췄다).
   그래서 고정값이 아니라 최근 도착 간격의 최대값에 맞춰 올린다. PVDELAY 는 이제 최소값이다.
   측정값(1대1 실제 통신 20초): 도착 간격 중간값 67ms 95% 119ms 최대 247ms.
   110 고정 = 23번 멈춤 합계 517ms / 적응형 = 2번 합계 27ms 평균 지연 215ms.
   올리면 상대와 내 것이 아닌 공이 더 과거로 보인다. 내 선수는 예측이라 조작은 그대로 즉각적이다 */
const PVDELAY=200,PVDMAX=400,PVDWIN=90,PFL=L+6,PFR=R-6,PFT=T+6,PFB=B-6;
function snap(){const a=[];for(const p of players)a.push(r1(p.x),r1(p.y),r1(p.fx),r1(p.fy),r1(p.ph%100),r1(p.st),p.dash>0?1:0,p.dv?1:0,p.down>0?1:0,p.zz?1:0);
 return{ts:Math.round(performance.now()),st:state,c:r1(clock),sc:score,b:[r1(ball.x),r1(ball.y),r1(ball.vx),r1(ball.vy),r1(ball.rot||0),Math.round((ball.cv||0)*100)/100,idx(ball.owner)],p:a,h1:idx(human),h2:idx(human2),bt:bannerTxt,bm:bannerMax,bn:bannerSeq,tt:ttStack,fx:fxSnap(),sk:r1(shake),gh:gHits,gb:gBroken?1:0}}
pvpSend=k=>{if(!PVP)return;PVP.cnt[k]++;PVP.sendT=Math.min(PVP.sendT,.9)}
pvpHook=dt=>{if(!PVP||!room)return;const P=PVP;
 if(P.role==='host'){P.sendT-=dt;if(P.sendT<=0){P.sendT=1/15;NET.set('rooms/'+P.code+'/s',snap()).catch(()=>{})}return}
 /* 게스트 입력 */
 let ix=(keys.r?1:0)-(keys.l?1:0)+joy.x,iy=(keys.d?1:0)-(keys.u?1:0)+joy.y;const I={ix:r1(ix),iy:r1(iy),run:(keys.run||runArm)?1:0,auto:autoDef()?1:0,cg:r1(P.cg||charge),...P.cnt},js=JSON.stringify(I);
 P.sendT-=dt;if(js!==P.lastIn&&P.sendT<=.95||P.sendT<=0){P.lastIn=js;P.sendT=1;NET.set('rooms/'+P.code+'/i',I).catch(()=>{})}
 if(charging)charge=Math.min(1,charge+dt*1.3);
 /* 받은 상태를 조금 늦게 보간해서 그린다.
    기준은 스냅샷이 도착한 시각이 아니라 방장이 찍어 보낸 시각(ts)이다. 파이어베이스는 게임용 통신이
    아니라서 스냅샷이 몰려 왔다가 한참 끊긴다 (실측: 흔들림 평균 26ms 최대 161ms 도착간격 최대 229ms).
    도착 시각으로 그리면 그 흔들림이 그대로 화면 떨림이 된다.
    그려줄 시각(rc)은 실제 시간만큼 꾸준히 흐르게 두고 (가장 새 스냅샷 - PVDELAY) 쪽으로 살살 당긴다.
    그래서 스냅샷이 늦게 와도 튀지 않고 가장 새 것에서 잠깐 멈춰 기다린다 */
 const B=P.buf;if(!B.length)return;const nwT=B[B.length-1].s.ts,owT=B[0].s.ts;
 /* 지연을 최근 도착 간격의 최대값 + 20ms 로 맞춘다. 끊김이 심해지면 빨리 올리고 (dt*8)
    좋아지면 천천히 내린다 (dt*1.2). 천천히 내려야 다시 끊길 때 또 멈추지 않는다 */
 let wd=PVDELAY;
 if(P.gp.length>=8){let mx=0;for(let i=0;i<P.gp.length;i++)if(P.gp[i]>mx)mx=P.gp[i];wd=clamp(mx+20,PVDELAY,PVDMAX)}
 P.pd+=(wd-P.pd)*Math.min(1,dt*(wd>P.pd?8:1.2));
 if(P.rc==null||P.rc<owT-700||P.rc>nwT+700)P.rc=nwT-P.pd;
 /* 그려줄 시각은 절대 뒤로 가지 않게 막는다. 뒤로 가면 화면이 되감긴 것처럼 보인다 */
 else{const pv=P.rc;P.rc+=dt*1000;P.rc+=(nwT-P.pd-P.rc)*Math.min(1,dt*2);if(P.rc<pv)P.rc=pv;if(P.rc>nwT)P.rc=nwT;if(P.rc<owT)P.rc=owT}
 const rt=P.rc;let a=B[B.length-1],b=a;
 for(let i=0;i<B.length-1;i++)if(B[i].s.ts<=rt&&B[i+1].s.ts>=rt){a=B[i];b=B[i+1];break}
 const k=b.s.ts>a.s.ts?clamp((rt-a.s.ts)/(b.s.ts-a.s.ts),0,1):1,S=b.s,SA=a.s,L2=(x,y)=>x+(y-x)*k;
 for(let i=0;i<players.length;i++){const p=players[i],o=i*10;if(!S.p||S.p.length<o+10)continue;p.x=L2(SA.p[o],S.p[o]);p.y=L2(SA.p[o+1],S.p[o+1]);p.fx=S.p[o+2];p.fy=S.p[o+3];p.ph=S.p[o+4];p.st=S.p[o+5];p.dash=S.p[o+6]?.1:0;p.dv=S.p[o+7]?1:0;p.down=S.p[o+8]?.1:0;p.zz=!!S.p[o+9];p.rested=p.rested||p.zz}
 ball.x=L2(SA.b[0],S.b[0]);ball.y=L2(SA.b[1],S.b[1]);ball.vx=S.b[2];ball.vy=S.b[3];ball.rot=S.b[4];ball.cv=S.b[5];
 const ow=players[S.b[6]]||null;if(ow!==ball.owner){const was=ball.owner;if(was&&ow&&was.t!==ow.t)SFX.tackle();else if(was&&!ow&&Math.hypot(ball.vx,ball.vy)>200)sKick(Math.hypot(ball.vx,ball.vy),was.t);ball.owner=ow}
 human=players[S.h2]||null;state=S.st==='end'?'end':S.st;clock=S.c;ttStack=S.tt||[0,0];
 if(S.sc[0]!==P.sc[0]||S.sc[1]!==P.sc[1]){const t=S.sc[0]!==P.sc[0]?0:1;P.sc=[S.sc[0],S.sc[1]];score=[S.sc[0],S.sc[1]];SFX.goal(t)}
 if(S.bn!==P.bn){P.bn=S.bn;banner(S.bt,S.bm||1.5)}if(bannerT>0)bannerT-=dt;
 if(S.ts!==P.fxR){P.fxR=S.ts;const F=S.fx||{},was={spx,rf,acc,bind,rw};
  spx=F.spx?fxDec(F.spx,spx):null;rf=F.rf?fxDec(F.rf,rf):null;acc=F.acc?fxDec(F.acc,acc):null;bind=F.bind?fxDec(F.bind,bind):null;rw=F.rw?fxDec(F.rw,rw):null;rwOut=F.rwOut?fxDec(F.rwOut,rwOut):null;ttMsg=F.ttMsg?fxDec(F.ttMsg,ttMsg):null;
  shake=S.sk||0;gHits=S.gh||0;gBroken=!!S.gb;
  try{if(spx&&!was.spx)SFX.freeze();if(rf&&!was.rf)SFX.think();if(acc&&!was.acc){SFX.bass();SFX.choir()}if(rw&&!was.rw)rwSnd()}catch(e){}}
 else{for(const o of [spx,rf,bind,rw])if(o&&typeof o.t==='number')o.t+=dt;if(acc&&typeof acc.t==='number')acc.t+=dt}
 /* 입자는 받지 않으므로 여기서 만들고 여기서 움직인다 (보기용이라 호스트와 달라도 된다) */
 if(spx){if(!spx.orb)spx.orb=spOrb();if(!spx.pc){spx.pc=[];spx.sk=[]}
  if(spx.hit&&!spx._bst){spx._bst=1;spBurst(spx)}
  if(spx.hit)spParts(spx,dt)}
 if(rwOut&&!rwOut.sp)rwOut.sp=rwSp();
 if(acc&&acc.phase==='intro'){try{if(acc.t>=1.95&&!P.ast){P.ast=1;SFX.sting();msBoom()}if(acc.t>=2.05&&!P.avo){P.avo=1;msVoice()}}catch(e){}}else{P.ast=P.avo=0}
 /* 내 선수는 내 입력으로 먼저 움직이고 서버가 준 위치로 천천히 당겨온다 (예측).
    이게 없으면 키를 눌러도 입력이 방장에 갔다가 (실측 한쪽 지연 중간값 91ms) 결과가 돌아오고
    보간 지연까지 더해져서 0.3초쯤 뒤에 움직인다. 참가자가 렉이라고 느끼는 주된 이유가 이거다.
    연출 중이거나 쓰러졌거나 묶인 동안은 예측을 끄고 서버 위치를 그대로 쓴다 */
 const me=human;
 if(me&&state==='play'&&!spx&&!rf&&!rw&&!bind&&!acc&&!(me.down>0)){
  if(!P.pr||P.prP!==me){P.pr={x:me.x,y:me.y};P.prP=me}
  else{me.x=P.pr.x;me.y=P.pr.y;
   let nx=ix,ny=iy,nm=Math.hypot(nx,ny);if(nm>1){nx/=nm;ny/=nm;nm=1}
   humanUpd(me,dt,nx,ny,nm,{auto:autoDef(),run:!!(keys.run||runArm),chg:charging});
   P.pr.x=clamp(me.x+me.vx*dt,PFL,PFR);P.pr.y=clamp(me.y+me.vy*dt,PFT,PFB);
   /* 맞춰볼 기준은 가장 새로 받은 스냅샷이다. 화면에 그리는 보간 위치는 그보다 110ms 더 과거라
      그걸 기준으로 당기면 질주 속도가 깎인다 (실측 179/185 대 185/185).
      선수를 바꾼 직후라 번호가 다르면 건드리지 않는다.
      지연 때문에 생기는 작은 차이는 그냥 두고 많이 벌어졌을 때만 당겨온다.
      완전히 어긋났으면 바로 맞춘다 (태클 충돌 속박 같은 경우) */
   const NS=B[B.length-1].s,io=NS.h2===S.h2?S.h2*10:-1;
   if(io>=0&&NS.p&&NS.p.length>io+1){const ex=NS.p[io]-P.pr.x,ey=NS.p[io+1]-P.pr.y,er=Math.hypot(ex,ey);
    if(er>110){P.pr.x=NS.p[io];P.pr.y=NS.p[io+1]}
    else if(er>25){const kk=Math.min(1,dt*6);P.pr.x+=ex*kk;P.pr.y+=ey*kk}}
   me.x=P.pr.x;me.y=P.pr.y}}
 else{P.pr=null;P.prP=null}
 /* 내가 공을 가지고 있으면 공도 내 예측 위치에 붙여서 그린다.
    내 선수는 예측이라 '지금'인데 공은 보간 때문에 0.2초쯤 과거라서, 안 붙이면 드리블할 때
    공이 선수한테서 한참 뒤에 끌려온다. 붙이는 식은 방장 쪽과 같다 (owner 위치 + 바라보는 방향 x 14).
    공을 잃는 순간 공이 툭 튀지 않게 그 차이를 서서히 0으로 줄인다 (절반 0.13초 완전히 0.7초).
    dt*5 로 줄이면 한 프레임에 더해지는 이동이 최대 3.1px 인데 정상 이동량과 같아서 눈에 안 띈다 */
 if(me&&P.pr&&ball.owner===me)P.bo={x:me.x+me.fx*14-ball.x,y:me.y+me.fy*14-ball.y};
 else if(P.bo){const f=Math.max(0,1-dt*5);P.bo.x*=f;P.bo.y*=f;if(Math.hypot(P.bo.x,P.bo.y)<1)P.bo=null}
 if(P.bo){ball.x+=P.bo.x;ball.y+=P.bo.y}
 hud()};

/* ---------- 경기 끝 / 나가기 ---------- */
pvpEnd=why=>{const quit=why===true,brk=why==='brk';const P=PVP;if(!P||P.done)return;P.done=true;state='end';crowdOff();gmOff();SFX.end();
 NET.set('rooms/'+P.code+'/s',snap()).catch(()=>{});NET.update('rooms/'+P.code+'/meta',{st:'end',r:[score[0],score[1]],q:quit?1:0,brk:brk?1:0}).catch(()=>{});NET.cancelDisc('rooms/'+P.code);
 pvRecord(score[0]>score[1]||quit||brk?'w':score[0]<score[1]?'l':'d');resultCard(score[0],score[1],quit?P.gn+'이(가) 나가서 승리':brk?'골대 파괴 승리':'')}
function pvResult(v){const P=PVP;if(!P||P.done)return;P.done=true;state='end';crowdOff();gmOff();SFX.end();const r=v.r||[0,0];score=[r[0],r[1]];hud();
 pvRecord(v.q||v.brk?'l':r[1]>r[0]?'w':r[1]<r[0]?'l':'d');resultCard(r[0],r[1],v.q?'내가 나가서 패배':v.brk?'상대가 골대를 부숴서 패배':'')}
function pvGone(){const P=PVP;if(!P||P.done)return;P.done=true;state='end';crowdOff();gmOff();pvRecord('w');resultCard(null,null,P.hn+'이(가) 나가서 승리')}
function resultCard(a,b,why){const P=PVP,me=P.role==='host'?0:1,my=me?b:a,op=me?a:b,res=why?(why.includes('승리')?'승리!':'패배'):my>op?'승리!':my<op?'패배':'무승부';
 card(`<h2>${res}</h2><p>${P.hn} vs ${P.gn} 온라인 대전</p>${a!=null?`<div class="big">${a} : ${b}</div>`:''}${why?`<p>${why}</p>`:''}${P.betTxt?`<div class="rw" style="color:${P.betTxt.includes('패배')?'#ff8a7a':'var(--lime)'}">${P.betTxt}</div>`:''}<div class="rw" id="pvRec">전적 불러오는 중...</div><button class="go" data-a="home">홈으로</button>`);
 setTimeout(()=>NET.get('profiles/'+ME.uid+'/pvp').then(r=>{r=r||{};const e=$('pvRec');if(e)e.textContent=`내 전적 ${r.w||0}승 ${r.d||0}무 ${r.l||0}패`}).catch(()=>{}),900)}
const betNet=b=>Math.round(b*(1-BETFEE)/10)*10;
function pvRecord(k){const P=PVP;if(P&&P.bet&&!P.paid){P.paid=1;const g=k==='w'?P.bet+betNet(P.bet):k==='d'?P.bet:0;if(g){save.coins+=g;coinsUI()}delete save.pvb;store();cloudFlush();P.betTxt=k==='w'?`내기 승리 +${fmt(betNet(P.bet))} 코인 (수수료 ${fmt(P.bet-betNet(P.bet))} 코인 제외)`:k==='d'?`무승부라 건 ${fmt(P.bet)} 코인 돌려받음`:`내기 패배 -${fmt(P.bet)} 코인`}
 if(!ME)return;NET.tx('profiles/'+ME.uid+'/pvp/'+k,v=>(v||0)+1).catch(()=>{})}
pvpQuit=()=>{if(!PVP||PVP.done){show('home');return}dlg(`<h3>대전에서 나갈까?</h3><p class="note">지금 나가면 패배로 기록된다.</p><button class="go" id="pvQ" data-g="close">나가기</button><button class="ghost" data-g="close">계속하기</button>`);
 $('pvQ').onclick=()=>{const P=PVP;if(!P)return;if(P.role==='host'){P.done=true;NET.update('rooms/'+P.code+'/meta',{st:'end',r:[score[0],score[1]],hq:1}).catch(()=>{});pvRecord('l')}else{NET.update('rooms/'+P.code+'/meta',{gq:1}).catch(()=>{});P.done=true;pvRecord('l')}show('home')}};
pvpLeave=()=>{const P=PVP;unsub();if(P){if(P.role==='host')setTimeout(()=>NET.remove('rooms/'+P.code).catch(()=>{}),4000);NET.cancelDisc(P.role==='host'?'rooms/'+P.code:'rooms/'+P.code+'/meta/gq')}
 PVP=null;room=null;human2=null;testLine=null;$('myN').textContent='블루 웨이브';$('oppN').textContent='레드 폭스'};

/* ---------- 시작 ---------- */
if(MOCK)window.__kn={get players(){return players},get ball(){return ball},get human2(){return human2},set human2(v){human2=v},get human(){return human},get PVP(){return PVP},get state(){return state},get score(){return score},get acc(){return acc},get spx(){return spx},get rf(){return rf},get save(){return save},set clock(v){clock=v}};
authEl.hidden=false;
try{NET=MOCK?netMock():netFirebase();NET.auth.onChange(u=>{if(u)onLogin(u);else{ME=null;cloudReady=false;if(banOff){banOff();banOff=null}authEl.hidden=false}})}
catch(e){aMsg('서버에 연결하지 못했다 ('+e.message+')')}

