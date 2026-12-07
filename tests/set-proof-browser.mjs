import {chromium} from 'playwright-core';
import {readFileSync} from 'node:fs';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {setRuleCategory} from '../games/shared/set-proof-checker.js';
import {parseStatement,show} from '../games/shared/set-proof-syntax.js';
const browser=await chromium.launch({channel:'chrome',headless:true});
const chapterProofIds=[...readFileSync(new URL('../02-sets.qmd',import.meta.url),'utf8').matchAll(/data-set-proof="([^"]+)"/g)].map(m=>m[1]);
try{
 const page=await browser.newPage({viewport:{width:1280,height:950}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(/^https?:/,async r=>{
  if(r.request().url().includes('mathjax'))await r.fulfill({path:fileURLToPath(new URL('../../Alternative Versions/source/node_modules/mathjax/es5/tex-svg.js',import.meta.url)),contentType:'application/javascript'});
  else await r.abort();
 });
 await page.goto(pathToFileURL(fileURLToPath(new URL('../_book/02-sets.html',import.meta.url))).href);
 await page.waitForFunction(()=>window.MathJax?.startup?.promise);await page.evaluate(()=>window.MathJax.startup.promise);
 assert.equal(await page.locator('.set-proof-editor').count(),chapterProofIds.length);
 assert.equal(await page.locator('mjx-merror').count(),0);
 assert.equal(await page.locator('.set-proof-tabs,[aria-label="דרך ההוכחה"]').count(),0,'A student starts from the whole goal, without forced strategies');
 async function openEditor(box){
  const work=box.locator('.set-proof-workspace');
  if(!await work.evaluate(n=>n.open))await work.locator(':scope>summary').click();
 }
 async function fill(box,step,valid=true){
  await openEditor(box);
  if(step.rule==='open-implication'){
   await box.getByRole('button',{name:'נניח את התנאי ונוכיח את המסקנה',exact:true}).click();return;
  }
  if(step.rule==='choose-goal'){
   const pick=box.getByRole('button',{name:/^הוכחת החלק/}).filter({hasText:show(parseStatement(step.formula))});assert.equal(await pick.count(),1);await pick.click();return;
  }
  if(step.rule==='close-goal'){
   await box.getByRole('button',{name:'סיום הוכחת החלק',exact:true}).click();return;
  }
  const kind=step.kind||'step';
  await box.getByLabel('סוג הפעולה',{exact:true}).selectOption(kind);
  if(kind==='let')await box.getByLabel('יהי',{exact:true}).fill(step.assumption);
  else{
   if(kind==='match-goal')await box.getByLabel('המטרה שאליה מקשרים',{exact:true}).selectOption(step.target||'R');
   await box.getByLabel('תחום ההצדקה',{exact:true}).selectOption(setRuleCategory(step.rule));
   await box.getByLabel('כלל ההצדקה',{exact:true}).selectOption(step.rule);
   for(const [i,ref] of (step.sources||[]).entries())await box.getByLabel(`מקור ${i+1}`,{exact:true}).selectOption(ref);
  }
  if(kind!=='match-goal')await box.getByLabel('הטענה בצעד החדש',{exact:true}).fill(step.formula);
  await box.getByRole('button',{name:kind==='restate-goal'?'בדיקת הניסוח':'בדיקת הצעד',exact:true}).click();
  assert.equal(await box.locator('.set-proof-input[aria-invalid="true"]').count(),valid?0:1,await box.innerText());
 }
 const step=(rule,formula,...sources)=>({rule,formula,sources});
 const restate=(rule,formula)=>({kind:'restate-goal',rule,formula,sources:[]});
 const letStep=(assumption,formula)=>({kind:'let',rule:'open-forall',assumption,formula,sources:[]});
 const testBox=page.locator('[data-set-proof="hw-union"]'),chain=page.locator('[data-set-proof="inclusion-chain"]');
 const restricted='∀x ∈ A ∩ B (x ∈ A ∪ C)',imp='(x ∈ A ∩ B) → (x ∈ A ∪ C)',all=`∀x (${imp})`;
 await fill(testBox,restate('subset-definition',restricted));
 await fill(testBox,restate('restricted-forall',all));
 await fill(testBox,letStep('x',imp));
 await fill(testBox,step('open-implication',imp));
 await fill(testBox,step('intersection','x ∈ A','S2'),false);
 assert.equal(await testBox.getByLabel('הטענה בצעד החדש',{exact:true}).getAttribute('aria-invalid'),'true');
 await fill(testBox,step('intersection','(x ∈ A) ∧ (x ∈ B)','S2'));
 await fill(testBox,restate('union','(x ∈ A) ∨ (x ∈ C)'));
 await fill(testBox,step('and-out','x ∈ A','S3'));
 await fill(testBox,step('or-in','(x ∈ A) ∨ (x ∈ C)','S4'));
 const input=testBox.getByLabel('הטענה בצעד החדש',{exact:true});await input.fill(imp);
 await testBox.getByRole('button',{name:'פתרון לדוגמה',exact:true}).click();
 assert.equal(await testBox.locator('.set-proof-workspace').isVisible(),false);
 await testBox.getByRole('button',{name:'השוואה',exact:true}).click();assert.equal(await input.inputValue(),imp);
 const workRect=await testBox.locator('.set-proof-workspace').boundingBox(),modelRect=await testBox.locator('.set-model-panel').boundingBox();
 assert.ok(workRect.x>modelRect.x);assert.ok(Math.abs(workRect.y-modelRect.y)<3);
 await fill(testBox,step('conditional',imp,'S2','S5'));
 await fill(testBox,step('close-forall',all,'S1','S6'));
 await testBox.getByRole('button',{name:'סיימתי את ההוכחה — בדקו',exact:true}).click();
 assert.equal(await testBox.locator('.set-proof-input').count(),0);
 assert.match(await testBox.locator(':scope>.bk-msg').innerText(),/ההוכחה הושלמה/);
 // Editing an R step invalidates its dependent proof, and cancellation restores it.
 await testBox.locator('[data-row="R1"] button').click();assert.equal(await testBox.locator('[data-row="S1"]').count(),0);
 await testBox.getByRole('button',{name:'ביטול העריכה ושחזור ההמשך',exact:true}).click();
 assert.equal(await testBox.locator('[data-row="S8"]').count(),1);
 // Every authored example variant must render with explicit checked steps.
 for(const id of chapterProofIds){
  const box=page.locator(`[data-set-proof="${id}"]`),count=await box.locator('.set-proof-rows [data-row]').count();
  await box.getByRole('button',{name:'פתרון לדוגמה',exact:true}).click();
  assert.ok(await box.locator('.set-model-part').count()>0,id);
  const choices=box.locator('.set-model-choices button');
  for(let i=0;i<await choices.count();i++){await choices.nth(i).click();assert.ok(await box.locator('.set-model-part .set-proof-qed').count()>0,id);}
  assert.doesNotMatch(await box.locator('.set-model-panel').innerText(),/undefined|\[object Object\]|NaN/);
  assert.equal(await box.locator('.set-proof-rows [data-row]').count(),count,id+' model altered student work');
  await box.getByRole('button',{name:'ההוכחה שלי',exact:true}).click();
 }
 // A pointwise iff route proves equality in the same workspace: no inclusion tabs.
 const equal=page.locator('[data-set-proof="drill-intersection-commute"]');
 const left='x ∈ A ∩ B',right='x ∈ B ∩ A',iff=`(${left}) ↔ (${right})`,universal=`∀x (${iff})`;
 const forward=`(${left}) → (${right})`,reverse=`(${right}) → (${left})`,conjunction=`(${forward}) ∧ (${reverse})`;
 await fill(equal,restate('equality-definition',universal));await fill(equal,letStep('x',iff));await fill(equal,restate('eq:iff',conjunction));
 let serial=1;const add=async(rule,formula,...sources)=>{await fill(equal,step(rule,formula,...sources));return 'S'+(++serial);};const ends=[];
 for(const [implication,A,B] of [[forward,'A','B'],[reverse,'B','A']]){
  await add('choose-goal',implication);const assumption=await add('open-implication',implication);
  const both=await add('intersection',`(x ∈ ${A}) ∧ (x ∈ ${B})`,assumption),a=await add('and-out',`x ∈ ${A}`,both),b=await add('and-out',`x ∈ ${B}`,both);
  const flipped=await add('and-in',`(x ∈ ${B}) ∧ (x ∈ ${A})`,b,a),out=await add('intersection',`x ∈ ${B} ∩ ${A}`,flipped),closed=await add('conditional',implication,assumption,out);
  ends.push(await add('close-goal',implication,closed));
 }
 const both=await add('and-in',conjunction,...ends);
 await fill(equal,{kind:'match-goal',target:'current',rule:'goal-chain',formula:iff,sources:[both]});const equivalence='S'+(++serial);
 await add('close-forall',universal,'S1',equivalence);
 await equal.getByRole('button',{name:'סיימתי את ההוכחה — בדקו',exact:true}).click();assert.match(await equal.locator(':scope>.bk-msg').innerText(),/ההוכחה הושלמה/);
 await testBox.getByRole('button',{name:'השוואה',exact:true}).click();await page.setViewportSize({width:390,height:844});
 const workMobile=await testBox.locator('.set-proof-workspace').boundingBox(),modelMobile=await testBox.locator('.set-model-panel').boundingBox();
 assert.ok(modelMobile.y>=workMobile.y+workMobile.height);assert.ok(await testBox.evaluate(n=>n.scrollWidth<=n.clientWidth+2));
 await page.setViewportSize({width:1280,height:950});
 const inclusion=page.locator('[data-sets="inclusion"]');
 assert.equal(await inclusion.locator('.sets-binary').count(),4);
 assert.equal(await inclusion.locator('select').count(),1);
 await inclusion.locator('.sets-binary').first().getByRole('button',{name:'לא',exact:true}).click();
 await inclusion.getByRole('button',{name:'בדיקת התשובות',exact:true}).click();
 assert.match(await inclusion.locator('.sets-item').first().innerText(),/כדאי לבדוק שוב/);
 await inclusion.locator('.sets-binary').first().getByRole('button',{name:'כן',exact:true}).click();
 await inclusion.getByRole('button',{name:'בדיקת התשובות',exact:true}).click();
 assert.equal(await inclusion.locator('.sets-item').first().locator('.bk-good').count(),1);
 await inclusion.getByRole('button',{name:'איפוס',exact:true}).click();
 assert.equal(await inclusion.locator('[aria-pressed="true"]').count(),0);
 const membership=page.locator('[data-sets="member-or-subset"]');
 assert.match(await membership.locator('.sets-item').first().innerText(),/\u20665 _ A\u2069\./);
 assert.equal(await membership.locator('select').first().evaluate(n=>getComputedStyle(n).direction),'ltr');
 await membership.screenshot({path:'/tmp/chapter2-relations-direction.png'});
 // The counting activities require contributions from each intersection.
 const two=page.locator('[data-set-lab="count-contributions-two"]');
 await two.getByRole('button',{name:'בדיקת הספירה',exact:true}).click();assert.equal(await two.locator('.bk-bad').count(),1);
 await two.locator('input').fill('6');await two.getByRole('button',{name:'בדיקת הספירה',exact:true}).click();
 await two.locator('[data-stage="1"]').click();
 for(const name of ['דן','מאיה'])await two.locator('.set-mail-choices').getByRole('button',{name,exact:true}).click();
 await two.getByRole('button',{name:'בדיקת הספירה',exact:true}).click();assert.equal(await two.locator('.bk-good').count(),1);
 await two.locator('[data-stage="2"]').click();assert.equal(await two.locator('del').count(),2);
 await two.locator('input').fill('4');await two.getByRole('button',{name:'בדיקת הספירה',exact:true}).click();
 assert.match(await two.locator('.set-counting-conclusion').innerText(),/כל איבר באיחוד נספר בדיוק פעם אחת/);
 await two.locator('[data-stage="0"]').click();assert.equal(await two.locator('input').inputValue(),'6');
 const three=page.locator('[data-set-lab="count-contributions-three"]');
 for(const [i,answer]of ['9','5','1','5'].entries()){
  await three.locator(`[data-stage="${i}"]`).click();
  await three.getByRole('button',{name:'בדיקת הספירה',exact:true}).click();assert.equal(await three.locator('.bk-bad').count(),1);
  await three.locator('input').fill(answer);await three.locator('input').press('Enter');assert.equal(await three.locator('.bk-good').count(),1);
 }
 assert.match(await three.locator('.set-counting-conclusion').innerText(),/כל איבר באיחוד נספר בדיוק פעם אחת/);
 await three.locator('[data-stage="0"]').click();assert.equal(await three.locator('input').inputValue(),'9');
 // Constructive activities require evidence, not merely a verdict.
 const grid=page.locator('[data-set-lab="quantifier-grid"]');
 for(let i=0;i<3;i++)await grid.locator('tbody tr').nth(i).locator('button').nth(i).click();
 await grid.getByRole('button',{name:'בדיקת הלוח',exact:true}).click();assert.equal(await grid.locator('.bk-good').count(),1);
 const counter=page.locator('[data-set-lab="inclusion-error"]');
 for(const [name,value]of Object.entries({A:'{4}',B:'{9}',C:'{4,9}'}))await counter.getByLabel('קבוצה '+name,{exact:true}).fill(value);
 await counter.getByLabel('איבר שמפריך את הטענה',{exact:true}).fill('4');await counter.getByRole('button',{name:'בדיקת הדוגמה',exact:true}).click();assert.equal(await counter.locator('.bk-good').count(),1);
 const mail=page.locator('[data-set-lab="mailing"]');
 assert.equal(await mail.locator('input').count(),0);
 assert.equal(await mail.locator('.set-mail-list').count(),2);
 assert.equal(await mail.locator('.set-mail-list li').filter({hasText:'דן'}).count(),2);
 for(const [i,names]of [['דן','מאיה'],['נועה','דן','מאיה','אורי'],['נועה']].entries()){
  for(const name of names)await mail.locator('.set-mail-choices').getByRole('button',{name,exact:true}).click();await mail.getByRole('button',{name:'בדיקת הרשימה',exact:true}).click();assert.equal(await mail.locator('.bk-good').count(),1);
  if(i<2)await mail.getByRole('button',{name:'למשימה הבאה',exact:true}).click();
 }
 await mail.locator('[data-stage="0"]').click();assert.equal(await mail.locator('.set-mail-choices [aria-pressed=true]').count(),2);
 await mail.locator('[data-stage="1"]').click();assert.equal(await mail.locator('.set-mail-choices [aria-pressed=true]').count(),4);
 await chain.screenshot({path:'/tmp/chapter2-assumption-block-desktop.png'});
 await testBox.screenshot({path:'/tmp/chapter2-proof-desktop.png'});
 await page.setViewportSize({width:390,height:844});
 await testBox.screenshot({path:'/tmp/chapter2-proof-mobile.png'});
 await chain.screenshot({path:'/tmp/chapter2-assumption-block-mobile.png'});
 const counting=page.locator('[data-set-lab="count-contributions-three"]');
 await counting.getByLabel('מיקום האיבר',{exact:true}).selectOption('2');
 await counting.getByRole('button',{name:'בדיקת הספירה',exact:true}).click();
 await counting.screenshot({path:'/tmp/chapter2-counting-mobile.png'});
 assert.ok(await counting.evaluate(n=>n.scrollWidth<=n.clientWidth+2),'mobile counting table overflows');
 await chain.getByRole('button',{name:'איפוס החלק הזה',exact:true}).click();
 await chain.getByRole('button',{name:'ניסוח שקול של המטרה',exact:true}).click();
 await chain.screenshot({path:'/tmp/chapter2-arbitrary-opening-mobile.png'});
 assert.ok(await chain.evaluate(n=>n.scrollWidth<=n.clientWidth+2),'mobile arbitrary-element controls overflow');
 assert.ok(await testBox.evaluate(n=>n.scrollWidth<=n.clientWidth+2),'mobile proof overflows');
 assert.deepEqual(errors,[]);console.log(`Single-goal implication and equality proof flows completed; all ${chapterProofIds.length} model views, games and mobile layout checked.`);
}finally{await browser.close();}
