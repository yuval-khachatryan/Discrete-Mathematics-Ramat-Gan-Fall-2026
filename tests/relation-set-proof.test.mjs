import test from 'node:test';
import assert from 'node:assert/strict';
import {SET_PROOFS} from '../games/shared/set-proof-exercises.js';
import {MODELS} from '../games/shared/set-proof-models.js';
import {
 parseStatement as parse,show,validateTypes,equivalentShape,expandSubset,
 substituteName,substituteBinder,isPairDomain,
} from '../games/shared/set-proof-syntax.js';
import {
 BASIC_RULES,checkLocal,checkSetEquivalence,checkSetProof,setEquivalenceHints,
} from '../games/shared/set-proof-checker.js';

const config={sets:['A','B','R','S','C'],objects:['x'],givens:['R ⊆ A × B','S ⊆ A × B'],goal:'R ∩ S ⊆ A × B',rules:[...BASIC_RULES,'intersection','union','difference','symmetric','product'],pairVariable:'(a,b)'};

test('relation closure models prove product membership without a component detour',()=>{
 for(const id of ['relation-union','relation-intersection','relation-difference','relation-complement','relation-symmetric-difference']){
  const config=SET_PROOFS[id].parts[0],steps=MODELS[id][0],result=checkSetProof(config,steps);
  assert.ok(result.ok&&result.reached,id+': '+result.error?.message);
  assert.equal(steps[0].variable,'x');
  assert.ok(!steps.some(step=>step.rule==='product'));
  for(const row of result.rows.filter(row=>row.rule==='case-close'||row.rule==='cases'))assert.equal(show(row.formula),'x ∈ A × B');
 }
 const config=SET_PROOFS['relation-union'].parts[0],steps=MODELS['relation-union'][0];
 const result=checkSetProof(config,steps);
 assert.deepEqual(result.rows.filter(row=>row.rule==='case-close'||row.rule==='cases').map(row=>show(row.formula)),Array(3).fill('x ∈ A × B'));
 // Knowing only R is contained in the product cannot justify the S branch.
 const missingS={...config,givens:[config.givens[0]]};
 assert.equal(checkSetProof(missingS,steps).ok,false);
});
const pairProof=[
 {kind:'restate-goal',rule:'subset-definition',formula:'∀(a,b) ∈ R ∩ S ((a,b) ∈ A × B)'},
 {kind:'restate-goal',rule:'product',formula:'∀(a,b) ∈ R ∩ S ((a ∈ A) ∧ (b ∈ B))'},
 {kind:'let',rule:'open-forall',assumption:'(a,b) ∈ R ∩ S',formula:'(a ∈ A) ∧ (b ∈ B)'},
 {rule:'intersection',formula:'(a,b) ∈ R',sources:['S1']},
 {rule:'subset-use',formula:'(a,b) ∈ A × B',sources:['G1','S2']},
 {rule:'product',formula:'(a ∈ A) ∧ (b ∈ B)',sources:['S3']},
 {rule:'close-forall',formula:'∀(a,b) ∈ R ∩ S ((a ∈ A) ∧ (b ∈ B))',sources:['S1','S4']},
 {kind:'match-goal',target:'R',rule:'goal-chain',formula:config.goal,sources:['S5']},
];

test('ordered pairs and Cartesian products parse with distinct types and preserve order',()=>{
 for(const text of ['(a,b) ∈ A × B','∀(a,b) ∈ R ((a,b) ∈ A × B)','(a,b) ∈ (A ∪ C) × B','(a,b) ∈ A × B ∖ R','((a,b),x) ∈ (A × B) × C']){
  const ast=parse(text);assert.deepEqual(parse(show(ast)),ast);
 }
 assert.equal(parse('(a,b) ∈ A × B ∖ R').args[1].type,'difference');
 assert.equal(parse('(a,b) ∈ A × B ∖ R').args[1].args[0].type,'product');
 assert.deepEqual(parse('(a,b) \\in A \\times B'),parse('(a,b) ∈ A × B'));
 assert.equal(equivalentShape(parse('(a,b) ∈ R'),parse('(b,a) ∈ R')),false);
 assert.throws(()=>parse('(a,b,c) ∈ R'));
 assert.throws(()=>parse('∀(a,a) ∈ R (a ∈ A)'));
 assert.throws(()=>validateTypes(parse('(a,b) ⊆ A'),{...config,objects:['a','b']}));
 assert.throws(()=>validateTypes(parse('(a,b) ∈ A × x'),{...config,objects:['a','b','x']}));
});

test('product definition checks both corresponding components, in either direction',()=>{
 const membership=parse('(a,b) ∈ A × B'),conditions=parse('(a ∈ A) ∧ (b ∈ B)');
 assert.equal(checkLocal('product',[membership],conditions,config),true);
 assert.equal(checkLocal('product',[conditions],membership,config),true);
 assert.equal(checkLocal('product',[parse('a ∈ A'),parse('b ∈ B')],membership,config),true);
 assert.equal(checkLocal('product',[membership],parse('(a ∈ B) ∧ (b ∈ A)'),config),false);
 assert.equal(checkLocal('product',[parse('a ∈ A')],membership,config),false);
 assert.equal(checkSetEquivalence('product',membership,parse('a ∈ A'),config),false);
 assert.equal(checkSetEquivalence('product',membership,conditions,config),true);
 // The name x has not been decomposed into components a and b.
 assert.equal(checkLocal('product',[parse('x ∈ A × B')],conditions,config),false);
});

test('pair quantifiers cover all members only when the domain is known to contain pairs',()=>{
 for(const domain of ['R','R ∪ S','R ∩ C','R ∖ C','R △ S','A × B','(A × B) ∖ R']){
  const inclusion=parse(`${domain} ⊆ A × B`),expanded=expandSubset(inclusion,'(a,b)');
  assert.equal(isPairDomain(inclusion.args[0],config),true,domain);
  assert.equal(checkSetEquivalence('subset-definition',inclusion,expanded,config),true,domain);
 }
 for(const domain of ['C','R ∪ C','C ∖ R','R △ C']){
  const inclusion=parse(`${domain} ⊆ A × B`),expanded=expandSubset(inclusion,'(a,b)');
  assert.equal(checkSetEquivalence('subset-definition',inclusion,expanded,config),false,domain);
  assert.equal(checkLocal('subset-definition',[expanded],inclusion,config),false,domain);
 }
 const unknown={...config,givens:[],goal:'C ⊆ A × B'};
 const attempt=checkSetProof(unknown,[{kind:'let',rule:'open-forall',assumption:'(a,b) ∈ C',formula:'(a,b) ∈ A × B'}]);
 assert.equal(attempt.ok,false);
 assert.match(attempt.error.message,/זוג סדור/);
 assert.equal(isPairDomain(parse('x ∈ R').args[1],{givens:['R ⊆ S','S ⊆ R']}),false);
});

test('pair quantifiers have capture-safe simultaneous substitution and alpha equivalence',()=>{
 const original=parse('∀(a,b) ∈ R ((a ∈ A) ∧ (b ∈ B))');
 assert.equal(equivalentShape(original,parse('∀(u,v) ∈ R ((u ∈ A) ∧ (v ∈ B))')),true);
 assert.equal(equivalentShape(original,parse('∀(u,v) ∈ R ((v ∈ A) ∧ (u ∈ B))')),false);
 assert.deepEqual(substituteBinder(original.args[2],original.args[0],parse('(b,a) ∈ R').args[0]),parse('(b ∈ A) ∧ (a ∈ B)'));
 assert.throws(()=>substituteName(parse('∀u ∈ A (x ∈ B)'),'x',parse('(u,v) ∈ R').args[0]),/ערבוב משתנים/);
 assert.throws(()=>substituteName(parse('∀(u,v) ∈ R (x ∈ B)'),'x',parse('(v,a) ∈ R').args[0]),/ערבוב משתנים/);
 const facts=[original,parse('(x,y) ∈ R')];
 assert.equal(checkLocal('forall-use',facts,parse('(x ∈ A) ∧ (y ∈ B)'),config),true);
 assert.equal(checkLocal('forall-use',facts,parse('(y ∈ A) ∧ (x ∈ B)'),config),false);
});

test('a pair proof can repeatedly rewrite its goal and meet it using proved assumptions',()=>{
 const result=checkSetProof(config,pairProof);
 assert.equal(result.ok,true,result.error?.message);assert.equal(result.reached,true);
 assert.deepEqual(result.rootGoal.changes,['R1','R2']);
 assert.deepEqual(result.rows.find(r=>r.id==='S1').opens.variables,['a','b']);
 assert.deepEqual(result.rows.at(-1).goalLinks,['R1','R2']);
 const hint=setEquivalenceHints(parse(config.goal),'subset-definition',config);
 assert.ok(hint.some(text=>text.startsWith('∀(a, b)')));
 const incomplete=checkSetProof(config,pairProof.slice(0,2));
 assert.equal(incomplete.reached,false);assert.equal(incomplete.available.some(r=>r.goalOnly),false);
 const circular=checkSetProof(config,[...pairProof.slice(0,3),{rule:'product',formula:'(a,b) ∈ A × B',sources:['R2']}]);
 assert.equal(circular.ok,false);assert.match(circular.error.message,/לא טענה שהוכחה/);
});

test('pair witnesses retain eigenvariable and scope restrictions',()=>{
 const withFree={...config,objects:['x','a'],givens:[...config.givens,'a ∈ A']};
 assert.equal(checkSetProof(withFree,pairProof.slice(0,3)).ok,false);
 const leaked=checkSetProof(config,[...pairProof.slice(0,7),{rule:'product',formula:'(a,b) ∈ A × B',sources:['S4']}]);
 assert.equal(leaked.ok,false);
 const edited=pairProof.map(step=>({...step}));edited[4].formula='(b,a) ∈ A × B';
 assert.equal(checkSetProof(config,edited).ok,false);
 const wrongDomain=pairProof.map(step=>({...step}));wrongDomain[2].assumption='(a,b) ∈ R ∪ S';
 assert.equal(checkSetProof(config,wrongDomain).ok,false);
});

test('scalar membership proofs still work for products without pretending the element has named components',()=>{
 const scalar={...config,goal:'R ∖ S ⊆ A × B'};
 const steps=[
  {kind:'let',rule:'open-forall',assumption:'x ∈ R ∖ S',formula:'x ∈ A × B'},
  {rule:'difference',formula:'x ∈ R',sources:['S1']},
  {rule:'subset-use',formula:'x ∈ A × B',sources:['G1','S2']},
  {rule:'close-forall',formula:'∀x ∈ R ∖ S (x ∈ A × B)',sources:['S1','S3']},
  {rule:'subset-definition',formula:scalar.goal,sources:['S4']},
 ];
 const result=checkSetProof(scalar,steps);assert.equal(result.ok,true,result.error?.message);assert.equal(result.reached,true);
});
