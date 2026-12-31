/* ゲームの計算だけを置く場所。画面のことは game.js */
const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1)),shuf=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(r,0,i);[a[i],a[j]]=[a[j],a[i]]}return a},seq=n=>Array.from({length:n},(_,i)=>i);
const perms=(n,ok,f)=>{const p=[],u=Array(n).fill(false);const go=()=>{if(p.length===n){f(p);return}for(let i=0;i<n;i++)if(!u[i]&&ok(i,u)){u[i]=true;p.push(i);go();p.pop();u[i]=false}};go()};
const E={};

/* 1 まどふき：幅 w のふきんで、行か列をまっすぐ1回ふく。plan=['r0','c2',…] */
E.wipe={
  all:s=>[...seq(s.R-s.w+1).map(i=>'r'+i),...seq(s.C-s.w+1).map(i=>'c'+i)],
  hit:(s,a,[x,y])=>{const v=a[0]==='r'?y:x,i=+a.slice(1);return v>=i&&v<i+s.w},
  free:(s,a)=>!s.wet.some(p=>E.wipe.hit(s,a,p)),
  left:(s,plan)=>s.dots.filter(p=>!plan.some(a=>E.wipe.hit(s,a,p))),
  val(s,plan){const l=E.wipe.left(s,plan).length;return l?{ok:false,msg:`よごれが、まだ${l}こ残っている。`}:{ok:true,n:plan.length}},
  lazy(s){const plan=[];s.dots.forEach(p=>{const l=E.wipe.left(s,plan);if(!l.includes(p))return;const c=a=>l.filter(q=>E.wipe.hit(s,a,q)).length;plan.push(E.wipe.all(s).filter(a=>E.wipe.free(s,a)&&E.wipe.hit(s,a,p)).sort((a,b)=>c(a)-c(b))[0])});return plan},
  greedy(s){const plan=[],A=E.wipe.all(s).filter(a=>E.wipe.free(s,a));let l=s.dots;while(l.length){const b=A.map(a=>[l.filter(p=>E.wipe.hit(s,a,p)).length,a]).sort((x,y)=>y[0]-x[0])[0];if(!b||!b[0])return null;plan.push(b[1]);l=E.wipe.left(s,plan)}return plan},
  opt(s){const A=E.wipe.all(s).filter(a=>E.wipe.free(s,a)).reverse();for(let d=1;d<=s.dots.length;d++){const go=(plan)=>{const l=E.wipe.left(s,plan);if(!l.length)return plan;if(plan.length>=d)return null;for(const a of A)if(E.wipe.hit(s,a,l[0])){const q=go([...plan,a]);if(q)return q}return null};const q=go([]);if(q)return{n:q.length,plan:q}}},
  gen(r,q){const cells=shuf(r,seq(q.C*q.R)).map(i=>[i%q.C,Math.floor(i/q.C)]);const s={C:q.C,R:q.R,w:q.w,dots:cells.slice(0,q.d).sort((a,b)=>a[1]-b[1]||a[0]-b[0]),wet:cells.slice(q.d,q.d+(q.wet||0))};
    return s.dots.every(p=>E.wipe.all(s).some(a=>E.wipe.free(s,a)&&E.wipe.hit(s,a,p)))?s:null},
  waste(s,plan){let b=null;plan.forEach((a,i)=>{const u=s.dots.filter(p=>E.wipe.hit(s,a,p)&&!plan.some((c,j)=>j!==i&&E.wipe.hit(s,c,p))).length;if(!b||u<b.u)b={u,i}});return b.u===0?`${b.i+1}本目は、なくても全部きれいになる。`:`${b.i+1}本目でしか取れないよごれは${b.u}こだけ。たてと横を変えて、いっしょに取れないかな。`},
  h2(s,o){const v=o.plan.filter(a=>a[0]==='c').length;return `最短では、たてに${v}本、横に${o.n-v}本ふく。`},
  part:(s,p)=>p.slice(0,Math.ceil(p.length/2))
};

/* 2 おつかい：店を回って家へ帰る。plan=[店の番号,…] */
const nb=(s,i)=>{const x=i%s.C,y=Math.floor(i/s.C);return[[x+1,y],[x,y+1],[x-1,y],[x,y-1]].filter(([a,b])=>a>=0&&b>=0&&a<s.C&&b<s.R).map(([a,b])=>b*s.C+a).filter(j=>!s.wall.includes(j))};
const bfs=(s,from)=>{const d=Array(s.C*s.R).fill(-1),p=[];d[from]=0;const q=[from];while(q.length){const i=q.shift();for(const j of nb(s,i))if(d[j]<0){d[j]=d[i]+1;p[j]=i;q.push(j)}}return{d,p}};
E.route={
  D(s){if(!s._d){const pts=[s.home,...s.shops];const m=pts.map(p=>bfs(s,p));Object.defineProperty(s,'_d',{value:{m,at:(a,b)=>m[a+1].d[b<0?s.home:s.shops[b]]},enumerable:false})}return s._d},
  path(s,a,b){const f=E.route.D(s).m[a+1];let i=b<0?s.home:s.shops[b];const o=[i];while(f.p[i]!==undefined){i=f.p[i];o.push(i)}return o.reverse()},
  cells(s,plan,back){const o=[s.home];let a=-1;for(const b of back?[...plan,-1]:plan){o.push(...E.route.path(s,a,b).slice(1));a=b}return o},
  len(s,plan){const D=E.route.D(s);let a=-1,n=0;for(const b of[...plan,-1]){n+=D.at(a,b);a=b}return n},
  val(s,plan){const l=s.shops.length-plan.length;return l?{ok:false,msg:`まだ行っていない店が${l}つある。`}:{ok:true,n:E.route.len(s,plan)}},
  can:(s,plan,i)=>s.pre.every(([a,b])=>b!==i||plan.includes(a)),
  lazy(s){const p=[];while(p.length<s.shops.length)p.push(seq(s.shops.length).find(i=>!p.includes(i)&&E.route.can(s,p,i)));return p},
  greedy(s){const p=[],D=E.route.D(s);let a=-1;while(p.length<s.shops.length){a=seq(s.shops.length).filter(i=>!p.includes(i)&&E.route.can(s,p,i)).sort((x,y)=>D.at(a,x)-D.at(a,y))[0];p.push(a)}return p},
  opt(s){let b=null;const D=E.route.D(s);perms(s.shops.length,(i,u)=>s.pre.every(([x,y])=>y!==i||u[x]),p=>{let a=-1,n=0;for(const c of p){n+=D.at(a,c);a=c}n+=D.at(a,-1);if(!b||n<b.n)b={n,plan:[...p]}});return b},
  gen(r,q){const c=shuf(r,seq(q.C*q.R));const s={C:q.C,R:q.R,home:c[0],shops:c.slice(1,1+q.d),wall:c.slice(1+q.d,1+q.d+q.wall),pre:[]};const o=shuf(r,seq(q.d));for(let i=0;i<(q.pre||0);i++)s.pre.push([o[i*2],o[i*2+1]]);
    const f=bfs(s,s.home).d;return seq(q.C*q.R).every(i=>s.wall.includes(i)||f[i]>=0)?s:null},
  waste(s,plan){const c=E.route.cells(s,plan,true),seen={};let k=0;c.slice(0,-1).forEach(i=>{seen[i]?k++:seen[i]=1});const D=E.route.D(s);let a=-1,m=null;for(const b of[...plan,-1]){const d=D.at(a,b);if(!m||d>m.d)m={d,a,b};a=b}
    const N=i=>i<0?'家':SHOP[s.nm?s.nm[i]:i];return `「${N(m.a)}」から「${N(m.b)}」までが、いちばん長い（${m.d}マス）。${k?`同じ所を${k}マス、2回以上通っている。`:''}`},
  h2:(s,o)=>`最短では、最初に「${SHOP[s.nm?s.nm[o.plan[0]]:o.plan[0]]}」へ行く。`,
  part:(s,p)=>p.slice(0,Math.ceil(p.length/2))
};

/* せんべいの種類。n=名前 p=形 c=おもての色 b=うらの色 d=上にのっている物 */
const SEN=[
 {n:'しょうゆ',p:'M0-21A21 21 0 1 1 0 21A21 21 0 1 1 0-21Z',c:'#b9682c',b:'#e6bb80',d:'<path d="M-12 4Q-4-4 4 4T18 4M-14 12Q-6 6 2 12T16 12" fill="none" stroke="#7a3d12" stroke-width="3" stroke-linecap="round"/>'},
 {n:'のり',p:'M-15-20H15Q20-20 20-15V15Q20 20 15 20H-15Q-20 20-20 15V-15Q-20-20-15-20Z',c:'#f0cf94',b:'#e6bb80',d:'<rect x="-9" y="-24" width="18" height="48" fill="#1f3a2e"/><path d="M-5-14v8M3 2v9" stroke="#3f6b55" stroke-width="2.500" stroke-linecap="round"/>'},
 {n:'えび',p:'M0-20C14-20 23-11 23 0S14 20 0 20-23 11-23 0-14-20 0-20Z',c:'#ff9f8a',b:'#ffd0c2',d:'<path d="M7-9A11 11 0 1 0 9 9" fill="none" stroke="#d8402c" stroke-width="6" stroke-linecap="round"/><path d="M-3-10l1 5M-9-4l5 2M-9 5l5-2M-2 11l1-5" stroke="#ff9f8a" stroke-width="2"/>'},
 {n:'まっちゃ',p:'M0-22L20-11V11L0 22-20 11V-11Z',c:'#8fb34a',b:'#cfe0a0',d:'<path d="M0-12Q13-3 0 13Q-13-3 0-12ZM0-7V17" fill="#4f7d2a" stroke="#37591c" stroke-width="2"/>'},
 {n:'ごま',p:'M0-21A21 21 0 1 1 0 21A21 21 0 1 1 0-21Z',c:'#f3dfb8',b:'#ecd0a0',d:'<g fill="#2b2540"><ellipse cx="-9" cy="-7" rx="2.500" ry="4" transform="rotate(30 -9 -7)"/><ellipse cx="5" cy="-11" rx="2.500" ry="4"/><ellipse cx="12" cy="0" rx="2.500" ry="4" transform="rotate(-40 12 0)"/><ellipse cx="0" cy="1" rx="2.500" ry="4" transform="rotate(60 0 1)"/><ellipse cx="-11" cy="6" rx="2.500" ry="4"/><ellipse cx="5" cy="12" rx="2.500" ry="4" transform="rotate(35 5 12)"/></g>'},
 {n:'ざらめ',p:'M0-22Q7-22 9-16 16-18 18-12T18-2Q24 3 20 9T11 16Q7 23 0 21-7 23-11 16-18 16-20 9T-18-2Q-23-7-18-12T-9-16Q-7-22 0-22Z',c:'#d98f3f',b:'#efc98f',d:'<g fill="#fff" stroke="#c9b79a" stroke-width="1"><path d="M-12-7h6v6h-6zM2-13h6v6H2zM8-1h6v6H8zM-4 1h6v6h-6zM-13 7h6v6h-6zM2 10h6v6H2z"/></g>'},
 {n:'からくち',p:'M0-22Q5-22 8-17L22 11Q24 19 16 20H-16Q-24 19-22 11L-8-17Q-5-22 0-22Z',c:'#d9432f',b:'#f3b49a',d:'<path d="M-8 9Q-2-1 9-3Q7 11-8 9Z" fill="#8a120a"/><path d="M9-3l4-5" stroke="#3f8a3a" stroke-width="3.500" stroke-linecap="round"/><path d="M-9 0h.1M1-10h.1M12 11h.1M0 15h.1" stroke="#ffd21f" stroke-width="4" stroke-linecap="round"/>'}];
/* 3 せんべい：あみに k まい。u=[おもての回数,うらの回数]。plan=[['0a','1a'],…] */
E.grill={
  need:(s,i,f)=>s.u[i][f==='a'?0:1],
  used:(plan,c)=>plan.flat().filter(x=>x===c).length,
  left:(s,plan)=>s.u.flatMap((u,i)=>['a','b'].flatMap(f=>Array(Math.max(0,E.grill.need(s,i,f)-E.grill.used(plan,i+f))).fill(i+f))),
  val(s,plan){const l=E.grill.left(s,plan).length;return l?{ok:false,msg:`まだ焼いていない面が${l}つある。`}:{ok:true,n:plan.filter(t=>t.length).length}},
  lazy(s){const o=[];for(let b=0;b<s.u.length;b+=s.k){const g=seq(s.u.length).slice(b,b+s.k),q=g.map(i=>[...Array(s.u[i][0]).fill(i+'a'),...Array(s.u[i][1]).fill(i+'b')]);for(let t=0;q.some(x=>x[t]);t++)o.push(q.map(x=>x[t]).filter(Boolean))}return o},
  opt(s){const rem=s.u.map(u=>[...u]),o=[];while(rem.some(u=>u[0]+u[1])){const t=seq(rem.length).filter(i=>rem[i][0]+rem[i][1]).sort((a,b)=>rem[b][0]+rem[b][1]-rem[a][0]-rem[a][1]||a-b).slice(0,s.k);o.push(t.map(i=>{const f=rem[i][0]?0:1;rem[i][f]--;return i+'ab'[f]}))}return{n:o.length,plan:o}},
  low:s=>Math.max(Math.ceil(s.u.flat().reduce((a,b)=>a+b)/s.k),...s.u.map(u=>u[0]+u[1])),
  gen(r,q){return{k:q.k,u:seq(q.n).map(()=>[r()<q.p?2:1,r()<q.p?2:1])}},
  waste(s,plan){const t=plan.filter(x=>x.length),e=t.reduce((a,x)=>a+s.k-x.length,0);return `あみのあき場所が、合わせて${e}つ分あった。あきをうめられないかな。`},
  h2(s,o){const t=s.u.flat().reduce((a,b)=>a+b);return `焼くのは全部で${t}回分。1回に${s.k}まいのせられるから、${t}÷${s.k}で考えると、どんなに急いでも${o.n}回はかかる。`},
  part:(s,p)=>p.slice(0,Math.ceil(p.length/2)).map(t=>[...t])
};

/* 4 同時進行：h=手を使う分、w=ほうっておく分、q=先に終わらせる仕事。plan=[仕事の番号,…] */
E.sched={
  sim(s,plan){let f=0,idle=0,end=0;const e=[],rows=[];for(const i of plan){const t=s.t[i],st=Math.max(f,...t.q.map(j=>e[j]??0));idle+=st-f;rows.push({i,a:st,b:st+t.h,c:st+t.h+t.w,gap:st-f});f=st+t.h;e[i]=f+t.w;end=Math.max(end,e[i])}return{n:end,rows,idle:idle+end-f,free:f}},
  seqSim(s,plan){let f=0;const rows=plan.map(i=>{const t=s.t[i],a=f;f+=t.h+t.w;return{i,a,b:a+t.h,c:f,gap:0}});return{n:f,rows,idle:s.t.reduce((a,t)=>a+t.w,0)}},
  can:(s,plan,i)=>s.t[i].q.every(j=>plan.includes(j)),
  val(s,plan){const l=s.t.length-plan.length;return l?{ok:false,msg:`まだ順番を決めていない仕事が${l}つある。`}:{ok:true,n:E.sched.sim(s,plan).n}},
  lazy(s){const p=[];while(p.length<s.t.length)p.push(seq(s.t.length).find(i=>!p.includes(i)&&E.sched.can(s,p,i)));return p},
  opt(s){let b=null;perms(s.t.length,(i,u)=>s.t[i].q.every(j=>u[j]),p=>{const n=E.sched.sim(s,p).n;if(!b||n<b.n)b={n,plan:[...p]}});return b},
  gen(r){const ch=shuf(r,CHAIN).slice(0,2),sg=shuf(r,SINGLE).slice(0,ri(r,2,3)),t=[];ch.forEach(c=>{const k=t.length;c.forEach((x,i)=>t.push({n:x[0],h:x[1],w:x[2]?x[2]+ri(r,-2,4):0,q:i?[k+i-1]:[]}))});sg.forEach(x=>t.push({n:x[0],h:x[1]+ri(r,-1,3),w:0,q:[]}));const o=shuf(r,seq(t.length)),at=o.map((_,i)=>o.indexOf(i));return{t:o.map(i=>({...t[i],q:t[i].q.map(j=>at[j])}))}},
  waste(s,plan){const v=E.sched.sim(s,plan);let g=v.rows.reduce((a,b)=>b.gap>a.gap?b:a,{gap:0});const tail=v.n-v.free;return tail>=g.gap?`最後に、終わるのを待つだけの時間が${tail}分ある。待ち時間の長い仕事を、もっと早く始められないかな。`:`「${s.t[g.i].n}」の前に、手があいて待つ時間が${g.gap}分ある。そこへ入れられる仕事はないかな。`},
  h2:(s,o)=>`最短では、最初に「${s.t[o.plan[0]].n}」を始める。`,
  part:(s,p)=>p.slice(0,Math.ceil(p.length/2))
};

/* 5 本だな：1さつぬいて、好きな所へ入れる。plan=[[巻,入れる場所],…] */
E.books={
  at(s,plan){let a=[...s.a];for(const[v,i]of plan){a=a.filter(x=>x!==v);a.splice(i,0,v)}return a},
  val(s,plan){const a=E.books.at(s,plan);return a.every((v,i)=>v===i+1)?{ok:true,n:plan.length}:{ok:false,msg:'まだ、1巻から順番になっていない。'}},
  lazy(s){const p=[];for(let v=1;v<=s.a.length;v++)if(E.books.at(s,p)[v-1]!==v)p.push([v,v-1]);return p},
  keep(s){const a=s.a,L=[];a.forEach((v,i)=>{let b=[];for(let j=0;j<i;j++)if(a[j]<v&&L[j].length>b.length)b=L[j];L.push([...b,v])});return L.reduce((x,y)=>y.length>x.length?y:x,[])},
  opt(s){const K=new Set(E.books.keep(s)),p=[];const done=new Set(K);for(let v=1;v<=s.a.length;v++)if(!K.has(v)){const a=E.books.at(s,p).filter(x=>x!==v);let i=0;a.forEach((x,j)=>{if(done.has(x)&&x<v)i=j+1});p.push([v,i]);done.add(v)}return{n:p.length,plan:p}},
  gen:(r,q)=>({a:shuf(r,seq(q.n).map(i=>i+1))}),
  waste(s,plan){const m={};plan.forEach(([v])=>m[v]=(m[v]||0)+1);const d=Object.keys(m).find(v=>m[v]>1),k=s.a.length-Object.keys(m).length;return d?`${d}巻を${m[d]}回動かしている。1回で決まる場所はないかな。`:`一度も動かさなかった本は${k}さつ。動かさない本を、もっとふやせないかな。`},
  h2(s){const k=E.books.keep(s).length;return `動かさなくてよい本が${k}さつある。左から右へ、だんだん大きくなる本を、とびとびで${k}さつ探そう。`},
  part:(s,p)=>p.slice(0,Math.ceil(p.length/2))
};

/* 6 つり橋：1回に2人まで。ランプは1つ。plan=[[人],[人],…] 行き・もどりを交互に */
E.bridge={
  at(s,plan){const side=s.t.map(()=>0);plan.forEach((g,k)=>g.forEach(i=>side[i]=k%2?0:1));return{side,lamp:plan.length%2}},
  cost:(s,g)=>Math.max(...g.map(i=>s.t[i])),
  val(s,plan){const l=E.bridge.at(s,plan).side.filter(x=>!x).length;return l?{ok:false,msg:`まだ${l}人が、こちら側にいる。`}:{ok:true,n:plan.reduce((a,g)=>a+E.bridge.cost(s,g),0)}},
  lazy(s){const o=seq(s.t.length).sort((a,b)=>s.t[a]-s.t[b]),p=[];o.slice(1).forEach((i,k)=>{p.push([o[0],i]);if(k<o.length-2)p.push([o[0]])});return p},
  opt(s){const N=s.t.length,full=(1<<N)-1,dist={'0,0':0},prev={},Q=[['0,0',0]];while(Q.length){Q.sort((a,b)=>a[1]-b[1]);const[k,d]=Q.shift();if(d>dist[k])continue;const[m,l]=k.split(',').map(Number);if(m===full){const p=[];let c=k;while(prev[c]){p.unshift(prev[c][1]);c=prev[c][0]}return{n:d,plan:p}}
    const h=seq(N).filter(i=>(m>>i&1)===l);for(let a=0;a<h.length;a++)for(let b=a;b<h.length;b++){const g=a===b?[h[a]]:[h[a],h[b]];let m2=m;g.forEach(i=>m2^=1<<i);const k2=m2+','+(1-l),d2=d+E.bridge.cost(s,g);if(!(dist[k2]<=d2)){dist[k2]=d2;prev[k2]=[k,g];Q.push([k2,d2])}}}},
  gen(r,q){const t=new Set();while(t.size<q.n)t.add(ri(r,1,q.n>4?10:12));return{t:[...t].sort((a,b)=>a-b)}},
  waste(s,plan){const b=plan.filter((_,k)=>k%2).reduce((a,g)=>a+E.bridge.cost(s,g),0),o=seq(s.t.length).sort((x,y)=>s.t[y]-s.t[x]);const alone=!plan.some(g=>g.includes(o[0])&&g.includes(o[1]));return `もどりに使った時間は、合わせて${b}分。${alone?`${s.t[o[0]]}分の人と${s.t[o[1]]}分の人が、別々にわたっている。`:''}`},
  h2(s,o){const q=seq(s.t.length).sort((x,y)=>s.t[y]-s.t[x]);return o.plan.some(g=>g.includes(q[0])&&g.includes(q[1]))?`最短では、${s.t[q[0]]}分の人と${s.t[q[1]]}分の人が、いっしょにわたる。`:`最短では、最初に${o.plan[0].map(i=>s.t[i]+'分').join('と')}の人がわたる。`},
  part:(s,p)=>p.slice(0,2).map(g=>[...g])
};

/* 7 命令どおり：動きを頭の中でたどって、止まるマスを当てる。plan=[マス] */
const DIR=[[0,-1],[1,0],[0,1],[-1,0]];
E.sim={one:1,
  run(s){let p=s.p,d=s.d,bad=0;const out=[],id={n:0};const next=()=>{const x=p%s.C+DIR[d][0],y=Math.floor(p/s.C)+DIR[d][1];return x<0||y<0||x>=s.C||y>=s.R||s.wall.includes(y*s.C+x)?-1:y*s.C+x};
    const go=(L,b)=>{let i=b;for(const c of L){const me=i;if(c[0]==='L'){for(let k=0;k<c[1];k++)go(c[2],me+1);i+=1+E.sim.count(c[2]);continue}
      if(c[0]==='f')for(let k=0;k<c[1];k++){const q=next();if(q<0){bad=1;return}p=q;out.push({p,d,id:me})}
      else if(c[0]==='i'){const q=next();if(q<0)d=(d+1)%4;else p=q;out.push({p,d,id:me})}
      else{d=(d+(c[0]==='r'?1:3))%4;out.push({p,d,id:me})}i++}};go(s.prog,0);return{out,end:p,bad}},
  count:L=>L.reduce((a,c)=>a+1+(c[0]==='L'?E.sim.count(c[2]):0),0),
  val(s,plan){return plan.length?{ok:true,n:1,miss:plan[0]===E.sim.run(s).end?'':'そのマスには止まらなかった。前半の動きを地図に残したから、続きを考えよう。'}:{ok:false,msg:'止まると思うマスを、地図でタップしよう。'}},
  lazy:()=>[],opt:s=>({n:1,plan:[E.sim.run(s).end]}),
  gen(r,q){const a=()=>['f',ri(r,1,3)],t=()=>[r()<.5?'r':'l'],L=(n,b)=>['L',n,b];const P=[()=>[a(),t(),a()],()=>[a(),t(),a(),t(),a()],()=>[L(ri(r,2,3),[['f',1],t(),['f',1],t()])],()=>[a(),t(),L(ri(r,2,3),[a(),t()])],()=>[L(2,[L(2,[['f',1],t()]),a()]),t(),a()],()=>[L(ri(r,5,7),[['i']])],()=>[a(),t(),L(ri(r,6,8),[['i']])],()=>[L(ri(r,4,6),[['i']]),['l'],L(ri(r,3,5),[['i']])]][q.k]();
    const c=shuf(r,seq(q.C*q.R)),s={C:q.C,R:q.R,p:c[0],d:ri(r,0,3),wall:c.slice(1,1+q.wall),prog:P},o=E.sim.run(s);const turn=o.out.some((x,i)=>i&&x.d!==o.out[i-1].d);return o.bad||o.end===s.p||!turn||new Set(o.out.map(x=>x.p)).size<Math.min(5,3+q.k)?null:s},
  h2(s){const o=E.sim.run(s).out,m=o[Math.ceil(o.length/2)-1];return`半分まで進んだところを、地図に出した。今は${['上','右','下','左'][m.d]}を向いている。ここから続きを考えよう。`},
  code:s=>{const f=(L,t)=>L.flatMap(c=>c[0]==='L'?[t+`${c[1]}回 くり返す {`,...f(c[2],t+'　'),t+'}']:[t+({f:()=>`進む(${c[1]})`,r:()=>'右を向く()',l:()=>'左を向く()',i:()=>'もし(前がかべ) { 右を向く() } ちがえば { 進む(1) }'})[c[0]]()]);return f(s.prog,'')}
};

/* 8 シートしき：形を四角に分ける。plan=[[x,y,w,h],…] */
E.cut={
  cells:(s,[x,y,w,h])=>seq(h).flatMap(j=>seq(w).map(i=>(y+j)*s.C+x+i)),
  done:(s,plan)=>new Set(plan.flatMap(r=>E.cut.cells(s,r))),
  val(s,plan){const l=s.on.length-E.cut.done(s,plan).size;return l?{ok:false,msg:`まだ、しいていない所が${l}マスある。`}:{ok:true,n:plan.length}},
  lazy(s){const o=[],S=new Set(s.on);for(let y=0;y<s.R;y++)for(let x=0;x<s.C;x++)if(S.has(y*s.C+x)){let w=1;while(x+w<s.C&&S.has(y*s.C+x+w))w++;o.push([x,y,w,1]);x+=w}return o},
  opt(s){const S=new Set(s.on),rects=c=>{const x=c%s.C,y=Math.floor(c/s.C),o=[];let W=s.C-x;for(let h=1;y+h<=s.R;h++){let w=0;while(w<W&&S.has((y+h-1)*s.C+x+w))w++;W=w;if(!W)break;for(let k=W;k>0;k--)o.push([x,y,k,h])}return o.sort((a,b)=>b[2]*b[3]-a[2]*a[3])};
    for(let d=1;d<12;d++){const go=plan=>{let c=-1;for(const i of s.on)if(S.has(i)){c=i;break}if(c<0)return plan;if(plan.length>=d)return null;for(const r of rects(c)){const q=E.cut.cells(s,r);q.forEach(i=>S.delete(i));const z=go([...plan,r]);q.forEach(i=>S.add(i));if(z)return z}return null};const z=go([]);if(z)return{n:z.length,plan:z}}},
  greedy(s){const S=new Set(s.on),o=[];while(S.size){let b=null;for(const c of S){const x=c%s.C,y=Math.floor(c/s.C);let W=s.C-x;for(let h=1;y+h<=s.R&&W;h++){let w=0;while(w<W&&S.has((y+h-1)*s.C+x+w))w++;W=w;if(W&&(!b||W*h>b[2]*b[3]))b=[x,y,W,h]}}o.push(b);E.cut.cells(s,b).forEach(i=>S.delete(i))}return o},
  gen(r,q){const S=new Set();for(let k=0;k<q.k;k++){const w=ri(r,1,4),h=ri(r,2,4),x=ri(r,0,q.C-w),y=ri(r,0,q.R-h);if(w*h>9)return null;const c=E.cut.cells(q,[x,y,w,h]);if(k&&!c.some(i=>S.has(i)))return null;c.forEach(i=>S.add(i))}return S.size>q.C*q.R*.72?null:{C:q.C,R:q.R,on:[...S].sort((a,b)=>a-b)}},
  waste(s,plan){const m=plan.reduce((a,b)=>b[2]*b[3]<a[2]*a[3]?b:a);return`いちばん小さいシートは、${m[2]*m[3]}マス分だけ。となりのシートとつなげるか、切る向きをたてと横で変えてみよう。`},
  h2(s,o){const m=o.plan.reduce((a,b)=>b[2]*b[3]>a[2]*a[3]?b:a);return`最短のときのシートの1つは、横${m[2]}マス・たて${m[3]}マス。`},
  part:(s,p)=>p.slice(0,Math.ceil(p.length/2)),
  code:(s,p)=>p.map((r,i)=>`シートをしく(横${r[2]}, たて${r[3]})`)
};

/* 9 ダンス手順書：同じくり返しを、1つにまとめる。plan=[{p:道すじ,i,j},…] */
const LK=x=>JSON.stringify(x);
E.loop={
  cost:L=>L.reduce((a,c)=>a+1+(c.b?E.loop.cost(c.b):0),0),
  flat:L=>L.flatMap(c=>c.b?seq(c.r).flatMap(()=>E.loop.flat(c.b)):[c]),
  per(L){for(let u=1;u<=L.length/2;u++)if(L.length%u===0&&L.every((c,i)=>i<u||LK(c)===LK(L[i-u])))return u;return 0},
  sub(T,o){let L=T;for(const q of o.p===''?[]:String(o.p).split('.'))L=L[q].b;return L.slice(o.i,o.j+1)},
  at(s,plan){const T=s.a.split('');for(const o of plan){let L=T;for(const q of o.p)L=L[q].b;if(o.x){const c=L[o.i];L.splice(o.i,1,...seq(c.r).flatMap(()=>JSON.parse(LK(c.b))));continue}const g=L.slice(o.i,o.j+1),u=E.loop.per(g);L.splice(o.i,g.length,{r:g.length/u,b:JSON.parse(LK(g.slice(0,u)))})}return T},
  val:(s,plan)=>E.loop.at(s,plan).some(c=>c.b)?{ok:true,n:E.loop.cost(E.loop.at(s,plan))}:{ok:false,msg:'まだ、くり返しをまとめていない。'},
  lazy:()=>[],lazyN:s=>s.a.length,
  best(a,M={}){if(M[a])return M[a];if(a.length===1)return M[a]=[a];let b=a.split('');const u=E.loop.per(b);if(u){const t=[{r:a.length/u,b:E.loop.best(a.slice(0,u),M)}];if(E.loop.cost(t)<E.loop.cost(b))b=t}for(let i=1;i<a.length;i++){const t=[...E.loop.best(a.slice(0,i),M),...E.loop.best(a.slice(i),M)];if(E.loop.cost(t)<E.loop.cost(b))b=t}return M[a]=b},
  opt(s){const t=E.loop.best(s.a),ops=[];const go=(L,p)=>{const at=[];let k=0;L.forEach((c,i)=>{const n=c.b?E.loop.flat([c]).length:1;at.push([k,k+n-1]);k+=n});for(let i=L.length-1;i>=0;i--)if(L[i].b)ops.push({p,i:at[i][0],j:at[i][1]});L.forEach((c,i)=>c.b&&go(c.b,[...p,i]))};go(t,[]);return{n:E.loop.cost(t),plan:ops,t}},
  gen(r){const K=shuf(r,['R','L','J','T']),u=K[0].repeat(ri(r,2,3))+(r()<.6?K[1].repeat(ri(r,1,3)):'')+(r()<.4?K[2]:''),n=ri(r,2,3);let a=u.repeat(n);if(r()<.6)a=r()<.5?K[2]+a:a+K[3].repeat(ri(r,1,3));return a.length>16||a.length<8?null:{a}},
  waste(s,plan){let f=null;const go=L=>{for(let n=L.length;n>1;n--)for(let i=0;i+n<=L.length;i++){const g=L.slice(i,i+n),u=E.loop.per(g);if(u&&1+E.loop.cost(g.slice(0,u))<E.loop.cost(g)&&!f)f=g.length/u}L.forEach(c=>c.b&&go(c.b))};go(E.loop.at(s,plan));return f?`まだ、同じ形が${f}回つづいている所がある。`:'小さくまとめすぎて、もっと長いくり返しがかくれたかも。「全部消す」でほどいて、いちばん長い形から探そう。'},
  h2(s,o){const L=o.t.filter(c=>c.b).sort((a,b)=>E.loop.flat([b]).length-E.loop.flat([a]).length)[0];return`最短では、「${E.loop.flat(L.b).map(c=>STEPS[c][0]).join('・')}」のくり返しを${L.r}回にまとめる。`},
  part:(s,p)=>p.slice(0,Math.ceil(p.length/2)),
  code:(s,p)=>{const f=(L,t)=>L.flatMap(c=>c.b?[t+`${c.r}回 くり返す {`,...f(c.b,t+'　'),t+'}']:[t+STEPS[c][0]+'()']);return f(E.loop.at(s,p),'')}
};
const STEPS={R:['右','→'],L:['左','←'],J:['ジャンプ','↑'],T:['回る','↻']};

/* 10 へんしんマシン：例を全部満たす命令カードを選ぶ。x=入れる数 r=本当のきまり n=カードの数 c=カード t=はじめての数。plan=[カードの番号,…] */
E.rule={one:1,
  ap:(v,[k,a])=>k==='+'?v+a:k==='-'?v-a:k==='*'?v*a:v/a,
  go:(ops,x)=>ops.reduce((o,c)=>[...o,E.rule.ap(o.at(-1),c)],[x]),
  y:(s,x)=>E.rule.go(s.r,x).at(-1),
  out:(s,plan,x)=>E.rule.go(plan.map(i=>s.c[i]),x).at(-1),
  hit:(s,plan)=>s.x.every(x=>Math.abs(E.rule.out(s,plan,x)-E.rule.y(s,x))<1e-9),
  all(s){const o=[];const go=p=>{if(p.length===s.n){o.push(p);return}s.c.forEach((_,i)=>p.includes(i)||go([...p,i]))};go([]);return o},
  val(s,plan){if(plan.length<s.n)return{ok:false,msg:`マシンに入れるカードが、あと${s.n-plan.length}まいいるよ。`};const b=s.x.find(x=>Math.abs(E.rule.out(s,plan,x)-E.rule.y(s,x))>1e-9),g=s.x.filter(x=>Math.abs(E.rule.out(s,plan,x)-E.rule.y(s,x))<1e-9),F=v=>+v.toFixed(1);
    return{ok:true,n:1,miss:b===undefined?'':`${g.length?`${g.join('と')}では合っている。でも、`:''}${b}を入れると${F(E.rule.out(s,plan,b))}になった。ノートでは${E.rule.y(s,b)}。${g.length?'1つだけでなく、3つとも合うカードを探そう。':''}`}},
  lazy:()=>[],opt:s=>({n:1,plan:E.rule.all(s).find(p=>E.rule.hit(s,p))}),
  gen(r){const n=r()<.45?1:2,a=ri(r,2,4),b=ri(r,1,6),rr=n===1?[[['+',b+1],['*',a],['-',b]][ri(r,0,2)]]:[[['*',a],['+',b]],[['+',b],['*',a]],[['*',a],['-',Math.min(b,a)]]][ri(r,0,2)],x=shuf(r,seq(9).map(i=>i+1)).slice(0,2).concat(10).map(v=>rr[0][0]==='-'?v+b:v),c=[...rr],s={x,r:rr,n,c,t:ri(r,12,20)},d=E.rule.y(s,x[0])-x[0];
    const add=q=>{if(q[1]>0&&!c.some(k=>LK(k)===LK(q)))c.push(q)};add(d>=0?['+',d]:['-',-d]);add(['*',a===2?3:2]);add(['+',b+2]);s.c=shuf(r,c.slice(0,n+2));const A=E.rule.all(s);return A.some(p=>!E.rule.hit(s,p)&&E.rule.out(s,p,x[0])===E.rule.y(s,x[0]))?s:null},
  h2(s){const a=E.rule.y(s,1000)-E.rule.y(s,999);return a===1?'入れる数と出る数の差は、どれも同じ。いくつちがう？':a>=1?`入れる数が1大きくなると、出る数は${a}ずつ大きくなる。`:'入れる数が2大きくなっても、出る数は1しか大きくならない。'},
  code:(s,p)=>['マシン(数) {',...p.map(i=>`　数 = 数 ${{'+':'＋','-':'−','*':'×','/':'÷'}[s.c[i][0]]} ${s.c[i][1]}`),'　数を出す','}',...s.x.slice(0,2).map(x=>`マシン(${x})　→ ${E.rule.y(s,x)}`),`マシン(${s.t})　→ ${E.rule.y(s,s.t)}`]
};

/* 11 まいごの放送：少ない言葉で1人に決める。plan=[特ちょうの種類,…] */
const TR={col:['赤い服','青い服','黄色い服','白い服'],hat:['ぼうし','リボン','ぼうしなし'],pat:['しまもよう','水玉もよう','もようなし'],eye:['めがね','めがねなし'],hold:['風船を持つ','かさを持つ','何も持たない']},TK=Object.keys(TR);
E.find={
  rest:(s,plan)=>s.ch.filter((c,i)=>plan.every(k=>c[k]===s.ch[s.t][k])),
  val(s,plan){if(!plan.length)return{ok:false,msg:'放送で言う言葉を、選んでみよう。'};const l=E.find.rest(s,plan).length;return{ok:true,n:plan.length,miss:l>1?`その言葉だと、${l}人があてはまる。1人に決まる言葉を探そう。`:''}},
  lazy:()=>[...TK],
  opt(s){for(let n=1;n<=TK.length;n++){for(let m=0;m<1<<TK.length;m++){const p=TK.filter((_,i)=>m>>i&1);if(p.length===n&&E.find.rest(s,p).length===1)return{n,plan:p}}}return null},
  num(s,n){let k=0;for(let m=0;m<1<<TK.length;m++){const p=TK.filter((_,i)=>m>>i&1);if(p.length===n&&E.find.rest(s,p).length===1)k++}return k},
  gen(r,q){const ch=seq(q.n).map(()=>Object.fromEntries(TK.map(k=>[k,ri(r,0,TR[k].length-1)])));if(new Set(ch.map(LK)).size<q.n)return null;const s={ch,t:ri(r,0,q.n-1)},o=E.find.opt(s);return o&&o.n===q.m&&E.find.num(s,q.m)<=q.u?s:null},
  waste(s,plan){const k=plan.find(k=>E.find.rest(s,plan.filter(q=>q!==k)).length===1);return k?`「${TR[k][s.ch[s.t][k]]}」は、言わなくても1人に決まる。`:'むだな言葉はない。でも、もっと人数がへる言葉を選ぶと、数を少なくできる。'},
  h2:(s,o)=>`最短では、「${TR[o.plan[0]][s.ch[s.t][o.plan[0]]]}」を使う。`,
  part:(s,p)=>p.slice(0,Math.ceil(p.length/2)),
  code:(s,p)=>['さがす(','　'+p.map(k=>`「${TR[k][s.ch[s.t][k]]}」`).join(' かつ '),')']
};
/* これまでの6つも、プログラム風に書き出す */
E.wipe.code=(s,p)=>p.map(a=>`ふく(${a[0]==='r'?'横':'たて'}, ${+a.slice(1)+1}番)`);
E.route.code=(s,p)=>[...p.map(i=>`行く("${SHOP[s.nm?s.nm[i]:i]}")`),'行く("家")'];
E.grill.code=(s,p)=>p.filter(t=>t.length).map(t=>`焼く(${t.map(c=>SEN[parseInt(c)].n+(c.at(-1)==='a'?'の表':'のうら')).join(', ')})`);
E.sched.code=(s,p)=>p.map(i=>`${s.t[i].w?'始めておく':'やる'}("${s.t[i].n}")${s.t[i].q.length?`　// 「${s.t[s.t[i].q[0]].n}」のあと`:''}`);
E.books.code=(s,p)=>p.map(([v,i])=>`動かす(${v}巻, 左から${i+1}番目へ)`);
E.bridge.code=(s,p)=>p.map((g,k)=>`${k%2?'もどる':'わたる'}(${g.map(i=>s.t[i]+'分の人').join(', ')})`);
if(typeof module!=='undefined')module.exports={E,rng,ri,shuf,seq};
