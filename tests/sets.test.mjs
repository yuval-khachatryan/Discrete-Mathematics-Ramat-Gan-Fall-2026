import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseObject,key,checkSetAnswer,subsets,readable,checkCardinalityAnswer} from '../games/shared/sets.js';

test('plain quantified formulas stay in one LTR unit in Hebrew feedback',()=>{
 for(const formula of ['∀x (P(x))','∃x (¬P(x))','∀x ∃y (L(x,y))','¬∀x (P(x)) ⇔ ∃x (¬P(x))','∄x (P(x))']){
  assert.equal(readable('בדקו '+formula+'.'),'בדקו \u2066'+formula+'\u2069.');
 }
});
import {SET_TASKS} from '../games/shared/sets-data.js';
const same=(a,b)=>key(parseObject(a))===key(parseObject(b));
test('sets ignore order and repeats, but preserve nesting and pair order',()=>{
 assert.ok(same('{2,1,2}','{1,2}'));
 assert.ok(same('{{1,2},{2,1},∅}','{{2,1},{}}'));
 for(const [a,b]of [['2','{2}'],['∅','{∅}'],['(1,2)','(2,1)'],['{1,2}','(1,2)']])assert.equal(same(a,b),false);
 assert.ok(same('{(1,2),(2,1)}','{(2,1),(1,2)}'));
 assert.ok(same('{−2,0}','{0,-2}'));
});
test('written answers reject missing, extra, malformed and executable input',()=>{
 assert.ok(checkSetAnswer('{8,4,8}','{4,8}').ok);
 for(const answer of ['', '{4}','{4,8,9}','4,8','{4,8','{4,,8}','alert(1)','(4,8)','{(1)}'])assert.equal(checkSetAnswer(answer,'{4,8}').ok,false,answer);
 assert.ok(checkSetAnswer('{∅,{∅}}','{{},{{}}}').ok);
 assert.equal(checkSetAnswer('{∅}','{{},{{}}}').ok,false);
});
test('power sets enumerate each distinct subset once, including both extremes',()=>{
 for(const xs of [[],['a'],['a','b','c']]){
  const family=subsets(xs);assert.equal(family.length,2**xs.length);assert.equal(new Set(family.map(key)).size,family.length);
  assert.ok(family.some(n=>n.items.length===0));assert.ok(family.some(n=>n.items.length===xs.length));
 }
});
test('Venn solutions follow the logical membership tests',()=>{
 const rows=[[true,false],[true,true],[false,true],[false,false]];
 const tests=[(a,b)=>a&&b,(a,b)=>a||b,(a,b)=>a&&!b,(a,b)=>b&&!a,a=>!a,(a,b)=>a!==b];
 const tasks=[...SET_TASKS['venn-basic'].tasks,...SET_TASKS['venn-difference'].tasks];
 tasks.forEach((t,i)=>assert.deepEqual(t.regions,rows.flatMap((r,j)=>tests[i](...r)?[j]:[])));
});
test('each operation understanding check shades exactly its defining membership regions',()=>{
 const rows=[[true,false],[true,true],[false,true],[false,false]];
 const operations={intersection:(a,b)=>a&&b,union:(a,b)=>a||b,outside:a=>!a,'symmetric-difference':(a,b)=>a!==b};
 for(const [name,predicate]of Object.entries(operations)){
  const tasks=SET_TASKS['definition-venn-'+name].tasks;
  assert.equal(tasks.length,1);
  assert.deepEqual(tasks[0].regions,rows.flatMap(([a,b],region)=>predicate(a,b)?[region]:[]),name);
 }
});
test('activities are linked and written exercise answers are well-formed sets',()=>{
 const qmd=['02-sets.qmd','03-relations.qmd'].map(file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')).join('\n');
 for(const [id,t]of Object.entries(SET_TASKS)){
  if(id==='venn-difference')assert.ok(qmd.includes('data-venn-workshop="areas"'),'extended Venn workshop replaces the old difference game');
  else assert.ok(qmd.includes(`data-sets="${id}"`),id);
  if(t.type==='write')for(const q of t.items)assert.ok(checkSetAnswer(q.answer,q.answer).ok,id);
  if(t.type==='choice')for(const q of t.items){assert.ok(q.answer>=0&&q.answer<q.options.length);assert.ok(q.why.length>15);}
 }
 const operations=SET_TASKS.operations.items;
 assert.ok(same(operations[0].answer,'{2,8}'));assert.ok(same(operations[1].answer,'{0,2,5,6,8}'));
 assert.ok(same(SET_TASKS['practice-operations'].items[0].answer,'{2,6}'));
 assert.ok(same(SET_TASKS['practice-power'].items[1].answer,'{∅,{∅}}'));
});
test('Hebrew prompts isolate mathematical expressions without losing text',()=>{
 const raw='A = {1, 4, 7}. האם {4} ∈ A?';const rendered=readable(raw);
 assert.equal(rendered.replace(/[\u2066-\u2069]/g,''),raw);assert.ok(rendered.includes('\u2066'));
});

test('written cardinality and elements are checked independently, including nested sets',()=>{
 const check=(n,s)=>checkCardinalityAnswer(n,s,'{4,{6,7}}');
 assert.ok(check('2','{{7,6},4}').ok);
 assert.ok(checkCardinalityAnswer('3','{8,2,5,2}','{2,5,8}').ok);
 assert.equal(check('3','{4,{6,7}}').count.ok,false);
 assert.equal(check('2','{4,6,7}').elements.ok,false);
 assert.equal(check('2','{4}').elements.ok,false);
 for(const n of ['','-1','2.5','2e0','2+0'])assert.equal(check(n,'{4,{6,7}}').count.ok,false,n);
 assert.equal(check('2','').elements.ok,false);
 assert.ok(checkCardinalityAnswer('0','{}','∅').ok);
});

test('power-set rows separate empty, singleton, and two-element subsets',async()=>{
 const {checkPowerLayer:check}=await import('../games/shared/sets.js');
 const atoms=['2','9'];
 assert.ok(check(['∅'],atoms,0).ok);assert.ok(check(['{}'],atoms,0).ok);
 assert.ok(check(['{9}','{2}'],atoms,1).ok);
 assert.ok(check(['{9,2}'],atoms,2).ok);
 for(const [values,size]of [[[''],0],[['{∅}'],0],[['{2}','{2}'],1],[['2','9'],1],[['{2}','{3}'],1],[['{2}'],2]])assert.equal(check(values,atoms,size).ok,false);
});

test('Cartesian example accepts a complete typed roster; both power counts use numeric entry',()=>{
 const task=SET_TASKS['product-full-roster'];assert.equal(task.type,'write');
 const answer=task.items[0].answer;
 assert.ok(checkSetAnswer('{(7,5),(3,5),(7,0),(3,0)}',answer).ok);
 assert.equal(checkSetAnswer('{(3,0),(3,5),(7,0)}',answer).ok,false);
 assert.equal(checkSetAnswer('{(3,0),(3,5),(7,0),(5,7)}',answer).ok,false);
 assert.ok(SET_TASKS['count-power'].items.every(q=>q.input==='number'));
 const seats=SET_TASKS['product-seating-roster'];assert.equal(seats.type,'write');
 assert.ok(checkSetAnswer('{(2,3),(1,3),(2,2),(1,2),(2,1),(1,1)}',seats.items[0].answer).ok);
 for(const invalid of ['{1,2,3}','{(1,1),(1,2),(1,3),(2,1),(2,2)}','{(1,1),(1,2),(1,3),(2,1),(2,2),(3,2)}']){
  assert.equal(checkSetAnswer(invalid,seats.items[0].answer).ok,false);
 }
});

test('ordered-pair exercise groups both unknowns under one prompt',()=>{
 const task=SET_TASKS['ordered-pair-components'];
 assert.equal(task.type,'number-fields');
 assert.deepEqual(task.fields.map(q=>q.name),['x','y']);
 const [x,y]=task.fields.map(q=>q.answer);
 assert.deepEqual([x+1,4],[3,y-2]);
 assert.notDeepEqual([y+1,4],[3,x-2]);
});

test('the selectable cards are exactly the product of the stated ranks and suits',()=>{
 const task=SET_TASKS.pairs;
 const expected=[2,3].flatMap(rank=>['לב','עלה'].map(suit=>`(${rank},${suit})`));
 assert.deepEqual([...task.answer].sort(),expected.sort());
 assert.equal(new Set(task.candidates).size,7);
 assert.ok(task.candidates.every(c=>task.playingCards[c]?.name&&parseObject(c).type==='pair'));
 assert.ok(task.candidates.some(c=>!task.answer.includes(c)));
});

test('pure numeric formulas and cardinality expressions are isolated from RTL prose',()=>{
 for(const raw of ['{(1,2),(1,4),(2,2),(2,4)}','|A × B| = |B × A|']){
  assert.equal(readable(raw),'\u2066'+raw+'\u2069');
  assert.equal(readable(readable(raw)),readable(raw));
 }
});

test('exercise prompts keep arithmetic formulas whole and prose punctuation outside',()=>{
 const ltr=s=>'\u2066'+s+'\u2069';
 assert.equal(readable('כתבו את A × B.'),'כתבו את '+ltr('A × B')+'.');
 for(const variable of ['x','y']){
  const prompt=`מצאו את ${variable} מתוך (x + 1, 4) = (3, y − 2).`;
  const expected=`מצאו את ${ltr(variable)} מתוך ${ltr('(x + 1, 4) = (3, y − 2)')}.`;
  assert.equal(readable(prompt),expected);
 }
 assert.equal(readable(SET_TASKS['ordered-pair-components'].prompt),`מצאו את ${ltr('x')} ואת ${ltr('y')} אם ${ltr('(x + 1, 4) = (3, y − 2)')}.`);
 for(const formula of ['(-2, 0.5) = (x / 2, y^2)','|x + 1| ≤ 3','√x + 2·y = 4','{(1,2),(3,4)}']){
  assert.equal(readable('בדקו '+formula+'.'),'בדקו '+ltr(formula)+'.');
  assert.equal(readable('בדקו '+formula+', ואז נמקו.'),'בדקו '+ltr(formula)+', ואז נמקו.');
 }
 assert.equal(readable('נתון x = 1.5. מצאו את y.'),'נתון '+ltr('x = 1.5')+'. מצאו את '+ltr('y')+'.');
});

test('a false difference-commutativity claim requires a valid student counterexample',async()=>{
 const {checkDifferenceCounterexample:check}=await import('../games/shared/sets.js');
 assert.equal(check('','{1}','{2}').ok,false);
 assert.equal(check('true','{1}','{2}').ok,false);
 for(const [A,B]of [['','{2}'],['{1}',''],['1','{2}'],['{2,1,2}','{1,2}'],['∅','{}'],['{1','{2}']])assert.equal(check('false',A,B).ok,false,`${A}, ${B}`);
 for(const [A,B]of [['{1}','{2}'],['∅','{7}'],['{7}','{}'],['{{1,2},3}','{{2,1}}'],['{(1,2)}','{(2,1)}']])assert.equal(check('false',A,B).ok,true,`${A}, ${B}`);
 assert.equal(SET_TASKS['practice-false-law'].type,'counterexample-claim');
 assert.equal(SET_TASKS['practice-false-law'].robot,undefined);
});

test('set prompts convert complete formulas to the lecture math notation',async()=>{
 const {setMathTeX}=await import('../games/shared/sets.js');
 assert.equal(setMathTeX('U ∖ (A ∩ B)'),'U \\setminus  (A \\cap  B)');
 assert.equal(setMathTeX('A = {0,2,5,8}'),'A = \\{0,2,5,8\\}');
 assert.equal(setMathTeX('Aᶜ'),'A^{c} ');
 assert.equal(setMathTeX('P(A)'),'\\mathcal{P}(A)');
});

test('numeric Venn placement checks all four regions, including outside both sets',async()=>{
 const {vennRegionRosters,checkVennRosters}=await import('../games/shared/sets.js');
 const data=SET_TASKS['definition-venn-difference'];assert.equal(data.type,'venn-roster');
 assert.deepEqual(vennRegionRosters(data),['{7,34}','{20}','{46,59}','{63}']);
 assert.equal(checkVennRosters(['{34,7,7}','{20}','{59,46}','{63}'],data).ok,true);
 for(const answer of [['{7}','{20}','{46,59}','{63}'],['{7,20,34}','{20}','{46,59}','{63}'],['{7,34}','{20}','{46,59}','{}'],['{7,34}','{20}','{46,59}','{63,99}'],['{7,34}','{20}','{46,59}',''],['{7,34}','{46,59}','{20}','{63}']])assert.equal(checkVennRosters(answer,data).ok,false,answer.join(';'));
 assert.equal(Object.values(SET_TASKS).filter(t=>t.type==='venn-roster').length,1,'only one coloring task is replaced');
});
