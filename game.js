/* 이 파일은 build.ps1 이 js 폴더의 파일을 합쳐서 자동으로 만든다.
   직접 고치지 말 것. 고칠 곳은 js 폴더 안의 파일이고, 고친 뒤 build.ps1 을 다시 돌린다.
   전체를 함수로 감싸서 게임 내부 변수와 함수가 페이지 바깥에 드러나지 않게 한다. */
(function(){
const KNBUILD='1204-2026';
/* 킥오프 나이트 · 기본 데이터와 저장
   화면 상수 · 난이도 · 선수 카탈로그 · 등급과 스킬 데이터 · 저장 불러오기 · 능력치와 강화 비용 · 이적 시장 생성 */
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d'),ov=$('ov');
const W=1240,H=770,L=40,R=1200,T=40,B=730,GT=300,GB=470,CX=620,CY=385,MATCH=90;
const DIFF={easy:{n:'쉬움',o:76,spd:.98,steal:.34,aim:65,think:.66,dive:.35,rw:.8,gp:600},normal:{n:'보통',o:84,od:6,smart:.2,spd:1.12,steal:.5,aim:30,think:.38,dive:.55,rw:1,gp:900},hard:{n:'어려움',o:96,od:22,smart:.55,spd:1.26,steal:.66,aim:11,think:.24,dive:.7,rw:1.5,gp:1200},pro:{n:'프로',o:104,od:34,smart:.6,spd:1.27,steal:.68,aim:9,think:.22,dive:.8,rw:2.2,gp:1600},legend:{n:'레전드',o:130,od:58,all:true,smart:.75,spd:1.32,steal:.74,aim:5,think:.16,dive:.9,rw:4,gp:2200}};
const FORM=[{r:'gk',x:62,y:CY},{r:'df',x:270,y:CY-160},{r:'df',x:270,y:CY+160},{r:'df',x:420,y:CY},{r:'fw',x:560,y:CY-130},{r:'fw',x:560,y:CY+130}];
/* 선수 카탈로그: 등급이 높을수록 기본 능력치와 강화당 상승폭과 가격이 크다 */
const TIER={mystery:{n:'???',gr:8,c:'#000',tc:'#e8e8e8'},hidden:{n:'히든',gr:5,c:'#ff9f1c'},youth:{n:'유스',gr:2.5,c:'#9fbfae'},silver:{n:'실버',gr:3,c:'#d6dde3'},gold:{n:'골드',gr:3.5,c:'#ffd84a'},legend:{n:'레전드',gr:4,c:'#ff8fd0'}};
const POS={GK:'골키퍼',DF:'수비수',FW:'공격수'};
const CAT=[
 ['hg','한결','GK','youth',1,66,300],['sj','석주','GK','silver',21,72,1300],['ri','리안','GK','gold',13,79,3400],['br','바론','GK','legend',99,85,22500],
 ['dy','도윤','DF','youth',4,67,300],['sn','서진','DF','youth',5,66,300],['jh','지호','DF','youth',8,66,300],['hr','하람','DF','silver',3,73,1300],['gw','건우','DF','silver',15,72,1200],
 ['mt','마테오','DF','gold',6,79,3500],['ed','이든','DF','gold',2,78,3200],['ka','카이','DF','legend',44,86,23000],
 ['to','태오','FW','youth',9,67,300],['ws','우성','FW','youth',19,66,300],['jw','최주원','FW','hidden',7,95,100000],['ms','김민승','DF','mystery',88,120,300000],['dh','성동현','DF','hidden',14,95,100000],['pyj','박영진','DF','hidden',10,95,100000],['yj','윤재','FW','silver',11,74,1500],['rh','로하','FW','gold',7,80,3800],['nk','니코','FW','gold',17,78,3300],['ln','레온','FW','legend',10,86,23500]
].map(([id,name,pos,tier,num,base,price])=>({id,name,pos,tier,num,base,price:price*(['silver','gold','legend'].includes(tier)?2:1),gr:TIER[tier].gr}));
const CATM=Object.fromEntries(CAT.map(c=>[c.id,c]));
/* 특수 스킬: w는 룰렛 가중치 v는 판매 시세 보너스 */
const RAR={n:{n:'일반',c:'#4ade80'},r:{n:'희귀',c:'#38bdf8'},l:{n:'전설',c:'#ffd84a'}};
const SK={
 bolt:{n:'번개 질주',d:'이동 속도 12% 증가 질주 체력 소모 절반',r:'r',w:20,v:.2},
 cannon:{n:'대포알 슛',d:'슛 파워 18% 증가',r:'r',w:20,v:.2},
 magic:{n:'마법 감아차기',d:'감아차기가 더 세고 더 크게 휜다',r:'r',w:15,v:.25},
 steel:{n:'강철 태클',d:'공 뺏기 확률 15%p 증가 태클 대기시간 절반',r:'n',w:20,v:.15},
 shield:{n:'철벽 드리블',d:'상대가 공을 뺏을 확률 15%p 감소',r:'n',w:15,v:.15},
 engine:{n:'무한 체력',d:'질주해도 체력이 닳지 않는다',r:'n',w:10,v:.15},
 ace:{n:'에이스 오라',d:'경기 능력치 +6',r:'l',w:5,v:.6},
 wall:{n:'슈퍼 세이브',d:'강한 슛도 잡아내고 선방 범위가 넓어진다',r:'r',w:35,v:.2},
 react:{n:'순간 반응',d:'골키퍼 이동 속도 20% 증가',r:'n',w:35,v:.15},
 throw:{n:'롱 스로',d:'공을 잡으면 곧바로 멀리 던져 역습한다',r:'n',w:25,v:.15},
 glove:{n:'황금 장갑',d:'선방 범위가 크게 넓어지고 웬만한 슛은 다 잡는다',r:'l',w:5,v:.6}};
const POOL={F:['bolt','cannon','magic','steel','shield','engine','ace'],G:['wall','react','throw','glove']};
const poolOf=id=>POOL[CATM[id].pos==='GK'?'G':'F'];
const rlCost=id=>Math.max(500,Math.round(CATM[id].price*.4/10)*10);
const ODDS=[90,80,70,55,45,35,25,15,10,5],PROT=50000,MAXLV=10,FEE=.15,SQUAD=10;
const fresh=(dk,names)=>({coins:10000,own:[{id:'hg',lv:0},{id:'dy',lv:0},{id:'sn',lv:0},{id:'jh',lv:0},{id:'to',lv:0},{id:'ws',lv:0}],line:['hg','dy','sn','jh','to','ws'],dk:dk||'normal',names:names||{},mk:null,prot:0,useProt:true,stk:{gl:100,bl:100,un:100,tf:100},pend:null});
let save=fresh();
function applySave(s){save=fresh();if(s){save.coins=Math.max(0,Math.floor(+s.coins||0));if(typeof s.rk==='string'&&/^[A-Za-z0-9]{2,24}$/.test(s.rk))save.rk=s.rk;if(DIFF[s.dk])save.dk=s.dk;if(s.tn&&typeof s.tn==='object'&&Array.isArray(s.tn.teams)&&s.tn.teams.length===8&&Array.isArray(s.tn.w)&&s.tn.w.length===3&&[0,1,2].includes(s.tn.r))save.tn=s.tn;
 if(Array.isArray(s.own)&&Array.isArray(s.line)){const own=s.own.filter(o=>o&&CATM[o.id]).map(o=>({id:o.id,lv:clamp(Math.floor(+o.lv||0),0,MAXLV),sk:SK[o.sk]&&poolOf(o.id).includes(o.sk)?o.sk:null,ev:clamp(Math.floor(+o.ev||0),0,5),dup:clamp(Math.floor(+o.dup||0),0,99),pz:o.pz?1:0,pzd:clamp(Math.floor(+o.pzd||0),0,clamp(Math.floor(+o.dup||0),0,99))}));
  const old4=s.line.length===4,L6=old4?[s.line[0],s.line[1],s.line[2],null,s.line[3],null]:s.line,ids=L6.filter(Boolean);
  const ok=L6.length===6&&L6.every((id,i)=>id===null||(CATM[id]&&own.some(o=>o.id===id)&&CATM[id].pos===['GK','DF','DF','DF','FW','FW'][i]))&&new Set(ids).size===ids.length;if(ok){if(old4)for(const id of ['jh','ws'])if(!own.some(o=>o.id===id))own.push({id,lv:0,sk:null,ev:0,dup:0});save.own=own;save.line=L6}}
 else if(Array.isArray(s.lv)&&s.lv.length===4)save.own.forEach((o,i)=>o.lv=clamp(Math.floor(+s.lv[i]||0),0,MAXLV));
 if(s.names&&typeof s.names==='object')for(const k in s.names)if(CATM[k]){const v=cleanName(s.names[k]);if(v)save.names[k]=v}
 if(Array.isArray(s.mk))save.mk=s.mk.filter(id=>CATM[id]);
 save.prot=Math.max(0,Math.floor(+s.prot||0));save.gen=Math.max(0,Math.floor(+s.gen||0));save.useProt=s.useProt!==false;
 if(s.stk&&typeof s.stk==='object')for(const k in s.stk){const v=+s.stk[k];if(isFinite(v)&&v>0)save.stk[k]=v}
 if(s.pend&&isFinite(+s.pend.q)&&isFinite(+s.pend.p)&&isFinite(+s.pend.lr)){const q=Math.max(0,Math.floor(+s.pend.q)),pr=Math.max(0,+s.pend.p),lr=clamp(+s.pend.lr,Math.log(.1),Math.log(2));save.coins+=Math.round(q*pr*Math.exp(lr))}
 else if(s.pend&&isFinite(+s.pend.amt)&&isFinite(+s.pend.r)){const a=Math.max(0,Math.floor(+s.pend.amt)),r=clamp(+s.pend.r,-.3,.3);save.coins+=Math.round(a*(1+r));if(save.stk[s.pend.id])save.stk[s.pend.id]*=1+r}}}
try{applySave(JSON.parse(localStorage.getItem('kn-save')||'null'))}catch(e){save=fresh()}
save.pend=null;
/* 기록 번호: 저장할 때마다 1씩 올라가고 이 기기에서는 절대 줄지 않는다 이 번호보다 오래된 저장 코드는 이 기기에서 못 쓴다 */
function devGen(){try{return Math.max(0,Math.floor(+localStorage.getItem('kn-gen')||0))}catch(e){return 0}}
function store(){save.gen=Math.max(save.gen||0,devGen())+1;try{localStorage.setItem('kn-save',JSON.stringify(save));localStorage.setItem('kn-gen',String(save.gen))}catch(e){}if(saveHook)saveHook()}
function clamp(v,a,b){return v<a?a:v>b?b:v}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let diff=DIFF[save.dk],players=[],ball,human=null,demo=true,view='home',score=[0,0],clock=0,state='play',bannerT=0,bannerMax=1,bannerTxt='',kickTeam=0,switchCd=0,scale=1,charging=false,charge=0,lastClk='',rolling=false;
const keys={},joy={x:0,y:0};

function fit(){const w=cv.clientWidth;if(!w)return;const d=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(w*H/W*d);scale=cv.width/W}
const ro=new ResizeObserver(fit);ro.observe(cv);

const bg=document.createElement('canvas');bg.width=W*2;bg.height=H*2;
{const g=bg.getContext('2d');g.scale(2,2);
 for(let i=0;i<20;i++){g.fillStyle=i%2?'#2a8a45':'#309751';g.fillRect(i*W/20,0,W/20+1,H)}
 [[0,0],[W,0],[0,H],[W,H]].forEach(([x,y])=>{const r=g.createRadialGradient(x,y,0,x,y,420);r.addColorStop(0,'rgba(255,255,225,.16)');r.addColorStop(1,'rgba(255,255,225,0)');g.fillStyle=r;g.fillRect(0,0,W,H)});
 const v=g.createRadialGradient(CX,CY,200,CX,CY,700);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,25,12,.45)');g.fillStyle=v;g.fillRect(0,0,W,H);
 g.strokeStyle='rgba(255,255,255,.85)';g.fillStyle='#fff';g.lineWidth=3;
 g.strokeRect(L,T,R-L,B-T);g.beginPath();g.moveTo(CX,T);g.lineTo(CX,B);g.stroke();
 g.beginPath();g.arc(CX,CY,86,0,7);g.stroke();g.beginPath();g.arc(CX,CY,4,0,7);g.fill();
 [[L,1],[R,-1]].forEach(([x,s])=>{g.strokeRect(s>0?x:x-140,CY-155,140,310);g.strokeRect(s>0?x:x-50,CY-70,50,140);
  g.beginPath();g.arc(x+s*100,CY,3.5,0,7);g.fill();const a0=s>0?0:Math.PI;g.beginPath();g.arc(x+s*100,CY,66,a0-.92,a0+.92);g.stroke()});
 [[L,T,0],[R,T,Math.PI/2],[R,B,Math.PI],[L,B,-Math.PI/2]].forEach(([x,y,a])=>{g.beginPath();g.arc(x,y,12,a,a+Math.PI/2);g.stroke()});
 [L-30,R].forEach(x=>{g.fillStyle='rgba(8,28,16,.55)';g.fillRect(x,GT,30,GB-GT);g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=1;g.beginPath();
  for(let i=0;i<=30;i+=6){g.moveTo(x+i,GT);g.lineTo(x+i,GB)}for(let j=GT;j<=GB;j+=6){g.moveTo(x,j);g.lineTo(x+30,j)}g.stroke();
  g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(x,GT,30,GB-GT)});
}

/* 강화 수치 */
const has=(p,k)=>p.sk===k||!!p.all;
const tierOf=p=>p&&p.oid&&CATM[p.oid]?CATM[p.oid].tier:null;
/* 전체 선수 속도 배율: 정신없지 않게 12% 낮춤 */
const PSPD=.88;
const spM=p=>PSPD*ttSp(p)*(p.t&&!PVP?diff.spd:.97*(1+p.d*.008))*(has(p,'bolt')?1.12:has(p,'react')?1.2:1)*(accOn(p)?1.8:1);
const ownOf=id=>save.own.find(o=>o.id===id);
let testLine=null;
const isOpp=t=>(t?1:0)!==(PVP&&PVP.role==='guest'?1:0);
/* 온라인 대전 훅: 오프라인에서는 전부 비어 있어서 아무 영향이 없다 */
let PVP=null,human2=null,charging2=false,charge2=0,switchCd2=0,ONLINE=false,pvpHook=null,pvpEnd=null,pvpSend=null,pvpQuit=null,pvpLeave=null,saveHook=null,bannerSeq=0;
const lineup=()=>testLine||save.line.map(id=>id?ownOf(id)||null:null);
const SLOT=['GK','DF','DF','DF','FW','FW'];
const EVO=[80,65,50,35,20],EVC=['','#4ade80','#38bdf8','#a855f7','#f59e0b','#ff3b6b'],EVMAX=5,isSk=c=>c.tier==='hidden'||c.tier==='mystery';
/* 강화 단계별 능력치 상승 비율: 쉬운 낮은 단계는 조금 오르고 어려운 높은 단계는 많이 오른다 (10강 합계는 그대로) */
const LVW=[.4,.5,.6,.7,1,1.2,1.3,1.4,1.4,1.5],LVC=LVW.reduce((a,w)=>(a.push(a[a.length-1]+w),a),[0]),lvG=(c,lv)=>lv>=MAXLV?0:Math.round(LVW[lv]*c.gr*10)/10;
const ovrP=o=>{const c=CATM[o.id];return Math.round(c.base+LVC[Math.min(o.lv|0,MAXLV)]*c.gr+(isSk(c)?0:(o.ev||0)*3))};
const evOf=p=>p&&!p.t&&p.oid?((save.own.find(o=>o.id===p.oid)||{}).ev||0):0;
/* 히든 이상 고유 스킬 설명 */
const HSK={jw:{n:'시공간 정지 특별 슛',k:'F + D',cd:e=>10-e,d:'시간을 멈추고 골문으로 빛나는 슛을 날린다. 골문에 가까울수록 성공 확률이 높고 강화할수록 더 오른다 (먼 거리 13%부터 골문 앞 50%+). 실패하면 골대를 맞고 튕겨 나온다. 특별 슛으로 골대를 4번 맞히면 골대가 부서지고 수리반이 출동한다.'},
 dh:{n:'반사각 슛',k:'F + D',cd:e=>15-e*1.5,d:'시간이 멈추고 각도를 조준해 벽에 튕기는 슛을 찬다. 벽에 한 번 이상 튕긴 뒤 골문에 들어가면 골이고 공이 엄청 빠르게 날아간다. 경로는 두 번째 튕김까지와 세 번째 경로의 1/4만 보인다. 상대 키퍼는 느려지지 않고 정상 속도로 막으러 온다.'},
 pyj:{n:'영진의 텐텐 · 시간 되돌리기',k:'자동',cl:'텐텐 주기',cd:e=>5-e*.5,d:'경기가 시작되면 축구를 하지 않고 우리 골대 옆으로 가서 쉰다. 쉬는 동안 5초마다 같은 팀 선수 모두에게 텐텐을 던져 속도 +3% 슛 +4% 버프를 경기 끝까지 쌓아준다 (최대 20번). 경기마다 한 번 우리 팀이 실점하면 시간을 되돌려서 그 골을 취소하고 다시 시작한다.'},
 dhq:{n:'방정식 속박',k:'Q',cl:'경기당',cd:()=>'1번 · 속박 시간',d:'방정식으로 상대 키퍼의 운동을 계산해 그 자리에 묶어버린다. 묶인 키퍼는 움직이지도 다이빙하지도 못한다. 공이 몸에 맞으면 막을 수는 있다. 성동현이 경기장에 있으면 누가 공을 잡고 있든 쓸 수 있고 경기마다 딱 한 번만 쓸 수 있다.'},
 ms:{n:'브레인 악셀',k:'A',cd:e=>30-e*1.5,d:'개기일식과 붉은 눈 연출 뒤 5초 동안 이 선수만 정상 속도로 움직이고 나머지는 모두 느려진다. 그동안 이동 1.8배 슛 1.5배가 되고 공을 뺏기지 않는다.'}};
function skBox(c,ev){const h=HSK[c.id];if(!h)return '';const q=c.id==='dh'?HSK.dhq:null;return (q?`<div class="hsk"><div class="hsh"><b>고유 스킬 · ${q.n}</b><kbd>${q.k}</kbd></div><p>${q.d}</p><p class="hse">경기당 1번 · 속박 ${bindDur(ev).toFixed(1)}초${ev?` · <span style="color:${EVC[ev]}">${ev}진화</span> 속박 +${(ev*.3).toFixed(1)}초`:''}</p></div>`:'')+`<div class="hsk${c.tier==='mystery'?' m':''}"><div class="hsh"><b>고유 스킬 · ${h.n}</b><kbd>${h.k}</kbd></div><p>${h.d}</p><p class="hse">${h.cl||'쿨타임'} ${h.cd(ev)}초${ev?` · <span style="color:${EVC[ev]}">${ev}진화 효과</span> ${evDesc(c,ev)}`:''}</p></div>`}
function evDesc(c,ev){if(!isSk(c))return `능력치 +${ev*3}`;if(c.id==='jw')return `특별 슛 성공 +${ev*4}%p · 쿨타임 -${ev}초`;if(c.id==='pyj')return `텐텐 주기 -${(ev*.5).toFixed(1)}초`;if(c.id==='dh')return `조준 오차 -${ev*15}% · 조준 시간 +${(ev*.4).toFixed(1)}초 · 쿨타임 -${ev*1.5}초`;return `브레인 악셀 +${(ev*.6).toFixed(1)}초 · 쿨타임 -${ev*1.5}초`};
const maxOvr=c=>Math.round(c.base+MAXLV*c.gr);
const teamOvr=()=>{const l=lineup().filter(Boolean);return l.length?Math.round(l.reduce((a,o)=>a+ovrP(o),0)/l.length):0};
const protNeed=lv=>lv+1>=10?3:lv+1>=8?2:1;
/* 강화 비용: 단계별 기본 비용에 선수 가격에 따른 추가 비용을 더한다 10강 도전은 최소 50만 코인 */
const UPB=[500,1000,2000,4000,8000,15000,30000,60000,150000,500000];
const upCost=o=>Math.round((UPB[Math.min(o.lv,9)]+CATM[o.id].price*.05*(1+o.lv*.6))/10)*10;
/* 강화 단계별 시세 배율: 낮은 단계 강화로 되팔아 돈을 버는 걸 막는다 */
const VLM=[1,1.1,1.25,1.45,1.7,2.4,3.3,4.6,6,7.8,9.5];
const value=o=>Math.round(CATM[o.id].price*VLM[Math.min(o.lv|0,10)]*(1+(o.sk?SK[o.sk].v:0))*(1+(o.ev||0)*.25)/10)*10;
const dupPrice=c=>{const o=ownOf(c.id);return o?Math.round(c.price*(1+.5*(o.ev||0))/10)*10:c.price};
const matNet=o=>Math.round(CATM[o.id].price*((o.pzd||0)>0?.5:1-FEE)/10)*10;
const sellNet=o=>Math.round(value(o)*(o.pz?.5:1-FEE)/10)*10;
const fmt=n=>n.toLocaleString();
const REFRESH=150,HIDDEN=.03,MYST=.005,MKN=6,MKW={youth:30,silver:30,gold:20,legend:8};
function cleanName(v){return String(v||'').replace(/[<>&"'`\\]/g,'').trim().slice(0,10)}
const nm=c=>save.names[c.id]||c.name;
/* 이적 시장: 포지션마다 한 명씩 보장하고 나머지는 등급 가중치로 뽑는다 히든은 아주 낮은 확률 */
function genMarket(){const pool=CAT.filter(c=>c.tier!=='hidden'&&c.tier!=='mystery'),out=[];
 const pick=arr=>{const tot=arr.reduce((a,c)=>a+MKW[c.tier],0);let r=Math.random()*tot;for(const c of arr){r-=MKW[c.tier];if(r<=0)return c}return arr[arr.length-1]};
 for(const pos of ['GK','DF','FW']){const a=pool.filter(c=>c.pos===pos&&!out.includes(c));if(a.length)out.push(pick(a))}
 while(out.length<MKN){const a=pool.filter(c=>!out.includes(c));if(!a.length)break;out.push(pick(a))}
 const ids=out.map(c=>c.id);{const hc=CAT.filter(c=>c.tier==='hidden');if(Math.random()<HIDDEN&&hc.length){const h=hc[Math.random()*hc.length|0].id;if(ids.length>=MKN)ids[ids.length-1]=h;else ids.push(h)}}
 if(Math.random()<MYST){const i=CATM[ids[ids.length-1]].tier==='hidden'?ids.length-2:ids.length-1;if(ids.length>=MKN)ids[i]='ms';else ids.push('ms')}return ids}
if(!save.mk)save.mk=genMarket();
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
/* 킥오프 나이트 · 소리와 골대 연출
   Web Audio 효과음 · 관중 소리 · 홈 배경 음악 · 경기 응원 북 · 골대 파괴와 수리반 연출 */
/* 효과음: 파일 없이 Web Audio로 직접 만든 소리 */
let AC=null,MG=null,NB=null,crowdN=null,sndOn=true;
try{sndOn=localStorage.getItem('kn-snd')!=='0'}catch(e){}
function au(){if(!sndOn)return null;if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=.6;MG.connect(AC.destination)}catch(e){AC=null;return null}}if(AC.state==='suspended'&&state!=='pause')AC.resume().catch(()=>{});return AC}
function nbuf(){if(!NB){NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return NB}
function tone(f,d,ty,v,sl,dl){if(!sndOn||!AC)return;const t=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*sl),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v||.3,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(MG);o.start(t);o.stop(t+d+.05)}
function noise(d,v,f,q,ty,dl,at){if(!sndOn||!AC)return;const t=AC.currentTime+(dl||0),s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nbuf();s.loop=true;b.type=ty||'bandpass';b.frequency.value=f;b.Q.value=q||1;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(at||.005));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(MG);s.start(t);s.stop(t+d+.05)}
/* 관중: 사람 목소리 대역 여러 겹을 천천히 출렁이게 하고 가끔 웅성임이 솟는다 */
function crowdOn(){if(!sndOn||!AC||crowdN)return;const srcs=[],out=AC.createGain(),lp=AC.createBiquadFilter();out.gain.value=1;lp.type='lowpass';lp.frequency.value=1300;out.connect(lp);lp.connect(MG);
 [[190,1.4,.016,.09],[310,2.6,.02,.13],[620,4,.014,.21],[1050,5,.008,.31]].forEach(([f,q,v,r])=>{const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),lf=AC.createOscillator(),ld=AC.createGain();
  s.buffer=nbuf();s.loop=true;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.value=v;lf.frequency.value=r;ld.gain.value=v*.65;lf.connect(ld);ld.connect(g.gain);s.connect(b);b.connect(g);g.connect(out);s.start(0,Math.random()*1.5);lf.start();srcs.push(s,lf)});
 const iv=setInterval(()=>{if(state==='play'&&sndOn&&AC&&Math.random()<.7)noise(1.9,.02+Math.random()*.025,380+Math.random()*320,3,'bandpass',0,.8)},3200);crowdN={srcs,iv}}
function crowdOff(){if(crowdN){crowdN.srcs.forEach(x=>{try{x.stop()}catch(e){}});clearInterval(crowdN.iv);crowdN=null}}
/* 홈 배경 음악: 직접 만든 짧은 루프 (화음 패드 베이스 아르페지오 가벼운 비트) */
let bgm=null;const BCH=[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,62]],mf=m=>440*Math.pow(2,(m-69)/12);
function bnote(f,t,d,ty,v){const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bgm.out);o.start(t);o.stop(t+d+.05)}
function bgmOn(){if(!sndOn||!AC||bgm||view==='game')return;const out=AC.createGain();out.gain.value=.6;out.connect(MG);bgm={out,i:0,nx:AC.currentTime+.12};const e8=60/104/2;
 bgm.iv=setInterval(()=>{if(!bgm||!AC||AC.state!=='running')return;while(bgm.nx<AC.currentTime+.35){const i=bgm.i,e=i%8,ch=BCH[Math.floor(i/8)%4],t=bgm.nx,dl=Math.max(0,t-AC.currentTime);
  if(e===0){ch.forEach(m=>bnote(mf(m+12),t,e8*8,'triangle',.016));bnote(mf(ch[0]-12),t,e8*3.6,'sine',.085)}
  if(e===4)bnote(mf(ch[0]-12),t,e8*3,'sine',.065);
  bnote(mf(ch[[0,2,1,3,2,1,3,2][e]]+24),t,e8*.9,'square',.011);
  if(e===0||e===4)tone(95,.14,'sine',.09,.4,dl);if(e===2||e===6)noise(.07,.025,1800,.8,'bandpass',dl);if(e%2===1)noise(.035,.014,8000,.7,'highpass',dl);
  bgm.i++;bgm.nx+=e8}},90)}
function bgmOff(){if(!bgm)return;clearInterval(bgm.iv);const o=bgm.out;bgm=null;try{o.gain.setTargetAtTime(0,AC.currentTime,.12)}catch(e){}setTimeout(()=>{try{o.disconnect()}catch(e){}},800)}
addEventListener('pointerdown',()=>{if(sndOn&&view!=='game'&&!bgm){au();bgmOn()}});
function bgmDuck(on){if(!bgm||!AC)return;try{const g=bgm.out.gain,t=AC.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.setTargetAtTime(on?.04:.6,t+(on?0:.9),on?.7:.9)}catch(e){}}
const SFX={
 kick:v=>{tone(150,.12,'sine',.5*v,.4);noise(.05,.22*v,2600,1)},
 shot:v=>{tone(110,.2,'sine',.7*v,.35);noise(.09,.35*v,1800,.8);noise(.3,.12*v,700,.6,'lowpass',.02)},
 whistle:l=>{tone(2850,l,'square',.05);tone(2930,l,'square',.04)},
 end:()=>{SFX.whistle(.25);setTimeout(()=>SFX.whistle(.25),330);setTimeout(()=>SFX.whistle(.8),660)},
 goal:t=>{noise(.35,.25,5000,.7,'highpass');noise(2.6,t?.18:.38,800,.45,'bandpass',.05,.35);noise(2,t?.1:.22,1700,.8,'bandpass',.15,.3);if(!t)[523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.12,0,.3+i*.12))},
 tackle:()=>{noise(.09,.35,380,1);tone(95,.12,'sine',.35,.6)},
 freeze:()=>{tone(900,1.4,'sine',.16,.12);tone(1350,1.4,'sine',.07,.12);noise(1.4,.12,3000,.5,'bandpass',0,.6)},
 whoosh:()=>{noise(.45,.4,1200,.6,'bandpass',0,.25);tone(220,.4,'sawtooth',.12,3)},
 smash:()=>{noise(1.1,.7,260,.5,'lowpass');tone(55,1.1,'sawtooth',.3,.4);tone(1500,.5,'triangle',.18,.5);for(let i=0;i<6;i++)tone(900+Math.random()*1800,.2,'triangle',.08,.6,.05+i*.07);setTimeout(()=>SFX.goal(0),350)},
 clang:()=>{tone(1320,.9,'triangle',.28);tone(1980,.6,'triangle',.14);tone(2640,.4,'sine',.08)},
 bass:()=>{tone(58,2.5,'sine',.55,.7);tone(43,2.5,'triangle',.3,.8);noise(2.4,.1,180,.7,'lowpass',.2,.8)},
 sting:()=>{tone(220,.8,'sawtooth',.18,.5);tone(110,1,'square',.12,.5);noise(.6,.25,900,.6,'bandpass')},
 beat:()=>{tone(62,.22,'sine',1.1,.5);tone(52,.18,'sine',.85,.5,.15);noise(.1,.3,140,.8,'lowpass');noise(.08,.22,120,.8,'lowpass',.15)},
 up:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.18,0,i*.08)),
 down:()=>[440,349,262].forEach((f,i)=>tone(f,.28,'triangle',.18,0,i*.11)),
 guard:()=>{tone(784,.3,'sine',.18);tone(988,.4,'sine',.14,0,.12)},
 roll:()=>{for(let i=0;i<8;i++)tone(600+i*60,.05,'square',.04,0,i*.11)},
 spin:()=>{const N=30;for(let i=0;i<N;i++)tone(1100,.03,'square',.05,0,3.5*Math.pow(i/N,2))},
 flip:()=>{for(let i=0;i<12;i++)tone(1800,.03,'triangle',.07,0,1.45*Math.pow(i/12,1.6))},
 tick:()=>tone(880,.08,'triangle',.12),
 choir:()=>{if(!AC||!sndOn)return;const t=AC.currentTime,mix=AC.createGain(),dly=AC.createDelay(1),fb=AC.createGain(),wet=AC.createGain();dly.delayTime.value=.23;fb.gain.value=.38;wet.gain.value=.5;mix.connect(MG);mix.connect(dly);dly.connect(fb);fb.connect(dly);dly.connect(wet);wet.connect(MG);
  const fm=[[800,8,1],[1150,10,.5],[2900,12,.25]].map(([f,q,v])=>{const b=AC.createBiquadFilter(),g=AC.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.value=v;b.connect(g);g.connect(mix);return b});
  [69,73,76,81].forEach((m,i)=>{const env=AC.createGain();env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(.24,t+.7+i*.12);env.gain.setValueAtTime(.24,t+2.6);env.gain.exponentialRampToValueAtTime(.0001,t+4.2);fm.forEach(b=>env.connect(b));
   [-6,6].forEach(dn=>{const o=AC.createOscillator(),lf=AC.createOscillator(),ld=AC.createGain();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=dn;lf.frequency.value=5.2+Math.random()*.6;ld.gain.value=9;lf.connect(ld);ld.connect(o.detune);o.connect(env);o.start(t);lf.start(t);o.stop(t+4.3);lf.stop(t+4.3)})});
  setTimeout(()=>{try{mix.disconnect();wet.disconnect();fb.disconnect()}catch(e){}},6500)},
 think:()=>{[880,1175,1319,1568,1760,2093].forEach((f,i)=>tone(f,.9,'sine',.06,0,.15+i*.18));noise(2,.05,4000,.6,'bandpass',.1,.8)},
 ping:n=>{tone(900+n*180,.25,'triangle',.2);tone((900+n*180)*1.5,.15,'sine',.08)},
 hammer:()=>{tone(1700,.05,'square',.06);noise(.06,.18,3200,1.2);tone(220,.08,'sine',.12,.5)},
 blip:v=>{tone(520*Math.pow(2,v/.3),.08,'triangle',.06+Math.min(.12,Math.abs(v)*.3));if(Math.abs(v)>.15)tone(260*Math.pow(2,v/.3),.1,'sine',.05)},
 cd:r=>tone(r>1?880:1320,r>1?.12:.25,'square',.06),
 hb:()=>{tone(70,.12,'sine',.3,.5);tone(58,.1,'sine',.22,.5,.13)},
 cash:()=>{tone(1319,.12,'triangle',.16);tone(1760,.25,'triangle',.14,0,.09)}};
function sKick(sp,t){if(!AC||!sndOn)return;const v=t?.6:1;sp>=600?SFX.shot(v):SFX.kick(.55*v)}
{const b=$('bSnd'),lbl=()=>b.textContent=sndOn?'소리 켜짐':'소리 꺼짐';lbl();
 b.onclick=()=>{sndOn=!sndOn;try{localStorage.setItem('kn-snd',sndOn?'1':'0')}catch(e){}lbl();if(sndOn){au();if(view==='game'&&state==='play'){crowdOn();gmOn()}else if(view!=='game')bgmOn();SFX.tick()}else{crowdOff();bgmOff();gmOff()}}}

/* 이스터에그: 최주원 특별 슛이 골대를 8번 때리면 골대가 부서지고 수리반이 와서 고친다 */
const GBRK=4;let gHits=0,gBroken=false,rp=null;
function drawCracks(){ctx.save();ctx.strokeStyle='rgba(20,20,20,.85)';ctx.lineWidth=1.4;
 for(let i=0;i<Math.min(gHits,GBRK-1);i++){const r=k=>{const x=Math.sin((i+1)*12.9898+k*78.233)*43758.5453;return x-Math.floor(x)},sd=i%3,u=r(1);let x,y,dx,dy;
  if(sd===0){x=R+u*30;y=GT;dx=0;dy=1}else if(sd===1){x=R+u*30;y=GB;dx=0;dy=-1}else{x=R+30;y=GT+u*(GB-GT);dx=-1;dy=0}
  ctx.beginPath();ctx.moveTo(x,y);let cx=x,cy=y;for(let k=0;k<3;k++){cx+=dx*(3+r(k+2)*4)+(dy?(r(k+5)-.5)*6:0);cy+=dy*(3+r(k+2)*4)+(dx?(r(k+5)-.5)*6:0);ctx.lineTo(cx,cy)}ctx.stroke()}ctx.restore()}
function stepRepair(dt){rp.t+=dt;if(rp.t>2.7&&rp.t<6.1){rp.hm-=dt;if(rp.hm<=0){rp.hm=.32;SFX.hammer();rp.bub++}}
 if(rp.t>=8){const k=rp.k;rp=null;gBroken=false;gHits=0;kickoff(k);state='play';banner('골대 수리 완료',1.2)}}
function wpos(i,t){const tg=[[R-26,GT-14],[R-34,CY],[R-26,GB+14]][i],st=[[R-70,-30],[R-120,-40],[R-70,H+30]][i];let k=t<.6?0:t<2.6?(t-.6)/2:t<6.2?1:t<7.8?1-(t-6.2)/1.6:0;k=k*k*(3-2*k);
 return[st[0]+(tg[0]-st[0])*k,st[1]+(tg[1]-st[1])*k,(t>.6&&t<2.6)||(t>6.2&&t<7.8)]}
function drawWorker(x,y,walk,work,t,i){ctx.save();ctx.translate(x,y);const bob=walk?Math.sin(t*14+i)*1.5:0;
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(3,7,12,7,0,0,7);ctx.fill();
 if(walk){const sw=Math.sin(t*14+i)*4;ctx.fillStyle='#2b2b2b';ctx.beginPath();ctx.ellipse(-4+sw,7,3,4,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(4-sw,7,3,4,0,0,7);ctx.fill()}
 ctx.fillStyle='#ff7a1a';ctx.strokeStyle='#a84300';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,bob,10,9,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff36b';ctx.fillRect(-10,bob-1.5,20,3);
 const ang=work?Math.sin(t*19.6+i*1.3)*.9:.3;ctx.save();ctx.translate(7,bob);ctx.rotate(-.4+ang);ctx.strokeStyle='#8a5a2b';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(14,0);ctx.stroke();ctx.fillStyle='#9aa3ab';ctx.fillRect(12,-4,5,8);ctx.restore();
 ctx.fillStyle='#ffd21f';ctx.strokeStyle='#b38f00';ctx.beginPath();ctx.arc(-1,bob-3,6.5,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#ffe766';ctx.fillRect(-5,bob-4,8,1.6);ctx.restore()}
function drawRepair(){const t=rp.t,pr=clamp((t-2.8)/3.2,0,1);
 if(pr>0){ctx.save();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.lineCap='round';const a=Math.min(1,pr*2),b=clamp((pr-.35)/.65,0,1);ctx.beginPath();ctx.moveTo(R,GT);ctx.lineTo(R+30*a,GT);ctx.moveTo(R,GB);ctx.lineTo(R+30*a,GB);
  if(b>0){ctx.moveTo(R+30,CY-(GB-GT)/2*b);ctx.lineTo(R+30,CY+(GB-GT)/2*b)}ctx.stroke();
  if(pr>.75){ctx.globalAlpha=(pr-.75)*1.2;ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<=30;i+=6){ctx.moveTo(R+i,GT);ctx.lineTo(R+i,GB)}for(let j=GT;j<=GB;j+=6){ctx.moveTo(R,j);ctx.lineTo(R+30,j)}ctx.stroke()}ctx.restore()}
 for(let i=0;i<3;i++){const q=wpos(i,t),work=t>2.6&&t<6.2;drawWorker(q[0],q[1],q[2],work,t,i);
  if(work&&(rp.bub+i)%3===0){ctx.font='700 13px "Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.fillStyle='#fff';ctx.strokeText('뚝딱',q[0]+4,q[1]-22);ctx.fillText('뚝딱',q[0]+4,q[1]-22);
   ctx.fillStyle='#ffd84a';for(let k=0;k<3;k++)ctx.fillRect(q[0]+18+Math.random()*10,q[1]-6+Math.random()*12,2,2)}}
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='30px "Black Han Sans","Noto Sans KR",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.65)';ctx.fillStyle='#fff';
 const msg=t<2.6?'골대가 완전히 부서졌다! 수리반 출동':t<6.2?'골대 수리 중...':'수리 완료!';ctx.strokeText(msg,CX,40);ctx.fillText(msg,CX,40);
 ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(CX-120,62,240,6);ctx.fillStyle='#ffd84a';ctx.fillRect(CX-120,62,240*clamp(t/8,0,1),6)}

/* 경기 배경 음악: 직접 만든 응원 북 리듬 */
let gmus=null;
function gdrum(t,v,f){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.4,t+.25);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3*v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.42);o.connect(g);g.connect(gmus.out);o.start(t);o.stop(t+.46)}
function gmOn(){if(!sndOn||!AC||gmus)return;const out=AC.createGain();out.gain.value=.55;out.connect(MG);gmus={out,i:0,nx:AC.currentTime+.15};const s16=60/122/4,root=[36,36,41,43],tom=[0,0,0,0,0,0,0,0,0,0,0,0,0,180,150,125];
 gmus.iv=setInterval(()=>{if(!gmus||!AC||AC.state!=='running')return;while(gmus.nx<AC.currentTime+.3){const i=gmus.i,e=i%16,bar=Math.floor(i/16)%4,t=gmus.nx,dl=Math.max(0,t-AC.currentTime);
  if(e===0||e===4||e===8||e===10||e===12)gdrum(t,e===10?.6:1,e===8?95:110);
  if(e===4||e===12){noise(.14,.07,1300,1.1,'bandpass',dl);noise(.12,.05,2100,1.4,'bandpass',dl+.012)}
  if(e%2===0)noise(.025,.008,7500,.7,'highpass',dl);
  if(bar===3&&e>=13)gdrum(t,.55,tom[e]);
  if(e===0){const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=mf(root[bar]);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+s16*15);o.connect(g);g.connect(gmus.out);o.start(t);o.stop(t+s16*16)}
  gmus.i++;gmus.nx+=s16}},80)}
function gmOff(){if(!gmus)return;clearInterval(gmus.iv);const o=gmus.out;gmus=null;try{o.gain.setTargetAtTime(0,AC.currentTime,.15)}catch(e){}setTimeout(()=>{try{o.disconnect()}catch(e){}},900)}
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
/* 킥오프 나이트 · 경기 밖 화면
   선발 자동 채움과 파산 · 저장 코드 · 전체 스탯 · 다이얼로그 · 스킬 룰렛 · 코인 도박 · 주식 투자 */
/* 빈 선발 자리는 후보 중 같은 포지션 최고 능력치 선수로 채운다 */
function autoFill(){save.line=save.line.map(id=>id&&ownOf(id)?id:null);SLOT.forEach((pos,i)=>{if(save.line[i])return;const c=save.own.filter(o=>CATM[o.id].pos===pos&&!save.line.includes(o.id)).sort((a,b)=>ovrP(b)-ovrP(a))[0];if(c)save.line[i]=c.id});store()}
const missing=()=>SLOT.map((p,i)=>save.line[i]?null:p).filter(Boolean);
/* 선발을 못 채우는데 코인과 후보를 다 팔아도 필요한 선수를 못 사면 파산 */
function bankrupt(){const m=missing();if(!m.length)return false;let need=0;const used=new Set();
 const funds=save.coins+save.own.filter(o=>!save.line.includes(o.id)).reduce((a,o)=>a+sellNet(o),0);
 const cost=src=>{let n=0;const u=new Set();for(const pos of m){const c=src.filter(x=>x.pos===pos&&!ownOf(x.id)&&!u.has(x.id)).sort((a,b)=>a.price-b.price)[0];if(!c)return Infinity;u.add(c.id);n+=c.price}return n};
 if(funds>=cost(CAT.filter(c=>save.mk.includes(c.id))))return false;
 return funds<REFRESH+cost(CAT.filter(c=>c.tier!=='hidden'&&c.tier!=='mystery'))}
/* 저장 코드: 진행 상황을 한 줄 코드로 바꿔서 보관하고 붙여넣어 되살린다 끝의 검증값으로 손댄 코드는 거부한다 */
const SCS='kickoff-night-blue-wave-7';let scAcc=0,scWhy='',scTmp=null;
function scHash(t){let h=0x811c9dc5;t=SCS+t;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).toUpperCase().padStart(8,'0')}
function scB64(t){const b=new TextEncoder().encode(t);let r='';for(const x of b)r+=String.fromCharCode(x);return btoa(r).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function scUnB64(t){t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const r=atob(t),b=new Uint8Array(r.length);for(let i=0;i<r.length;i++)b[i]=r.charCodeAt(i);return new TextDecoder().decode(b)}
function scMake(){const o={c:save.coins,o:save.own.map(x=>[x.id,x.lv||0,x.ev||0,x.dup||0,x.sk||'',x.pz?1:0,x.pzd||0].join('.')).join(','),l:save.line.map(x=>x||'').join(','),d:save.dk,m:(save.mk||[]).join(','),p:save.prot||0,u:save.useProt?1:0,s:Object.fromEntries(Object.entries(save.stk||{}).map(([k,v])=>[k,Math.round(v*100)/100]))};
 if(Object.keys(save.names||{}).length)o.n=save.names;if(save.tn)o.t=save.tn;if(save.rk)o.r=save.rk;o.g=save.gen||0;const b=scB64(JSON.stringify(o));return 'KN1.'+b+'.'+scHash(b)}
function scRead(code){const t=String(code||'').replace(/\s+/g,''),q=t.split('.');if(q.length!==3||q[0]!=='KN1'||!q[1])return{er:'저장 코드 모양이 아니다. KN1로 시작하는 코드 전체를 붙여넣어야 한다'};
 if(scHash(q[1])!==q[2].toUpperCase())return{er:'코드가 바뀌었거나 일부가 빠졌다. 처음 받은 코드를 그대로 붙여넣어야 한다'};
 let o;try{o=JSON.parse(scUnB64(q[1]))}catch(e){return{er:'코드를 읽지 못했다'}}
 const own=String(o.o||'').split(',').filter(Boolean).map(t=>{const[a,b,c,d,e,f,g]=t.split('.');return{id:a,lv:+b||0,ev:+c||0,dup:+d||0,sk:e||null,pz:+f?1:0,pzd:+g||0}});
 return{s:{coins:o.c,own,line:String(o.l||'').split(',').map(x=>x||null),dk:o.d,mk:o.m?String(o.m).split(','):[],prot:o.p,useProt:o.u!==0,stk:o.s||{},names:o.n||{},tn:o.t,rk:o.r,gen:Math.max(0,Math.floor(+o.g||0))}}}
function scSave(why){scAcc=0;scWhy='';let code='';try{code=scMake()}catch(e){}
 dlg(`<h3>저장 코드</h3>${why?`<p class="note" style="color:var(--lime)">${why}</p>`:''}<p class="note">이 코드를 복사해서 카톡 나와의 채팅 같은 곳에 보관한다. 창이 닫혀도 홈 화면의 코드로 불러오기에 붙여넣으면 지금 상태로 돌아온다. 같은 코드는 최대 2번까지 불러올 수 있다. 코드를 고치면 불러올 수 없다.</p><textarea class="sct" id="scOut" readonly>${code}</textarea><p class="scw" id="scMsg"></p><button class="go" data-g="scopy">복사하기</button><button class="ghost" data-g="close">${why?'나중에':'닫기'}</button>`);
 const ta=$('scOut');ta.addEventListener('focus',()=>ta.select())}
function scLoadDlg(){scTmp=null;dlg(`<h3>코드로 불러오기</h3><p class="note">보관해 둔 저장 코드를 붙여넣는다. 불러오면 지금 진행 상황은 코드 내용으로 바뀐다.</p><textarea class="sct" id="scIn" placeholder="KN1.로 시작하는 코드를 붙여넣기" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><p class="scw er" id="scMsg"></p><button class="go" data-g="sload">불러오기</button><button class="ghost" data-g="close">취소</button>`)}
function scAct(g){const m=$('scMsg');
 if(g==='scopy'){const ta=$('scOut');if(!ta)return;const done=()=>{m.className='scw';m.textContent='복사했다! 이제 카톡 같은 곳에 붙여넣어 보관하자'};const fail=()=>{ta.focus();ta.select();m.className='scw er';m.textContent='자동 복사가 막혔다. 코드를 길게 누르거나 Ctrl+C로 복사해 줘'};try{navigator.clipboard.writeText(ta.value).then(done,fail)}catch(e){fail()}return}
 if(g==='sload'){const r=scRead(($('scIn')||{}).value);if(r.er){m.textContent=r.er;return}r.s.h=scHash(String(($('scIn')||{}).value).replace(/\s+/g,''));if(scUses(r.s.h)>=SCMAX){m.textContent=`이 코드는 이미 ${SCMAX}번 써서 더 쓸 수 없다. 새로 만든 코드를 붙여넣어야 한다`;return}scTmp=r.s;const n=(r.s.own||[]).length;
  dlg(`<h3>덮어쓸까?</h3><p class="note">지금 데이터 코인 ${fmt(save.coins)} 선수 ${save.own.length}명<br>저장 코드 코인 ${fmt(Math.max(0,Math.floor(+r.s.coins||0)))} 선수 ${n}명</p><p class="note">덮어쓰면 지금 진행 상황은 사라진다.</p><button class="go" data-g="sapply">덮어쓰기</button><button class="ghost" data-g="close">취소</button>`);return}
 if(g==='sapply'){if(!scTmp||scUses(scTmp.h)>=SCMAX){scTmp=null;return}const old=JSON.stringify(save),want=JSON.stringify(scTmp.line);let ok=false;
  try{applySave(scTmp);ok=JSON.stringify(save.line)===want&&save.own.length===scTmp.own.length}catch(e){ok=false}
  if(!ok){save=JSON.parse(old);dlg(`<h3>불러오기 실패</h3><p class="note">코드 안의 선수 정보가 올바르지 않아서 불러오지 않았다. 지금 데이터는 그대로다.</p><button class="ghost" data-g="close">닫기</button>`);return}
  save.pend=null;if(!save.mk||!save.mk.length)save.mk=genMarket();diff=DIFF[save.dk];autoFill();store();try{updRk()}catch(e){}scUse(scTmp.h);const left=SCMAX-scUses(scTmp.h);scTmp=null;scAcc=0;scWhy='';show('home');
  dlg(`<h3>불러오기 완료</h3><p class="note">코인 ${fmt(save.coins)} 선수 ${save.own.length}명 상태로 돌아왔다. 이 코드는 앞으로 ${left}번 더 쓸 수 있다.</p><button class="go" data-g="close">확인</button>`)}}
function scNeed(why){scWhy=why}
/* 저장 코드 사용 횟수: 같은 코드는 이 기기에서 최대 SCMAX번까지 불러올 수 있다 */
const SCMAX=2;
function scUsed(){try{const u=JSON.parse(localStorage.getItem('kn-used')||'{}');return u&&typeof u==='object'?u:{}}catch(e){return{}}}
function scUses(h){return +scUsed()[h]||0}
function scUse(h){const u=scUsed();u[h]=(+u[h]||0)+1;const k=Object.keys(u);if(k.length>60)delete u[k[0]];try{localStorage.setItem('kn-used',JSON.stringify(u))}catch(e){}}
const scSafe=()=>['home','up','tn'].includes(view)&&!betBusy&&!inv&&!rollId&&!rlBusy&&!evoRun&&$('rl').hidden&&$('evo').hidden&&$('dlg').hidden&&!(save.tn&&save.tn.st==='live');
setInterval(()=>{if(ONLINE||document.hidden)return;scAcc+=2;if((scAcc>=1200||scWhy)&&scSafe())scSave(scWhy?scWhy+' 날아가기 전에 저장 코드를 만들어 두자.':'20분 넘게 플레이했다. 창이 닫히면 진행이 사라지니까 지금까지 한 걸 저장 코드로 남겨 두자.')},2000);
/* 전체 스탯: 경기 코드의 실제 공식으로 계산한 선수별 세부 능력치 */
function stOf(o){const c=CATM[o.id],sk=o.sk,ov=ovrP(o)+(sk==='ace'?6:0),d=ov-70,h=k=>sk===k;
 return c.pos==='GK'?[['이동 속도',Math.round(100*(1+d*.008)*(h('react')?1.2:1)),'',170],['다이빙 정확도',Math.round(clamp(.15+d*.008+(h('glove')?.1:h('wall')?.05:0),.1,.46)*55),'%',26],['선방 범위',Math.round(clamp(24+d*.4+(h('glove')?10:h('wall')?4:0),18,60)),'',60],['확실히 잡는 슛 속도',Math.min(1600,700+d*8+(h('glove')?320:h('wall')?200:0)),'',1600],['강슛 캐치 확률',Math.round(Math.min(.9,.45+d*.01+(h('glove')?.35:0))*100),'%',90]]
 :[['이동 속도',Math.round(100*(1+d*.008)*(h('bolt')?1.12:1)),'',170],['슛 파워',Math.round(100*(1+d*.012)*(h('cannon')?1.18:1)),'',220],['태클 성공률',Math.round(Math.min(1,.85+d*.003+(h('steel')?.15:0))*100),'%',100],['볼 지키기',Math.round(d*.5+(h('shield')?15:0)),'%p',45]]}
function stCard(o,st){const c=CATM[o.id],ov=ovrP(o)+(o.sk==='ace'?6:0),hs=HSK[c.id],sk=[];if(o.sk)sk.push(`특수 능력 <b>${SK[o.sk].n}</b>`);if(hs)sk.push(`고유 스킬 <b>${hs.n}</b>`+(c.id==='dh'?` <b>${HSK.dhq.n}</b>`:''));
 return `<div class="sti"><div class="sth"><b style="color:${EVC[o.ev||0]||'var(--ink)'}">${nm(c)}</b>${tierB(c)}${st?'<span class="tb" style="--tc:var(--lime)">선발</span>':''}<small>${POS[c.pos]} · 능력치 ${ov}${o.sk==='ace'?' (오라 +6)':''} · 강화 +${o.lv}${o.ev?` · ${o.ev}진화`:''}</small></div>
 <div class="sts">${stOf(o).map(([n,v,u,mx])=>`<span>${n}</span><div class="stb"><i style="width:${clamp(v/mx*100,2,100)}%"></i></div><b>${v>0&&u==='%p'?'+':''}${v}${u}</b>`).join('')}</div>${sk.length?`<div class="stk">${sk.join(' · ')}</div>`:''}</div>`}
function statDlg(){const ln=lineup(),st=ln.filter(Boolean),bench=save.own.filter(o=>!save.line.includes(o.id)).sort((a,b)=>ovrP(b)-ovrP(a)),fld=st.filter(o=>CATM[o.id].pos!=='GK'),av=k=>fld.length?Math.round(fld.reduce((a,o)=>a+stOf(o)[k][1],0)/fld.length):0;
 dlg(`<h3>전체 스탯</h3><p class="note">경기에서 실제로 쓰는 공식으로 계산했다. 속도와 슛 파워는 능력치 70 선수가 100이다. 텐텐 같은 경기 중 버프는 빠져 있다.</p>
 <div class="sum"><div><b>${teamOvr()}</b><span>팀 능력치</span></div><div><b>${av(0)}</b><span>필드 평균 속도</span></div><div><b>${av(1)}</b><span>필드 평균 슛 파워</span></div></div>
 <div class="stl"><div class="stg">선발 ${st.length}명</div>${st.map(o=>stCard(o,1)).join('')}${bench.length?`<div class="stg">후보 ${bench.length}명</div>${bench.map(o=>stCard(o,0)).join('')}`:''}</div><button class="ghost" data-g="close">닫기</button>`)}
function dlg(h){$('dlgBox').innerHTML=h;$('dlg').hidden=false}
function checkBroke(){if(view==='game'||!bankrupt())return false;
 dlg(`<h3>파산</h3><p class="note">선발 ${missing().map(p=>POS[p]).join(' ')} 자리를 채울 선수가 없고 남은 코인과 후보 선수를 다 팔아도 영입할 돈이 모자란다. 구단이 파산했다.</p><button class="go" data-g="reset">바로 다시 시작</button>`);$('dlg').dataset.lock='1';return true}
function resetAll(){save=fresh(save.dk,save.names);save.mk=genMarket();store();tab='mine';pendSell=null;lastMsg=null;notice='';$('dlg').hidden=true;delete $('dlg').dataset.lock;show('home')}
function upgrade(id){const o=ownOf(id);if(!o)return;const k=upCost(o),lv=o.lv;if(lv>=MAXLV||save.coins<k)return;
 au();SFX.roll();save.coins-=k;store();rollId=id;notice='';lastMsg={id,cls:'wait',txt:'강화 중...'};renderUp();
 setTimeout(()=>{const ok=Math.random()*100<ODDS[lv],pn=protNeed(lv),short=!ok&&lv>0&&save.useProt&&save.prot>0&&save.prot<pn,guard=!ok&&lv>0&&save.useProt&&save.prot>=pn;if(guard)save.prot-=pn;o.lv=ok?lv+1:guard?lv:Math.max(0,lv-1);store();rollId=null;if(ok&&(lv+1>=5||['legend','hidden','mystery'].includes(CATM[id].tier)))scNeed(`${nm(CATM[id])} +${lv+1} 강화 성공!`);ok?SFX.up():guard?SFX.guard():SFX.down();
  lastMsg={id,cls:ok?'ok':'no',txt:ok?`강화 성공! +${lv} → +${lv+1} 이제 팔면 ${fmt(sellNet(o))} 코인`:guard?`강화 실패 하지만 보호권 ${pn}장이 막아줘서 +${lv} 그대로다 (남은 보호권 ${save.prot}개)`:lv>0?`강화 실패 +${lv} → +${lv-1}로 내려갔다${short?` (${lv+1}강 도전은 보호권 ${pn}장이 필요한데 ${save.prot}장뿐이라 못 막았다)`:''}`:'강화 실패 +0이라 그대로다'};
  if(view==='up')renderUp();else if(view==='home')renderHome()},1000)}
$('cards').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||rollId)return;const d=b.dataset;
 if(!d.s)pendSell=null;
 if(d.n)return renameDlg(d.n);
 if(d.u)return upgrade(d.u);
 if(d.r)return openRl(d.r);
 if(d.b){const c=CATM[d.b],ow=ownOf(c.id);if(ow){const pr=dupPrice(c);if(save.coins<pr)return;au();SFX.cash();save.coins-=pr;ow.dup=Math.min(99,(ow.dup||0)+1);save.mk=save.mk.filter(x=>x!==c.id);store();notice='';lastMsg={id:c.id,cls:'ok',txt:`${nm(c)} 중복 영입! 진화 재료 ${ow.dup}장이 됐다 내 선수 탭에서 진화할 수 있다`};return renderUp()}
  if(save.coins<c.price||save.own.length>=SQUAD)return;au();SFX.cash();save.coins-=c.price;save.own.push({id:c.id,lv:0});save.mk=save.mk.filter(x=>x!==c.id);autoFill();if(['legend','hidden','mystery'].includes(c.tier))scNeed(`${nm(c)} 영입 성공!`);
  notice='';lastMsg={id:c.id,cls:'ok',txt:`${nm(c)} 영입 완료! 내 선수 탭에서 선발로 넣을 수 있다`};return renderUp()}
 if(d.l){setLine(d.l);notice='';lastMsg={id:d.l,cls:'ok',txt:`${nm(CATM[d.l])} 선발 출전`};return renderUp()}
 if(d.e)return evoStart(d.e);
 if(d.s){const o=ownOf(d.s);if(!o)return;
  if(pendSell!==o.id){pendSell=o.id;lastMsg={id:o.id,cls:'wait',txt:`한 번 더 누르면 ${o.dup>0?'재료 1장이 '+fmt(matNet(o)):fmt(sellNet(o))} 코인에 판매된다`};return renderUp()}
  if(o.dup>0){const got=matNet(o);save.coins+=got;o.dup--;if(o.pzd>0)o.pzd--;store();pendSell=null;lastMsg={id:o.id,cls:'ok',txt:`재료 1장 판매 ${fmt(got)} 코인을 받았다 (남은 재료 ${o.dup}장)`};return renderUp()}
  const got=sellNet(o);save.coins+=got;save.own=save.own.filter(x=>x!==o);save.line=save.line.map(id=>id===o.id?null:id);autoFill();pendSell=null;lastMsg=null;
  notice=`${nm(CATM[o.id])} +${o.lv} 판매 완료 ${fmt(got)} 코인을 받았다`;return renderUp()}});
/* 스킬 룰렛 */
let rlId=null,rlRot=0,rlBusy=false,rlNew=null;
function segs(id){const p=poolOf(id),tot=p.reduce((a,k)=>a+SK[k].w,0);let acc=0;return p.map(k=>{const s0=acc/tot*360;acc+=SK[k].w;return{k,s0,s1:acc/tot*360,pct:SK[k].w/tot*100}})}
const SEGC={n:['#4ade80','#86efac'],r:['#38bdf8','#7dd3fc'],l:['#ffd84a','#ffd84a']};
function openRl(id){rlId=id;rlNew=null;const o=ownOf(id),sg=segs(id);let alt=0;
 $('wheel').style.background=`conic-gradient(${sg.map(x=>`${SEGC[SK[x.k].r][alt++%2]} ${x.s0}deg ${x.s1}deg`).join(',')})`;
 $('wheel').innerHTML=sg.map(x=>{const c=(x.s0+x.s1)/2;return `<span class="wl" style="transform:rotate(${c}deg) translateY(-88px)">${x.s1-x.s0>34?SK[x.k].n:'★'}</span>`}).join('');
 $('rlOdds').innerHTML=sg.map(x=>`<li><span style="color:${RAR[SK[x.k].r].c}">${SK[x.k].n}</span><i>${x.pct.toFixed(1)}%</i></li>`).join('');
 $('rlT').textContent=nm(CATM[id])+' 스킬 룰렛';$('rl').hidden=false;rlUI()}
function rlUI(){const o=ownOf(rlId),k=rlCost(rlId),cur=o.sk?SK[o.sk]:null;
 $('rlSub').textContent=cur?`지금 스킬 ${cur.n}. 새로 나온 스킬로 바꿀지 고를 수 있다`:'돌려서 나온 스킬이 바로 장착된다';
 if(rlBusy){$('rlRes').textContent='돌아가는 중...';$('rlAct').innerHTML='';return}
 if(rlNew&&o.sk&&rlNew!==o.sk){const n=SK[rlNew];$('rlRes').innerHTML=`<b style="color:${RAR[n.r].c}">${n.n}</b>${RAR[n.r].n} &nbsp; ${n.d}`;
  $('rlAct').innerHTML=`<button class="go" data-m="swap">${n.n}로 바꾸기</button><button class="ghost" data-m="keep">${cur.n} 유지</button>`;return}
 $('rlRes').innerHTML=rlNew?`<b style="color:${RAR[SK[rlNew].r].c}">${SK[rlNew].n}</b>${rlNew===o.sk?'장착 완료 &nbsp; ':''}${SK[rlNew].d}`:'';
 $('rlAct').innerHTML=`<button class="go" data-m="spin" ${save.coins<k?'disabled':''}>${save.coins<k?'코인 부족':`돌리기 ${fmt(k)} 코인`}</button><button class="ghost" data-m="close">닫기</button>`}
function spin(){const k=rlCost(rlId);if(rlBusy||save.coins<k)return;au();SFX.spin();save.coins-=k;store();coinsUI();rlBusy=true;rlNew=null;rlUI();
 const sg=segs(rlId);let r=Math.random()*sg[sg.length-1].s1/360*100,pick=sg[sg.length-1];
 {let acc=0;for(const x of sg){acc+=x.pct;if(r<acc){pick=x;break}}}
 const a=pick.s0+(pick.s1-pick.s0)*(.2+Math.random()*.6),cur=((rlRot%360)+360)%360;
 rlRot+=360*6+((360-a)-cur+720)%360;$('wheel').style.transform=`rotate(${rlRot}deg)`;
 setTimeout(()=>{rlBusy=false;const o=ownOf(rlId);rlNew=pick.k;SFX.up();if(!o.sk){o.sk=pick.k;store()}if(SK[pick.k].r==='l')scNeed(`레전드 특수 능력 ${SK[pick.k].n} 획득!`);rlUI();if(view==='up')renderUp();if(view==='home')renderHome()},matchMedia('(prefers-reduced-motion: reduce)').matches?700:3700)}
$('rl').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(e.target===$('rl')&&!rlBusy){$('rl').hidden=true;return}if(!b||b.disabled)return;const m=b.dataset.m,o=ownOf(rlId);
 if(m==='spin')spin();else if(m==='close'){$('rl').hidden=true}
 else if(m==='swap'){o.sk=rlNew;store();rlUI();renderUp()}else if(m==='keep'){rlNew=null;rlUI()}});
$('protbar').addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b||b.disabled||rollId)return;
 if(b.dataset.x==='buyprot'){if(save.coins<PROT)return;save.coins-=PROT;save.prot++;store();lastMsg=null;notice=`보호권을 샀다. 지금 ${save.prot}개 있다`}
 else if(b.dataset.x==='tog'){save.useProt=!save.useProt;store();notice=''}renderUp()});
/* 등급별 등장 확률: 지금 보유 선수를 뺀 시장 풀로 새로 고침을 여러 번 시뮬레이션해서 계산한다 */
let oddsCache={k:'',v:null};
function tierOdds(){const k=save.own.map(o=>o.id).sort().join();if(oddsCache.k===k&&oddsCache.v)return oddsCache.v;
 const N=4000,cnt={youth:0,silver:0,gold:0,legend:0,hidden:0,mystery:0},slot={youth:0,silver:0,gold:0,legend:0,hidden:0,mystery:0};let tot=0;
 for(let i=0;i<N;i++){const ids=genMarket(),seen=new Set();for(const id of ids){const t=CATM[id].tier;slot[t]++;tot++;seen.add(t)}seen.forEach(t=>cnt[t]++)}
 const v={};for(const t in cnt)v[t]={any:cnt[t]/N*100,per:tot?slot[t]/tot*100:0};oddsCache={k,v};return v}
function oddsHtml(){const o=tierOdds(),f=x=>x>=99.95?'100':x<.05?'0':x.toFixed(1);
 return '<span class="ot">새로 고침 한 번에 그 등급이 1명 이상 나올 확률 (괄호는 한 자리당 확률)</span>'+['youth','silver','gold','legend','hidden','mystery'].map(t=>`<span class="${t==='mystery'?'mysx':''}" style="color:${TIER[t].c}">${TIER[t].n} <b>${f(o[t].any)}%</b> <span style="color:var(--mut)">(${f(o[t].per)}%)</span></span>`).join('')+(CAT.filter(c=>c.tier==='hidden').every(c=>ownOf(c.id))?'<span style="color:var(--mut)">히든 선수는 모두 보유 중이라 나오지 않는다</span>':'')+(ownOf('ms')?'<span style="color:var(--mut)">??? 선수는 이미 보유 중이라 나오지 않는다</span>':'')}
$('bRef').onclick=()=>{if(save.coins<REFRESH||rollId)return;const hv=save.mk.filter(id=>['hidden','mystery'].includes(CATM[id].tier));
 if(hv.length){dlg(`<h3>정말 새로고침 하시겠습니까?</h3><p class="note">지금 시장에 ${hv.map(id=>`${tierB(CATM[id])} <b>${nm(CATM[id])}</b>`).join(' ')} 선수가 있다. 새로고침하면 이 선수는 시장에서 사라진다.</p><button class="go" data-g="refgo">새로고침 (${fmt(REFRESH)} 코인)</button><button class="ghost" data-g="close">취소</button>`);return}doRef()};
function doRef(){if(save.coins<REFRESH||rollId)return;save.coins-=REFRESH;save.mk=genMarket();store();lastMsg=null;pendSell=null;
 notice=save.mk.includes('ms')?'??? 등급 '+nm(CATM.ms)+' 등장!':(h=>h?'히든 선수 '+nm(CATM[h])+' 등장!':'')(save.mk.find(id=>CATM[id].tier==='hidden'));renderUp()}
function renameDlg(id){const c=CATM[id];dlg(`<h3>이름 바꾸기</h3><p class="note">기본 이름 ${c.name}. 10글자까지 쓸 수 있다.</p><input class="nin" id="nin" maxlength="10" autocomplete="off"><button class="go" data-g="nsave" data-id="${id}">저장</button><button class="ghost" data-g="nreset" data-id="${id}">기본 이름으로</button><button class="ghost" data-g="close">취소</button>`);
 const i=$('nin');i.value=nm(c);try{i.focus();i.select()}catch(e){}}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;tab=b.dataset.t;pendSell=null;lastMsg=null;notice='';renderUp()});
$('flt').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;flt=b.dataset.f;lastMsg=null;renderUp()});

/* 코인 도박: 앞뒤 반반 맞히면 두 배 */
let betBusy=false,cRot=0,betHist=[];const BETFEE=.2;
function renderBet(){const a=$('bamt'),v=Math.floor(+a.value||0);a.max=save.coins;
 if(!betBusy&&(v<1||v>save.coins))a.value=save.coins?Math.max(1,Math.floor(save.coins*.1)):'';
 document.querySelectorAll('[data-side]').forEach(b=>b.disabled=betBusy||save.coins<1);
 document.querySelectorAll('#bq button').forEach(b=>b.disabled=betBusy||save.coins<1);
 betWin();
 $('bhist').innerHTML=betHist.map(h=>`<i class="${h.w?'w':'l'}">${h.w?'+':'-'}${fmt(h.a)}</i>`).join('');
 if(save.coins<1&&!betBusy&&!$('bmsg').textContent)$('bmsg').textContent='걸 코인이 없다. 경기를 뛰어서 벌어오자.';
 coinsUI();checkBroke()}
$('bq').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b||betBusy||save.coins<1)return;$('bamt').value=Math.max(1,Math.floor(save.coins*+b.dataset.q));betWin()});
/* 맞히면 받는 코인 미리 보기 */
function betWin(){const v=Math.floor(+$('bamt').value||0),el=$('bwin');if(v<1){el.textContent='';return}const fee=Math.round(v*BETFEE);el.innerHTML=`맞히면 ${fmt(v*2-fee)} 코인을 받는다 <small>(수익 ${fmt(v-fee)} · 수수료 ${fmt(fee)})</small>`}
$('bamt').addEventListener('input',betWin);
document.querySelectorAll('[data-side]').forEach(b=>b.addEventListener('click',()=>{if(betBusy)return;const side=+b.dataset.side,amt=Math.floor(+$('bamt').value||0),m=$('bmsg');
 if(amt<1||amt>save.coins){m.className='msg no';m.textContent=`걸 코인은 1부터 ${fmt(save.coins)} 사이로 정해줘`;return}
 au();SFX.flip();betBusy=true;save.coins-=amt;store();m.className='msg wait';m.textContent=`${fmt(amt)} 코인을 ${side?'뒤':'앞'}에 걸었다...`;renderBet();
 const res=Math.random()<.5?0:1,fee=Math.round(amt*BETFEE),pay=amt*2-fee;if(res===side){save.coins+=pay;store()}const base=cRot+1800;cRot=base+((res*180-base%360)+360)%360;$('c3').style.transform=`rotateY(${cRot}deg)`;
 setTimeout(()=>{const w=res===side;w?SFX.cash():SFX.down();betBusy=false;betHist.unshift({w,a:amt});betHist=betHist.slice(0,12);
  m.className='msg '+(w?'ok':'no');m.textContent=w?`${res?'뒤':'앞'}! 맞혔다 ${fmt(pay)} 코인을 받았다 (수수료 ${fmt(fee)} 코인 제외)`:`${res?'뒤':'앞'}... 틀렸다 ${fmt(amt)} 코인을 잃었다`;renderBet()},
  matchMedia('(prefers-reduced-motion: reduce)').matches?450:1550)}));
/* 주식 투자: 가상 축구 용품 회사 4곳 1주 단위로 사고 15초 동안 실시간으로 움직이며 중간에 팔 수 있다 최고 +100% 최저 -90% 매수 수수료 3% 거래가 끝나면 주가는 다시 처음 가격으로 */
const COMP=[{id:'gl',n:'그립킹 글러브',s:'골키퍼 장갑',bp:1200,v:.35,d:.004,rk:'낮음',c:'#facc15'},{id:'bl',n:'스핀볼',s:'축구공',bp:3000,v:.55,d:.033,rk:'보통',c:'#f1f7f2'},{id:'un',n:'핏라인 유니폼',s:'유니폼',bp:7500,v:.7,d:.098,rk:'높음',c:'#60a5fa'},{id:'tf',n:'그린필드 터프',s:'인조 잔디',bp:18000,v:.85,d:.213,rk:'매우 높음',c:'#4ade80'}];
const STN=60,STDUR=15000,LMIN=Math.log(.1),LMAX=Math.log(2),STFEE=.03;let stSel='gl',inv=null,stHist=[];
const randn=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v)};
const sprice=c=>c.bp;
/* 매수 수수료: 1주 값에 3% 를 더 낸다. 어떤 매도 전략을 써도 피할 수 없는 고정 손해라 반복 투자로 돈을 버는 길을 막는다 */
const bcost=(pr,q)=>Math.round(pr*q*(1+STFEE)),bmax=pr=>Math.floor(save.coins/(pr*(1+STFEE)));
function stPath(c){let m=1;const pts=[0];for(let i=1;i<=STN;i++){m=clamp(m+randn()*c.v/Math.sqrt(STN)-c.d/STN,.1,2);pts.push(Math.log(m))}return{lr:pts[STN],pts}}
const pctTxt=x=>(x>=0?'+':'')+(x*100).toFixed(1)+'%';
function setPnl(lb,g,pc){$('stPnlL').textContent=lb;const v=$('stPnlV');v.textContent=g==null?'0 코인':`${g>=0?'+':''}${fmt(g)} 코인 (${pctTxt(pc)})`;v.className=g==null||g===0?'':g>0?'up':'dn'}
const stEl=()=>inv?(inv.wait?inv.pz:performance.now())-inv.t0:0;
function stBtns(mx){const a=$('bInv'),b=$('bSell');if(!inv){if(mx==null)mx=bmax(sprice(COMP.find(x=>x.id===stSel)));a.disabled=mx<1;a.textContent=mx<1?'코인 부족':'매수';b.disabled=true;b.textContent='매도';return}
 if(inv.wait){a.disabled=false;a.textContent='계속 보유';b.disabled=false;return}const e=stEl();a.disabled=true;a.textContent=e<5000?'5초에 선택':e<10000?'10초에 선택':'15초 자동 매도';b.disabled=true}
function curLR(){const k=Math.min(1,stEl()/STDUR),f=k*STN,n=Math.floor(f);return n>=STN?inv.pts[STN]:inv.pts[n]+(inv.pts[n+1]-inv.pts[n])*(f-n)}
function drawSt(){const svg=$('stSvg'),W2=svg.clientWidth||600,H2=svg.clientHeight||240,pl=8,pr=W2<520?44:56,pt=10,pb=24,iw=W2-pl-pr,ih=H2-pt-pb;
 const X=i=>pl+i/STN*iw,Y=v=>pt+(LMAX-v)/(LMAX-LMIN)*ih;let g='';
 for(const m of [2,1.5,1,.5,.1]){const v=Math.log(m);g+=`<line x1="${pl}" x2="${pl+iw}" y1="${Y(v)}" y2="${Y(v)}" stroke="${m===1?'rgba(255,255,255,.45)':'rgba(255,255,255,.1)'}" stroke-width="1" ${m===1?'':'stroke-dasharray="3 4"'}/><text x="${W2-4}" y="${Y(v)+4}" text-anchor="end" fill="#9db8a6" font-size="12">${m>=1?'+':''}${Math.round((m-1)*100)}%</text>`}
 for(const sx of [0,5,10,15])g+=`<text x="${X(sx/15*STN)}" y="${H2-6}" text-anchor="${sx===0?'start':sx===15?'end':'middle'}" fill="#9db8a6" font-size="12">${sx}초</text>`;
 if(inv){const k=Math.min(1,stEl()/STDUR),f=k*STN,n=Math.floor(f),pts=inv.pts.slice(0,n+1);
  if(n<STN)pts.push(curLR());const cur=pts[pts.length-1],col=cur>=0?'#c6f432':'#ff6b5e',m=Math.exp(cur),val=Math.round(inv.q*inv.p*m);
  const line=pts.map((v,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(''),lx=X(pts.length-1);
  g+=`<path d="${line}L${lx.toFixed(1)} ${Y(0)}L${X(0)} ${Y(0)}Z" fill="${col}" opacity=".12"/><path d="${line}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${lx}" cy="${Y(cur)}" r="5" fill="${col}"/>`;
  $('stPct').textContent=pctTxt(m-1);$('stPct').className=cur>=0?'up':'dn';$('stVal').textContent=`${fmt(inv.q)}주 · 매수가 ${fmt(inv.p)} → 지금 ${fmt(Math.round(inv.p*m))} · 평가 ${fmt(val)} 코인`;$('bSell').textContent=`매도 ${fmt(val)} 코인`;setPnl('지금 팔면 수익',val-inv.cost,val/inv.cost-1)}
 svg.setAttribute('viewBox',`0 0 ${W2} ${H2}`);svg.innerHTML=g}
const stRo=new ResizeObserver(()=>drawSt());stRo.observe($('stFig'));
function costTxt(){const c=COMP.find(x=>x.id===stSel),pr=sprice(c),q=Math.floor(+$('samt').value||0),mx=bmax(pr);$('scost').textContent=`1주 ${fmt(pr)} 코인 + 수수료 3% · ${fmt(Math.max(0,q))}주면 ${fmt(bcost(pr,Math.max(0,q)))} 코인 · 최대 ${fmt(mx)}주까지 살 수 있다`}
function renderStk(){const c=COMP.find(x=>x.id===stSel),pr=sprice(c),mx=bmax(pr);
 $('cos').innerHTML=COMP.map(x=>{return `<button class="co${x.id===stSel?' on':''}" data-co="${x.id}" ${inv?'disabled':''}><span class="cn"><i style="background:${x.c}"></i>${x.n}</span><span class="cs">${x.s} &nbsp; 변동 ${x.rk}</span><span class="cp">1주 <b>${fmt(sprice(x))}</b> 코인</span></button>`}).join('');
 if(!inv){$('stName').textContent=c.n;$('stSub').textContent=`${c.s} 회사 · 1주 ${fmt(pr)} 코인 · 변동 ${c.rk}`;$('stPct').textContent='0.0%';$('stPct').className='';$('stVal').textContent='매수하면 15초 동안 주가가 움직인다';$('bSell').textContent='매도';if(!stHist.length)setPnl('내 수익',null)}
 const a=$('samt'),v=Math.floor(+a.value||0);a.max=Math.max(1,mx);if(!inv&&(v<1||v>mx))a.value=mx?Math.max(1,Math.min(10,mx)):'';
 stBtns(mx);
 $('shist').innerHTML=stHist.map(h=>`<i class="${h.g>=0?'w':'l'}">${h.n} ${h.g>=0?'+':''}${fmt(h.g)}</i>`).join('');
 costTxt();drawSt();coinsUI();checkBroke()}
$('cos').addEventListener('click',e=>{const b=e.target.closest('[data-co]');if(!b||inv)return;stSel=b.dataset.co;$('stMsg').textContent='';renderStk()});
$('sq').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b||inv)return;const mx=bmax(sprice(COMP.find(x=>x.id===stSel))),q=b.dataset.q;if(mx<1)return;$('samt').value=q==='max'?mx:q==='half'?Math.max(1,Math.floor(mx/2)):Math.min(mx,+q);costTxt()});
$('samt').addEventListener('input',costTxt);
$('bInv').onclick=()=>{if(inv){if(inv.wait)stHold();return}const c=COMP.find(x=>x.id===stSel),pr=sprice(c),q=Math.floor(+$('samt').value||0),m=$('stMsg'),cost=bcost(pr,q);
 if(q<1||cost>save.coins){m.className='msg no';m.textContent=`살 수 있는 수량은 1주부터 ${fmt(bmax(pr))}주까지야`;return}
 const pth=stPath(c);au();SFX.tick();bgmDuck(1);save.coins-=cost;save.pend={id:c.id,q,p:pr,lr:pth.lr};store();
 inv={c,q,p:pr,cost,pts:pth.pts,t0:performance.now()};m.className='msg wait';m.textContent=`${c.n} ${fmt(q)}주 매수 (${fmt(cost)} 코인 · 수수료 포함) 5초와 10초에 팔지 말지 고를 수 있다`;renderStk();setPnl('지금 팔면 수익',0,0);try{$('stBox').scrollIntoView({behavior:'smooth',block:'nearest'})}catch(e){}
 const tick=()=>{if(!inv)return;
  if(!inv.wait){const e0=performance.now()-inv.t0;for(const cp of [5000,10000])if(e0>=cp&&!inv['c'+cp]){inv['c'+cp]=1;inv.wait=1;inv.pz=inv.t0+cp;SFX.tick();const ms=$('stMsg');ms.className='msg wait';ms.textContent=`${cp/1000}초! 지금 매도할까 계속 보유할까?`;stBtns();break}}
  drawSt();if(inv.wait){requestAnimationFrame(tick);return}const el=stEl(),k=Math.min(1,el/STDUR),n=Math.floor(k*STN),rem=Math.ceil((STDUR-el)/1000);
  if(n!==inv.ln){inv.ln=n;stBtns();SFX.blip(clamp(inv.pts[Math.min(n,STN)]*.25,-.3,.3));if(rem<=6&&n%2===0)SFX.hb()}if(rem<=3&&rem>0&&rem!==inv.lc){inv.lc=rem;SFX.cd(rem)}
  if(el<STDUR)requestAnimationFrame(tick);else settle(false)};requestAnimationFrame(tick)};
$('bSell').onclick=()=>{if(inv&&inv.wait)settle(true)};
function stHold(){inv.t0+=performance.now()-inv.pz;inv.wait=0;const ms=$('stMsg');ms.className='msg wait';ms.textContent=inv.c10000?'계속 보유! 15초에 자동으로 팔린다':'계속 보유! 10초에 한 번 더 고를 수 있다';stBtns()}
function settle(early){const I=inv,lr=early?curLR():I.pts[STN],m=Math.exp(lr),back=Math.round(I.q*I.p*m),g=back-I.cost;g>=0?SFX.cash():SFX.down();bgmDuck(0);
 save.coins+=back;save.pend=null;store();
 drawSt();inv=null;stHist.unshift({n:I.c.n,g});stHist=stHist.slice(0,10);
 const ms=$('stMsg');ms.className='msg '+(g>=0?'ok':'no');ms.textContent=`${early?'매도':'자동 매도'} ${I.c.n} ${fmt(I.q)}주 ${pctTxt(m-1)} · ${fmt(back)} 코인을 받았다 (${g>=0?'+':''}${fmt(g)})`;
 renderStk();$('stPct').textContent=pctTxt(m-1);$('stPct').className=lr>=0?'up':'dn';$('stVal').textContent=`${fmt(I.q)}주 · 매수가 ${fmt(I.p)} → 매도가 ${fmt(Math.round(I.p*m))}`;setPnl('이번 거래 수익',g,back/I.cost-1)}
$('bStk').onclick=()=>{$('stMsg').textContent='';show('stk')};$('bBack3').onclick=()=>{if(!inv)show('home')};
$('bBet').onclick=()=>{$('bmsg').textContent='';show('bet')};$('bBack2').onclick=()=>{if(!betBusy)show('home')};
$('bStart').onclick=()=>startGame();$('bTest').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)startGame(b.dataset.t)});
$('bTCoin').onclick=()=>{save.coins+=10000;store();coinsUI();au();SFX.cash();const b=$('bTCoin');b.textContent='+10,000 코인 받음!';clearTimeout(b._t);b._t=setTimeout(()=>b.textContent='코인 +10,000',900)};
{const TH='d007c26d28a81e10dd68d96d105376b76d2b81abfe41da34b4cb18e9a35045d2';const tchk=async()=>{let ok=false;try{const k=location.hash.slice(1);if(k){const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(k));ok=[...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join('')===TH}}catch(e){}$('bTest').hidden=!ok};addEventListener('hashchange',tchk);tchk()}
$('bStat').onclick=statDlg;$('bSave').onclick=()=>scSave('');$('bLoad').onclick=scLoadDlg;
$('bReset').onclick=()=>dlg(`<h3>새로 시작하기</h3><p class="note">코인과 선수와 강화 단계와 스킬이 전부 처음 상태로 돌아간다. 되돌릴 수 없다.</p><button class="go" data-g="reset">새로 시작</button><button class="ghost" data-g="close">취소</button>`);
$('dlg').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b){if(e.target===$('dlg')&&!$('dlg').dataset.lock)$('dlg').hidden=true;return}const g=b.dataset.g;if(g==='scopy'||g==='sload'||g==='sapply'){scAct(g);return}if(g==='refgo'){$('dlg').hidden=true;doRef();return}if(g==='reset')resetAll();
 else if(g==='nsave'||g==='nreset'){const id=b.dataset.id,v=g==='nsave'?cleanName($('nin').value):'';if(v&&v!==CATM[id].name)save.names[id]=v;else delete save.names[id];store();$('dlg').hidden=true;if(view==='up')renderUp();else renderHome()}
 else $('dlg').hidden=true});
$('dlgBox').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='nin'){e.preventDefault();const b=$('dlgBox').querySelector('[data-g=nsave]');if(b)b.click()}});$('bUp').onclick=()=>show('up','mine');$('bMk').onclick=()=>show('up','market');$('bBack').onclick=()=>show('home');$('logo').onclick=()=>{if(view!=='game'&&!betBusy&&!inv)show('home')};$('bPause').onclick=pause;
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
})();
