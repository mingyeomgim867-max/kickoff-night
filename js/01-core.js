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
 if(s.pend&&isFinite(+s.pend.q)&&isFinite(+s.pend.p)&&isFinite(+s.pend.lr)){const q=Math.max(0,Math.floor(+s.pend.q)),pr=Math.max(0,+s.pend.p),lr=clamp(+s.pend.lr,Math.log(.1),Math.log(2.5));save.coins+=Math.round(q*pr*Math.exp(lr))}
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
