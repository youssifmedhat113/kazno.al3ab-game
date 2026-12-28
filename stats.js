// عداد الزيارات (GoatCounter، من غير أي أسماء) وإيميل مع كل ماتش (Web3Forms).
{
const KEY=window.CZ_SURVEY_KEY||'',CODE=window.CZ_COUNT||'',BASE=window.CZ_COUNT_URL||`https://${CODE}.goatcounter.com/count`;
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
// ?me بيوقف عد الجهاز ده، و?me=0 بيرجّعه، والاتنين بيقولوا العداد واصل ولا لأ. بنشيلهم من العنوان عشان ميدخلوش في لينك الدعوة.
const me=new URLSearchParams(location.search).get('me');if(me!==null){set('cz-me',me==='0'?'':'1');history.replaceState(null,'',location.pathname+location.hash)}
const send=o=>fetch(BASE+'?'+new URLSearchParams({...o,s:screen.width,rnd:Math.random().toString(36).slice(2,7)}),{method:'POST',mode:'no-cors',keepalive:true});
const hit=o=>CODE&&get('cz-me')!=='1'?send(o).then(()=>true,()=>false):Promise.resolve(null);
const TIMES={online:'ماتش أونلاين',local:'ماتش على جهاز واحد',solo:'لعب لوحده'};
// ns=1: كل ماتش يتعد، حتى لو نفس اللاعب لعب كذا مرة
const play=k=>hit({p:'play-'+k,t:TIMES[k],e:'true',ns:'1'});
window.CZ_STATS={solo:()=>play('solo'),
 match({names,online,level,segs}){play(online?'online':'local');if(!KEY)return;
  // إعادة الماتش بنفس اللاعبين خلال نص ساعة مبتبعتش إيميل تاني، عشان حد الـ 250 في الشهر
  const id=names.join('|')+online,last=(get('cz-mail')||'').split('\n');if(last[0]===id&&Date.now()-last[1]<18e5)return;set('cz-mail',id+'\n'+Date.now());
  fetch('https://api.web3forms.com/submit',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:KEY,subject:'ماتش جديد: '+names.join(' ضد '),from_name:'كازينو ألعاب يوسف',
   'اللاعبين':names.join('، '),'النوع':online?TIMES.online:TIMES.local,'المستوى':level,'الفقرات':segs.join('، ')})}).then(r=>{if(!r.ok)throw 0}).catch(()=>set('cz-mail',''))}};
const first=hit({p:'/',t:'فتح اللعبة',r:document.referrer});
if(me!==null)first.then(ok=>{const d=document.createElement('dialog');d.setAttribute('aria-labelledby','meh');
 d.innerHTML=`<h2 id="meh">${ok===null?'الجهاز ده مش بيتعد':ok?'العداد شغال على الجهاز ده':'المتصفح مانع العداد'}</h2><p style="margin:12px 0 18px">${ok===null?'زياراتك منه مش هتظهر في صفحة العداد.':ok?'الزيارة دي اتبعتت، وهتظهر في صفحة العداد خلال دقيقة.':'اقفل مانع الإعلانات للموقع ده، أو افتحه من متصفح تاني.'}</p><div class="row"><button class="red" data-x>تمام</button>${ok===null?'<button data-on>رجّع عد الجهاز ده</button>':''}</div>`;
 d.addEventListener('click',e=>{if(e.target.closest('[data-x]'))d.close();if(e.target.closest('[data-on]')){location.search='?me=0'}});document.body.append(d);d.showModal()});
}
