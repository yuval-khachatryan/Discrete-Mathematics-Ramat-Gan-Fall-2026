import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {relationViolation,readPairs,hasseCovers,checkRelationConstruction,checkRelationAnswer,checkProofStep,validateProofSteps,initEquivalenceCollection} from '../games/shared/relation-workshop.js';
import {loadDOM} from '../../Tools/standalone-html/dom-backend.mjs';
import {SET_TASKS} from '../games/shared/sets-data.js';
const source=readFileSync(new URL('../03-relations.qmd',import.meta.url),'utf8');
const attrs=s=>Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
function allRelations(A){const pairs=A.flatMap(a=>A.map(b=>[a,b]));return Array.from({length:2**pairs.length},(_,bits)=>pairs.filter((_,i)=>bits&(1<<i)));}

// Build a witness for larger authored activities instead of enumerating 2^(n²)
// candidate relations. Small-universe checker tests remain exhaustive below.
function completeRequiredPairs(A,required,properties){
 const edges=new Set(required.map(p=>JSON.stringify(p)));
 const has=(a,b)=>edges.has(JSON.stringify([a,b]));
 const add=(a,b)=>edges.add(JSON.stringify([a,b]));
 const needs=(...names)=>names.some(name=>properties.includes(name));
 if(needs('reflexive','identity','equivalence','partial-order'))A.forEach(a=>add(a,a));
 let count;
 do{
  count=edges.size;
  if(needs('symmetric','equivalence'))for(const a of A)for(const b of A)if(has(a,b))add(b,a);
  if(needs('transitive','equivalence','partial-order'))for(const a of A)for(const b of A)for(const c of A)if(has(a,b)&&has(b,c))add(a,c);
 }while(edges.size!==count);
 return [...edges].map(p=>JSON.parse(p));
}

test('all relation property checkers agree with quantified definitions, including empty and repeated elements',()=>{
 for(let n=0;n<=3;n++){
  const A=Array.from({length:n},(_,i)=>String(i));
  for(const pairs of allRelations(A)){
   const has=(a,b)=>pairs.some(p=>p[0]===a&&p[1]===b);
   const r=A.every(a=>has(a,a)),s=A.every(a=>A.every(b=>has(a,b)===has(b,a)));
   const t=A.every(a=>A.every(b=>A.every(c=>!has(a,b)||!has(b,c)||has(a,c))));
   const anti=A.every(a=>A.every(b=>a===b||!has(a,b)||!has(b,a)));
   for(const [property,expected]of Object.entries({reflexive:r,symmetric:s,transitive:t,antisymmetric:anti,identity:r&&pairs.every(([a,b])=>a===b),equivalence:r&&s&&t,'partial-order':r&&anti&&t}))assert.equal(relationViolation(A,pairs,property)===null,expected,JSON.stringify({A,pairs,property}));
  }
 }
 assert.match(relationViolation(['a','b'],[['a','b'],['b','a']],'transitive'),/\(a,a\)/);
});

test('constructions enforce domains, required/forbidden pairs, and exact targets',()=>{
 assert.equal(checkRelationConstruction(['a'],[['b','b']]).ok,false);
 assert.equal(checkRelationConstruction(['a'],[['a','q']],{right:['q']}).ok,true);
 assert.equal(checkRelationConstruction(['a','b'],[],{required:[['a','b']]}).ok,false);
 assert.equal(checkRelationConstruction(['a','b'],[['b','a']],{forbidden:[['b','a']]}).ok,false);
 assert.equal(checkRelationConstruction(['a','b'],[['a','a']],{target:[]}).ok,false);
 assert.equal(checkRelationConstruction([],[],{properties:['equivalence']}).ok,true);
});

test('the three-element example finds exactly the equivalences among all 512 relations',async t=>{
 const {DOMParser}=await loadDOM(),previous=globalThis.document;
 const universe=source.match(/\{\.equivalence-collection data-universe="([^"]+)"\}/)[1];
 const A=universe.split(',');
 const key=pairs=>pairs.map(pair=>pair.join(',')).sort().join(';');
 const expected=new Set(allRelations(A).filter(p=>!relationViolation(A,p,'equivalence')).map(key));
 assert.equal(expected.size,5);
 const doc=new DOMParser().parseFromString('<html><body><div data-universe="'+universe+'"></div></body></html>','text/html');
 globalThis.document=doc;
 t.after(()=>{globalThis.document=previous;});
 const box=doc.querySelector('[data-universe]');
 initEquivalenceCollection(box);
 initEquivalenceCollection(box);
 const switches=[...box.querySelectorAll('.choice-buttons button')];
 assert.equal(switches.length,3);
 const [check,reset]=box.querySelectorAll('.bk-bar button');
 const click=node=>node.dispatchEvent(new Event('click'));
 const saved=()=>[...box.querySelectorAll('ol li')].map(item=>key(readPairs(item.textContent)));
 const selected=()=>readPairs(box.querySelector('p.relation-current span').textContent);
 const seen=new Set();
 for(const mask of [7,1,6,3,0,4,5,2]){
  switches.forEach((b,i)=>{if((b.getAttribute('aria-pressed')==='true')!==Boolean(mask&(1<<i)))click(b);});
  const pairs=selected(),signature=key(pairs);
  assert.equal(relationViolation(A,pairs,'reflexive'),null);
  assert.equal(relationViolation(A,pairs,'symmetric'),null);
  seen.add(signature);
  const before=saved();
  click(check);
  if(expected.has(signature)){
   assert.deepEqual(saved(),[...before,signature]);
   if(saved().length===5)assert.match(box.querySelector('.bk-good').textContent,/כל חמשת/);
   click(check);
   assert.match(box.querySelector('.bk-good').textContent,/כבר מצאתם/);
   assert.equal(saved().length,before.length+1);
  }else{
   const message=box.querySelector('.bk-bad').textContent;
   assert.match(message,/אינו טרנזיטיבי/);
   const witness=[...message.matchAll(/\((\d),(\d)\)/g)].map(m=>m.slice(1));
   assert.deepEqual(witness.map(pair=>pairs.some(p=>key([p])===key([pair]))),[true,true,false]);
   assert.equal(witness[0][1],witness[1][0]);
   assert.deepEqual(witness[2],[witness[0][0],witness[1][1]]);
   assert.deepEqual(saved(),before);
  }
 }
 assert.equal(seen.size,8);
 assert.deepEqual(new Set(saved()),expected);
 click(reset);
 assert.deepEqual(saved(),[]);
 assert.deepEqual(selected(),A.map(x=>[x,x]));
 assert.equal(box.querySelector('[aria-live]').textContent,'');
 click(check);
 assert.equal(saved().length,1);
});

test('finite Hasse covers reconstruct every partial order on at most three elements',()=>{
 for(let n=0;n<=3;n++){
  const A=Array.from({length:n},(_,i)=>String(i));
  for(const R of allRelations(A))if(!relationViolation(A,R,'partial-order')){
   const covers=hasseCovers(A,R),closure=new Set([...covers,...A.map(a=>[a,a])].map(p=>p.join(',')));
   for(const k of A)for(const a of A)for(const b of A)if(closure.has([a,k].join(','))&&closure.has([k,b].join(',')))closure.add([a,b].join(','));
   assert.deepEqual([...closure].sort(),R.map(p=>p.join(',')).sort());
   assert.ok(covers.every(([a,b])=>a!==b));
  }
 }
 assert.throws(()=>hasseCovers(['a','b'],[['a','b'],['b','a']]));
});

test('authored graph constraints have solutions and Hasse positions respect every cover',()=>{
 for(const match of source.matchAll(/\{\.(relation-builder|hasse-builder) ([^\n]+)\}/g)){
  const a=attrs(match[2]),A=a['data-universe'].split(',');
  if(match[1]==='hasse-builder'){
   const covers=hasseCovers(A,readPairs(a['data-order'])),levels=a['data-levels'].split(';').map(s=>s.split(','));
   assert.equal(levels.flat().length,A.length);
   for(const [x,y]of covers)assert.ok(levels.findIndex(r=>r.includes(x))<levels.findIndex(r=>r.includes(y)));
   assert.ok(checkRelationConstruction(A,covers,{target:covers}).ok);
  }else{
   const config={properties:a['data-property'].split(','),required:readPairs(a['data-required']||'{}'),forbidden:readPairs(a['data-forbidden']||'{}')};
   const initial=readPairs(a['data-initial']||'{}');
   const witness=completeRequiredPairs(A,[...config.required,...initial],config.properties);
   assert.ok(checkRelationConstruction(A,witness,config).ok,match[0]);
  }
 }
});

test('the five-vertex transitivity activity requires all six added pairs',()=>{
 const match=source.match(/\{\.relation-builder ([^\n]*data-property="transitive"[^\n]*)\}/);
 const a=attrs(match[1]),A=a['data-universe'].split(','),initial=readPairs(a['data-initial']);
 assert.equal(A.length,5);assert.equal(initial.length,4);
 const config={properties:['transitive'],required:initial,forbidden:readPairs(a['data-forbidden'])};
 const full=completeRequiredPairs(A,initial,config.properties),original=new Set(initial.map(p=>JSON.stringify(p)));
 const added=full.filter(p=>!original.has(JSON.stringify(p)));
 assert.equal(full.length,10);assert.equal(added.length,6);
 assert.ok(checkRelationConstruction(A,full,config).ok);
 for(const pair of added){
  assert.equal(checkRelationConstruction(A,[...initial,pair],config).ok,false,'one shortcut does not suffice');
  assert.equal(checkRelationConstruction(A,full.filter(p=>JSON.stringify(p)!==JSON.stringify(pair)),config).ok,false,'each missing shortcut leaves a violation');
 }
});

test('coin counts, accessible description and denomination fields match the illustrated coins',()=>{
 const example=source.split('{#ex-coin-count ')[1].split('\n:::::\n')[0];
 const [,image,alt]=example.match(/!\[\]\((images\/[^)]+)\)\{[^}]*fig-alt="([^"]+)"/);
 const svg=readFileSync(new URL('../'+image,import.meta.url),'utf8');
 const coins=[...svg.matchAll(/data-coin="([^"]+)" data-value="(\d+)"/g)];
 const values=coins.map(m=>Number(m[2]));
 assert.equal(new Set(coins.map(m=>m[1])).size,coins.length);
 assert.deepEqual(alt.match(/\d+/g).map(Number),values);
 assert.deepEqual([...example.matchAll(/data-answer="(\d+)"/g)].map(m=>Number(m[1])),[coins.length,new Set(values).size]);
 const task=SET_TASKS[example.match(/data-sets="([^"]+)"/)[1]];
 const names=new Map([[1,'שקל אחד'],[2,'שני שקלים'],[5,'חמישה שקלים'],[10,'עשרה שקלים']]);
 assert.deepEqual(task.fields.map(f=>[f.name,f.answer]),[...names].map(([value,name])=>[name,values.filter(v=>v===value).length]));
});

test('familiar relation answers agree with their definitions and concrete counterexamples',()=>{
 const realSample=['-3','0','2','7'],positiveSample=Array.from({length:12},(_,i)=>String(i+1));
 const relations=[
  [realSample,(a,b)=>a===b],
  [realSample,(a,b)=>Number(a)<Number(b)],
  [realSample,(a,b)=>Number(a)<=Number(b)],
  [positiveSample,(a,b)=>Number(b)%Number(a)===0],
 ];
 for(const property of ['reflexive','symmetric','transitive','antisymmetric']){
  const task=SET_TASKS['familiar-'+property];assert.equal(task.items.length,4);
  relations.forEach(([A,predicate],i)=>{
   const pairs=A.flatMap(a=>A.filter(b=>predicate(a,b)).map(b=>[a,b]));
   const q=task.items[i];assert.equal(q.options[q.answer]==='כן',relationViolation(A,pairs,property)===null);
  });
 }
});

test('proof constructor checks dependencies, justifications, alternatives, undo states and authored distractors',()=>{
 let count=0;
 for(const match of source.matchAll(/^(:{3,}) \{\.relation-proof\}\n([\s\S]*?)^\1\s*$/gm)){
  const steps=[...match[2].matchAll(/\{\.proof-step ([^\n]+)\}/g)].map(m=>{const a=attrs(m[1]);return {id:a['data-step'],requires:(a['data-requires']||'').split(',').filter(Boolean),reason:a['data-reason'],invalid:a['data-invalid']==='true',feedback:a['data-feedback']};});
  assert.ok(validateProofSteps(steps));count++;
  const done=[];
  for(const step of steps.filter(s=>s.invalid))assert.equal(checkProofStep(steps,done,step.id,step.reason).ok,false);
  while(done.length<steps.filter(s=>!s.invalid).length){
   const waiting=steps.find(s=>!s.invalid&&!done.includes(s.id)&&s.requires.some(r=>!done.includes(r)));
   if(waiting)assert.equal(checkProofStep(steps,done,waiting.id,waiting.reason).ok,false);
   const step=[...steps].reverse().find(s=>!s.invalid&&!done.includes(s.id)&&s.requires.every(r=>done.includes(r)));
   assert.equal(checkProofStep(steps,done,step.id,'incorrect justification').ok,false);
   assert.equal(checkProofStep(steps,done,step.id,step.reason).ok,true);done.push(step.id);
   assert.equal(checkProofStep(steps,done,step.id,step.reason).ok,false);
  }
  const last=done.pop();assert.equal(checkProofStep(steps,done,last,steps.find(s=>s.id===last).reason).ok,true);
 }
 assert.equal(count,12);
 assert.throws(()=>validateProofSteps([{id:'a',requires:['a'],reason:'x'}]));
 assert.throws(()=>validateProofSteps([{id:'a',requires:['b'],reason:'x'},{id:'b',requires:[],invalid:true,reason:'x'}]));
});

test('every authored exact answer accepts equivalent set notation and rejects a different type',()=>{
 for(const m of source.matchAll(/\{\.relation-answer ([^\n]+)\}/g)){
  const a=attrs(m[1]),kind=a['data-answer-kind'],answer=a['data-answer'];
  assert.equal(checkRelationAnswer(kind,answer,answer).ok,true,m[0]);
  assert.equal(checkRelationAnswer(kind,'',answer).ok,false);
  if(kind==='set')assert.equal(checkRelationAnswer(kind,'100',answer).ok,false);
 }
 assert.ok(checkRelationAnswer('set','{{2,1},{3}}','{{1,2},{3}}').ok);
 assert.equal(checkRelationAnswer('pair','(2,1)','(1,2)').ok,false);
 assert.equal(checkRelationAnswer('number','-1','1').ok,false);
});

test('chapter follows the requested identity–order–equivalence sequence and keeps practice separate',()=>{
 const ids=[...source.matchAll(/^## .*\{#([^}]+)\}/gm)].map(m=>m[1]);
 assert.deepEqual(ids,['sec-cartesian-product','sec-relations-between-sets','sec-relations-on-set','sec-relation-properties','sec-identity-relation','sec-partial-orders','sec-hasse-diagrams','sec-equivalence-relations','sec-equivalence-classes']);
 for(const section of source.split(/(?=^## )/m).slice(1)){
  const p=section.indexOf('### תרגילים');assert.ok(p>0);
  assert.doesNotMatch(section.slice(0,p),/\.thmqst\b/);
  assert.match(section.slice(0,p),/\.thmchk\b/);
  assert.match(section.slice(0,p),/\.thmexm\b/);
  assert.match(section.slice(p),/\.(?:relation-proof|set-proof)\b/);
  const questions=[...section.slice(p).matchAll(/^(:{3,}) \{[^\n]*\.thmqst[^\n]*\}\n([\s\S]*?)^\1\s*$/gm)];
  let proofSeen=false;
  for(const q of questions){const proof=/\.relation-proof|\.set-proof/.test(q[2]);assert.ok(!proofSeen||proof,'a basic exercise follows a proof');proofSeen ||=proof;}
 }
});
