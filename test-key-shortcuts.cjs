const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync(__dirname+'/js/atlas.js','utf8');
const start=source.indexOf('const keys=');
const end=source.indexOf('function scaleEquivalent');
const context={};
vm.createContext(context);
vm.runInContext(source.slice(start,end),context);
for(const [letter,index] of Object.entries({C:0,D:2,E:4,F:5,G:7,A:9,B:11})){
  assert.equal(vm.runInContext(`letterKeyIndex('${letter}')`,context),index);
  assert.equal(vm.runInContext(`letterKeyIndex('${letter.toLowerCase()}')`,context),index);
}
for(const key of ['H','ArrowDown','1',''])assert.equal(vm.runInContext(`letterKeyIndex(${JSON.stringify(key)})`,context),-1);
for (const [letter, index] of Object.entries({A:10,B:-1,C:1,D:3,E:-1,F:6,G:8})) {
  assert.equal(vm.runInContext(`letterKeyIndex('${letter}', true)`, context), index);
}
console.log('Passed: letter shortcuts cover all twelve roots.');
