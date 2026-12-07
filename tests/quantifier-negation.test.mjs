import test from 'node:test';
import assert from 'node:assert/strict';
import {checkQuantifierNegation as check,checkQuantifierWriting,checkQuantifierStatement} from '../games/shared/quantifier-negation.js';
test('both negations accept symbols, typed aliases, parentheses and bound-variable renaming',()=>{
 for(const s of ['∃x: ¬P(x)','exists x: not P(x)','(∃y: (¬(P(y))))','\\exists x \\colon \\neg P(x)'])assert.equal(check(s,'∀').ok,true,s);
 for(const s of ['∀x: ¬P(x)','forall y: !P(y)'])assert.equal(check(s,'∃').ok,true,s);
});
test('feedback distinguishes unchanged quantifier, domain, negation and free-variable mistakes',()=>{
 assert.match(check('∀x: ¬P(x)','∀').message,/מחליפים את הכמת/);
 assert.match(check('∃x ∈ U: ¬P(x)','∀').message,/התחום של P/);
 assert.match(check('∃x: P(x)','∀').message,/צריך גם לשלול/);
 assert.match(check('∃y: ¬P(x)','∀').message,/אותו משתנה/);
 assert.equal(check('¬(∀x: P(x))','∀').partial,true);
 assert.equal(check('¬∃x: P(x)','∃').partial,true);
 for(const s of ['', '∃x: ¬Q(x)','∃x: ¬¬P(x)','∃x: ¬P(x))','alert(1)','∃x: ¬P(x) garbage'])assert.equal(check(s,'∀').ok,false,s);
});

test('two-quantifier writing validates order, binding and negation',()=>{
 for(const answer of ['∀x: ∃y: L(x,y)','forall student: exists item: L(student,item)','(∀a: (∃b: L(a,b)))'])assert.ok(checkQuantifierWriting(answer,'menu').ok,answer);
 for(const answer of ['∃x: ∀y: ¬L(x,y)','exists a: forall b: not L(a,b)'])assert.ok(checkQuantifierWriting(answer,'menu-negation').ok,answer);
 for(const answer of ['∃y: ∀x: L(x,y)','∀x: ∃x: L(x,x)','∀x: ∃y: L(y,x)','∀x: ∃y: L(x,z)','∀x: ∃y: L(x)','∀x: ∃y: L(x,y,z)','∀x: ∃y: ¬L(x,y)'])assert.equal(checkQuantifierWriting(answer,'menu').ok,false,answer);
 assert.equal(checkQuantifierWriting('¬(∀x: ∃y: L(x,y))','menu-negation').partial,true);
 assert.equal(checkQuantifierWriting('∃x: ∀y: L(x,y)','menu-negation').ok,false);
 assert.equal(check('∃x: ¬P(x,y)','∀').ok,false);
});

import {checkQuantifierEvidence} from '../games/shared/quantifier-evidence.js';
test('written evidence accepts every valid witness and checks membership before the condition',()=>{
 for(const n of ['11','14'])assert.ok(checkQuantifierEvidence(n,'witness').ok);
 assert.ok(checkQuantifierEvidence('2','counter').ok);
 for(const kind of ['witness','counter']){
  for(const n of ['', '2,6','{2}','not a number'])assert.equal(checkQuantifierEvidence(n,kind).ok,false);
  assert.match(checkQuantifierEvidence('100',kind).message,/אינו שייך/);
  assert.equal(checkQuantifierEvidence('6',kind).ok,false);
 }
});

test('parenthesized quantifier answers need no colons',()=>{
 assert.ok(check('∃x (¬P(x))','∀').ok);
 assert.ok(check('∀x (¬P(x))','∃').ok);
 assert.ok(checkQuantifierWriting('∀x ∃y (L(x,y))','menu').ok);
 assert.ok(checkQuantifierWriting('∃x (∀y (¬L(x,y)))','menu-negation').ok);
});

test('an invented domain restriction does not replace the stated predicate domain',()=>{
 for(const domain of ['D','S','U']){
  assert.equal(check(`∃x ∈ ${domain} (¬P(x))`,'∀').ok,false);
  assert.equal(checkQuantifierStatement(`∀x ∈ ${domain} (P(x))`,'all').ok,false);
  assert.equal(checkQuantifierWriting(`∀x ∈ ${domain} ∃y (L(x,y))`,'menu').ok,false);
  assert.equal(checkQuantifierWriting(`∀x ∃y ∈ ${domain} (L(x,y))`,'menu').ok,false);
 }
});

test('plain answers allow nested parentheses and reject incomplete or unbound formulas',()=>{
 assert.ok(checkQuantifierWriting('∀x(∃y(L(x,y)))','menu').ok);
 assert.ok(check('∃x(¬P(x))','∀').ok);
 for(const answer of ['∀x','∀x ∃y','P(x)','∀x (P(y))','∀x (P(x,y))','∀x ()','∀x ∈ (P(x))']){
  assert.equal(checkQuantifierStatement(answer,'all').ok,false,answer);
 }
 assert.equal(checkQuantifierWriting('∀x ∃y (L(x,z))','menu').ok,false);
});

test('written not-all activity accepts equivalent quantified statements and explicit negation',()=>{
 for(const input of ['∀x (P(x))','not exists y (not P(y))','∄x (¬P(x))',String.raw`\not \exist x (\not P(x))`,String.raw`\nexists x (\neg P(x))`])assert.equal(checkQuantifierStatement(input,'all').ok,true,input);
 for(const input of ['¬∀x (P(x))','∃y (¬P(y))','not not exists x (not P(x))',String.raw`\not \forall x (P(x))`])assert.equal(checkQuantifierStatement(input,'not-all').ok,true,input);
 for(const input of ['∄x (P(x))','∀x (¬P(x))','∃x (P(x))','∃y (¬P(x))','∃x ∈ E (¬P(x))',''])assert.equal(checkQuantifierStatement(input,'not-all').ok,false,input);
});
