// Keep the question visible; disclose only the controls for answering it.
export function answerPanel(...content) {
  const panel=document.createElement('details');panel.className='answer-panel';
  const title=document.createElement('summary');title.textContent='מענה';
  panel.append(title,...content);return panel;
}

// Revealing fills the editable answer; it is not a successful check.
export function fillAnswer(control,value,event='input') {
  control.value=String(value);
  control.removeAttribute('aria-invalid');
  control.dispatchEvent(new Event(event,{bubbles:true}));
}

export function answerReveal(text,onReveal=()=>{}) {
  const panel=document.createElement('details');panel.className='answer-reveal';
  const title=document.createElement('summary');title.textContent='הצגת תשובה';
  const body=document.createElement('div');body.textContent=text;
  panel.append(title,body);
  panel.addEventListener('toggle',()=>{title.textContent=panel.open?'הסתרת תשובה':'הצגת תשובה';if(panel.open)onReveal();});
  return panel;
}

export function initDefinitionAnswers(root=document) {
  for(const box of root.querySelectorAll('.definition-response')){
    const field=box.querySelector('textarea'),model=box.querySelector('.definition-model');
    if(!field||!model||model.dataset.fillReady)continue;
    model.dataset.fillReady='true';
    // Capture authored text before MathJax replaces formulas with SVG.
    const text=[...model.children].filter(n=>n.tagName!=='SUMMARY').map(n=>n.textContent.trim()).join('\n\n');
    model.addEventListener('toggle',()=>{if(model.open)fillAnswer(field,text);});
  }
}

// A lecture shortcut opens the written solution, never the student's controls.
export function exampleSolutionControl(solutions) {
  const control=document.createElement('button');
  control.type='button';control.className='bk-btn bk-quiet example-solution-toggle';
  const update=()=>{
    const shown=solutions.every(solution=>solution.open);
    control.textContent=shown?'הסתרת הפתרון המלא':'הצגת פתרון מלא';
    control.setAttribute('aria-expanded',String(shown));
  };
  control.addEventListener('click',()=>{
    const open=!solutions.every(solution=>solution.open);
    solutions.forEach(solution=>{solution.open=open;});
    update();
    if(open)window.MathJax?.typesetPromise?.(solutions).catch(()=>{});
  });
  solutions.forEach(solution=>solution.addEventListener('toggle',update));
  update();return control;
}

// In teaching examples, revealing an answer is independent of attempting it.
// Move the existing disclosure without copying controls; its fill callback stays attached.
export function exposeExampleAnswers(root=document) {
  for (const example of root.querySelectorAll('.thmbox-example')) {
    const groups=new Map();
    for (const reveal of example.querySelectorAll('.answer-reveal')) {
      if (reveal.closest('.thmbox-example')!==example) continue;
      let panel=reveal.closest('.answer-panel');
      if (!panel || !example.contains(panel)) continue;
      while (panel.parentElement.closest('.answer-panel') && example.contains(panel.parentElement.closest('.answer-panel'))) {
        panel=panel.parentElement.closest('.answer-panel');
      }
      if (!groups.has(panel)) groups.set(panel,[]);
      groups.get(panel).push(reveal);
    }
    for (const [panel,reveals] of groups) panel.after(...reveals);
    // Illustrative prose has no response to fill in. Worked examples retain
    // their existing inputs and gain a one-click route to the full solution.
    if(example.querySelector('.example-solution-toggle')||!example.querySelector('.answer-panel,.set-proof'))continue;
    const written=[...example.querySelectorAll('details.thmfoldable')].filter(panel=>panel.closest('.thmbox-example')===example);
    const answers=[...example.querySelectorAll('details.answer-reveal')].filter(panel=>panel.closest('.thmbox-example')===example);
    const solutions=[...written,...answers];
    if(!solutions.length)continue;
    for(const panel of example.querySelectorAll('.answer-panel')){
      const summary=panel.querySelector(':scope > summary');
      if(summary)summary.textContent='מילוי ובדיקה';
    }
    const control=exampleSolutionControl(solutions),heading=example.querySelector(':scope > p');
    if(heading)heading.after(control);else example.prepend(control);
  }
}
