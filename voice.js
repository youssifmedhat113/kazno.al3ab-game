// كلام مباشر بين اللاعبين (WebRTC): الصوت بيروح من جهاز لجهاز، ومفيش حاجة بتتسجل.
{
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
window.CZ_VOICE=(room,mates,changed)=>{
 let mic=null,muted=false,err='';const L=new Map; // peer -> {pc,audio,state}
 const my=()=>room.peers().find(p=>p.sameTab).peer;
 const drop=k=>{const l=L.get(k);if(!l)return;clearTimeout(l.t);l.pc.onconnectionstatechange=null;l.pc.close();l.audio.remove();L.delete(k)};
 const make=k=>{drop(k);const pc=new RTCPeerConnection({iceServers:ICE}),audio=document.createElement('audio');audio.autoplay=true;audio.setAttribute('playsinline','');document.body.append(audio);
  const l={pc,audio,state:'wait'};L.set(k,l);mic.getTracks().forEach(t=>pc.addTrack(t,mic));
  pc.ontrack=e=>{audio.srcObject=e.streams[0]||new MediaStream([e.track]);audio.play().catch(()=>{})};
  const bad=()=>{l.state='bad';changed();clearTimeout(l.t);l.t=setTimeout(()=>{if(L.get(k)===l){drop(k);sync()}},6000)};
  l.t=setTimeout(()=>{if(l.state==='wait')bad()},20000);
  pc.onconnectionstatechange=()=>{if(pc.connectionState==='connected'){clearTimeout(l.t);l.state='on';changed()}else if(pc.connectionState==='failed')bad();else if(pc.connectionState==='disconnected'){l.state='wait';changed()}};return l};
 // نستنى عناوين الاتصال تتجمع ونبعتها مرة واحدة
 const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
 const say=async(k,pc)=>{await gathered(pc);if(pc.signalingState!=='closed')room.signal(k,{type:pc.localDescription.type,sdp:pc.localDescription.sdp})};
 const sync=()=>{if(!mic)return;const on=mates().filter(p=>p.presence.vc===1).map(p=>p.peer);
  for(const k of[...L.keys()])if(!on.includes(k))drop(k);
  for(const k of on)if(!L.has(k)&&my()<k){const l=make(k);l.pc.createOffer().then(o=>l.pc.setLocalDescription(o)).then(()=>say(k,l.pc)).catch(()=>{})}
  changed()};
 room.onSignal(async(from,d)=>{try{if(!mic||typeof d?.sdp!=='string'||!mates().some(p=>p.peer===from))return;
  if(d.type==='offer'&&from<my()){const l=make(from);await l.pc.setRemoteDescription({type:'offer',sdp:d.sdp});await l.pc.setLocalDescription(await l.pc.createAnswer());await say(from,l.pc)}
  else if(d.type==='answer'){const l=L.get(from);if(l?.pc.signalingState==='have-local-offer')await l.pc.setRemoteDescription({type:'answer',sdp:d.sdp})}}catch{}});
 return {sync,get on(){return !!mic},get muted(){return muted},get err(){return err},links:L,
  state:k=>L.get(k)?.state,
  async start(){err='';if(!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection){err='المتصفح ده مبيدعمش المايك. افتح اللينك من Chrome أو Safari نفسه، مش من جوه تطبيق تاني.';return changed()}try{if(navigator.audioSession)navigator.audioSession.type='play-and-record';mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});muted=false;room.presence({vc:1});sync()}
   catch(e){if(navigator.audioSession)navigator.audioSession.type='playback';err=e.name==='NotAllowedError'?'المتصفح مانع المايك. اسمح بيه من إعدادات الموقع وجرب تاني.':'مفيش مايك شغال على الجهاز ده.';changed()}},
  toggle(){muted=!muted;mic.getAudioTracks().forEach(t=>t.enabled=!muted);changed()},
  stop(){[...L.keys()].forEach(drop);mic?.getTracks().forEach(t=>t.stop());mic=null;if(navigator.audioSession)navigator.audioSession.type='playback';room.presence({vc:null});changed()}};
};
}
