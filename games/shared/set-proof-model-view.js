import {setProofRuleView,proofStepNarrative} from './set-proof-rule-view.js';
import {getSetProofVariants} from './set-proof-models.js';
import {checkSetProof} from './set-proof-checker.js';
import {show,showWritten} from './set-proof-syntax.js';
import {expandSetProofModel} from './set-proof-model-expand.js';

const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
const math=text=>{const n=el('span','set-proof-formula',text);n.dir='ltr';return n;};

// Reading or switching solutions never changes the student's proof.
export function createSetModelView(id,exercise){
  const panel=el('section','set-model-panel');
  panel.setAttribute('aria-label','פתרון לדוגמה');panel.hidden=true;
  let built=false;
  return {panel,build(){
    if(built)return;
    const methods=exercise.defaultMethod==='equivalence'?['equivalence','inclusions']:['inclusions','equivalence'];
    const solutions=methods.flatMap(method=>(method==='equivalence'&&!exercise.equivalence?[]:getSetProofVariants(id,method)).map(variant=>({...variant,method,key:method+':'+variant.id})));
    if(!solutions.length)throw Error('Missing model solutions: '+id);
    built=true;
    panel.append(el('h4','set-model-heading',solutions.length>1?'פתרונות לדוגמה':'פתרון לדוגמה'),el('p','set-model-intro','כל פתרון מציג דרך מנומקת. אפשר להוכיח גם בדרך אחרת באמצעות הכללים שנלמדו. בחירת פתרון כאן אינה משנה את ההוכחה שלכם.'));
    const choices=el('div','set-model-choices'),body=el('div','set-model-body');
    choices.setAttribute('role','group');choices.setAttribute('aria-label','בחירת פתרון לדוגמה');
    const buttons=new Map();
    function draw(solution){
      body.replaceChildren();
      buttons.forEach((button,key)=>button.setAttribute('aria-pressed',String(key===solution.key)));
      const equivalence=solution.method==='equivalence',parts=equivalence?exercise.equivalence:exercise.parts;
      body.append(el('h5','set-model-method',solution.title));
      parts.forEach((authoredConfig,i)=>{
        const {config,steps}=expandSetProofModel(authoredConfig,solution.models[i]);
        const result=checkSetProof(config,steps);
        if(!result.ok||!result.reached)throw Error(`Invalid model solution: ${id}/${solution.key}/${i}: ${result.error?.message||'target not reached'}`);
        const section=el('section','set-model-part');
        if(parts.length>1)section.append(el('h5','',config.title||`חלק ${i+1}`));
        const target=el('p','set-model-target','נראה ש־');target.append(math(showWritten(config.goal)));section.append(target);
        if(config.universe)section.append(el('p','set-model-intro','כל המשלים נלקחים ביחס לאותו עולם דיון.'));
        if(config.mode==='equivalence')section.append(el('p','set-model-intro','יהי x עצם שרירותי בעולם הדיון. נוכיח שתנאי השייכות לשתי הקבוצות שקולים באמצעות ההגדרות וחוקי השקילות.'));
        const blocks=new Map();
        for(const row of result.rows){
          const line=el('div','set-model-row'+(row.goalOnly?' set-proof-goal-row':'')+(row.caseBranch?' set-proof-case-conclusion':''));
          line.dataset.row=row.id;
          const label=el('b','set-proof-row-id',row.id);label.dir='ltr';
          const statement=el('p','set-model-statement set-proof-prose',proofStepNarrative(row,result.rows));
          line.append(label,statement);
          if(!row.given&&!row.fixed){
            const reason=el('div','set-model-reason'),details=setProofRuleView(row,result.rows);
            if(details)reason.append(details);
            line.append(reason);
          }
          // A completed case remains visually inside its assumption until cases are joined.
          const parent=blocks.get(row.caseBranch?row.closes:row.opens?row.scope.at(-2):row.scope.at(-1))||section;
          if(row.opens){
            const block=el('div','set-model-block');block.dataset.assumption=row.id;block.append(line);parent.append(block);blocks.set(row.id,block);
            if(row.opens.innerGoal){const local=el('p','set-proof-local-goal','נוכיח ש־');local.append(math(show(row.opens.innerGoal)));block.append(local);}
          }else parent.append(line);
        }
        section.append(el('p','set-proof-qed','מש״ל'));body.append(section);
      });
      if(parts.length>1||equivalence){
        const final=el('p','set-model-target',equivalence?'תנאי השייכות שקולים לכל x, ולכן ':parts.length===2?'הוכחנו את שתי ההכלות, ולכן ':'הוכחנו כל אחד מכיווני הטענה, ולכן ');
        final.append(math(exercise.target));body.append(final);
      }
    }
    for(const solution of solutions){
      const button=el('button','bk-btn bk-quiet',solution.title);button.type='button';button.dataset.solution=solution.key;
      button.addEventListener('click',()=>draw(solution));choices.append(button);buttons.set(solution.key,button);
    }
    if(solutions.length>1)panel.append(choices);
    panel.append(body);draw(solutions[0]);
  }};
}
