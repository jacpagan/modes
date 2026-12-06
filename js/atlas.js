const names={'M':'Major','−':'Minor','sus':'Suspended 4','sus2':'Suspended 2','°':'Diminished','+':'Augmented','7':'Dominant 7','−7':'Minor 7','△':'Major 7','−△':'Minor major 7','ø':'Half diminished','°7':'Diminished 7','Q(3)':'Quartal'};
const first=[['M','1 3 5'],['−','1 b3 5'],['sus2','1 2 5'],['sus','1 4 5'],['♭5','1 3 b5'],['°','1 b3 b5'],['5/8','1 5 8'],['+','1 3 #5'],['♭6','1 3 5 b6'],['−♭6','1 b3 5 b6'],['6','1 3 5 6'],['−6','1 b3 5 6'],['°7','1 b3 b5 bb7'],['Q(3)','1 4 b7'],['7','1 3 5 b7'],['−7','1 b3 5 b7'],['7sus2','1 2 5 b7'],['7sus','1 4 5 b7'],['7♭5','1 3 b5 b7'],['ø','1 b3 b5 b7'],['7+','1 3 #5 b7'],['△','1 3 5 7'],['−△','1 b3 5 7'],['△sus2','1 2 5 7'],['△sus','1 4 5 7'],['△♭5','1 3 b5 7'],['△°','1 b3 b5 7'],['△+','1 3 #5 7'],['−△+','1 b3 #5 7'],['7/6','1 3 5 6 b7'],['6/9','1 3 5 6 9'],['−6/9','1 b3 5 6 9']];
const second=[['9','1 3 5 b7 9'],['−9','1 b3 5 b7 9'],['7♭9','1 3 5 b7 b9'],['−7♭9','1 b3 5 b7 b9'],['7♯9','1 3 5 b7 #9'],['△9','1 3 5 7 9'],['−△9','1 b3 5 7 9'],['△♭9','1 3 5 7 b9'],['−△♭9','1 b3 5 7 b9'],['△♯9','1 3 5 7 #9'],['ALT · ♭5 ♯9','1 3 b5 b7 #9'],['ALT · ♭5 ♭9','1 3 b5 b7 b9'],['ALT · ♯5 ♭9','1 3 #5 b7 b9'],['ALT · ♯5 ♯9','1 3 #5 b7 #9']];
for(const seventh of ['b7','7'])for(const extension of ['11','#11'])for(const third of ['3','b3'])second.push([`${third==='b3'?'−':''}${seventh==='7'?'△':''}${extension.replace('#','♯')}`,`1 ${third} 5 ${seventh} 9 ${extension}`]);
for(const seventh of ['b7','7'])for(const extension of ['11','#11'])for(const third of ['3','b3'])second.push([`${third==='b3'?'−':''}${seventh==='7'?'△':''}13${extension==='#11'?'♯11':''}`,`1 ${third} 5 ${seventh} 9 ${extension} 13`]);
const allScaleRows=scaleChapters.flatMap(chapter=>chapter.rows);
function chapterRows(){return allScaleRows}
function semitone(s){const [,a,n]=s.match(/^([b#]*)(\d+)$/);const d=Number(n)-1;return [0,2,4,5,7,9,11][d%7]+12*Math.floor(d/7)+[...a].reduce((v,c)=>v+(c==='b'?-1:1),0)}
const keys=[['C',0],['D♭',1],['D',2],['E♭',3],['E',4],['F',5],['F♯',6],['G',7],['A♭',8],['A',9],['B♭',10],['B',11]];
let keyIndex=0;
function letterKeyIndex(key, shifted = false) {
  const letter = key?.toUpperCase();
  if (!/^[A-G]$/.test(letter)) return -1;
  const index = keys.findIndex(([name]) => name === letter);
  if (!shifted) return index;
  return 'ACDFG'.includes(letter) ? index + 1 : -1;
}
function scaleEquivalent(chapter,rowIndex){
  if(!chapter||rowIndex===0)return '';
  const parentSteps=chapter.rows[0][1].split(' ').map(semitone);
  const parentPitch=pitchClass(keys[keyIndex][1]-parentSteps[rowIndex]);
  const parentKey=keys.find(([,pitch])=>pitch===parentPitch)[0];
  return `Same notes as ${parentKey} ${chapter.title}`;
}
function note(s,key=keyIndex){const d=Number(s.match(/\d+/)[0])-1;const [root,offset]=keys[key];const letterIndex='CDEFGAB'.indexOf(root[0])+d;const natural=[0,2,4,5,7,9,11][letterIndex%7]+12*Math.floor(letterIndex/7);const target=offset+semitone(s);const accidental=target-natural;return 'CDEFGAB'[letterIndex%7]+(accidental<0?'♭'.repeat(-accidental):'♯'.repeat(accidental))+(3+Math.floor(letterIndex/7))}
let scaleDegree=0;
function scalePass(formula,degree=scaleDegree){const source=formula.split(' '),n=source.length;return Array.from({length:n+1},(_,i)=>{const j=degree+i,s=source[j%n];return {s,p:semitone(s)+12*Math.floor(j/n)}})}
let selectedIndex=0, inversion=0, sweepOctave=0;
function sweepActive(){return document.querySelector('#auto-mode').value==='keyboard'&&mode==='chords'}
function voicing(formula,inv=inversion){const tones=[...new Map(formula.split(' ').map(s=>[pitchClass(semitone(s)),s])).values()].map(s=>({s,p:pitchClass(semitone(s))})).sort((a,b)=>a.p-b.p);for(let i=0;i<inv%tones.length;i++){const tone=tones.shift();tone.p+=12;tones.push(tone)}if(sweepActive())for(const tone of tones)tone.p+=sweepOctave*12;return tones}
function namedTones(tones, key = keyIndex) {
  return tones.map(({s, p}) => ({
    degree: s,
    pitch: keys[key][1] + p,
    label: note(s, key).replace(/\d+$/, octave => Number(octave) + (p - semitone(s)) / 12)
  }));
}
function inversionName(i){return i===0?'Root position':`${i}${i===1?'st':i===2?'nd':i===3?'rd':'th'} inversion`}
function noteName({label}) {
  return label.replace(/-?\d+$/, '');
}
const guitarStrings=[-8,-3,2,7,11,16]; // E2 A2 D3 G3 B3 E4, relative to C3.
const pitchClass=pitch=>(pitch%12+12)%12;
let instrument='piano', displayedNotes;

function guitarView(label,tones,sounding,chordTones){
  const root=keys.find(([name])=>label.startsWith(name+' '))[1];
  const byPitch=new Map(tones.map(tone=>[pitchClass(tone.pitch),noteName(tone)]));
  const active=new Set(sounding.map(index=>pitchClass(tones[index].pitch)));
  const first=0;
  const last=12;
  const scroll=document.createElement('div');
  scroll.className='guitar-scroll';
  const grid=document.createElement('div');
  grid.className='guitar-grid';
  grid.setAttribute('role','img');
  grid.setAttribute('aria-label','Guitar fretboard, open strings through fret 12');
  scroll.append(grid);
  function add(text,className=''){
    const cell=document.createElement('span');
    cell.className=className;
    cell.textContent=text;
    grid.append(cell);
    return cell;
  }
  for(let fret=first;fret<=last;fret++){
    const marker=[3,5,7,9].includes(fret)?' •':fret===12?' ••':'';
    add(String(fret)+marker,`guitar-fret guitar-fret-${fret}`);
  }
  for(let string=5;string>=0;string--){
    for(let fret=first;fret<=last;fret++){
      const pitch=pitchClass(guitarStrings[string]+fret);
      const note=byPitch.get(pitch);
      const openName=['E','A','D','G','B','E'][string];
      const cell=add(note||(fret===0?openName:''),`guitar-cell guitar-fret-${fret}`);
      cell.style.setProperty('--string-weight',`${1+(5-string)*0.28}px`);
      if(fret===0)cell.classList.add('guitar-open');
      if(note){
        cell.classList.add('guitar-note');
        if(pitch===root)cell.classList.add('guitar-root');
        if(chordTones.has(pitch))cell.classList.add('atlas-match-tone');
        if(active.has(pitch))cell.classList.add('guitar-sounding');
      }
    }
  }
  return scroll;
}

function showPiano(label,tones,isChord,sounding=[],chordTones=new Set()){
  displayedNotes=[label,tones,isChord,sounding,chordTones];
  const panel=document.querySelector('#atlas-instrument-display');
  if(!panel)return;
  const pitches=new Map(tones.map((tone,index)=>[tone.pitch,{...tone,index}]));
  const whiteSteps=[0,2,4,5,7,9,11];
  const low=tones[0].pitch, high=tones.at(-1).pitch;
  const whites=[];
  for(let pitch=Math.floor(low/12)*12;pitch<=Math.max(high,low+11)+1;pitch++){
    if(whiteSteps.includes((pitch%12+12)%12))whites.push(pitch);
  }
  const title=document.createElement('p');
  title.className='instrument-notes';
  const notes=tones.map(noteName).join(' · ');
  title.textContent=notes;
  if(instrument==='guitar'){
    panel.replaceChildren(title,guitarView(label,tones,sounding,chordTones));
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
      key.textContent=noteName(tone);
      key.classList.add('atlas-tone');
      if(isChord&&tone.index===0)key.classList.add('atlas-bass');
      if(chordTones.has(pitchClass(pitch)))key.classList.add('atlas-match-tone');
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


let mode = 'chords';
let playing = false;
let preview = null;
let audioGeneration = 0;
let ctx, atlasOutput, loopTimer;
let nodes = [];
const timers = new Set();
const status = document.querySelector('#status');
const transport = document.querySelector('#play-toggle');
const rowsElement = document.querySelector('#rows');
const keySelect = document.querySelector('#key');
const inversionSelect = document.querySelector('#inversion');
const autoMode = document.querySelector('#auto-mode');

function currentRows() {
  return mode === 'chords' ? [...first, ...second] : chapterRows();
}

function selectedLabel() {
  const [name] = currentRows()[selectedIndex];
  return keys[keyIndex][0] + ' ' + (mode === 'chords' ? (names[name] || name) : name);
}

function updatePlayer() {
  document.querySelector('#playing-name').textContent = preview?.label || selectedLabel();
  transport.textContent = playing ? 'Pause' : 'Play';
}

function clearSound() {
  audioGeneration++;
  clearTimeout(loopTimer);
  for (const timer of timers) clearTimeout(timer);
  timers.clear();
  for (const node of nodes) {
    try { node.stop(); } catch {}
  }
  nodes = [];
  document.querySelectorAll('.sounding, .guitar-sounding').forEach(node => {
    node.classList.remove('sounding', 'guitar-sounding');
  });
}

function pausePlayback() {
  playing = false;
  clearSound();
  if (preview) preview.show([]);
  else showSelection();
  updatePlayer();
}

function playbackTiming() {
  const speed = document.querySelector('#pace').value;
  if (speed === '900') return {step:.12, chord:.65};
  if (speed === '2800') return {step:.32, chord:1.8};
  return {step:.20, chord:1.1};
}

function updateVolume() {
  if (atlasOutput) {
    atlasOutput.gain.setTargetAtTime(Number(document.querySelector('#volume').value), ctx.currentTime, .012);
  }
}

async function ensureAtlasAudio() {
  ctx ??= new AudioContext();
  await ctx.resume();
  if (!atlasOutput) {
    atlasOutput = ctx.createGain();
    atlasOutput.gain.value = Number(document.querySelector('#volume').value);
    atlasOutput.connect(ctx.destination);
  }
}

let harmonyWave;
function audioVoice(time, harmony) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = document.querySelector('#voice').value;
  if (harmony && oscillator.type === 'triangle') {
    // A little extra harmonic content helps the inner notes carry on small speakers.
    harmonyWave ??= ctx.createPeriodicWave(
      new Float32Array(5), new Float32Array([0, 1, .32, .16, .07])
    );
    oscillator.setPeriodicWave(harmonyWave);
  }
  oscillator.connect(gain);
  gain.connect(atlasOutput);
  gain.gain.setValueAtTime(0, time);
  oscillator.start(time);
  nodes.push(oscillator);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
    nodes = nodes.filter(node => node !== oscillator);
  };
  return {oscillator, gain:gain.gain};
}

function frequency(pitch) {
  return 130.81278265 * 2 ** (pitch / 12);
}

function scheduleTone(pitch, time, length, volume, sustain = 1, harmony = false) {
  const {oscillator, gain} = audioVoice(time, harmony);
  const release = harmony ? .12 : .04;
  oscillator.frequency.setValueAtTime(frequency(pitch), time);
  gain.linearRampToValueAtTime(volume, time + (harmony ? .025 : .008));
  gain.linearRampToValueAtTime(volume * sustain, time + length - release);
  gain.linearRampToValueAtTime(0, time + length);
  oscillator.stop(time + length);
}

function scheduleHarmony(pitches, start, duration) {
  for (const pitch of pitches) {
    scheduleTone(pitch, start, duration, 1 / pitches.length, .86, true);
  }
}

function atTime(time, action) {
  const timer = setTimeout(() => {
    timers.delete(timer);
    action();
  }, Math.max(0, (time - ctx.currentTime) * 1000));
  timers.add(timer);
}

function catalogTones(formula, index) {
  const notes = mode === 'chords' ? voicing(formula)
    : scalePass(formula, index === selectedIndex && autoMode.value === 'degrees' ? scaleDegree : 0);
  return namedTones(notes);
}

function selectionTones() {
  return catalogTones(currentRows()[selectedIndex][1], selectedIndex);
}

function showSelection(sounding = [], tones = selectionTones()) {
  showPiano(selectedLabel(), tones, mode === 'chords', sounding);
}

function playPass(start) {
  const tones = selectionTones();
  const arpeggio = mode === 'scales' || sweepActive() ||
    document.querySelector('#play-style').value === 'tones';
  const {step, chord} = playbackTiming();
  if (arpeggio) {
    tones.forEach((tone, index) => {
      const time = start + index * step;
      scheduleTone(tone.pitch, time, step, index === 0 ? .62 : .52, .55);
      atTime(time, () => showSelection([index], tones));
    });
  } else {
    scheduleHarmony(tones.map(tone => tone.pitch), start, chord);
    atTime(start, () => showSelection(tones.map((_, index) => index), tones));
  }
  const next = start + (arpeggio ? tones.length * step : chord);
  loopTimer = setTimeout(() => {
    if (!playing || preview) return;
    if (advance()) render();
    playPass(Math.max(ctx.currentTime + .005, next));
  }, Math.max(0, (next - ctx.currentTime - .04) * 1000));
}

function advance() {
  switch (autoMode.value) {
    case 'browse':
      selectedIndex = (selectedIndex + 1) % currentRows().length;
      inversion = scaleDegree = 0;
      return true;
    case 'degrees':
      scaleDegree = (scaleDegree + 1) % currentRows()[selectedIndex][1].split(' ').length;
      return true;
    case 'inversions':
    case 'keyboard': {
      const count = voicing(currentRows()[selectedIndex][1], 0).length;
      inversion = (inversion + 1) % count;
      if (sweepActive() && inversion === 0) {
        const [low, high] = document.querySelector('#sweep-range').value.split(',').map(Number);
        sweepOctave = sweepOctave >= high ? low : sweepOctave + 1;
      }
      return true;
    }
    default:
      return false;
  }
}

async function startPlayback() {
  clearSound();
  playing = true;
  const generation = audioGeneration;
  updatePlayer();
  status.textContent = '';
  try {
    await ensureAtlasAudio();
    if (generation !== audioGeneration) return;
    const time = ctx.currentTime + .03;
    if (preview) {
      const duration = preview.play(time);
      atTime(time + duration, pausePlayback);
    } else playPass(time);
  } catch {
    if (generation !== audioGeneration) return;
    pausePlayback();
    status.textContent = 'Audio could not start. Press Play to try again.';
  }
}

function listenToMatch(match) {
  preview = match;
  preview.show([]);
  startPlayback();
}

function openRelatedSound(targetMode, key, index) {
  const rows = targetMode === 'chords' ? [...first, ...second] : chapterRows();
  if (!rows[index] || !keys[key]) return;
  playing = false;
  preview = null;
  clearSound();
  mode = targetMode;
  keyIndex = key;
  keySelect.value = String(key);
  selectedIndex = index;
  inversion = scaleDegree = sweepOctave = 0;
  autoMode.value = 'loop';
  render();
  const target = rowsElement.querySelector('tr.selected button');
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'nearest'});
}

function selectRow(index) {
  if (index !== selectedIndex) scaleDegree = 0;
  selectedIndex = Math.max(0, Math.min(currentRows().length - 1, index));
  preview = null;
  render();
  startPlayback();
}

function updateSettings() {
  const isScale = mode === 'scales';
  for (const option of autoMode.options) {
    option.disabled = isScale ? ['keyboard', 'inversions'].includes(option.value) : option.value === 'degrees';
  }
  if ([...autoMode.options].some(option => option.value === autoMode.value && option.disabled)) {
    autoMode.value = 'loop';
  }
  document.querySelector('#sweep-setting').hidden = !sweepActive();
  document.querySelector('#play-style-setting').hidden = isScale || sweepActive();
  document.querySelector('#inversion-setting').hidden = isScale;
  if (!isScale) {
    const count = voicing(currentRows()[selectedIndex][1], 0).length;
    inversion = Math.min(inversion, count - 1);
    inversionSelect.replaceChildren();
    for (let i = 0; i < count; i++) inversionSelect.add(new Option(inversionName(i), i));
    inversionSelect.value = String(inversion);
  }
}

function render() {
  updateSettings();
  const focused = document.activeElement?.dataset.pick;
  rowsElement.replaceChildren();
  document.querySelector('#chords').setAttribute('aria-pressed', String(mode === 'chords'));
  document.querySelector('#scales').setAttribute('aria-pressed', String(mode === 'scales'));
  if (mode === 'chords') {
    currentRows().forEach(addRow);
  } else {
    let index = 0;
    let section;
    for (const chapter of scaleChapters) {
      const heading = document.createElement('tr');
      heading.className = 'chapter-heading';
      const label = document.createElement('th');
      label.colSpan = 3;
      label.scope = 'row';
      const sectionLabel = section === chapter.section ? '' : chapter.section + ' / ';
      section = chapter.section;
      label.textContent = sectionLabel + chapter.title + ' · p. ' + chapter.page;
      heading.append(label);
      rowsElement.append(heading);
      chapter.rows.forEach((entry,rowIndex)=>addRow(entry,index++,chapter,rowIndex));
    }
  }
  if (focused !== undefined) rowsElement.querySelector(`[data-pick="${focused}"]`)?.focus({preventScroll:true});
  if (!preview) showSelection();
  updatePlayer();
  document.dispatchEvent(new Event('atlas-selection'));
}

function addRow([name, formula], index, chapter, chapterRowIndex=0) {
  const row = document.createElement('tr');
  const isChord = mode === 'chords';
  row.dataset.row = String(index);
  row.classList.toggle('selected', index === selectedIndex);
  row.onclick = () => selectRow(index);
  const nameCell = document.createElement('td');
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.pick = String(index);
  button.textContent = keys[keyIndex][0] + ' ' + (isChord ? (names[name] || name) : name);
  if (index === selectedIndex) button.setAttribute('aria-current', 'true');
  nameCell.append(button);
  const equivalent=scaleEquivalent(chapter,chapterRowIndex);
  if(!isChord&&equivalent){
    const hint=document.createElement('small');
    hint.className='scale-equivalent';
    hint.textContent=equivalent;
    nameCell.append(hint);
  }
  const degrees = document.createElement('td');
  degrees.textContent = formula.replaceAll('b', '♭').replaceAll('#', '♯');
  const notes = document.createElement('td');
  notes.textContent = catalogTones(formula, index).map(noteName).join(' · ');
  row.append(nameCell, degrees, notes);
  rowsElement.append(row);
}

function refreshSelection() {
  const wasPlaying = playing;
  preview = null;
  clearSound();
  render();
  if (wasPlaying) startPlayback();
}

function setInversion(index) {
  inversion = index;
  refreshSelection();
}

function readPreference(name) {
  try {
    return localStorage.getItem('sound-atlas:' + name);
  } catch {
    return null;
  }
}

function savePreference(name, value) {
  try {
    localStorage.setItem('sound-atlas:' + name, value);
  } catch {
    // Controls still work when the browser blocks storage.
  }
}

function initializeAtlas() {
  for (const [label, index] of keys) keySelect.add(new Option(label, index));
  keySelect.onchange = () => {
    keyIndex = Number(keySelect.value);
    refreshSelection();
  };
  for (const target of ['chords', 'scales']) {
    document.querySelector('#' + target).onclick = () => {
      if (mode === target) return;
      mode = target;
      selectedIndex = scaleDegree = inversion = sweepOctave = 0;
      refreshSelection();
    };
  }
  transport.onclick = () => playing ? pausePlayback() : startPlayback();
  inversionSelect.onchange = () => setInversion(Number(inversionSelect.value));
  autoMode.onchange = () => {
    inversion = scaleDegree = 0;
    sweepOctave = sweepActive() ? Number(document.querySelector('#sweep-range').value.split(',')[0]) : 0;
    refreshSelection();
  };
  document.querySelector('#sweep-range').onchange = () => {
    sweepOctave = Number(document.querySelector('#sweep-range').value.split(',')[0]);
    refreshSelection();
  };
  for (const id of ['pace', 'voice']) {
    const select = document.querySelector('#' + id);
    const saved = readPreference(id);
    if ([...select.options].some(option => option.value === saved)) select.value = saved;
    select.onchange = () => {
      savePreference(id, select.value);
      if (playing) startPlayback();
    };
  }
  document.querySelector('#play-style').onchange = () => {
    if (playing) startPlayback();
  };
  const volume = document.querySelector('#volume');
  const savedVolume = readPreference('volume');
  if (savedVolume?.trim() && Number(savedVolume) >= Number(volume.min) &&
      Number(savedVolume) <= Number(volume.max)) volume.value = savedVolume;
  volume.oninput = () => {
    savePreference('volume', volume.value);
    updateVolume();
  };
  if (typeof ResizeObserver !== 'undefined') {
    const studio = document.querySelector('.studio');
    new ResizeObserver(() => {
      document.documentElement.style.setProperty('--studio-height', studio.offsetHeight + 12 + 'px');
    }).observe(studio);
  }
  const switches = document.querySelectorAll('[data-instrument]');
  const savedInstrument = readPreference('instrument');
  if (savedInstrument === 'guitar' || savedInstrument === 'piano') instrument = savedInstrument;
  for (const button of switches) {
    button.setAttribute('aria-pressed', String(button.dataset.instrument === instrument));
    button.onclick = () => {
      instrument = button.dataset.instrument;
      savePreference('instrument', instrument);
      for (const item of switches) item.setAttribute('aria-pressed', String(item === button));
      showPiano(...displayedNotes);
    };
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) pausePlayback(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && playing) {
      pausePlayback();
      return;
    }
    const rowButton = event.target.closest?.('[data-pick]');
    if (!rowButton && event.target.closest?.('input, select, textarea, button, summary, [contenteditable], .compatibility-results')) return;
    const shortcutKey=letterKeyIndex(event.key, event.shiftKey);
    if (shortcutKey!==-1&&!event.metaKey&&!event.ctrlKey&&!event.altKey) {
      event.preventDefault();
      keyIndex=shortcutKey;
      keySelect.value=String(shortcutKey);
      refreshSelection();
    } else if (event.code === 'Space') {
      if (rowButton) return;
      event.preventDefault();
      transport.click();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      selectRow(selectedIndex + (event.key === 'ArrowDown' ? 1 : -1));
      if (rowButton) rowsElement.querySelector('tr.selected button')?.focus({preventScroll:true});
      rowsElement.querySelector('tr.selected')?.scrollIntoView({block:'nearest'});
    } else if (mode === 'chords' && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      const count = voicing(currentRows()[selectedIndex][1], 0).length;
      setInversion((inversion + (event.key === 'ArrowRight' ? 1 : -1) + count) % count);
    }
  });
  render();
}

if (typeof window !== 'undefined') initializeAtlas();
