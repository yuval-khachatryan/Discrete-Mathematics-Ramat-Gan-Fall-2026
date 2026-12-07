import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {MODELS} from '../games/shared/set-proof-models.js';
import {setRuleCategory} from '../games/shared/set-proof-checker.js';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route(/^https?:/,route=>route.abort());
 await page.goto(new URL('../_book/02-sets.html',import.meta.url).href);
 const box=page.locator('[data-set-proof="union-target"]');
 await box.locator('.set-proof-workspace > summary').click();
 async function enter(step){
  if(step.rule==='open-forall'){
   await box.getByLabel('סוג הפעולה',{exact:true}).selectOption('let');
   await box.getByLabel('יהי',{exact:true}).fill('x ∈ A ∪ B');
   await box.getByLabel('הטענה בצעד החדש',{exact:true}).fill('x ∈ C');
  }else{
   await box.getByLabel('סוג הפעולה',{exact:true}).selectOption(step.kind||'step');
   await box.getByLabel('תחום ההצדקה',{exact:true}).selectOption(setRuleCategory(step.rule));
   await box.getByLabel('כלל ההצדקה',{exact:true}).selectOption(step.rule);
   for(const [i,source]of step.sources.entries())await box.getByLabel(`מקור ${i+1}`,{exact:true}).selectOption(source);
   await box.getByLabel('הטענה בצעד החדש',{exact:true}).fill(step.formula);
  }
  await box.getByRole('button',{name:'בדיקת הצעד',exact:true}).click();
 }
 const steps=MODELS['union-target'][0],merge=steps.findIndex(s=>s.rule==='cases');
 for(const step of steps.slice(0,merge)){await enter(step);assert.equal(await box.locator('.set-proof-input[aria-invalid="true"]').count(),0);}
 const certificates=box.locator('.set-proof-case-conclusion');assert.equal(await certificates.count(),2);
 for(const row of await certificates.all())assert.ok(await row.evaluate(n=>!!n.closest('[data-assumption]')));
 // No branch conclusion is offered as an ordinary source, even after closure.
 await box.getByLabel('תחום ההצדקה',{exact:true}).selectOption(setRuleCategory('and-in'));
 await box.getByLabel('כלל ההצדקה',{exact:true}).selectOption('and-in');
 const ids=await certificates.evaluateAll(rows=>rows.map(r=>r.dataset.row));
 for(const id of ids)assert.equal(await box.getByLabel('מקור 1',{exact:true}).locator(`option[value="${id}"]`).count(),0);
 const rowsBefore=await box.locator('.set-proof-rows [data-row]').count();
 await enter({...steps[merge],formula:'(x ∈ A) → (x ∈ C)'});
 assert.equal(await box.locator('.set-proof-input[aria-invalid="true"]').count(),1);
 assert.match(await box.locator('.set-proof-input .bk-bad').innerText(),/מסקנה/);
 assert.equal(await box.locator('.set-proof-rows [data-row]').count(),rowsBefore,'wrong conclusion was not added');
 for(const step of steps.slice(merge)){await enter(step);assert.equal(await box.locator('.set-proof-input[aria-invalid="true"]').count(),0);}
 await box.getByRole('button',{name:'סיימתי את ההוכחה — בדקו',exact:true}).click();
 assert.match(await box.locator(':scope > .bk-msg').innerText(),/ההוכחה הושלמה/);
 const proof=await box.locator('.set-proof-rows').innerText();
 await box.getByRole('button',{name:'השוואה',exact:true}).click();
 assert.equal(await box.locator('.set-model-choices button').count(),3);
 for(const button of await box.locator('.set-model-choices button').all()){
  await button.click();assert.equal(await box.locator('.set-proof-rows').innerText(),proof,'viewing a strategy changed the student proof');
  assert.equal(await box.locator('.set-model-part').count(),1);
  assert.match(await box.locator('.set-model-body').innerText(),/מש״ל/);
 }
 await page.setViewportSize({width:390,height:844});
 assert.equal(await box.evaluate(n=>n.scrollWidth>n.clientWidth+2),false);
 assert.deepEqual(errors,[]);
 console.log('Direct cases, invalid-conclusion marking, source scope, strategy switching and mobile proof layout passed.');
}finally{await browser.close();}
