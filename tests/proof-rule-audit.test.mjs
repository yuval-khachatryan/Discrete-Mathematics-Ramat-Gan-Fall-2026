import test from 'node:test';
import assert from 'node:assert/strict';
import {checkDeduction,deductionSourceChoices} from '../games/shared/knight-deduction.js';
import {assignments,evaluate} from '../games/shared/logic.js';
import {checkSetProof} from '../games/shared/set-proof-checker.js';
import {SET_PROOFS} from '../games/shared/set-proof-exercises.js';
import {getSetProofVariants} from '../games/shared/set-proof-models.js';
import {METHOD_EXERCISES} from '../games/shared/method-exercises.js';
import {KNIGHT_PROOFS} from '../games/shared/knight-workshop-data.js';
const step=(formula,rule,...refs)=>({formula,rule,refs});
const setStep=(formula,rule,...sources)=>({formula,rule,sources});
const premises=['A -> C','!A -> C'];
const branches=[step('A','assume'),step('C','mp',1,3),step('C','case-close',3,4),step('!A','assume'),step('C','mp',2,6),step('C','case-close',6,7)];
const logic=(steps,givens=premises,target='C')=>checkDeduction(givens,steps,['A','B','C','D'],target);

test('case conclusions are C, and C becomes unconditional only after unification',()=>{
 const before=logic(branches);assert.ok(before.ok);assert.equal(before.complete,false);
 assert.deepEqual(before.lines.filter(l=>l.caseBranch).map(l=>l.formula),['C','C']);
 for(const refs of [[5,8],[8,5]]){
  const result=logic([...branches,step('C','cases',...refs)]);
  assert.ok(result.ok&&result.complete);assert.equal(result.lines.at(-1).formula,'C');assert.equal(result.lines.at(-1).caseBranch,null);
 }
});

test('closed case conclusions cannot leak into copy, modus ponens, truth tables or sibling cases',()=>{
 for(const bad of [step('C','copy',5),step('C','table',5),step('C & C','and-in',5,8)]){
  const result=logic([...branches,bad]);assert.equal(result.ok,false);assert.match(result.results.at(-1).message,/מקרה/);
 }
 const sibling=logic([...branches.slice(0,3),step('!A','assume'),step('C','copy',5)]);
 assert.equal(sibling.ok,false);
 const choices=rule=>deductionSourceChoices(logic(branches).lines,9,rule).map(l=>l.number);
 assert.ok(!choices('mp').includes(5));assert.ok(!choices('mp').includes(8));
 assert.ok(choices('cases').includes(5));assert.ok(choices('cases').includes(8));
});

test('case closure and unification reject changed conclusions and nonexhaustive assumptions at the exact step',()=>{
 const wrongClose=logic([...branches.slice(0,2),step('A -> C','case-close',3,4)]);
 assert.equal(wrongClose.ok,false);assert.equal(wrongClose.results.length,3);assert.equal(wrongClose.complete,false);
 for(const claim of ['A','A -> C','D']){
  const wrong=logic([...branches,step(claim,'cases',5,8)]);
  assert.equal(wrong.ok,false);assert.equal(wrong.results.length,7);assert.equal(wrong.lines.length,8);
 }
 const nonexhaustive=[step('A','assume'),step('C','mp',1,3),step('C','case-close',3,4),step('B','assume'),step('C','mp',2,6),step('C','case-close',6,7),step('C','cases',5,8)];
 assert.equal(logic(nonexhaustive,['A -> C','B -> C']).ok,false);
 const different=[step('A','assume'),step('C','mp',1,3),step('C','case-close',3,4),step('!A','assume'),step('D','mp',2,6),step('D','case-close',6,7),step('C','cases',5,8)];
 assert.equal(logic(different,['A -> C','!A -> D']).ok,false);
});

test('nested case conclusions retain outer assumptions and cannot discharge them by themselves',()=>{
 const steps=[step('B','assume'),step('A','assume'),step('B','copy',1),step('B','case-close',2,3),step('!A','assume'),step('B','copy',1),step('B','case-close',5,6),step('B','cases',4,7)];
 const state=logic(steps,[],'B');assert.ok(state.ok);assert.equal(state.complete,false);assert.deepEqual(state.open,[1]);
 assert.equal(logic([...steps,step('B -> B','conditional',1,8)],[],'B -> B').complete,true);
 assert.equal(logic([...steps.slice(0,7),step('B -> B','conditional',1,7)],[],'B -> B').ok,false);
});

test('already proved implications still unify directly without opening cases',()=>{
 const result=logic([step('C','cases',1,2)]);assert.ok(result.ok&&result.complete);
 const identity=logic([step('A','assume'),step('A -> A','conditional',1,1)],[],'A -> A');assert.ok(identity.complete);
});

test('every logic model line is valid under exactly its remaining assumptions',()=>{
 const models=[...Object.values(METHOD_EXERCISES).map(e=>({premises:e.premises.map(p=>p.formula),steps:e.solution,allowed:e.atoms.map(a=>a.id),target:e.goal.formula})),...Object.values(KNIGHT_PROOFS).map(e=>({premises:e.premises,steps:e.model,allowed:['A','B'],target:'F'}))];
 for(const model of models){
  const state=checkDeduction(model.premises,model.steps,model.allowed,model.target);assert.ok(state.ok);
  for(const line of state.lines){
   const assumptions=line.scope.map(n=>state.lines.find(l=>l.number===n).tree);
   if(line.caseBranch)assumptions.push(line.caseBranch.assumption);
   for(const env of assignments(model.allowed))if([...model.premises,...assumptions].every(f=>evaluate(f,env)))assert.equal(evaluate(line.tree,env),true,JSON.stringify({line:line.formula,env}));
  }
 }
});

test('equality substitution cannot capture a free variable under a quantifier',()=>{
 const config={sets:['A','B'],objects:['x'],rules:['equal-use'],givens:['A = {x}','∀x ∈ B (A ∈ B)'],goal:'∀x ∈ B ({x} ∈ B)'};
 // Countermodel: free x=0, A={0}, B={{0}}. The premises hold; {{0}} is not in B.
 const bad=checkSetProof(config,[setStep(config.goal,'equal-use','G1','G2')]);assert.equal(bad.ok,false);assert.equal(bad.error.index,0);
 const safe={...config,givens:['A = {x}','∀y ∈ B (A ∈ B)'],goal:'∀y ∈ B ({x} ∈ B)'};
 const good=checkSetProof(safe,[setStep(safe.goal,'equal-use','G1','G2')]);assert.ok(good.ok&&good.reached);
 const reverse={...config,givens:['{x} = A','∀x ∈ B ({x} ∈ B)'],goal:'∀x ∈ B (A ∈ B)'};
 assert.equal(checkSetProof(reverse,[setStep(reverse.goal,'equal-use','G1','G2')]).ok,false);
});

test('the ambient universe rule does not confuse a subset with an element of the universe',()=>{
 const config={sets:['A','B','U'],objects:['x'],universe:'U',rules:['universe-member'],givens:['A ∈ P(B)'],goal:'A ∈ U'};
 // U={0}, B={0}, A=empty set makes the premise true and conclusion false.
 assert.equal(checkSetProof(config,[setStep(config.goal,'universe-member','G1')]).ok,false);
 const good={...config,givens:['x ∈ B'],goal:'x ∈ U'};
 assert.ok(checkSetProof(good,[setStep(good.goal,'universe-member','G1')]).reached);
});

test('all displayed set proof alternatives are complete using only each exercise’s available rules',()=>{
 let variants=0;
 for(const [id,exercise]of Object.entries(SET_PROOFS))for(const method of ['inclusions','equivalence']){
  const configs=method==='equivalence'?exercise.equivalence:exercise.parts;
  if(!configs)continue;
  for(const variant of getSetProofVariants(id,method)){
   variants++;assert.equal(variant.models.length,configs.length);
   variant.models.forEach((steps,i)=>{
    const result=checkSetProof(configs[i],steps);assert.ok(result.ok&&result.reached,`${id}/${variant.id}: ${result.error?.message}`);
    for(const row of steps)assert.ok(configs[i].rules.includes(row.rule)||row.rule==='goal-chain',`${id}: ${row.rule}`);
   });
  }
 }
 assert.ok(variants>=30);
});
