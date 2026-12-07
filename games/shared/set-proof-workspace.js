import {parseStatement,node,show,equivalentShape} from './set-proof-syntax.js';

// The authored parts describe example strategies. The student's workspace starts
// with the actual statement, without choosing or assuming any of its directions.
export function createSetProofWorkspace(exercise,id=''){
 const authored=exercise.parts,first=authored[0];
 let goal;
 try{goal=parseStatement(exercise.target);}catch{
  const goals=authored.map(p=>parseStatement(p.goal));
  if(goals.length===2&&goals.every(g=>g.type==='subset')&&equivalentShape(goals[0].args[0],goals[1].args[1])&&equivalentShape(goals[0].args[1],goals[1].args[0]))goal=node('equal',...goals[0].args);
  else goal=goals.reduce((a,b)=>node('and',a,b));
 }
 let givens=[...new Set(authored.flatMap(p=>p.givens||[]))];
 if(id==='hw-absorption')givens=[];
 if(id==='drill-power-monotone')givens=['A ⊆ B'];
 const rules=[...new Set(authored.flatMap(p=>p.rules))];
 const explicitUniverse=first.explicitComplement?first.universe:undefined;
 const sets=[...new Set(authored.flatMap(p=>p.sets||[]))].filter(name=>name!=='U'||explicitUniverse==='U'||/\bU\b/.test([show(goal),...givens].join(' ')));
 return {...first,givens,start:null,goal:show(goal),intro:undefined,conclusion:show(goal),flow:'goals',mode:undefined,universe:explicitUniverse,
  sets,objects:[...new Set(authored.flatMap(p=>p.objects||[]))],rules,
  explicitDefinitions:['intersection','union','difference','complement','empty','power','symmetric','product'],
  explicitSteps:true,requireGoalExpansion:true};
}
