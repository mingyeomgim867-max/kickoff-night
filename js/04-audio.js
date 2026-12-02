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

