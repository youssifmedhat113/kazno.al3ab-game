// عداد الزيارات (GoatCounter، من غير أي أسماء) وإيميل مع كل ماتش (Web3Forms).
{
const KEY=window.CZ_SURVEY_KEY||'',CODE=window.CZ_COUNT||'',BASE=window.CZ_COUNT_URL||`https://${CODE}.goatcounter.com/count`;
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
// صاحب اللعبة يفتحها مرة بـ ?me عشان زياراته هو متتعدّش. بنشيلها من العنوان عشان متدخلش في لينك الدعوة.
if(new URLSearchParams(location.search).has('me')){set('cz-me','1');history.replaceState(null,'',location.pathname+location.hash)}
const hit=o=>{if(!CODE||get('cz-me')==='1')return;const u=BASE+'?'+new URLSearchParams({...o,s:screen.width,rnd:Math.random().toString(36).slice(2,7)});
 try{if(navigator.sendBeacon?.(u))return}catch{}new Image().src=u};
const TIMES={online:'ماتش أونلاين',local:'ماتش على جهاز واحد',solo:'لعب لوحده'};
// ns=1: كل ماتش يتعد، حتى لو نفس اللاعب لعب كذا مرة
const play=k=>hit({p:'play-'+k,t:TIMES[k],e:'true',ns:'1'});
window.CZ_STATS={on:()=>!!CODE,mail:()=>!!KEY,solo:()=>play('solo'),
 match({names,online,level,segs}){play(online?'online':'local');if(!KEY)return;
  // إعادة الماتش بنفس اللاعبين خلال نص ساعة مبتبعتش إيميل تاني، عشان حد الـ 250 في الشهر
  const id=names.join('|')+online,last=(get('cz-mail')||'').split('\n');if(last[0]===id&&Date.now()-last[1]<18e5)return;set('cz-mail',id+'\n'+Date.now());
  fetch('https://api.web3forms.com/submit',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:KEY,subject:'ماتش جديد: '+names.join(' ضد '),from_name:'كازينو ألعاب يوسف',
   'اللاعبين':names.join('، '),'النوع':online?TIMES.online:TIMES.local,'المستوى':level,'الفقرات':segs.join('، ')})}).then(r=>{if(!r.ok)throw 0}).catch(()=>set('cz-mail',''))}};
hit({p:'/',t:'فتح اللعبة',r:document.referrer});
}
