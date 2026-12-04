const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');const base=__dirname+'/';const els=new Map();function element(){return {value:'1600',textContent:'',hidden:false,options:[],children:[],dataset:{},classList:{toggle(){},add(){},remove(){}},setAttribute(){},addEventListener(){},append(...x){this.children.push(...x)},replaceChildren(){this.children=[];this.options=[]},querySelector(){return null},add(o){this.options.push(o)},before(){},parentElement:{hidden:false},scrollIntoView(){}}}const document={querySelector(s){if(s==='#atlas-instrument-display')return null;if(!els.has(s))els.set(s,element());return els.get(s)},querySelectorAll(){return Array.from({length:200},element)},createElement:element,dispatchEvent(){},addEventListener(){}};const context={document,Option:function(text,value){this.text=text;this.value=value},setTimeout,clearTimeout,Event:function(){},assert,console};vm.createContext(context);vm.runInContext(fs.readFileSync(base+'js/scale-chapters.js','utf8')+fs.readFileSync(base+'js/atlas.js','utf8'),context);vm.runInContext(`
assert.equal(scaleChapters.length,26);assert.equal(scaleChapters.reduce((n,g)=>n+g.rows.length,0),179);
mode='scales';render();assert.equal(document.querySelector('#rows').children.length,205);
keyIndex=2;assert.equal(scaleEquivalent(scaleChapters[0],1),'Same notes as C Major');assert.equal(scaleEquivalent(scaleChapters[0],0),'');
keyIndex=4;assert.equal(scaleEquivalent(scaleChapters[1],2),'Same notes as D♭ Melodic minor');keyIndex=0;
for(const chapter of scaleChapters){const parent=chapter.rows[0][1].split(' ').map(semitone);chapter.rows.forEach(([name,f],i)=>{const pitches=f.split(' ').map(semitone);const expected=parent.slice(i).concat(parent.slice(0,i).map(p=>p+12)).map(p=>p-parent[i]);assert.equal(JSON.stringify(pitches),JSON.stringify(expected))})}
keyIndex=0;mode='chords';selectedIndex=0;render();assert.equal(document.querySelector('#rows').children.length,62);console.log('Passed: initialization, continuous list with 179 scales and 26 headings, modal rotations, and chord view regression.');`,context);

vm.runInContext(`
const played = [];
const originalStart = startPlayback;
startPlayback = () => { playing = true; played.push(selectedLabel()); };
mode='chords';
keyIndex=2;
selectRow(15);
keyIndex=7;
selectRow(14);
assert.deepEqual(JSON.parse(JSON.stringify(played)), ['D Minor 7', 'G Dominant 7']);
assert.equal(selectedIndex,14);
pausePlayback();
assert.equal(playing,false);
assert.equal(transport.textContent,'Play');
startPlayback();
assert.equal(played.at(-1),'G Dominant 7');
startPlayback=originalStart;
console.log('Passed: immediate selection and pause/resume preserve the last sound.');
`,context);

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

vm.runInContext(`
const dm7 = compatibility.chordGroups(2, dorian)[0].chords.find(chord => chord.name === '−7');
openRelatedSound('chords', 2, dm7.index);
assert.equal(selectedLabel(), 'D Minor 7');
assert.equal(transport.textContent, 'Play');
const ionian = compatibility.scaleGroups(2, dm7.formula)
  .find(group => group.key === 0).scales.find(scale => scale.name === 'Major (Ionian)');
openRelatedSound('scales', 0, ionian.index);
assert.equal(selectedLabel(), 'C Ionian');
assert.equal(keySelect.value, '0');
const octave = namedTones(scalePass(dorian, 0), 2);
assert.equal(octave[0].label, 'D3');
assert.equal(octave.at(-1).label, 'D4');
assert.equal(octave.at(-1).pitch - octave[0].pitch, 12);
console.log('Passed: related sound routing across catalogs and shared octave spelling.');
`,context);
