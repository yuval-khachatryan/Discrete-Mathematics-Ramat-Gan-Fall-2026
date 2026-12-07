import test from 'node:test';
import assert from 'node:assert/strict';
import {BASIC_RULES, checkSetEquivalence, checkSetProof} from '../games/shared/set-proof-checker.js';
import {parseStatement} from '../games/shared/set-proof-syntax.js';
import {SET_PROOFS} from '../games/shared/set-proof-exercises.js';
import {getSetProofVariants} from '../games/shared/set-proof-models.js';
import {expandSetProofModel} from '../games/shared/set-proof-model-expand.js';

const step=(rule,formula,...sources)=>({rule,formula,sources});
const config={sets:['A','B','C'],objects:['x'],rules:BASIC_RULES,
  givens:['A ⊆ B','x ∈ C'],goal:'∀x ∈ A ((x ∈ B) ∧ (x ∈ C))'};

test('quantified goal rewrites cannot capture a free parameter during alpha-renaming',()=>{
  // Countermodel: A=B={0,1}, C={0}, and the free parameter x=0.
  // The original universal assertion is false; the proposed rewrite is true.
  const bad='∀y ∈ A ((y ∈ B) ∧ ¬¬(x ∈ C))';
  for(const [before,after] of [[config.goal,bad],[bad,config.goal]]){
    assert.equal(checkSetEquivalence('eq:double',parseStatement(before),parseStatement(after),config),false,
      'Changing a bound name must not bind or unbind the free parameter x');
  }
  assert.equal(checkSetProof(config,[{kind:'restate-goal',rule:'eq:double',formula:bad,sources:[]}]).ok,false);
});

test('a goal chain cannot certify a false universal claim after variable capture',()=>{
  const bad='∀y ∈ A ((y ∈ B) ∧ ¬¬(x ∈ C))';
  const proof=[
    {kind:'restate-goal',rule:'eq:double',formula:bad,sources:[]},
    {kind:'let',rule:'open-forall',assumption:'y ∈ A',formula:'(y ∈ B) ∧ ¬¬(x ∈ C)',sources:[]},
    step('subset-use','y ∈ B','G1','S1'),
    step('eq:double','¬¬(x ∈ C)','G2'),
    step('and-in','(y ∈ B) ∧ ¬¬(x ∈ C)','S2','S3'),
    step('close-forall',bad,'S1','S4'),
    {kind:'match-goal',target:'R',rule:'goal-chain',formula:config.goal,sources:['S5']},
  ];
  const result=checkSetProof(config,proof);
  assert.equal(result.ok,false);
  assert.equal(result.reached,false);
  assert.equal(result.error.index,0,'Reject the faulty transition at the attempted goal rewrite');
});

test('capture-free quantified rewrites retain free parameters and allow fresh bound names',()=>{
  const before='∀x ∈ A ((x ∈ B) ∧ (x ∈ C))';
  const after='∀y ∈ A ((y ∈ B) ∧ ¬¬(y ∈ C))';
  assert.equal(checkSetEquivalence('eq:double',parseStatement(before),parseStatement(after),config),true);
  const parameterBefore='∀y ∈ A ((y ∈ B) ∧ (x ∈ C))';
  const parameterAfter='∀z ∈ A ((z ∈ B) ∧ ¬¬(x ∈ C))';
  assert.equal(checkSetEquivalence('eq:double',parseStatement(parameterBefore),parseStatement(parameterAfter),config),true);
});

test('goal reformulations and deductions can be interleaved without making R a premise',()=>{
  const c={...config,rules:[...BASIC_RULES,'intersection','union'],givens:['A ⊆ B','A ⊆ C'],goal:'A ⊆ B ∩ C'};
  const steps=[
    {kind:'restate-goal',rule:'subset-definition',formula:'∀x ∈ A (x ∈ B ∩ C)',sources:[]},
    {kind:'let',rule:'open-forall',assumption:'x ∈ A',formula:'x ∈ B ∩ C',sources:[]},
    step('subset-use','x ∈ B','G1','S1'),
    {kind:'restate-goal',rule:'intersection',formula:'(x ∈ B) ∧ (x ∈ C)',sources:[]},
    step('subset-use','x ∈ C','G2','S1'),
    step('and-in','(x ∈ B) ∧ (x ∈ C)','S2','S3'),
    step('close-forall','∀x ∈ A (x ∈ B ∩ C)','S1','S4'),
    {kind:'match-goal',target:'R',rule:'goal-chain',formula:c.goal,sources:['S5']},
  ];
  const result=checkSetProof(c,steps);
  assert.equal(result.ok,true,result.error?.message);
  assert.equal(result.reached,true);
  assert.equal(checkSetProof(c,[...steps.slice(0,4),step('and-out','x ∈ C','R2')]).ok,false);
});

test('conjunction elimination can extract a compound immediate conjunct',()=>{
 const c={...config,givens:['((x ∈ A) ∧ (x ∈ B)) ∧ (x ∈ C)'],goal:'(x ∈ A) ∧ (x ∈ B)'};
 assert.equal(checkSetProof(c,[step('and-out',c.goal,'G1')]).reached,true);
});

test('every displayed model can separate definitions from logical inference without changing its conclusion',()=>{
 let models=0;
 for(const [id,exercise] of Object.entries(SET_PROOFS))for(const method of ['inclusions','equivalence']){
  for(const variant of getSetProofVariants(id,method))for(const [i,steps] of variant.models.entries()){
   const sourceConfig=(method==='equivalence'?exercise.equivalence:exercise.parts)[i];
   const expanded=expandSetProofModel(sourceConfig,steps);
   const result=checkSetProof(expanded.config,expanded.steps);
   assert.equal(result.ok,true,`${id}/${variant.id}/${i}: ${result.error?.message}`);
   assert.equal(result.reached,true,`${id}/${variant.id}/${i}`);
   for(const row of result.rows){
    if(row.given||row.fixed||row.goalOnly||!expanded.config.explicitDefinitions.includes(row.rule))continue;
    assert.equal(row.sources.length,1,`${id}: a definition does not combine distinct facts`);
    const source=result.rows.find(s=>s.id===row.sources[0]);
    assert.equal(checkSetEquivalence(row.rule,source.formula,row.formula,expanded.config),true,
      `${id}: a definition step preserves the complete membership condition`);
   }
   models++;
  }
 }
 assert.ok(models>=79,'Cover every existing example-solution part');
});

test('the union target model explicitly unfolds the goal, extracts a conjunct and introduces a disjunction',()=>{
 const exercise=SET_PROOFS['hw-union'];
 const model=getSetProofVariants('hw-union')[0].models[0];
 const expanded=expandSetProofModel(exercise.parts[0],model);
 const rules=expanded.steps.map(s=>s.rule);
 assert.deepEqual(rules.slice(0,6),['subset-definition','open-forall','intersection','and-out','or-in','union']);
 const result=checkSetProof(expanded.config,expanded.steps);
 assert.equal(result.reached,true);
 assert.equal(result.rows.find(r=>r.goalOnly).id,'R1');
 assert.equal(result.rows.find(r=>r.rule==='open-forall').id,'S1');
});

test('a chosen conjunction subgoal closes only after proof and cannot leak its intermediate rows',()=>{
 const c={...config,rules:[...BASIC_RULES,'intersection','choose-goal','close-goal'],explicitSteps:true,
  explicitDefinitions:['intersection'],givens:['x ∈ A','x ∈ B','x ∈ C'],goal:'(x ∈ A ∩ B) ∧ (x ∈ C)'};
 const prefix=[step('choose-goal','x ∈ A ∩ B'),
  {kind:'restate-goal',rule:'intersection',formula:'(x ∈ A) ∧ (x ∈ B)',sources:[]},
  step('and-in','(x ∈ A) ∧ (x ∈ B)','G1','G2'),
  step('close-goal','x ∈ A ∩ B','S2')];
 assert.equal(checkSetProof(c,[prefix[0],step('close-goal','x ∈ A ∩ B','S1')]).ok,false,'Choosing a goal is not proving it');
 assert.equal(checkSetProof(c,[...prefix,step('and-out','x ∈ A','S2')]).ok,false,'Closed subgoal facts must be cited through the proved child');
 const state=checkSetProof(c,prefix);
 assert.equal(state.ok,true,state.error?.message);
 assert.equal(state.currentGoal.changes.length,0,'Subgoal reformulation does not mutate the parent goal');
 assert.equal(checkSetProof(c,[...prefix,step('and-in',c.goal,'S3','G3')]).reached,true);
});

test('opening an implication from R creates only its antecedent as a scoped fact',()=>{
 const c={...config,rules:[...BASIC_RULES,'intersection','open-implication'],explicitSteps:true,
  explicitDefinitions:['intersection'],givens:['x ∈ B'],goal:'(x ∈ A) → (x ∈ A ∩ B)'};
 const prefix=[step('open-implication',c.goal),
  {kind:'restate-goal',rule:'intersection',formula:'(x ∈ A) ∧ (x ∈ B)',sources:[]},
  step('and-in','(x ∈ A) ∧ (x ∈ B)','S1','G1'),
  step('conditional',c.goal,'S1','S2')];
 const state=checkSetProof(c,prefix);
 assert.equal(state.ok,true,state.error?.message);assert.equal(state.reached,true);
 assert.equal(state.rootGoal.changes.length,0,'The equivalent local consequent never replaces the root implication');
 assert.equal(checkSetProof(c,[...prefix,step('and-in','(x ∈ A) ∧ (x ∈ B)','S1','G1')]).ok,false);
 assert.equal(checkSetProof(c,[prefix[0],step('conditional',c.goal,'S1','S1')]).ok,false,'An unproved consequent cannot discharge the implication');
});

test('goal changes inside an arbitrary case do not change the goal in its sibling case',()=>{
 const c={...config,rules:[...BASIC_RULES,'intersection'],explicitSteps:true,
  explicitDefinitions:['intersection'],givens:['x ∈ A','x ∈ B'],goal:'x ∈ A ∩ B'};
 const first=[step('assume','x ∈ C'),
  {kind:'restate-goal',rule:'intersection',formula:'(x ∈ A) ∧ (x ∈ B)',sources:[]},
  step('and-in','(x ∈ A) ∧ (x ∈ B)','G1','G2'),
  {kind:'match-goal',target:'current',rule:'goal-chain',formula:c.goal,sources:['S2']},
  step('case-close',c.goal,'S1','S3')];
 const state=checkSetProof(c,first);
 assert.equal(state.ok,true,state.error?.message);assert.equal(state.reached,false);
 assert.equal(state.rootGoal.changes.length,0);
 assert.equal(checkSetProof(c,[...first,step('assume','x ∉ C'),
  {kind:'match-goal',target:'current',rule:'goal-chain',formula:c.goal,sources:['S2']}]).ok,false,
  'A sibling case cannot cite facts from the closed first case');
 const full=[...first,step('assume','x ∉ C'),step('and-in','(x ∈ A) ∧ (x ∈ B)','G1','G2'),
  step('intersection',c.goal,'S6'),step('case-close',c.goal,'S5','S7'),step('cases',c.goal,'S4','S8')];
 const result=checkSetProof(c,full);assert.equal(result.ok,true,result.error?.message);assert.equal(result.reached,true);
});

test('opening a restricted quantifier preserves free parameters in its domain',()=>{
 const c={...config,givens:[],goal:'∀x ∈ {x} (x ∈ A)'};
 const unsafe='∀x ((x ∈ {x}) → (x ∈ A))';
 const safe='∀y ((y ∈ {x}) → (y ∈ A))';
 // In the restricted formula the x in {x} is a free parameter. With free
 // x=0, A={0}, and ambient domain {0,1}, the unsafe rewrite changes truth.
 assert.equal(checkSetEquivalence('restricted-forall',parseStatement(c.goal),parseStatement(unsafe),c),false);
 assert.equal(checkSetEquivalence('restricted-forall',parseStatement(c.goal),parseStatement(safe),c),true);
 assert.equal(checkSetEquivalence('restricted-forall',parseStatement(safe),parseStatement(c.goal),c),true);
});
