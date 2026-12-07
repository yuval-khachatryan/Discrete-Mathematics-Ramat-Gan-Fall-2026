import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {PRACTICE_CHOICES} from '../games/shared/practice-choices.js';

const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.route(/^https?:/,route=>route.request().url().includes('mathjax')
  ?route.fulfill({path:fileURLToPath(new URL('../../Alternative Versions/source/node_modules/mathjax/es5/tex-svg.js',import.meta.url)),contentType:'application/javascript'})
  :route.abort());
 await page.goto(new URL('../_book/02-sets.html',import.meta.url).href);
 await page.waitForFunction(()=>window.MathJax?.startup?.promise);
 await page.evaluate(()=>window.MathJax.startup.promise);
 const quantifiers=page.locator('#sec-quantifiers');
 assert.doesNotMatch(await quantifiers.innerText(),/\bD\b/);
 assert.match(await page.locator('#box-def-quantifiers').innerText(),/בתחום של/);
 assert.doesNotMatch(await page.locator('#box-def-quantifiers').innerText(),/∈/);
 assert.ok(await page.evaluate(()=>Boolean(document.querySelector('#box-def-free-variable').compareDocumentPosition(document.querySelector('#sec-quantifier-domain-condition'))&Node.DOCUMENT_POSITION_FOLLOWING)));

 const cases=[
  ['[data-quantifier-negation="∀"]','∀x (¬P(x))','exists x (not P(x))'],
  ['[data-quantifier-negation="∃"]','∃x (¬P(x))','forall x (not P(x))'],
  ['[data-quantifier-writing="menu"]','∀x ∃y (L(y,x))','forall a exists b (L(a,b))'],
  ['[data-quantifier-writing="menu-negation"]','∃x ∀y (L(x,y))','exists a forall b (not L(a,b))'],
  ['[data-quantifier-statement="all"]','∃x (P(x))','not exists x (not P(x))'],
  ['[data-quantifier-statement="not-all"]','∀x (¬P(x))','not forall x (P(x))'],
 ];
 for(const [selector,bad,good] of cases){
  const box=page.locator(selector),input=box.locator('input');
  await box.locator('.answer-panel > summary').click();
  await input.fill(bad);await input.press('Enter');assert.equal(await box.locator('.bk-bad').count(),1,selector);
  await input.fill(good);assert.equal(await input.getAttribute('aria-invalid'),null);
  await input.press('Enter');assert.equal(await box.locator('.bk-good').count(),1,selector);
  assert.equal(await input.getAttribute('aria-invalid'),'false');
  assert.equal(await box.getByRole('button',{name:'הוספת D',exact:true}).count(),0);
  for(const reveal of await box.locator('.answer-reveal > summary, .set-proof-hint > summary').all())await reveal.click();
  assert.doesNotMatch(await box.innerText(),/∈|\b[DSM]\b/);
 }
 for(const [id,items]of Object.entries(PRACTICE_CHOICES).filter(([id])=>id==='free'||id.startsWith('quant-'))){
  const box=page.locator(`[data-choice="${id}"]`);
  for(const [i,item]of items.entries()){
   const part=box.locator('.choice-item').nth(i);
   await part.locator('.answer-panel > summary').click();
   const choice=part.locator('.choice-select'),answer=item.options.findIndex(option=>option.correct);
   if(await choice.evaluate(n=>n.tagName==='SELECT'))await choice.selectOption(String(answer));
   else await choice.locator('button').nth(answer).click();
   await part.getByRole('button',{name:'בדיקה',exact:true}).click();
   assert.equal(await part.locator('.bk-good').count(),1,`${id}:${i}`);
  }
 }
 for(const width of [1280,390,320]){
  await page.setViewportSize({width,height:900});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`overflow at ${width}`);
  await page.locator('#box-def-quantifiers').screenshot({path:`/tmp/quantifiers-definition-${width}.png`});
  await page.locator('#box-q-ex-negate').screenshot({path:`/tmp/quantifiers-writing-${width}.png`});
 }
 assert.equal(await page.locator('mjx-merror,[data-mml-node="merror"]').count(),0);
 for(const id of ['witness','counter','check-all','nobody','negation','order']){
  await page.goto(new URL(`../_book/games/witness/index.html?level=${id}&embed=1`,import.meta.url).href);
  await page.locator('.w-world').waitFor();
  await page.getByRole('button',{name:'פתרון',exact:true}).click();
  assert.doesNotMatch(await page.locator('body').innerText(),/∈|\b[DM]\b/);
 }
 assert.deepEqual(errors,[]);
 console.log('Passed: predicate domains, all six quantifier inputs, exercise choices, game solutions, math, and desktop/mobile layouts.');
}finally{await browser.close();}
