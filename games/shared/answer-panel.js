// Keep the question visible; disclose only the controls for answering it.
export function answerPanel(...content) {
  const panel=document.createElement('details');panel.className='answer-panel';
  const title=document.createElement('summary');title.textContent='מענה';
  panel.append(title,...content);return panel;
}

export function answerReveal(text) {
  const panel=document.createElement('details');panel.className='answer-reveal';
  const title=document.createElement('summary');title.textContent='הצגת תשובה';
  const body=document.createElement('div');body.textContent=text;
  panel.append(title,body);
  panel.addEventListener('toggle',()=>{title.textContent=panel.open?'הסתרת תשובה':'הצגת תשובה';});
  return panel;
}

// In teaching examples, revealing an answer is independent of attempting it.
// Move the existing disclosure without copying controls or changing input state.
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
  }
}
