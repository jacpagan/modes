const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');const base=__dirname+'/';const els=new Map();function element(){return {value:'1600',textContent:'',hidden:false,options:[],children:[],dataset:{},classList:{toggle(){},add(){}},setAttribute(){},addEventListener(){},append(...x){this.children.push(...x)},replaceChildren(){this.children=[];this.options=[]},add(o){this.options.push(o)},before(){},parentElement:{hidden:false},scrollIntoView(){}}}const document={querySelector(s){if(!els.has(s))els.set(s,element());return els.get(s)},querySelectorAll(){return Array.from({length:200},element)},createElement:element,addEventListener(){}};const context={document,Option:function(text,value){this.text=text;this.value=value},setTimeout,clearTimeout,assert,console};vm.createContext(context);vm.runInContext(fs.readFileSync(base+'js/scale-chapters.js','utf8')+fs.readFileSync(base+'js/atlas.js','utf8'),context);vm.runInContext(`
assert.equal(scaleChapters.length,26);assert.equal(scaleChapters.reduce((n,g)=>n+g.rows.length,0),179);
mode='scales';render();assert.equal(document.querySelector('#rows').children.length,205);
for(const chapter of scaleChapters){const parent=chapter.rows[0][1].split(' ').map(semitone);chapter.rows.forEach(([name,f],i)=>{const pitches=f.split(' ').map(semitone);const expected=parent.slice(i).concat(parent.slice(0,i).map(p=>p+12)).map(p=>p-parent[i]);assert.equal(JSON.stringify(pitches),JSON.stringify(expected))})}
keyIndex=0;mode='chords';selectedIndex=-1;render();assert.equal(document.querySelector('#rows').children.length,62);console.log('Passed: initialization, continuous list with 179 scales and 26 headings, modal rotations, and chord view regression.');`,context);

vm.runInContext("mode='chords';selectedIndex=0;inversion=0;autoRunning=true;soundEnabled=true;queueInversion(1);assert.equal(inversion,0);assert.equal(queuedIndex,0);assert.equal(queuedInversion,1);assert.ok(document.querySelector('#queue').textContent.includes('E3'));commitQueue();assert.equal(queueCommitted,true);assert.equal(inversion,0);queuedIndex=14;queuedInversion=0;queueInversion(3);assert.equal(inversion,0);assert.equal(queuedInversion,3);assert.ok(document.querySelector('#queue').textContent.includes('B♭3'));console.log('Passed: browsing inversions preserves playing position, shows queued bass, and Enter arms the queue.');",context);

vm.runInContext("const realPlay=play,realStop=stop;let resumedFormula=null;play=(name,formula)=>{resumedFormula=formula};stop=()=>{};mode='chords';selectedIndex=0;inversion=1;queuedIndex=14;queuedInversion=3;queueCommitted=false;soundEnabled=true;autoRunning=true;toggleSound();assert.equal(soundEnabled,false);assert.equal(queuedIndex,14);toggleSound();assert.equal(soundEnabled,true);assert.equal(selectedIndex,0);assert.equal(inversion,1);assert.equal(queuedIndex,14);assert.equal(queuedInversion,3);assert.equal(queueCommitted,false);assert.equal(resumedFormula,'1 3 5');queueCommitted=true;toggleSound();toggleSound();assert.equal(queueCommitted,true);assert.equal(queuedIndex,14);play=realPlay;stop=realStop;console.log('Passed: pause/resume preserves playing position, queued chord, queued inversion and armed transition.');",context);

vm.runInContext("mode='chords';selectedIndex=0;inversion=0;queuedIndex=0;queuedInversion=1;queueCommitted=false;render();const notesCell=document.querySelector('#rows').children[0].children[2];const preview=notesCell.children.find(child=>child&&child.className==='inversion-preview');assert.ok(preview);assert.ok(preview.children[1].textContent.includes('E3'));assert.ok(preview.children[0].textContent.includes('1st inversion'));console.log('Passed: queued inversion preview is rendered in the row notes cell.');",context);

vm.runInContext("assert.equal(JSON.stringify(scalePass('1 2 3 4 5 6 7',1).map(n=>n.p)),JSON.stringify([2,4,5,7,9,11,12,14]));assert.equal(JSON.stringify(scalePass('1 b3 4 5 b7',4).map(n=>n.p)),JSON.stringify([10,12,15,17,19,22]));for(const chapter of scaleChapters)for(const [,formula] of chapter.rows)for(let d=0;d<formula.split(' ').length;d++){const pass=scalePass(formula,d);assert.equal(pass.at(-1).p-pass[0].p,12);assert.equal(pass.length,formula.split(' ').length+1)}console.log('Passed: full-octave starting-degree cycles for all 179 scale rows.');",context);

vm.runInContext(fs.readFileSync(base+'js/compatibility.js','utf8'),context);
vm.runInContext(`
const dorian = '1 2 b3 4 5 6 b7';
const groups = compatibility.chordGroups(2, dorian);
const chordNames = groups.map(group => group.chords.map(chord => chord.name));
assert.deepEqual(JSON.parse(JSON.stringify(chordNames)), [
  ['−','−7'], ['−','−7'], ['M','♭5','△','△♭5'], ['M','7'], ['−','−7'], ['°','ø'], ['M','△']
]);
for (let root = 0; root < 12; root++) {
  const transposed = compatibility.chordGroups(root, dorian);
  assert.equal(JSON.stringify(transposed.map(group => group.chords.map(chord => chord.name))), JSON.stringify(chordNames));
}
const g7 = compatibility.scaleGroups(7, '1 3 5 b7');
assert.equal(g7[0].key, 7);
assert.ok(g7[0].scales.some(scale => scale.name === 'Mixolydian'));
assert.ok(g7.find(group => group.key === 0).scales.some(scale => scale.name === 'Major (Ionian)'));
assert.ok(g7.find(group => group.key === 2).scales.some(scale => scale.name === 'Dorian'));
assert.ok(!g7[0].scales.some(scale => scale.name === 'Major (Ionian)'));
const g9 = compatibility.scaleGroups(7, '1 3 5 b7 9');
assert.ok(g9[0].scales.some(scale => scale.name === 'Mixolydian'));
assert.ok(!g9[0].scales.some(scale => scale.name === 'Dominant ♭2'));
console.log('Passed: chord/scale matching, all 12 transpositions, and full extension checks.');
`,context);
