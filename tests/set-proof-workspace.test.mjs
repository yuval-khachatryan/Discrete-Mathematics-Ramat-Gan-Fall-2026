import test from 'node:test';
import assert from 'node:assert/strict';
import {SET_PROOFS} from '../games/shared/set-proof-exercises.js';
import {createSetProofWorkspace} from '../games/shared/set-proof-workspace.js';
import {checkSetProof} from '../games/shared/set-proof-checker.js';
import {parseStatement,equivalentBindingShape} from '../games/shared/set-proof-syntax.js';

const workspace=id=>createSetProofWorkspace(SET_PROOFS[id],id);
function proof(){
 const steps=[];let s=0,r=0;
 return {steps,
  add(rule,formula,...sources){steps.push({rule,formula,sources});return 'S'+(++s);},
  restate(rule,formula){steps.push({kind:'restate-goal',rule,formula,sources:[]});return 'R'+(++r);},
  let(assumption,formula){steps.push({kind:'let',rule:'open-forall',assumption,formula,sources:[]});return 'S'+(++s);},
  match(target,formula,source){steps.push({kind:'match-goal',target,rule:'goal-chain',formula,sources:[source]});return 'S'+(++s);},
 };
}
function complete(c,p){const result=checkSetProof(c,p.steps);assert.equal(result.ok,true,result.error?.message);assert.equal(result.reached,true);return result;}
const intersectionSwap=(p,opening,x,left,right)=>{
 const both=p.add('intersection',`(${x} ∈ ${left}) ∧ (${x} ∈ ${right})`,opening);
 const a=p.add('and-out',`${x} ∈ ${left}`,both),b=p.add('and-out',`${x} ∈ ${right}`,both);
 const reverse=p.add('and-in',`(${x} ∈ ${right}) ∧ (${x} ∈ ${left})`,b,a);
 return p.add('intersection',`${x} ∈ ${right} ∩ ${left}`,reverse);
};

test('every exercise workspace starts with one well-typed whole goal and actual givens',()=>{
 for(const [id,e] of Object.entries(SET_PROOFS)){
  const c=createSetProofWorkspace(e,id),state=checkSetProof(c,[]);
  assert.equal(state.ok,true,id);assert.equal(c.start,null,id);assert.equal(c.requireGoalExpansion,true,id);
  assert.equal(state.rows.length,c.givens.length,id);assert.equal(state.stack.length,0,id);
 }
 assert.deepEqual(workspace('hw-absorption').givens,[],'Neither direction of an iff is a global premise');
 assert.deepEqual(workspace('drill-power-monotone').givens,['A ⊆ B'],'The arbitrary subset is not a pre-existing given');
 assert.equal(parseStatement(workspace('drill-product-union').goal).type,'equal');
 assert.equal(workspace('drill-order-restrict').givens.length,4,'All three order properties remain available');
});

test('intersection-to-union proof opens R explicitly and interleaves local goal changes with deductions',()=>{
 const c=workspace('hw-union'),p=proof();
 const restricted='∀x ∈ A ∩ B (x ∈ A ∪ C)',imp='(x ∈ A ∩ B) → (x ∈ A ∪ C)',all=`∀x (${imp})`;
 p.restate('subset-definition',restricted);p.restate('restricted-forall',all);
 const arbitrary=p.let('x',imp),assumption=p.add('open-implication',imp);
 const both=p.add('intersection','(x ∈ A) ∧ (x ∈ B)',assumption);
 p.restate('union','(x ∈ A) ∨ (x ∈ C)');
 const a=p.add('and-out','x ∈ A',both),either=p.add('or-in','(x ∈ A) ∨ (x ∈ C)',a);
 const conditional=p.add('conditional',imp,assumption,either),general=p.add('close-forall',all,arbitrary,conditional);
 p.match('R',c.goal,general);complete(c,p);
 assert.equal(checkSetProof(c,[{kind:'let',rule:'open-forall',assumption:'x ∈ A ∩ B',formula:'x ∈ A ∪ C',sources:[]}]).ok,false,
  'The subset definition cannot be skipped');
 const prefix=p.steps.slice(0,4);
 assert.equal(checkSetProof(c,[...prefix,{rule:'intersection',formula:'x ∈ A',sources:[assumption]}]).ok,false,
  'Unfolding intersection does not also discard one of its conditions');
});

test('equality can be proved by chosen inclusion subgoals without a built-in two-part workspace',()=>{
 const c=workspace('drill-intersection-commute'),p=proof(),left='A ∩ B',right='B ∩ A';
 const conjunction=`(${left} ⊆ ${right}) ∧ (${right} ⊆ ${left})`;
 p.restate('equality-definition',conjunction);const conclusions=[];
 for(const [a,b,x,L,R] of [[left,right,'x','A','B'],[right,left,'y','B','A']]){
  const target=`${a} ⊆ ${b}`,quantified=`∀${x} ∈ ${a} (${x} ∈ ${b})`;
  p.add('choose-goal',target);p.restate('subset-definition',quantified);
  const opening=p.let(`${x} ∈ ${a}`,`${x} ∈ ${b}`),result=intersectionSwap(p,opening,x,L,R);
  const all=p.add('close-forall',quantified,opening,result),inclusion=p.match('current',target,all);
  conclusions.push(p.add('close-goal',target,inclusion));
 }
 const both=p.add('and-in',conjunction,...conclusions);p.match('R',c.goal,both);complete(c,p);
 assert.equal(p.steps.some(s=>s.rule==='double-inclusion'),false,'The student constructs the conjunction and closes the equality definition');
});

test('the same equality can instead be proved by pointwise iff over an arbitrary element',()=>{
 const c=workspace('drill-intersection-commute'),p=proof();
 const left='x ∈ A ∩ B',right='x ∈ B ∩ A',iff=`(${left}) ↔ (${right})`,all=`∀x (${iff})`;
 const forward=`(${left}) → (${right})`,reverse=`(${right}) → (${left})`,both=`(${forward}) ∧ (${reverse})`;
 p.restate('equality-definition',all);const arbitrary=p.let('x',iff);p.restate('eq:iff',both);
 const conclusions=[];
 for(const [imp,L,R] of [[forward,'A','B'],[reverse,'B','A']]){
  p.add('choose-goal',imp);const assumption=p.add('open-implication',imp);
  const result=intersectionSwap(p,assumption,'x',L,R),closed=p.add('conditional',imp,assumption,result);
  conclusions.push(p.add('close-goal',imp,closed));
 }
 const conjunction=p.add('and-in',both,...conclusions),equivalence=p.match('current',iff,conjunction);
 const general=p.add('close-forall',all,arbitrary,equivalence);p.match('R',c.goal,general);complete(c,p);
 assert.equal(p.steps.some(s=>s.rule==='subset-definition'||s.rule==='double-inclusion'),false);
});

test('power-set monotonicity uses a fresh bound set variable and discharges its membership assumption',()=>{
 const c=workspace('drill-power-monotone'),p=proof(),all='∀x ∈ P(A) (x ∈ P(B))';
 p.restate('subset-definition',all);const opening=p.let('x ∈ P(A)','x ∈ P(B)');
 const subset=p.add('power','x ⊆ A',opening),chain=p.add('subset-chain','x ⊆ B',subset,'G1');
 const member=p.add('power','x ∈ P(B)',chain),general=p.add('close-forall',all,opening,member);
 p.match('R',c.goal,general);complete(c,p);
 assert.equal(checkSetProof(c,[...p.steps,{rule:'power',formula:'x ⊆ A',sources:[opening]}]).ok,false,
  'The arbitrary set and its local membership premise do not escape their scope');
});

test('strict complement steps preserve double negation until its own logical step',()=>{
 const base=workspace('complement-inclusion'),c={...base,givens:['x ∉ Aᶜ'],goal:'x ∈ A'},p=proof();
 assert.equal(checkSetProof(c,[{rule:'complement',formula:c.goal,sources:['G1']}]).ok,false);
 const expanded=p.add('complement','¬¬(x ∈ A)','G1');p.add('eq:double','x ∈ A',expanded);complete(c,p);
 const state=checkSetProof(c,p.steps.slice(0,1));assert.equal(state.reached,false);
 assert.equal(equivalentBindingShape(state.rows.at(-1).formula,parseStatement('¬¬(x ∈ A)')),true);
});

test('implicit complements do not introduce an unnamed U or equate it with an arbitrary difference',()=>{
 const c=createSetProofWorkspace(SET_PROOFS['drill-difference-complement'],'drill-difference-complement');
 assert.equal(c.universe,undefined);assert.ok(!c.sets.includes('U'));
 assert.ok(c.givens.every(g=>!g.includes('U')));
 const invalid=checkSetProof(c,[{kind:'restate-goal',rule:'complement',formula:'A ∖ B = A ∩ (U ∖ B)',sources:[]}]);
 assert.equal(invalid.ok,false);
});
