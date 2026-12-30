const fs=require('fs');const src=fs.readFileSync('q.js','utf8');
new Function(src+`
const cnt={};let bad=0;const N=s=>s.normalize('NFKC').replace(/[\\s]/g,'').toLowerCase();
for(const it of ITEMS){cnt[it.s]=(cnt[it.s]||0)+1;
 if(!it.g){ if([it.q,it.a,...it.w,it.h,it.e].some(x=>!x)){bad++;console.log('空',it.id,it)}
  if(new Set([it.a,...it.w]).size<4){bad++;console.log('重複',it.id)}
  if(it.w.some(w=>it.alt.map(N).includes(N(w)))){bad++;console.log('別解=誤答',it.id)}
  if(it.q.split('（')[0].includes(it.a)&&it.a.length>1){console.log('問いに答え',it.id,it.q,it.a)}
 } else {let few=0,u=new Set;for(let k=0;k<4000;k++){const g=it.g();if(/NaN|undefined|null|Infinity/.test(JSON.stringify(g))){bad++;console.log('NaN',it.id,g);break}
   const o=new Set(g.w.filter(w=>w!==g.a));if(o.size<3)few++;u.add(g.q)}
   const g=it.g();console.log(it.id,'種類'+u.size,'選択肢不足'+(few/40).toFixed(1)+'%','|',g.q,'→',g.a,'|',g.w.join(' , '),'|',g.e)}
}
console.log(cnt,ITEMS.length,'bad',bad);
`)();
