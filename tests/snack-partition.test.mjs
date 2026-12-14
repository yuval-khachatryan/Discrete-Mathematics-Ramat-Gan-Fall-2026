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
 for(const invalid of [[],[[1],[],[]],[...groups,[13]],[[...groups[0],2],groups[1],groups[2]],[[...groups[0],1],groups[1],groups[2]]])assert.equal(checkSnackPartition(invalid).ok,false);
});

test('every box order works and revealing a solution preserves consistent partial assignments',()=>{
 const [a,b,c]=snackSolution();
 for(const order of [[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]]){
  assert.ok(checkSnackPartition(order.map(ids=>[...ids].reverse())).ok);
  assert.deepEqual(snackSolution([[],[order[1][2]],[order[2][0]]]),order);
  assert.deepEqual(snackSolution(order),order);
 }
 assert.deepEqual(checkSnackPartition([[1,2],[],[]]).mixed,[1,2]);
 assert.deepEqual(checkSnackPartition([[1],[],[4]]).split,[1,4]);
 assert.equal(checkSnackPartition([[],[1,4],[]]).split,null);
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
  assert.deepEqual([...box.querySelectorAll('.snack-basket h5')].map(n=>n.textContent),['קופסה 1','קופסה 2','קופסה 3']);
  move(0);press('בדיקה');assert.match(box.querySelector('.snack-feedback').textContent,/מחוץ לקופסאות/);
  assert.doesNotMatch(box.querySelector('.snack-feedback').textContent,/אינן שקולות|באותה קופסה/);
  select(1);move(0);press('בדיקה');assert.match(box.querySelector('.snack-feedback').textContent,/1 ו־2 אינן שקולות/);
  move(2);select(4);move(1);press('בדיקה');assert.match(box.querySelector('.snack-feedback').textContent,/1 ו־4 שקולות/);
  assert.equal(box.querySelectorAll('.snack-baskets [data-snack="1"]').length,1);
  for(const snack of SNACKS){select(snack.id);move((snack.id+1)%3);}
  press('בדיקה');assert.ok(box.querySelector('.bk-good'));
  for(const text of [/12 שקיות שונות, אבל רק 3 מחלקות שקילות/,/זרות זו לזו/,/איחוד המחלקות/])assert.match(box.querySelector('.snack-feedback').textContent,text);
  assert.equal(box.querySelector('.snack-notation').hidden,false);assert.equal(box.querySelectorAll('.snack-formula').length,3);
  assert.deepEqual([...box.querySelectorAll('.snack-formula')].map(n=>n.textContent),['[2] = {2, 5, 8, 11}','[3] = {3, 6, 9, 12}','[1] = {1, 4, 7, 10}']);
  select(3);move(0);assert.equal(box.querySelector('.snack-notation').hidden,true);press('בדיקה');assert.ok(box.querySelector('.bk-bad'));
  press('הצגת פתרון');press('בדיקה');assert.ok(box.querySelector('.bk-good'));
  fire(box.querySelector('.snack-basket .snack-pack'));press('בדיקה');assert.ok(box.querySelector('.bk-bad'));
  press('איפוס');assert.equal(box.querySelectorAll('.snack-baskets .snack-pack').length,0);assert.equal(box.querySelector('.snack-feedback').textContent,'');
 }finally{globalThis.document=previous;Element.prototype.addEventListener=add;}
});

test('drag and touch allow any box, moving a bag, returning it, and cancelling a move',async function(t){
 const {DOMParser,Element}=await loadDOM();
 const previous=globalThis.document;
 const document=new DOMParser().parseFromString('<html><body><div class="snack-partition"></div></body></html>','text/html');
 globalThis.document=document;
 t.after(()=>{globalThis.document=previous;});
 const box=document.querySelector('.snack-partition');initSnackPartition(box);
 const pool=box.querySelector('.snack-inventory');
 const bag=(id,parent=pool)=>parent.querySelector(`[data-snack="${id}"]`);
 const basket=i=>box.querySelector(`.snack-basket[data-index="${i}"]`);
 const fire=(node,type,props={})=>{
  const e=Object.assign(new Event(type,{cancelable:true}),props);
  node.dispatchEvent(e);return e;
 };
 const drag=(source,zone)=>{
  assert.equal(source.getAttribute('draggable'),'true');
  const dataTransfer={setData(type,id){assert.equal(id,source.dataset.snack);}};
  fire(source,'dragstart',{dataTransfer});
  assert.equal(fire(zone,'dragover',{dataTransfer}).defaultPrevented,true);
  assert.ok(zone.classList.contains('snack-drop-target'));
  fire(zone,'drop',{dataTransfer});fire(source,'dragend');
  assert.equal(box.querySelectorAll('.snack-drop-target,.snack-dragging').length,0);
 };
 assert.equal(fire(basket(1),'dragover').defaultPrevented,false);
 drag(bag(3),basket(0));
 assert.ok(bag(3,basket(0)));
 drag(bag(3,basket(0)),basket(2));
 assert.ok(!bag(3,basket(0))&&bag(3,basket(2)));
 drag(bag(3,basket(2)),pool);
 assert.equal(box.querySelectorAll('.snack-baskets .snack-pack').length,0);
 fire(bag(1),'dragstart');fire(basket(2),'dragover');fire(bag(1),'dragend');
 assert.equal(box.querySelectorAll('.snack-drop-target,.snack-dragging,.snack-baskets .snack-pack').length,0);

 // Supply the pointer capture, hit testing and style missing from the parser.
 if(!('style' in Element.prototype)){
  Object.defineProperty(Element.prototype,'style',{configurable:true,get(){return {};}});
  t.after(()=>{delete Element.prototype.style;});
 }
 const touch=(b,i,release)=>{
  const pointer={pointerType:'touch',button:0,pointerId:7,clientX:20,clientY:30};
  b.setPointerCapture=id=>assert.equal(id,pointer.pointerId);
  document.elementFromPoint=()=>basket(i).querySelector('h5');
  fire(b,'pointerdown',pointer);
  fire(b,'pointermove',{...pointer,clientX:21});
  assert.ok(!document.querySelector('.snack-ghost'));
  fire(b,'pointermove',{...pointer,clientX:80});
  assert.ok(document.querySelector('.snack-ghost'));
  fire(b,release,{...pointer,clientX:80});
  assert.equal(document.querySelectorAll('.snack-ghost,.snack-drop-target,.snack-dragging').length,0);
 };
 touch(bag(1),1,'pointercancel');assert.equal(bag(1,basket(1)),null);
 touch(bag(1),1,'pointerup');assert.ok(bag(1,basket(1)));
 touch(bag(1,basket(1)),2,'pointerup');assert.ok(bag(1,basket(2)));
 for(const s of SNACKS.slice(1))drag(bag(s.id),basket((s.id+1)%3));
 fire([...box.querySelectorAll('button')].find(b=>b.textContent==='בדיקה'),'click');
 assert.ok(box.querySelector('.snack-feedback.bk-good'));
});
