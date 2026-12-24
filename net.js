// اتصال أونلاين من غير حسابات: رسايل مشفّرة بتعدي على سيرفرين MQTT عامين.
// المفتاح جوه اللينك بعد علامة #، فمحدش يقرا الماتش غير اللي معاه اللينك.
{
const BROKERS=window.CZ_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const EXP=14000,te=new TextEncoder(),td=new TextDecoder(),sha=s=>crypto.subtle.digest('SHA-256',te.encode(s));
const rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b&31]).join('');
window.CZ_NET={newCode:()=>rnd(14),code:()=>/^#([a-z2-9]{14})$/.exec(location.hash)?.[1]||null,
 async open(code){
  const topic='czy/'+[...new Uint8Array(await sha('topic:'+code))].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('');
  const key=await crypto.subtle.importKey('raw',await sha('key:'+code),'AES-GCM',false,['encrypt','decrypt']);
  const id=rnd(12),P=new Map([[id,{p:{},seq:0,at:Infinity}]]),hs=[],cs=[],ss=[],seen=new Set;let seq=Date.now(),was=false,tq=0,fq=0;
  const peers=()=>[...P].map(([peer,x])=>({peer,by:null,isMe:peer===id,sameTab:peer===id,kind:'viewer',guest:false,presence:x.p,updatedAt:0}));
  const fire=()=>{if(!fq)fq=setTimeout(()=>{fq=0;hs.forEach(h=>h({peers:peers()}))},15)};
  const up=()=>cl.some(c=>c.connected),chk=()=>{const u=up();if(u!==was){was=u;cs.forEach(h=>h(u));fire()}};
  const pub=async m=>{const iv=crypto.getRandomValues(new Uint8Array(12)),e=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,te.encode(JSON.stringify({id,seq:++seq,...m})))),b=new Uint8Array(12+e.length);b.set(iv);b.set(e,12);cl.forEach(c=>c.connected&&c.publish(topic,b))};
  const send=()=>{if(!tq)tq=setTimeout(()=>{tq=0;pub({p:P.get(id).p})},30)};
  const got=async(_,b)=>{try{const m=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))));
   if(m.id===id||typeof m.id!=='string')return;
   if(m.bye){const o=P.get(m.id);if(o)o.at=Math.min(o.at,Date.now()-EXP+5000);return}
   if(!Number.isFinite(m.seq))return;
   if(m.to!==undefined){const k=m.id+m.seq;if(m.to!==id||seen.has(k))return;seen.add(k);return ss.forEach(h=>h(m.id,m.sig))}const o=P.get(m.id);if(o&&m.seq<=o.seq)return;
   if(!m.p||typeof m.p!=='object'||P.size>30&&!o)return;
   const ch=!o||JSON.stringify(o.p)!==JSON.stringify(m.p);P.set(m.id,{p:m.p,seq:m.seq,at:Date.now()});if(!o)send();if(ch)fire()}catch{}};
  // رسالة «خرجت» متجهزة من الأول، والسيرفر نفسه بيبعتها لو الجهاز فصل فجأة
  const bye=await (async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),e=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,te.encode(JSON.stringify({id,bye:1})))),b=new Uint8Array(12+e.length);b.set(iv);b.set(e,12);return b})();
  const cl=BROKERS.map(u=>{const c=mqtt.connect(u,{clientId:'czy'+rnd(16),reconnectPeriod:2500,connectTimeout:9000,keepalive:15,will:{topic,payload:bye,qos:0,retain:false}});c.on('connect',()=>c.subscribe(topic,()=>{chk();send()}));c.on('close',chk);c.on('error',()=>{});c.on('message',got);return c});
  setInterval(send,3500);setInterval(()=>{const t=Date.now();for(const[k,x]of P)if(t-x.at>EXP){P.delete(k);fire()}},1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){cl.forEach(c=>c.connected||c.reconnect());send()}});
  addEventListener('pagehide',()=>cl.forEach(c=>c.connected&&c.publish(topic,bye)));
  return {peers,connected:up,signal:(to,sig)=>pub({to,sig}),onSignal:h=>ss.push(h),presence:async o=>{const m={...P.get(id).p,...o};for(const k in m)if(m[k]===null)delete m[k];P.get(id).p=m;send();fire()},
   onPeers:h=>{hs.push(h);fire()},onConnection:h=>{cs.push(h);setTimeout(()=>h(up()),0)}}}};
}
