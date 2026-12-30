/* 各ステージの例（見せる回・はじめての回）を選び、全ルールを総当たりで検証する */
const E=require('./engine.js'),{ALL}=require('./stages.js'),fs=require('fs');
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;
const comb=(n,k)=>{const r=[];const f=(s,c)=>{if(c.length===k)return r.push(c);for(let i=s;i<n;i++)f(i+1,[...c,i])};f(0,[]);return r};
const out={},rep=[];
for(const s of ALL){
  const road=!!s.j,V0=road?[...s.V,s.X]:null;
  let sp=road?V0:Object.entries(s.dom).reduce((a,[k,d])=>a.flatMap(x=>d.map(v=>({...x,[k]:v}))),[{}]);
  // 単独ルール（同じ働きのものは1つに）
  const mk=[];const seen=new Set();const ops=s.op==='any'?['and','or']:s.op?[s.op]:[];
  const cs=s.conds.map(c=>({c,c2:'',op:'and'}));ops.forEach(op=>s.conds.forEach((c,i)=>s.conds.slice(i+1).forEach(c2=>cs.push({c,c2,op}))));
  for(const c of cs)for(const a of s.use){const r={...c,a},m=sp.map(d=>+E.hit(r,d)).join('');const k=(road?c.c:m)+a;if(m.includes('1')&&!seen.has(k)){seen.add(k);mk.push(r)}}
  let sets=[[]],cur=[[]];for(let i=0;i<s.n;i++){const nx=[];cur.forEach(x=>{mk.forEach((r,j)=>{if(s.first?!x.includes(j):!x.length||j>x[x.length-1])nx.push([...x,j])})});sets=sets.concat(nx);cur=nx;if(sets.length>1.2e6)break}
  const els=['',...(s.els||[])];
  // 高速判定
  const ai={};s.use.forEach((a,i)=>ai[a]=1<<i);const nd=sp.map(d=>road?null:s.needs.filter(n=>E.ex(n.w,d)).map(n=>n.ok.reduce((m,a)=>m|ai[a],0)));
  const hm=mk.map(r=>sp.map(d=>E.hit(r,d)));
  const pass=(x,e,i)=>{if(road)return E.judge(s,s.W,sp[i],x.map(j=>mk[j]),e)[0];let did=0;for(const j of x)if(hm[j][i]){did|=ai[mk[j].a];if(s.first)break}if(!did&&e)did=ai[e];let al=0;for(const m of nd[i]){if(!(did&m))return 0;al|=m}return(did&~al)?0:1};
  const vec=new Map();let sol=null;const full=(1<<sp.length)-1;
  for(const x of sets)for(const e of els){let v=0;for(let i=0;i<sp.length;i++)if(pass(x,e,i))v|=1<<i;if(!vec.has(v))vec.set(v,[x,e]);if(v===full&&(!sol||x.length<sol[0].length))sol=[x,e]}
  if(!sol){rep.push(`NG 解なし ${s.id} ${s.W.id} ${s.t}`);continue}
  const S=sol[0].map(j=>mk[j]);
  const base=s.pre||[],b0=sp.map(d=>E.judge(s,s.W,d,base,s.preEls)[0]);
  if(road){const v=V0.slice(0,3).filter(d=>!E.judge(s,s.W,d,[],'')[0]).length;if(!v)rep.push('NG 最初から成功 '+s.t);out[s.id]={sol:S,els:sol[1]};continue}
  const wrong=[...vec.keys()].filter(v=>v!==full);
  let best=null;
  for(const m of [3,4,5]){ if(sp.length<=m)break;
    let C=comb(sp.length,m);if(C.length>1500){for(let i=C.length-1;i>0;i--){const j=rnd()*(i+1)|0;[C[i],C[j]]=[C[j],C[i]]}C=C.slice(0,1500)}
    for(const c of C){const cm=c.reduce((a,i)=>a|1<<i,0),ok=c.filter(i=>b0[i]).length;if(ok===m)continue;
      const allFail=!b0.some(x=>x);if(!allFail&&ok===0)continue;
      if(!s.needs.every(n=>c.some(i=>E.ex(n.w,sp[i]))))continue;
      const live=wrong.filter(v=>(v&cm)===cm);
      for(let x=0;x<sp.length;x++){if(cm>>x&1)continue;const left=live.filter(v=>v>>x&1).length;const trig=s.needs.filter(n=>E.ex(n.w,sp[x])).length;
        const sc=left*50+live.length*2-(ok>0?3:0)-trig*2+(m-3)*12+rnd();if(!best||sc<best.sc)best={sc,c,x,left,live:live.length,m,ok}}}
    if(best&&best.left===0&&best.live<=(m===3?6:99))break}
  const o=[...best.c].sort((a,b)=>(b0[b]-b0[a])||(rnd()-.5));
  out[s.id]={V:o.map(i=>sp[i]),X:sp[best.x],sol:S,els:sol[1]};
  if(best.left||best.live>12)rep.push(`${s.id} ${s.W.id}「${s.t}」 残${best.left} 3回だけ通る${best.live} m${best.m}`+(best.left?' 例:'+[...wrong].filter(v=>best.c.every(i=>v>>i&1)&&(v>>best.x&1)).slice(0,2).map(v=>vec.get(v)[0].map(j=>JSON.stringify(mk[j])).join('+')+'|'+vec.get(v)[1]).join(' // '):''));
}
fs.writeFileSync(__dirname+'/cases.js','/* solve.js が作った、各ステージの例と答えの例（検証・ヒント用） */\nconst CASES='+JSON.stringify(out).replace(/("\d+":\{)/g,'\n$1')+';\nif(typeof module!=="undefined")module.exports=CASES;\n');
console.log('stages',ALL.length,'solved',Object.keys(out).length);console.log(rep.join('\n'));
const dist={};Object.values(out).forEach(o=>o.V&&(dist[o.V.length]=(dist[o.V.length]||0)+1));console.log(dist);
