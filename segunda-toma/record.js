(() => {
const $=id=>document.getElementById(id), start=$("record"), stop=$("stop"), share=$("share"), dl=$("download"), discard=$("discard"), ui=$("recorder"), preview=$("preview"), play=$("playback"), msg=$("record-status"), timer=$("timer"), bar=$("record-progress");
const en={pending:"Waiting for microphone permission…",recording:"Recording. Stops automatically at 30 seconds.",ready:"Ready to listen. Nothing was sent.",share:"In the share menu, choose your email app and address it to contact@franciscoaleuy.ca.",denied:"Microphone unavailable or permission denied. You can record with your phone’s recorder and attach the file by email instead.",failed:"That take could not be saved. Try again or attach a file you already have.",discarded:"Take deleted from this page.",unsupported:"Recording is not supported here. Use your device’s recorder and attach the file by email.",sharingFailed:"Could not share the file here. Save it and attach it in your email app."};
const es={pending:"Esperando permiso del micrófono…",recording:"Grabando. Se detiene automáticamente a los 30 segundos.",ready:"Lista para escuchar. No se ha enviado nada.",share:"En el menú Compartir, elige tu correo y escribe contact@franciscoaleuy.ca como destinatario.",denied:"No hay acceso al micrófono. Puedes grabarte con tu teléfono y adjuntar el archivo por correo.",failed:"No se pudo guardar esta toma. Prueba de nuevo o adjunta un archivo que ya tengas.",discarded:"Toma borrada de esta página.",unsupported:"Este navegador no graba aquí. Usa la grabadora del teléfono y adjunta el audio por correo.",sharingFailed:"No se pudo compartir desde aquí. Guarda el archivo y adjúntalo en tu correo."};
let url,file,rec,stream,tick,limit,started,state="",generation=0,pending=false;
const get=()=>document.documentElement.lang==="es"?es:en;
const say=k=>{state=k;msg.textContent=k?get()[k]:"";};
const release=()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}};
const clearTimers=()=>{clearInterval(tick);clearTimeout(limit);};
const elapsed=()=>Math.max(0,Math.min(30,Math.floor((performance.now()-started)/1000)));
const showTime=n=>{timer.textContent="0:"+String(30-n).padStart(2,"0");bar.value=n;};
const remove=()=>{preview.pause();preview.removeAttribute("src");preview.load();dl.removeAttribute("href");if(url)URL.revokeObjectURL(url);url=null;file=null;play.hidden=true;share.hidden=true;showTime(0);};
const idle=()=>{start.disabled=false;stop.hidden=true;bar.hidden=true;};
const end=()=>{if(rec?.state==="recording"){clearTimers();stop.hidden=true;try{rec.stop();}finally{release();}}};
if(!start || !$("clip"))return;
ui.hidden=false;
if(!isSecureContext||!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder!=="function"){start.disabled=true;say("unsupported");}
const cancelPending=()=>{if(pending){generation++;pending=false;idle();say("");}};
function translate(){if(state)say(state);preview.setAttribute("aria-label",document.documentElement.lang==="es"?"Escuchar tu grabación":"Preview your recording");bar.setAttribute("aria-label",document.documentElement.lang==="es"?"Duración de la grabación":"Recording length");}
window.addEventListener("studio-language",translate);translate();
start.addEventListener("click",async()=>{
 if(pending||rec?.state==="recording")return;
 start.disabled=true;pending=true;const seq=++generation;say("pending");
 let opened;
 try{opened=await navigator.mediaDevices.getUserMedia({audio:true,video:false});}
 catch{if(seq===generation){pending=false;idle();say("denied");}return;}
 if(seq!==generation||document.hidden||!$("clip").open){opened.getTracks().forEach(t=>t.stop());return;}
 pending=false;stream=opened;
 const options=["audio/webm;codecs=opus","audio/mp4","audio/ogg;codecs=opus"].find(type=>MediaRecorder.isTypeSupported?.(type));
 try{rec=options?new MediaRecorder(stream,{mimeType:options}):new MediaRecorder(stream);}catch{release();idle();say("failed");return;}
 const chunks=[];const instance=rec;let broken=false;
 instance.addEventListener("dataavailable",e=>{if(e.data.size)chunks.push(e.data);});
 instance.addEventListener("error",()=>{broken=true;clearTimers();release();idle();say("failed");});
 instance.addEventListener("stop",()=>{if(seq!==generation)return;clearTimers();release();idle();rec=null;if(broken||!chunks.length){say("failed");return;}
 remove();
 const mime=instance.mimeType||chunks[0].type||"audio/webm";
 const ext=/mp4|aac/.test(mime)?"m4a":/ogg/.test(mime)?"ogg":"webm";
 const blob=new Blob(chunks,{type:mime.split(";")[0]});file=new File([blob],"segunda-toma."+ext,{type:blob.type});
 url=URL.createObjectURL(file);preview.src=url;dl.href=url;dl.download=file.name;play.hidden=false;
 try{share.hidden=!(navigator.share&&navigator.canShare?.({files:[file]}));}catch{share.hidden=true;}
 say("ready");
 });
 try{instance.start();}catch{release();idle();say("failed");return;}
 started=performance.now();showTime(0);bar.hidden=false;stop.hidden=false;say("recording");
 tick=setInterval(()=>{showTime(elapsed());if(elapsed()>=30)end();},200);limit=setTimeout(end,30000);
});
stop.addEventListener("click",end);
discard.addEventListener("click",()=>{remove();say("discarded");start.focus();});
share.addEventListener("click",async()=>{if(!file)return;say("share");
 try{await navigator.share({files:[file],title:"Segunda Toma",text:"To: contact@franciscoaleuy.ca"});}
 catch(e){if(e.name!=="AbortError")say("sharingFailed");else say("ready");}
});
$("clip").addEventListener("toggle",()=>{if(!$("clip").open){cancelPending();if(rec?.state==="recording")end();}});
document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelPending();if(rec?.state==="recording")end();}});
window.addEventListener("pagehide",()=>{generation++;pending=false;clearTimers();if(rec?.state==="recording")rec.stop();rec=null;release();remove();idle();say("");});
})();