"use strict";
// Stress-tests every Money Maths problem generator at all 3 levels: whole positive answers, clean text, 3 distinct options.
const M=require('../public/maths.js');
const ids=Object.keys(require('../content/maths').SKILLS);
let bad=0;
for(const id of ids){ if(!M.has(id)){console.log('missing',id);bad++;continue}
 for(const L of [1,2,3]){ const errs=new Set();
  for(let i=0;i<1500;i++){ let p; try{p=M.gen(id,L)}catch(e){errs.add('throw '+e.message);continue}
   if(!Number.isInteger(p.ans))errs.add('nonint '+p.ans);
   if(!(p.ans>0))errs.add('nonpos '+p.ans);
   if(!p.q||/undefined|NaN|\[object/.test(p.q+p.why+p.expr))errs.add('badtext '+p.q);
   if(!Array.isArray(p.hint)||!p.hint.length)errs.add('hint');
   if(p.ans>1e7)errs.add('huge '+p.ans);
   try{const o=M.options(p);if(o.opts.length!==3||new Set(o.opts).size!==3)errs.add('opts '+o.opts)}catch(e){errs.add('opt throw')}
   if(i<60){try{const s=M.spot(id,L);if(s.opts.length!==3)errs.add('spot')}catch(e){errs.add('spot throw '+e.message)}}
  }
  if(errs.size){bad++;console.log(id,'L'+L,[...errs].slice(0,4).join(' | '))}
 }}
console.log(bad?'GENERATOR FAILURES: '+bad:'All generators good');process.exit(bad?1:0);
