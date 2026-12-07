import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {MODELS} from '../games/shared/set-proof-models.js';
import {setRuleCategory} from '../games/shared/set-proof-checker.js';
import {parseStatement,parseBinder,node,show,substituteBinder} from '../games/shared/set-proof-syntax.js';

const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1200,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const local=fileURLToPath(new URL('../../Alternative Versions/source/node_modules/mathjax/es5/tex-svg.js',import.meta.url));
 await page.route(/^https?:/,r=>r.request().url().includes('mathjax')&&existsSync(local)?r.fulfill({path:local,contentType:'application/javascript'}):r.abort());
 await page.goto(new URL('../_book/03-relations.html',import.meta.url).href);
 for(const id of ['relation-union','relation-intersection','relation-difference','relation-complement','relation-symmetric-difference']){
  const box=page.locator(`[data-set-proof="${id}"]`);
  await box.getByRole('button',{name:'פתרון לדוגמה',exact:true}).click();
  assert.equal(await box.locator('.set-model-panel .set-proof-goal-row').count(),MODELS[id][0].filter(step=>step.kind==='restate-goal').length);
  assert.equal(await box.locator('.set-proof-workspace [data-row^="S"]').count(),0);
  await box.getByRole('button',{name:'ההוכחה שלי',exact:true}).click();
  for(const step of MODELS[id][0]){
   const action=box.getByLabel('סוג הפעולה',{exact:true});
   if(step.rule==='open-forall'){
    const q=parseStatement(step.formula),pair=parseBinder(step.variable);
    await action.selectOption('let');
    await box.getByLabel('יהי',{exact:true}).fill(show(node('member',pair,q.args[1])));
    await box.getByLabel('הטענה בצעד החדש',{exact:true}).fill(show(substituteBinder(q.args[2],q.args[0],pair)));
   }else{
    await action.selectOption(step.kind||'step');
    if(step.kind==='match-goal')await box.getByLabel('המטרה שאליה מקשרים',{exact:true}).selectOption(step.target);
    await box.getByLabel('תחום ההצדקה',{exact:true}).selectOption(setRuleCategory(step.rule));
    await box.getByLabel('כלל ההצדקה',{exact:true}).selectOption(step.rule);
    for(const [i,ref]of step.sources.entries())await box.getByLabel(`מקור ${i+1}`,{exact:true}).selectOption(ref);
    if(step.kind!=='match-goal')await box.getByLabel('הטענה בצעד החדש',{exact:true}).fill(step.formula);
   }
   await box.getByRole('button',{name:step.kind==='restate-goal'?'בדיקת הניסוח':'בדיקת הצעד',exact:true}).click();
   assert.equal(await box.locator('.bk-bad').count(),0,await box.innerText());
   if(step.kind==='restate-goal'){
    assert.equal(await action.inputValue(),'restate-goal','continue rewriting the goal without switching modes');
    assert.ok((await box.getByLabel('הטענה בצעד החדש',{exact:true}).inputValue()).includes('∀'));
   }
  }
  await box.getByRole('button',{name:'סיימתי את ההוכחה — בדקו',exact:true}).click();
  assert.equal(await box.locator('.set-proof-workspace .set-proof-qed').count(),1);
  assert.equal(await box.locator('.bk-bad').count(),0);
 }
 assert.deepEqual(errors,[]);
 console.log('Five editable relation proofs: independent model reveal, arbitrary-element proofs, all rules and closure passed.');
}finally{await browser.close();}
