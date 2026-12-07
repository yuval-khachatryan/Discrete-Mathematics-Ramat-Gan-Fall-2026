import test from 'node:test';
import assert from 'node:assert/strict';
import {SNACKS,equivalentSnacks,checkSnackPartition,initSnackPartition,snackSolution} from '../games/shared/snack-partition.js';
import {loadDOM} from '../../Tools/standalone-html/dom-backend.mjs';

test('same-kind equivalence induces three nonempty disjoint classes covering every bag',()=>{
 const groups=snackSolution(),ids=SNACKS.map(s=>s.id);
 assert.equal(groups.length,3);assert.ok(groups.every(g=>g.length===4));
 for(const id of ids)assert.equal(groups.filter(g=>g.includes(id)).length,1);
 for(const a of ids)for(const b of ids){
  assert.equal(equivalentSnacks(a,b),groups.some(g=>g.includes(a)&&g.includes(b)));
  if(equivalentSnacks(a,b))assert.deepEqual(ids.filter(id=>equivalentSnacks(a,id)),ids.filter(id=>equivalentSnacks(b,id)));
 }
 assert.equal(equivalentSnacks(1,4),true);assert.equal(equivalentSnacks(1,3),false);
 assert.equal(checkSnackPartition(groups).ok,true);
 for(const arbitrary of [[ids],ids.map(id=>[id]),[[1,2,3,4],[5,6,7,8],[9,10,11,12]]]){
  const result=checkSnackPartition(arbitrary);assert.equal(result.partition,true);assert.equal(result.ok,false,'Arbitrary partitions are not the specified equivalence classes');
 }
 for(const invalid of [[],[[1],[],[]],[...groups,[13]],[[...groups[0],2],groups[1],groups[2]]])assert.equal(checkSnackPartition(invalid).ok,false);
});

// Actual controller events in parsed HTML; this does not test browser layout.
test('snack activity highlights equivalent bags and sorts them into three classes with editable answer reveal',async()=>{
 const {DOMParser,Element}=await loadDOM(),listeners=new WeakMap();
 const previous=globalThis.document,add=Element.prototype.addEventListener;
 Element.prototype.addEventListener=function(type,fn){if(!listeners.has(this))listeners.set(this,{});(listeners.get(this)[type]??=[]).push(fn);};
 const fire=node=>{assert.ok(node);for(const fn of listeners.get(node)?.click||[])fn({target:node});};
 const document=new DOMParser().parseFromString('<html><body><div class="snack-partition"></div></body></html>','text/html');globalThis.document=document;
 try{
  const box=document.querySelector('.snack-partition');initSnackPartition(box);
  const press=text=>fire([...box.querySelectorAll('button')].find(b=>b.textContent===text));
  const select=id=>fire(box.querySelector(`.snack-inventory [data-snack="${id}"]`));
  const move=i=>fire(box.querySelector(`[data-basket="${i}"]`));
  const highlighted=()=>[...box.querySelectorAll('.snack-equivalent')].map(b=>Number(b.dataset.snack));
  assert.equal(box.querySelectorAll('.snack-inventory button').length,12);
  assert.equal(box.querySelectorAll('.snack-basket').length,3);
  assert.equal(box.querySelectorAll('.snack-tabs,[data-remove]').length,0);
  assert.deepEqual(highlighted(),[1,4,7,10]);select(2);assert.deepEqual(highlighted(),[2,5,8,11]);
  move(0);press('בדיקה');assert.match(box.querySelector('.snack-feedback').textContent,/2.*בסל של סוג אחר/);
  move(1);assert.equal(box.querySelectorAll('.snack-baskets [data-snack="2"]').length,1);
  press('בדיקה');assert.match(box.querySelector('.snack-feedback').textContent,/עוד לא בסלים/);
  for(const snack of SNACKS){select(snack.id);move((snack.id-1)%3);}
  press('בדיקה');assert.ok(box.querySelector('.bk-good'));
  for(const text of [/12 שקיות שונות, אבל רק 3 מחלקות שקילות/,/זרות זו לזו/,/איחוד המחלקות/])assert.match(box.querySelector('.snack-feedback').textContent,text);
  assert.equal(box.querySelector('.snack-notation').hidden,false);assert.equal(box.querySelectorAll('.snack-formula').length,3);
  select(3);move(0);assert.equal(box.querySelector('.snack-notation').hidden,true);press('בדיקה');assert.ok(box.querySelector('.bk-bad'));
  press('הצגת פתרון');press('בדיקה');assert.ok(box.querySelector('.bk-good'));
  fire(box.querySelector('.snack-basket .snack-pack'));press('בדיקה');assert.ok(box.querySelector('.bk-bad'));
  press('איפוס');assert.equal(box.querySelectorAll('.snack-baskets .snack-pack').length,0);assert.equal(box.querySelector('.snack-feedback').textContent,'');
 }finally{globalThis.document=previous;Element.prototype.addEventListener=add;}
});
