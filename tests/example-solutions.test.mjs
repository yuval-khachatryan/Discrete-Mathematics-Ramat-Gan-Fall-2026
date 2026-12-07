import test from 'node:test';
import assert from 'node:assert/strict';
import {exampleSolutionControl} from '../games/shared/answer-panel.js';

class Element {
 constructor(){this.open=false;this.listeners={};this.attributes={};}
 setAttribute(name,value){this.attributes[name]=value;}
 addEventListener(name,handler){this.listeners[name]=handler;}
}

test('the lecture shortcut opens every solution part and can hide or reopen them independently',()=>{
 const previousDocument=globalThis.document,previousWindow=globalThis.window;
 globalThis.document={createElement:()=>new Element()};globalThis.window={};
 try{
  const solutions=[new Element(),new Element()],control=exampleSolutionControl(solutions);
  assert.equal(control.textContent,'הצגת פתרון מלא');
  control.listeners.click();
  assert.ok(solutions.every(s=>s.open));
  assert.equal(control.attributes['aria-expanded'],'true');
  assert.equal(control.textContent,'הסתרת הפתרון המלא');
  solutions[1].open=false;solutions[1].listeners.toggle();
  assert.equal(control.textContent,'הצגת פתרון מלא');
  control.listeners.click();assert.ok(solutions.every(s=>s.open));
  control.listeners.click();assert.ok(solutions.every(s=>!s.open));
  assert.equal(control.attributes['aria-expanded'],'false');
 }finally{globalThis.document=previousDocument;globalThis.window=previousWindow;}
});
