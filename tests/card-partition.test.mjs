import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {loadDOM} from '../../Tools/standalone-html/dom-backend.mjs';
import {initCardPartition} from '../games/shared/card-partition.js';

test('each card selects its complete rank or suit in the same twelve-card table',async function(t){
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
 const expected=['7','8','9'].flatMap(n=>['♥','♦','♣','♠'].map(s=>n+s));
 for(const example of document.querySelectorAll('[data-by]')){
  const cards=()=>[...example.querySelectorAll('td')].map(td=>td.textContent.trim());
  assert.deepEqual(cards(),expected);
  initCardPartition(example);
  assert.deepEqual(cards(),expected);
  const buttons=[...example.querySelectorAll('button')];
  assert.equal(buttons.length,12);
  const index=example.dataset.by==='rank'?0:1;
  for(const button of buttons){
   button.dispatchEvent(new Event('click'));
   const members=expected.filter(card=>card[index]===button.textContent[index]);
   assert.deepEqual([...example.querySelectorAll('.in-part')].map(n=>n.textContent),members);
   assert.deepEqual([...example.querySelectorAll('[aria-pressed="true"]')],[button]);
   assert.equal(example.querySelector('bdi').textContent,'{'+members.join(', ')+'}');
  }
 }
});
