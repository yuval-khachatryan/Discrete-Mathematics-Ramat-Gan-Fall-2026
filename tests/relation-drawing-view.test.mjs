import test from 'node:test';
import assert from 'node:assert/strict';
import {initRelationDrawing} from '../games/shared/relation-drawing.js';

// Exercise the actual widget handlers without a browser. SVG geometry is covered
// separately; this minimal DOM checks disclosure state, not CSS or focus layout.
class Element {
 constructor(tag){
  this.tagName=tag;this.children=[];this.dataset={};this.attributes={};this.listeners={};this.hidden=false;this.className='';
  this.classList={toggle:()=>{}};
 }
 set textContent(value){this.children=[String(value)];}
 get textContent(){return this.children.map(n=>typeof n==='string'?n:n.textContent).join('');}
 get lastElementChild(){return this.children.filter(n=>n instanceof Element).at(-1);}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=[];this.append(...nodes);}
 setAttribute(name,value){this.attributes[name]=String(value);if(name==='class')this.className=value;}
 removeAttribute(name){delete this.attributes[name];}
 addEventListener(name,handler){this.listeners[name]=handler;}
 querySelector(){return {focus(){}};}
}
const descendants=node=>[node,...node.children.filter(n=>n instanceof Element).flatMap(descendants)];
function withDrawing(mode,run){
 const previous=globalThis.document;globalThis.document={createElement:tag=>new Element(tag)};
 try{
  const box=new Element('div');if(mode)box.dataset.rosterDisplay=mode;
  initRelationDrawing(box);
  const byClass=name=>descendants(box).find(n=>n.className.split(' ').includes(name));
  const click=text=>descendants(box).find(n=>n.tagName==='button'&&n.textContent===text).listeners.click();
  const choose=(a,keyboard=false)=>{
   const event={target:{closest:()=>({dataset:{vertex:String(a)}})},key:'Enter',preventDefault(){}};
   byClass('relation-board').listeners[keyboard?'keydown':'click'](event);
  };
  const stage=index=>descendants(box).find(n=>n.dataset.stage===String(index)).listeners.click();
  run({box,byClass,click,choose,stage});
 }finally{globalThis.document=previous;}
}

test('drawing roster appears only after checking and is invalidated by edits and reset',()=>{
 withDrawing(undefined,({byClass,click,choose,stage})=>{
  const result=byClass('relation-result'),roster=byClass('relation-current');
  assert.equal(result.hidden,true);assert.equal(roster.textContent,'');
  click('רמז');byClass('answer-reveal').open=true;
  assert.equal(result.hidden,true,'hints and model reveal do not check student work');
  choose(1);choose(2,true);assert.equal(result.hidden,true);
  click('בדיקה');assert.equal(result.hidden,false);assert.match(roster.textContent,/S = \{\(1,2\)\}/);
  assert.match(byClass('bk-msg').className,/bk-bad/,'show the student relation even when incomplete');
  choose(2);choose(3);assert.equal(result.hidden,true);assert.equal(roster.textContent,'');
  click('בדיקה');assert.equal(result.hidden,false);assert.match(byClass('bk-msg').className,/bk-good/);
  stage(1);assert.equal(result.hidden,true,'an unchecked stage must not inherit disclosure');
  stage(0);assert.equal(result.hidden,false,'checked work is retained when returning to a stage');
  choose(1);choose(2);assert.equal(result.hidden,true,'removing an arrow also invalidates disclosure');
  click('בדיקה');assert.match(roster.textContent,/S = \{\(2,3\)\}/);
  click('איפוס');assert.equal(result.hidden,true);assert.equal(roster.textContent,'');
  click('בדיקה');assert.equal(result.hidden,false);assert.equal(roster.textContent,'S = ∅');
 });
});

test('drawing roster display can be explicitly enabled throughout or omitted',()=>{
 for(const mode of ['always','never'])withDrawing(mode,({byClass,choose,click})=>{
  const result=byClass('relation-result');
  assert.equal(result.hidden,mode==='never');
  choose(1);choose(2);assert.equal(result.hidden,mode==='never');
  click('בדיקה');assert.equal(result.hidden,mode==='never');
  click('איפוס');assert.equal(result.hidden,mode==='never');
 });
});
