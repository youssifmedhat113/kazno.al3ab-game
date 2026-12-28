// استطلاع رأي بيوصل لإيميل صاحب اللعبة عن طريق Web3Forms.
// المفتاح ده علني ومفيهوش الإيميل، فمفيش لاعب يقدر يعرف الإيميل من ملفات اللعبة. لو فاضي، الاستطلاع مبيظهرش.
{
const KEY=window.CZ_SURVEY_KEY||'';
const RATE=['وحشة','نص نص','كويسة','حلوة','تحفة'], LVL=['سهلة زيادة','مظبوطة','صعبة زيادة'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pills=(n,l,req)=>`<div class="pick">${l.map((x,i)=>`<label><input type="radio" name="${n}" value="${x}" ${req&&!i?'required':''}><span>${x}</span></label>`).join('')}</div>`;
let d=null,sending=false;
const form=()=>`<form id="svf"><h2 id="svh">قول رأيك في اللعبة</h2>
<label class="fld"><b>اسمك</b><input name="name" maxlength="40" required autocomplete="name" value="${esc(window.CZ_NAME?.()||'')}"></label>
<fieldset><legend>اللعبة عجبتك؟</legend>${pills('rate',RATE,true)}</fieldset>
<fieldset><legend>الأسئلة عاملة إزاي؟</legend>${pills('lvl',LVL)}</fieldset>
<label class="fld"><b>أكتر فقرة عجبتك</b><select name="seg"><option value="">اختار فقرة</option>${SEGS.filter(s=>!s.fans).map(s=>`<option>${esc(s.n)}</option>`).join('')}</select></label>
<label class="fld"><b>نفسك في إيه يتغيّر أو يتضاف؟</b><textarea name="msg" rows="3" maxlength="1000"></textarea></label>
<input type="checkbox" name="botcheck" tabindex="-1" aria-hidden="true" style="display:none">
<p style="font-size:14px">اسمك ورأيك هيتبعتوا لصاحب اللعبة على الإيميل.</p>
<p id="sve" class="err" role="alert"></p><div class="row"><button class="red" id="svs">ابعت رأيك</button><button type="button" data-x>إلغاء</button></div></form>`;
const send=async e=>{e.preventDefault();e.stopPropagation();if(sending)return;const f=new FormData(e.target),v=k=>String(f.get(k)||'').trim(),err=d.querySelector('#sve'),b=d.querySelector('#svs');
 if(!v('name')){err.textContent='اكتب اسمك الأول.';return}
 sending=true;b.disabled=true;b.textContent='بيتبعت...';err.textContent='';const ab=new AbortController,t=setTimeout(()=>ab.abort(),15000);
 try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',signal:ab.signal,headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:KEY,subject:`رأي ${v('name')} في كازينو ألعاب يوسف: ${v('rate')}`,from_name:'كازينو ألعاب يوسف',botcheck:f.get('botcheck')?true:'',
  'الاسم':v('name'),'التقييم':v('rate'),'الأسئلة':v('lvl')||'مجاوبش','أكتر فقرة عجبته':v('seg')||'مختارش','رأيه':v('msg')||'مكتبش'})});
  const j=await r.json().catch(()=>({}));if(!r.ok||j.success===false)throw 0;
  d.innerHTML=`<h2 id="svh" tabindex="-1">شكرًا يا ${esc(v('name'))}، رأيك اتبعت</h2><div class="row" style="margin-top:16px"><button class="red" data-x>تمام</button></div>`;d.querySelector('button').focus()
 }catch{err.textContent='رأيك متبعتش. اتأكد من النت ودوس «ابعت رأيك» تاني.';b.disabled=false;b.textContent='ابعت رأيك';b.scrollIntoView({block:'end'})}
 clearTimeout(t);sending=false};
window.CZ_SURVEY={can:()=>!!KEY,open(){if(!d){d=document.createElement('dialog');d.id='sv';d.setAttribute('aria-labelledby','svh');document.body.append(d);d.addEventListener('submit',send);d.addEventListener('click',e=>{if(e.target.closest('[data-x]'))d.close()})}
 if(!d.querySelector('form'))d.innerHTML=form();else if(!d.querySelector('[name=name]').value)d.querySelector('[name=name]').value=window.CZ_NAME?.()||'';d.showModal()}};
}
