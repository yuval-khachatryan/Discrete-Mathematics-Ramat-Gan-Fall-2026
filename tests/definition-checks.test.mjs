import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHAPTER1_CONCEPTS} from '../games/shared/chapter1-concepts.js';
import {CHAPTER2_CONCEPTS} from '../games/shared/chapter2-concepts.js';
import {CHAPTER3_CONCEPTS} from '../games/shared/chapter3-concepts.js';
const banks=[['01-logic',CHAPTER1_CONCEPTS],['02-sets',CHAPTER2_CONCEPTS],['03-relations',CHAPTER3_CONCEPTS]];
test('every recall concept has two or more local checks, and writing stays outside lectures',()=>{
 const allIDs=[];
 for(const [file,concepts]of banks){
  const source=readFileSync(new URL('../'+file+'.qmd',import.meta.url),'utf8');
  assert.ok(!source.includes('.definition-response'));
  for(const c of concepts){
   allIDs.push(c.id);assert.ok(c.title&&c.prompt&&c.answer&&c.criteria.length>=2,c.id);
   assert.match(c.prompt,/<p>/);assert.match(c.answer,/<p>|<div class="math display">/);
   assert.doesNotMatch(c.prompt+c.answer,/[\x00-\x08\x0b\x0c\x0e-\x1f]/,c.id);
   const sections=source.split(/^## /m),section=sections.find(s=>s.split('\n')[0].includes('{#'+c.section+'}'));assert.ok(section,c.id);
   const start=section.indexOf('{#'+c.checkId+' ');assert.ok(start>=0,c.id);
   assert.equal(source.split('{#'+c.checkId+' ').length-1,1,c.id+' unique anchor');
   const rest=section.slice(start),end=rest.indexOf('\n:::::',rest.indexOf('\n'));
   const box=end<0?rest:rest.slice(0,end);
   assert.match(box,/\.thmchk \.definition-check/,c.id);
   const responses=[...box.matchAll(/class="tf-quiz"|\.relation-answer\b|\.fq\b|\.sets-exercise\b/g)];
   assert.ok(responses.length>=2,c.id+' needs at least two inputs');
   assert.ok(start<section.indexOf('### תרגילים')||!section.includes('### תרגילים'),c.id+' stays beside teaching');
  }
 }
 assert.equal(new Set(allIDs).size,allIDs.length);
});
