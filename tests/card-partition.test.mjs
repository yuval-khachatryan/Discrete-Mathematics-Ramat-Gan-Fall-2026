import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {loadDOM} from '../../Tools/standalone-html/dom-backend.mjs';
import {initCardPartition,initCardRankCheck} from '../games/shared/card-partition.js';

test('all 52 cards select their complete rank or suit in the same deck',async function(t){
 const qmd=new URL('../includes/partition-cards.qmd',import.meta.url);
 const source=readFileSync(new URL('../03-relations.qmd',import.meta.url),'utf8');
 const modes=[...source.matchAll(/\{\.card-partition data-by="(\w+)"\}/g)].map(m=>m[1]);
 assert.deepEqual(modes,['rank','suit']);
 assert.equal(source.match(/include includes\/partition-cards.qmd/g)?.length,2);
 const html=spawnSync('quarto',['pandoc','--from','markdown','--to','html'],{input:readFileSync(qmd),encoding:'utf8'});
 if(html.error?.code==='ENOENT')return t.skip('Quarto is unavailable');
 assert.ifError(html.error);
 assert.equal(html.status,0,html.stderr);
 const {DOMParser}=await loadDOM(),previous=globalThis.document;
 const examples=modes.map(by=>`<div data-by="${by}">${html.stdout}</div>`).join('');
 const document=new DOMParser().parseFromString(`<html><body>${examples}</body></html>`,'text/html');
 globalThis.document=document;
 t.after(()=>{globalThis.document=previous;});
 const expected=['A','2','3','4','5','6','7','8','9','10','J','Q','K'].flatMap(n=>['♥','♦','♣','♠'].map(s=>n+s));
 for(const example of document.querySelectorAll('[data-by]')){
  const cards=()=>[...example.querySelectorAll('td')].map(td=>td.textContent.trim());
  assert.deepEqual(cards(),expected);
  initCardPartition(example);
  assert.deepEqual(cards(),expected);
  const buttons=[...example.querySelectorAll('button')];
  assert.equal(buttons.length,52);
  assert.equal(new Set(buttons.map(b=>b.getAttribute('aria-label'))).size,52);
  assert.equal(example.querySelector('[aria-pressed="true"]').textContent,'7♥');
  const rank=example.dataset.by==='rank';
  const key=label=>rank?label.slice(0,-1):label.slice(-1);
  for(const button of buttons){
   button.dispatchEvent(new Event('click'));
   const members=expected.filter(card=>key(card)===key(button.textContent));
   assert.equal(members.length,rank?4:13);
   assert.deepEqual([...example.querySelectorAll('.in-part')].map(n=>n.textContent),members);
   assert.deepEqual([...example.querySelectorAll('[aria-pressed="true"]')],[button]);
   assert.equal(example.querySelector('bdi').textContent,'{'+members.join(', ')+'}');
  }
 }
});

test('rank coverage changes with the aces and the jokers independently',async function(t){
 const source=readFileSync(new URL('../03-relations.qmd',import.meta.url),'utf8');
 const cases=[...source.matchAll(/\{\.rank-case data-jokers="(\d+)"\}/g)].map(m=>+m[1]);
 assert.deepEqual(cases,[2,0]);
 const {DOMParser}=await loadDOM(),previous=globalThis.document;
 const rows=cases.map(n=>`<div class="rank-case" data-jokers="${n}"></div>`).join('');
 const document=new DOMParser().parseFromString(`<html><body><div class="card-rank-check"><div class="rank-family"></div>${rows}</div></body></html>`,'text/html');
 globalThis.document=document;
 t.after(()=>{globalThis.document=previous;});
 const box=document.querySelector('.card-rank-check');
 initCardRankCheck(box);initCardRankCheck(box);
 const input=box.querySelector('input'),list=box.querySelector('.rank-family > bdi');
 assert.ok(!list.textContent.includes('[A]'));
 assert.equal(box.querySelectorAll('button').length,4);
 for(const aces of [false,true,false]){
  input.checked=aces;input.dispatchEvent(new Event('change'));
  assert.equal(list.textContent.includes('[A]'),aces);
  assert.equal(box.querySelectorAll('[aria-pressed="true"],.bk-good,.bk-bad').length,0);
  for(const row of box.querySelectorAll('.rank-case')){
   const jokers=Number(row.dataset.jokers);
   const [yes,no]=row.querySelectorAll('button'),feedback=row.querySelector('[role="status"]');
   const answer=aces&&!jokers;
   for(const choice of [!answer,answer]){
    (choice?yes:no).dispatchEvent(new Event('click'));
    assert.ok(feedback.classList.contains(choice===answer?'bk-good':'bk-bad'));
    assert.ok(feedback.textContent.includes((aces?52:48)+' מתוך '+(52+jokers)));
    assert.equal(feedback.textContent.includes('האסים'),!aces);
    assert.equal(feedback.textContent.includes('הג׳וקרים'),!!jokers);
    assert.equal(row.querySelectorAll('[aria-pressed="true"]').length,1);
   }
  }
  assert.equal(box.querySelectorAll('.bk-good').length,2);
 }
});
