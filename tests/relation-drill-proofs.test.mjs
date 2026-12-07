import test from 'node:test';
import assert from 'node:assert/strict';
import {RELATION_DRILL_PROOFS as P,RELATION_DRILL_MODELS as M} from '../games/shared/relation-drill-proofs.js';
import {checkSetProof,BASIC_RULES,checkLocal} from '../games/shared/set-proof-checker.js';
import {parseStatement as parse,validateTypes} from '../games/shared/set-proof-syntax.js';
import {createSetProofWorkspace} from '../games/shared/set-proof-workspace.js';
import {expandSetProofModel} from '../games/shared/set-proof-model-expand.js';

test('equivalence intersection can be completed in the editable workspace in different property orders',()=>{
 const id='drill-equivalence-intersection',exercise=P[id],config=createSetProofWorkspace(exercise,id);
 for(const order of [[0,1,2,3],[3,2,1,0]]){
  const steps=[],conclusions=new Map();
  const emit=step=>{
   steps.push(step);const state=checkSetProof(config,steps);
   assert.equal(state.ok,true,`${step.rule}: ${state.error?.message}`);
   return state.rows.at(-1).id;
  };
  for(const index of order){
   const part=exercise.parts[index],expanded=expandSetProofModel(part,M[id][index]);
   emit({rule:'choose-goal',formula:part.goal,sources:[]});
   const refs=new Map(part.givens.map((g,i)=>['G'+(i+1),'G'+(config.givens.indexOf(g)+1)]));
   let s=0,r=0,last;
   for(const step of expanded.steps){
    last=emit({...step,sources:(step.sources||[]).map(id=>refs.get(id)||id)});
    refs.set(step.kind==='restate-goal'?'R'+(++r):'S'+(++s),last);
   }
   conclusions.set(index,emit({rule:'close-goal',formula:part.goal,sources:[last]}));
  }
  let formula=exercise.parts[0].goal,source=conclusions.get(0);
  for(let i=1;i<4;i++){
   formula=`(${formula}) ∧ (${exercise.parts[i].goal})`;
   source=emit({rule:'and-in',formula,sources:[source,conclusions.get(i)]});
  }
  assert.equal(checkSetProof(config,steps).reached,true);
 }
 const symmetry=exercise.parts[2];
 const missingSymmetry={...symmetry,givens:[symmetry.givens[0],symmetry.givens[1],exercise.parts[1].givens[2]]};
 assert.equal(checkSetProof(missingSymmetry,M[id][2]).ok,false,'Reflexivity of S cannot replace its symmetry');
});

test('all additional relation proof models justify and close their quantified goals',()=>{
 assert.equal(Object.keys(P).length,14);
 for(const[id,e]of Object.entries(P))for(let i=0;i<e.parts.length;i++){
  const result=checkSetProof(e.parts[i],M[id][i]);
  assert.ok(result.ok&&result.reached,`${id}/${i}: ${result.error?.message}`);
 }
});
test('equality accepts elements and pairs without treating them as sets in containment',()=>{
 const c={sets:['A','B','R'],objects:['a','b','c'],rules:BASIC_RULES};
 for(const text of ['a = b','(a,b) = (b,a)','A = B','a = A','∀x ∈ A (∀y ∈ A (((x,y) ∈ R) → (x = y)))'])assert.doesNotThrow(()=>validateTypes(parse(text),c),text);
 for(const text of ['a ⊆ b','a ∩ b = A','a ∈ b'])assert.throws(()=>validateTypes(parse(text),c),text);
 const result=checkSetProof({...c,givens:['a = b','a ∈ A'],goal:'b ∈ A'},[{rule:'equal-use',formula:'b ∈ A',sources:['G1','G2']}]);
 assert.ok(result.ok&&result.reached);
 assert.equal(checkLocal('equal-use',[parse('a = b'),parse('∀b ∈ A (b ∈ B)')],parse('∀b ∈ A (a ∈ B)'),c),false,'no capture of a bound variable');
 assert.equal(checkLocal('double-inclusion',[parse('a = b'),parse('b = c')],parse('a = c'),c),false,'set equality rule still needs two set inclusions');
});
test('antisymmetry proof needs the defined antisymmetry implication',()=>{
 const c=P['drill-antisymmetric-intersection'].parts[0];
 const result=checkSetProof({...c,givens:['∀x ∈ A (∀y ∈ A (((x,y) ∈ R) → ((y,x) ∈ R)))']},M['drill-antisymmetric-intersection'][0]);
 assert.equal(result.ok,false,'symmetry must not justify equality of the two elements');
});

import {readFileSync} from 'node:fs';
import {checkRelationAnswer,relationViolation} from '../games/shared/relation-workshop.js';
const source=readFileSync(new URL('../03-relations.qmd',import.meta.url),'utf8');
const values=id=>source.slice(source.indexOf('{#'+id+' .thmqst}')).split(/\n:+ \{[^\n]*\.thmqst/)[0].matchAll(/data-answer="([^"]*)"/g);
const roster=pairs=>'{'+pairs.map(p=>'('+p.join(',')+')').join(',')+'}';
const pairs=(A,B,condition)=>A.flatMap(a=>B.filter(b=>condition(a,b)).map(b=>[a,b]));
test('new finite relation answers match the stated arithmetic definitions',()=>{
 const expected={
  'drill-relation-less-roster':pairs([0,1,2,3],[1,2,4],(a,b)=>a<b),
  'drill-relation-odd-roster':pairs([1,2,3],[2,4,5],(a,b)=>(a+b)%2===1),
  'drill-on-set-less-equal':pairs([-2,0,3,5],[-2,0,3,5],(a,b)=>a<=b),
  'drill-on-set-sum-six':pairs([0,1,2,3,4,5,6],[0,1,2,3,4,5,6],(a,b)=>a+b===6),
  'drill-order-divisibility':pairs([1,2,3,6,9,18],[1,2,3,6,9,18],(a,b)=>b%a===0),
 };
 for(const[id,ps]of Object.entries(expected))assert.ok(checkRelationAnswer('set',[...values(id)][0][1],roster(ps)).ok,id);
});
test('new property classification answers agree with quantified checks',()=>{
 for(const[id,R]of [
  ['drill-properties-four',[[1,1],[2,2],[3,3],[4,4],[1,2],[2,3],[1,3]]],
  ['drill-properties-path',[[1,2],[2,1],[2,3],[3,2]]],
 ]){
  const text=source.slice(source.indexOf('{#'+id+' .thmqst}')).split(/\n:+ \{[^\n]*\.thmqst/)[0];
  const supplied=[...text.matchAll(/data-correct="(true|false)"/g)].map(m=>m[1]==='true');
  const actual=['reflexive','symmetric','transitive','antisymmetric'].map(p=>relationViolation(['1','2','3','4'],R.map(pair=>pair.map(String)),p)===null);
  assert.deepEqual(supplied,actual,id);
 }
});
