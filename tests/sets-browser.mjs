import {readFileSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {SET_TASKS} from '../games/shared/sets-data.js';
import {subsets,parseObject,key} from '../games/shared/sets.js';
const chapter3Ids=new Set([...readFileSync(new URL('../03-relations.qmd',import.meta.url),'utf8').matchAll(/data-sets="([^"]+)"/g)].map(m=>m[1]));
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1200,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(/^https?:/,async r=>{
  if(r.request().url().includes('mathjax'))await r.fulfill({path:fileURLToPath(new URL('../../Alternative Versions/source/node_modules/mathjax/es5/tex-svg.js',import.meta.url)),contentType:'application/javascript'});
  else await r.abort();
 });
 await page.goto(pathToFileURL(fileURLToPath(new URL('../_book/02-sets.html',import.meta.url))).href);
 await page.waitForFunction(()=>window.MathJax?.startup?.promise);
 await page.evaluate(()=>window.MathJax.startup.promise);
 if(process.argv.includes('--barman-design')){
  await page.goto(new URL('../_book/games/barman/index.html?levels=no-early,after-no,anyone,anyone-serve,design&embed=1',import.meta.url).href);
  await page.locator('.g-lvl').nth(4).click();
  const cards=page.locator('.bm-card');assert.equal(await cards.count(),5);
  for(const card of await cards.all())assert.equal(await card.getByRole('button',{name:'אי אפשר לדעת',exact:true}).count(),1);
  await page.getByRole('button',{name:'פתרון',exact:true}).click();
  assert.equal(await page.locator('.bm-pick [aria-pressed="true"]').count(),5);
  assert.equal(await cards.last().getByRole('button',{name:'אי אפשר לדעת',exact:true}).getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'בדיקה',exact:true}).click();assert.equal(await page.locator('.g-feedback.g-good').count(),1);
  for(const choice of ['רוצה','לא רוצה']){
   await cards.last().getByRole('button',{name:choice,exact:true}).click();
   await page.getByRole('button',{name:'בדיקה',exact:true}).click();assert.equal(await page.locator('.g-feedback.g-good').count(),1);
  }
  await cards.first().getByRole('button',{name:'אי אפשר לדעת',exact:true}).click();
  await page.getByRole('button',{name:'בדיקה',exact:true}).click();assert.equal(await page.locator('.g-feedback.g-bad').count(),1);
  await page.getByRole('button',{name:'איפוס',exact:true}).click();assert.equal(await page.locator('.bm-pick [aria-pressed="true"]').count(),0);
  await page.getByRole('button',{name:'פתרון',exact:true}).click();
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:'/tmp/falafel-design-uncertainty-mobile.png',fullPage:true});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  assert.deepEqual(errors,[]);console.log('Stage 5: uncertainty option, fully selected reveal, rechecking, both concrete choices, rejecting false uncertainty, reset and mobile passed.');
  await browser.close();process.exit(0);
 }
 if(process.argv.includes('--robot-activities')){
  const {checkRobotActivities}=await import('./robot-activity-checks.mjs');
  await checkRobotActivities(page);assert.deepEqual(errors,[]);
  console.log('All four restored robot scenes, existing robot artwork, staged speech, answer checks and desktop/mobile layout passed.');
  await browser.close();process.exit(0);
 }
 if(process.argv.includes('--field-keyboards')){
  const {checkFieldKeyboards}=await import('./field-keyboard-checks.mjs');
  await checkFieldKeyboards(page);assert.deepEqual(errors,[]);
  console.log('Per-field keyboards: positioning, focus switching, insertion, independent fields, submit and mobile layout passed.');
  await browser.close();process.exit(0);
 }
 if(process.argv.includes('--answer-widgets')){
  const {checkAnswerWidgets}=await import('./answer-widget-checks.mjs');
  await checkAnswerWidgets(page);assert.deepEqual(errors,[]);
  console.log('Folded answer panels, independent checking/reveals, retries, written answers, both chapters and mobile layout passed.');
  await browser.close();process.exit(0);
 }
 await page.locator('.answer-panel').evaluateAll(ns=>ns.forEach(n=>n.open=true));
 assert.equal(await page.locator('.sets-ready').count(),Object.keys(SET_TASKS).length-1-chapter3Ids.size);
 assert.equal(await page.locator('mjx-merror,[data-mml-node="merror"]').count(),0);
 assert.equal(await page.locator('main').innerText().then(t=>t.includes('TODO')),false);
 const helperImages=page.locator('.helper-box-art');
 assert.ok(await helperImages.count()>0);
 assert.ok(await helperImages.evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>0)),'helper images load');
 const warning=page.locator('#sec-nested-sets > .thmbox-warning').first();
 assert.match(await warning.innerText(),/טעות נפוצה.*בלבול בין קבוצה לאיבריה/);
 assert.equal(await warning.locator('p > strong').first().evaluate(n=>getComputedStyle(n,'::before').content),'none');
 await warning.screenshot({path:'/tmp/set-element-warning-desktop.png'});
 await page.setViewportSize({width:390,height:844});
 await warning.screenshot({path:'/tmp/set-element-warning-mobile.png'});
 assert.ok(await warning.evaluate(n=>n.scrollWidth<=n.clientWidth+2),'helper box fits mobile');
 await page.setViewportSize({width:1200,height:900});
 const earlyQuizzes=page.locator('#sec-quantifier-basics .tf-quiz');
 assert.equal(await earlyQuizzes.count(),14);
 for(const quiz of await earlyQuizzes.all()){
  assert.equal(await quiz.locator('.tf-why').isVisible(),false);
  const answer=await quiz.getAttribute('data-correct');
  await quiz.locator(`.tf-opt[data-val="${answer}"]`).click();
  assert.equal(await quiz.locator('.tf-opt.correct').count(),1);
  assert.equal(await quiz.locator('.tf-why').isVisible(),true);
 }
 assert.match(await page.locator('#sec-bar > h3').innerText(),/שלושה מתמטיקאים/);
 assert.equal(await page.locator('#sec-quantifier-basics .thmbox-notation').count(),1);
 const classify=page.locator('#sec-quantifier-basics .thmbox-example[title="כמת על משתנה אחד, ומשתנה נוסף"] .tf-quiz').first();
 assert.equal(await classify.locator('.tf-opt').count(),4);
 for(const [title,answers]of [['בודקים שתי טענות על אותה קבוצה',['0','0']],['קוראים את הכתיב החלופי',['1','1']]])assert.deepEqual(await page.locator(`#sec-quantifier-basics .thmbox-example[title="${title}"] .tf-quiz`).evaluateAll(ns=>ns.map(n=>n.dataset.correct)),answers);
 for(const [kind,valid]of [['witness',['11','14']],['counter',['2']]]){
  const part=page.locator(`[data-quantifier-evidence="${kind}"]`),field=part.locator('input');
  await field.fill('100');await field.press('Enter');assert.match(await part.locator('.bk-bad').innerText(),/אינו שייך/);
  await field.fill('6');await field.press('Enter');assert.equal(await part.locator('.bk-bad').count(),1);
  for(const answer of valid){await field.fill(answer);await field.press('Enter');assert.equal(await part.locator('.bk-good').count(),1);}
  await part.getByRole('button',{name:'איפוס',exact:true}).click();assert.equal(await field.inputValue(),'');
 }
 const answerParts=page.locator('#box-q-ex-negate details').filter({has:page.locator('summary').filter({hasText:/^(רמז|תשובה) לסעיף [אב]$/})});
 assert.equal(await answerParts.count(),4);
 const answerA=page.locator('#box-q-ex-negate details').filter({has:page.getByText('תשובה לסעיף א',{exact:true})});
 const answerB=page.locator('#box-q-ex-negate details').filter({has:page.getByText('תשובה לסעיף ב',{exact:true})});
 await answerA.locator('summary').click();
 assert.equal(await answerA.getAttribute('open'),'');
 assert.equal(await answerB.getAttribute('open'),null);
 await answerA.locator('summary').click();
 await answerB.locator('summary').click();
 assert.equal(await answerA.getAttribute('open'),null);
 assert.equal(await answerB.getAttribute('open'),'');
 await answerB.locator('summary').click();
 for(const [kind,answer]of [['menu','forall a exists b (L(a,b))'],['menu-negation','exists a forall b (not L(a,b))']]){
  const part=page.locator(`[data-quantifier-writing="${kind}"]`),field=part.locator('input');
  await field.fill('forall x: exists y: L(y,x)');await field.press('Enter');assert.equal(await part.locator('.bk-bad').count(),1);
  await field.fill(answer);await field.press('Enter');assert.equal(await part.locator('.bk-good').count(),1);
 }
 const games=await browser.newPage();
 games.on('pageerror',e=>errors.push(e.message));
 await games.route(/^https?:/,r=>r.abort());
 for(const name of ['barman','circuit','detective','gate','witness']){
  await games.goto(new URL(`../_book/games/${name}/index.html?embed=1`,import.meta.url).href);
  const previous=games.locator('.g-prev'),levels=games.locator('.g-lvl');
  await previous.waitFor();assert.ok(await previous.isDisabled(),name+' first stage');
  const first=await games.locator('.g-mission-title').innerText();
  await levels.nth(1).click();assert.equal(await previous.isDisabled(),false);
  await previous.click();assert.equal(await games.locator('.g-mission-title').innerText(),first);
 }
 await games.goto(new URL('../_book/games/barman/index.html?levels=no-early,after-no,anyone,anyone-serve,design&embed=1',import.meta.url).href);
 await games.locator('.g-lvl').nth(1).click();
 assert.equal(await games.locator('.bm-say.bm-empty').count(),0,'stage B supplied conversation is visible');
 assert.equal(await games.locator('.bm-say').count(),4);
 await games.getByRole('button',{name:'פתרון',exact:true}).click();
 await games.locator('.g-next').click();assert.match(await games.locator('.g-mission-title').innerText(),/שלב 3/);
 await games.locator('.g-prev').click();assert.match(await games.locator('.g-mission-title').innerText(),/שלב 2/);
 assert.equal(await games.locator('.bm-say.bm-empty').count(),0);
 await games.getByRole('button',{name:'איפוס',exact:true}).click();assert.equal(await games.locator('.bm-say.bm-empty').count(),0);
 await games.setViewportSize({width:390,height:844});await games.screenshot({path:'/tmp/falafel-stage-b-mobile.png',fullPage:true});
 await games.goto(new URL('../_book/games/barman/index.html?level=classic&embed=1',import.meta.url).href);
 assert.equal(await games.locator('.g-prev').isVisible(),false);
 assert.equal(await games.locator('.bm-say.bm-empty').count(),0);
 assert.equal(await games.locator('.bm-say').count(),3);
 assert.match(await games.locator('.bm-say').nth(0).innerText(),/לא יודע/);
 assert.match(await games.locator('.bm-say').nth(1).innerText(),/לא יודעת/);
 assert.match(await games.locator('.bm-say').nth(2).innerText(),/כן/);
 await games.goto(new URL('../_book/games/witness/index.html?level=order&embed=1',import.meta.url).href);
 await games.locator('.w-robot svg').waitFor();
 assert.equal(await games.locator('.w-robot svg').isVisible(),true);
 await games.screenshot({path:'/tmp/quantifier-order-game.png',fullPage:true});
 await games.close();
 const negations=page.locator('[data-quantifier-negation]');
 assert.equal(await negations.count(),2);
 for(const [i,answer]of ['exists x (not P(x))','forall x (not P(x))'].entries()){
  const part=negations.nth(i),input=part.locator('input');
  await part.getByRole('button',{name:'בדיקה',exact:true}).click();
  assert.equal(await part.locator('.bk-bad').count(),1);
  await input.fill(i===0?'∀x: ¬P(x)':'∃x: ¬P(x)');
  await input.press('Enter');assert.match(await part.locator('.bk-bad').innerText(),/מחליפים את הכמת/);
  await input.fill(answer);await input.press('Enter');
  assert.equal(await part.locator('.bk-good').count(),1);
  assert.equal(await input.getAttribute('aria-invalid'),'false');
  assert.equal(await part.getByRole('button',{name:'הוספת ∃',exact:true}).evaluate(n=>getComputedStyle(n).direction),'ltr');
 }
 if(process.argv.includes('--quantifiers-only')){
  await page.setViewportSize({width:390,height:844});
  const question=page.locator('#box-q-negate-each-quantifier');
  await question.screenshot({path:'/tmp/quantifier-negation-mobile.png'});
  assert.ok(await question.evaluate(n=>n.scrollWidth<=n.clientWidth+2),'quantifier inputs overflow');
  assert.deepEqual(errors,[]);console.log('Quantifier examples, written evidence/formulas/negations, four classifications, varied truth values, five-game back navigation, falafel conversation, math and mobile layout passed.');
  await browser.close();process.exit(0);
 }
 const relationsPage=await browser.newPage({viewport:{width:1200,height:900}});
 relationsPage.on('pageerror',e=>errors.push(e.message));
 await relationsPage.route(/^https?:/,async r=>{
  if(r.request().url().includes('mathjax'))await r.fulfill({path:fileURLToPath(new URL('../../Alternative Versions/source/node_modules/mathjax/es5/tex-svg.js',import.meta.url)),contentType:'application/javascript'});
  else await r.abort();
 });
 await relationsPage.goto(new URL('../_book/03-relations.html',import.meta.url).href);
 await relationsPage.waitForFunction(()=>window.MathJax?.startup?.promise);
 await relationsPage.evaluate(()=>window.MathJax.startup.promise);
 await relationsPage.locator('.answer-panel').evaluateAll(ns=>ns.forEach(n=>n.open=true));
 assert.equal(await relationsPage.locator('.sets-ready').count(),chapter3Ids.size);
 assert.equal(await relationsPage.locator('mjx-merror,[data-mml-node="merror"]').count(),0);
 const counter=relationsPage.locator('[data-set-lab="relation-missing-pair"]');
 for(const [label,value]of [['קבוצה A','{1}'],['קבוצה B','{2,3}'],['קבוצה R','{(1,2)}'],['זוג במכפלה שאינו ביחס','(1,3)']])await counter.getByRole('textbox',{name:label,exact:true}).fill(value);
 await counter.getByRole('button',{name:'בדיקת הדוגמה',exact:true}).click();assert.equal(await counter.locator('.bk-good').count(),1);
 await counter.getByRole('textbox',{name:'זוג במכפלה שאינו ביחס',exact:true}).fill('(1,2)');
 await counter.getByRole('button',{name:'בדיקת הדוגמה',exact:true}).click();assert.equal(await counter.locator('.bk-bad').count(),1);
 await counter.getByRole('button',{name:'איפוס',exact:true}).click();assert.equal(await counter.getByRole('textbox',{name:'קבוצה R',exact:true}).inputValue(),'');
 assert.equal(await relationsPage.locator('.playing-card').count(),7);

 // Build directed relations by pointer and keyboard; model drawings leave work intact.
 const drawing=relationsPage.locator('.relation-drawing');
 const vertex=a=>drawing.locator('.relation-board').first().locator(`[data-vertex="${a}"]`);
 const drawPair=async(a,b)=>{await vertex(a).click();await vertex(b).click();};
 const checkDrawing=()=>drawing.getByRole('button',{name:'בדיקה',exact:true}).click();
 assert.equal(await drawing.locator('[role="button"]').count(),4);
 assert.equal(await drawing.locator('.relation-result').isVisible(),false);
 await drawPair(1,2);await drawPair(2,3);await drawPair(1,3);
 assert.equal(await drawing.locator('.relation-result').isVisible(),false);
 await checkDrawing();
 assert.equal(await drawing.locator('.relation-result').isVisible(),true);
 assert.equal(await drawing.locator('> .bk-bad').count(),1,'a route does not justify adding its shortcut');
 await drawPair(1,3);assert.equal(await drawing.locator('.relation-result').isVisible(),false);
 await checkDrawing();assert.equal(await drawing.locator('> .bk-good').count(),1);
 await drawing.locator('.stage-navigation [data-stage="1"]').click();
 assert.equal(await drawing.locator('.relation-result').isVisible(),false);
 await vertex(1).focus();await vertex(1).press('Enter');await vertex(2).press('Space');
 await drawPair(2,1);await checkDrawing();assert.equal(await drawing.locator('> .bk-good').count(),1);
 await drawing.locator('.stage-navigation [data-stage="2"]').click();
 await drawPair(1,1);await drawPair(1,3);await drawPair(3,2);await checkDrawing();
 assert.equal(await drawing.locator('> .bk-good').count(),1);
 const current=await drawing.locator('.relation-current').innerText();
 await drawing.locator('.answer-reveal > summary').click();
 assert.equal(await drawing.locator('.relation-current').innerText(),current);
 assert.equal(await drawing.locator('.answer-reveal [data-pair]').count(),3);
 await drawing.getByRole('button',{name:'איפוס',exact:true}).click();
 assert.equal(await drawing.locator('.relation-result').isVisible(),false);
 assert.equal(await drawing.locator('.relation-board').first().locator('[data-pair]').count(),0);
 assert.equal(await drawing.locator('[role="button"]').count(),4,'reset retains isolated vertices');
 assert.equal(await drawing.locator('.answer-reveal').getAttribute('open'),null);
 await drawing.locator('.stage-navigation [data-stage="0"]').click();
 assert.equal(await drawing.locator('.relation-board').first().locator('[data-pair]').count(),2,'switching stages retains the drawing');
 await relationsPage.setViewportSize({width:390,height:844});
 assert.equal(await drawing.evaluate(n=>n.scrollWidth>n.clientWidth+2),false);
 await relationsPage.setViewportSize({width:1200,height:900});

 assert.match(await relationsPage.locator('#box-relation-between-sets').innerText(),/3\.2\.1/);
 for(const detail of await relationsPage.locator('#sec-relations-between-sets details.thmfoldable').all()){
  await detail.locator(':scope > summary').click();
  assert.equal(await detail.getAttribute('open'),'');
 }
 const moved=chapter3Ids;
 for(const [id,data]of Object.entries(SET_TASKS)){
  if(id==='venn-difference')continue; // Replaced by the extended Venn workshop.
  const box=(moved.has(id)?relationsPage:page).locator(`[data-sets="${id}"]`);
  const dependent=box.locator('xpath=ancestor::*[contains(concat(" ",normalize-space(@class)," ")," exercise-second ")][1]');
  if(await dependent.count()&&!await dependent.isVisible()){
   const first=dependent.locator('..').locator('.exercise-first'),firstId=await first.getAttribute('data-sets');
   await first.locator('.answer-panel').evaluate(n=>n.open=true);
   await first.locator('input').fill(SET_TASKS[firstId].items[0].answer);
   await first.getByRole('button',{name:'בדיקה',exact:true}).click();
  }
  await box.locator('.answer-panel').evaluateAll(ns=>ns.forEach(n=>n.open=true));
  const check=()=>box.getByRole('button',{name:'בדיקה',exact:true}).click();
  if(id==='coin-counts-by-value'){
   const inputs=box.locator('input');
   assert.equal(await box.locator('form').count(),1);
   assert.equal(await inputs.count(),4);
   await check();assert.equal(await box.locator('[aria-invalid=true]').count(),4);
   for(const [i,value] of ['4','3','9','2'].entries())await inputs.nth(i).fill(value);
   await check();assert.equal(await box.locator('[aria-invalid=true]').getAttribute('aria-label'),'חמישה שקלים');
   assert.match(await box.locator('.bk-bad').innerText(),/שורה אחר שורה/);
   await inputs.nth(2).fill('10');await inputs.nth(2).press('Enter');
   assert.equal(await box.locator('.bk-good').count(),1);
   await box.getByRole('button',{name:'איפוס',exact:true}).click();
   assert.deepEqual(await inputs.evaluateAll(nodes=>nodes.map(n=>n.value)),['','','','']);
   await box.locator('.answer-reveal > summary').click();
   await box.locator('.answer-reveal[open]').waitFor();
   assert.match(await box.locator('.answer-reveal').innerText(),/עשרה שקלים/);
  }
  if(id==='ordered-pair-components'){
   assert.equal(await box.locator('form').count(),1);
   assert.equal(await box.locator('input').count(),2);
   assert.equal(await box.locator(':scope > .sets-prompt').count(),1);
   const x=box.getByRole('textbox',{name:'x',exact:true}),y=box.getByRole('textbox',{name:'y',exact:true});
   await check();assert.equal(await box.locator('[aria-invalid=true]').count(),2);
   await x.fill('2');await y.fill('4');await y.press('Enter');
   assert.equal(await x.getAttribute('aria-invalid'),'false');assert.equal(await y.getAttribute('aria-invalid'),'true');
   await y.fill('6');await y.press('Enter');assert.equal(await box.locator('.bk-good').count(),1);
   assert.equal(await x.inputValue(),'2');
   await box.locator('.answer-reveal > summary').click();
   assert.match(await box.locator('.answer-reveal').innerText(),/x = 2/);
   assert.match(await box.locator('.answer-reveal').innerText(),/y = 6/);
   await box.getByRole('button',{name:'איפוס',exact:true}).click();
   assert.equal(await x.inputValue(),'');assert.equal(await y.inputValue(),'');
   assert.equal(await box.locator('[aria-invalid]').count(),0);
   assert.equal(await box.locator('.answer-reveal').getAttribute('open'),null);
  }
  if(data.type==='cardinality'){
   for(const [i,q]of data.items.entries()){
    const form=box.locator('.sets-count-item').nth(i),count=form.locator('.sets-count-input'),roster=form.locator('.sets-roster-input');
    await form.getByRole('button',{name:'בדיקה',exact:true}).click();assert.equal(await form.locator('[aria-invalid=true]').count(),2);
    await count.fill('99');await roster.fill(q.answer);await roster.press('Enter');
    assert.equal(await count.getAttribute('aria-invalid'),'true');assert.equal(await roster.getAttribute('aria-invalid'),'false');
    await count.fill(String(new Set(parseObject(q.answer).items.map(key)).size));await roster.fill('{999}');await roster.press('Enter');
    assert.equal(await count.getAttribute('aria-invalid'),'false');assert.equal(await roster.getAttribute('aria-invalid'),'true');
    await roster.fill(q.answer);await roster.press('Enter');assert.match(await form.locator('.bk-msg').last().innerText(),/גם מספר האיברים/);
    await form.getByRole('button',{name:'איפוס',exact:true}).click();assert.equal(await count.inputValue(),'');assert.equal(await roster.inputValue(),'');
   }
   await box.locator('.sets-binary').getByRole('button',{name:data.comparison[0].options[data.comparison[0].answer],exact:true}).click();await box.locator('form').last().getByRole('button',{name:'בדיקה',exact:true}).click();
   assert.equal(await box.locator('form').last().locator('.bk-good').count(),1);
  }
  if(data.type==='choice'&&data.independent){
   for(const [i,q]of data.items.entries()){
    const form=box.locator('form').nth(i),checkPart=()=>form.getByRole('button',{name:'בדיקה',exact:true}).click();
    await checkPart();assert.equal(await form.locator('[aria-invalid=true]').count(),1);
    assert.equal(await box.locator('form').filter({has:page.locator('[aria-invalid=true]')}).count(),1);
    if(q.input==='number'){
     await form.locator('input').fill('99');await checkPart();assert.equal(await form.locator('[aria-invalid=true]').count(),1);
     await form.locator('input').fill(q.options[q.answer]);await form.locator('input').press('Enter');
    }else{
     await form.getByRole('button',{name:q.options[q.answer],exact:true}).click();await checkPart();
    }
    assert.equal(await form.locator('[aria-invalid=false]').count(),1);
    await form.getByRole('button',{name:'איפוס',exact:true}).click();assert.equal(await form.locator('[aria-invalid]').count(),0);
   }
  }
  if(data.type==='choice'&&!data.independent){
   for(const [i,q]of data.items.entries())if(q.input!=='number'&&q.options.length<=4){
    const row=box.locator('.sets-item').nth(i);
    assert.equal(await row.locator('select').count(),0);
    assert.equal(await row.locator('.sets-binary button').count(),q.options.length);
   }
   const choose=async(i,value)=>{const row=box.locator('.sets-item').nth(i);if(data.items[i].input==='number')await row.locator('input').fill(data.items[i].options[value]);else if(await row.locator('.sets-binary').count())await row.getByRole('button',{name:data.items[i].options[value],exact:true}).click();else await row.locator('select').selectOption({value:String(value)});};
   for(const [i,q]of data.items.entries()){
    await choose(i,q.answer);await box.locator('.sets-item').nth(i).getByRole('button',{name:'בדיקה',exact:true}).click();
    assert.equal(await box.locator('.sets-item').nth(i).locator('.bk-good').count(),1);
   }
   await choose(0,(data.items[0].answer+1)%data.items[0].options.length);
   await box.locator('.sets-item').first().getByRole('button',{name:'בדיקה',exact:true}).click();assert.equal(await box.locator('.bk-bad').count(),1);
   for(const reset of await box.getByRole('button',{name:'איפוס',exact:true}).all())await reset.click();
   assert.ok((await box.locator('select').evaluateAll(ns=>ns.map(n=>n.value))).every(v=>v===''));assert.equal(await box.locator('.sets-binary [aria-pressed="true"]').count(),0);
  }
  if(data.type==='write'){
   for(const [i,q]of data.items.entries()){
    const form=box.locator('form').nth(i),input=form.locator('input');
    await input.fill('{999}');await input.press('Enter');assert.equal(await form.locator('.bk-bad').count(),1);
    await input.fill(q.answer);await input.press('Enter');assert.equal(await form.locator('.bk-good').count(),1);
    await input.fill('');assert.equal(await form.locator('.bk-good').count(),0);
   }
  }
  if(data.type==='select'){
   await check();assert.equal(await box.locator('.bk-bad').count(),1);
   for(const c of data.answer)await box.locator('.sets-cards button').nth(data.candidates.indexOf(c)).click();
   await check();assert.equal(await box.locator('.bk-good').count(),1);
   const bad=data.candidates.find(c=>!data.answer.includes(c));await box.locator('.sets-cards button').nth(data.candidates.indexOf(bad)).click();await check();assert.equal(await box.locator('.bk-bad').count(),1);
   await box.getByRole('button',{name:'איפוס',exact:true}).click();assert.equal(await box.locator('[aria-pressed=true]').count(),0);
  }
  if(data.type==='venn'){
   assert.equal(await box.locator('.stage-navigation,.sets-stage').count(),0);
   assert.equal(await box.locator('.sets-venn-question').count(),data.tasks.length);
   for(const [i,t]of data.tasks.entries()){
    const part=box.locator('.sets-venn-question').nth(i);
    await part.getByRole('button',{name:'בדיקה',exact:true}).click();assert.equal(await part.locator('.bk-bad').count(),1);
    for(const region of t.regions){const b=part.locator('.sets-cards button').nth(region);await b.focus();await page.keyboard.press('Space');}
    await part.getByRole('button',{name:'בדיקה',exact:true}).click();assert.equal(await part.locator('.bk-good').count(),1);
    assert.equal(await part.locator('.sets-venn .selected').count(),t.regions.length);
    await part.getByRole('button',{name:'איפוס',exact:true}).click();
    await part.locator('[data-region="1"]').click();assert.equal(await part.locator('.sets-cards button').nth(1).getAttribute('aria-pressed'),'true');
   }
  }
  if(data.type==='power'){
   for(const subset of subsets(data.atoms)){
    for(const a of subset.items)await box.locator('.sets-cards button').nth(data.atoms.indexOf(a.value)).click();
    await box.getByRole('button',{name:'הוספת הקבוצה',exact:true}).click();
   }
   assert.equal(await box.locator('.sets-saved button').count(),8);assert.match(await box.locator('.bk-good').innerText(),/כל תת־הקבוצות/);
   await box.getByRole('button',{name:'הוספת הקבוצה',exact:true}).click();assert.equal(await box.locator('.sets-saved button').count(),8);assert.equal(await box.locator('.bk-bad').count(),1);
   await box.getByRole('button',{name:'איפוס',exact:true}).click();assert.equal(await box.locator('.sets-saved button').count(),0);
  }

 }
 for(const width of [1200,390,320]){
  await relationsPage.setViewportSize({width,height:900});
  assert.equal(await relationsPage.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,`chapter 3 overflow at ${width}`);
  await relationsPage.locator('#sec-relation-definition').screenshot({path:`/tmp/relations-definition-${width}.png`});
  await page.setViewportSize({width,height:900});
  const overflow=await page.evaluate(()=>[...document.querySelectorAll('.sets-ready')].filter(n=>n.getBoundingClientRect().right>innerWidth+2||n.getBoundingClientRect().left<-2).map(n=>n.dataset.sets));
  assert.deepEqual(overflow,[],`activity overflow at ${width}`);
  for(const id of ['cardinality','membership','venn-basic','powers'])await page.locator(`[data-sets="${id}"]`).screenshot({path:`/tmp/sets-${id}-${width}.png`});
 }
 assert.deepEqual(errors,[]);
 console.log(`Passed: all ${Object.keys(SET_TASKS).length} set activities, wrong/correct answers, keyboard Venn controls, written sets, nested sets, reset, offline math, desktop and mobile.`);
}finally{await browser.close();}
