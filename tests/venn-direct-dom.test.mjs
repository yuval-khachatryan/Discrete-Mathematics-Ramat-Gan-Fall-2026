import test from 'node:test';
import assert from 'node:assert/strict';
import {loadDOM} from '../../Tools/standalone-html/dom-backend.mjs';
import {initSets} from '../games/shared/sets.js';
import {SET_TASKS} from '../games/shared/sets-data.js';

// Real controller and parsed HTML; event shims do not test browser layout.
test('Venn questions are directly available, independently checked, revealed and reset',async()=>{
 const {DOMParser,Element}=await loadDOM(),listeners=new WeakMap();
 const previous=globalThis.document,add=Element.prototype.addEventListener;
 Element.prototype.addEventListener=function(type,fn){if(!listeners.has(this))listeners.set(this,{});(listeners.get(this)[type]??=[]).push(fn);};
 const fire=(node,type)=>{for(const fn of listeners.get(node)?.[type]||[])fn({target:node});};
 const document=new DOMParser().parseFromString('<html><body></body></html>','text/html');globalThis.document=document;
 const press=(part,label)=>{const b=[...part.querySelectorAll('button')].find(b=>b.textContent===label);assert.ok(b,label);fire(b,'click');};
 try{
  for(const [id,data]of Object.entries(SET_TASKS).filter(([,d])=>d.type==='venn')){
   const box=document.createElement('div');box.dataset.sets=id;document.body.append(box);initSets(box);
   assert.equal(box.querySelectorAll('.stage-navigation,.sets-stage,[data-stage]').length,0);
   assert.doesNotMatch(box.textContent,/שלב/);
   const parts=[...box.querySelectorAll('.sets-venn-question')];assert.equal(parts.length,data.tasks.length);
   for(const [i,part]of parts.entries()){
    press(part,'בדיקה');assert.ok(part.querySelector('.bk-bad'));
    for(const region of data.tasks[i].regions)fire(part.querySelector(`[data-region="${region}"]`),'click');
    press(part,'בדיקה');assert.ok(part.querySelector('.bk-good'));
   }
   const first=parts[0],last=parts.at(-1),lastSelection=last.querySelectorAll('.selected').length;
   press(first,'איפוס');assert.equal(first.querySelectorAll('.selected').length,0);
   if(parts.length>1)assert.equal(last.querySelectorAll('.selected').length,lastSelection,'reset does not erase another answer');
   const reveal=first.querySelector('.answer-reveal');reveal.open=true;fire(reveal,'toggle');
   assert.equal(first.querySelectorAll('.selected').length,data.tasks[0].regions.length);
   assert.equal(first.querySelectorAll('.bk-good').length,0,'reveal does not grade');
   fire(first.querySelector('.sets-cards button'),'click');press(first,'בדיקה');assert.ok(first.querySelector('.bk-bad'),'revealed answers remain editable');
   press(first,'איפוס');assert.equal(reveal.open,false);assert.equal(first.querySelectorAll('.selected').length,0);
  }
 }finally{globalThis.document=previous;Element.prototype.addEventListener=add;}
});
