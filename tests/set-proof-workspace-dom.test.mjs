import test from 'node:test';
import assert from 'node:assert/strict';
import {loadDOM} from '../../Tools/standalone-html/dom-backend.mjs';
import {initSetProof} from '../games/shared/set-proof-editor.js';
import {SET_PROOFS} from '../games/shared/set-proof-exercises.js';
import {setRuleCategory} from '../games/shared/set-proof-checker.js';

// Uses an HTML parser and the real editor controller. Event/focus/style shims
// below do not provide browser layout, native keyboard behavior or screenshots.
async function environment(){
 const {DOMParser,Element,Document}=await loadDOM(),listeners=new WeakMap();
 const add=function(type,listener){if(!listeners.has(this))listeners.set(this,new Map());const events=listeners.get(this);if(!events.has(type))events.set(type,[]);events.get(type).push(listener);};
 Element.prototype.addEventListener=Document.prototype.addEventListener=add;
 const fire=(target,type,extra={})=>{
  const event={type,target,bubbles:true,preventDefault(){},stopPropagation(){this.cancelBubble=true;},...extra};
  for(let node=target;node;node=node.parentNode){for(const listener of listeners.get(node)?.get(type)||[])listener(event);if(!event.bubbles||event.cancelBubble)break;}
 };
 Element.prototype.dispatchEvent=function(event){fire(this,event.type);return true;};
 Element.prototype.focus=function(){this.ownerDocument.activeElement=this;fire(this,'focus',{bubbles:false});};
 Element.prototype.setSelectionRange=function(start,end){this.selectionStart=start;this.selectionEnd=end;};
 Element.prototype.setRangeText=function(text,start,end){this.value=this.value.slice(0,start)+text+this.value.slice(end);this.setSelectionRange(start+text.length,start+text.length);};
 Object.defineProperty(Element.prototype,'style',{configurable:true,get(){return {setProperty(){}};}});
 const document=new DOMParser().parseFromString('<!doctype html><html><body></body></html>','text/html');document.activeElement=document.body;
 return {document,fire};
}
test('real editor DOM supports a single goal, explicit opening, interleaved R/S, invalid-step feedback and model comparison',async()=>{
 const previous=globalThis.document,{document,fire}=await environment();globalThis.document=document;
 try{
  const boxes=new Map();
  for(const id of Object.keys(SET_PROOFS)){
   const box=document.createElement('div');box.setAttribute('data-set-proof',id);box.innerHTML='<p>כתבו הוכחה.</p>';document.body.append(box);initSetProof(box);boxes.set(id,box);
   assert.equal(box.querySelectorAll('.set-proof-workspace').length,1,id);
   assert.equal(box.querySelectorAll('.set-proof-tabs,[aria-label="דרך ההוכחה"]').length,0,id);
   assert.equal(box.querySelectorAll('.set-proof-input').length,1,id);
  }
  const box=boxes.get('hw-union');
  const input=label=>{const n=box.querySelector(`[aria-label="${label}"]`);assert.ok(n,label);return n;};
  const select=(label,value)=>{const n=input(label);assert.ok([...n.querySelectorAll('option')].some(o=>o.getAttribute('value')===value),`${label}: ${value}`);n.value=value;fire(n,'change');};
  const click=text=>{const n=[...box.querySelectorAll('button')].find(b=>b.textContent===text);assert.ok(n,text);assert.equal(n.disabled,false,text);fire(n,'click');};
  const submit=(kind,rule,formula,sources=[],assumption='',expectValid=true)=>{
   select('סוג הפעולה',kind);
   if(kind==='let')input('יהי').value=assumption;
   else{
    select('תחום ההצדקה',setRuleCategory(rule));select('כלל ההצדקה',rule);
    sources.forEach((id,i)=>select(`מקור ${i+1}`,id));
   }
   input('הטענה בצעד החדש').value=formula;
   fire(box.querySelector('.set-proof-input'),'submit');
   assert.equal(!!box.querySelector('.set-proof-input[aria-invalid="true"]'),!expectValid,box.textContent);
  };
  const restricted='∀x ∈ A ∩ B (x ∈ A ∪ C)',imp='(x ∈ A ∩ B) → (x ∈ A ∪ C)',all=`∀x (${imp})`;
  submit('restate-goal','subset-definition',restricted);
  submit('restate-goal','restricted-forall',all);
  submit('let','open-forall',imp,[],'x');
  click('נניח את התנאי ונוכיח את המסקנה');
  submit('step','intersection','x ∈ A',['S2'],'',false);
  assert.equal(input('הטענה בצעד החדש').getAttribute('aria-invalid'),'true');
  submit('step','intersection','(x ∈ A) ∧ (x ∈ B)',['S2']);
  submit('restate-goal','union','(x ∈ A) ∨ (x ∈ C)');
  submit('step','and-out','x ∈ A',['S3']);
  submit('step','or-in','(x ∈ A) ∨ (x ∈ C)',['S4']);
  const before=[...box.querySelectorAll('.set-proof-rows [data-row]')].map(r=>r.getAttribute('data-row'));
  input('הטענה בצעד החדש').value='טקסט שיישמר';
  click('פתרון לדוגמה');click('השוואה');
  assert.equal(input('הטענה בצעד החדש').value,'טקסט שיישמר');
  assert.deepEqual([...box.querySelectorAll('.set-proof-rows [data-row]')].map(r=>r.getAttribute('data-row')),before);
  submit('step','conditional',imp,['S2','S5']);
  submit('step','close-forall',all,['S1','S6']);
  click('סיימתי את ההוכחה — בדקו');
  assert.equal(box.querySelectorAll('.set-proof-input').length,0,box.textContent);
  assert.match(box.textContent,/ההוכחה הושלמה/);
  assert.doesNotMatch(box.textContent,/undefined|\[object Object\]|NaN/);
  click('איפוס החלק הזה');
  assert.equal(box.querySelectorAll('.set-proof-rows [data-row]').length,0);
  assert.equal(box.querySelectorAll('.set-proof-input').length,1);
 }finally{globalThis.document=previous;}
});
