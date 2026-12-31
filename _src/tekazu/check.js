// 全問題を解いて、最短・正解があるかをたしかめる。使い方：node check.js（「NG 0」なら問題なし）
const fs=require('fs'),vm=require('vm'),rd=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),c={};vm.createContext(c);
vm.runInContext(rd('engine.js')+rd('stages.js')+';this.E=E;this.DATA=DATA;this.WORLDS=WORLDS',c);
let ng=0,n=0;for(const w of c.WORLDS)c.DATA[w.id].forEach((s,i)=>{n++;const e=c.E[w.id],o=e.opt(s),v=o&&o.plan&&e.val(s,o.plan);
  const lazy=e.one?0:w.id==='sched'?e.seqSim(s,e.lazy(s)).n:e.lazyN?e.lazyN(s):e.val(s,e.lazy(s)).n;
  if(!v||!v.ok||v.miss||v.n!==o.n||(!e.one&&lazy<=o.n)){ng++;console.log('NG',w.id,i+1)}});
console.log(n+'問 NG '+ng);
