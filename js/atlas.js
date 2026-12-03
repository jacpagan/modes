const names={'M':'Major','−':'Minor','sus':'Suspended 4','sus2':'Suspended 2','°':'Diminished','+':'Augmented','7':'Dominant 7','−7':'Minor 7','△':'Major 7','−△':'Minor major 7','ø':'Half diminished','°7':'Diminished 7','Q(3)':'Quartal'};
const first=[['M','1 3 5'],['−','1 b3 5'],['sus2','1 2 5'],['sus','1 4 5'],['♭5','1 3 b5'],['°','1 b3 b5'],['5/8','1 5 8'],['+','1 3 #5'],['♭6','1 3 5 b6'],['−♭6','1 b3 5 b6'],['6','1 3 5 6'],['−6','1 b3 5 6'],['°7','1 b3 b5 bb7'],['Q(3)','1 4 b7'],['7','1 3 5 b7'],['−7','1 b3 5 b7'],['7sus2','1 2 5 b7'],['7sus','1 4 5 b7'],['7♭5','1 3 b5 b7'],['ø','1 b3 b5 b7'],['7+','1 3 #5 b7'],['△','1 3 5 7'],['−△','1 b3 5 7'],['△sus2','1 2 5 7'],['△sus','1 4 5 7'],['△♭5','1 3 b5 7'],['△°','1 b3 b5 7'],['△+','1 3 #5 7'],['−△+','1 b3 #5 7'],['7/6','1 3 5 6 b7'],['6/9','1 3 5 6 9'],['−6/9','1 b3 5 6 9']];
const second=[['9','1 3 5 b7 9'],['−9','1 b3 5 b7 9'],['7♭9','1 3 5 b7 b9'],['−7♭9','1 b3 5 b7 b9'],['7♯9','1 3 5 b7 #9'],['△9','1 3 5 7 9'],['−△9','1 b3 5 7 9'],['△♭9','1 3 5 7 b9'],['−△♭9','1 b3 5 7 b9'],['△♯9','1 3 5 7 #9'],['ALT · ♭5 ♯9','1 3 b5 b7 #9'],['ALT · ♭5 ♭9','1 3 b5 b7 b9'],['ALT · ♯5 ♭9','1 3 #5 b7 b9'],['ALT · ♯5 ♯9','1 3 #5 b7 #9']];
for(const seventh of ['b7','7'])for(const extension of ['11','#11'])for(const third of ['3','b3'])second.push([`${third==='b3'?'−':''}${seventh==='7'?'△':''}${extension.replace('#','♯')}`,`1 ${third} 5 ${seventh} 9 ${extension}`]);
for(const seventh of ['b7','7'])for(const extension of ['11','#11'])for(const third of ['3','b3'])second.push([`${third==='b3'?'−':''}${seventh==='7'?'△':''}13${extension==='#11'?'♯11':''}`,`1 ${third} 5 ${seventh} 9 ${extension} 13`]);
const allScaleRows=scaleChapters.flatMap(chapter=>chapter.rows);
function chapterRows(){return allScaleRows}
function selectedChapter(){let offset=0;for(const chapter of scaleChapters){offset+=chapter.rows.length;if(Math.max(0,selectedIndex)<offset)return chapter}return scaleChapters[0]}
function semitone(s){const [,a,n]=s.match(/^([b#]*)(\d+)$/);const d=Number(n)-1;return [0,2,4,5,7,9,11][d%7]+12*Math.floor(d/7)+[...a].reduce((v,c)=>v+(c==='b'?-1:1),0)}
const keys=[['C',0],['D♭',1],['D',2],['E♭',3],['E',4],['F',5],['F♯',6],['G',7],['A♭',8],['A',9],['B♭',10],['B',11]];
let keyIndex=0;
function note(s){const d=Number(s.match(/\d+/)[0])-1;const [root,offset]=keys[keyIndex];const letterIndex='CDEFGAB'.indexOf(root[0])+d;const natural=[0,2,4,5,7,9,11][letterIndex%7]+12*Math.floor(letterIndex/7);const target=offset+semitone(s);const accidental=target-natural;return 'CDEFGAB'[letterIndex%7]+(accidental<0?'♭'.repeat(-accidental):'♯'.repeat(accidental))+(3+Math.floor(letterIndex/7))}
let scaleDegree=0;
function scalePass(formula,degree=scaleDegree){const source=formula.split(' '),n=source.length;return Array.from({length:n+1},(_,i)=>{const j=degree+i,s=source[j%n];return {s,p:semitone(s)+12*Math.floor(j/n)}})}
let selectedIndex=-1, inversion=0, sweepOctave=0, queuedIndex=-1, queuedInversion=0, queueCommitted=false;
function sweepActive(){return document.querySelector('#auto-mode').value==='keyboard'&&mode==='chords'}
function voicing(formula,inv=inversion){const tones=[...new Map(formula.split(' ').map(s=>[semitone(s)%12,s])).values()].map(s=>({s,p:semitone(s)%12})).sort((a,b)=>a.p-b.p);for(let i=0;i<inv%tones.length;i++){const tone=tones.shift();tone.p+=12;tones.push(tone)}if(sweepActive())for(const tone of tones)tone.p+=sweepOctave*12;return tones}
function voicedNote(t){const label=note(t.s);return label.replace(/\d+$/,n=>Number(n)+(t.p-semitone(t.s))/12)}
function inversionName(i){return i===0?'Root position':`${i}${i===1?'st':i===2?'nd':i===3?'rd':'th'} inversion`}
function updateLesson(){const control=document.querySelector('#inversion'),lesson=document.querySelector('#lesson');control.hidden=mode==='scales';if(mode==='scales'){lesson.textContent=selectedChapter().title+' · p. '+selectedChapter().page+' · '+keys[keyIndex][0]+(document.querySelector('#auto-mode').value==='degrees'?' · Starting degree '+(scaleDegree+1):' root');return}const [name,f]=currentRows()[Math.max(0,selectedIndex)];const count=voicing(f,0).length;inversion=Math.min(inversion,count-1);control.replaceChildren();for(let i=0;i<count;i++)control.add(new Option(inversionName(i),i));if(queuedIndex>=0){const queuedCount=voicing(currentRows()[queuedIndex][1],0).length;control.replaceChildren();for(let i=0;i<queuedCount;i++)control.add(new Option(inversionName(i),i));control.value=queuedInversion}else control.value=inversion;const tones=voicing(f);lesson.textContent=`${keys[keyIndex][0]} ${name} · ${inversionName(inversion)} · Bass: ${voicedNote(tones[0])} (degree ${tones[0].s.replaceAll('b','♭').replaceAll('#','♯')}) · ${tones.map(voicedNote).join(' → ')}`;}

let nextAudioTime=0,audioGeneration=0,legatoVoice=null;
let ctx,nodes=[],timers=[],mode='chords';const status=document.querySelector('#status');function stop(){audioGeneration++;nextAudioTime=0;legatoVoice=null;document.querySelectorAll('.sounding').forEach(el=>el.classList.remove('sounding'));nodes.forEach(n=>{try{n.stop()}catch{}});nodes=[];timers.forEach(clearTimeout);timers=[];status.textContent='Stopped.'}
function playbackTiming(){const pace=Number(document.querySelector('#pace').value);return pace<=900?{step:.12,note:.18,chord:.65}:pace<=1600?{step:.20,note:.28,chord:1.1}:{step:.32,note:.42,chord:1.8}}
let atlasOutput;
function syncAtlasVolume(){
  if(atlasOutput)atlasOutput.gain.setTargetAtTime(Number(document.querySelector('#volume').value),ctx.currentTime,.012);
}
document.querySelector('#volume').addEventListener('input',syncAtlasVolume);

async function play(name,formula,arp,continuation=false){
 if(!continuation)stop();const generation=audioGeneration;
 try{ctx??=new AudioContext();await ctx.resume();if(generation!==audioGeneration)return;
 if(!atlasOutput){
   atlasOutput=ctx.createGain();
   atlasOutput.gain.value=Number(document.querySelector('#volume').value);
   atlasOutput.connect(ctx.destination);
 }
 arp=arp||sweepActive();const notes=mode==='scales'?scalePass(formula,document.querySelector('#auto-mode').value==='degrees'?scaleDegree:0):voicing(formula);
 const timing=playbackTiming(),now=continuation?Math.max(ctx.currentTime+.005,nextAudioTime):ctx.currentTime+.03;
 nextAudioTime=now+(arp?notes.length*timing.step:timing.chord);scheduleAuto();
 status.textContent=`Hearing ${keys[keyIndex][0]} ${name}`;
 const root=keys[keyIndex][1], isChord=mode==='chords';
 const label=keys[keyIndex][0]+' '+(isChord?(names[name]||name):name);
 const pianoTones=notes.map(tone=>({pitch:root+tone.p,label:voicedNote(tone),degree:tone.s}));
 if(arp&&!legatoVoice){const oscillator=ctx.createOscillator(),gain=ctx.createGain();oscillator.type=document.querySelector('#voice').value;gain.gain.setValueAtTime(0,now);oscillator.connect(gain);gain.connect(atlasOutput);oscillator.start(now);nodes.push(oscillator);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect()};legatoVoice={oscillator,gain}}
 notes.forEach((note,i)=>{const o=arp?null:ctx.createOscillator(),g=arp?null:ctx.createGain(),t=now+(arp?i*timing.step:0),duration=arp?timing.step:timing.chord;
 const frequency=130.81278265*2**((keys[keyIndex][1]+note.p)/12);
 if(arp||i===0){
   const timer=setTimeout(()=>{
     timers=timers.filter(id=>id!==timer);
     showPiano(label,pianoTones,isChord,arp?[i]:pianoTones.map((_,index)=>index));
   },Math.max(0,(t-ctx.currentTime)*1000));
   timers.push(timer);
 }
 if(arp){const {oscillator,gain}=legatoVoice;oscillator.frequency.setValueAtTime(frequency,t);const level=.7;gain.gain.setTargetAtTime(level*(i===0?1:.88),t,.006);}
 else{o.type=document.querySelector('#voice').value;o.frequency.value=frequency;const level=1/notes.length,release=.04;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.008);g.gain.setValueAtTime(level,t+duration);g.gain.linearRampToValueAtTime(0,t+duration+release);o.connect(g);g.connect(atlasOutput);o.start(t);o.stop(t+duration+release+.01);nodes.push(o);o.onended=()=>{o.disconnect();g.disconnect();nodes=nodes.filter(n=>n!==o)}}
 const timer=setTimeout(()=>{timers=timers.filter(id=>id!==timer);document.querySelectorAll('.sounding').forEach(el=>el.classList.remove('sounding'));const selected=document.querySelector('tr.selected');if(!selected)return;const tones=selected.querySelectorAll('[data-tone]');if(arp){const tone=tones[i%tones.length];if(tone)tone.classList.add('sounding')}else tones.forEach(tone=>tone.classList.add('sounding'))},Math.max(0,(t-ctx.currentTime)*1000));timers.push(timer);
 });
 }catch(e){stopAuto();status.textContent='Audio could not start: '+e.message}
}
function render(){updateLesson();document.querySelector('#rows').replaceChildren();document.querySelector('#chords').classList.toggle('active',mode==='chords');document.querySelector('#scales').classList.toggle('active',mode==='scales');(mode==='chords'?[...first,...second]:chapterRows()).forEach(([name,f],i)=>{if(mode==='scales'){let start=0;for(const chapter of scaleChapters){if(i===start){const heading=document.createElement('tr');heading.className='chapter-heading';const cell=document.createElement('th');cell.colSpan=3;cell.scope='colgroup';cell.textContent=(start===0||scaleChapters[scaleChapters.indexOf(chapter)-1]?.section!==chapter.section?chapter.section+' / ':'')+chapter.title+' · '+chapter.page;heading.append(cell);document.querySelector('#rows').append(heading)}start+=chapter.rows.length}}const tr=document.createElement('tr');tr.dataset.row=String(i);tr.classList.toggle('selected',i===selectedIndex);tr.classList.toggle('queued',i===queuedIndex);tr.onclick=()=>browseRow(i);for(const [column,text] of [`${keys[keyIndex][0]} ${mode==='chords'?(names[name]||name):name}`,f.replaceAll('b','♭').replaceAll('#','♯'),(mode==='chords'?voicing(f).map(voicedNote):scalePass(f,i===selectedIndex&&document.querySelector('#auto-mode').value==='degrees'?scaleDegree:0).map(voicedNote)).join(' · ')].entries()){const td=document.createElement('td');if(column===2){text.split(' · ').forEach((label,j)=>{const span=document.createElement('span');span.textContent=label;span.dataset.tone=String(j);td.append(span,j<text.split(' · ').length-1?' · ':'')})}else td.textContent=text;if(column===2&&mode==='chords'&&i===queuedIndex){td.classList.add('notes-preview-cell');const overlay=document.createElement('div');overlay.className='inversion-preview';const title=document.createElement('small');title.textContent='NEXT · '+inversionName(queuedInversion);const pitches=document.createElement('strong');pitches.textContent=voicing(f,queuedInversion).map(voicedNote).join(' · ');const hint=document.createElement('span');hint.textContent='Bass '+voicedNote(voicing(f,queuedInversion)[0])+' · '+(queueCommitted?'Coming in…':'Enter ↵');overlay.append(title,pitches,hint);td.append(overlay)}tr.append(td)}document.querySelector('#rows').append(tr)})}
document.querySelector('#stop').onclick=stop;for(const m of ['chords','scales'])document.querySelector('#'+m).onclick=()=>{stop();scaleDegree=0;queuedIndex=-1;queueCommitted=false;selectedIndex=-1;mode=m;if(m==='chords'&&document.querySelector('#auto-mode').value==='degrees')document.querySelector('#auto-mode').value='loop';if(m==='scales'&&['inversions','keyboard'].includes(document.querySelector('#auto-mode').value)){document.querySelector('#auto-mode').value='loop';sweepOctave=0}render();syncControls();selectRow(0)};render();

const keySelect=document.querySelector('#key');keys.forEach(([name],i)=>keySelect.add(new Option(name,String(i))));keySelect.onchange=()=>{stop();keyIndex=Number(keySelect.value);document.querySelector('#root-name').textContent=keys[keyIndex][0];document.title=keys[keyIndex][0]+' · Sound atlas';status.textContent=keys[keyIndex][0]+'3 root · ↑ ↓ browse · Space replay · Esc stop';render();if(selectedIndex>=0)selectRow(selectedIndex)};

function currentRows(){return mode==='chords'?[...first,...second]:chapterRows()}
function selectRow(index,continuation=false){if(index!==selectedIndex)scaleDegree=0;if(!continuation){queuedIndex=-1;queueCommitted=false}const rows=currentRows();selectedIndex=Math.max(0,Math.min(rows.length-1,index));render();const [name,f]=rows[selectedIndex];if(soundEnabled){autoRunning=true;play(name,f,mode==='scales'||document.querySelector('#play-style').value==='tones',continuation)}}
document.querySelector('#play-style').onchange=()=>{if(selectedIndex>=0)selectRow(selectedIndex)};
document.addEventListener('keydown',event=>{if(['INPUT','SELECT','TEXTAREA','BUTTON'].includes(event.target.tagName))return;if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();browseRow((queuedIndex>=0?queuedIndex:Math.max(0,selectedIndex))+(event.key==='ArrowDown'?1:-1));const index=queuedIndex>=0?queuedIndex:selectedIndex;document.querySelectorAll('#rows tr[data-row]')[index]?.scrollIntoView({block:'nearest',behavior:'auto'})}else if(event.key==='Enter'){event.preventDefault();commitQueue()}else if(event.code==='Space'){event.preventDefault();toggleSound()}else if(event.key==='Escape'){stop()}});

document.querySelector('#inversion').onchange=event=>queueInversion(Number(event.target.value));
document.addEventListener('keydown',event=>{if(mode!=='chords'||['INPUT','SELECT','TEXTAREA','BUTTON'].includes(event.target.tagName)||!['ArrowLeft','ArrowRight'].includes(event.key))return;event.preventDefault();const index=queuedIndex>=0?queuedIndex:Math.max(0,selectedIndex),count=voicing(currentRows()[index][1],0).length;queueInversion(((queuedIndex>=0?queuedInversion:inversion)+(event.key==='ArrowRight'?1:-1)+count)%count)});

let autoTimer=null,autoRunning=false,soundEnabled=true;
function stopAuto(){autoRunning=false;clearTimeout(autoTimer);autoTimer=null}
function scheduleAuto(){clearTimeout(autoTimer);if(!autoRunning)return;if(!ctx||!nextAudioTime)return;const [,f]=currentRows()[Math.max(0,selectedIndex)];autoTimer=setTimeout(()=>{if(!autoRunning)return;const action=document.querySelector('#auto-mode').value;if(!queueCommitted&&(action==='loop'||queuedIndex>=0)){const [name,formula]=currentRows()[Math.max(0,selectedIndex)];play(name,formula,mode==='scales'||document.querySelector('#play-style').value==='tones',true);return}if(queueCommitted&&queuedIndex>=0){selectedIndex=queuedIndex;scaleDegree=0;inversion=queuedInversion;queuedIndex=-1;queueCommitted=false;sweepOctave=0}else if(action==='degrees'&&mode==='scales'){scaleDegree=(scaleDegree+1)%f.split(' ').length}else if(action==='keyboard'&&mode==='chords'){const count=voicing(f,0).length;inversion++;if(inversion>=count){inversion=0;const [low,high]=document.querySelector('#sweep-range').value.split(',').map(Number);sweepOctave=sweepOctave>=high?low:sweepOctave+1}}else if(action==='browse'){selectedIndex=(Math.max(0,selectedIndex)+1)%currentRows().length;inversion=0}else if(action==='inversions'&&mode==='chords'){inversion=(inversion+1)%voicing(currentRows()[Math.max(0,selectedIndex)][1],0).length}selectRow(Math.max(0,selectedIndex),true)},Math.max(0,(nextAudioTime-ctx.currentTime-.2)*1000))}
function toggleSound(){soundEnabled=!soundEnabled;const button=document.querySelector('#sound-toggle');button.textContent=soundEnabled?'Sound on':'Sound off';button.setAttribute('aria-pressed',String(soundEnabled));if(soundEnabled){if(selectedIndex<0)selectedIndex=0;autoRunning=true;const [name,formula]=currentRows()[selectedIndex];render();play(name,formula,mode==='scales'||document.querySelector('#play-style').value==='tones')}else{stopAuto();stop()}}
document.querySelector('#sound-toggle').onclick=toggleSound;
document.querySelector('#stop').onclick=()=>{stopAuto();stop()};
for(const id of ['pace','auto-mode'])document.querySelector('#'+id).addEventListener('change',scheduleAuto);
// Manual exploration restarts the automatic listening interval.
for(const id of ['rows','key','inversion','play-style','chords','scales'])document.querySelector('#'+id).addEventListener('click',()=>{if(autoRunning)scheduleAuto()});
for(const id of ['key','inversion','play-style'])document.querySelector('#'+id).addEventListener('change',()=>{if(autoRunning)scheduleAuto()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){soundEnabled=false;document.querySelector('#sound-toggle').textContent='Sound off';document.querySelector('#sound-toggle').setAttribute('aria-pressed','false');stopAuto();stop()}else if(autoRunning&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))scheduleAuto()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAuto();stop()}});

document.querySelector('#auto-mode').addEventListener('change',()=>{scaleDegree=0;sweepOctave=sweepActive()?Number(document.querySelector('#sweep-range').value.split(',')[0]):0;inversion=0;if(selectedIndex>=0)selectRow(selectedIndex);else render();scheduleAuto()});
document.querySelector('#sweep-range').onchange=()=>{sweepOctave=Number(document.querySelector('#sweep-range').value.split(',')[0]);inversion=0;if(sweepActive()){selectRow(Math.max(0,selectedIndex));scheduleAuto()}};

function syncControls(){const isScale=mode==='scales',sweep=sweepActive();document.querySelector('#practice-selection').hidden=!isScale;document.querySelector('#play-style').hidden=isScale||sweep;document.querySelector('#sweep-range').hidden=!sweep;for(const option of document.querySelector('#auto-mode').options)option.disabled=(isScale&&['inversions','keyboard'].includes(option.value))||(!isScale&&option.value==='degrees')}
for(const id of ['chords','scales','auto-mode'])document.querySelector('#'+id).addEventListener(id==='auto-mode'?'change':'click',()=>{if(mode==='scales'&&['inversions','keyboard'].includes(document.querySelector('#auto-mode').value)){document.querySelector('#auto-mode').value='loop';sweepOctave=0}syncControls()});syncControls();



for(const [id,label] of [['key','Key'],['play-style','Hear'],['inversion','Position'],['auto-mode','Explore'],['pace','Speed']]){const control=document.querySelector('#'+id),wrapper=document.createElement('label');wrapper.className='control-label';wrapper.textContent=label;control.before(wrapper);wrapper.append(control)}
const originalSync=syncControls;syncControls=function(){originalSync();document.querySelector('#play-style').parentElement.hidden=mode==='scales'||sweepActive();document.querySelector('#inversion').parentElement.hidden=mode==='scales'};syncControls();

function browseRow(index){const rows=currentRows();index=Math.max(0,Math.min(rows.length-1,index));if(!autoRunning||!soundEnabled||selectedIndex<0){selectRow(index);return}queuedInversion=index===selectedIndex?inversion:0;queuedIndex=index;queueCommitted=false;render();updateQueue()}
function updateQueue(){const bring=document.querySelector('#desktop-bring-in');bring.disabled=queuedIndex<0||queueCommitted;bring.textContent=queueCommitted?'Coming in…':'Bring in ↵';const el=document.querySelector('#queue');updateDock();if(queuedIndex<0){el.textContent='↑ ↓ browse next · Enter brings it in · Space pauses';return}const [name]=currentRows()[queuedIndex];el.textContent=`Next: ${keys[keyIndex][0]} ${names[name]||name}${mode==='chords'?' · '+inversionName(queuedInversion)+' · Bass: '+voicedNote(voicing(currentRows()[queuedIndex][1],queuedInversion)[0]):''} · ${queueCommitted?'Coming in at the next loop':'Enter to bring it in'}`}
function commitQueue(){if(queuedIndex<0)return;if(!autoRunning||!soundEnabled){inversion=queuedInversion;selectRow(queuedIndex);return}queueCommitted=true;render()}
const renderWithQueue=render;render=function(){renderWithQueue();updateQueue()};updateQueue();

function queueInversion(value){if(mode!=='chords')return;const index=queuedIndex>=0?queuedIndex:Math.max(0,selectedIndex);const count=voicing(currentRows()[index][1],0).length;value=((value%count)+count)%count;if(!autoRunning||!soundEnabled||selectedIndex<0){inversion=value;selectRow(index);return}queuedIndex=index;queuedInversion=value;queueCommitted=false;render()}
// Enter confirms a queued position even while its selector has focus.
document.querySelector('#inversion').addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();commitQueue()}});


function updateDock(){const playing=selectedIndex>=0;document.querySelector('#playing-label').textContent=playing?(soundEnabled&&autoRunning?'PLAYING':'PAUSED'):'READY TO LISTEN';const label=index=>{const [name]=currentRows()[index];return keys[keyIndex][0]+' '+(mode==='chords'?(names[name]||name):name)};document.querySelector('#playing-name').textContent=playing?label(selectedIndex)+(mode==='chords'?' · '+inversionName(inversion):''):'Tap any chord or scale';const queued=queuedIndex>=0;document.querySelector('#cue-name').textContent=queued?label(queuedIndex):'Choose a row while listening';document.querySelector('#cue-notes').textContent=queued?(mode==='chords'?voicing(currentRows()[queuedIndex][1],queuedInversion).map(voicedNote).join(' · '):currentRows()[queuedIndex][1].split(' ').map(note).join(' · ')):'';document.querySelector('#bring-in').disabled=!queued||queueCommitted;document.querySelector('#bring-in').textContent=queueCommitted?'Coming in…':'Bring in';document.querySelector('#clear-cue').hidden=!queued;for(const id of ['previous-inversion','next-inversion'])document.querySelector('#'+id).hidden=mode==='scales'}
document.querySelector('#bring-in').onclick=commitQueue;
document.querySelector('#clear-cue').onclick=()=>{queuedIndex=-1;queueCommitted=false;render()};
function stepQueuedInversion(direction){const index=queuedIndex>=0?queuedIndex:Math.max(0,selectedIndex),count=voicing(currentRows()[index][1],0).length;queueInversion(((queuedIndex>=0?queuedInversion:inversion)+direction+count)%count)}
document.querySelector('#previous-inversion').onclick=()=>stepQueuedInversion(-1);
document.querySelector('#next-inversion').onclick=()=>stepQueuedInversion(1);
document.querySelector('#sound-toggle').addEventListener('click',updateDock);
document.addEventListener('keydown',event=>{if(event.code==='Space'||event.key==='Escape')updateDock()});
updateDock();

function syncPhoneLayout(){const phone=window.matchMedia('(max-width: 600px)').matches;const sound=document.querySelector('#sound-toggle'),position=document.querySelector('#inversion').parentElement;document.querySelector(phone?'#sound-slot':'nav').append(sound);document.querySelector(phone?'#position-slot':'nav').append(position);document.querySelector('#queue').hidden=phone;document.querySelector('#lesson').hidden=phone;const intro=document.querySelector('.intro');intro.textContent=phone?'Tap a sound. Cue the next. Bring it in.':'Choose a sound to listen. Browse the next while it loops; Enter brings it in.';sound.setAttribute('aria-label',soundEnabled?'Pause sound':'Resume sound')}
if(typeof window!=='undefined'){syncPhoneLayout();window.matchMedia('(max-width: 600px)').addEventListener('change',syncPhoneLayout);document.querySelector('#sound-toggle').addEventListener('click',syncPhoneLayout)}

document.querySelector('#desktop-bring-in').onclick=commitQueue;

const guitarStrings=[-8,-3,2,7,11,16]; // E2 A2 D3 G3 B3 E4, relative to C3.
const cagedShapes=[
  ['C',0,[null,3,2,0,1,0],[null,3,1,0,1,null]],
  ['A',9,[null,0,2,2,2,0],[null,0,2,2,1,0]],
  ['G',7,[3,2,0,0,0,3],[3,1,0,0,null,3]],
  ['E',4,[0,2,2,1,0,0],[0,2,2,0,0,0]],
  ['D',2,[null,null,0,2,3,2],[null,null,0,2,3,1]]
];
const pitchClass=pitch=>(pitch%12+12)%12;
let instrument='piano', guitarPosition=0, displayedNotes;

function guitarView(label,tones,isChord,sounding){
  const root=keys.find(([name])=>label.startsWith(name+' '))[1];
  const byPitch=new Map(tones.map(tone=>[pitchClass(tone.pitch),tone.label.replace(/-?\d+$/,'')]));
  const active=new Set(sounding.map(index=>pitchClass(tones[index].pitch)));
  const minor=byPitch.has(pitchClass(root+3));
  const major=byPitch.has(pitchClass(root+4));
  const hasTriad=minor!==major&&byPitch.has(pitchClass(root+7));
  const isShape=isChord&&hasTriad&&byPitch.size===3;
  const [name,home,majorFrets,minorFrets]=cagedShapes[guitarPosition];
  const shift=pitchClass(root-home);
  const frets=(minor?minorFrets:majorFrets).map(fret=>fret===null?null:shift+fret);
  const first=Math.max(0,shift-1);
  const last=first+4;
  const caged=hasTriad&&(!isChord||isShape);
  const caption=document.createElement('p');
  caption.className='guitar-caption';
  caption.textContent=(isShape
    ? name+(minor?' minor':' major')+' form · Guitar shape'
    : caged?name+(minor?' minor':' major')+' form · Outlined notes form the chord':'Fretboard note map')+
    ' · Frets '+first+'–'+last+' · Lights match note names across octaves';
  const grid=document.createElement('div');
  grid.className='guitar-grid';
  function add(text,className=''){
    const cell=document.createElement('span');
    cell.className=className;
    cell.textContent=text;
    grid.append(cell);
    return cell;
  }
  add('');
  for(let fret=first;fret<=last;fret++)add(String(fret),'guitar-fret');
  for(let string=5;string>=0;string--){
    add(['E','A','D','G','B','e'][string]+(isShape&&frets[string]===null?' ×':''),'guitar-string');
    for(let fret=first;fret<=last;fret++){
      const pitch=pitchClass(guitarStrings[string]+fret);
      const note=(!isShape||fret===frets[string])&&byPitch.get(pitch);
      const cell=add(note||'','guitar-cell');
      if(note){
        cell.classList.add('guitar-note');
        if(caged&&!isShape&&fret===frets[string])cell.classList.add('guitar-anchor');
        if(pitch===root)cell.classList.add('guitar-root');
        if(active.has(pitch))cell.classList.add('guitar-sounding');
      }
    }
  }
  return [caption,grid];
}

function showPiano(label,tones,isChord,sounding=[]){
  displayedNotes=[label,tones,isChord,sounding];
  const panel=document.querySelector('#atlas-instrument-display');
  if(!panel)return;
  const pitches=new Map(tones.map((tone,index)=>[tone.pitch,{...tone,index}]));
  const whiteSteps=[0,2,4,5,7,9,11];
  const low=tones[0].pitch, high=tones.at(-1).pitch;
  const whites=[];
  for(let pitch=Math.floor(low/12)*12;pitch<=Math.max(high,low+11)+1;pitch++){
    if(whiteSteps.includes((pitch%12+12)%12))whites.push(pitch);
  }
  const title=document.createElement('figcaption');
  const notes=tones.map(tone=>tone.label).join(' · ');
  title.textContent=label+'  /  '+notes+(isChord?'  /  '+tones.map(tone=>tone.degree.replaceAll('b','♭').replaceAll('#','♯')).join(' '):'');
  if(instrument==='guitar'){
    panel.replaceChildren(title,...guitarView(label,tones,isChord,sounding));
    return;
  }
  const keyboard=document.createElement('div');
  keyboard.className='atlas-keys';
  keyboard.setAttribute('aria-hidden','true');
  keyboard.style.setProperty('--key-count',whites.length);
  function addKey(pitch,black,position){
    const key=document.createElement('span'), tone=pitches.get(pitch);
    key.className=black?'atlas-black':'atlas-white';
    if(black)key.style.left=100*position/whites.length+'%';
    if(tone){
      key.textContent=tone.label;
      key.classList.add('atlas-tone');
      if(isChord&&tone.index===0)key.classList.add('atlas-bass');
      if(sounding.includes(tone.index))key.classList.add('sounding');
    }
    keyboard.append(key);
  }
  whites.forEach(pitch=>addKey(pitch,false,0));
  whites.forEach((pitch,index)=>{
    if(whites[index+1]===pitch+2)addKey(pitch+1,true,index+1);
  });
  panel.replaceChildren(title,keyboard);
}

if(typeof window!=='undefined'){
  const panel=document.createElement('figure');
  panel.id='atlas-piano';
  const controls=document.createElement('div');
  controls.className='atlas-instrument-controls';
  const instrumentSelect=document.createElement('select');
  instrumentSelect.setAttribute('aria-label','Instrument display');
  instrumentSelect.add(new Option('Piano','piano'));
  instrumentSelect.add(new Option('Guitar','guitar'));
  const positionSelect=document.createElement('select');
  positionSelect.setAttribute('aria-label','Guitar position');
  positionSelect.hidden=true;
  cagedShapes.forEach(([name],index)=>positionSelect.add(new Option(name+' position',index)));
  instrumentSelect.onchange=()=>{
    instrument=instrumentSelect.value;
    positionSelect.hidden=instrument!=='guitar';
    showPiano(...displayedNotes);
  };
  positionSelect.onchange=()=>{
    guitarPosition=Number(positionSelect.value);
    showPiano(...displayedNotes);
  };
  controls.append(instrumentSelect,positionSelect);
  const display=document.createElement('div');
  display.id='atlas-instrument-display';
  panel.append(controls,display);
  const phone=window.matchMedia('(max-width: 600px)');
  const volumeControl=document.querySelector('.atlas-volume');
  const dock=document.querySelector('.listening-dock');
  const pianoRow=document.createElement('tr');
  pianoRow.className='atlas-piano-row';
  const cell=document.createElement('td');
  cell.colSpan=3;
  cell.append(panel);
  pianoRow.append(cell);
  function placePiano(){
    const row=document.querySelector('tr.selected')||document.querySelector('tr[data-row="0"]');
    row?.after(pianoRow);
  }
  function placeVolume(){
    document.querySelector(phone.matches?'.cue-panel':'.settings').before(volumeControl);
  }
  placePiano();
  placeVolume();
  phone.addEventListener('change',placeVolume);
  new ResizeObserver(()=>{
    document.documentElement.style.setProperty('--atlas-dock-height',dock.offsetHeight+'px');
  }).observe(dock);
  const renderAtlas=render;
  function previewPiano(){
    const [name,formula]=currentRows()[Math.max(0,selectedIndex)];
    const isChord=mode==='chords';
    const tones=isChord?voicing(formula):scalePass(formula,scaleDegree);
    showPiano(keys[keyIndex][0]+' '+(isChord?(names[name]||name):name),
      tones.map(tone=>({pitch:keys[keyIndex][1]+tone.p,label:voicedNote(tone),degree:tone.s})),isChord);
  }
  render=function(){
    renderAtlas();
    placePiano();
    if(!autoRunning||!soundEnabled||selectedIndex<0)previewPiano();
  };
  previewPiano();
}
