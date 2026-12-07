import test from 'node:test';
import assert from 'node:assert/strict';
import {createSetModelView} from '../games/shared/set-proof-model-view.js';
import {SET_PROOFS} from '../games/shared/set-proof-exercises.js';
import {getSetProofVariants} from '../games/shared/set-proof-models.js';
import {checkSetProof} from '../games/shared/set-proof-checker.js';
import {proofStepNarrative} from '../games/shared/set-proof-rule-view.js';
import {readable} from '../games/shared/sets.js';

// Minimal DOM for the read-only model renderer. This checks contents and actions,
// not CSS layout, browser events, focus or accessibility rendering.
class Element {
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.attributes={};this.listeners={};this.className='';}
 set textContent(text){this.children=[String(text)];}
 get textContent(){return this.children.map(n=>typeof n==='string'?n:n.textContent).join('');}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=[];this.append(...nodes);}
 setAttribute(name,value){this.attributes[name]=String(value);}
 addEventListener(name,handler){this.listeners[name]=handler;}
}
const descendants=node=>[node,...node.children.filter(n=>n instanceof Element).flatMap(descendants)];
const withClass=(node,name)=>descendants(node).filter(n=>n.className.split(' ').includes(name));

test('every offered example renders, switches strategy and retains branch conclusions inside their cases',()=>{
 const previous=globalThis.document;globalThis.document={createElement:tag=>new Element(tag)};
 try{
  let seen=0;
  for(const [id,exercise]of Object.entries(SET_PROOFS)){
   const initial=JSON.stringify(exercise),view=createSetModelView(id,exercise);
   assert.equal(view.panel.hidden,true);view.build();
   const buttons=descendants(view.panel).filter(n=>n.dataset.solution);
   // A single solution has no selector; its default is already rendered.
   const actions=buttons.length?buttons:[null];
   for(const button of actions){
    button?.listeners.click();seen++;
    const method=button?.dataset.solution.split(':')[0]||exercise.defaultMethod||'inclusions';
    const parts=method==='equivalence'?exercise.equivalence:exercise.parts;
    assert.equal(withClass(view.panel,'set-model-part').length,parts.length,id);
    assert.equal(withClass(view.panel,'set-proof-qed').length,parts.length,id);
    for(const conclusion of withClass(view.panel,'set-proof-case-conclusion')){
     const enclosing=withClass(view.panel,'set-model-block').filter(block=>descendants(block).includes(conclusion));
     assert.ok(enclosing.length,id+' case conclusion lost its scope');
     assert.match(withClass(conclusion,'set-model-statement')[0].textContent,/במקרה שבו/);
    }
    for(const sentence of withClass(view.panel,'set-proof-prose')){
     assert.ok(sentence.textContent.trim());assert.doesNotMatch(sentence.textContent,/undefined|\[object Object\]|NaN/);
     assert.doesNotMatch(sentence.textContent,/\b[SGR]\d+\b/,'proof narration should use the mathematical statements');
    }
   }
   const count=descendants(view.panel).length;view.build();assert.equal(descendants(view.panel).length,count,'building twice must not duplicate the proof');
   assert.equal(JSON.stringify(exercise),initial,'reading examples must not mutate the exercise');
  }
  assert.ok(seen>=30);
 }finally{globalThis.document=previous;}
});

test('unified conclusion and given-implication explanation describe the actual proof',()=>{
 for(const variant of getSetProofVariants('union-target')){
  const state=checkSetProof(SET_PROOFS['union-target'].parts[0],variant.models[0]);
  const row=state.rows.find(r=>r.rule==='cases');if(!row)continue;
  assert.equal(row.formula.type,'member');
  const narrative=proofStepNarrative(row,state.rows);
  assert.match(narrative,/לכן.*x ∈ C/);
  if(variant.id==='given-implications'){
   assert.match(narrative,/ידועות הגרירות/);
   assert.ok(!state.rows.some(r=>r.rule==='assume'||r.caseBranch));
  }
 }
});

test('logical proof expressions remain complete LTR units inside Hebrew sentences',()=>{
 for(const formula of ['(x ∈ A) ∨ (x ∈ B)','((x ∈ A) → (x ∈ C)) ∧ ((x ∈ B) → (x ∈ C))','¬((x ∈ A) ∨ (x ∈ B)) ∨ (x ∈ C)','P ↔ Q','(P ∧ Q) ≡ (Q ∧ P)']){
  assert.equal(readable('הטענה '+formula+'.'),'הטענה \u2066'+formula+'\u2069.');
 }
});
