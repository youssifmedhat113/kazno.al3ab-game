// استطلاع رأي بيوصل لإيميل صاحب اللعبة عن طريق Web3Forms.
// المفتاح ده علني ومفيهوش الإيميل، فمفيش لاعب يقدر يعرف الإيميل من ملفات اللعبة. لو فاضي، الاستطلاع مبيظهرش.
{
const KEY=window.CZ_SURVEY_KEY||'';
const RATE=['وحشة','نص نص','كويسة','حلوة','تحفة'], LVL=['سهلة زيادة','مظبوطة','صعبة زيادة'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pills=(n,l,req)=>`<div class="pick">${l.map((x,i)=>`<label><input type="radio" name="${n}" value="${x}" ${req&&!i?req==='on'?'checked':'required':''}><span>${x}</span></label>`).join('')}</div>`;
let d=null,sending=false;
const post=async body=>{const ab=new AbortController,t=setTimeout(()=>ab.abort(),15000);try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',signal:ab.signal,headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:KEY,from_name:'كازينو ألعاب يوسف',botcheck:'',...body})}),j=await r.json().catch(()=>({}));if(!r.ok||j.success===false)throw 0}finally{clearTimeout(t)}};
// الإيميلات 250 في الشهر للعبة كلها، فكل جهاز ليه عدد محدود في اليوم
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
const used=k=>{const u=ls('cz-sent-'+k),t=new Date().toDateString();return u?.t===t?u:{t,n:[]}};
let m=null;const box=(html,go)=>{if(!m){m=document.createElement('dialog');m.className='svd';m.setAttribute('aria-labelledby','svm');document.body.append(m);m.addEventListener('click',e=>{if(e.target.closest('[data-x]'))m.close()});m.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();m.go?.(new FormData(e.target),e.target)})}m.innerHTML=html;m.go=go;m.showModal()};
const done=(h,p)=>{m.innerHTML=`<h2 id="svm">${h}</h2><p style="margin:10px 0 16px">${p}</p><button class="red" data-x>تمام</button>`;m.querySelector('button').focus()};
const go=async(form,body,ok)=>{const b=form.querySelector('.red'),e=form.querySelector('.err'),t=b.textContent;b.disabled=true;b.textContent='بيتبعت...';e.textContent='';try{await post(body);ok()}catch{e.textContent='متبعتش. اتأكد من النت وجرّب تاني.';b.disabled=false;b.textContent=t}};
const who=()=>`<label class="fld"><b>اسمك</b><input name="name" maxlength="20" value="${esc(window.CZ_NAME?.()||'')}"></label>`;
const report=({q,a,s})=>{const u=used('rep');if(u.n.includes(q+a))return box(`<h2 id="svm">بلّغت عن السؤال ده قبل كده</h2><p style="margin:10px 0 16px">وصل لصاحب اللعبة.</p><button class="red" data-x>تمام</button>`);
 if(u.n.length>=5)return box(`<h2 id="svm">كفاية النهارده</h2><p style="margin:10px 0 16px">بلّغت عن 5 أسئلة. كمّل بكرة.</p><button class="red" data-x>تمام</button>`);
 box(`<form><h2 id="svm">إيه الغلط في السؤال ده؟</h2><p><b>${esc(q)}</b><br>الإجابة عندنا: ${esc(a)}</p><fieldset><legend>المشكلة</legend>${pills('why',['الإجابة غلط','في إجابة تانية صح','السؤال مش واضح'],'on')}</fieldset><label class="fld"><b>الصح إيه؟</b><input name="fix" maxlength="140" placeholder="لو تعرف"></label>${who()}<p style="font-size:14px">البلاغ بيتبعت لصاحب اللعبة على الإيميل.</p><p class="err" role="alert"></p><div class="row"><button class="red">ابعت البلاغ</button><button type="button" data-x>إلغاء</button></div></form>`,
  (f,form)=>go(form,{subject:'بلاغ عن سؤال: '+q.slice(0,60),'السؤال':q,'الإجابة عندنا':a,'الفقرة':s,'المشكلة':String(f.get('why')),'الصح':String(f.get('fix')||'').trim()||'مكتبش','من':String(f.get('name')||'').trim()||'من غير اسم'},()=>{u.n.push(q+a);ls('cz-sent-rep',u);done('شكرًا، البلاغ اتبعت','هنراجع السؤال ونصلّحه لو فيه غلط.')}))};
const suggest=secs=>{const u=used('sug');if(u.n.length>=3)return box(`<h2 id="svm">كفاية النهارده</h2><p style="margin:10px 0 16px">بعت 3 أسئلة. ابعت غيرهم بكرة.</p><button class="red" data-x>تمام</button>`);
 box(`<form><h2 id="svm">اقترح سؤال</h2><p>لو صاحب اللعبة وافق عليه، هينزل في اللعبة وعليه اسمك.</p><label class="fld"><b>القسم</b><select name="sec">${secs.map(([k,n])=>`<option value="${esc(k)}">${esc(n)}</option>`).join('')}</select></label><label class="fld"><b>السؤال</b><input name="q" maxlength="120" required></label><label class="fld"><b>الإجابة الصح</b><input name="a" maxlength="50" required></label><fieldset><legend>3 إجابات غلط</legend><div style="display:grid;gap:8px">${[1,2,3].map(i=>`<input name="w" maxlength="50" required aria-label="إجابة غلط ${i}">`).join('')}</div></fieldset>${who()}<p style="font-size:14px">السؤال واسمك هيتبعتوا لصاحب اللعبة على الإيميل.</p><p class="err" role="alert"></p><div class="row"><button class="red">ابعت السؤال</button><button type="button" data-x>إلغاء</button></div></form>`,
  (f,form)=>{const v=k=>String(f.get(k)||'').trim(),w=f.getAll('w').map(x=>String(x).trim()),e=form.querySelector('.err');if(!v('q')||new Set([v('a'),...w].filter(Boolean)).size!==4){e.textContent='اكتب السؤال و4 إجابات مختلفين.';return}
   go(form,{subject:'سؤال مقترح: '+v('q').slice(0,60),'القسم':secs.find(x=>x[0]===v('sec'))?.[1],'السؤال':v('q'),'الإجابة الصح':v('a'),'الإجابات الغلط':w.join('، '),'من':v('name')||'من غير اسم','للموافقة، انسخ السطر ده في players.js':JSON.stringify({'قسم':v('sec'),'سؤال':v('q'),'إجابة':v('a'),'غلط':w,'من':v('name')})+','},()=>{u.n.push(v('q'));ls('cz-sent-sug',u);done('شكرًا، سؤالك اتبعت','لو اتوافق عليه هتلاقيه في اللعبة.')})})};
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
window.CZ_SURVEY={can:()=>!!KEY,report,suggest,open(){if(!d){d=document.createElement('dialog');d.id='sv';d.setAttribute('aria-labelledby','svh');document.body.append(d);d.addEventListener('submit',send);d.addEventListener('click',e=>{if(e.target.closest('[data-x]'))d.close()})}
 if(!d.querySelector('form'))d.innerHTML=form();else if(!d.querySelector('[name=name]').value)d.querySelector('[name=name]').value=window.CZ_NAME?.()||'';d.showModal()}};
}
