import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readPairs,hasseCovers} from '../games/shared/relation-workshop.js';
const source=readFileSync(new URL('../03-relations.qmd',import.meta.url),'utf8');
const attrs=s=>Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1200,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const local=fileURLToPath(new URL('../../Alternative Versions/source/node_modules/mathjax/es5/tex-svg.js',import.meta.url));
 await page.route(/^https?:/,r=>r.request().url().includes('mathjax')&&existsSync(local)?r.fulfill({path:local,contentType:'application/javascript'}):r.abort());
 await page.goto(new URL('../_book/03-relations.html',import.meta.url).href);
 await page.waitForFunction(()=>[...document.querySelectorAll('.relation-answer,.relation-proof,.relation-builder,.relation-explorer,.hasse-builder')].every(n=>n.dataset.ready==='true'));
 // The lecturer can reveal an example before entering any answer.
 const components=page.locator('[data-sets="ordered-pair-components"]');
 const componentPanel=components.locator('.answer-panel');
 assert.equal(await componentPanel.getAttribute('open'),null);
 const componentSolution=components.locator('.answer-reveal');
 await componentSolution.locator('summary').click();
 assert.match(await componentSolution.innerText(),/שווים אם ורק אם/);
 assert.match(await componentSolution.innerText(),/נחסר 1/);
 assert.match(await componentSolution.innerText(),/נוסיף 2/);
 assert.deepEqual(await components.locator('input').evaluateAll(ns=>ns.map(n=>n.value)),['','']);
 assert.equal(await components.locator('[aria-invalid],.bk-good,.bk-bad').count(),0);
 assert.equal(await componentPanel.getAttribute('open'),null);
 await componentSolution.locator('summary').click();
 assert.equal(await page.locator('.thmbox-example .answer-panel .answer-reveal').count(),0);
 const worked=page.locator('.thmbox-example').filter({has:page.locator('.example-solution-toggle')});
 assert.equal(await worked.count(),20);
 for(const example of await worked.all()){
  const fields=example.locator('input,textarea,select');
  const before=await fields.evaluateAll(nodes=>nodes.map(n=>n.value));
  const panels=example.locator('.answer-panel');
  const panelState=await panels.evaluateAll(nodes=>nodes.map(n=>n.open));
  const stages=example.locator('.exercise-second');
  await example.getByRole('button',{name:'הצגת פתרון מלא',exact:true}).click();
  assert.ok((await example.locator('details.thmfoldable').evaluateAll(nodes=>nodes.map(n=>n.open))).every(Boolean));
  assert.deepEqual(await fields.evaluateAll(nodes=>nodes.map(n=>n.value)),before);
  assert.deepEqual(await panels.evaluateAll(nodes=>nodes.map(n=>n.open)),panelState);
  for(const stage of await stages.all())assert.equal(await stage.isVisible(),false);
  await example.getByRole('button',{name:'הסתרת הפתרון המלא',exact:true}).click();
 }
 await componentPanel.locator(':scope > summary').click();
 for(const width of [1200,390]){
  await page.setViewportSize({width,height:900});
  for(const label of await components.locator('.sets-number-fields label').all()){
   const layout=await label.evaluate(n=>{
    const math=n.querySelector('.sets-math'),field=n.querySelector('input'),rect=math.getBoundingClientRect();
    return {wrap:getComputedStyle(math).whiteSpace,height:rect.height,fieldHeight:field.getBoundingClientRect().height,right:rect.right,fieldLeft:field.getBoundingClientRect().left};
   });
   assert.equal(layout.wrap,'nowrap');assert.ok(layout.height<=layout.fieldHeight);assert.ok(layout.right<=layout.fieldLeft);
  }
 }
 await componentPanel.locator(':scope > summary').click();
 await page.setViewportSize({width:1200,height:900});
 const staged=page.locator('.thmbox-example[data-staged-exercise="true"]');
 for(const box of await staged.all()){
  const solution=box.locator('details.thmfoldable').last();
  await solution.locator(':scope > summary').click();assert.ok(await solution.isVisible());
  assert.equal(await box.locator('.exercise-second').isVisible(),false);
  await solution.locator(':scope > summary').click();
 }
 const answers=page.locator('.relation-answer');
 for(let i=0;i<await answers.count();i++){
  const box=answers.nth(i),expected=await box.getAttribute('data-answer');
  await box.locator('.answer-panel > summary').click();
  await box.locator('input').fill('');await box.getByRole('button',{name:'בדיקה',exact:true}).click();assert.equal(await box.locator('.bk-bad').count(),1);
  await box.locator('input').fill(expected);await box.locator('input').press('Enter');assert.equal(await box.locator('.bk-good').count(),1);
  await box.getByRole('button',{name:'איפוס',exact:true}).click();assert.equal(await box.locator('input').inputValue(),'');
 }
 const explorer=page.locator('.relation-explorer');
 assert.match(await explorer.locator('.relation-current').textContent(),/\(1, v\)/);
 await explorer.locator('[data-cell="2-1"]').click();assert.match(await explorer.locator('.relation-current').textContent(),/\(8, v\)/);
 await explorer.locator('[data-node="l2"]').click();await explorer.locator('[data-node="r1"]').click();assert.doesNotMatch(await explorer.locator('.relation-current').textContent(),/\(8, v\)/);
 const reflexive=page.locator('.relation-builder[data-property="reflexive"]').first();
 await reflexive.getByRole('button',{name:'בדיקה',exact:true}).click();assert.equal(await reflexive.locator('.bk-bad').count(),1);
 const vertices=(await reflexive.getAttribute('data-universe')).split(',');
 for(let i=0;i<vertices.length;i++)await reflexive.locator(`[data-cell="${i}-${i}"]`).click();
 const required=readPairs(await reflexive.getAttribute('data-required')||'{}');
 for(const[a,b]of required){const button=reflexive.locator(`[data-cell="${vertices.indexOf(a)}-${vertices.indexOf(b)}"]`);if(await button.getAttribute('aria-pressed')!=='true')await button.click();}
 await reflexive.getByRole('button',{name:'בדיקה',exact:true}).click();assert.equal(await reflexive.locator('.bk-good').count(),1);
 let index=0;
 for(const m of source.matchAll(/^(:{3,}) \{\.relation-proof\}\n([\s\S]*?)^\1\s*$/gm)){
  const steps=[...m[2].matchAll(/\{\.proof-step ([^\n]+)\}/g)].map(m=>attrs(m[1])),box=page.locator('.relation-proof').nth(index++),done=[];
  await box.locator('.answer-panel > summary').click();
  while(done.length<steps.filter(s=>s['data-invalid']!=='true').length){
   const step=steps.find(s=>s['data-invalid']!=='true'&&!done.includes(s['data-step'])&&(s['data-requires']||'').split(',').filter(Boolean).every(r=>done.includes(r)));
   await box.locator(`.relation-proof-bank [data-step="${step['data-step']}"]`).click();
   const reason=box.locator('[aria-label="נימוק לשורה"]');
   if(await reason.evaluate(n=>n.tagName)==='SELECT')await reason.selectOption(step['data-reason']);else await reason.getByRole('button',{name:step['data-reason'],exact:true}).click();
   await box.getByRole('button',{name:'הוספת שורה ובדיקה',exact:true}).click();assert.equal(await box.locator('.bk-good').count(),1);done.push(step['data-step']);
  }
  assert.match(await box.locator('.bk-good').textContent(),/ההוכחה הושלמה/);
  await box.getByRole('button',{name:'ביטול השורה האחרונה',exact:true}).click();assert.equal(await box.locator('.relation-proof-written > li').count(),done.length-1);
 }
 const hasse=page.locator('.hasse-builder'),A=(await hasse.getAttribute('data-universe')).split(',');
 for(const[a,b]of hasseCovers(A,readPairs(await hasse.getAttribute('data-order')))){
  await hasse.locator(`[data-node="l${A.indexOf(a)}"]`).click();await hasse.locator(`[data-node="l${A.indexOf(b)}"]`).click();
 }
 await hasse.getByRole('button',{name:'בדיקה',exact:true}).click();assert.equal(await hasse.locator('.bk-good').count(),1);
 await page.setViewportSize({width:390,height:844});
 for(const selector of ['.relation-explorer','.hasse-builder','.relation-proof']){
  const box=page.locator(selector).first();assert.equal(await box.evaluate(n=>n.scrollWidth>n.clientWidth+2),false,selector);
 }
 await explorer.screenshot({path:'/tmp/discrete-chapter3/representations-mobile.png'});
 await hasse.screenshot({path:'/tmp/discrete-chapter3/hasse-mobile.png'});
 assert.deepEqual(errors,[]);console.log('All relation answer/proof widgets, synchronized diagrams/matrices, graph constraints, Hasse edges and mobile layouts passed.');
}finally{await browser.close();}
