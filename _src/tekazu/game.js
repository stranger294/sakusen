const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let WEAR={};
{
const calm=()=>st?.mv==null?matchMedia('(prefers-reduced-motion:reduce)').matches:!st.mv,setCalm=()=>document.documentElement.classList.toggle('calm',calm()),PER=5;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const W=Object.fromEntries(WORLDS.map(w=>[w.id,w])),ALL=WORLDS.flatMap(w=>DATA[w.id].map((s,i)=>({id:w.id+(i+1),w:w.id,i,s,t:w.t[i]}))),BY=Object.fromEntries(ALL.map(x=>[x.id,x]));
const face=(m='ok',w=WEAR)=>`<svg viewBox="-68 -152 136 164" aria-hidden="true" data-tk="1">${teka({m,w})}</svg>`;

/* ---- 保存：localStorage と IndexedDB の2か所 ---- */
const KEY='herase-tekazu-1',UKEY='herase-tekazu-users',MAXU=4,UC=['#ff7f5c','#2b6fc4','#58a94e','#9a5fd6','#e0a100','#d9539b'];let st=null,saveNG=false,US={},ur=null;
const keyOf=id=>id==='u1'?KEY:KEY+'-'+id,me=()=>ur.list.find(u=>u.id===ur.cur)||ur.list[0];
const goodU=x=>{if(!x||!Array.isArray(x.list))return null;const seen={},list=x.list.filter(u=>u&&/^u\d{1,4}$/.test(u.id)&&!seen[u.id]&&(seen[u.id]=1)).slice(0,MAXU).map(u=>({id:u.id,n:String(u.n||'').trim().slice(0,10)||'プレイヤー',c:Math.min(5,Math.max(0,+u.c||0))}));return list.length?{list,cur:list.some(u=>u.id===x.cur)?x.cur:list[0].id,no:Math.max(+x.no||1,...list.map(u=>+u.id.slice(1))),at:+x.at||0}:null};
const OWN0=()=>({start:'07:00',t:[{n:'着がえる',h:5,w:0,q:-1},{n:'パンを焼く',h:1,w:5,q:-1},{n:'朝ごはんを食べる',h:12,w:0,q:1},{n:'歯をみがく',h:4,w:0,q:2},{n:'持ち物をたしかめる',h:3,w:0,q:-1}]});
const fresh=()=>({v:1,s:{},n:0,cut:0,mix:0,log:[],eq:{},own:OWN0(),snd:1,w:'wipe',at:0});
const N=(x,a=0,b=1e6)=>Math.min(b,Math.max(a,Math.floor(+x||0)));
const good=x=>{if(!x||typeof x!=='object'||!x.s||typeof x.s!=='object')return null;const o=fresh();
  for(const[k,r]of Object.entries(x.s))if(BY[k]&&r)o.s[k]={best:N(r.best),done:r.done?1:0,st:N(r.st),day:String(r.day||'').slice(0,10),tries:N(r.tries)};
  o.n=N(x.n);o.cut=N(x.cut);o.mix=N(x.mix);o.log=(Array.isArray(x.log)?x.log:[]).slice(-400).map(l=>[String(l[0]).slice(0,10),String(l[1]).slice(0,40),N(l[2]),N(l[3])]);
  for(const k of['hat','face','color']){const i=ITEMS.findIndex(t=>t.id===x.eq?.[k]&&t.k===k);if(i>=0&&i<Math.floor(o.n/PER))o.eq[k]=ITEMS[i].id}
  if(Array.isArray(x.own?.t)&&x.own.t.length)o.own={start:/^\d\d:\d\d$/.test(x.own.start)?x.own.start:'07:00',t:x.own.t.slice(0,7).map(t=>({n:String(t.n||'').slice(0,20),h:N(t.h,0,240),w:N(t.w,0,240),q:Number.isInteger(t.q)?t.q:-1}))};
  o.snd=x.snd===0?0:1;if(x.mv===0||x.mv===1)o.mv=x.mv;o.w=W[x.w]?x.w:'wipe';o.at=+x.at||0;return o};
const idb=(mode,f)=>new Promise(done=>{try{const q=indexedDB.open('herase-tekazu',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onerror=()=>done(null);q.onsuccess=()=>{try{const t=q.result.transaction('k',mode),r=f(t.objectStore('k'));t.oncomplete=()=>{done(r.result);q.result.close()};t.onerror=()=>done(null)}catch(e){done(null)}}}catch(e){done(null)}});
const put=(k,t)=>{try{localStorage.setItem(k,t);saveNG=false}catch(e){saveNG=true}idb('readwrite',o=>o.put(t,k)).then(r=>{if(r!=null)saveNG=false})};
const save=()=>{st.at=Date.now();put(keyOf(ur.cur),JSON.stringify(st))},saveU=()=>{ur.at=Date.now();put(UKEY,JSON.stringify(ur))};
const load=async(k,ok)=>{const P=t=>{try{return ok(JSON.parse(t))}catch(e){return null}};let a=null;try{a=P(localStorage.getItem(k))}catch(e){}const b=P(await Promise.race([idb('readonly',o=>o.get(k)),new Promise(r=>setTimeout(r,900))]));if(a&&!b)idb('readwrite',o=>o.put(JSON.stringify(a),k));return !a?b:!b?a:b.at>a.at?b:a};
const loadAll=async()=>{ur=await load(UKEY,goodU)||{list:[{id:'u1',n:'プレイヤー1',c:0}],cur:'u1',no:1,at:0};await Promise.all(ur.list.map(async u=>{US[u.id]=await load(keyOf(u.id),good)||fresh()}));return US[ur.cur]};
const nItems=()=>Math.min(ITEMS.length,Math.floor(st.n/PER)),doneIn=w=>ALL.filter(x=>x.w===w&&st.s[x.id]?.done).length;

/* ---- 音 ---- */
let ac=null;const wake=()=>{if(!st?.snd)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch(e){ac=null}};
const tone=(f,at,len,type='triangle',vol=.14,to)=>{if(!ac||!st.snd)return;try{const t=ac.currentTime+at,o=ac.createOscillator(),q=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);q.gain.setValueAtTime(vol,t);q.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(q).connect(ac.destination);o.start(t);o.stop(t+len+.02)}catch(e){}};
const hz=n=>220*Math.pow(2,n/12),sTap=()=>tone(880,0,.05,'triangle',.07),sStep=k=>tone(hz([0,2,4,7,9,12,14,16][k%8]+7),0,.16),sWin=()=>[0,4,7,12,16].forEach((x,i)=>tone(hz(x+12),i*.1,.26)),sStamp=()=>{tone(130,.55,.2,'sine',.4,45)},sSoso=()=>[7,9].forEach((x,i)=>tone(hz(x),i*.14,.2)),sItem=()=>[0,7,12,16,19,24].forEach((x,i)=>tone(hz(x+10),.7+i*.09,.4));

/* ---- 画面の切りかえ ---- */
let v='home',g=null,run=0;
const go=n=>{run++;v=n;document.querySelectorAll('.cf').forEach(e=>e.remove());WEAR=st.eq;const p=n==='play';$('cover').hidden=n!=='home';$('topb').hidden=!p;$('tabs').hidden=p||n==='who';document.body.classList.toggle('tb',!p&&n!=='who');$('view').className='wrap'+(p?' w':'');
  document.querySelectorAll('.tabs button').forEach(b=>{const on=b.dataset.v===n;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  ({home,own,waza,kiroku,play,who})[n]();scrollTo(0,0)};
const G0=()=>({pick:[],turn:0,sel:null,lazy:1});
const thumb=w=>{const s=DATA[w][w==='route'?2:w==='wipe'?1:w==='sim'?1:w==='cut'?3:0];
  if(w==='loop')return`<svg viewBox="0 0 240 130" aria-hidden="true"><rect x="10" y="12" width="220" height="106" rx="16" fill="#ffd21f" stroke="#2b2540" stroke-width="4"/><text x="120" y="42" font-size="22" fill="#2b2540" ${TXT}>3回 くり返す</text>${['→','→','↑'].map((t,i)=>`<rect x="${26+i*66}" y="54" width="56" height="52" rx="10" fill="#fff" stroke="#2b2540" stroke-width="3"/><text x="${54+i*66}" y="91" font-size="32" fill="${i>1?'#cf3125':'#0b7a8a'}" ${TXT}>${t}</text>`).join('')}</svg>`;
  if(w==='rule')return`<svg viewBox="0 0 270 130" aria-hidden="true"><rect y="96" width="270" height="14" rx="7" fill="#4a5666"/><path d="M78 96V22Q78 12 88 12H182Q192 12 192 22V96H176V62H94V96Z" fill="#7747dd" stroke="#2b2540" stroke-width="4" stroke-linejoin="round"/><rect x="94" y="62" width="82" height="34" fill="#2a1f52"/><rect x="108" y="20" width="54" height="34" rx="8" fill="#fff" stroke="#2b2540" stroke-width="3"/><text x="135" y="46" font-size="26" fill="#2b2540" ${TXT}>？</text>${[[40,2,'#ff9a5c'],[230,5,'#ffd21f']].map(([x,n,c])=>`<circle cx="${x}" cy="74" r="21" fill="${c}" stroke="#2b2540" stroke-width="4"/><text x="${x}" y="83" font-size="25" fill="#2b2540" ${TXT}>${n}</text>`).join('')}</svg>`;
  if(w==='find')return`<svg viewBox="0 0 270 130" aria-hidden="true">${[0,3,4].map((c,i)=>kid(DATA.find[2].ch[c]).replace('<svg',`<svg x="${8+i*86}" y="4" width="84" height="122"`)).join('')}</svg>`;
  if(w==='grill')return`<svg viewBox="0 0 240 130" aria-hidden="true"><rect x="10" y="12" width="220" height="106" rx="14" fill="#b9bfca" stroke="#3a3f4b" stroke-width="7"/><path d="${seq(9).map(i=>`M${32+i*22} 14v102`).join('')}${seq(4).map(i=>`M12 ${33+i*21}h216`).join('')}" stroke="#3a3f4b" stroke-width="3"/>${senbei(1,'a','','x="22" y="17" width="96" height="96"')}${senbei(2,'a','','x="122" y="17" width="96" height="96"')}</svg>`;
  if(w==='sched')return`<svg viewBox="0 0 240 130" aria-hidden="true"><defs><pattern id="hp" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#ffe2a8"/><rect width="7" height="14" fill="#ffb03a"/></pattern></defs><rect x="12" y="16" width="34" height="26" rx="7" fill="#0b7a8a"/><rect x="50" y="16" width="150" height="26" rx="7" fill="url(#hp)"/><rect x="50" y="52" width="66" height="26" rx="7" fill="#0b7a8a"/><rect x="120" y="88" width="76" height="26" rx="7" fill="#0b7a8a"/><path d="M212 10v112" stroke="#dd3b2f" stroke-width="5" stroke-dasharray="9 8" stroke-linecap="round"/></svg>`;
  return DRAW[w](s,[],null,G0()).replace(/ (role|tabindex|data-a|aria-pressed)="[^"]*"/g,'').replace(/^<div class="sm2">/,'').replace(/<ol[\s\S]*$/,'').replace('<svg','<svg aria-hidden="true"').replace(/id="(sky|nt)"/,`id="$1${w}"`).replace(/url\(#(sky|nt)\)/g,`url(#$1${w})`)};
const nextS=()=>{const a=ALL.filter(x=>x.w===st.w),b=ALL.filter(x=>x.w!==st.w);return[...a,...b].find(x=>!st.s[x.id]?.done)||ALL.find(x=>st.s[x.id]?.day!==today())||ALL[0]};
const stampCard=()=>{const k=st.n%PER,it=ITEMS[nItems()];return`<div class="stc" role="img" aria-label="スタンプカード、${k}こたまっています">${seq(PER).map(i=>i<k?`<span class="y">${HANA}</span>`:`<span>${i+1}</span>`).join('')}<span class="it">${it?'アイテム':'全部<br>集めた'}</span></div>`};
/* ---- だれが遊ぶか ---- */
let wm=null;const dot=u=>`<i class="ud" style="background:${UC[u.c]}">${esc([...u.n][0]||'')}</i>`;
function who(){const L=ur.list;$('view').innerHTML=`<section class="who"><h2>だれが遊ぶ？</h2><p class="sm">4人まで追加できる。記録・スタンプ・着せ替え・自分の段取りは、人ごとに分かれる。</p><div class="ug">${L.map(u=>{const d=US[u.id]||fresh(),n=ALL.filter(x=>d.s[x.id]?.done).length,on=u.id===ur.cur;return`<div class="uc${on?' on':''}"><button class="up" data-u="${u.id}"><svg viewBox="-68 -152 136 164" aria-hidden="true">${teka({m:n?'wow':'ok',w:{color:'',...d.eq}})}</svg><b>${dot(u)}${esc(u.n)}</b><small><span>クリア ${n}問</span> <span>スタンプ ${d.n}こ</span></small></button><button class="ue" data-ue="${u.id}" aria-label="${esc(u.n)}の名前を変える、消す">名前・消す</button></div>`}).join('')}${L.length<MAXU?`<button class="uc ua" data-ue="new"><span>＋</span>プレイヤーを追加<small>あと${MAXU-L.length}人</small></button>`:''}</div>
 ${wm?`<form class="box" id="uf">${wm.del?`<h3>「${esc(wm.n)}」の記録を消す？</h3><p>クリアの記録、スタンプ、着せ替え、自分の段取りが全部消える。元にもどせない。</p><div class="row" style="margin-top:12px"><button type="button" class="btn dg" data-udy="${wm.id}">記録を消す</button><button type="button" class="btn" data-uc="1">やめる</button></div>`:`<h3>${wm.id==='new'?'プレイヤーを追加':'名前を変える'}</h3><label for="un" class="sm">名前（10文字まで。ニックネームでOK）</label><input id="un" maxlength="10" autocomplete="off" value="${esc(wm.n)}"><p class="sm">色</p><div class="row">${UC.map((c,i)=>`<button type="button" class="us${i===wm.c?' on':''}" data-us="${i}" style="background:${c}" aria-label="色${i+1}" aria-pressed="${i===wm.c}"></button>`).join('')}</div><div class="row" style="margin-top:14px"><button class="go">${wm.id==='new'?'追加してはじめる':'保存'}</button><button type="button" class="btn" data-uc="1">やめる</button>${wm.id!=='new'&&L.length>1?`<button type="button" class="btn dg" data-ud="${wm.id}">この人を消す</button>`:''}</div>`}</form>`:''}
 <p class="sm">名前と記録は、この端末の中だけに残る。</p></section>`;if(wm)$('uf').scrollIntoView({block:'nearest'})}
const pick=id=>{ur.cur=id;st=US[id]||(US[id]=fresh());wm=null;saveU();setCalm();g=null;go('home')};
const submitU=()=>{const n=$('un').value.trim().slice(0,10);if(!n){$('un').focus();return}if(wm.id==='new'){if(ur.list.length>=MAXU)return;const id='u'+(++ur.no);ur.list.push({id,n,c:wm.c});US[id]=fresh();pick(id);save()}else{const u=ur.list.find(x=>x.id===wm.id);u.n=n;u.c=wm.c;wm=null;saveU();who()}};
const dropU=id=>{if(ur.list.length<2)return;ur.list=ur.list.filter(u=>u.id!==id);delete US[id];try{localStorage.removeItem(keyOf(id))}catch(e){}idb('readwrite',o=>o.delete(keyOf(id)));wm=null;if(ur.cur===id){ur.cur=ur.list[0].id;st=US[ur.cur];setCalm();WEAR=st.eq}saveU();who()};
document.addEventListener('submit',e=>{if(e.target.id==='uf'){e.preventDefault();if(wm&&!wm.del)submitU()}});
function home(){const U=me();$('whob').innerHTML=`${dot(U)}<b>${esc(U.n)}</b><span>かえる</span>`;const s=nextS(),dn=ALL.filter(x=>st.s[x.id]?.done).length,w=W[st.w];$('cmas').innerHTML=face(dn?'wow':'hm');
  $('say1').textContent=st.cut?`きみのおかげで、むだが ${st.cut} へったよ。`:'いつも手かずがふえちゃうんだ。もっと短いやり方、教えて！';
  $('view').innerHTML=`<section class="box next"><div><span class="sm">${st.s[s.id]?.done?'もう一度':'つぎの問題'}　${W[s.w].name}</span><h2>${s.i+1}　${s.t}</h2></div><button class="go" data-st="${s.id}">はじめる</button></section>${saveNG?'<p class="box">この画面では記録を保存できません。閉じると記録は消えます。</p>':''}
  <section class="box"><div class="cardh"><h3>仕事をえらぶ</h3><span class="sm">クリア ${dn} / ${ALL.length}</span></div><div class="wds">${WORLDS.map(x=>`<button class="wd${x.id===st.w?' on':''}" data-w="${x.id}" aria-pressed="${x.id===st.w}"><div>${thumb(x.id)}</div><span><em class="tg2">${x.th}</em>${x.name}<small>${doneIn(x.id)} / 8 クリア</small></span></button>`).join('')}<button class="wd" data-mix="1"><div>${face('hm')}</div><span><em class="tg2">5つ全部</em>ミックス問題<small>毎回ちがう問題　${st.mix}問 クリア</small></span></button></div></section>
  <section class="box" id="wbox"><div class="cardh"><h3>${w.name}</h3><span class="sm"><b>${w.th}</b>：${THINK.find(t=>t[0]===w.th)[1]}</span></div><p>${w.goal}</p><div class="map">${ALL.filter(x=>x.w===w.id).map(x=>{const r=st.s[x.id];return`<button class="st ${r?.done?'dn':''}${x.id===s.id&&!r?.done?' nx':''}" data-st="${x.id}"><b>${x.i+1}</b><span>${x.t}</span><em>${r?.done?(r.st?'スタンプ '+r.st:'最短'):r?.tries?'あと少し':''}</em></button>`}).join('')}</div></section>
  <section class="box"><div class="cardh"><h3>スタンプカード</h3><span class="sm">合計 <b class="big">${st.n}</b> こ</span></div>${stampCard()}<p class="sm">1回目で、最短か正解になったら、スタンプ1つ。5つたまると、テカズくんの着せ替えが1つ届く。同じ問題のスタンプは1日1回。ミックスは毎回もらえる。</p></section>`}

/* ---- 問題をはじめる ---- */
const start=(x)=>{const s=x.s,w=x.w,e=E[w],lp=e.lazy(s),one=!!e.one,lz=one?0:w==='sched'?e.seqSim(s,lp).n:e.lazyN?e.lazyN(s):e.val(s,lp).n;g={...G0(),x,w,s,plan:w==='grill'?[[]]:[],opt:e.opt(s),lp,lazy:lz,k:null,runs:0,last:null,win:0,hint:0,seq:0,note:'',mood:'ok',one,tr:0,tut:x.id==='loop1'&&!st.s.loop1?.done,msg:one?W[w].say:x.own&&lz===e.opt(s).n?`この予定は、どの順番でも${lz}分かかるみたい。待ち時間のある仕事を入れると、短くできるかも。`:x.own?`順番に1つずつやると、${lz}分かかる。もっと早く終わる順番を作ろう。`:w==='bridge'||w==='sched'?`ぼくがやると、${lz}${W[w].unit}かかるんだ。${g_opt(e,s)}${W[w].unit}でできるって本当？`:`ぼくのやり方だと、${lz}${W[w].unit}。${g_opt(e,s)}${W[w].unit}でできるらしいんだけど…`};if(!x.mix&&!x.own)st.w=w;go('play')};
const g_opt=(e,s)=>e.opt(s).n;
let mixLast='';const mix=()=>{const r=Math.random,ks=WORLDS.map(w=>w.id).filter(k=>k!==mixLast);let k=ks[ri(r,0,ks.length-1)];for(let i=0;i<9000;i++){if(i===6000)k='books';const q=MIX[k][ri(r,0,MIX[k].length-1)],s=E[k].gen(r,q);if(!s)continue;const e=E[k],o=(e.opt(s)||{}).n,l=e.one?9:e.lazyN?e.lazyN(s):e.val(s,e.lazy(s)).n;if(!o||l-o<(k==='route'?4:k==='books'?2:1)||(k==='wipe'&&o<3))continue;if(k==='route')s.nm=shuf(r,seq(8)).slice(0,s.shops.length);mixLast=k;return start({id:'mix',w:k,s,t:'ミックス問題',mix:1})}};
const STEP=['見る','考える','動かす','くらべる','へらす'];
const rule=()=>{const s=g.s,n=q=>SHOP[s.nm?s.nm[q]:q];return g.w==='route'&&s.pre.length?`<br><b>約束：</b>${s.pre.map(([a,b])=>`「${n(a)}」に行ってから「${n(b)}」`).join('、')}。`:g.w==='wipe'&&s.wet.length?'<br><b>約束：</b>ぬりたてのペンキは、ふいてはいけない。うすい矢印は使えない。':''};
const nPlan=()=>g.w==='grill'?g.plan.flat().length:g.plan.length;
function play(){const x=g.x,w=W[g.w],live=g.k==null,u=w.unit,on=g.win?-1:g.run?2:g.cmp?3:nPlan()?(g.runs?4:1):0,mx=Math.max(g.lazy,g.last||0);
  $('steps').innerHTML=STEP.map((t,i)=>`<li class="${i===on?'on':''}">${t}</li>`).join('');
  const bar=(n,t,c,q)=>`<div class="bar"><span>${t}</span><div><u class="${c}" style="width:${n?n/mx*100:0}%"></u></div><b>${n||q}${n?`<small style="font-size:14px">${u}</small>`:''}</b></div>`;
  $('view').innerHTML=`<div class="play"><div class="sth"><span class="sm"><em class="tg2">${x.mix?'？':w.th}</em>${x.own?'自分の段取り':x.mix?'ミックス　'+w.name:w.name+'　'+(x.i+1)}</span><h2>${esc(x.t)}</h2><p>${w.goal}</p></div>
  <div><section class="bd${g.run?' mv':''}" id="bd">${DRAW[g.w](g.s,g.show||g.plan,g.k,g)}</section>
  ${g.w==='bridge'&&live&&!g.win?`<div class="act"><button class="btn" data-c="cross" style="grid-column:1/-1;background:var(--ye);color:var(--yt);border-color:var(--yl)" ${g.pick.length?'':'disabled'}>${g.pick.length?g.pick.map(i=>g.s.t[i]+'分').join('と')+'の人が、':''}${g.plan.length%2?'もどる':'わたる'}</button></div>`:''}
  <p class="how">${live?w.how+rule():''}</p></div>
  <aside><div class="talk">${face(g.mood)}<div id="msg" aria-live="polite">${esc(g.msg)}</div></div>
  ${g.one?'':`<div class="bars" aria-label="かかる手かずの比べ">${bar(g.lazy,x.own?'1つずつ':'テカズ','a')}${bar(g.last,'きみ','b','？')}${bar(g.opt.n,'最短','c')}</div>`}
  ${g.note}
  ${g.win||(g.cmp&&g.note)?'':`<div class="act"><button class="go" data-c="${g.run?'skip':'run'}">${g.run?'早送り':g.one?'これで動かす':'この手順で動かす'}</button><button class="btn" data-c="undo" ${g.run||!(nPlan()||g.pick.length||g.sel)?'disabled':''}>1つもどす</button><button class="btn" data-c="clear" ${g.run||!nPlan()?'disabled':''}>全部消す</button><button class="btn" data-c="hint" ${g.run||g.hint>=3?'disabled':''}>${g.hint===2?'ヒント3（スタンプなし）':`ヒント ${Math.min(g.hint+1,3)}/3`}</button>${g.one?'':`<button class="btn" data-c="lazy" ${g.run?'disabled':''}>${x.own?'1つずつを見る':'テカズのを見る'}</button>`}</div>`}</aside></div>`}
const paint=()=>{const f=document.activeElement?.dataset?.a;play();if(f){const q=document.querySelector(`#bd [data-a="${f}"]`);q?.focus({preventScroll:true})}};

/* ---- 動かす ---- */
const anim=async(plan,sq,miss)=>{const me=++run;g.run=1;g.seq=sq;g.show=plan;g.pick=[];g.sel=null;const isT=g.w==='sched',total=isT?E.sched[sq?'seqSim':'sim'](g.s,plan).n:g.w==='route'?E.route.cells(g.s,plan,true).length-1:g.w==='sim'?(n=>miss?Math.ceil(n/2):n)(E.sim.run(g.s).out.length):g.w==='loop'?g.s.a.length:g.w==='rule'?(g.s.x.length+(miss?0:1))*(g.s.n+2):plan.length,step=isT?total/70:1,MS={wipe:1050,grill:1000,books:950,cut:480,loop:440,rule:430,find:1050,sim:480,sched:95,route:Math.max(150,Math.min(330,8500/total))},ms=(k,p)=>g.w==='bridge'?750+E.bridge.cost(g.s,p[k-1])*110:MS[g.w];
  g.k=0;g.skip=0;paint();const top=$('bd').getBoundingClientRect().top;if(top<70||top>innerHeight*.6)$('bd').scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'});
  await nap(calm()?0:450);if(me!==run)return false;
  for(let k=step;;k+=step){if(k>total-1e-6||g.skip||calm())k=total;const t=calm()?450:g.skip?250:ms(k,plan);g.k=k;$('bd').style.setProperty('--ms',t+'ms');$('bd').innerHTML=DRAW[g.w](g.s,plan,k,g);sMove(k,step,plan);await nap(t);if(me!==run)return false;if(k>=total)break}
  await nap(calm()?100:650);if(me!==run)return false;g.run=0;return true};
let nk=null;const nap=t=>new Promise(r=>{nk=r;setTimeout(r,t)});
/* 動きに合わせた音 */
const sMove=(k,step,plan)=>{const w=g.w;if(w==='loop'){const c=g.s.a[k-1];tone(130,0,.12,'sine',.3,50);tone(hz({R:7,L:4,J:16,T:12}[c]),0,.2);if(c==='J')tone(hz(19),.1,.2);if(c==='T')tone(hz(7),.1,.25,'triangle',.12,hz(24))}
  else if(w==='sched'){if(Math.round(k/step)%8===0)tone(1200,0,.03,'square',.02)}else if(w==='route'){const L=E.route.cells(g.s,plan,true);tone(hz(k%2?7:9),0,.07,'triangle',.09);if(g.s.shops.includes(L[k])||k===L.length-1)[12,16,19].forEach((x,i)=>tone(hz(x),i*.06,.14))}
  else if(w==='wipe')tone(500,0,.7,'triangle',.07,1500);else if(w==='grill'){tone(3200,0,.25,'square',.012);tone(hz(7),0,.1)}else if(w==='bridge'){seq(5).forEach(i=>tone(hz(i%2?0:3),i*.17,.06,'triangle',.1))}else if(w==='rule'){const P=g.s.n+2,i=Math.floor((k-1)/P),j=(k-1)%P,X=[...g.s.x,g.s.t][i];if(j===P-1){Math.abs(E.rule.out(g.s,plan,X)-E.rule.y(g.s,X))<1e-9?[12,16].forEach((x,q)=>tone(hz(x),q*.08,.15)):tone(220,0,.25,'sawtooth',.06,150)}else tone(hz(j*3),0,.1,'square',.04)}else sStep(k)};
const back=()=>{g.k=null;g.show=null;g.seq=0};
async function doRun(){const e=E[g.w],plan=g.w==='grill'?g.plan.filter(t=>t.length):g.plan,r=e.val(g.s,plan);
  if(!r.ok){g.mood='hm';g.msg=r.msg+(nPlan()?'':' まず、手順を作ってみよう。');g.note='';paint();return}
  g.note='';g.cmp=0;g.mood='hm';g.msg='よし、やってみるね。';if(!await anim(plan,0,r.miss))return;
  if(r.miss){g.runs++;g.cmp=1;g.mood='hm';g.msg=g.w==='rule'?'おしい！ ノートとちがう数が出てきちゃった。':g.one?'おしい！ どこで考えとずれたかな。':'まだ、あてはまる子が何人もいるみたい。';g.note=`<div class="win st2"><h2>もう一度、考えよう</h2><p>${r.miss}</p><div class="row"><button class="go" data-c="more">なおす</button></div></div>`;if(g.w==='sim'){g.tr=g.k;back();g.plan=[]}if(!g.x.mix&&!g.x.own)(st.s[g.x.id]||(st.s[g.x.id]={best:0,done:0,st:0,day:'',tries:0})).tries++;sSoso();save();paint();see();return}
  g.last=r.n;g.runs++;g.cmp=1;const x=g.x,u=W[g.w].unit,best=r.n===g.opt.n;
  if(!x.mix&&!x.own){const q=st.s[x.id]||(st.s[x.id]={best:0,done:0,st:0,day:'',tries:0});q.tries++;const old=q.best||g.lazy,nw=Math.min(old,r.n);st.cut+=Math.max(0,Math.min(g.lazy,old)-nw);q.best=nw}
  if(best)win();else{g.mood=r.n<g.lazy?'ok':'hm';const d=r.n-g.opt.n;g.msg=r.n<g.lazy?`ぼくより${g.lazy-r.n}${u}も短い！ まだ${d}${u}へらせるみたい。`:'できた！ でも、ぼくと同じくらいかかったね。もっとへらせるはず。';
    g.note=`<div class="win st2"><h2>あと${d}${u}へらせる</h2><p><b>むだを見つけよう：</b>${esc(e.waste(g.s,plan))}</p><div class="row"><button class="go" data-c="more">この手順をなおす</button></div></div>`;back0();sSoso();save();paint();see()}}
const back0=()=>{if(!['sched','find'].includes(g.w))back()};
const see=()=>{const n=document.querySelector('.win');if(n&&innerWidth<=760)n.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'})};
function win(){const x=g.x,w=W[g.w],r=st.s[x.id],first=g.runs===1&&g.hint<3,can=!x.own&&first&&(x.mix||r.day!==today());let it=null;if(x.mix){st.mix++;st.cut+=Math.max(0,g.lazy-g.opt.n)}
  if(can){const b=nItems();st.n++;if(r){r.st++;r.day=today()}if(nItems()>b)it=ITEMS[nItems()-1]}
  if(r)r.done=1;st.log.push([today(),x.mix?'ミックス：'+w.name:x.own?'自分の段取り':w.name+' '+x.t,g.opt.n,g.lazy]);st.log=st.log.slice(-400);save();
  g.win=1;g.mood='wow';g.msg=x.own?(g.lazy===g.opt.n?`${g.opt.n}分。これがいちばん早いよ。`:`${g.lazy}分が、${g.opt.n}分になった！`):g.one?'当たった！ すごい、教えてくれてありがとう。':`${g.lazy}${w.unit}が、${g.opt.n}${w.unit}に！ 教えてくれてありがとう。`;
  g.ask=x.mix?shuf(Math.random,[g.w,...shuf(Math.random,WORLDS.map(q=>q.id).filter(q=>q!==g.w)).slice(0,2)]):null;g.res={can,it,first};winNote();sWin();if(can)sStamp();if(it)sItem();paint();see();party()}
/* クリアの紙ふぶき */
const party=()=>{if(calm())return;const d=document.createElement('div');d.className='cf';d.setAttribute('aria-hidden','true');d.innerHTML=seq(44).map(i=>`<i style="left:${Math.random()*100}%;background:${['#ffd21f','#ff7f5c','#0b9db2','#7747dd','#58b368','#ff6fa3'][i%6]};animation-delay:${Math.random()*.7}s;animation-duration:${1.7+Math.random()*1.4}s;--x:${Math.random()*160-80}px"></i>`).join('');document.body.append(d);setTimeout(()=>d.remove(),4200)}
const clock=m=>{const[a,b]=st.own.start.split(':').map(Number),t=a*60+b+m;return Math.floor(t/60)%24+':'+String(t%60).padStart(2,'0')};
function winNote(ans){const x=g.x,w=W[g.w],{can,it,first}=g.res;if(ans)g.ans=ans;ans=g.ans;
  const wz=`<div class="wz"><b>技「${w.skill}」</b> <em class="tg2">${w.th}</em><br>${w.why}<br><span class="sm">ふだんなら：${w.life}</span></div>`,cd=`<div class="cdx"><b>今の手順を、プログラム風に書くと</b><pre>${esc(E[g.w].code(g.s,g.w==='grill'?g.plan.filter(t=>t.length):g.plan).join('\n'))}</pre><p>${w.pg}</p><p class="sm">こんなところにも：${w.at}</p></div>`;
  g.note=`<div class="win"><h2>${g.one?'せいかい！':'最短！'}</h2>
  ${x.own?`<p>この順番でやると、${clock(0)}に始めて${clock(g.opt.n)}に終わる。</p><ol class="tt">${E.sched.sim(g.s,g.plan).rows.map(q=>`<li><b>${clock(q.a)}</b><span>${esc(g.s.t[q.i].n)}${g.s.t[q.i].w?`<br><span class="sm">${clock(q.c)}にできあがる</span>`:''}</span></li>`).join('')}</ol>`
   :g.ask&&!ans?`<p><b>今の問題で、いちばんきいた技はどれ？</b></p><div class="row">${g.ask.map(q=>`<button class="ch" data-q="${q}">${W[q].skill}</button>`).join('')}</div>`
   :`${ans?`<p><b>${ans===g.w?'そのとおり。':`「${W[ans].skill}」も大事。いちばんきいたのは、こっち。`}</b></p>`:''}${wz}`}
  ${g.ask&&!ans?'':cd}
  ${can?`<div class="hk">${HANA}<span>1回目で${g.one?'正解':'最短'}。スタンプ1つ！</span></div>`:!x.own&&!first?`<p class="sm">${g.hint>=3?'ヒント3を使ったので、スタンプはなし。':'動かして、見なおして、たどり着いた。'}別の日に、1回目でのスタンプをねらおう。</p>`:''}
  ${it?`<div class="got"><svg viewBox="-68 -152 136 164">${teka({m:'wow',w:{[it.k]:it.id}})}</svg><span>アイテム「${it.n}」が届いた。「技とアイテム」で着せられるよ。</span></div>`:''}
  <div class="row">${x.own?'<button class="go" data-v="own">予定にもどる</button>':x.mix?'<button class="go" data-mix="1">つぎのミックス</button>':'<button class="go" data-c="next">つぎの問題</button>'}<button class="btn" data-v="home">ホーム</button></div></div>`}

/* ---- 盤面をさわった時 ---- */
const TAP={
 sim:a=>{g.plan=[+a]},
 rule:a=>{const i=+a.slice(1);if(a[0]==='s'){g.plan.splice(i,1);return}const o=g.plan.indexOf(i);if(o>=0){g.plan.splice(o,1);return}if(g.plan.length>=g.s.n){if(g.s.n===1){g.plan=[i];return}return'カードを入れる所はいっぱい。入れたカードをタップすると、外せるよ。'}g.plan.push(i)},
 find:a=>{const i=g.plan.indexOf(a);i<0?g.plan.push(a):g.plan.splice(i,1)},
 cut:a=>{const i=+a.slice(1);if(a[0]==='x'){g.plan.splice(i,1);g.sel=null;return}if(!g.sel){g.sel=i+1;return}const s=g.s,b=g.sel-1,x=Math.min(b%s.C,i%s.C),y=Math.min(Math.floor(b/s.C),Math.floor(i/s.C)),r=[x,y,Math.abs(b%s.C-i%s.C)+1,Math.abs(Math.floor(b/s.C)-Math.floor(i/s.C))+1],D=E.cut.done(s,g.plan),c=E.cut.cells(s,r);g.sel=null;if(c.some(q=>!s.on.includes(q)))return'その四角だと、床からはみ出すよ。';if(c.some(q=>D.has(q)))return'ほかのシートと重なるよ。';g.plan.push(r)},
 loop:a=>{const S=g.sel;if(a==='no'){g.sel=null;return}if(a==='go'){g.sel=null;if(S&&E.loop.per(E.loop.sub(E.loop.at(g.s,g.plan),S)))g.plan.push({p:S.p===''?[]:S.p.split('.').map(Number),i:S.i,j:S.j});return}
   if(a[0]==='u'){const P=a.slice(1).split('.').map(Number),i=P.pop();g.sel=null;g.plan.push({p:P,i,x:1});return}
   const P=a.split('.'),i=+P.pop(),p=P.join('.');if(!S||S.j!=null){g.sel={p,i,j:null};return}if(S.p!==p){g.sel={p,i,j:null};return'わくの中と外は、いっしょに選べないよ。ここを「はじめ」にしたよ。'}if(S.i===i){g.sel=null;return}g.sel={p,i:Math.min(S.i,i),j:Math.max(S.i,i)}},
 wipe:a=>{const i=g.plan.indexOf(a);i<0?g.plan.push(a):g.plan.splice(i,1)},
 route:a=>{a=+a;const i=g.plan.indexOf(a);if(i>=0){g.plan.length=i;return}if(!E.route.can(g.s,g.plan,a)){const b=g.s.pre.find(q=>q[1]===a&&!g.plan.includes(q[0]))[0],n=q=>SHOP[g.s.nm?g.s.nm[q]:q];return`「${n(a)}」は、「${n(b)}」に行ったあとで。`}g.plan.push(a)},
 grill:a=>{const k=a[0],r=a.slice(1);if(k==='t'){g.turn=+r;while(g.plan.length<=g.turn)g.plan.push([]);return}if(k==='x'){const[t,q]=r.split('.').map(Number);g.plan[t].splice(q,1);g.turn=t;return}
   while(g.plan.length<=g.turn)g.plan.push([]);let T=g.plan[g.turn];if(T.length>=g.s.k){const f=g.plan.findIndex((t,i)=>i>g.turn&&t.length<g.s.k);g.turn=f<0?g.plan.length:f;if(!g.plan[g.turn])g.plan.push([]);T=g.plan[g.turn]}
   if(T.some(c=>c.slice(0,-1)===r.slice(0,-1)))return`「${SEN[parseInt(r)].n}」は、もうあみにのっている。おもてとうらは、いっしょに焼けないよ。ほかのせんべいを選ぼう。`;T.push(r);if(T.length>=g.s.k){g.turn++;if(!g.plan[g.turn]&&E.grill.left(g.s,g.plan).length)g.plan.push([]);g.turn=Math.min(g.turn,g.plan.length-1)}},
 sched:a=>{a=+a;const i=g.plan.indexOf(a);if(i>=0){g.plan.length=i;return}if(!E.sched.can(g.s,g.plan,a))return`先に「${g.s.t[g.s.t[a].q.find(j=>!g.plan.includes(j))].n}」を入れてね。`;g.plan.push(a)},
 books:a=>{if(a[0]==='b'){const b=+a.slice(1);g.sel=g.sel===b?null:b}else{g.plan.push([g.sel,+a.slice(1)]);g.sel=null}},
 bridge:a=>{a=+a;const i=g.pick.indexOf(a);if(i>=0)g.pick.splice(i,1);else{if(g.pick.length>=2)g.pick.shift();g.pick.push(a)}}
};
const CMD={
 run:doRun,
 undo(){if(g.pick.length)g.pick=[];else if(g.sel)g.sel=null;else if(g.w==='grill'){for(let i=g.plan.length-1;i>=0;i--)if(g.plan[i].length){g.plan[i].pop();g.turn=i;g.plan.length=i+1;break}}else g.plan.pop()},
 clear(){g.plan=g.w==='grill'?[[]]:[];g.turn=0;g.pick=[];g.sel=null},
 cross(){if(g.pick.length)g.plan.push(g.pick);g.pick=[]},
 hint(){g.hint++;g.mood='hm';const e=E[g.w];if(g.hint===1)g.msg=W[g.w].h1;else if(g.hint===2){g.msg=e.h2(g.s,g.opt);if(g.w==='sim')g.tr=Math.ceil(E.sim.run(g.s).out.length/2)}else if(g.w==='sim'){const n=E.sim.run(g.s).out.length;g.tr=Math.max(1,n-1);g.plan=[];g.msg='あと命令1つ分のところまで出したよ。'}else if(g.w==='rule'){g.plan=[...g.opt.plan];g.msg='きまりは、このカード。動かして、3つとも合うかたしかめよう。'}else{g.plan=e.part(g.s,g.opt.plan);if(g.w==='grill'){g.plan.push([]);g.turn=g.plan.length-1}g.pick=[];g.sel=null;g.msg='最短の手順を、とちゅうまで入れたよ。続きを作ろう。'}},
 async lazy(){g.note='';g.mood='ng';g.msg=g.x.own?'1つ終わるまで待ってから、次をやると…':'ぼくのやり方だよ。どこがむだか、見つけてくれる？';if(!await anim(g.lp,1))return;back();g.mood='ok';g.msg=`${g.lazy}${W[g.w].unit}かかった。${W[g.w].h1}`;paint()},
 more(){back();g.note='';g.cmp=0;g.msg=g.one?'もう一度、考えてみよう。':'むだを1つ、へらしてみよう。'},
 next(){const i=ALL.findIndex(x=>x.id===g.x.id),n=ALL.slice(i+1).find(x=>x.w===g.w&&!st.s[x.id]?.done)||nextS();start(n)}
};

/* ---- 自分の段取り ---- */
const ownSpec=()=>{const L=st.own.t.map((t,i)=>({...t,i})).filter(t=>t.n.trim()&&t.h+t.w>0),at=i=>L.findIndex(t=>t.i===i);return{t:L.map(t=>({n:t.n.trim(),h:t.h,w:t.w,q:at(t.q)>=0&&t.q!==t.i?[at(t.q)]:[]}))}};
const loop=s=>s.t.some((_,i)=>{let j=i;for(let k=0;k<9;k++){j=s.t[j].q[0];if(j===undefined)return false}return true});
function own(){const o=st.own;$('view').innerHTML=`<section class="box"><h3>自分の段取り</h3><p>自分の予定を入れて、早く終わる順番を考えよう。7つまで入れられる。</p>
 <div class="tm"><label for="ostart">始める時こく<input type="time" id="ostart" value="${o.start}"></label></div>
 <div class="own">${o.t.map((t,i)=>`<div class="ot"><label for="on${i}">やること<input id="on${i}" data-o="n${i}" maxlength="20" value="${esc(t.n)}"></label><label for="oh${i}">手を使う（分）<input id="oh${i}" data-o="h${i}" type="number" inputmode="numeric" min="0" max="240" value="${t.h}"></label><label for="ow${i}">ほうっておく（分）<input id="ow${i}" data-o="w${i}" type="number" inputmode="numeric" min="0" max="240" value="${t.w}"></label><label for="oq${i}">先に終わらせること<select id="oq${i}" data-o="q${i}"><option value="-1">なし</option>${o.t.map((q,j)=>j===i?'':`<option value="${j}"${t.q===j?' selected':''}>${esc(q.n||'（まだ名前なし）')}</option>`).join('')}</select></label><button class="btn" data-del="${i}" aria-label="${esc(t.n)}を消す" ${o.t.length<2?'disabled':''}>消す</button></div>`).join('')}</div>
 <div class="row" style="margin-top:12px"><button class="btn" data-add="1" ${o.t.length>6?'disabled':''}>やることを足す</button><button class="go" data-own="1">順番を考える</button></div><p class="sm" id="oer" role="status" style="margin-top:8px"></p></section>
 <section class="box"><h3>見本から始める</h3><div class="row"><button class="btn" data-pre="0">朝のしたく</button><button class="btn" data-pre="1">帰ってから、ねるまで</button><button class="btn" data-pre="2">部屋のかたづけ</button></div><p class="sm" style="margin-top:8px">「ほうっておく」は、おふろをわかすときのように、始めたら手をはなせる時間のこと。</p></section>`}
const PRE=[OWN0,()=>({start:'18:00',t:[{n:'おふろをわかす',h:2,w:18,q:-1},{n:'おふろに入る',h:20,w:0,q:0},{n:'夕ごはんを食べる',h:25,w:0,q:-1},{n:'宿題をする',h:30,w:0,q:-1},{n:'明日の準備をする',h:5,w:0,q:-1}]}),()=>({start:'10:00',t:[{n:'シーツを洗たくする',h:4,w:35,q:-1},{n:'シーツを干す',h:6,w:0,q:0},{n:'ゆかの物を片づける',h:10,w:0,q:-1},{n:'そうじ機をかける',h:8,w:0,q:2},{n:'机をふく',h:3,w:0,q:-1}]})];

/* ---- 技とアイテム・記録 ---- */
function waza(){const n=nItems();$('view').innerHTML=`<section class="box"><h3>${WORLDS.length}この技</h3><div class="wzs">${WORLDS.map(w=>doneIn(w.id)?`<div class="wc"><em class="tg2">${w.th}</em><h4>${w.skill}</h4><p>${w.why}</p><p class="sm" style="margin-top:6px">ふだんなら：${w.life}</p><p class="sm">プログラムなら：${w.pg}</p></div>`:`<div class="wc no"><em class="tg2">${w.th}</em><h4>？？？</h4><p>「${w.name}」をクリアすると、技がわかる。</p></div>`).join('')}</div></section>
 <section class="box"><div class="cardh"><h3>テカズくんの着せ替え</h3><span class="sm">${n} / ${ITEMS.length} こ</span></div><div class="dress">${face('ok',st.eq)}<p>${n<ITEMS.length?`スタンプがあと${PER-st.n%PER}こで、「${ITEMS[n].n}」が届く。`:'全部集めた！'}<br><span class="sm">持っている物をタップすると、着けたり外したりできる。</span></p></div><div class="items" style="margin-top:14px">${ITEMS.map((t,i)=>`<button class="itm ${i>=n?'lk':st.eq[t.k]===t.id?'on':''}" data-it="${i}" ${i>=n?'disabled':''} aria-pressed="${st.eq[t.k]===t.id}"><svg viewBox="-68 -152 136 164" aria-hidden="true">${teka({w:{[t.k]:t.id}})}</svg>${i>=n?'？？？':t.n}</button>`).join('')}</div></section>`}
function kiroku(){const dn=ALL.filter(x=>st.s[x.id]?.done).length,days=new Set(st.log.map(l=>l[0])).size;$('view').innerHTML=`<section class="box"><div class="cardh"><h3>${esc(me().n)}の記録</h3><button class="btn" data-v="who">人をかえる</button></div><div class="trio"><div><b>${st.cut}</b>へらしたむだ</div><div><b>${dn}</b>クリア</div><div><b>${days}</b>日 遊んだ</div></div></section>
 <section class="box"><h3>5つの考え方</h3>${THINK.map(([t,d])=>{const L=WORLDS.filter(w=>w.th===t),n=L.reduce((a,w)=>a+doneIn(w.id),0);return`<div class="rk"><span>${t}<small>${d}</small></span><div><u style="width:${n/L.length/8*100}%"></u></div><b>${n} / ${L.length*8}</b></div>`}).join('')}<p class="sm" style="margin-top:8px">少ない所の仕事から、次の問題を選んでみよう。</p></section>
 <section class="box"><h3>さいきんのクリア</h3>${st.log.length?`<ol class="tt">${st.log.slice(-8).reverse().map(l=>`<li><b style="font-size:15px">${esc(l[0].slice(5).replace('-','/'))}</b><span>${esc(l[1])}　<span class="sm" style="white-space:nowrap">${l[3]?`${l[3]} → ${l[2]}`:'正解'}</span></span></li>`).join('')}</ol>`:'<p class="sm">まだ記録がない。1問やってみよう。</p>'}</section>
 <section class="box"><h3>設定とひかえ</h3><div class="row"><button class="btn" data-snd="1" aria-pressed="${!!st.snd}">音：${st.snd?'あり':'なし'}</button><button class="btn" data-mv="1" aria-pressed="${!calm()}">動き：${calm()?'ひかえめ':'たっぷり'}</button><button class="btn" data-bk="1">この人の記録のひかえをコピー</button></div><label for="bk" class="sm" style="display:block;margin-top:12px">ひかえを貼って、元にもどす（今の「${esc(me().n)}」の記録と入れかわる）</label><textarea id="bk"></textarea><button class="btn" data-rs="1">ひかえから、もどす</button><p class="sm" id="ker" role="status"></p></section>
 <details><summary>おうちの方へ：この作りにした理由</summary><ul>
 <li><b>5つの考え方。</b>シミュレーション、分解、一般化、抽象化、組み合わせの5つを、別々の仕事で練習します。NHK Eテレの番組「テキシコー」で紹介されている分け方を参考にしました。問題と絵は、このアプリのオリジナルです（NHKの公式アプリではありません）。</li>
 <li><b>クリア後の「プログラム風」表示。</b>自分が作った手順がそのまま命令の列になるので、「手順を考えること」と「プログラムを書くこと」が同じだと気づけます。パソコンの知識はいりません。</li>
 <li><b>テカズくんに教える形。</b>自分のためより、教える相手のための方が努力しやすく、失敗の原因も考えやすいという研究があります（<a href="https://link.springer.com/doi/10.1007/s10956-009-9180-4">Chaseら 2009</a>）。むだを見つけても、叱る言葉は出しません。</li>
 <li><b>1回目で最短ならスタンプ。</b>10〜30歳890人の調査では、難しい計画の問題の成績は、動く前に計画を立てきれるかどうかと関係していました（<a href="https://core.ac.uk/download/214022687.pdf">Albert・Steinberg 2011</a>）。「まず考える」をごほうびにしています。</li>
 <li><b>手順を画面に残す。</b>番号、線、色で計画が見えるので、頭の中だけで覚えておく必要がありません。制限時間もありません。</li>
 <li><b>「自分の段取り」がある理由。</b>ゲームの力が、似ていない場面まで広がることは少ないと報告されています（<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9903001/">Gobet・Sala 2022</a>）。だから、実際の朝のしたくなどを入れて練習する場所を作りました。週に1回、いっしょに使ってみてください。</li>
 <li><b>色。</b>画面は落ち着いた青緑でそろえ、赤い花丸は最短のときだけ、大きく出します。まわりとちがう色は目立つので、「できた」が印象に残ります。</li></ul></details>`}

/* ---- 操作。Apple Pencilを使っている間は、手や指の反応を止める ---- */
let penAt=-1e9,lastT='';const pen=e=>{if(e.pointerType==='pen')penAt=performance.now()};['pointerdown','pointermove','pointerup'].forEach(n=>addEventListener(n,pen,{capture:true,passive:true}));
document.addEventListener('click',e=>{const t=e.target.closest('[data-tk]');if(!t||!st||calm())return;wake();const n=1+Math.floor(Math.random()*4);t.classList.remove('pk1','pk2','pk3','pk4');void t.getBoundingClientRect();t.classList.add('pk'+n);tone(hz(12+n*2),0,.22,'triangle',.16,hz(24-n*3));setTimeout(()=>t.classList.remove('pk'+n),950)});
addEventListener('pointerdown',e=>{lastT=e.pointerType},{capture:true,passive:true});
addEventListener('click',e=>{const t=e.pointerType||lastT;if(e.detail&&t==='touch'&&performance.now()-penAt<700){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-c],[data-v],[data-st],[data-w],[data-mix],[data-q],[data-it],[data-snd],[data-mv],[data-bk],[data-rs],[data-add],[data-del],[data-own],[data-pre],[data-u],[data-ue],[data-ud],[data-udy],[data-uc],[data-us],#back');if(!b||!st||b.disabled)return;const d=b.dataset;wake();
  if(b.id==='back'){go(g?.x.own?'own':'home');return}
  if(d.a!==undefined){if(v!=='play'||g.run||g.win)return;if(g.k!=null){CMD.more();paint();return}const m=TAP[g.w](d.a);g.cmp=0;if(g.note)g.note='';if(m){g.msg=m;g.mood='hm'}else if(g.runs||g.hint){if(g.mood!=='hm')g.mood='ok'}else{g.mood='ok';g.msg='うんうん、それで？'}sTap();g.an=(g.w==='bridge'?0:g.w==='books'?(d.a[0]==='g'?2:1):g.w==='cut'?(!g.sel&&d.a[0]==='c'&&!m?2:0):g.w==='loop'?(d.a==='go'?2:0):1);if(['wipe','find'].includes(g.w)&&!g.plan.includes(d.a))g.an=0;if(g.w==='grill'){g.last1=d.a.slice(1);g.lastT=g.plan.findLastIndex?g.plan.findLastIndex(t=>t.includes(g.last1)):-1}paint();g.an=0;return}
  if(d.c==='skip'){g.skip=1;nk?.();return}
  if(d.c){if(g.run)return;sTap();if(['undo','clear','hint'].includes(d.c)){back();g.note='';g.cmp=0}const r=CMD[d.c]();if(d.c==='cross')g.an=2;if(!['run','lazy','next'].includes(d.c))paint();g.an=0;return}
  sTap();
  if(d.u)return pick(d.u);
  if(d.ue||d.ud||d.udy||d.uc||d.us){if(d.udy)return dropU(d.udy);if(d.uc)wm=null;else if(d.us){wm.n=$('un').value;wm.c=+d.us}else{const id=d.ue||d.ud,u=ur.list.find(x=>x.id===id);wm=u?{...u,del:!!d.ud}:{id:'new',n:'',c:[0,1,2,3,4,5].find(c=>!ur.list.some(x=>x.c===c))??0}}who();if(d.ue)$('un').focus();return}
  if(d.v){wm=null;go(d.v)}else if(d.st)start(BY[d.st]);else if(d.w){st.w=d.w;save();const y=scrollY;home();scrollTo(0,y);$('wbox').scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})}else if(d.mix)mix();else if(d.q){winNote(d.q);paint()}
  else if(d.it){const t=ITEMS[+d.it];if(st.eq[t.k]===t.id)delete st.eq[t.k];else st.eq[t.k]=t.id;WEAR=st.eq;save();const y=scrollY;waza();scrollTo(0,y)}
  else if(d.mv){st.mv=calm()?1:0;setCalm();save();kiroku()}
  else if(d.snd){st.snd=st.snd?0:1;save();kiroku()}
  else if(d.bk){const t=JSON.stringify(st);const ok=m=>$('ker').textContent=m;try{navigator.clipboard.writeText(t).then(()=>ok('コピーした。メモなどに貼って、残しておこう。'),()=>{$('bk').value=t;ok('上の欄に出した。長おしでコピーしてね。')})}catch(_){$('bk').value=t;ok('上の欄に出した。長おしでコピーしてね。')}}
  else if(d.rs){let o=null;try{o=good(JSON.parse($('bk').value))}catch(_){}if(o){st=US[ur.cur]=o;setCalm();save();go('kiroku');$('ker').textContent=me().n+'の記録として、もどした。'}else $('ker').textContent='読みとれなかった。ひかえを全部貼れているか、たしかめてね。'}
  else if(d.add){st.own.t.push({n:'',h:5,w:0,q:-1});save();const y=scrollY;own();scrollTo(0,y);$('on'+(st.own.t.length-1)).focus()}
  else if(d.del){const i=+d.del;st.own.t.splice(i,1);st.own.t.forEach(t=>{t.q=t.q===i?-1:t.q>i?t.q-1:t.q});save();const y=scrollY;own();scrollTo(0,y)}
  else if(d.pre){st.own=PRE[+d.pre]();save();own();scrollTo(0,0)}
  else if(d.own){const s=ownSpec(),er=m=>$('oer').textContent=m;if(s.t.length<2)return er('やることを、2つ以上入れてね。');if(loop(s))return er('「先に終わらせること」が、ぐるぐる回っている。どれか1つを「なし」にしよう。');start({id:'own',w:'sched',s,t:'自分の段取り',own:1})}});
/* ダンス手順書：カードを指でなぞって範囲を選ぶ */
let dg=null,dgAt=-1e9;const cardAt=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.dcs [data-a]');return b&&/^[0-9]/.test(b.dataset.a)?b.dataset.a:null};
document.addEventListener('pointerdown',e=>{dg=null;if(!g||v!=='play'||g.w!=='loop'||g.run||g.win||g.k!=null||(e.pointerType==='touch'&&performance.now()-penAt<700))return;const a=cardAt(e);if(a){const P=a.split('.'),i=+P.pop();dg={p:P.join('.'),i,j:i,id:e.pointerId,m:0}}});
document.addEventListener('pointermove',e=>{if(!dg||e.pointerId!==dg.id)return;const a=cardAt(e);if(!a)return;const P=a.split('.');/* 中のわくに入ったら、外がわの同じ段で数える */const d=dg.p===''?0:dg.p.split('.').length;if(P.length<=d||P.slice(0,d).join('.')!==dg.p)return;const i=+P[d];if(i===dg.j)return;dg.j=i;dg.m=1;const lo=Math.min(dg.i,i),hi=Math.max(dg.i,i);document.querySelectorAll('.dcs [data-a]').forEach(b=>{if(!/^[0-9]/.test(b.dataset.a))return;const q=b.dataset.a.split('.'),n=+q.pop();(b.closest('.lb')&&b.classList.contains('lh')?b.closest('.lb'):b).classList.toggle('on',q.join('.')===dg.p&&n>=lo&&n<=hi)})});
const dgEnd=e=>{if(!dg||e.pointerId!==dg.id)return;const q=dg;dg=null;if(!q.m||e.type==='pointercancel'){if(q.m)paint();return}dgAt=performance.now();const lo=Math.min(q.i,q.j),hi=Math.max(q.i,q.j);g.sel=lo===hi?null:{p:q.p,i:lo,j:hi};g.note='';g.cmp=0;sTap();paint()};['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,dgEnd));
addEventListener('click',e=>{if(e.detail&&performance.now()-dgAt<350){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest?.('svg [data-a]')){e.preventDefault();e.target.closest('[data-a]').dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
document.addEventListener('input',e=>{const o=e.target.dataset?.o;if(e.target.id==='ostart'){if(e.target.value)st.own.start=e.target.value;save();return}if(!o)return;const t=st.own.t[+o.slice(1)],k=o[0];t[k]=k==='n'?e.target.value:k==='q'?+e.target.value:N(e.target.value,0,240);save()});
document.addEventListener('change',e=>{if(e.target.dataset?.o?.[0]==='n'){st.own.t.forEach((t,i)=>{const q=$('oq'+i);q&&[...q.options].forEach(p=>{if(+p.value>=0)p.textContent=st.own.t[+p.value].n||'（まだ名前なし）'})})}});
const hot=self.claude?.hot;hot?.snapshot(()=>v==='play'&&g&&!g.win&&BY[g.x.id]?{id:g.x.id,plan:g.plan,runs:g.runs,hint:g.hint}:{});
const boot=async d=>{st=await loadAll();setCalm();WEAR=st.eq;if(BY[d?.id]){start(BY[d.id]);g.plan=d.plan;g.runs=d.runs;g.hint=d.hint;g.turn=Math.max(0,g.plan.length-1);paint()}else go(ur.list.length>1?'who':'home')};
hot?.ready?hot.ready(boot):boot(hot?.data);
}
