/* 킥오프 나이트 · 키보드와 터치 조작
   키 매핑 · 조이스틱과 버튼 · 버튼 위치 편집 모드 · 가로 화면과 전체 화면 */
const K={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',KeyD:'shoot',KeyS:'pass',KeyZ:'curve',Space:'auto',KeyW:'thru',KeyF:'fkey'};
addEventListener('keydown',e=>{if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;if(rkWait){e.preventDefault();setRunKey(e.code);return}if(e.code==='Escape'&&!$('rl').hidden&&!rlBusy){$('rl').hidden=true;return}if(e.code==='KeyP'||e.code==='Escape'){pause();return}
 if(view!=='game')return;if(e.code==='KeyQ'&&!demo&&(PVP&&PVP.role==='guest'||players.some(q=>q.t===0&&q.oid==='dh'))){e.preventDefault();if(!e.repeat)tryBind(0);return}if(e.code==='KeyA'&&(tierOf(human)==='mystery'||PVP&&PVP.role==='guest')&&!demo){e.preventDefault();if(!e.repeat)tryAccel();return}const a=e.code===runKey()?'run':K[e.code];if(!a)return;e.preventDefault();if(e.repeat)return;keys[a]=true;if(a==='shoot'){if(keys.fkey&&tryHidden())return;shootDown()}if(a==='fkey'&&keys.shoot)tryHidden();if(a==='pass')passPress();if(a==='thru')throughPress()});
addEventListener('keyup',e=>{const a=e.code===runKey()?'run':K[e.code];if(!a)return;keys[a]=false;if(a==='shoot')shootUp()});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;charging=false});

const jEl=$('joy'),knob=$('knob');let jid=null;
function jmove(e){const r=jEl.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const d=Math.hypot(dx,dy),mx=Math.max(30,jEl.clientWidth*.34);if(d>mx){dx=dx/d*mx;dy=dy/d*mx}
 knob.style.transform=`translate(${dx}px,${dy}px)`;joy.x=dx/mx;joy.y=dy/mx}
jEl.addEventListener('pointerdown',e=>{e.preventDefault();jid=e.pointerId;jEl.setPointerCapture(jid);jmove(e)});
jEl.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e)});
const jend=e=>{if(e.pointerId!==jid)return;jid=null;joy.x=joy.y=0;knob.style.transform=''};
jEl.addEventListener('pointerup',jend);jEl.addEventListener('pointercancel',jend);
function hold(el,down,up){el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('hit');down()});
 const u=()=>{el.classList.remove('hit');up&&up()};el.addEventListener('pointerup',u);el.addEventListener('pointercancel',u)}
hold($('bShoot'),shootDown,shootUp);hold($('bPass'),passPress);hold($('bThru'),throughPress);hold($('bAcc'),tryAccel);hold($('bSp'),tryHidden);hold($('bBind'),()=>tryBind(0));hold($('bAuto'),()=>{autoArm=!autoArm;$('bAuto').classList.toggle('arm',autoArm)});hold($('bCurve'),()=>{curveArm=!curveArm;$('bCurve').classList.toggle('arm',curveArm)});hold($('bRun'),()=>{runArm=!runArm;$('bRun').classList.toggle('arm',runArm)});
$('pad').addEventListener('contextmenu',e=>e.preventDefault());
/* 터치 조작: 큰 조이스틱과 버튼을 화면 모서리에 띄우고 편집 모드에서 위치와 크기를 바꾼다 (이 기기에만 저장) */
const TOUCH=matchMedia('(hover:none) and (pointer:coarse)').matches;
const PADK=['joy','bShoot','bPass','bThru','bRun','bCurve','bAuto','bSp','bAcc','bBind'];
const PADW={bShoot:[-90,-92,1.5],bPass:[-200,-52,1],bRun:[-200,-150,1],bThru:[-298,-52,1],bCurve:[-298,-150,1],bAuto:[-392,-52,.85],bSp:[-392,-150,.85],bAcc:[-480,-150,.85],bBind:[-480,-52,.85]};
const PADN={bShoot:[-80,-80,1.5],bPass:[-200,-48,1],bThru:[-200,-146,1],bRun:[-80,-196,1],bCurve:[-200,-244,1],bAuto:[-80,-292,.85],bSp:[-200,-336,.85],bAcc:[-80,-380,.85],bBind:[-200,-424,.85]};
let PAD={js:1,bs:1,op:.9,fl:0,fit:0,pos:{w:{},n:{}}},padW=0,padVh=0,padEdit=false,padMode='w',padHome={},padLbl='',pdrag=null;
try{const q=JSON.parse(localStorage.getItem('kn-pad')||'null');if(q&&typeof q==='object'){PAD.js=clamp(+q.js||1,.6,1.6);PAD.bs=clamp(+q.bs||1,.6,1.6);PAD.op=clamp(+q.op||.9,.3,1);PAD.fl=q.fl?1:0;PAD.fit=q.fit?1:0;for(const m of ['w','n'])if(q.pos&&q.pos[m]&&typeof q.pos[m]==='object')for(const k of PADK){const v=q.pos[m][k];if(Array.isArray(v)&&v.length===2&&v.every(x=>isFinite(+x)))PAD.pos[m][k]=[clamp(+v[0],0,1),clamp(+v[1],0,1)]}}}catch(e){}
function padSave(){try{localStorage.setItem('kn-pad',JSON.stringify(PAD))}catch(e){}}
function padDims(){const vw=innerWidth,vh=innerHeight,mn=Math.min(vw,vh),nar=vw<600&&vh>vw;padMode=nar?'n':'w';
 return{vw,vh,nar,J:(nar?Math.min(150,vw*.38):clamp(mn*.26,170,250))*PAD.js,B:(nar?clamp(vw*.15,52,64):clamp(mn*.105,64,96))*PAD.bs,m:Math.max(16,mn*.025)}}
function padPlace(el,cx,cy,sz){el.style.width=el.style.height=sz+'px';el.style.left=(cx-sz/2)+'px';el.style.top=(cy-sz/2)+'px'}
function layoutPad(){const d=padDims(),T=d.nar?PADN:PADW,s=d.B/80,cp=PAD.pos[padMode];$('pad').style.setProperty('--po',PAD.op);
 const fit=(x,y,r)=>[clamp(x,r,d.vw-r),clamp(y,r,d.vh-r)];
 const jc=fit(...(cp.joy?[cp.joy[0]*d.vw,cp.joy[1]*d.vh]:[d.m+d.J/2,d.vh-d.m-d.J/2]),d.J/2);padHome.joy=jc;if(jid==null)padPlace(jEl,jc[0],jc[1],d.J);
 for(const k in T){const[dx,dy,f]=T[k],sz=d.B*f,c=fit(...(cp[k]?[cp[k][0]*d.vw,cp[k][1]*d.vh]:[d.vw-d.m+dx*s,d.vh-d.m+dy*s]),sz/2),el=$(k);padPlace(el,c[0],c[1],sz);el.style.fontSize=Math.round(sz*(f>1.2?.2:.21))+'px'}
 padFit(d)}
/* 가로 화면 터치 경기에서는 경기장을 아래 조작 영역 위에 딱 맞게 줄여서 버튼이 경기장을 가리지 않게 한다 */
function padFit(d){const wr=document.querySelector('.wrap'),on=view==='game'&&TOUCH&&!d.nar;document.body.classList.toggle('tg',on);wr.style.maxWidth='';if(!on)return;
 if(innerWidth!==padW){padW=innerWidth;padVh=innerHeight}else padVh=Math.max(padVh,innerHeight);
 const band=PAD.fit?Math.max(d.B*2.45+d.m,d.J+d.m*2-36):0,cs=getComputedStyle(wr),px=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),top=cv.getBoundingClientRect().top+scrollY,av=padVh-band-top-6;
 if(av>220)wr.style.maxWidth=Math.min(1100,Math.floor(av*1240/770+px))+'px'}
addEventListener('resize',layoutPad);addEventListener('orientationchange',()=>setTimeout(layoutPad,250));
/* 자유 조이스틱: 화면 왼쪽 아래 아무 데나 누르면 그 자리에 조이스틱이 생긴다 */
const jzEl=$('jz');
jzEl.addEventListener('pointerdown',e=>{if(padEdit)return;e.preventDefault();padPlace(jEl,e.clientX,e.clientY,jEl.clientWidth);jid=e.pointerId;jzEl.setPointerCapture(jid);jmove(e)});
jzEl.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e)});
const jzEnd=e=>{if(e.pointerId!==jid)return;jid=null;joy.x=joy.y=0;knob.style.transform='';const h=padHome.joy;if(h)padPlace(jEl,h[0],h[1],jEl.clientWidth)};
jzEl.addEventListener('pointerup',jzEnd);jzEl.addEventListener('pointercancel',jzEnd);
/* 수비 때는 슛 버튼이 태클 버튼으로 바뀐다 카드가 떠 있으면 버튼을 흐리게 하고 눌리지 않게 한다 */
function padTick(){if(view!=='game'||padEdit)return;const off=!ov.hidden;$('pad').classList.toggle('off',off);jzEl.classList.toggle('on',!!PAD.fl&&!off);
 const tk=!!(human&&ball&&ball.owner!==human&&state==='play'),l=tk?'태클':'슛';if(l!==padLbl){padLbl=l;const b=$('bShoot');b.textContent=l;b.classList.toggle('tk',tk);const ps=$('bPass');ps.innerHTML=tk?'선수<br>바꾸기':'패스';ps.classList.toggle('sw',tk)}}
/* 편집 모드 */
function padEditOpen(){padEdit=true;const pd=$('pad');pd.hidden=false;pd.classList.add('edit');pd.classList.remove('off');jzEl.classList.remove('on');layoutPad();$('padEd').hidden=false;$('padEd').classList.remove('min');padEdUI()}
function padEdUI(){const pc=v=>Math.round(v*100)+'%';$('padEd').innerHTML=`<h4>조작 편집<button data-pe="min">패널 접기</button></h4><div class="bd"><p>조이스틱과 버튼을 끌어서 원하는 자리에 놓는다. 이 기기에만 저장된다.</p>
 <label>조이스틱 크기<input type="range" min="60" max="160" step="5" value="${Math.round(PAD.js*100)}" data-p="js"><b>${pc(PAD.js)}</b></label>
 <label>버튼 크기<input type="range" min="60" max="160" step="5" value="${Math.round(PAD.bs*100)}" data-p="bs"><b>${pc(PAD.bs)}</b></label>
 <label>진하기<input type="range" min="30" max="100" step="5" value="${Math.round(PAD.op*100)}" data-p="op"><b>${pc(PAD.op)}</b></label>
 <label class="ck"><input type="checkbox" data-p="fl" ${PAD.fl?'checked':''}>자유 조이스틱 (화면 왼쪽 아래 아무 데나 누르면 그 자리에 생긴다)</label>
 <label class="ck"><input type="checkbox" data-p="fit" ${PAD.fit?'checked':''}>버튼이 경기장을 가리지 않게 경기장 줄이기 (끄면 경기장이 크게 나온다)</label></div>
 <div class="row"><button class="ghost" data-pe="reset">기본 배치로</button><button class="go" data-pe="done">완료</button></div>`}
$('padEd').addEventListener('input',e=>{const t=e.target,k=t.dataset.p;if(!k)return;if(k==='fl'||k==='fit')PAD[k]=t.checked?1:0;else{PAD[k]=+t.value/100;const b=t.parentNode.querySelector('b');if(b)b.textContent=t.value+'%'}layoutPad();padSave()});
$('padEd').addEventListener('click',e=>{const b=e.target.closest('[data-pe]');if(!b)return;const a=b.dataset.pe;
 if(a==='min'){const m=$('padEd').classList.toggle('min');b.textContent=m?'패널 펴기':'패널 접기'}
 else if(a==='reset'){PAD.js=1;PAD.bs=1;PAD.op=.9;PAD.pos[padMode]={};layoutPad();padSave();padEdUI()}
 else if(a==='done'){padSave();padEdit=false;const pd=$('pad');pd.classList.remove('edit');$('padEd').hidden=true;pd.hidden=view!=='game';padLbl='';layoutPad()}});
const pdEl=$('pad');
pdEl.addEventListener('pointerdown',e=>{if(!padEdit)return;e.stopPropagation();e.preventDefault();const el=e.target.closest('.joy,.btns button');if(!el)return;const r=el.getBoundingClientRect();pdrag={el,id:e.pointerId,ox:e.clientX-(r.left+r.width/2),oy:e.clientY-(r.top+r.height/2)};try{pdEl.setPointerCapture(e.pointerId)}catch(_){}},true);
pdEl.addEventListener('pointermove',e=>{if(!pdrag||e.pointerId!==pdrag.id)return;e.stopPropagation();const el=pdrag.el,w=el.offsetWidth,cx=clamp(e.clientX-pdrag.ox,w/2,innerWidth-w/2),cy=clamp(e.clientY-pdrag.oy,w/2,innerHeight-w/2);padPlace(el,cx,cy,w);PAD.pos[padMode][el.id]=[cx/innerWidth,cy/innerHeight]},true);
const pdEnd=e=>{if(pdrag&&e.pointerId===pdrag.id){pdrag=null;padSave()}};pdEl.addEventListener('pointerup',pdEnd,true);pdEl.addEventListener('pointercancel',pdEnd,true);
$('bPadEd').onclick=padEditOpen;$('bPz').onclick=pause;
/* 전체 화면: 브라우저가 허락하면 주소창과 위쪽 막대를 없애서 경기장을 크게 본다 */
{const fsOK=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),fb=$('bFs'),fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;fb.hidden=!fsOK;
 const lbl=()=>fb.textContent=fsEl()?'전체 화면 끄기':'전체 화면';
 fb.onclick=()=>{try{const d=document.documentElement;if(fsEl())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{const r=(d.requestFullscreen||d.webkitRequestFullscreen).call(d);if(r&&r.catch)r.catch(()=>{fb.hidden=true})}}catch(e){fb.hidden=true}};
 const ch=()=>{padW=0;lbl();setTimeout(layoutPad,120)};document.addEventListener('fullscreenchange',ch);document.addEventListener('webkitfullscreenchange',ch)}
layoutPad();

$('bTn').onclick=()=>show('tn');$('bBack4').onclick=()=>show('home');
$('bTnGo').onclick=()=>{const Tn=save.tn;if(Tn&&Tn.st==='champ'&&Tn.pz===1){tnWheel();return}if(Tn&&Tn.st==='on'){startGame(null,true);return}if(save.coins<TNFEE)return;save.coins-=TNFEE;
 save.tn={st:'on',r:0,teams:['블루 웨이브',...TNN.slice().sort(()=>Math.random()-.5).slice(0,7)],w:[[],[],[]]};store();au();SFX.tick();renderTn()};
updRk();autoFill();show('home');
/* 빌드 번호를 홈 화면에 띄운다. 값은 build.ps1 이 넣는다 */
try{$('knver').textContent='빌드 '+KNBUILD}catch(e){}
let last=performance.now();
function frame(t){padTick();const dt=Math.min(.033,(t-last)/1000);last=t;step(dt);if(pvpHook)pvpHook(dt);draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame);
const FBCFG={apiKey:"AIzaSyDvusWkmK3pdegCxt6trEKthIrAdIhavI8",authDomain:"game-sub-16cb8.firebaseapp.com",databaseURL:"https://game-sub-16cb8-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"game-sub-16cb8",storageBucket:"game-sub-16cb8.firebasestorage.app",messagingSenderId:"996674238973",appId:"1:996674238973:web:8a89d791f9f29a1bd0c194"};

