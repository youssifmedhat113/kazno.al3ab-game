{
const $=s=>document.querySelector(s), app=$('#app'), COL=['--c0','--c1','--c2','--c3'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const BUZZ=25, ANS=12, SING=30;
// NET موجود بس في نسخة الموقع المستقل (web/net.js)، وساعتها الدخول باللينك من غير حساب.
const NET=window.CZ_NET, {face,scene,icon,confetti,lamps}=ART;
let fans=load('cz-fans',[]), best=load('cz-best',{});
let cfg=Object.assign({names:['',''],segs:['general','egcinema','reverse','desc','list','artist'],count:3,minus:false,lv:0,slv:0,team:false,tn:['',''],mem:['','']},load('cz-cfg',{}));
// رمضان بيتعرف لوحده من التقويم الهجري بتوقيت القاهرة. ?ramadan في اللينك بيفتح شكله في أي وقت، و?ramadan=0 بيقفله.
const RAM=(()=>{const x=new URLSearchParams(location.search).get('ramadan');if(x!==null)return x!=='0';try{return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{timeZone:'Africa/Cairo',month:'numeric'}).format(new Date()).replace(/\D/g,'')==='9'}catch{return false}})();
document.documentElement.classList.toggle('ramadan',RAM);
// تحدي اليوم ماشي على الأقسام دي بس، عشان يفضل واحد عند كل الناس
const DAYS=['egcinema','football','singer','proverb','food','emoji'], DECKS=()=>RAM?['ramadan',...RUNS]:RUNS, segsNow=()=>SEGS.filter(s=>RAM||s.id!=='ramadan');
let S={v:'home'}, undo=[], tick=null, used={}, jud=false;

// ---------- مقارنة الإجابات ----------
const words=s=>String(s).toLowerCase().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\u064B-\u065F\u0670\u0640ء]/g,'')
 .replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/[ىئی]/g,'ي').replace(/ؤ/g,'و').replace(/[غگچ]/g,'ج').replace(/ڤ/g,'ف').replace(/پ/g,'ب').replace(/ک/g,'ك')
 .replace(/(\p{L})\1{2,}/gu,'$1').replace(/[^\p{L}\p{N} ]/gu,' ').trim().split(/\s+/).map(w=>w.replace(/^اال/,'ال')).map(w=>w.length>4&&w.startsWith('ال')?w.slice(2):w);
const norm=s=>words(s).join('');
// تكلفة الغلطة: حروف بتتلخبط في النطق أو جنب بعض على الكيبورد أرخص من حرف مختلف خالص
const MIX=[['ذزظ',.4],['ضدظ',.4],['ثسص',.4],['ثت',.4],['طت',.4],['قك',.4],['اه',.3],['جحخ',.6],['حه',.5],['اوي',.6]],VOW='اوي';
const sub=(a,b)=>{if(a===b)return 0;let c=1;for(const[g,x]of MIX)if(g.includes(a)&&g.includes(b))c=Math.min(c,x);return c};
const gap=(s,i)=>s[i]===s[i-1]||s[i]===s[i+1]?.25:VOW.includes(s[i])?.6:1;
const dist=(a,b)=>{const D=[[0]];for(let j=1;j<=b.length;j++)D[0][j]=D[0][j-1]+gap(b,j-1);
 for(let i=1;i<=a.length;i++){D[i]=[D[i-1][0]+gap(a,i-1)];for(let j=1;j<=b.length;j++){let x=Math.min(D[i-1][j]+gap(a,i-1),D[i][j-1]+gap(b,j-1),D[i-1][j-1]+sub(a[i-1],b[j-1]));
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])x=Math.min(x,D[i-2][j-2]+.8);D[i][j]=x}}return D[a.length][b.length]};
const room4=n=>n<2?0:n<4?.5:n<5?.8:n<7?1:n<10?1.5:2.2;
// بُعد الكلام المكتوب عن إجابة واحدة: 0 يعني مطابق، وInfinity يعني حاجة تانية
const far=(t,al)=>{const A=words(t),B=words(al),a=A.join(''),b=B.join('');if(!a)return Infinity;if(a===b||a.length===4&&a.startsWith('ال')&&a.slice(2)===b)return 0;
 if(/\d/.test(a+b))return Infinity;
 if(A.length===B.length&&A.length>1){let d=0;for(let i=0;i<A.length;i++){const x=dist(A[i],B[i]);if(x>room4(B[i].length))return Infinity;d+=x}return d>2.2?Infinity:d}
 const d=dist(a,b);return d<=room4(b.length)?d:Infinity};
const farAny=(t,ans)=>Math.min(...ans.split('|').map(a=>far(t,a)));
let KNOWN=null;const known=()=>KNOWN??=[...new Set([...SEGS.flatMap(s=>(s.L||[s.q]).flat()).flatMap(q=>q[1]===''?q[0]:q[1]).flatMap(a=>a.split('|')),...NEAR.split('|')].filter(Boolean))].map(w=>[w,norm(w)]);
// بيرجّع أرقام الإجابات المقصودة، أو 'amb' لو الكلام ينفع لإجابتين مختلفتين
const find=(t,list,fuzzy=true)=>{const d=list.map(a=>farAny(t,a)),m=Math.min(...d);if(m===Infinity||m>0&&!fuzzy)return [];
 const hit=d.flatMap((x,i)=>x===m?[i]:[]);if(!m)return hit;
 const n=norm(t);for(const[w,k]of known())if(k===n||far(t,w)<m-.01&&!hit.some(i=>list[i].split('|').some(a=>norm(a)===k)))return [];
 const same=(i,j)=>{const x=list[j].split('|').map(norm);return list[i].split('|').some(a=>x.includes(norm(a)))};
 return d.some((x,i)=>x<m+.15&&!same(i,hit[0]))?'amb':hit};
const first=a=>a.split('|')[0], rev=s=>[...s].reverse().join('');
const seg=id=>SEGS.find(s=>s.id===id), LV=['سهل','متوسط','صعب','متدرّج'], bank=(s,l=0)=>s.fans?fans:s.L?.[l]||s.q;
const shuf=(a,rnd=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const isPic=q=>!!q?.[3]?.img;
// الصورة بتبدأ مقرّبة وبتبعد مع الوقت، وبتبان كلها بعد الإجابة
const picBox=(k,full,o='50% 50%')=>`<div class="pic"><img id="pic" src="p-${k}.jpg" alt="صورة مقرّبة" draggable="false" style="transform-origin:${o};transform:scale(${full?1:zoom()})"></div>`;
const zoom=()=>{const V=view();return (1+2.6*Math.max(0,Math.min(1,V.t/V.T))).toFixed(2)};
const paintPic=()=>{const p=$('#pic'),V=view();if(p&&['run','open'].includes(V.phase))p.style.transform=`scale(${zoom()})`};
const PIC=k=>typeof k==='string'&&/^[a-z]{2,16}$/.test(k)?PICS.find(x=>x.k===k):null;
const ASK={emoji:'إيه الفيلم ده؟ ',singer:'مين غنّى ',proverb:'كمّل المثل: ',line:'كمّل الجملة: '};
const prompt=(s,q)=>ASK[s.id]?ASK[s.id]+q[0]:s.rev?rev(q[0]):s.judge?s.say+' «'+q[0]+'»':q[0];

// ---------- الصوت ----------
let ac,mute=load('cz-mute',false);const tone=(f,d,type='sine',v=.25)=>{if(mute)return;try{ac??=new AudioContext;ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch{}};
// الموبايل مبيشغّلش صوت غير بعد لمسة، والآيفون بيكتمه مع زرار الصامت: نفتحه من أول لمسة.
if(navigator.audioSession)try{navigator.audioSession.type='playback'}catch{}
const unlock=()=>{try{ac??=new AudioContext;if(ac.state!=='running')ac.resume()}catch{}};
for(const e of['click','touchend','keydown'])document.addEventListener(e,unlock,{capture:true,passive:true});
const ding=()=>{tone(1568,1.1);tone(2637,.8,'sine',.12)}, good=()=>{tone(660,.15);setTimeout(()=>tone(990,.3),120)}, bad=()=>{tone(196,.25,'sawtooth',.1);setTimeout(()=>tone(139,.5,'sawtooth',.1),200)},
 fan=()=>[523,659,784,1047,784,1047].forEach((f,i)=>setTimeout(()=>{tone(f,.35,'triangle',.25);tone(f/2,.35,'triangle',.15)},i*140)), sting=()=>[330,440,554].forEach((f,i)=>setTimeout(()=>tone(f,.25,'triangle',.2),i*90));
// كل شخصية ليها صوت مرسوم بالنغمات وجمل بتقولها
const slide=(a,b,d,type,v)=>{if(mute)return;try{ac??=new AudioContext;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.25);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)}catch{}};
const VOICE=[()=>[0,130,260].forEach(t=>setTimeout(()=>slide(260,190,.11,'triangle',.22),t)),()=>{slide(520,900,.16,'sawtooth',.06);setTimeout(()=>slide(900,430,.3,'sawtooth',.06),150)},()=>slide(150,85,.6,'sawtooth',.12),()=>[0,110].forEach(t=>setTimeout(()=>slide(420,70,.08,'square',.12),t))];
const SAY=[{good:['الله ينوّر!','عفارم عليك!','أستاذ ورئيس قسم!','دماغك شغالة النهارده'],bad:['معلش، حصلت معايا قبلك','كانت على طرف لسانك','ولا يهمك، اللي بعده','الطربوش وقع من الصدمة'],time:['نمت مني ولا إيه؟','الوقت جري يا باشا']},
 {good:['مياو! صح!','شطارة قطط','خد سمكة هدية','إيه الحلاوة دي'],bad:['مياو... لأ','ولا أنا كنت أعرفها','خربشتني الإجابة دي','عندك لسه أرواح'],time:['كنت بتلعب بالخيط؟','أنا نعست وأنا مستني']},
 {good:['على مهلك وبتكسب','ماشي زي الجمل، ثابت','دي تستاهل كوباية شاي','عدّيتها زي الصحرا'],bad:['الصبر يا صاحبي','وقعت من فوق السنام','حتى أنا سرحت فيها','الطريق لسه طويل'],time:['ده أنا أسرع منك!','حتى أنا وصلت قبلك']},
 {good:['كلتها على لقمة!','سنانك حامية','مضغت السؤال مضغ','تمساح نيل أصلي!'],bad:['دموعي مش دموع تماسيح','عضّتك الإجابة','بلعت الطُعم','نزّلها النيل وانسى'],time:['كنت هاكلك وإنت ساكت','الوقت اتاكل']}];
let sayT=null;const say=(k,i=Math.random()*4|0)=>{const L=SAY[i][k];document.querySelector('.say')?.remove();clearTimeout(sayT);const d=document.createElement('div');d.className='say';d.setAttribute('aria-hidden','true');d.innerHTML=ART.face(i,k==='good'?'happy':'sad')+`<span>${L[Math.random()*L.length|0]}</span>`;document.body.append(d);setTimeout(VOICE[i],k==='good'?330:480);sayT=setTimeout(()=>d.remove(),2300)};
const hurry=()=>{const V=view();document.body.classList.toggle('hurry',V.t<=5&&['open','answer','turn','run','tf'].includes(V.phase))};

// ---------- الوقت ----------
const clock=()=>{clearInterval(tick);tick=setInterval(()=>{
 if(role==='guest'||!S.t||S.paused||!['open','answer','turn','solo','run','tf'].includes(S.phase)||['run','tf'].includes(S.v)&&$('dialog[open]')||!role&&$('#bk[open]'))return;
 S.t--; const b=$('#bar'),n=$('#sec');if(b)b.style.width=S.t/S.T*100+'%';if(n)n.textContent=fmt(S.t);hurry();paintPic();share();
 if(S.t<=3&&S.t>0&&S.phase!=='solo')tone(880,.08,'square',.05);
 if(S.phase==='open'&&seg(S.sid)?.clues){const n=S.q[0].length,c=Math.min(n,1+Math.floor((S.T-S.t)/(n>3?4:6)));if(c>S.clue){S.clue=c;draw()}}
 if(S.t<=0)timeup()},1000)};
const fmt=t=>t>60?Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):String(t), setT=t=>{S.t=S.T=t};
const timeup=()=>{if(S.phase==='open'&&bz.length)return;if(S.phase==='open')reveal(null);else if(S.phase==='solo')endSolo();else if(S.phase==='run')runAns(null);else if(S.phase==='tf')tfEnd();else wrong('الوقت خلص')};

// ---------- الماتش ----------
const snap=()=>{undo.push(JSON.stringify(S));if(undo.length>30)undo.shift()};
const start=()=>{const crew=role==='host'?seats():null;if(crew&&crew.length<2){S.err='مستنيين لاعب واحد على الأقل يدخل.';return draw()}
 const team=!crew&&cfg.team,mem=team?cfg.mem.map(m=>m.split(/[،,\n]+/).map(x=>x.trim().slice(0,14)).filter(Boolean).slice(0,8)):[];
 const names=crew?crew.map(c=>c.n):team?cfg.tn.map((n,i)=>n.trim()||'فريق '+(i+1)):cfg.names.map((n,i)=>n.trim()||'لاعب '+(i+1));
 const plan=cfg.segs.filter(id=>segsNow().includes(seg(id))&&bank(seg(id)).length);if(!plan.length){S.err='اختار فقرة واحدة على الأقل.';return draw()}
 cfg.segs=plan;save('cz-cfg',cfg);undo=[];
 S={v:'game',lv:cfg.lv|0,lq:0,qn:0,p:names.map((n,i)=>({n,s:0,y:0,r:0,tk:crew?.[i].tk,...mem[i]?.length&&{mem:mem[i]}})),plan,ri:0,qi:0,phase:'intro',sid:plan[0],base:[]};draw();
 window.CZ_STATS?.match({names:names.map((n,i)=>mem[i]?.length?n+' ('+mem[i].join('، ')+')':n),online:!!crew,level:LV[cfg.lv|0],segs:plan.map(id=>seg(id).n)})};
// المتدرّج: كل فقرة بتبدأ سهلة وبتصعب، والقوايم بتصعب مع الفقرات
const lvNow=s=>S.lv!==3?S.lv|0:S.tb?1:Math.min(2,Math.floor(s.list?S.ri*3/S.plan.length:S.qi*3/total()));
const pick=s=>{const l=S.lq=lvNow(s),b=bank(s,l),k=s.id+(l||'');let u=used[k]??=[];let c=b.map((_,i)=>i).filter(i=>!u.includes(i));if(!c.length){u=used[k]=[];c=b.map((_,i)=>i)}const i=shuf(c)[0];u.push(i);return b[i]};
const nextQ=()=>{const s=seg(S.sid);S.qn++;bz=[];S.q=pick(s);S.out=[...S.base];S.who=null;S.msg=null;S.clue=1;S.paused=false;
 S.got=[];if(s.list){S.phase='turn';S.who=((S.ls??-1)+1)%S.p.length;S.ls=S.who;setT(ANS)}else{S.phase='open';setT(BUZZ)}draw()};
const total=()=>S.tb?1:seg(S.sid).list?1:Math.min(cfg.count,bank(seg(S.sid),S.lv===3?0:S.lv|0).length);
const advance=()=>{if(S.tb){if(top().length===1)return end();return nextQ()}
 if(++S.qi<total())return nextQ();S.qi=0;S.ri++;
 if(S.ri<S.plan.length){S.sid=S.plan[S.ri];S.phase='intro';return draw()}
 finish()};
const top=()=>{const m=Math.max(...S.p.map(p=>p.s));return S.p.map((p,i)=>i).filter(i=>S.p[i].s===m)};
const finish=()=>{const t=top();if(t.length===1)return end();S.tb=true;S.sid='general';S.base=S.p.map((_,i)=>i).filter(i=>!t.includes(i));S.phase='intro';draw()};
const end=()=>{S.phase='end';fan();draw()};
const buzz=i=>{if(S.phase!=='open'||S.paused||S.out.includes(i)||!S.p[i])return;snap();ding();bz=[];S.who=i;S.phase='answer';setT(seg(S.sid).judge?SING:ANS);draw()};
const nextOf=i=>{for(let k=1;k<=S.p.length;k++){const j=(i+k)%S.p.length;if(!S.out.includes(j))return j}return null};
const reveal=(w,m)=>{S.phase='reveal';S.win=w;S.msg=w===null?(m||'محدش جاوب'):'نقطة لـ '+S.p[w].n;w===null?bad():good();draw()};
const right=()=>{S.p[S.who].s++;reveal(S.who)};
const wrong=why=>{const w=S.who,s=seg(S.sid);snap();S.out.push(w);if(cfg.minus&&!s.list)S.p[w].s--;
 const n=nextOf(w);
 if(s.list&&S.out.length===S.p.length-1){S.who=n;S.p[n].s++;return reveal(n)}
 if(n===null)return reveal(null,why+'، ومحدش جابها');
 bad();S.note=why+'. الدور على '+S.p[n].n;S.who=n;setT(s.judge?SING:ANS);draw()};
const answer=t=>{const s=seg(S.sid);if(!norm(t))return;
 const unsure=()=>{S.note='مش واضح تقصد أنهي إجابة، اكتبها تاني';draw()};
 if(s.list){const h=find(t,S.q[1]);if(h==='amb')return unsure();const i=h.find(i=>!S.got.includes(i))??-1;
  if(i<0&&h.length){S.note='«'+first(S.q[1][h[0]])+'» اتقالت قبل كده، قول غيرها';return draw()}
  if(i<0)return wrong('«'+t+'» غلط');snap();S.got.push(i);good();S.note=null;
  if(S.got.length===S.q[1].length){S.p.forEach((p,k)=>S.out.includes(k)||p.s++);S.phase='reveal';S.win=-1;S.msg='الجدول كمل! نقطة لكل اللي لسه في الجولة';return draw()}
  S.who=nextOf(S.who);setT(ANS);return draw()}
 if(find(t,[S.q[1]]).length){snap();right()}else wrong('«'+t+'» غلط')};


// ---------- الأوامر: نفس الطريق للجهاز الواحد والأونلاين ----------
// role: null جهاز واحد، host صاحب الماتش (هو الحكم على الحالة)، guest داخل من جهاز تاني.
let role=null, bz=[], bzT=null, seen=0;
// مين أوف لاين: كل جهاز بيحسبها بنفسه من اللي موصولين دلوقتي
const isOff=p=>!!role&&!!room&&p.tk!==TK&&!mates().some(m=>m.presence.czg===p.tk||m.presence.czh===p.tk);
const offKey=()=>role&&view().v==='game'?view().p.map(p=>+isOff(p)).join(''):role==='guest'?String(hosts().some(h=>h.presence.czh===hostTk)):'';
let offWas='';
const lvTag=S=>seg(S.sid)?.fans?'':` <span class="lv l${S.phase==='intro'?S.lv|0:S.lq|0}">${LV[S.phase==='intro'?S.lv|0:S.lq|0]}</span>`;
const step=s=>[s.qn,s.phase,s.who,(s.out||[]).length,(s.got||[]).length,s.ri].join('.');
const doAct=(seat,k,v)=>{const s=seg(S.sid),mine=seat===null||seat===S.who;if(S.v!=='game')return;
 if(k==='go'&&S.phase==='intro'){S.note=null;return nextQ()}
 if(k==='next'&&S.phase==='reveal'){undo=[];S.note=null;return advance()}
 if(S.paused)return;
 if(k==='buzz'){if(seat===null)return buzz(v);return queueBuzz(seat,v)}
 if(!['answer','turn'].includes(S.phase))return;
 if(k==='judge'){if(!s.judge||seat!==null&&mine)return;if(v){snap();right()}else wrong('الحكم قال غلط');return}
 if(!mine||s.judge)return;
 if(k==='ans')answer(String(v).slice(0,80));if(k==='pass')wrong('مش عارف')};
// أونلاين: بنستنى لحظة ونقارن سرعة كل لاعب من ساعة ما السؤال ظهرله، عشان النت البطيء ميظلمش حد.
const queueBuzz=(seat,ms)=>{if(S.phase!=='open'||S.out.includes(seat)||bz.some(b=>b.seat===seat))return;bz.push({seat,ms:Number.isFinite(+ms)?+ms:1e9});
 if(bz.length===1){const q=S.qn;clearTimeout(bzT);bzT=setTimeout(()=>{if(S.qn!==q||S.phase!=='open'){bz=[];return}const b=bz.sort((a,b)=>a.ms-b.ms)[0];if(!b)return;bz=[];const pz=S.paused;S.paused=false;buzz(b.seat);if(pz){S.paused=true;draw()}},350)}};
const cmd=(k,v)=>{const V=view();if(k==='buzz'&&role){v=Math.round(performance.now()-seen);ding()}if(k==='buzz')navigator.vibrate?.(50);
 if(role==='guest'){acts++;return pres({act:{n:acts,k,v:v??null,st:step(V)}})}
 doAct(role==='host'?0:null,k,v)};

// ---------- الأونلاين ----------
// كل حاجة ماشية على presence: صاحب الماتش ينشر حالة اللعبة، والضيف ينشر آخر حركة ليه.
const url=()=>location.href.split('#')[0]+'#'+NET.code();
let room=null, netErr=null, G=null, hostTk=null, acts=0, lastN={}, lost=null, sentV='';
const sget=k=>{try{return sessionStorage.getItem(k)}catch{return null}}, sset=(k,v)=>{try{v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch{}};
const TK=sget('cz-tk')||Math.random().toString(36).slice(2,12);sset('cz-tk',TK);
let myName=load('cz-name','');
const nm=()=>myName.trim().slice(0,14)||'لاعب', str=(x,n)=>typeof x==='string'?x.slice(0,n):'';
const pres=o=>room?.presence(o).catch(()=>{});
// الأحدث الأول: بعد إعادة التحميل بتفضل نسخة قديمة من نفس الشخص كام ثانية.
const others=()=>(room?.peers()||[]).filter(p=>!p.sameTab&&p.kind==='viewer').reverse();
const hosts=()=>{const t=new Set;return others().filter(p=>p.presence.czh&&p.presence.st&&!t.has(p.presence.czh)&&t.add(p.presence.czh))};
const joined=()=>{const t=new Set;return others().filter(p=>p.presence.czg&&p.presence.of===TK&&!t.has(p.presence.czg)&&t.add(p.presence.czg))};
const order=[];
const seats=()=>[{n:nm(),tk:TK},...joined().sort((a,b)=>{const o=p=>{const k=p.presence.czg;if(!order.includes(k))order.push(k);return order.indexOf(k)};return o(a)-o(b)}).slice(0,3).map(p=>({n:str(p.presence.nm,14)||'لاعب',tk:str(p.presence.czg,20)}))];
// الحالة اللي الكل يشوفها، من غير الإجابة قبل وقتها
const view=()=>{if(role==='guest')return G||{v:'wait'};if(S.v!=='game')return S;const {q,ls,err,...V}=S,s=seg(S.sid),rv=S.phase==='reveal';
 if(q&&S.phase!=='intro'&&S.phase!=='end'){V.pr=s.clues?q[0].slice(0,rv?9:S.clue):prompt(s,q);if(s.list)V.cells=q[1].map((a,i)=>rv||S.got.includes(i)?first(a):'');else if(rv)V.a=first(q[1]);if(isPic(q))V.img=q[3].img}return V};
const share=()=>{if(role!=='host'||!room)return;const V=S.v==='game'?view():{v:'lobby',names:seats().map(x=>x.n)},j=JSON.stringify(V);
 if(j!==sentV){sentV=j;pres({czh:TK,nm:nm(),st:V});sset('cz-host',JSON.stringify({S,used}))}};
const me=()=>role?(view().p||[]).findIndex(p=>p.tk===TK):null;
const okView=v=>{ // اللي جاي من جهاز تاني مش مضمون: نتأكد من شكله قبل ما نرسمه
 if(!v||typeof v!=='object')return null;if(v.v==='lobby')return {v:'lobby',names:(Array.isArray(v.names)?v.names:[]).slice(0,4).map(n=>str(n,14))};
 if(v.v!=='game'||!seg(v.sid)||!Array.isArray(v.p)||!['intro','open','answer','turn','reveal','end'].includes(v.phase))return null;
 const num=x=>Number.isFinite(x)?x:0,ids=x=>(Array.isArray(x)?x:[]).filter(Number.isInteger).slice(0,40),n=Math.min(4,v.p.length);
 const who=Number.isInteger(v.who)&&v.who>=0&&v.who<n?v.who:null;if(!n||who===null&&['answer','turn'].includes(v.phase))return null;
 return {v:'game',phase:v.phase,sid:v.sid,lv:[0,1,2,3].includes(v.lv)?v.lv:0,lq:[0,1,2].includes(v.lq)?v.lq:0,qn:num(v.qn),ri:num(v.ri),plan:Array(Math.max(0,Math.min(20,num(v.plan?.length)))).fill(0),who,tb:!!v.tb,paused:!!v.paused,t:num(v.t),T:num(v.T)||1,win:Number.isInteger(v.win)?v.win:null,
  p:v.p.slice(0,4).map(p=>({n:str(p?.n,14),s:num(p?.s),y:Math.max(0,Math.min(20,num(p?.y)|0)),r:Math.max(0,Math.min(20,num(p?.r)|0)),tk:str(p?.tk,20)})),out:ids(v.out),base:ids(v.base),got:ids(v.got),
  msg:str(v.msg,120),note:str(v.note,200),a:str(v.a,120),pr:Array.isArray(v.pr)?v.pr.slice(0,6).map(c=>str(c,120)):str(v.pr,200),img:PIC(v.img)?v.img:null,cells:Array.isArray(v.cells)?v.cells.slice(0,40).map(c=>str(c,60)):null}};
const onPeers=()=>{
 if(role==='host'){for(const p of joined()){const a=p.presence.act,tk=p.presence.czg;if(!a||typeof a!=='object'||!(a.n>(lastN[tk+p.peer]||0)))continue;lastN[tk+p.peer]=a.n;
   const i=S.v==='game'?S.p.findIndex(x=>x.tk===tk):-1;if(i>0&&(a.st===step(S)))doAct(i,a.k,a.v)}
  if(S.v==='setup'){if(seats().length>1)S.err='';draw()}share()}
 else if(role==='guest'){const h=hosts().find(p=>p.presence.czh===hostTk);
  if(h){clearTimeout(lost);lost=null;const n=okView(h.presence.st);if(n)setG(n)}
  else if(!lost)lost=setTimeout(()=>{leave();S={v:'online',err:'صاحب الماتش خرج.'};draw()},NET?45000:12000)}
 else if(S.v==='online'||S.v==='home')draw();
 if(role)readRx();
 const o=offKey();if(o!==offWas){offWas=o;if(role&&(view().v==='game'||view().v==='lobby'))draw()}};
const setG=n=>{const strip=v=>JSON.stringify({...v,t:0}),same=G&&strip(G)===strip(n),was=G;G=n;
 if(same){const b=$('#bar'),x=$('#sec');if(b)b.style.width=n.t/n.T*100+'%';if(x)x.textContent=fmt(n.t);hurry();paintPic();return}
 if(was&&was.phase!==n.phase){if(n.phase==='answer')ding();if(n.phase==='reveal')n.win===null?bad():good();if(n.phase==='end')fan()}draw()};
// رد سريع: كل جهاز بينشر آخر رد ليه، والباقي بيعرضه فوق صورة صاحبه مرة واحدة
const RX=['😂','👏','😮','🔥','😭','حظك وحش'];let rxT=0,rxN={};
const bubble=(tk,e)=>{const i=(view().p||[]).findIndex(p=>p.tk===tk),el=document.querySelector(`[data-p="${i}"]`);if(!el)return;const r=el.getBoundingClientRect(),d=document.createElement('div');
 d.className='rxb'+(e===5?' tx':'');d.textContent=RX[e];d.style.left=Math.min(innerWidth-60,Math.max(60,r.left+r.width/2))+'px';d.style.top=Math.min(innerHeight-90,Math.max(70,r.top+10))+'px';document.body.append(d);setTimeout(()=>d.remove(),2200)};
const react=e=>{if(!role||Date.now()-rxT<1200||!RX[e])return;rxT=Date.now();pres({rx:{n:rxT,e}});bubble(TK,e)};
const readRx=()=>{const s=new Set;for(const m of mates()){const tk=m.presence.czg||m.presence.czh,x=m.presence.rx,n=Number.isFinite(x?.n)?x.n:0;if(!tk||s.has(tk))continue;s.add(tk);
 if(rxN[tk]===undefined){rxN[tk]=n;continue}if(n>rxN[tk]){rxN[tk]=n;if(Number.isInteger(x.e)&&RX[x.e]&&view().v==='game'){bubble(tk,x.e);tone(740,.09,'triangle',.12)}}}};
// زرار التبليغ: بيبعت السؤال والإجابة المكتوبة عندنا لصاحب اللعبة. موجود في نسخة الموقع بس.
const flag=(q,a,sec)=>window.CZ_SURVEY?.can()?`<button class="flag" data-a="flag" data-q="${esc(q)}" data-an="${esc(a)}" data-s="${esc(sec)}">الإجابة دي غلط؟</button>`:'';
const rxBar=()=>role&&me()>=0?`<div class="rx" role="group" aria-label="رد سريع">${RX.map((e,i)=>`<button data-a="rx" data-i="${i}" ${i===5?'':'class="em"'}>${e}</button>`).join('')}</div>`:'';
const leave=()=>{if(vc?.on)vc.stop();clearTimeout(lost);lost=null;pres({czh:null,st:null,czg:null,of:null,act:null,nm:null,rx:null});rxN={};role=null;G=null;hostTk=null;sentV='';bz=[];sset('cz-host',null);sset('cz-guest',null);sset('cz-code',null)};
const joinHost=tk=>{hostTk=tk;role='guest';G=null;sset('cz-guest',tk);pres({czg:TK,of:tk,nm:nm(),act:null});draw();onPeers()};
// الكلام بالمايك (نسخة الموقع المستقل بس)
let vc=null, resume=false;
const CALL=NET?'عشان تسمعوا بعض، كل واحد يدوس «افتح المايك» فوق.':'لو في الفقرات غنا، افتحوا مكالمة صوت مع بعض.';
const mates=()=>role==='host'?joined():role==='guest'?[...hosts().filter(p=>p.presence.czh===hostTk),...others().filter(p=>p.presence.czg&&p.presence.of===hostTk)]:[];
const paintVc=()=>{const b=$('#vc');if(!b)return;b.hidden=!vc||!role;if(b.hidden)return;
 const ms=mates(),nm1=p=>str(p.presence.nm,14)||'لاعب',on=ms.filter(p=>vc.state(p.peer)==='on').map(nm1),bad=ms.filter(p=>vc.state(p.peer)==='bad').map(nm1),wait=ms.filter(p=>p.presence.vc===1).map(nm1);
 $('#vcb').textContent=!vc.on?'افتح المايك':vc.muted?'المايك مقفول، افتحه':'اقفل المايك';$('#vcb').className=!vc.on||vc.muted?'gold':'red';
 $('#vct').textContent=vc.err||(!vc.on?(wait.length?wait.join(' و')+' فاتح المايك ومستنيك':''):bad.length?'الصوت موصلش مع '+bad.join(' و')+'. بنحاول تاني، أو كلمه واتساب.':on.length?'سامع '+on.join(' و'):wait.length?'بنوصّل الصوت...':'مستنيين حد تاني يفتح المايك')};
const connect=async()=>{if(NET&&!NET.code())return;try{room=NET?await NET.open(NET.code()):window.claude?.use?await window.claude.use('room'):null}catch{room=null}
 if(!room){netErr='off';return S.v==='online'&&draw()}
 const dead=()=>{netErr='off';room=null;if(role==='guest'||role==='host'&&S.v!=='game'){leave();S={v:'online'}}draw()};
 room.onConnection(()=>{sentV='';share();if(S.v==='online'&&!role||role==='host'&&S.v==='setup')draw()},dead);room.onPeers(onPeers,dead);if(NET&&window.CZ_VOICE){vc=CZ_VOICE(room,mates,paintVc);room.onPeers(()=>{vc.sync();paintVc()})}
 const g=sget('cz-guest');if(role==='host')share();else if(g&&!role&&resume)joinHost(g);else if(S.v==='online')draw()};

// ---------- وضع سبوركل ----------
const solo=(id,li,l=cfg.slv|0)=>{const s=seg(id),L=s.list&&bank(s,l)[li],qs=L?L[1].map(a=>['',a]):shuf(bank(s,l)).slice(0,12);
 S={v:'solo',phase:'solo',sid:id,li,l,title:L?L[0]:s.n,key:soloKey(s,l,L),qs,got:[]};setT(L?L[2]:Math.max(60,qs.length*15));draw();window.CZ_STATS?.solo()};
const soloKey=(s,l,L)=>s.id+(L?L[0]:l&&!s.fans?'@'+l:'');
let slow=null;const soloTry=(t,fuzzy)=>{clearTimeout(slow);const h=find(t,S.qs.map(q=>q[1]),fuzzy);if(h==='amb')return h;const hit=h.filter(i=>!S.got.includes(i));if(!hit.length)return h.length?'dup':false;S.got.push(...hit);good();if(S.got.length===S.qs.length)endSolo();else draw();return true};
// لو وقف كتابة ثانية، نجرب نفهم الغلطة من غير ما يدوس حاجة
const soloType=t=>{if(soloTry(t,false)!==true)slow=setTimeout(()=>{if(S.phase==='solo'&&$('#ans')?.value===t&&norm(t).length>2)soloTry(t,true)},1000)};
const endSolo=()=>{S.phase='soloEnd';const p=Math.round(S.got.length/S.qs.length*100);S.rec=p>(best[S.key]??-1);if(S.rec){best[S.key]=p;save('cz-best',best)}draw();scrollTo(0,0)};

// ---------- التحدي: سؤال ورا سؤال بالاختيارات ----------
const SITE=NET?location.origin+location.pathname:'https://youssifmedhat113.github.io/kazno.al3ab-game/', RT=15, DT=20, N1=10;
let seenQ=load('cz-seen',{}), top1=load('cz-top',{});
const mult=n=>n>=10?4:n>=6?3:n>=3?2:1;
const optsOf=(q,rnd)=>{const a=first(q[1]);let o=q[2];if(!Array.isArray(o)){const[g,...x]=o.split('-');o=POOL[g].filter(w=>w!==a&&!x.includes(w))}return shuf([a,...shuf(o,rnd).slice(0,3)],rnd)};
// اللي متلعبش قبل كده الأول، وبعده الأقدم فالأحدث. والصعوبة بتزيد مع الوقت.
const deckOf=(s,cap=[1e3,1e3,1e3])=>{const old=seenQ[s.id]||[];return [...s.L.map((l,t)=>[l,t]),[PLAYERS.filter(x=>x.id===s.id).map(x=>x.q),'p']].filter(x=>x[0].length).flatMap(([l,t])=>{const w=l.map((q,i)=>({q,k:t+':'+i,id:s.id})),o=x=>{const p=old.indexOf(x.k);return p<0?-1e3+Math.random():p+Math.random()*12};
  const at=w.map(()=>t===0?Math.random()*.55:t===1?.1+Math.random()*.75:.35+Math.random()*.65).sort((a,b)=>a-b);
  return w.map(x=>[o(x),x]).sort((a,b)=>a[0]-b[0]).slice(0,cap[t]??2).map(([,x],i)=>({...x,at:at[Math.floor(i*at.length/Math.min(at.length,cap[t]??2))]}))}).sort((a,b)=>a.at-b.at)};
const runOf=(sid,title,qs,x)=>({v:'run',phase:'run',sid,title,qs,i:0,hp:3,ok:0,pts:0,str:0,max:0,log:'',help:{half:1,letter:1,time:1},hid:[],...x});
const mix=()=>DECKS().flatMap(id=>deckOf(seg(id),[4,3,3])).sort((a,b)=>a.at-b.at);
const run=id=>{S=id==='mix'?runOf('mix','خلطة من كله',mix()):runOf(id,seg(id).n,deckOf(seg(id)));runQ();scrollTo(0,0);window.CZ_STATS?.solo()};
const runQ=()=>{S.phase='run';S.hid=[];S.hint='';S.pick=null;S.opts=S.fix?S.qs[S.i].o:optsOf(S.qs[S.i].q);setT(S.fix?DT:RT);draw();const n=S.qs[S.i+1]?.q;if(isPic(n))new Image().src='p-'+n[3].img+'.jpg'};
const runAns=j=>{if(S.v!=='run'||S.phase!=='run'||j!==null&&(!S.opts[j]||S.hid.includes(j)))return;
 const {q,k}=S.qs[S.i],ok=j!==null&&S.opts[j]===first(q[1]);S.phase='runShow';S.pick=j;S.last=ok;S.log+=ok?'1':'0';S.back=false;
 if(ok){S.ok++;bump('c-'+(S.qs[S.i].id||S.sid));S.str++;S.max=Math.max(S.max,S.str);high('max',S.max);S.gain=10*mult(S.str);S.pts+=S.gain;good();if([3,6,10].includes(S.str))confetti(30);if(!S.fix&&S.ok%10===0&&S.hp<3){S.hp++;S.back=true}}
 else{S.str=0;if(!S.fix)S.hp--;(S.miss??=[]).push(S.i);bad()}
 say(ok?'good':j===null?'time':'bad');
 if(S.daily)saveDay();else if(!S.fix){const id=S.qs[S.i].id,o=(seenQ[id]||[]).filter(x=>x!==k);o.push(k);seenQ[id]=o;save('cz-seen',seenQ)}
 draw();if(ok){const g=S,i=S.i;const go=()=>{if(S!==g||S.i!==i||S.phase!=='runShow')return;$('dialog[open]')?setTimeout(go,400):runNext()};setTimeout(go,S.back?2100:1500)}};
const runNext=()=>{if(S.phase!=='runShow')return;if(S.hp<=0||S.i+1>=S.qs.length)return runEnd();S.i++;runQ()};
const runEnd=()=>{S.phase='runEnd';if(S.duel)duelEnd();else if(!S.daily){const b=top1[S.sid]||{p:0,n:0};S.rec=S.pts>b.p;top1[S.sid]={p:Math.max(b.p,S.pts),n:Math.max(b.n,S.ok)};save('cz-top',top1)}draw();scrollTo(0,0);if(S.rec||S.nt?.length||S.fix&&S.ok>=7){fan();confetti(90)}};
const help=k=>{if(S.phase!=='run'||!S.help[k])return;const a=first(S.qs[S.i].q[1]);S.help[k]=0;
 if(k==='half')S.hid=shuf(S.opts.map((o,i)=>i).filter(i=>S.opts[i]!==a)).slice(0,2);if(k==='letter')S.hint=[...a.replace(/^ال(?=..)/,'')][0];if(k==='time'){S.t+=15;S.T=Math.max(S.T,S.t)}
 if(S.daily)saveDay();tone(880,.12);draw()};
// تحدي اليوم: نفس الـ10 أسئلة بنفس الترتيب لكل الناس، حسب يوم القاهرة
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const seeded=str=>{let h=2166136261;for(const c of str)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const dayQs=(day,ids=DAYS)=>{const rnd=seeded(day),d=shuf(ids,rnd),used={};return [0,0,0,0,1,1,1,1,2,2].map((t,i)=>{const id=d[i%d.length],l=seg(id).L[t];let k;do k=rnd()*l.length|0;while(used[id+t+k]);used[id+t+k]=1;return{q:l[k],k:t+':'+k,id,o:optsOf(l[k],rnd)}})};
const saveDay=()=>{if(S.i+(S.phase==='runShow'?1:0)>=N1)markDay();save('cz-day',{day:S.daily,i:S.i+(S.phase==='runShow'?1:0),ok:S.ok,pts:S.pts,str:S.str,max:S.max,log:S.log,help:S.help,miss:S.miss||[]})};
const dayOf=()=>{const d=load('cz-day',null);return d?.day===today()?d:null};
const daily=()=>{const day=today(),d=dayOf();S=runOf(DAYS[0],'تحدي اليوم',dayQs(day),{daily:day,fix:1,...d&&{i:d.i,ok:d.ok,pts:d.pts,str:d.str,max:d.max,log:d.log,help:d.help,miss:d.miss}});scrollTo(0,0);
 if(S.i>=N1){S.i=N1-1;S.phase='runEnd';return draw()}if(!d)window.CZ_STATS?.solo();runQ()};
const shareText=()=>S.v==='who'?`جبت ${S.pts} نقطة من ${S.qs.length*50} في «مين أنا؟» على كازينو ألعاب يوسف. تقدر تكسبني؟\n${SITE}`:S.v==='tf'?`جاوبت ${S.ok} صح في دقيقة في «صح ولا غلط» على كازينو ألعاب يوسف. تقدر تكسبني؟\n${SITE}`:S.duel?duelText():S.daily?`تحدي اليوم في كازينو ألعاب يوسف (${S.daily.split('-').reverse().map(Number).join('/')})\n${[...S.log].map(c=>c==='1'?'🟩':'🟥').join('')}\nجبت ${S.ok} من ${N1}، و${S.pts} نقطة.${strk().n>1?' وبقالي '+dayN(strk().n)+' ورا بعض.':''} تقدر تكسبني؟\n${SITE}`:`جبت ${S.pts} نقطة في «${S.title}» على كازينو ألعاب يوسف، وجاوبت ${S.ok} سؤال صح. تقدر تكسبني؟\n${SITE}`;

// ---------- سلسلة الأيام والألقاب ----------
const dayN=n=>n===1?'يوم':n===2?'يومين':n<11?n+' أيام':n+' يوم', before=d=>new Date(Date.parse(d+'T12:00Z')-864e5).toISOString().slice(0,10);
// السلسلة بترجع صفر لو فات يوم من غير ما يلعب
const strk=()=>{const s=load('cz-strk',null)||{},t=today();return {n:s.last===t||s.last===before(t)?s.n|0:0,best:s.best|0,done:s.last===t,last:s.last}};
const markDay=()=>{const s=strk();if(s.last===S.daily)return;const n=s.last===before(S.daily)?s.n+1:1;save('cz-strk',{last:S.daily,n,best:Math.max(s.best,n)});high('strk',n);high('dayp',S.ok)};
const TITLES=[['c-egcinema',30,'خبير الأفلام','جاوب 30 سؤال أفلام صح'],['c-football',30,'ملك الكورة','جاوب 30 سؤال كورة صح'],['c-singer',30,'السمّيع','اعرف مين غنّى 30 أغنية'],['c-proverb',30,'حكيم الحارة','كمّل 30 مثل صح'],['c-food',30,'الذوّاقة','جاوب 30 سؤال أكل صح'],['c-emoji',30,'فكّاك الإيموجي','اعرف 30 فيلم من الإيموجي'],['c-line',20,'حافظ الإفيهات','كمّل 20 جملة صح'],
 ['max',10,'ملك الكومبو','10 إجابات صح ورا بعض'],['strk',3,'واخدها جد','3 أيام ورا بعض في تحدي اليوم'],['strk',7,'أسبوع كامل','7 أيام ورا بعض في تحدي اليوم'],['strk',30,'أسطورة التحدي','30 يوم ورا بعض في تحدي اليوم'],['dayp',10,'العلامة الكاملة','10 من 10 في تحدي اليوم'],
 ['tf',20,'كاشف الإشاعات','20 إجابة صح في دقيقة في «صح ولا غلط»'],['who1',1,'اللمّاح','اعرف «مين أنا؟» من أول تلميح'],['duel',1,'قاهر الأصحاب','اكسب تحدي بعتهولك صاحبك']];
let cnt=load('cz-cnt',{});
const setCnt=(k,v)=>{const was=cnt[k]|0;if(v<=was)return;cnt[k]=v;save('cz-cnt',cnt);for(const[t,n,name]of TITLES)if(t===k&&was<n&&v>=n)(S.nt??=[]).push(name)};
const bump=k=>setCnt(k,(cnt[k]|0)+1), high=(k,v)=>setCnt(k,v), won=()=>TITLES.filter(([k,n])=>(cnt[k]|0)>=n);
const newT=()=>S.nt?.length?`<div class="newt" role="status">${icon('ach')}<span>لقب جديد<b>${S.nt.join('، ')}</b></span><button data-a="ach">ألقابك</button></div>`:'';
const waLink=(t,l)=>`<a class="wa" href="https://wa.me/?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">${l}</a>`;
const shareRow=(l='ابعت نتيجتك واتساب')=>`<div class="row" style="justify-content:center">${waLink(shareText(),l)}${cardBtn}<button data-a="cpy" id="bCpy">انسخ النتيجة</button></div>`;

// ---------- تحدّى صاحبك: نفس الأسئلة بلينك ----------
// اللينك فيه رقم الجولة والاسم وصح/غلط كل سؤال، والنقط بتتحسب منهم. مفيش سيرفر.
const DUEL=()=>['mix',...RUNS], duelName=id=>id==='mix'?'خلطة من كله':seg(id).n;
const duelQs=(seed,id)=>dayQs('duel'+seed+id,id==='mix'?DAYS:[id]);
const sumOf=qs=>(seeded(qs.map(x=>x.q[0]+x.o.join()).join('|'))()*2**32>>>0).toString(36);
const scoreOf=log=>{let s=0,pts=0,ok=0;for(const c of log)if(c==='1'){ok++;pts+=10*mult(++s)}else s=0;return {ok,pts}};
const pack=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unpack=t=>{try{const [seed,id,n,log,sum]=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
 if(!/^[a-z0-9]{4,12}$/.test(seed)||!DUEL().includes(id)||!/^[01]{10}$/.test(log))return null;return {seed,id,n:str(n,14).trim()||'صاحبك',log,sum:str(sum,10),...scoreOf(log)}}catch{return null}};
const duelLink=()=>SITE+'#d='+pack([S.duel.seed,S.duel.id,nm(),S.log,sumOf(S.qs)]);
const duelText=()=>{const v=S.duel.vs,r=v?S.pts-v.pts:0;return `${!v?`لعبت «${duelName(S.duel.id)}» وجبت ${S.pts} نقطة. نفس الأسئلة مستنياك، وريني هتجيب كام:`:r>0?`كسبتك! ${S.pts} قصاد ${v.pts}. شوف النتيجة:`:r?`كسبتني المرة دي، ${v.pts} قصاد ${S.pts}. شوف النتيجة:`:`تعادلنا على ${S.pts} نقطة. شوف النتيجة:`}\n${duelLink()}`};
const duel=(id,vs)=>{const seed=vs?.seed||Math.random().toString(36).slice(2,9).padEnd(7,'0'),qs=duelQs(seed,id);S=runOf(id==='mix'?DAYS[0]:id,vs?'تحدي '+vs.n:'تحدّى صاحبك',qs,{fix:1,duel:{seed,id,vs:vs||null}});runQ();scrollTo(0,0);window.CZ_STATS?.solo()};
const duelEnd=()=>{const d=load('cz-duels',{}),k=Object.keys(d);if(k.length>40)delete d[k[0]];d['s'+S.duel.seed]=S.log;save('cz-duels',d);if(S.duel.vs&&S.pts>S.duel.vs.pts)bump('duel')};
// فتح لينك تحدي: لو لعبت الجولة دي قبل كده بنوريك المقارنة، من غير لعب تاني
const openDuel=()=>{const m=/^#d=([\w-]{20,400})$/.exec(location.hash);if(!location.hash.startsWith('#d='))return null;history.replaceState(history.state,'',location.pathname+location.search);
 const vs=m&&unpack(m[1]);if(!vs)return {v:'duel',bad:1};const log=load('cz-duels',{})['s'+vs.seed],qs=duelQs(vs.seed,vs.id),same=sumOf(qs)===vs.sum;if(!log)return {v:'duel',vs,same};
 const o=runOf(vs.id==='mix'?DAYS[0]:vs.id,'تحدي '+vs.n,qs,{fix:1,duel:{seed:vs.seed,id:vs.id,vs},log,...scoreOf(log),i:N1-1,miss:[...log].flatMap((c,i)=>c==='0'?[i]:[])});return {...o,phase:'runEnd',old:1}};
const vsBox=()=>{const v=S.duel.vs;if(!v)return '';const r=S.pts-v.pts;return `<div class="vs"><div class="${r>0?'w':''}">${face(0,r>=0?'happy':'sad')}<b>${esc(nm()==='لاعب'?'إنت':nm())}</b><strong>${S.pts}</strong><small>${S.ok} من ${N1}</small></div><i>ضد</i><div class="${r<0?'w':''}">${face(1,r<=0?'happy':'sad')}<b>${esc(v.n)}</b><strong>${v.pts}</strong><small>${v.ok} من ${N1}</small></div></div>`};

// ---------- مين أنا؟ ----------
const WN=8, whoPts=c=>60-10*c;
const who=()=>{const s=seg('who'),old=seenQ.who||[],L=shuf(s.L.flatMap((l,t)=>l.map((q,i)=>({q,k:t+':'+i,t})))).sort((a,b)=>old.indexOf(a.k)-old.indexOf(b.k)).slice(0,WN).sort((a,b)=>a.t-b.t);
 S={v:'who',phase:'who',sid:'who',qs:L,i:0,clue:1,pts:0,ok:0,miss:[],note:''};draw();scrollTo(0,0);window.CZ_STATS?.solo()};
const whoDone=ok=>{const {k}=S.qs[S.i];S.phase='whoShow';S.last=ok;if(ok){S.ok++;S.gain=whoPts(S.clue);S.pts+=S.gain;good();confetti(S.clue===1?60:26);if(S.clue===1)bump('who1')}else{S.miss.push(S.i);bad()}
 const o=(seenQ.who||[]).filter(x=>x!==k);o.push(k);seenQ.who=o;save('cz-seen',seenQ);say(ok?'good':'bad');draw()};
const whoMore=note=>{if(S.phase!=='who')return;if(S.clue>=5)return whoDone(false);S.clue++;S.note=note||'';draw()};
const whoTry=t=>{if(S.phase!=='who'||!norm(t))return;if(find(t,[S.qs[S.i].q[1]]).length)return whoDone(true);if(S.clue<5)bad();whoMore('مش '+t.trim().slice(0,30)+'. خد تلميح كمان.')};
const whoNext=()=>{if(S.phase!=='whoShow')return;if(S.i+1<S.qs.length){S.i++;S.clue=1;S.note='';S.phase='who';return draw()}
 S.phase='whoEnd';const b=top1.who||{p:0,n:0};S.rec=S.pts>b.p;top1.who={p:Math.max(b.p,S.pts),n:Math.max(b.n,S.ok)};save('cz-top',top1);draw();scrollTo(0,0);if(S.rec||S.nt){fan();confetti(90)}};

// ---------- صح ولا غلط ----------
const tf=()=>{const old=seenQ.tf||[],L=shuf(TF.map((q,k)=>({q,k}))).sort((a,b)=>old.indexOf(a.k)-old.indexOf(b.k)),n=L.length>>1;
 // النص الأقدم الأول، ومتلخبط، عشان الصح والغلط ميبقوش ورا بعض بنظام
 S={v:'tf',phase:'tf',qs:[...shuf(L.slice(0,n)),...shuf(L.slice(n))],i:0,ok:0,miss:[],hit:null};setT(60);draw();scrollTo(0,0);window.CZ_STATS?.solo()};
const tfAns=v=>{if(S.phase!=='tf'||S.hit!==null)return;const {q,k}=S.qs[S.i],ok=q.ok===v;S.hit=ok;S.said=v;if(ok){S.ok++;good()}else{S.miss.push(S.i);bad()}
 seenQ.tf=[...(seenQ.tf||[]).filter(x=>x!==k),k];draw();const g=S;setTimeout(()=>{if(S!==g||S.phase!=='tf')return;S.hit=null;if(++S.i>=S.qs.length)return tfEnd();draw()},ok?350:900)};
const tfEnd=()=>{S.phase='tfEnd';save('cz-seen',seenQ);high('tf',S.ok);const b=top1.tf||{p:0};S.rec=S.ok>b.p;top1.tf={p:Math.max(b.p,S.ok),n:Math.max(b.p,S.ok)};save('cz-top',top1);draw();scrollTo(0,0);if(S.rec||S.nt){fan();confetti(90)}};

// ---------- كارت النتيجة: صورة مقاس الاستوري ----------
const cardBtn='<button data-a="card">صورة للاستوري</button>';
const cardData=()=>{const V=view(),me1=nm()==='لاعب'?'':nm();if(V.v==='game'){const o=V.p.map((p,i)=>({...p,i})).sort((a,b)=>b.s-a.s);return {top:'كسب الماتش',name:o[0].n,big:o.map(p=>p.s).join(' - '),sub:'ضد '+o.slice(1).map(p=>p.n).join(' و'),f:o[0].i}}
 if(S.v==='who')return {top:'مين أنا؟',name:me1,big:S.pts,sub:`نقطة، وعرفت ${S.ok} من ${S.qs.length}`};if(S.v==='tf')return {top:'صح ولا غلط',name:me1,big:S.ok,sub:'إجابة صح في دقيقة'};
 const v=S.duel?.vs;return {top:S.daily?'تحدي اليوم':v?'تحدي ضد '+v.n:S.duel?'تحدّى صاحبك':S.title,name:me1,big:v?`${S.pts} - ${v.pts}`:S.pts,sub:S.daily&&strk().n>1?`نقطة، و${dayN(strk().n)} ورا بعض`:v?(S.pts>v.pts?'كسبت التحدي':S.pts<v.pts?'المرة الجاية بتاعتي':'تعادل'):`نقطة، و${S.ok} إجابة صح`,dots:S.fix?S.log:''}};
const svgImg=(s,w,h)=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `))});
const drawCard=async(d,c)=>{await Promise.all(['400 90px Lalezar','700 40px "Readex Pro"'].map(f=>document.fonts.load(f,'كازينو 123').catch(()=>{})));
 const W=c.width=1080,H=c.height=1920,x=c.getContext('2d'),g=x.createRadialGradient(W/2,800,80,W/2,850,1150);(RAM?['#3f51b5','#1b2566','#0c1238']:['#d0315f','#8d1743','#4d0a26']).forEach((k,i)=>g.addColorStop(i/2,k));x.fillStyle=g;x.fillRect(0,0,W,H);
 const st=RAM?['#101850','#26348c','#3949ab']:['#8f0c2c','#c4163f','#e02a53'];for(let i=0;i<20;i++){const q=x.createLinearGradient(i*54,0,i*54+54,0);[0,.5,.75,1].forEach((o,k)=>q.addColorStop(o,st[k%3]));x.fillStyle=q;x.beginPath();x.rect(i*54,0,54.5,150);x.arc(i*54+27,150,27,0,Math.PI);x.fill()}
 x.direction='rtl';x.textAlign='center';const T=(t,y,s,k='#fff',f='Lalezar',w=940)=>{x.font=`${f==='Lalezar'?400:700} ${s}px ${f}, Tahoma, sans-serif`;while(x.measureText(t).width>w&&s>30){s-=4;x.font=x.font.replace(/\d+px/,s+'px')}x.fillStyle=k;x.fillText(t,W/2,y)};
 T('كازينو ألعاب يوسف',330,96,'#ffd76a');x.fillStyle='#fffdf8';x.beginPath();x.roundRect(90,430,900,700,60);x.fill();x.lineWidth=20;x.strokeStyle='#ffb52e';x.stroke();
 T(d.top,570,78,'#7a1238','Lalezar',800);if(d.name)T(d.name,680,64,'#2a0a1c','Lalezar',800);x.direction='ltr';T(String(d.big),900,220,'#d3163a','Lalezar',800);x.direction='rtl';T(d.sub,1000,46,'#2a0a1c','"Readex Pro"',800);
 [...d.dots||''].forEach((k,i,a)=>{x.fillStyle=k==='1'?'#0f8576':'#d81e44';x.beginPath();x.roundRect(W/2+(a.length/2-i)*62-58,1040,54,54,14);x.fill()});
 const s=await svgImg(scene(['happy','happy','happy','happy']),980,735);x.drawImage(s,50,995,980,735);T('تقدر تكسبني؟',1795,72,'#ffd76a');x.direction='ltr';T(SITE.replace(/^https?:\/\/|\/$/g,''),1865,38,'#fff','"Readex Pro"');
 return new Promise(r=>c.toBlob(r,'image/jpeg',.92))};
const card=async()=>{const d=cardData();let D=$('#cd');if(!D){D=document.createElement('dialog');D.id='cd';D.setAttribute('aria-labelledby','cdh');document.body.append(D);D.addEventListener('click',e=>{if(e.target.closest('[data-x]'))D.close()});D.addEventListener('close',()=>URL.revokeObjectURL($('#cdi')?.src||''))}
 D.innerHTML='<h2 id="cdh">صورة للاستوري</h2><p id="cdm" role="status">بنرسم الصورة...</p><img id="cdi" alt="كارت النتيجة" hidden><div class="row" style="justify-content:center"><button class="red" id="cds" hidden>ابعتها</button><a class="wa" id="cdd" hidden download="casino-yousef.jpg">نزّلها</a><button type="button" data-x>اقفل</button></div>';D.showModal();
 try{const b=await drawCard(d,document.createElement('canvas')),u=URL.createObjectURL(b),f=new File([b],'casino-yousef.jpg',{type:'image/jpeg'});if(!D.open)return URL.revokeObjectURL(u);$('#cdi').src=u;$('#cdi').hidden=false;$('#cdd').href=u;$('#cdd').hidden=false;$('#cdm').textContent='لو التنزيل مشتغلش، دوس ضغطة طويلة على الصورة واحفظها.';
  if(navigator.canShare?.({files:[f]})){const s=$('#cds');s.hidden=false;s.onclick=()=>navigator.share({files:[f],text:SITE}).catch(()=>{})}}catch{$('#cdm').textContent='الصورة مترسمتش. جرّب تاني.'}};

// ---------- الشاشات ----------
const svBtn=()=>window.CZ_SURVEY?.can()?'<button class="t" data-a="survey">قول رأيك في اللعبة</button>':'';window.CZ_NAME=()=>myName.trim();
const tile=(a,ic,n,s,id)=>`<button class="tile" data-a="${a}" ${id?`data-id="${id}"`:''}>${icon(ic)}<span><b>${n}</b><small>${s}</small></span></button>`;
const views={
home:()=>`${canBack()?`<div class="card row" style="margin-top:12px"><b style="margin-inline-end:auto">كنت في ماتش أونلاين</b><button class="gold" data-a="back">ارجع للماتش</button></div>`:''}${hosts().length?`<div class="card row" style="margin-top:12px"><b style="margin-inline-end:auto">${esc(str(hosts()[0].presence.nm,14))} فاتح ماتش ومستنيك</b><button class="red" data-a="online">ادخل</button></div>`:""}${RAM?lamps():''}<section class="hero"><div>${RAM?'<p class="rk">رمضان كريم</p>':''}<h1>اضرب الجرس قبل ما حد يسبقك</h1><p>أفلام وكورة وأغاني وأمثال وصور. دوس والعب على طول.</p><button class="red play" data-a="run" data-id="mix">العب دلوقتي</button></div>${scene()}</section>
<h2>مع أصحابك</h2><div class="tiles">${tile('setup','general','على جهاز واحد','جرس وكروت، من 2 لـ 4 أو فريقين')}${tile('online','world','أونلاين','كل واحد من جهازه')}${tile('duel','duel','تحدّى صاحبك','ابعتله نفس الأسئلة بلينك')}</div>
<h2>لوحدك</h2><div class="tiles">${RAM?tile('run','ramadan','أسئلة رمضان','عن الشهر وأكله وبرامجه','ramadan'):''}${tile('daily','day','تحدي اليوم',strk().n?`<span class="stk">${dayN(strk().n)}</span> ورا بعض`:'10 أسئلة لكل الناس')}${tile('run','pics','خمّن الصورة','الصورة بتبعد واحدة واحدة','pics')}${tile('who','who','مين أنا؟','5 تلميحات')}${tile('tf','tf','صح ولا غلط','60 ثانية')}${tile('soloMenu','list','كل الألعاب','أقسام وجداول')}</div>
<h2>كمان</h2><div class="row more"><button class="t" data-a="ach">ألقابي</button><button class="t" data-a="fans">أسئلة الجمهور</button>${window.CZ_SURVEY?.can()?'<button class="t" data-a="sug">اقترح سؤال</button>':''}${svBtn()}${window.CZ_APP?.can()?'<button class="t" data-a="app">نزّلها على موبايلك</button>':''}</div>`,
setup:()=>`<h2>جهّز الماتش</h2><div class="card" style="margin-top:12px">${role==='host'?crewBox():`<h3>هتلعبوا إزاي؟</h3><div class="row sec">${['كل واحد لوحده','فريقين'].map((n,i)=>`<button data-a="team" data-i="${i}" aria-pressed="${+!!cfg.team===i}" class="${+!!cfg.team===i?'red':''}">${n}</button>`).join('')}</div>${cfg.team?teamBox():`<h3>اللاعبين</h3><div class="grid sec">${cfg.names.map((n,i)=>`<input id="n${i}" data-name="${i}" maxlength="14" aria-label="اسم لاعب ${i+1}" placeholder="لاعب ${i+1}" value="${esc(n)}">`).join('')}</div>
<div class="row"><button data-a="addP" ${cfg.names.length>3?'disabled':''}>زوّد لاعب</button><button data-a="delP" ${cfg.names.length<3?'disabled':''}>شيل لاعب</button></div>`}
`}
<h3 class="sec">المستوى</h3><div class="row">${[0,1,2,3].map(l=>`<button data-a="lv" data-i="${l}" aria-pressed="${(cfg.lv|0)===l}" class="${(cfg.lv|0)===l?'red':''}">${LV[l]}</button>`).join('')}</div>${cfg.lv===3?'<p>كل فقرة بتبدأ سهلة وبتصعب سؤال ورا سؤال.</p>':''}
<h3 class="sec">أسئلة كل فقرة</h3><div class="row">${[3,5,7].map(c=>`<button data-a="cnt" data-i="${c}" aria-pressed="${cfg.count===c}" class="${cfg.count===c?'red':''}">${c}</button>`).join('')}<label class="row"><input type="checkbox" id="minus" ${cfg.minus?'checked':''}>الإجابة الغلط بتنقص نقطة</label></div>
<div class="row sec"><h3 style="margin-inline-end:auto">الفقرات</h3><button data-a="all">كلها</button><button data-a="none">ولا واحدة</button></div>
<div class="grid">${segsNow().map(s=>`<label class="opt"><input type="checkbox" id="s-${s.id}" data-seg="${s.id}" ${cfg.segs.includes(s.id)&&bank(s).length?'checked':''} ${bank(s).length?'':'disabled'}>${icon(s.id)}<span><b>${s.n}</b><small>${s.fans&&!fans.length?'اكتب أسئلتك الأول من الصفحة الرئيسية.':s.c}${s.judge?' الحكم بيقرر الصح.':''}</small></span></label>`).join('')}</div></div>
<div class="sticky row"><button class="red" data-a="start" style="font-size:20px;padding-inline:36px">ابدأ الماتش</button><span class="err" role="alert">${S.err||''}</span></div>`,
soloMenu:()=>{const d=dayOf(),st=strk(),x=(a,ic,n,s)=>`<button class="opt" data-a="${a}">${icon(ic)}<span><b>${n}</b><small>${s}</small></span></button>`;return `<h2>العب لوحدك</h2><div class="card" style="margin-top:12px"><div class="day"><span><b>تحدي اليوم</b><small>${d&&d.i>=N1?`جبت ${d.ok} من ${N1}. بكرة في أسئلة جديدة.`:`${N1} أسئلة، ونفسها لكل الناس النهارده.`}</small>${st.n?`<small><b class="stk">${dayN(st.n)}</b> ورا بعض${st.done?'':'، العب النهارده عشان متضيعش'}${st.best>st.n?`. أطول سلسلة ${dayN(st.best)}`:''}</small>`:''}</span><button class="red" data-a="daily">${d?d.i>=N1?'شوف نتيجتك':'كمّل':'العب'}</button></div>
<div class="grid sec">${x('who','who','مين أنا؟','5 تلميحات، وكل ما تعرف بدري تاخد أكتر'+(top1.who?.p?`. أحسن رقم ${top1.who.p}`:''))}${x('tf','tf','صح ولا غلط','60 ثانية، جاوب أكتر عدد'+(top1.tf?.p?`. أحسن رقم ${top1.tf.p}`:''))}${x('duel','duel','تحدّى صاحبك','العب 10 أسئلة وابعتله نفسهم بلينك')}${x('ach','ach','ألقابي',`معاك ${won().length} من ${TITLES.length}`)}</div>
<h3 class="sec">سؤال ورا سؤال</h3><p>3 محاولات، والأسئلة بتصعب، وكل ما تجاوب صح ورا بعض النقط بتزيد.</p><div class="grid sec">${DECKS().map(id=>{const s=seg(id),b=top1[id];return `<button class="opt" data-a="run" data-id="${id}">${icon(id)}<span><b>${esc(s.n)}</b><small>${s.L.flat().length} سؤال${b?.p?`، أحسن رقم ${b.p} نقطة`:''}</small></span></button>`}).join('')}</div></div>
<h2 style="margin-top:26px">كمّل الجدول قبل الوقت</h2><div class="card" style="margin-top:12px"><h3>المستوى</h3><div class="row sec">${[0,1,2].map(l=>`<button data-a="slv" data-i="${l}" aria-pressed="${(cfg.slv|0)===l}" class="${(cfg.slv|0)===l?'red':''}">${LV[l]}</button>`).join('')}</div><h3>اذكر وعدّد</h3><div class="grid sec">${bank(seg('list'),cfg.slv|0).map((q,i)=>sb('list',i,q[0],q[1].length+' إجابة',soloKey(seg('list'),0,q))).join('')}</div><h3>أسئلة</h3><div class="grid sec">${SEGS.filter(s=>!s.list&&!s.judge&&!RUNS.includes(s.id)&&!['who','ramadan'].includes(s.id)&&bank(s).length).map(s=>sb(s.id,'',s.n,Math.min(12,bank(s,cfg.slv|0).length)+' سؤال',soloKey(s,cfg.slv|0))).join('')}</div></div>`},
online:()=>NET?netView():`<h2>العب أونلاين</h2><div class="card" style="margin-top:12px">${siteBox()}${S.err?`<p class="msg no2" role="alert" style="margin-bottom:12px">${esc(S.err)}</p>`:''}
${netErr?`<p style="font-size:18px;font-weight:600">الأونلاين مش متاح من هنا.</p><p>افتح اللينك وإنت مسجّل دخول بحساب Claude، ولازم صاحب اللعبة يكون بعتلك دعوة على إيميلك من زرار Share. اللينك العام لوحده بيفتح اللعبة على جهازك بس.</p>`:!room||!room.connected()?`<p role="status">بنوصّلك...</p>`:
`<label for="myn"><b>اسمك</b></label><input id="myn" maxlength="14" value="${esc(myName)}" placeholder="لاعب" style="margin:6px 0 16px"><h3>ماتشات مفتوحة</h3>${hosts().map(h=>`<div class="fq"><b>ماتش ${esc(str(h.presence.nm,14))}</b><button class="red" data-a="join" data-id="${esc(str(h.presence.czh,20))}">ادخل</button></div>`).join('')||'<p>مفيش ماتش مفتوح. افتح واحد، وصاحبك هيلاقيه هنا أول ما يفتح اللينك.</p>'}<p style="margin-top:16px"><button class="${hosts().length?'':'red'}" data-a="host">افتح ماتش جديد</button></p>`}</div>`,
wait:()=>`<div class="card stage"><h2>بندخّلك الماتش...</h2></div>`,
lobby:()=>`<div class="card stage"><h2>${hosts().some(h=>h.presence.czh===hostTk)?`دخلت! مستنيين ${esc(G.names[0])} يبدأ`:`${esc(G.names[0])} أوف لاين. مستنيينه يرجع`}</h2><div class="row crew">${G.names.map((n,i)=>`<b class="pl" style="--c:var(${COL[i]})">${face(i)}${esc(n)}</b>`).join('')}</div><p>${CALL}</p></div>`,
fans:()=>`<h2>أسئلة الجمهور</h2><div class="card" style="margin-top:12px"><p>اكتب أسئلتك، وهتظهر في فقرة لوحدها. الأسئلة بتتحفظ على الجهاز ده بس.</p><form id="ff" class="grid sec"><input id="fqq" maxlength="140" required placeholder="السؤال" aria-label="السؤال"><input id="fqa" maxlength="80" required placeholder="الإجابة" aria-label="الإجابة"><button class="red">ضيف السؤال</button></form>${fans.map((f,i)=>`<div class="fq"><span><b>${esc(f[0])}</b><br>${esc(first(f[1]))}</span><button data-a="delF" data-i="${i}">امسح</button></div>`).join('')||'<p>لسه مفيش أسئلة.</p>'}</div>`,
duel:()=>{const v=S.vs;return S.bad?`<div class="card stage"><h2>اللينك ده ناقص</h2><p>اطلب من صاحبك يبعته تاني كامل.</p><button class="red" data-a="duel">اعمل تحدي جديد</button></div>`:v?`<div class="card stage">${icon('duel')}<h2 class="q">${esc(v.n)} بيتحداك</h2><p style="font-size:18px">جاب ${v.pts} نقطة في «${esc(duelName(v.id))}»، ${v.ok} صح من ${N1}. معاك نفس الأسئلة.</p>${S.same?'':'<p class="msg no2">اللعبة اتحدّثت من ساعة ما اتبعت التحدي، فممكن الأسئلة تختلف شوية.</p>'}<div style="width:100%;max-width:340px;text-align:start"><label for="myn"><b>اسمك</b></label><input id="myn" maxlength="14" value="${esc(myName)}" placeholder="لاعب" style="margin-top:6px"></div><button class="red" data-a="duelGo" data-id="vs" style="font-size:20px;padding-inline:36px">قبلت التحدي</button></div>`
 :`<h2>تحدّى صاحبك</h2><div class="card" style="margin-top:12px"><p>هتلعب 10 أسئلة، وبعدها تاخد لينك تبعته لصاحبك. هو يلعب نفس الأسئلة في أي وقت، ونشوف مين كسب.</p><label for="myn" style="display:block;margin-top:14px"><b>اسمك</b></label><input id="myn" maxlength="14" value="${esc(myName)}" placeholder="لاعب" style="margin-top:6px"><h3 class="sec">في إيه؟</h3><div class="grid">${DUEL().map(id=>`<button class="opt" data-a="duelGo" data-id="${id}">${icon(id==='mix'?'duel':id)}<span><b>${esc(duelName(id))}</b></span></button>`).join('')}</div></div>`},
credits:()=>`<h2>مصادر الصور</h2><div class="card" style="margin-top:12px"><p>الصور من Wikimedia Commons وFlickr، واتصغّرت واتقصّت عشان اللعبة.</p><div>${PICS.map(p=>`<div class="fq"><span><b>${esc(p.a.split('|')[0])}</b><br><bdi>${esc(p.by)}</bdi></span><a href="${esc(p.src)}" target="_blank" rel="noopener" style="color:var(--b2);font-weight:700"><bdi>${esc(p.lic)}</bdi></a></div>`).join('')}</div></div>`,
ach:()=>`<h2>ألقابي</h2><div class="card" style="margin-top:12px"><p>معاك ${won().length} من ${TITLES.length}. دوس على لقبك تبعته لأصحابك.</p><div class="grid sec">${TITLES.map(([k,n,name,how])=>{const c=Math.min(n,cnt[k]|0),ok=c>=n,b=`${icon('ach')}<span><b>${name}</b><small>${how}</small>${ok?'<small class="snd">ابعته لصاحبك</small>':n>1?`<small class="pg" aria-label="${c} من ${n}"><i style="width:${c/n*100}%"></i></small><small>${c} من ${n}</small>`:''}</span>`;
 return ok?`<a class="opt ttl on" href="https://wa.me/?text=${encodeURIComponent(`أخدت لقب «${name}» في كازينو ألعاب يوسف. تقدر تاخده؟\n${SITE}`)}" target="_blank" rel="noopener">${b}</a>`:`<div class="opt ttl">${b}</div>`}).join('')}</div><button data-a="soloMenu">ارجع</button></div>`,
who:()=>{if(S.phase==='whoEnd')return `<div class="card stage"><h2>خلصت «مين أنا؟»</h2><p class="big2">${S.pts} نقطة</p><p style="font-size:18px">عرفت ${S.ok} من ${S.qs.length}.${S.rec?' ده أحسن رقم ليك!':` أحسن رقم ليك ${top1.who.p} نقطة.`}</p>${newT()}${shareRow()}<div class="row" style="justify-content:center"><button class="red" data-a="who">العب تاني</button><button data-a="soloMenu">لعبة تانية</button></div>${missBox(S.miss.map(i=>[S.qs[i].q[0][4],first(S.qs[i].q[1])]),'اللي فاتوك','مين أنا؟')}</div>`;
 const q=S.qs[S.i].q,sh=S.phase==='whoShow';return `<div class="card stage"><div class="meta"><span>${icon('who')}مين أنا؟</span><span class="nw">${S.i+1} من ${S.qs.length}</span></div><div class="meta rn"><span><b>${S.pts}</b> نقطة</span><span>${sh?'':`لو عرفت دلوقتي <b class="cmb">${whoPts(S.clue)}</b>`}</span></div>
<ol class="clues">${q[0].map((c,i)=>i<S.clue||sh?`<li>${esc(c)}</li>`:`<li class="no" aria-hidden="true">${whoPts(i+1)}</li>`).join('')}</ol>
${sh?`<p class="msg ${S.last?'ok2':'no2'}" role="status">${S.last?`صح! <bdi dir="ltr">+${S.gain}</bdi>`:'محدش عرفك المرة دي'}</p><h2>أنا ${esc(first(q[1]))}</h2><button class="red" data-a="whoNext" id="rn">${S.i+1<S.qs.length?'اللي بعده':'النتيجة'}</button>${flag(q[0].join('، '),first(q[1]),'مين أنا؟')}`
:`${S.note?`<p class="rmsg" role="status"><b class="no">${esc(S.note)}</b></p>`:''}<form class="ans" id="fw"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="أنا مين؟" aria-label="الإجابة"><button class="red">جاوب</button></form><button data-a="whoMore">${S.clue<5?'تلميح كمان':'مش عارف'}</button>`}</div>`},
tf:()=>{if(S.phase==='tfEnd')return `<div class="card stage"><h2>الدقيقة خلصت</h2><p class="big2">${S.ok} صح</p><p style="font-size:18px">من ${S.ok+S.miss.length} جاوبت عليهم.${S.rec?' ده أحسن رقم ليك!':` أحسن رقم ليك ${top1.tf.p}.`}</p>${newT()}${shareRow()}<div class="row" style="justify-content:center"><button class="red" data-a="tf">العب تاني</button><button data-a="soloMenu">لعبة تانية</button></div>${missBox(S.miss.map(i=>[S.qs[i].q.t,S.qs[i].q.ok?'صح':'غلط، '+S.qs[i].q.c]),'اللي غلطت فيهم','صح ولا غلط')}</div>`;
 const q=S.qs[S.i].q,h=S.hit;return `<div class="card stage"><div class="meta"><span>${icon('tf')}صح ولا غلط</span><span><b>${S.ok}</b> صح</span><span><b id="sec">${fmt(S.t)}</b> ث</span></div><div class="bar"><i id="bar" style="width:${S.t/S.T*100}%"></i></div><h2 class="q tfq">${esc(q.t)}</h2>
<div class="pk tfb"><button data-a="tfa" data-i="1" class="y ${h!==null&&S.said?h?'hit':'mis':''}">صح</button><button data-a="tfa" data-i="0" class="n ${h!==null&&!S.said?h?'hit':'mis':''}">غلط</button></div><p class="rmsg" role="status">${h===null?'':h?'<b class="yes">تمام</b>':`<b class="no">${q.ok?'لأ، دي صح':'لأ، دي غلط: '+esc(q.c)}</b>`}</p></div>`},
run:()=>S.phase==='runEnd'?runEndView():runView(),
solo:()=>{const s=seg(S.sid),e=S.phase==='soloEnd';return `<div class="card stage"><div class="meta"><span>${S.got.length} من ${S.qs.length}</span>${e?'':`<span>الوقت <b id="sec">${fmt(S.t)}</b></span>`}</div><div class="bar"><i id="bar" style="width:${S.t/S.T*100}%"></i></div><h2>${esc(S.title)}</h2>${s.fans?'':`<p><span class="lv l${S.l|0}">${LV[S.l|0]}</span></p>`}
${e?`<p class="msg ok2">جبت ${Math.round(S.got.length/S.qs.length*100)}%${S.rec?'، ده أحسن رقم ليك':'، وأحسن رقم ليك '+best[S.key]+'%'}</p><div class="row"><button class="red" data-a="again">العب تاني</button><button data-a="soloMenu">جدول تاني</button></div>`
:`<form class="ans" id="fs"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="اكتب أي إجابة" aria-label="إجابتك"><button type="button" data-a="give">استسلم</button></form><p id="sm" role="status" style="min-height:1.6em"></p>`}
<div class="cells ${s.list?'':'wide'}">${S.qs.map((q,i)=>{const g=S.got.includes(i);return `<div class="${g?'ok':e?'miss':''}">${s.list?'':`<small>${esc(Array.isArray(q[0])?q[0].join('، '):prompt(s,q))}</small>`}<b>${g||e?esc(first(q[1])):''}</b></div>`}).join('')}</div></div>`},
game:()=>{const S=view(),s=seg(S.sid),ph=S.phase,I=me();if(ph==='end')return endView(S);
 const gone=role==='guest'&&!hosts().some(h=>h.presence.czh===hostTk);
 const mood=i=>isOff(S.p[i])?'sad':ph==='reveal'?(S.win===i||S.win===-1?'happy':S.win===null?'sad':'idle'):ph==='intro'||ph==='open'?((ph==='open'?S.out:S.base).includes(i)?'sad':'idle'):S.out.includes(i)?'sad':S.who===i?'think':'idle';
 const mine=I===null||I===S.who,plays=I===null||I>=0;
 const live=['open','answer','turn'].includes(ph);
 return `<div class="scores" style="--n:${S.p.length}">${S.p.map((p,i)=>`<div class="pl ${S.who===i&&ph!=='open'&&ph!=='intro'?'on':''} ${(ph!=='intro'?S.out||[]:S.base).includes(i)&&ph!=='reveal'?'out':''} ${isOff(p)?'off':''}" data-p="${i}" style="--c:var(${COL[i]})">${face(i,mood(i))}<span>${esc(p.n)}${isOff(p)?'<small class="offt">أوف لاين</small>':''}</span><b class="big" dir="ltr">${p.s}</b><div aria-label="${p.y} أصفر، ${p.r} أحمر">${'<i></i>'.repeat(p.y)}${'<i class="r"></i>'.repeat(p.r)}</div>${p.mem?`<div class="mem">${ph==='intro'?'':'الدور على '+esc(p.mem[(S.qn-1)%p.mem.length])}</div>`:''}${jud&&role!=='guest'?`<div class="jud"><button data-a="j" data-k="+" data-i="${i}">+1</button><button data-a="j" data-k="-" data-i="${i}">−1</button><button data-a="j" data-k="y" data-i="${i}" style="background:#ffe600">أصفر</button><button data-a="j" data-k="r" data-i="${i}" class="red">أحمر</button></div>`:''}</div>`).join('')}</div>
${gone?`<p class="msg no2" role="status" style="margin-bottom:12px;text-align:center">${esc(S.p[0].n)} خرج. مستنيينه يرجع عشان نكمّل.</p>`:''}<div class="card stage ${ph==='intro'?'intro':''}"><div class="meta"><span>${ph==='intro'?'':icon(s.id)}${S.tb?'جولة الحسم':ph==='intro'?'':esc(s.n)}${ph==='intro'?'':lvTag(S)}</span><span>${live?`<b id="sec">${fmt(S.t)}</b> ث`:S.tb?'':`فقرة ${S.ri+1} من ${S.plan.length}`}${ph==='intro'?lvTag(S):''}</span></div>
${live?`<div class="bar"><i id="bar" style="width:${S.t/S.T*100}%"></i></div>`:''}
${ph==='intro'?`${icon(s.id)}<h2 class="q">${S.tb?'تعادل! جولة الحسم':esc(s.n)}</h2><p style="font-size:18px">${S.tb?'بين '+S.p.filter((_,i)=>!S.base.includes(i)).map(p=>esc(p.n)).join(' و')+'. أول نقطة تكسب الماتش.':esc(s.c)}</p>${plays?'<button class="red" data-a="go">يلا نبدأ</button>':''}`:
 S.paused?`<h2 class="q">الماتش واقف</h2>`:
 `${Array.isArray(S.pr)?`<ul class="clues">${S.pr.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:`${PIC(S.img)?picBox(S.img,ph==='reveal'||ph==='answer',PIC(S.img).o):''}<h2 class="q">${esc(S.pr)}</h2>`}
 ${S.cells?`<div class="cells">${S.cells.map((a,i)=>{const g=S.got.includes(i);return `<div class="${g?'ok':ph==='reveal'?'miss':''}">${esc(a)}</div>`}).join('')}</div>`:''}
 ${ph==='answer'||ph==='turn'?`${S.note?`<p class="msg no2" role="status">${esc(S.note)}</p>`:''}<div class="act">${face(S.who,'think')}<h3>${esc(turn(S))}، ${s.judge?'سمّعنا':'جاوب'}</h3></div>${I!==null&&!mine&&!s.judge?`<p>مستنيين الإجابة</p>`:''}${s.judge?(I!==null&&(mine||!plays)?'<p>اللاعبين التانيين هم الحكم</p>':`<div class="row"><button class="red" data-a="jr">الحكم: صح</button><button data-a="jw">الحكم: غلط</button></div>`):!mine?'':`<form class="ans" id="fa"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="اكتب الإجابة" aria-label="الإجابة"><button class="red">جاوب</button></form><button data-a="pass">مش عارف</button>`}`:''}
 ${ph==='reveal'?`${S.win>=0&&S.win!==null?face(S.win,'happy').replace('class="face','style="width:96px;height:96px;overflow:visible" class="face'):''}<p class="msg ${S.win===null?'no2':'ok2'}" role="status">${esc(S.msg)}</p>${s.list||s.judge?'':`<p style="font-size:20px">الإجابة: <b>${esc(S.a)}</b></p>`}${plays?'<button class="red" data-a="next">اللي بعده</button>':''}${s.list||s.judge||s.fans?'':flag(Array.isArray(S.pr)?S.pr.join('، '):S.pr,S.a,s.n)}`:''}`}</div>
${ph==='open'&&!S.paused?`<div class="buzz">${S.p.map((p,i)=>I!==null&&I!==i?'':`<button data-b="${i}" style="--c:var(${COL[i]})" ${S.out.includes(i)?'disabled':''}>${I===null?esc(p.n):'اضرب الجرس'}<small>${I===null?`اضرب الجرس (${i+1})`:'أو مفتاح المسافة'}</small></button>`).join('')}</div>`:''}
${rxBar()}${role==='guest'?'':`<div class="row" style="margin-top:18px"><button class="t" data-a="jud" aria-pressed="${jud}">أدوات الحكم</button><button class="t" data-a="undo" ${undo.length?'':'disabled'}>رجّع خطوة</button>${live?`<button class="t" data-a="pause">${S.paused?'كمّل':'وقّف'}</button>`:''}</div>`}`}
};
const runView=()=>{const q=S.qs[S.i].q,s=seg(S.qs[S.i].id||S.sid),show=S.phase==='runShow',a=first(q[1]),m=mult(S.str);
 const H=[['half','احذف إجابتين'],['letter','أول حرف'],['time','وقت زيادة']];
 return `<div class="card stage"><div class="meta"><span>${icon(s.id)}${S.daily?'تحدي اليوم':esc(S.title)}</span><span class="nw">${S.fix?`<span class="wd">سؤال </span>${S.i+1} من ${S.qs.length}`:`سؤال ${S.i+1}`}</span></div>
<div class="meta rn">${S.fix?`<span class="dots" aria-label="${S.ok} صح من ${S.log.length}">${Array.from({length:N1},(_,i)=>`<i class="${S.log[i]==='1'?'g':S.log[i]==='0'?'b':''}"></i>`).join('')}</span>`:`<span class="hp" role="img" aria-label="فاضل ${S.hp} محاولات">${[0,1,2].map(i=>`<svg viewBox="0 0 24 24" width="26" height="26" class="${i<S.hp?'':'x'}"><path d="M12 21S3 14.500 3 8.500A5 5 0 0112 6a5 5 0 019 2.500C21 14.500 12 21 12 21z"/></svg>`).join('')}</span>`}<span>${m>1?`<b class="cmb"><span class="wd">كومبو </span>×${m}</b> `:''}<b>${S.pts}</b> نقطة</span><span><b id="sec">${fmt(S.t)}</b> ث</span></div>
<div class="bar"><i id="bar" style="width:${S.t/S.T*100}%"></i></div>
${isPic(q)?picBox(q[3].img,show,q[3].o):''}${s.id==='emoji'?`<p style="font-weight:700">إيه الفيلم ده؟</p><h2 class="q em" dir="ltr">${esc(q[0])}</h2>`:`${s.id==='singer'?'<p style="font-weight:700">مين غنّى الأغنية دي؟</p>':s.id==='proverb'?'<p style="font-weight:700">كمّل المثل</p>':s.id==='line'?'<p style="font-weight:700">كمّل الجملة</p>':''}<h2 class="q${isPic(q)?' sm':''}">${esc(q[0])}</h2>`}
<div class="pk">${S.opts.map((o,i)=>`<button data-a="pick" data-i="${i}" ${show||S.hid.includes(i)?'disabled':''} class="${S.hid.includes(i)?'gone':show?(o===a?'ok':S.pick===i?'miss':'dim'):''}"><small>${i+1}</small>${esc(o)}</button>`).join('')}</div>
<p class="rmsg" role="status">${show?S.last?`<b class="yes">صح! <bdi dir="ltr">+${S.gain}</bdi>${S.back?'، ورجعتلك محاولة':''}</b>`:`<b class="no">${S.pick===null?'الوقت خلص':'غلط'}.</b> الإجابة: <b>${esc(a)}</b>`:S.hint?`الإجابة بتبدأ بحرف <b>«${esc(S.hint)}»</b>`:''}</p>
${q[3]?.by?`<p class="by">سؤال من ${esc(q[3].by)}</p>`:''}${show?S.last?'':'<button class="red" data-a="rnext" id="rn">كمّل</button>':`<div class="row hlp">${H.map(([k,n])=>`<button data-a="help" data-k="${k}" ${S.help[k]?'':'disabled'}>${n}</button>`).join('')}</div>`}</div>
${S.fix||show?'':'<p style="text-align:center;margin-top:16px"><button class="t" data-a="rstop">كفاية كده</button></p>'}${show?`<p style="text-align:center;margin-top:12px">${flag(q[0],a,s.n)}</p>`:''}`};
const runEndView=()=>{const b=top1[S.sid]||{},v=S.duel?.vs,r=v?S.pts-v.pts:0,st=strk();return `<div class="card stage"><h2>${v?r>0?'كسبت التحدي!':r?esc(v.n)+' كسب المرة دي':'تعادل!':S.duel?'خلصت، ابعت التحدي':S.daily?'خلّصت تحدي اليوم':S.ok===S.qs.length?'قفلت التحدي كله!':'خلصت الجولة'}</h2>${v?vsBox():`<p class="big2">${S.pts} نقطة</p>
<p style="font-size:18px">${S.ok} إجابة صح${S.fix?' من '+N1:''}${S.old?'':`، وأطول سلسلة ${S.max}`}.${S.daily?' بكرة في أسئلة جديدة.':S.duel?'':S.rec?' ده أحسن رقم ليك!':` أحسن رقم ليك ${b.p} نقطة.`}</p>`}
${S.daily&&st.n?`<p class="msg ok2">${st.n>1?dayN(st.n)+' ورا بعض. ':'بدأت سلسلة جديدة. '}العب بكرة عشان تكمّلها.</p>`:''}
${S.fix&&!v?`<p class="dots big3" aria-hidden="true">${[...S.log].map(c=>`<i class="${c==='1'?'g':'b'}"></i>`).join('')}</p>`:''}${newT()}
${S.duel&&!v?`<div style="width:100%;max-width:340px;text-align:start"><label for="myn"><b>اسمك اللي هيظهر لصاحبك</b></label><input id="myn" maxlength="14" value="${esc(myName)}" placeholder="لاعب" style="margin-top:6px"></div>`:''}
${shareRow(!S.duel?'ابعت نتيجتك واتساب':v?'ابعتله النتيجة واتساب':'ابعت التحدي واتساب')}
<div class="row" style="justify-content:center">${S.duel?'<button data-a="duel">تحدي جديد</button>':S.daily?'':'<button class="red" data-a="ragain">العب تاني</button>'}<button data-a="soloMenu">لعبة تانية</button></div>
${missBox((S.miss||[]).map(i=>S.qs[i]).filter(Boolean).map(({q})=>[q[0],first(q[1])]),'الأسئلة اللي فاتتك')}</div>`};
const missBox=(L,t,sec=S.title||'')=>L.length?`<h3 style="align-self:stretch">${t}</h3><div style="width:100%">${L.map(([q,a])=>`<div class="fq"><span>${esc(q)}<br>${flag(q,a,sec)}</span><b>${esc(a)}</b></div>`).join('')}</div>`:'';
const sb=(id,li,n,sub,key)=>`<button class="opt" data-a="solo" data-id="${id}" data-i="${li}">${icon(id)}<span><b>${esc(n)}</b><small>${sub}${best[key]!=null?'، أحسن رقم '+best[key]+'%':''}</small></span></button>`;
const endView=S=>{const o=S.p.map((p,i)=>({...p,i})).sort((a,b)=>b.s-a.s);return `<section class="hero"><div><h1>${esc(o[0].n)} كسب الماتش</h1><div class="rank">${o.map((p,k)=>`<div class="pl" data-p="${p.i}" style="--c:var(${COL[p.i]})">${face(p.i,k?'sad':'happy')}<span>${esc(p.n)}</span><b class="big" dir="ltr">${p.s}</b><div>${'<i></i>'.repeat(p.y)}${'<i class="r"></i>'.repeat(p.r)}</div></div>`).join('')}</div>${role==='guest'?'<p>مستنيين صاحب الماتش يبدأ واحد تاني.</p>'+svBtn():'<div class="row"><button class="red" data-a="start">ماتش تاني</button><button data-a="setup">غيّر الفقرات</button>'+svBtn()+'</div>'}<div class="row" style="margin-top:10px">${cardBtn}</div>${rxBar()}</div>${scene([0,1,2,3].map(i=>i===o[0].i?'happy':S.p[i]?'sad':'idle'))}</section>`};
// احتفال وحركة النقط: بس لما الحالة تتغير فعلًا
const fx=(V,fresh)=>{const now=V.v==='game'?V.p.map(p=>p.s):null;
 if(now&&draw.s?.length===now.length)document.querySelectorAll('.scores .big').forEach((e,i)=>{const d=now[i]-draw.s[i];if(d){e.classList.add('pop');const f=document.createElement('em');f.className='fly';f.ariaHidden='true';f.dataset.d=(d>0?'+':'−')+Math.abs(d);e.after(f)}});
 draw.s=now;if(!fresh||draw.k===undefined)return;
 if(V.phase==='end')confetti(110);else if(V.phase==='reveal'){if(V.win!==null)confetti(26);V.win>=0&&V.win!==null?say('good',V.win):V.win===null&&say('bad')}else if(V.phase==='soloEnd'&&V.got.length/V.qs.length>=.7)confetti(80);if(V.phase==='intro')sting()};
const paintMute=()=>{const b=$('#bMute');b.setAttribute('aria-pressed',mute);b.innerHTML=`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" style="display:block"><path d="M4 9.500v5h4l5 4v-13l-5 4z" fill="currentColor"/>${mute?'<path d="M17 9.500l5 5M22 9.500l-5 5"/>':'<path d="M16.500 9q2.500 3 0 6M19.500 6.500q4.500 5.500 0 11"/>'}</svg>`};
const draw=()=>{const V=view(),o=$('#ans'),n=$('#myn'),keep=o?.value,foc=document.activeElement?.id,kk=V.v+(V.v==='game'?step(V):V.v==='run'?V.i+(V.phase==='runEnd'?'e':''):V.v==='who'?V.i+'.'+V.clue+V.phase:V.v==='tf'?V.phase:(S.got||[]).length);
 if(V.v==='game'&&V.phase==='open'&&draw.q!==V.qn){draw.q=V.qn;seen=performance.now()}
 app.innerHTML=views[V.v]();const fresh=draw.k!==kk;app.classList.toggle('fresh',fresh);fx(V,fresh);hurry();const a=$('#ans');if(a){if(keep&&draw.k===kk)a.value=keep;a.focus({preventScroll:true})}else if(foc&&foc!=='ans'){const e=document.getElementById(foc);if(e&&e!==document.activeElement){e.focus({preventScroll:true});if(n&&e.id==='myn')e.setSelectionRange(9999,9999)}}
 draw.k=kk;share();trailOn(V.v)};
// ---------- الرجوع ----------
// trail: القوايم اللي عدّى عليها بالترتيب، عشان «رجوع» يرجّعه للشاشة اللي كان فيها. من اللعبة نفسها بيرجع لآخر قايمة.
let trail=[],gurl=location.href,travT=-1e4;const MENUS=['home','soloMenu','duel','ach','fans','credits','online','setup'];
const atHome=()=>!role&&S.v==='home';
const trailOn=v=>{if(!role&&MENUS.includes(v)){const i=trail.indexOf(v);trail=v==='home'?['home']:i>=0?trail.slice(0,i+1):[...trail,v]}
 $('#bBack').hidden=atHome();$('header').classList.toggle('in',!atHome());guard();gurl=location.href};
// خطوة زيادة في تاريخ المتصفح، عشان زرار الرجوع بتاع الموبايل يرجّع شاشة بدل ما يقفل اللعبة
const guard=()=>{try{if(!atHome()&&!history.state?.cz){history.replaceState({cz:0},'');history.pushState({cz:1},'')}}catch{}};
const playing=()=>{if(role==='guest')return G?.v==='game'&&G.phase!=='end';if(S.v==='game')return S.phase!=='end';return !S.daily&&['run','runShow','who','whoShow','tf','solo'].includes(S.phase)&&!!(S.i||S.got?.length)};
const stepBack=()=>{if(role||NET&&NET.code()){$('#bHome').dataset.sure='1';return act.home()}
 goto(S.v==='game'?'setup':MENUS.includes(S.v)?trail[trail.length-2]||'home':trail[trail.length-1]||'home')};
const goBack=()=>{const d=$('dialog[open]');if(d)return d.close();if(atHome())return;if(!playing())return stepBack();
 let D=$('#bk');if(!D){D=document.createElement('dialog');D.id='bk';D.setAttribute('aria-labelledby','bkh');document.body.append(D);D.addEventListener('click',e=>{const b=e.target.closest('button');if(b){D.close();if(b.dataset.x==='out')stepBack()}})}
 D.innerHTML=`<h2 id="bkh">تخرج من ${S.v==='game'||role?'الماتش':'اللعبة'}؟</h2><p style="margin:10px 0 16px">${role==='host'?'الماتش هيخلص عند كل اللاعبين.':role?'الباقي هيكمّلوا من غيرك.':'اللي لعبته في الجولة دي مش هيتحفظ.'}</p><div class="row"><button class="red" data-x="stay">كمّل لعب</button><button data-x="out">اخرج</button></div>`;D.showModal()};
addEventListener('popstate',()=>{if(history.state?.cz!==0)return;travT=performance.now();
 try{if(atHome()){history.replaceState({cz:0},'',location.pathname+location.search);return history.back()}history.replaceState({cz:0},'',gurl)}catch{}goBack();guard()});
const netView=()=>`<h2>${NET.code()?'صاحبك بيدعوك لماتش':'العب أونلاين'}</h2><div class="card" style="margin-top:12px">${S.err?`<p class="msg no2" role="alert" style="margin-bottom:12px">${esc(S.err)}</p>`:''}<label for="myn"><b>اسمك</b></label><input id="myn" maxlength="14" value="${esc(myName)}" placeholder="لاعب" style="margin:6px 0 16px">
${!NET.code()?'<p>هتاخد لينك تبعته لصاحبك، يدوس عليه يدخل على طول من غير حساب.</p><p style="margin-top:14px"><button class="red" data-a="host">افتح ماتش وهات اللينك</button></p>'
:hosts().length?`<button class="red" data-a="join" data-id="${esc(str(hosts()[0].presence.czh,20))}">ادخل ماتش ${esc(str(hosts()[0].presence.nm,14))}</button>`
:`<p role="status">${room?.connected()?'مستنيين صاحب الماتش يفتح الصفحة عنده.':netErr?'الاتصال مش شغال. اقفل الصفحة وافتح اللينك تاني.':'بنوصّلك...'}</p>`}</div>`;
// نسخة Claude مفيهاش لينك دعوة ولا مايك، فبنوجّه للموقع
const siteBox=()=>`<div class="opt" style="display:block;margin-bottom:16px"><b>عايز لينك تبعته لصاحبك؟</b><p style="margin:6px 0 12px">اللينك والمايك في موقع اللعبة، وصاحبك بيدخل من غير حساب.</p><a href="https://youssifmedhat113.github.io/kazno.al3ab-game/" target="_blank" rel="noopener" style="font-weight:700;color:var(--b2)">افتح موقع اللعبة</a></div>`;
const linkBox=()=>!NET?siteBox():`<div class="opt" style="display:block;margin-bottom:12px"><b>ابعت اللينك ده لصاحبك</b><input id="lnk" readonly dir="ltr" value="${esc(url())}" aria-label="لينك الماتش" style="margin:8px 0;background:#fff;font-size:16px"><div class="row"><button class="red" data-a="copy" id="bCopy">انسخ اللينك</button><a href="https://wa.me/?text=${encodeURIComponent('تعالى نلعب كازينو ألعاب يوسف: '+url())}" target="_blank" rel="noopener" style="font-weight:600;padding:10px;color:var(--b2)">ابعته واتساب</a></div>${room?.connected()?'':'<p role="status">بنوصّل الماتش بالنت...</p>'}</div>`;
// اسم اللاعب، ومعاه مين من الفريق عليه الدور في السؤال ده
const turn=(S)=>{const p=S.p[S.who];return p.mem?p.mem[(S.qn-1)%p.mem.length]+' من '+p.n:p.n};
const teamBox=()=>`<div class="grid sec">${[0,1].map(i=>`<div class="opt" style="display:block"><input data-tn="${i}" maxlength="14" aria-label="اسم الفريق ${i+1}" placeholder="فريق ${i+1}" value="${esc(cfg.tn[i])}"><textarea data-mem="${i}" rows="2" maxlength="140" aria-label="لاعيبة الفريق ${i+1}" placeholder="اللاعيبة: علي، منى، كريم" style="margin-top:8px">${esc(cfg.mem[i])}</textarea></div>`).join('')}</div><p>اكتب أسماء كل فريق وبينهم فاصلة، وكل سؤال هييجي الدور على واحد. ممكن تسيبها فاضية.</p>`;
const crewBox=()=>`${linkBox()}<h3>اللاعبين</h3><div class="row sec crew">${seats().map((p,i)=>`<b class="pl" style="--c:var(${COL[i]})">${face(i)}${esc(p.n)}</b>`).join('')}</div><p>${seats().length<2?'مستنيين صاحبك. يفتح اللينك ويدوس «ادخل».':'تقدر تبدأ، أو تستنى لحد 4 لاعبين.'} ${CALL}</p>`;
const goto=v=>{S={v};draw();scrollTo(0,0)};

// ---------- الأحداث ----------
const act={home:()=>{const b=$('#bHome');if(role==='host'&&S.v==='game'&&S.phase!=='end'&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='تنهي الماتش؟';setTimeout(()=>{b.dataset.sure='';b.textContent='الرئيسية'},3000);return}b.dataset.sure='';b.textContent='الرئيسية';if(role||NET&&NET.code())leave();if(NET&&NET.code()){history.replaceState(history.state,'',location.pathname+location.search);S={v:'home'};setTimeout(()=>location.reload(),150);return}goto('home')},setup:()=>goto('setup'),online:()=>goto('online'),back:()=>back(),bk:()=>goBack(),app:()=>CZ_APP.go(),survey:()=>CZ_SURVEY.open(),sug:()=>CZ_SURVEY.suggest(RUNS.filter(id=>id!=='pics'&&id!=='emoji').map(id=>[id,seg(id).n])),flag:d=>CZ_SURVEY.report({q:d.q,a:d.an,s:d.s}),card:()=>card(),
 host:()=>{role='host';jud=false;if(NET){sset('cz-host',null);sset('cz-guest',null);history.replaceState(history.state,'','#'+NET.newCode());sset('cz-code',NET.code());goto('setup');connect();awake()}else goto('setup')},
 copy:async()=>{let ok=true;try{await navigator.clipboard.writeText(url())}catch{$('#lnk').select();ok=document.execCommand('copy')}const b=$('#bCopy');if(b)b.textContent=ok?'اتنسخ':'انسخه بإيدك'},join:d=>{joinHost(d.id);awake()},soloMenu:()=>goto('soloMenu'),duel:()=>goto('duel'),duelGo:d=>d.id==='vs'?duel(S.vs.id,S.vs):duel(d.id),ach:()=>goto('ach'),who,whoMore:()=>whoMore(),whoNext,tf,tfa:d=>tfAns(d.i==='1'),rx:d=>react(+d.i),team:d=>{cfg.team=d.i==='1';save('cz-cfg',cfg);draw()},fans:()=>goto('fans'),credits:()=>{$('#dlg').close();goto('credits')},rules:()=>{if(role!=='guest'&&S.v==='game'&&!S.paused&&S.t){S.paused=true;draw()}$('#dlg').showModal()},closeRules:()=>$('#dlg').close(),
 addP:()=>{cfg.names.push('');save('cz-cfg',cfg);draw()},delP:()=>{cfg.names.pop();save('cz-cfg',cfg);draw()},lv:d=>{cfg.lv=+d.i;save('cz-cfg',cfg);draw()},slv:d=>{cfg.slv=+d.i;save('cz-cfg',cfg);draw()},cnt:d=>{cfg.count=+d.i;save('cz-cfg',cfg);draw()},
 all:()=>{cfg.segs=segsNow().filter(s=>bank(s).length).map(s=>s.id);save('cz-cfg',cfg);draw()},none:()=>{cfg.segs=[];save('cz-cfg',cfg);draw()},
 start,go:()=>cmd('go'),next:()=>cmd('next'),pass:()=>cmd('pass'),jr:()=>cmd('judge',1),jw:()=>cmd('judge',0),
 vc:()=>vc.on?vc.toggle():vc.start(),mute:()=>{mute=!mute;save('cz-mute',mute);paintMute();ding()},jud:()=>{jud=!jud;draw()},pause:()=>{S.paused=!S.paused;draw()},undo:()=>{if(undo.length){{const q=S.qn;S=JSON.parse(undo.pop());S.qn=q;bz=[]}S.paused=['open','answer','turn'].includes(S.phase);draw()}},
 j:d=>{snap();const p=S.p[d.i];if(d.k==='+')p.s++;if(d.k==='-')p.s--;if(d.k==='y'){p.y++;p.s--}if(d.k==='r'){p.r++;p.s-=2}draw()},
 solo:d=>{solo(d.id,d.i===''?null:+d.i);scrollTo(0,0)},again:()=>solo(S.sid,S.li,S.l),give:()=>endSolo(),run:d=>run(d.id),daily:()=>daily(),pick:d=>runAns(+d.i),rnext:()=>runNext(),rstop:()=>runEnd(),ragain:()=>run(S.sid),help:d=>help(d.k),
 cpy:async()=>{let ok=true;try{await navigator.clipboard.writeText(shareText())}catch{ok=false}const b=$('#bCpy');if(b)b.textContent=ok?'اتنسخت':'المتصفح منع النسخ'},
 delF:d=>{fans.splice(+d.i,1);save('cz-fans',fans);used={};draw()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act[b.dataset.a](b.dataset)});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-b]');if(b&&!b.disabled){e.preventDefault();cmd('buzz',+b.dataset.b)}});
document.addEventListener('keydown',e=>{const V=view();if(V.v==='tf'&&V.phase==='tf'&&!$('dialog[open]')){const n=/^(?:Digit|Numpad)([12])$/.exec(e.code);if(n&&!e.repeat){e.preventDefault();tfAns(n[1]==='1')}return}if(V.v==='run'&&!$('dialog[open]')&&!e.repeat){const n=/^(?:Digit|Numpad)([1-4])$/.exec(e.code);if(n&&V.phase==='run'){e.preventDefault();return runAns(n[1]-1)}if(e.key==='Enter'&&V.phase==='runShow'&&!e.target.closest?.('button,a')){e.preventDefault();return runNext()}}if(role&&e.code==='Space'&&V.phase==='open'&&!V.paused&&me()>=0&&!$('dialog[open]')){e.preventDefault();if(!e.repeat)cmd('buzz');return}const m=role?null:/^(?:Digit|Numpad)([1-4])$/.exec(e.code);if(m&&S.phase==='open'&&!$('dialog[open]')){e.preventDefault();cmd('buzz',m[1]-1)}else if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.b){e.preventDefault();cmd('buzz',+e.target.dataset.b)}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.id;if(f==='fa'){const v=$('#ans').value;if(norm(v)){$('#ans').value='';cmd('ans',v)}}if(f==='fw'){const v=$('#ans').value;$('#ans').value='';whoTry(v)}if(f==='fs'){const x=soloTry($('#ans').value,true);if(x!==true){if(!x)bad();const m=$('#sm');if(m)m.textContent=x==='amb'?'مش واضح تقصد أنهي إجابة، اكتبها أوضح':x==='dup'?'دي اتكتبت قبل كده':'مش من الإجابات';$('#ans').select()}}
 if(f==='ff'){const q=$('#fqq').value.trim(),a=$('#fqa').value.trim();if(q&&norm(a)){fans.push([q,a]);save('cz-fans',fans);draw();$('#fqq').focus()}}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='ans'&&S.v==='solo')soloType(t.value);if(t.id==='myn'){myName=t.value;save('cz-name',myName);const w=$('.wa');if(w&&S.duel)w.href='https://wa.me/?text='+encodeURIComponent(shareText())}if(t.dataset.tn){cfg.tn[t.dataset.tn]=t.value;save('cz-cfg',cfg)}if(t.dataset.mem){cfg.mem[t.dataset.mem]=t.value;save('cz-cfg',cfg)}if(t.dataset.name){cfg.names[t.dataset.name]=t.value;save('cz-cfg',cfg)}
 if(t.id==='minus'){cfg.minus=t.checked;save('cz-cfg',cfg)}if(t.dataset.seg){const id=t.dataset.seg;cfg.segs=SEGS.map(s=>s.id).filter(x=>x===id?t.checked:cfg.segs.includes(x));save('cz-cfg',cfg)}});
// الشاشة متطفيش وقت الماتش
const awake=()=>navigator.wakeLock?.request('screen').catch(()=>{});
if(NET){document.addEventListener('visibilitychange',()=>{if(!document.hidden&&role)awake()});addEventListener('hashchange',()=>{if(performance.now()-travT<800)return;if(!location.hash.startsWith('#d='))sset('cz-inv','1');location.reload()})}
$('#logo').innerHTML=ART.bell();if(RAM)$('.set').insertAdjacentHTML('beforeend',ART.night);paintMute();
// الريفرش بيرجّع للصفحة الرئيسية دايمًا. لو كان في ماتش أونلاين بيظهر زرار «ارجع للماتش».
const canBack=()=>!role&&!!(NET?sget('cz-code'):sget('cz-host')||sget('cz-guest'));
const back=()=>{resume=true;const h=sget('cz-host');if(NET)history.replaceState(history.state,'','#'+sget('cz-code'));S={v:'online'};
 if(h)try{const x=JSON.parse(h);S=x.S;used=x.used||{};role='host';if(S.v==='game')S.paused=['open','answer','turn'].includes(S.phase)}catch{}
 draw();scrollTo(0,0);if(NET){awake();return connect()}if(room){const g=sget('cz-guest');if(role){sentV='';share()}else if(g)joinHost(g)}};
if(window.CZ_APP)CZ_APP.changed=()=>{if(S.v==='home'&&!role)draw()};
try{history.scrollRestoration='manual'}catch{}
const hot=window.claude?.hot, boot=d=>{const vs=openDuel();
 if(d?.S){S=d.S;used=d.used||{};role=d.host?'host':null;resume=true;if(S.t&&S.v==='game')S.paused=['open','answer','turn'].includes(S.phase)}
 else if(vs)S=vs;
 else if(NET&&NET.code()){const c=NET.code(),re=performance.getEntriesByType('navigation')[0]?.type==='reload'&&!sget('cz-inv');sset('cz-inv',null);
  if(sget('cz-code')!==c){sset('cz-host',null);sset('cz-guest',null);sset('cz-code',c)}
  if(re||sget('cz-host')||sget('cz-guest'))history.replaceState(history.state,'',location.pathname+location.search);else S={v:'online'}}
 draw();clock();connect()};
hot?.snapshot?.(()=>({S,used,host:role==='host'}));hot?.ready?hot.ready(boot):boot(hot?.data);
}
