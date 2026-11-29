// Run before audio code. Each user gesture resumes existing interrupted contexts.
if(typeof window!=='undefined'){
 window.AudioContext=window.AudioContext||window.webkitAudioContext;
 try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch{}
 const contexts=new Set(),NativeContext=window.AudioContext;
 if(NativeContext){window.AudioContext=class extends NativeContext{constructor(...args){super(...args);contexts.add(this);this.addEventListener('statechange',()=>{if(this.state==='closed')contexts.delete(this)})}};
 const resume=()=>{for(const context of contexts)if(context.state!=='closed'&&context.state!=='running')context.resume().catch(()=>{})};
 document.addEventListener('pointerdown',resume,true);document.addEventListener('keydown',resume,true);}
}
