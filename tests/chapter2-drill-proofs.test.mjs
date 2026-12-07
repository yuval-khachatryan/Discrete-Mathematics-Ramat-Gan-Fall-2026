import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHAPTER2_PROOFS,CHAPTER2_MODELS} from '../games/shared/chapter2-drill-proofs.js';
import {checkSetProof} from '../games/shared/set-proof-checker.js';
import {checkRelationAnswer} from '../games/shared/relation-workshop.js';
const source=readFileSync(new URL('../02-sets.qmd',import.meta.url),'utf8');
test('all new Chapter 2 proofs have valid editable models and adjacent complete prose',()=>{
 assert.equal(Object.keys(CHAPTER2_PROOFS).length,15);
 assert.deepEqual(Object.keys(CHAPTER2_MODELS).sort(),Object.keys(CHAPTER2_PROOFS).sort());
 for(const [id,exercise] of Object.entries(CHAPTER2_PROOFS)){
  assert.ok(source.includes(`data-set-proof="${id}"`),id);
  assert.ok(source.includes(`#written-proof-${id} `),id);
  assert.equal(CHAPTER2_MODELS[id].length,exercise.parts.length,id);
  exercise.parts.forEach((config,i)=>{
   const result=checkSetProof(config,CHAPTER2_MODELS[id][i]);
   assert.ok(result.ok&&result.reached,`${id}/${i}: ${result.error?.message}`);
   assert.equal(result.stack.length,0,id);
  });
 }
});
test('new set identities and conditional inclusions hold on every subset of a three-element universe',()=>{
 const sub=(a,b)=>(a&b)===a,diff=(a,b)=>a&~b,all=7;
 for(let a=0;a<=all;a++)for(let b=0;b<=all;b++)for(let c=0;c<=all;c++){
  assert.equal(a&b,b&a);
  assert.equal((a&b)&c,a&(b&c));
  assert.ok(sub(diff(a,b),a));
  assert.equal(diff(a,b),a&(all^b));
  assert.equal(diff(a&b,c),diff(a,c)&b);
  if((a&b)===0)assert.ok(sub(a,all^b));
  assert.ok(sub(a^b,a|b));
  assert.equal(diff(a|b,c),diff(a,c)|diff(b,c));
  if(sub(diff(a,b),c))assert.ok(sub(a,b|c));
  if(sub(a|b,a|c)&&(a&b)===0)assert.ok(sub(b,c));
  if((a&c)===(b&c)&&diff(a,c)===diff(b,c))assert.equal(a,b);
  if(sub(a,b)&&sub(b,c))assert.ok(sub(a,c));
  if(sub(a,b))for(let x=0;x<=all;x++)if(sub(x,a))assert.ok(sub(x,b));
  for(let d=0;d<=all;d++)if(sub(a,c)&&sub(b,d)){
   assert.ok(sub(a&b,c&d));assert.ok(sub(a|b,c|d));
  }
 }
});
test('new drill answers retain nested-set distinctions and accept alternate roster order',()=>{
 const cases=[
  ['{{},{r},{t},{r,t}}','{{t,r},{t},{r},{}}'],
  ['{{},{{}},{5},{{},5}}','{{5,{}},{5},{{}},{}}'],
  ['{{a,b}}','{{b,a}}'],
 ];
 for(const [expected,permuted] of cases){assert.ok(source.includes(`data-answer="${expected}"`));assert.equal(checkRelationAnswer('set',permuted,expected).ok,true);}
 assert.equal(checkRelationAnswer('set','{a,b}','{{a,b}}').ok,false);
 assert.equal(checkRelationAnswer('set','{}','{{}}').ok,false);
});
test('new nested answer widgets begin as fenced blocks rather than paragraph text',()=>{
 // Pandoc requires a paragraph break before a fenced div following prose.
 // Without it, the first input disappears and the following closing fence can end the exercise.
 assert.doesNotMatch(source,/[^\n]\n:{3,} \{\.relation-answer\b/);
 for(const id of Object.keys(CHAPTER2_PROOFS))assert.ok(source.includes(`\n\n::: {.set-proof data-set-proof="${id}"}`),id);
});
