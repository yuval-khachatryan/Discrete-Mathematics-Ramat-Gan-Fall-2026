import test from 'node:test';
import assert from 'node:assert/strict';
import {answerReveal,fillAnswer,initDefinitionAnswers} from '../games/shared/answer-panel.js';

class Element {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.listeners={};this.attributes={};this.dataset={};this.open=false;this.value='';}
 setAttribute(k,v){this.attributes[k]=String(v);}
 removeAttribute(k){delete this.attributes[k];}
 append(...nodes){this.children.push(...nodes);}
 addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
 dispatchEvent(event){for(const fn of this.listeners[event.type]||[])fn(event);return true;}
 get lastElementChild(){return this.children.at(-1);}
}
function withDocument(run){const old=globalThis.document;globalThis.document={createElement:tag=>new Element(tag)};try{run();}finally{globalThis.document=old;}}
const toggle=(node,open)=>{node.open=open;node.dispatchEvent(new Event('toggle'));};

test('answer reveal fills an editable field, clears stale checking, and fills again only when reopened',()=>withDocument(()=>{
 const field=new Element('input');let edits=0,checks=0;
 field.addEventListener('input',()=>edits++);field.addEventListener('submit',()=>checks++);
 field.value='{wrong}';field.setAttribute('aria-invalid','true');
 const reveal=answerReveal('{2,5}',()=>fillAnswer(field,'{2,5}'));
 assert.equal(field.value,'{wrong}');
 toggle(reveal,true);assert.equal(field.value,'{2,5}');assert.equal(edits,1);assert.equal(checks,0);assert.equal(field.attributes['aria-invalid'],undefined);
 field.value='{3}';toggle(reveal,false);assert.equal(field.value,'{3}','hiding does not replace an edited answer');
 toggle(reveal,true);assert.equal(field.value,'{2,5}');assert.equal(edits,2);
}));

test('choice reveal uses change without submitting the answer',()=>withDocument(()=>{
 const choice=new Element('select');let changes=0;choice.addEventListener('change',()=>changes++);
 const reveal=answerReveal('נכון',()=>fillAnswer(choice,1,'change'));
 toggle(reveal,true);assert.equal(choice.value,'1');assert.equal(changes,1);
}));

test('definition reveal fills paragraphs and formulas without grading or duplicate handlers',()=>withDocument(()=>{
 const field=new Element('textarea'),model=new Element('details');
 model.append(Object.assign(new Element('summary'),{textContent:'הצגת תשובה'}),Object.assign(new Element('p'),{textContent:'הגדרה.'}),Object.assign(new Element('div'),{textContent:'\\[A=\\{x\\mid P(x)\\}.\\]'}));
 const box={querySelector:s=>s==='textarea'?field:model},root={querySelectorAll:()=>[box]};
 initDefinitionAnswers(root);initDefinitionAnswers(root);
 assert.equal(model.listeners.toggle.length,1);
 assert.equal(field.value,'');toggle(model,true);
 assert.equal(field.value,'הגדרה.\n\n\\[A=\\{x\\mid P(x)\\}.\\]');
 field.value='ניסיון חדש';toggle(model,false);assert.equal(field.value,'ניסיון חדש');
}));
