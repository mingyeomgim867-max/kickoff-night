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
/* 코인 상한: 1,000만을 넘으면 기록을 초기화한다 (난이도와 달리기 키 설정은 남긴다)
   초기화 안내에는 이유를 적지 않는다 */
const COINCAP=1e7;
function capWipe(){const dk=save.dk,rk=save.rk;save=fresh(dk);if(rk)save.rk=rk;save.mk=genMarket();diff=DIFF[save.dk];autoFill();store();scAcc=0;scWhy='';show('home');
 dlg(`<h3>기록 초기화</h3><p class="note">기록이 초기화됐다. 처음부터 다시 시작한다.</p><button class="go" data-g="close">확인</button>`)}
const scSafe=()=>['home','up','tn'].includes(view)&&!betBusy&&!inv&&!rollId&&!rlBusy&&!evoRun&&$('rl').hidden&&$('evo').hidden&&$('dlg').hidden&&!(save.tn&&save.tn.st==='live');
setInterval(()=>{if(ONLINE||document.hidden)return;scAcc+=2;if((scAcc>=1200||scWhy)&&scSafe())scSave(scWhy?scWhy+' 날아가기 전에 저장 코드를 만들어 두자.':'20분 넘게 플레이했다. 창이 닫히면 진행이 사라지니까 지금까지 한 걸 저장 코드로 남겨 두자.')},2000);
/* 상한을 넘었으면 경기와 연출이 끝난 안전한 때를 기다렸다가 조용히 초기화한다.
   저장 코드 타이머는 온라인에서 멈추므로 따로 둔다.
   주식과 도박 화면도 검사 대상에 넣는다. 그 화면에 계속 머무르면서 상한을 넘긴
   코인을 더 불리는 길을 막기 위해서다 (거래가 진행 중일 때는 끝날 때까지 미룬다) */
const capSafe=()=>view!=='game'&&!betBusy&&!inv&&!rollId&&!rlBusy&&!evoRun&&$('rl').hidden&&$('evo').hidden&&$('dlg').hidden&&!(save.tn&&save.tn.st==='live');
setInterval(()=>{if(document.hidden)return;if(save.coins>COINCAP&&capSafe())capWipe()},2000);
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
/* 주식 투자: 가상 축구 용품 회사 4곳 1주 단위로 사고 15초 동안 실시간으로 움직이며 중간에 팔 수 있다 최고 +150% 최저 -90% 거래가 끝나면 주가는 다시 처음 가격으로 */
const COMP=[{id:'gl',n:'그립킹 글러브',s:'골키퍼 장갑',bp:1200,v:.35,rk:'낮음',c:'#facc15'},{id:'bl',n:'스핀볼',s:'축구공',bp:3000,v:.55,rk:'보통',c:'#f1f7f2'},{id:'un',n:'핏라인 유니폼',s:'유니폼',bp:7500,v:.7,rk:'높음',c:'#60a5fa'},{id:'tf',n:'그린필드 터프',s:'인조 잔디',bp:18000,v:.85,rk:'매우 높음',c:'#4ade80'}];
const STN=60,STDUR=15000,LMIN=Math.log(.1),LMAX=Math.log(2.5);let stSel='gl',inv=null,stHist=[];
const randn=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v)};
const sprice=c=>c.bp;
function stPath(c){let m=1;const pts=[0];for(let i=1;i<=STN;i++){m=clamp(m+randn()*c.v/Math.sqrt(STN),.1,2.5);pts.push(Math.log(m))}return{lr:pts[STN],pts}}
const pctTxt=x=>(x>=0?'+':'')+(x*100).toFixed(1)+'%';
function setPnl(lb,g,pc){$('stPnlL').textContent=lb;const v=$('stPnlV');v.textContent=g==null?'0 코인':`${g>=0?'+':''}${fmt(g)} 코인 (${pctTxt(pc)})`;v.className=g==null||g===0?'':g>0?'up':'dn'}
const stEl=()=>inv?(inv.wait?inv.pz:performance.now())-inv.t0:0;
function stBtns(mx){const a=$('bInv'),b=$('bSell');if(!inv){if(mx==null)mx=Math.floor(save.coins/sprice(COMP.find(x=>x.id===stSel)));a.disabled=mx<1;a.textContent=mx<1?'코인 부족':'매수';b.disabled=true;b.textContent='매도';return}
 if(inv.wait){a.disabled=false;a.textContent='계속 보유';b.disabled=false;return}const e=stEl();a.disabled=true;a.textContent=e<5000?'5초에 선택':e<10000?'10초에 선택':'15초 자동 매도';b.disabled=true}
function curLR(){const k=Math.min(1,stEl()/STDUR),f=k*STN,n=Math.floor(f);return n>=STN?inv.pts[STN]:inv.pts[n]+(inv.pts[n+1]-inv.pts[n])*(f-n)}
function drawSt(){const svg=$('stSvg'),W2=svg.clientWidth||600,H2=svg.clientHeight||240,pl=8,pr=W2<520?44:56,pt=10,pb=24,iw=W2-pl-pr,ih=H2-pt-pb;
 const X=i=>pl+i/STN*iw,Y=v=>pt+(LMAX-v)/(LMAX-LMIN)*ih;let g='';
 for(const m of [2.5,2,1.5,1,.5,.1]){const v=Math.log(m);g+=`<line x1="${pl}" x2="${pl+iw}" y1="${Y(v)}" y2="${Y(v)}" stroke="${m===1?'rgba(255,255,255,.45)':'rgba(255,255,255,.1)'}" stroke-width="1" ${m===1?'':'stroke-dasharray="3 4"'}/><text x="${W2-4}" y="${Y(v)+4}" text-anchor="end" fill="#9db8a6" font-size="12">${m>=1?'+':''}${Math.round((m-1)*100)}%</text>`}
 for(const sx of [0,5,10,15])g+=`<text x="${X(sx/15*STN)}" y="${H2-6}" text-anchor="${sx===0?'start':sx===15?'end':'middle'}" fill="#9db8a6" font-size="12">${sx}초</text>`;
 if(inv){const k=Math.min(1,stEl()/STDUR),f=k*STN,n=Math.floor(f),pts=inv.pts.slice(0,n+1);
  if(n<STN)pts.push(curLR());const cur=pts[pts.length-1],col=cur>=0?'#c6f432':'#ff6b5e',m=Math.exp(cur),val=Math.round(inv.q*inv.p*m);
  const line=pts.map((v,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(''),lx=X(pts.length-1);
  g+=`<path d="${line}L${lx.toFixed(1)} ${Y(0)}L${X(0)} ${Y(0)}Z" fill="${col}" opacity=".12"/><path d="${line}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${lx}" cy="${Y(cur)}" r="5" fill="${col}"/>`;
  $('stPct').textContent=pctTxt(m-1);$('stPct').className=cur>=0?'up':'dn';$('stVal').textContent=`${fmt(inv.q)}주 · 매수가 ${fmt(inv.p)} → 지금 ${fmt(Math.round(inv.p*m))} · 평가 ${fmt(val)} 코인`;$('bSell').textContent=`매도 ${fmt(val)} 코인`;setPnl('지금 팔면 수익',val-inv.q*inv.p,m-1)}
 svg.setAttribute('viewBox',`0 0 ${W2} ${H2}`);svg.innerHTML=g}
const stRo=new ResizeObserver(()=>drawSt());stRo.observe($('stFig'));
function costTxt(){const c=COMP.find(x=>x.id===stSel),pr=sprice(c),q=Math.floor(+$('samt').value||0),mx=Math.floor(save.coins/pr);$('scost').textContent=`1주 ${fmt(pr)} 코인 · ${fmt(Math.max(0,q))}주면 ${fmt(Math.max(0,q)*pr)} 코인 · 최대 ${fmt(mx)}주까지 살 수 있다`}
function renderStk(){const c=COMP.find(x=>x.id===stSel),pr=sprice(c),mx=Math.floor(save.coins/pr);
 $('cos').innerHTML=COMP.map(x=>{return `<button class="co${x.id===stSel?' on':''}" data-co="${x.id}" ${inv?'disabled':''}><span class="cn"><i style="background:${x.c}"></i>${x.n}</span><span class="cs">${x.s} &nbsp; 변동 ${x.rk}</span><span class="cp">1주 <b>${fmt(sprice(x))}</b> 코인</span></button>`}).join('');
 if(!inv){$('stName').textContent=c.n;$('stSub').textContent=`${c.s} 회사 · 1주 ${fmt(pr)} 코인 · 변동 ${c.rk}`;$('stPct').textContent='0.0%';$('stPct').className='';$('stVal').textContent='매수하면 15초 동안 주가가 움직인다';$('bSell').textContent='매도';if(!stHist.length)setPnl('내 수익',null)}
 const a=$('samt'),v=Math.floor(+a.value||0);a.max=Math.max(1,mx);if(!inv&&(v<1||v>mx))a.value=mx?Math.max(1,Math.min(10,mx)):'';
 stBtns(mx);
 $('shist').innerHTML=stHist.map(h=>`<i class="${h.g>=0?'w':'l'}">${h.n} ${h.g>=0?'+':''}${fmt(h.g)}</i>`).join('');
 costTxt();drawSt();coinsUI();checkBroke()}
$('cos').addEventListener('click',e=>{const b=e.target.closest('[data-co]');if(!b||inv)return;stSel=b.dataset.co;$('stMsg').textContent='';renderStk()});
$('sq').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b||inv)return;const mx=Math.floor(save.coins/sprice(COMP.find(x=>x.id===stSel))),q=b.dataset.q;if(mx<1)return;$('samt').value=q==='max'?mx:q==='half'?Math.max(1,Math.floor(mx/2)):Math.min(mx,+q);costTxt()});
$('samt').addEventListener('input',costTxt);
$('bInv').onclick=()=>{if(inv){if(inv.wait)stHold();return}const c=COMP.find(x=>x.id===stSel),pr=sprice(c),q=Math.floor(+$('samt').value||0),m=$('stMsg'),cost=q*pr;
 if(q<1||cost>save.coins){m.className='msg no';m.textContent=`살 수 있는 수량은 1주부터 ${fmt(Math.floor(save.coins/pr))}주까지야`;return}
 const pth=stPath(c);au();SFX.tick();bgmDuck(1);save.coins-=cost;save.pend={id:c.id,q,p:pr,lr:pth.lr};store();
 inv={c,q,p:pr,pts:pth.pts,t0:performance.now()};m.className='msg wait';m.textContent=`${c.n} ${fmt(q)}주 매수 (${fmt(cost)} 코인) 5초와 10초에 팔지 말지 고를 수 있다`;renderStk();setPnl('지금 팔면 수익',0,0);try{$('stBox').scrollIntoView({behavior:'smooth',block:'nearest'})}catch(e){}
 const tick=()=>{if(!inv)return;
  if(!inv.wait){const e0=performance.now()-inv.t0;for(const cp of [5000,10000])if(e0>=cp&&!inv['c'+cp]){inv['c'+cp]=1;inv.wait=1;inv.pz=inv.t0+cp;SFX.tick();const ms=$('stMsg');ms.className='msg wait';ms.textContent=`${cp/1000}초! 지금 매도할까 계속 보유할까?`;stBtns();break}}
  drawSt();if(inv.wait){requestAnimationFrame(tick);return}const el=stEl(),k=Math.min(1,el/STDUR),n=Math.floor(k*STN),rem=Math.ceil((STDUR-el)/1000);
  if(n!==inv.ln){inv.ln=n;stBtns();SFX.blip(clamp(inv.pts[Math.min(n,STN)]*.25,-.3,.3));if(rem<=6&&n%2===0)SFX.hb()}if(rem<=3&&rem>0&&rem!==inv.lc){inv.lc=rem;SFX.cd(rem)}
  if(el<STDUR)requestAnimationFrame(tick);else settle(false)};requestAnimationFrame(tick)};
$('bSell').onclick=()=>{if(inv&&inv.wait)settle(true)};
function stHold(){inv.t0+=performance.now()-inv.pz;inv.wait=0;const ms=$('stMsg');ms.className='msg wait';ms.textContent=inv.c10000?'계속 보유! 15초에 자동으로 팔린다':'계속 보유! 10초에 한 번 더 고를 수 있다';stBtns()}
function settle(early){const I=inv,lr=early?curLR():I.pts[STN],m=Math.exp(lr),back=Math.round(I.q*I.p*m),g=back-I.q*I.p;g>=0?SFX.cash():SFX.down();bgmDuck(0);
 save.coins+=back;save.pend=null;store();
 drawSt();inv=null;stHist.unshift({n:I.c.n,g});stHist=stHist.slice(0,10);
 const ms=$('stMsg');ms.className='msg '+(g>=0?'ok':'no');ms.textContent=`${early?'매도':'자동 매도'} ${I.c.n} ${fmt(I.q)}주 ${pctTxt(m-1)} · ${fmt(back)} 코인을 받았다 (${g>=0?'+':''}${fmt(g)})`;
 renderStk();$('stPct').textContent=pctTxt(m-1);$('stPct').className=lr>=0?'up':'dn';$('stVal').textContent=`${fmt(I.q)}주 · 매수가 ${fmt(I.p)} → 매도가 ${fmt(Math.round(I.p*m))}`;setPnl('이번 거래 수익',g,m-1)}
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

