import test from 'node:test';
import assert from 'node:assert/strict';
import {BASIC_RULES,checkSetProof,setStepHints} from '../games/shared/set-proof-checker.js';
import {show} from '../games/shared/set-proof-syntax.js';

const step=(rule,formula,...sources)=>({rule,formula,sources});
const config={sets:['A','B','C','D'],objects:['x','y'],rules:[...BASIC_RULES,'union'],givens:['A ⊆ C','B ⊆ C','x ∈ A ∪ B'],goal:'x ∈ C'};
const branches=[
 step('union','(x ∈ A) ∨ (x ∈ B)','G3'),
 step('assume','x ∈ A'),
 step('subset-use','x ∈ C','G1','S2'),
 step('case-close','x ∈ C','S2','S3'),
 step('assume','x ∈ B'),
 step('subset-use','x ∈ C','G2','S5'),
 step('case-close','x ∈ C','S5','S6'),
];

test('direct cases keep the common conclusion in each branch and after unification',()=>{
 const before=checkSetProof(config,branches);
 assert.equal(before.ok,true,before.error?.message);
 assert.equal(before.reached,false,'two branch conclusions alone do not establish an unconditional fact');
 assert.deepEqual(before.rows.filter(r=>r.caseBranch).map(r=>show(r.formula)),['x ∈ C','x ∈ C']);
 for(const refs of [['S1','S4','S7'],['S7','S1','S4']]){
  const result=checkSetProof(config,[...branches,step('cases','x ∈ C',...refs)]);
  assert.equal(result.reached,true,result.error?.message);
  assert.equal(result.rows.at(-1).caseBranch,null);
  assert.ok(setStepHints(config,branches,'cases',refs).includes('x ∈ C'));
 }
 assert.ok(setStepHints(config,branches.slice(0,3),'case-close',['S2','S3']).includes('x ∈ C'));
});

test('branch certificates cannot escape through ordinary rules, R or goal matching',()=>{
 for(const extra of [
  step('or-in','(x ∈ C) ∨ (x ∈ D)','S4'),
  step('or-in','(x ∈ C) ∨ (x ∈ D)','R'),
  {kind:'match-goal',rule:'eq:double',formula:'x ∈ C',sources:['S4']},
  step('assume','x ∈ D'),
 ]){
  const steps=[...branches.slice(0,4),extra];
  if(extra.rule==='assume')steps.push(step('conditional','(x ∈ D) → (x ∈ C)','S5','S4'));
  const result=checkSetProof(config,steps);
  assert.equal(result.ok,false);
  assert.match(result.error.message,/מקרה אחד|המטרה/);
 }
 const scoped={...config,givens:['A ⊆ C'],goal:'A ⊆ C'};
 const result=checkSetProof(scoped,[
  {kind:'let',rule:'open-forall',assumption:'x ∈ A',formula:'x ∈ C',sources:[]},
  step('assume','x ∈ B'),step('subset-use','x ∈ C','G1','S1'),step('case-close','x ∈ C','S2','S3'),
  step('close-forall','∀x ∈ A (x ∈ C)','S1','S4'),
 ]);
 assert.equal(result.ok,false);assert.match(result.error.message,/מקרה אחד/);
});

test('incomplete, mismatched and nonexhaustive branches are rejected at the transition',()=>{
 for(const [steps,index]of [
  [[...branches.slice(0,3),step('case-close','(x ∈ A) → (x ∈ C)','S2','S3')],3],
  [[...branches,step('cases','(x ∈ A) → (x ∈ C)','S1','S4','S7')],7],
  [[...branches,step('cases','x ∈ C','S4','S7')],7],
  [[...branches,step('cases','x ∈ C','S1','S4','S4')],7],
  [[...branches.slice(0,3),step('case-close','x ∈ C','S1','S3')],3],
  [[...branches.slice(0,3),step('assume','x ∈ D'),step('case-close','x ∈ C','S2','S3')],4],
 ]){
  const result=checkSetProof(config,steps);assert.equal(result.ok,false);assert.equal(result.error.index,index);
 }
 const mismatch=[...branches.slice(0,4),step('assume','x ∈ B'),step('case-close','x ∈ B','S5','S5'),step('cases','x ∈ C','S1','S4','S6')];
 assert.match(checkSetProof(config,mismatch).error.message,/המסקנה המשותפת/);
});

test('nested cases respect their outer assumption and cannot be reused after it closes',()=>{
 const nestedConfig={...config,givens:['A ⊆ C','B ⊆ C'],goal:'(x ∈ A ∪ B) → (x ∈ C)'};
 const nested=[step('assume','x ∈ A ∪ B'),
  step('union','(x ∈ A) ∨ (x ∈ B)','S1'),
  step('assume','x ∈ A'),step('subset-use','x ∈ C','G1','S3'),step('case-close','x ∈ C','S3','S4'),
  step('assume','x ∈ B'),step('subset-use','x ∈ C','G2','S6'),step('case-close','x ∈ C','S6','S7'),
  step('cases','x ∈ C','S2','S5','S8'),step('conditional','(x ∈ A ∪ B) → (x ∈ C)','S1','S9')];
 assert.equal(checkSetProof(nestedConfig,nested).reached,true);
 const reused=checkSetProof(nestedConfig,[...nested,step('cases','x ∈ C','S2','S5','S8')]);
 assert.equal(reused.ok,false);assert.match(reused.error.message,/ענף שנסגר/);
});

test('complementary direct cases and legacy implication-based cases remain valid',()=>{
 const cfg={...config,givens:['(x ∈ A) → (x ∈ C)','(x ∉ A) → (x ∈ C)']};
 assert.equal(checkSetProof(cfg,[step('cases','x ∈ C','G1','G2')]).reached,true);
 const steps=[step('assume','x ∈ A'),step('mp','x ∈ C','G1','S1'),step('case-close','x ∈ C','S1','S2'),step('assume','x ∉ A'),step('mp','x ∈ C','G2','S4'),step('case-close','x ∈ C','S4','S5'),step('cases','x ∈ C','S3','S6')];
 assert.equal(checkSetProof(cfg,steps).reached,true);
});

test('one-source restricted universal instantiation yields only an implication',()=>{
 const cfg={...config,givens:['∀y ∈ A (y ∈ C)']};
 const formula='(x ∈ A) → (x ∈ C)';
 assert.equal(checkSetProof(cfg,[step('forall-use',formula,'G1')]).ok,true);
 assert.ok(setStepHints(cfg,[],'forall-use',['G1']).some(s=>s.includes('→')));
 for(const wrong of ['x ∈ C','(x ∈ C) → (x ∈ A)','(x ∈ B) → (x ∈ C)','(x ∈ A) → (y ∈ C)'])assert.equal(checkSetProof(cfg,[step('forall-use',wrong,'G1')]).ok,false,wrong);
 const capture={...cfg,givens:['∀x ∈ A (∀y ∈ B ((x ∈ C) → (y ∈ C)))']};
 assert.equal(checkSetProof(capture,[step('forall-use','(y ∈ A) → (∀y ∈ B ((y ∈ C) → (y ∈ C)))','G1')]).ok,false);
});
