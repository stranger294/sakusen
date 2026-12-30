{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const PER=5,OPEN=5; /* スタンプ何個でアイテム1つ／次の世界を開くのに必要なクリア数 */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
ALL.forEach(s=>{const c=CASES[s.id];if(!s.j){s.V=c.V;s.X=c.X}});

/* ---- ことば ---- */
const chipL=(W,k,v)=>{const a=W.attrs[k];return Array.isArray(a)?a[v]:v+a.u};
const condL=(W,c)=>{const m=/^([a-z]+)(>=|<=|=)(\d+)$/.exec(c||'');if(!m||!W.attrs[m[1]])return'';const a=W.attrs[m[1]];return Array.isArray(a)?a[a.length/2+ +m[3]]:a.p+m[3]+a.u+(m[2]==='>='?'以上':m[2]==='<='?'以下':'')};
const actL=(W,a)=>W.acts[a]?.[0]||'';
const opL=o=>o==='or'?'または':'かつ';
const ruleHTML=(W,rs,e)=>(rs||[]).map(r=>`<span class="rt">もし <u>${condL(W,r.c)}</u>${r.c2?` ${opL(r.op)} <u>${condL(W,r.c2)}</u>`:''} なら <s>${actL(W,r.a)}</s></span>`).join('')+(e?`<span class="rt">それ以外なら <s>${actL(W,e)}</s></span>`:'');
const ruleTxt=(W,rs,e)=>rs.map(r=>`もし「${condL(W,r.c)}」${r.c2?opL(r.op)+`「${condL(W,r.c2)}」`:''}なら「${actL(W,r.a)}」`).join('／')+(e?`${rs.length?'／':''}それ以外なら「${actL(W,e)}」`:'');
const unit=s=>s.W.unit||'回目',newN=s=>s.W.newN||'はじめての回',cnt=s=>s.W.unit?'日':'回';

/* ---- 保存：localStorage と IndexedDB の2か所。片方が消えても戻せる ---- */
const KEY='moshimo-robo-main-1';let st=null,saveNG=false;
const fresh=()=>({v:1,s:{},n:0,log:[],eq:{},my:[],snd:1,fast:0,w:0,at:0});
const good=x=>{if(!x||typeof x!=='object'||typeof x.s!=='object'||!x.s)return null;const o=fresh();
  for(const[k,r]of Object.entries(x.s)){const s=ALL[+k];if(!s||!r||typeof r!=='object')continue;const num=q=>Math.max(0,+r[q]||0);
    o.s[+k]={done:r.done?1:0,st:num('st'),day:String(r.day||''),tries:num('tries'),hint:num('hint'),sec:num('sec'),hist:(Array.isArray(r.hist)?r.hist:[]).slice(-12).map(h=>[String(h[0]),String(h[1])]),rules:(Array.isArray(r.rules)?r.rules:[]).filter(q=>q&&condL(s.W,q.c)&&actL(s.W,q.a)).map(q=>({c:q.c,c2:condL(s.W,q.c2)?q.c2:'',op:q.op==='or'?'or':'and',a:q.a})),els:actL(s.W,r.els)?r.els:'',feel:String(r.feel||'').slice(0,10)}}
  o.n=Math.max(0,Math.floor(+x.n||0));o.log=(Array.isArray(x.log)?x.log:[]).slice(-800).map(l=>[String(l[0]),+l[1]||0]);
  for(const k of['hat','face','color','pal']){const i=ITEMS.findIndex(t=>t.id===x.eq?.[k]&&t.k===k);if(i>=0&&i<Math.floor(o.n/PER))o.eq[k]=ITEMS[i].id}
  o.my=(Array.isArray(x.my)?x.my:[]).map(m=>[String(m[0]),String(m[1])]);o.snd=x.snd===0?0:1;o.fast=x.fast?1:0;o.w=Math.min(11,Math.max(0,+x.w||0));o.at=+x.at||0;return o};
const idb=(mode,f)=>new Promise(done=>{try{const q=indexedDB.open('moshimo-robo',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onerror=()=>done(null);q.onsuccess=()=>{try{const t=q.result.transaction('k',mode),r=f(t.objectStore('k'));t.oncomplete=()=>{done(r.result);q.result.close()};t.onerror=()=>done(null)}catch(e){done(null)}}}catch(e){done(null)}});
const save=()=>{st.at=Date.now();const t=JSON.stringify(st);try{localStorage.setItem(KEY,t);saveNG=false}catch(e){saveNG=true}idb('readwrite',o=>o.put(t,KEY)).then(r=>{if(r!=null)saveNG=false})};
const loadAll=async()=>{const P=t=>{try{return good(JSON.parse(t))}catch(e){return null}};let a=null;try{a=P(localStorage.getItem(KEY))}catch(e){}const b=P(await Promise.race([idb('readonly',o=>o.get(KEY)),new Promise(r=>setTimeout(r,900))]));return !a?b:!b?a:b.at>a.at?b:a};
const R=i=>st.s[i]||(st.s[i]={done:0,st:0,day:'',tries:0,hint:0,sec:0,hist:[],rules:[],els:'',feel:''});
const cleared=w=>WORLDS[w].list.filter(s=>st.s[s.id]?.done).length,locked=w=>w>0&&cleared(w-1)<OPEN;
const nItems=()=>Math.min(ITEMS.length,Math.floor(st.n/PER));

/* ---- 音：その場で作る。ファイルは使わない ---- */
let ac=null;const wake=()=>{if(!st.snd)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch(e){ac=null}};
const tone=(f,at,len,type='triangle',vol=.16,to)=>{if(!ac||!st.snd)return;try{const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.02)}catch(e){}};
const hz=n=>220*Math.pow(2,n/12),SC=[0,2,4,7,9,12,14,16];
const kick=t=>tone(150,t,.13,'sine',.34,48),hat=t=>tone(6200,t,.03,'square',.028),clap=t=>{tone(900,t,.06,'square',.06,300);tone(1700,t+.012,.05,'square',.04,500)};
const groove=(wi,k,B)=>{const b=B/1000,r=(wi*5)%12-5;for(let i=0;i<4;i++){kick(i*b);hat((i+.5)*b);tone(hz(r+SC[(k*2+i*(1+wi%3))%5]),i*b,b*.55,wi%2?'square':'triangle',wi%2?.045:.12)}clap(b);clap(3*b)};
const sOk=(wi,k)=>{const r=(wi*5)%12+7;[0,4,7].forEach((x,i)=>tone(hz(r+x+(k%3)*2),i*.07,.24,'triangle',.17))},sNg=()=>{tone(330,0,.17,'sawtooth',.07,210);tone(230,.17,.32,'sawtooth',.07,110)};
const sWin=()=>[0,4,7,12,7,12,16].forEach((x,i)=>tone(hz(x+12),i*.11,.26,'triangle',.16)),sStamp=()=>{tone(130,0,.2,'sine',.45,45);clap(.01)},sItem=()=>[0,7,12,16,19,24].forEach((x,i)=>tone(hz(x+10),i*.09,.4,'triangle',.15)),sTap=()=>tone(880,0,.05,'triangle',.07);

/* GitHub版だけの案内：Safariで開いているときは、ホーム画面への追加をすすめる */
const HOSTED=location.hostname.endsWith('github.io')||!!window.MOSHIMO_APP,ALONE=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const INSTALL=HOSTED&&!ALONE?`<section class="inst0"><h2>ホーム画面に追加しよう</h2><p>Safariで開いたままだと、7日間使わないときに記録が消えることがあります。追加したアイコンから開くと、記録が残りやすくなります。</p><ol><li>Safariの共有ボタン（□に↑）をタップする</li><li>「表示を増やす」→「ホーム画面に追加」をタップする</li><li>「ウェブアプリとして開く」をオンにして「追加」をタップする</li><li><b>これからは、いつもホーム画面のアイコンから開く</b></li></ol><p class="sm">Safariで遊んだ記録は、アイコン側には自動で移りません。移すときは「記録」の「ひかえ」を使います。</p></section>`:'';
if(HOSTED)try{navigator.storage?.persist?.().catch(()=>{})}catch(e){}
let v='home',cur=0,g=null,zw=0;
const STEP=['気づく','くらべる','もし〜なら','ためす','見直す'];
setInterval(()=>{if(v==='play'&&g&&!g.win&&document.visibilityState==='visible'){R(cur).sec++;if(R(cur).sec%15===0)save()}},1000);
const HANA=`<svg viewBox="-50 -50 100 100" aria-hidden="true"><g fill="none" stroke="var(--red)" stroke-width="6" stroke-linejoin="round"><path d="${Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,b=a+Math.PI/4,p=(q,r)=>(Math.cos(q)*r).toFixed(1)+' '+(Math.sin(q)*r).toFixed(1);return(i?'':'M'+p(a,34))+`Q${p(a+Math.PI/8,54)} ${p(b,34)}`}).join('')}Z"/><circle r="27"/></g><g transform="translate(0 25) scale(.6)">${robo({m:'ok',w:{}})}</g></svg>`;

/* ---- 画面 ---- */
function show(n){v=n;const p=n==='play';WEAR=st.eq;$('cover').hidden=n!=='home';$('topb').hidden=!p;$('tabs').hidden=p;document.body.classList.toggle('tb',!p);$('view').className='wrap'+(p?' w':'');
  document.querySelectorAll('.tabs button').forEach(b=>{const on=b.dataset.v===n;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  ({home,items,zukan,kiroku,play})[n]();scrollTo(0,0)}
const nextS=()=>ALL.find(s=>!st.s[s.id]?.done&&!locked(s.wi))||ALL.find(s=>st.s[s.id]&&!st.s[s.id].st&&st.s[s.id].day!==today())||ALL.find(s=>st.s[s.id]?.day!==today())||ALL[0];
const thumb=w=>w.road?roadScene({rain:0,red:0},w.name):w.id==='final'?`<svg viewBox="0 0 500 136" role="img" aria-label="${w.name}"><g class="bg"><rect width="500" height="136" fill="#7747dd"/><path d="M250 136L60 0h80zM250 136L210 0h80zM250 136L360 0h80z" fill="#8f63ea"/></g><g transform="translate(90 122) scale(.8)">${G.ghost({cold:0},'')}</g><g transform="translate(170 122) scale(.8)">${G.jelly({color:0},'')}</g><g transform="translate(330 122) scale(.8)">${G.ramen({eyes:1},'')}</g><g transform="translate(430 122) scale(.8)">${G.mole({flag:0},'')}</g><g transform="translate(250 126)">${robo({m:'ok'})}</g></svg>`:stage2({W:w},Object.fromEntries(Object.keys(w.attrs).slice(0,2).map((k,i)=>{const q=domain(w,k);return[k,q[i?0:q.length-1]]})),w.name);
const stampCard=()=>{const k=st.n%PER,it=ITEMS[nItems()];return `<div class="stc" role="img" aria-label="スタンプカード、${k}こたまっています">${Array.from({length:PER},(_,i)=>i<k?`<span class="y">${HANA}</span>`:`<span>${i+1}</span>`).join('')}<span class="it">${it?'アイテム':'全部<br>集めた！'}</span></div>`};
function home(){const s=nextS(),dn=ALL.filter(x=>st.s[x.id]?.done).length,wi=st.w,W=WORLDS[wi],r=st.s[s.id];
  $('cmas').innerHTML=face('ok');$('say1').textContent=dn>=96?'全ステージ クリア！ スタンプはまだ集められる。':dn?`${dn}ステージ クリア。きょうの1問、どれにする？`:'失敗は、作戦のヒントになる。';
  $('view').innerHTML=`<section class="box next"><div><span class="sm">${r?.done?'スタンプをねらおう':'つぎのステージ'}　${WORLDS[s.wi].name}</span><h2>${s.i+1}　${s.t}</h2></div><button class="go" data-st="${s.id}">はじめる</button></section>${saveNG?'<p class="er">この画面では記録を保存できません。閉じると記録は消えます。</p>':''}${INSTALL}
  <section class="box"><div class="cardh"><h3>スタンプカード</h3><span class="sm">合計 <b style="font-size:22px;color:var(--red)">${st.n}</b> こ</span></div>${stampCard()}<p class="sm" style="margin-top:10px">最初に作ったルールで成功すると、ノーミス。スタンプが1つもらえます。5つたまるとアイテムが1つ届きます。同じステージのスタンプのチャンスは、1日1回です。</p></section>
  <section class="box"><div class="cardh"><h3>世界をえらぶ</h3><span class="sm">${dn} / 96 クリア</span></div><div class="wds">${WORLDS.map((w,i)=>{const L=locked(i);return `<button class="wd${i===wi?' on':''}${L?' lk':''}" data-w="${i}" aria-pressed="${i===wi}">${thumb(w)}<span>${L?'？？？':w.name}<small>${L?`前の世界を${OPEN}つクリア`:cleared(i)+' / 8 クリア'}</small></span></button>`}).join('')}</div></section>
  <section class="box" id="wbox"><h3>${wi+1}　${locked(wi)?'まだ開いていない世界':W.name}</h3>${locked(wi)?`<p>「${WORLDS[wi-1].name}」を${OPEN}ステージ クリアすると開きます。今は${cleared(wi-1)}つです。</p>`:`<p style="margin-bottom:12px"><b>${W.skill}</b><br><span class="sm">${W.how}</span></p><div class="map">${W.list.map(x=>{const q=st.s[x.id],nx=x.id===s.id;return `<button class="st ${q?.done?'dn':''}${nx&&!q?.done?' nx':''}" data-st="${x.id}"><b>${x.i+1}</b><span>${x.t}</span><em>${q?.st?'スタンプ '+q.st:q?.done?'クリア':q?.tries?'とちゅう':''}</em></button>`}).join('')}</div>`}</section>`}
function items(){const n=nItems(),left=PER-st.n%PER;
  $('view').innerHTML=`<section class="box dress" style="margin-top:24px">${face('ok')}<div><h2>ロボの きせかえ</h2><p class="sm" style="margin:6px 0 10px">${n<ITEMS.length?`次のアイテムまで、スタンプあと${left}こ。`:'アイテムを全部集めました！'}　${n} / ${ITEMS.length}</p><button class="btn" id="off">全部はずす</button></div></section>
  <div class="items">${ITEMS.map((x,i)=>i<n?`<button class="itm${st.eq[x.k]===x.id?' on':''}" data-it="${i}" aria-pressed="${st.eq[x.k]===x.id}">${face('','-66 -104 132 112',{[x.k]:x.id})}${x.n}</button>`:`<div class="itm lk">${face('','-66 -104 132 112',{[x.k]:x.id})}？？？<span class="sm" style="font-size:13px">スタンプ ${(i+1)*PER}こ</span></div>`).join('')}</div>`}
const wchips=()=>`<div class="wch" role="group" aria-label="世界をえらぶ">${WORLDS.map((w,i)=>`<button class="btn${i===zw?' on':''}" data-zw="${i}" aria-pressed="${i===zw}">${locked(i)?'？？？':w.name}</button>`).join('')}</div>`;
const pic=(s,d,l)=>s.j?roadScene(d,l,s.std):stage2(s,d,l);
function zukan(){const W=WORLDS[zw];
  $('view').innerHTML=`<section style="padding-top:24px"><h2>作戦図鑑</h2><p class="sm" style="margin:4px 0 8px">クリアすると、自分が作ったルールがここに残ります。</p>${wchips()}<div class="zu">${W.list.map(s=>{const r=st.s[s.id];return r?.done?`<article class="zc">${pic(s,s.X,s.t)}<div><b>${s.i+1}　${s.t}</b>${ruleHTML(s.W,r.rules,r.els)}<p class="sm" style="margin-top:8px">${s.w}</p></div></article>`:`<div class="zc no"><div><b>？</b><br>ステージ${s.i+1}</div></div>`}).join('')}</div></section>
  <section class="box"><h3>自分の「もし〜なら」</h3><p>毎日のくらしで、ロボのように決めておくと助かることはある？ 書かなくても大丈夫。</p>
  <div class="my"><label for="mc">もし</label><input id="mc" maxlength="40" placeholder="どんなとき" autocomplete="off"><label for="ma">なら</label><input id="ma" maxlength="40" placeholder="自分がすること" autocomplete="off"></div><p class="er" id="mer" aria-live="polite"></p><button class="btn" id="madd">図鑑に入れる</button>
  <div style="margin-top:12px">${st.my.map((m,i)=>`<div class="mm"><span>もし <b>${esc(m[0])}</b> なら <b>${esc(m[1])}</b></span><button class="btn" data-del="${i}">消す</button></div>`).join('')}</div></section>`}
const mins=r=>'約'+Math.max(1,Math.round(r.sec/60))+'分';
const recText=()=>`もしもロボの記録　スタンプ${st.n}\n`+ALL.filter(s=>st.s[s.id]?.tries).map(s=>{const r=st.s[s.id];return `【${WORLDS[s.wi].name} ${s.i+1} ${s.t}】${r.done?'クリア':'とちゅう'}、スタンプ${r.st}、ためした回数${r.tries}、ヒント${r.hint}、${mins(r)}${r.feel?'、感想「'+r.feel+'」':''}\n`+r.hist.map(h=>'　・'+h[0]+' → '+h[1]).join('\n')}).join('\n');
const enc=()=>'MR1.'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(st))).replace(/^$/,''));
const dec=t=>{try{t=t.replace(/\s+/g,'');if(!t.startsWith('MR1.'))return null;return good(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(4)),c=>c.charCodeAt(0)))))}catch(e){return null}};
function kiroku(){const L=WORLDS[zw].list.filter(s=>st.s[s.id]?.tries),days={};st.log.forEach(l=>days[l[0]]=(days[l[0]]||0)+1);const dk=Object.keys(days).sort().slice(-7).reverse();
  $('view').innerHTML=`<section class="box" style="margin-top:24px"><h3>おうちの方へ</h3><p>点数はつけていません。見てほしいのは、答えにたどり着くまでに<b>何を変えて、ためしたか</b>です。手が止まったら、答えの代わりに次のように聞いてみてください。</p><ul style="margin:8px 0 0;padding-left:1.4em"><li>「うまくいったときと、何がちがった？」</li><li>「どうして、それが原因だと思った？」</li><li>「ルールを変えたら、何が変わった？」</li></ul></section>
  ${dk.length?`<section class="box"><h3>スタンプをもらった日</h3>${dk.map(d=>`<div class="mm"><span>${+d.slice(5,7)}月${+d.slice(8)}日</span><b>${days[d]}こ</b></div>`).join('')}</section>`:''}
  <section class="box"><h3>考えた跡</h3>${wchips()}${L.map(s=>{const r=st.s[s.id];return `<div class="rec"><b>${s.i+1}　${s.t}</b>　<span class="sm">${r.done?'クリア':'とちゅう'}・スタンプ ${r.st}・ためした回数 ${r.tries}・ヒント ${r.hint}・${mins(r)}${r.feel?'・感想「'+esc(r.feel)+'」':''}</span>${r.hist.length?`<ol>${r.hist.map(h=>`<li>${esc(h[0])} → ${esc(h[1])}</li>`).join('')}</ol>`:''}</div>`}).join('')||'<p class="sm">この世界の記録は、まだありません。</p>'}
  <div class="act"><button class="btn" id="copy">記録を文章でコピー</button></div><p class="sm" id="cmsg" aria-live="polite" style="margin-top:8px"></p></section>
  <section class="box"><h3>ひかえ</h3><p>記録は、今使っている端末のブラウザの中だけに残ります。ときどき「ひかえをコピー」を押して、メモアプリなどに貼っておくと、消えたり端末を変えたりしても元に戻せます。</p><div class="act"><button class="btn" id="bko">ひかえをコピー</button></div>
  <label for="bkt" class="lk1" style="display:block">ひかえから元に戻す</label><textarea class="bk" id="bkt" placeholder="MR1. で始まる文字を、ここに貼りつける" autocomplete="off"></textarea><div class="act"><button class="btn" id="bki">元に戻す</button><button class="btn" id="wipe">記録を全部消す</button></div><p class="er" id="bmsg" aria-live="polite"></p></section>`}

/* ---- ステージ ---- */
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function start(i){const s=ALL[i];if(locked(s.wi))return;cur=i;st.w=s.wi;const r=R(i),again=r.day&&r.day!==today();
  /* 別の日の再挑戦では、出てくる順番と選択肢の順番を変える */
  g={s,V:again?shuf(s.V):s.V,conds:r.day?shuf(s.conds):s.conds,use:r.day?shuf(s.use):s.use,rules:Array.from({length:s.n},(_,k)=>s.pre?.[k]?{...s.pre[k],op:s.pre[k].c2?s.pre[k].op:s.op==='or'?'or':'and'}:{c:'',c2:'',op:s.op==='or'?'or':'and',a:'',two:0}),els:s.preEls,pick:null,ran:0,tests:0,cause:[],busy:0,win:0,hint:0,last:null,step:0,msg:s.lead||(s.pre?'はじめからルールが入っています。まずは、このまま動かしてみよう。':'まずはルールなしで、何が起きるか見てみよう。'),m:'',res:[],chance:r.day!==today()};
  g.rules.forEach(q=>{if(q.c2)q.two=1});show('play')}
const lab=(i)=>(i+1)+unit(g.s);
function play(){const s=g.s;
  $('view').innerHTML=`<div class="play"><div class="sth"><h2>${WORLDS[s.wi].name} ${s.i+1}　${s.t}</h2><div class="tog"><span class="bdg${g.chance?'':' no'}">${g.chance?'スタンプのチャンス':'今日は練習（スタンプは明日から）'}</span><button class="btn" id="snd" aria-pressed="${!!st.snd}">音 ${st.snd?'オン':'オフ'}</button><button class="btn" id="fst" aria-pressed="${!!st.fast}">速さ ${st.fast?'2倍':'ふつう'}</button></div></div><div id="days">${g.V.map((d,i)=>`<article class="day" id="d${i}"><div class="pic">${pic(s,d,lab(i))}</div><div class="di"><b>${lab(i)}</b><span id="ch${i}" style="display:contents"></span><span class="rs" id="r${i}">まだ始まっていません</span></div></article>`).join('')}<article class="day sec" id="sec"></article></div>
  <div class="pan"><div class="talk"><div id="tf"></div><div id="msg" aria-live="polite"></div></div><div id="side"></div></div></div>`;secret();side()}
const secret=()=>{const c=$('sec');c.className='day sec';c.textContent=newN(g.s)+'　全部成功すると、ここが開きます'};
function say(m,f=''){g.msg=m;g.m=f;$('msg').textContent=m;$('tf').innerHTML=face(f)}
function side(){const s=g.s;
  $('steps').innerHTML=STEP.map((x,i)=>`<li class="${g.step===i?'on':''}"${g.step===i?' aria-current="step"':''}>${x}</li>`).join('');
  $('msg').textContent=g.msg;$('tf').innerHTML=face(g.m);
  g.V.forEach((d,i)=>{$('ch'+i).innerHTML=Object.keys(d).map(k=>{const id=k+'='+d[k],on=g.cause.includes(id);return `<button class="chip${on?' on':''}" data-ch="${id}" aria-pressed="${on}">${chipL(s.W,k,d[k])}</button>`}).join('')});
  if(g.win)return win();
  const pk=(i,k)=>g.pick&&g.pick.i===i&&g.pick.k===k?' pk':'';let h;
  if(!g.ran&&!s.pre)h='<div class="box rules lock">ルールは、まだありません</div>';
  else if(g.ran&&!g.cause.length)h='<div class="box rules lock">'+(s.W.unit?'配達した日':'それぞれの回')+'から、<br>原因だと思うものをタップ</div>';
  else{const slot=(i,k,x,ph)=>`<button class="sl ${x&&(k==='a'?'a':'c')}${pk(i,k)}" data-sl="${i}${k}">${x||ph}</button>`;
    h=`<div class="box rules"><p class="how">${s.first?WBY.ninja.how:s.op==='any'?'「かつ」は両方そろったとき。「または」はどちらか1つでも。':WORLDS[s.wi].how}</p>${g.rules.map((r,i)=>`<div class="rl" id="rl${i}">もし${slot(i,'c',condL(s.W,r.c),'どんなとき？')}${s.op&&r.two?`${s.op==='any'?`<button class="op" data-op="${i}">${opL(r.op)}</button>`:`<span>${opL(r.op)}</span>`}${slot(i,'d',condL(s.W,r.c2),'もう1つは？')}`:''}${s.op&&!r.two&&r.c?`<button class="pl" data-pl="${i}">＋${s.op==='any'?'条件':opL(s.op)}</button>`:''}なら${slot(i,'a',actL(s.W,r.a),'どうする？')}${s.first&&i?`<button class="pl" data-up="${i}" aria-label="ルール${i+1}を上へ">▲ 上へ</button>`:''}</div>${g.pick?.i===i?pal():''}`).join('')}<div class="rl" id="rl-1">それ以外なら${s.els?slot(-1,'e',actL(s.W,g.els),s.elsName||'どうする？'):`<span style="color:var(--sub)">${s.W.unit?'そのまま進む':'何もしない'}</span>`}</div>${g.pick?.i===-1?pal():''}</div>`}
  h+=`<div class="act"><button class="go" id="run"${g.busy?' disabled':''}>${g.ran?'ためす':'まず、見てみる'}</button>${g.ran?`<button class="btn" id="hint">ヒント ${g.hint}/3</button>`:''}</div>`;
  $('side').innerHTML=h}
function pal(){const s=g.s,k=g.pick.k,c=k==='c'||k==='d',r=g.rules[g.pick.i],now=k==='e'?g.els:k==='c'?r.c:k==='d'?r.c2:r.a;
  return `<div class="pal">${(c?g.conds.filter(x=>k!=='d'||x!==r.c):k==='e'?(s.els||[]):g.use).map(x=>`<button class="tl ${c?'c':'a'}" data-tl="${x}">${c?condL(s.W,x):actL(s.W,x)}</button>`).join('')}${now||k==='d'?'<button class="tl btn" data-tl="">空にする</button>':''}</div>`}

/* ---- 動き ---- */
const sleep=ms=>new Promise(r=>setTimeout(r,calm()?Math.min(ms,160):st.fast?ms/2:ms));
const tw=(ms,f)=>new Promise(done=>{ms=st.fast?ms/2:ms;if(calm()){f(1);return done()}const t0=performance.now();let over=0;const end=()=>{if(!over){over=1;f(1);done()}};setTimeout(end,ms+400);const q=t=>{if(over)return;const p=Math.min(1,Math.max(0,(t-t0)/ms));f(p);p<1?requestAnimationFrame(q):end()};requestAnimationFrame(q)});
const beat=s=>60000/WORLDS[s.wi].bpm;
async function drive(card,d,s,rs,e,k){const f=E.fired(s,d,rs),a={};f.forEach(i=>(a[rs[i].a]||(a[rs[i].a]=[])).push(rs[i].c));
  const o=E.judge(s,s.W,d,rs,e),b=card.querySelector('.bot'),cov=(s.std&&d.rain)||a.cover,end=(d.far===0?300:432)-30,X=p=>40+(end-40)*p,B=beat(s);groove(0,k,st.fast?B/2:B);
  const mv=(x0,x1,ms,yf)=>tw(ms,t=>{const x=x0+(x1-x0)*t;b.setAttribute('transform',`translate(${x} ${112-Math.abs(Math.sin(x/16))*3-(yf?yf(x):0)}) scale(.74)`)});
  const hill=o[3]==='long'?x=>x<44||x>396?0:34*Math.sin(Math.PI*(x-44)/352):null;b.innerHTML=botIn(d,'',cov);
  if(a.stop&&d.red&&o[1]>.45){await mv(40,204,B*1.5);await sleep(B);card.querySelector('.g').setAttribute('fill','#36d6a0');card.querySelector('.r').setAttribute('fill','#5d5a78');await mv(204,X(o[1]),B*1.5)}
  else await mv(40,X(o[1]),a.fast?B*1.5:a.slow?B*4:B*(1+2.5*o[1]),hill);
  b.innerHTML=botIn(d,o[0]?'ok':'ng',cov);o[0]?sOk(0,k):sNg();return o}
/* 4拍で1回分：来る・見る・動く・結果 */
async function perform(card,d,s,rs,e,k){const B=beat(s),f=E.fired(s,d,rs),acts=[...new Set(f.map(i=>rs[i].a))];if(!f.length&&e)acts.push(e);
  const o=E.judge(s,s.W,d,rs,e),gu=card.querySelector('.gu'),gi=card.querySelector('.gi'),ro=card.querySelector('.ro'),tg=card.querySelector('.tg');
  const RO=(y,r=0)=>ro.setAttribute('transform',`translate(150 ${118-y}) rotate(${r}) scale(.86)`),GI=(y,sx=1,x=360)=>gi.setAttribute('transform',`translate(${x} ${116-y}) scale(${sx} ${2-sx})`);
  groove(s.wi,k,st.fast?B/2:B);
  await tw(B,t=>{const q=1-Math.pow(1-t,3);gu.setAttribute('transform',`translate(${220*(1-q)} ${-Math.abs(Math.sin(t*Math.PI*2))*10})`)});
  await tw(B,t=>{GI(Math.sin(t*Math.PI)*9,1+Math.sin(t*Math.PI*2)*.07);RO(0,-7*Math.sin(t*Math.PI))});
  const T=acts.length?acts.map(x=>actL(s.W,x)):['何もしない'];
  tg.innerHTML=T.map((t,i)=>{const w=t.length*15+22,y=30-(T.length-1)*0+i*0,x=Math.max(w/2+6,150);return `<g transform="translate(${x} ${T.length>2?4+i*24:10+i*26})"><rect x="${-w/2}" width="${w}" height="23" rx="11.500" fill="#fff" stroke="#2b2540" stroke-width="2.500"/><text y="16.500" text-anchor="middle" font-size="14.500" font-weight="800" fill="#1b4ea8" font-family="M PLUS Rounded 1c,Hiragino Maru Gothic ProN,sans-serif">${t}</text></g>`}).join('');
  await tw(B,t=>RO(acts.length?Math.sin(t*Math.PI)*24:0,acts.length?0:Math.sin(t*Math.PI*4)*4));
  gi.innerHTML=G[s.W.id](d,o[0]?'ok':'ng');ro.innerHTML=robo({m:o[0]?'ok':'ng'});o[0]?sOk(s.wi,k):sNg();
  await tw(B,t=>o[0]?GI(Math.abs(Math.sin(t*Math.PI*2))*16,1+Math.sin(t*Math.PI*4)*.06):GI(0,1,360+Math.sin(t*Math.PI*8)*7*(1-t)));return o}
const mark=(el,o)=>{el.className='rs '+(o[0]?'ok':'ng');el.textContent=(o[0]?'○ ':'発見： ')+o[2]};
async function follow(card){document.querySelectorAll('.day.mv').forEach(x=>x.classList.remove('mv'));card.classList.add('mv');card.scrollIntoView({behavior:calm()?'auto':'smooth',block:'center'});
  let y=null,same=0;for(let k=0;k<30&&same<3;k++){await new Promise(r=>setTimeout(r,45));const t=Math.round(card.getBoundingClientRect().top);same=t===y?same+1:0;y=t}}
async function run(){const s=g.s,rec=R(cur);if(g.busy)return;wake();
  if(g.ran){if(!g.cause.length)return say('先に、原因だと思うものをタップしよう。');
    if(g.rules.some(r=>!r.c!==!r.a))return say('「どんなとき？」と「どうする？」は、両方えらぼう。');
    if(!g.rules.some(r=>r.c)&&!g.els)return say('まだルールがないよ。「どんなとき？」をタップしてみよう。')}
  const G0=g,first=!g.ran,rs=g.rules.filter(r=>r.c&&r.a).map(r=>({c:r.c,c2:r.two?r.c2:'',op:r.op,a:r.a})),e=g.els,go=s.j?drive:perform,gone=()=>g!==G0||v!=='play';
  g.busy=1;g.pick=null;g.step=first?0:3;g.msg=first?'よーく見て、くらべてみよう。':'さあ、作戦かいし！';g.m='';
  /* 最初にためした日を記録。この1回でノーミスならスタンプ */
  if(!first){g.tests++;if(g.tests===1){g.chance=rec.day!==today();rec.day=today();save()}}
  side();g.V.forEach((d,i)=>{$('d'+i).querySelector('.pic').innerHTML=pic(s,d,lab(i));$('r'+i).className='rs';$('r'+i).textContent='…'});secret();
  const N=g.V.length;let n=0;g.res=[];
  for(let i=0;i<N;i++){await follow($('d'+i));if(gone())return;const o=await go($('d'+i),g.V[i],s,rs,e,i);if(gone())return;mark($('r'+i),o);g.res.push(o[0]);n+=o[0];await sleep(beat(s)*1.6);if(gone())return}
  g.ran++;let ok=n===N,label=`${n}/${N}${cnt(s)} 成功`;
  if(ok){const c=$('sec');c.className='day';c.innerHTML=`<div class="pic">${pic(s,s.X,newN(s))}</div><div class="di"><b>${newN(s)}</b><span class="sm">${Object.keys(s.X).map(k=>chipL(s.W,k,s.X[k])).join('・')}</span><span class="rs" id="rx">…</span></div>`;
    say('全部成功！ このルールのまま、'+newN(s)+'へ。','ok');await follow(c);if(gone())return;const o=await go(c,s.X,s,rs,e,4);if(gone())return;mark($('rx'),o);ok=!!o[0];label=newN(s)+(ok?'も成功':'で失敗')}
  if(!first){rec.tries++;rec.hist.push([ruleTxt(s.W,rs,e),label]);rec.hist=rec.hist.slice(-12)}
  await sleep(500);if(gone())return;g.busy=0;document.querySelectorAll('.day.mv').forEach(x=>x.classList.remove('mv'));
  if(ok){g.win=1;rec.done=1;rec.rules=rs;rec.els=e;g.step=3;g.stamp=g.tests===1&&g.chance;g.item=null;
    if(g.stamp){rec.st++;st.n++;st.log.push([today(),cur]);if(st.n%PER===0&&st.n/PER<=ITEMS.length)g.item=st.n/PER-1}
    g.msg=newN(s)+'も成功！ 自分で作ったルールが、まだ見ていない場面にも役に立ったね。';g.m='ok';sWin();if(g.stamp)setTimeout(sStamp,900);if(g.item!==null)setTimeout(sItem,1500)}
  else if(first){g.step=1;g.msg=n?`${N-n}つの失敗を発見！ うまくいったときと、どこがちがう？ 原因だと思うものをタップしよう。`:'どれもうまくいかなかったね。それぞれ、どこがちがう？ 気になるものをタップしよう。';g.m='ng'}
  else{g.step=4;g.m='ng';g.msg=n===N?newN(s)+'で失敗したね。前とのちがいは何？':g.last!==null&&n>g.last?`成功が${g.last}から${n}にふえた！ 残りの失敗は、何が原因？`:g.last!==null&&n<g.last?`成功が${g.last}から${n}にへったね。変えたルールは、どのときのじゃまをした？`:'ルールを変えると、起きることも変わる。今度は何が起きた？'}
  g.last=n;save();side();if(g.win||innerWidth<=760)document.querySelector('.pan').scrollIntoView({behavior:calm()?'auto':'smooth',block:'nearest'})}
function win(){const s=g.s,r=R(cur),it=g.item!==null?ITEMS[g.item]:null,nx=ALL[cur+1],can=nx&&!locked(nx.wi);
  $('side').innerHTML=`<section class="win"><h2>作戦成功！</h2>${g.stamp?`<div class="hk">${HANA}<span>ノーミス！ スタンプを1つもらった。<br>${st.n%PER?`アイテムまで、あと${PER-st.n%PER}こ`:'5こ たまった！'}</span></div>`:`<div class="hk no"><span>${g.chance?`${g.tests-1}回見直して、見つけた作戦。別の日にノーミスで成功すると、スタンプがもらえます。`:'今日は挑戦ずみのステージなので、スタンプはありません。明日から、またねらえます。'}</span></div>`}
  ${it?`<div class="got">${face('ok','-66 -104 132 112',{[it.k]:it.id})}<div><b>アイテム「${it.n}」が届いた！</b><br><button class="btn" id="wear" style="margin-top:8px">${st.eq[it.k]===it.id?'つけました':'ロボにつける'}</button></div></div>`:''}
  ${ruleHTML(s.W,r.rules,r.els)}<p>${s.w}</p>${s.alt?`<p class="sm"><b>ほかの作戦：</b>${s.alt}</p>`:''}<p><b>考えてみて、どうだった？</b></p><div class="fe">${['楽しかった','ふつう','むずかしかった'].map(x=>`<button class="btn${r.feel===x?' on':''}" data-fe="${x}" aria-pressed="${r.feel===x}">${x}</button>`).join('')}</div><div class="act"><button class="go" id="nx">${can?(nx.wi!==s.wi?'つぎの世界へ':'つぎのステージへ'):'ホームへ'}</button><button class="btn" id="again">もう一度</button></div></section>`}
/* ヒントは、今の結果をくらべて作る */
function hintText(n){const s=g.s,W=s.W,all=d=>Object.keys(d).map(k=>chipL(W,k,d[k])).join('・');
  if(n===1){const F=g.V.filter((_,i)=>!g.res[i]),O=g.V.filter((_,i)=>g.res[i]);if(!F.length)return newN(s)+'は「'+all(s.X)+'」。前にうまくいったときと、どこがちがう？';if(!O.length)return'どれも失敗だから、うまくいくために必要な行動を、1つずつ考えてみよう。';
    let b=null;F.forEach(f=>O.forEach(o=>{const c=Object.keys(f).filter(k=>f[k]!==o[k]).length;if(!b||c<b.c)b={c,f,o}}));return `「${all(b.f)}」は失敗、「${all(b.o)}」は成功。ちがうところはどこ？`}
  if(n===2)return s.pre?'入っているルールを、1つずつ確かめよう。「もし」と「なら」と順番、どこが変？':s.first?'2つの条件が両方当てはまるとき、先に動いてほしいのはどっち？':s.op==='any'?'両方そろったときだけ困る？ それとも、どちらか1つでも困る？':s.op==='and'?'1つの条件だけだと、成功していたときのじゃまをしない？ 「かつ」で重ねてみよう。':s.op==='or'?'別々の原因でも、同じ対策でよいなら「または」でまとめられるよ。':s.els?'「もし」に1つ入れたら、残りは全部「それ以外なら」にまかせよう。':W.id==='monkey'?'うまくいった数と、失敗した数。その間のどこに線がある？':s.n>1?'一度に全部考えなくて大丈夫。失敗を1つだけ選んで、そのルールから作ろう。':'失敗したときだけにあって、成功したときにはなかったものは何？';
  return `「もし」に「${condL(W,s.key)}」を使うルールが、1つあるよ。`}

document.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b||!st)return;const D=b.dataset;
  if(D.v)return show(D.v);if(D.st)return start(+D.st);
  if(D.w){st.w=+D.w;save();home();$('wbox').scrollIntoView({behavior:calm()?'auto':'smooth',block:'nearest'});return}
  if(D.zw){zw=+D.zw;const y=scrollY,x=document.querySelector('.wch').scrollLeft;v==='zukan'?zukan():kiroku();scrollTo(0,y);document.querySelector('.wch').scrollLeft=x;return}
  if(D.it){const t=ITEMS[+D.it];if(+D.it>=nItems())return;st.eq[t.k]===t.id?delete st.eq[t.k]:st.eq[t.k]=t.id;save();WEAR=st.eq;const y=scrollY;items();scrollTo(0,y);return}
  if(b.id==='off'){st.eq={};WEAR=st.eq;save();return items()}
  if(b.id==='back'){save();return show('home')}
  if(D.del){st.my.splice(+D.del,1);save();return zukan()}
  if(b.id==='madd'){const c=$('mc').value.trim(),a=$('ma').value.trim();if(!c||!a){$('mer').textContent='「もし」と「なら」の両方を書こう。';return}st.my.push([c,a]);save();return zukan()}
  const cp=async(t,el,msg)=>{try{await navigator.clipboard.writeText(t);el.textContent=msg}catch(e){el.innerHTML='<textarea class="bk" readonly aria-label="コピーする文字"></textarea>';const x=el.firstChild;x.value=t;x.focus();x.select()}};
  if(b.id==='copy')return cp(recText(),$('cmsg'),'コピーしました。Claudeとの会話に貼りつけると、調整の相談ができます。');
  if(b.id==='bko')return cp(enc(),$('bmsg'),'ひかえをコピーしました。メモアプリなどに貼っておこう。');
  if(b.id==='bki'){const x=dec($('bkt').value);if(!x){$('bmsg').textContent='ひかえを読めませんでした。MR1. から最後まで、全部貼りつけてください。';return}if(!b.dataset.arm){b.dataset.arm=1;b.textContent='今の記録と入れかえる';$('bmsg').textContent=`スタンプ${x.n}このひかえです。もう一度押すと、今の記録と入れかわります。`;return}st=x;save();WEAR=st.eq;return show('kiroku')}
  if(b.id==='wipe'){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='もう一度押すと消えます';return}st=fresh();save();return show('kiroku')}
  if(v!=='play'||!g)return;
  if(b.id==='snd'){st.snd=st.snd?0:1;b.textContent='音 '+(st.snd?'オン':'オフ');b.setAttribute('aria-pressed',!!st.snd);save();wake();return sTap()}
  if(b.id==='fst'){st.fast=st.fast?0:1;b.textContent='速さ '+(st.fast?'2倍':'ふつう');b.setAttribute('aria-pressed',!!st.fast);return save()}
  if(g.busy)return;
  if(D.ch){if(!g.ran)return say('まず一度見てみよう。何が起きるかな？');if(g.win)return;const s=g.s,on=g.cause.includes(D.ch),k=D.ch.split('=')[0],multi=s.n>1||s.op||s.els;
    g.cause=on?g.cause.filter(x=>x!==D.ch):multi?[...g.cause.filter(x=>x.split('=')[0]!==k),D.ch]:[D.ch];wake();sTap();
    if(g.cause.length){if(!on){g.step=2;g.msg=`「${chipL(s.W,k,+D.ch.split('=')[1])}」が関係ありそう、と考えたんだね。黄色のところは、どれも失敗している？ よければルールを作ろう。`;g.m=''}}else g.step=1;return side()}
  if(D.sl){const k=D.sl.slice(-1),i=parseInt(D.sl);g.pick=g.pick&&g.pick.i===i&&g.pick.k===k?null:{i,k};g.step=2;return side()}
  if(D.pl){const r=g.rules[+D.pl];r.two=1;g.pick={i:+D.pl,k:'d'};return side()}
  if(D.op){const r=g.rules[+D.op];r.op=r.op==='or'?'and':'or';return side()}
  if(D.up){const i=+D.up;[g.rules[i-1],g.rules[i]]=[g.rules[i],g.rules[i-1]];g.pick=null;sTap();return side()}
  if('tl' in D){const p=g.pick;if(!p)return;const r=g.rules[p.i],x=D.tl;wake();sTap();g.pick=null;
    if(p.k==='e')g.els=x;else if(p.k==='c'){r.c=x;if(!x){r.c2='';r.two=0}else if(r.c2===x){r.c2='';r.two=0}if(x&&!r.a)g.pick={i:p.i,k:'a'}}else if(p.k==='d'){r.c2=x;if(!x)r.two=0}else r.a=x;
    g.msg=g.pick?'そのとき、どうする？':'できたら「ためす」。うまくいかなくても、次のヒントが見つかるよ。';g.m='';return side()}
  if(b.id==='hint'){if(g.hint<3){g.hint++;R(cur).hint++;save()}g.msg=`ヒント${g.hint}：${hintText(g.hint)}`;g.m='';return side()}
  if(b.id==='run')return run();
  if(b.id==='wear'){const t=ITEMS[g.item];st.eq[t.k]=t.id;WEAR=st.eq;save();$('tf').innerHTML=face('ok');b.textContent='つけました';return}
  if(D.fe){R(cur).feel=D.fe;save();return document.querySelectorAll('[data-fe]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})}
  if(b.id==='again')return start(cur);
  if(b.id==='nx'){const nx=ALL[cur+1];return nx&&!locked(nx.wi)?start(nx.id):show('home')}
});
const boot=async d=>{st=await loadAll()||fresh();WEAR=st.eq;if(d?.v==='play'&&ALL[d.cur]&&!locked(ALL[d.cur].wi))start(d.cur);else{zw=Math.min(11,Math.max(0,+d?.zw||0));show(['items','zukan','kiroku'].includes(d?.v)?d.v:'home')}if(d?.mc&&$('mc')){$('mc').value=d.mc;$('ma').value=d.ma||''}};
window.claude?.hot?.snapshot?.(()=>({v,cur,zw,mc:$('mc')?.value||'',ma:$('ma')?.value||''}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
