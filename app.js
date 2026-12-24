// التثبيت على الموبايل كتطبيق.
{
let ask=null;const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,phone=ios||/Android/.test(ua);
const app=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;window.CZ_APP.changed?.()});
addEventListener('appinstalled',()=>{ask=null;window.CZ_APP.changed?.()});
const steps=ios?['افتح الصفحة دي من Safari.','دوس زرار المشاركة (مربع فيه سهم لفوق).','اختار «إضافة إلى الشاشة الرئيسية»، وبعدها «إضافة».']:['افتح الصفحة دي من Chrome.','دوس التلات نقط اللي فوق.','اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'];
window.CZ_APP={can:()=>!app()&&(phone||!!ask),async go(){if(ask){const a=ask;ask=null;await a.prompt();window.CZ_APP.changed?.();return}
 let d=document.getElementById('ins');if(!d){d=document.createElement('dialog');d.id='ins';d.setAttribute('aria-labelledby','inst');d.innerHTML=`<h2 id="inst">نزّل اللعبة على موبايلك</h2><ol style="margin-top:14px">${steps.map(s=>`<li>${s}</li>`).join('')}</ol><button class="red">تمام</button>`;d.querySelector('button').onclick=()=>d.close();document.body.append(d)}d.showModal()}};
if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
}
