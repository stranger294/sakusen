{
const $ = id => document.getElementById(id), esc = ONE.esc;
const COL = ['#ee7a2f', '#d94f78', '#2f72c4', '#3a8a5c', '#0c857b'];
const SM = Object.fromEntries(STORY.map(s => [s.id, s]));
const SKILL = {move: 'えを うごかす', type: 'きかれた ことを つかむ', ev: 'しょうこを みつける', ans: 'きかれた かたちで こたえる', ord: 'じゅんばんに ならべる', trick: 'ひっかけを みやぶる'};
const dayNo = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const ST = ONE.store('ichinen-yomitori', {v: 1, st: {}, sk: {}, kd: {}, er: {f: 0, c: 0, t: 0}, plan: {d: 0, last: 0}, wear: {}, mon: 0, rd: {self: [], with: []}, mis: [], days: {}, best: {}, voice: true, ex: 0, sess: null});
const st = () => ST.data;
ONE.setVoice(() => st().voice);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const push = (o, k, v) => { o[k] = [...(o[k] || []), v].slice(-10); };
const avg = a => a && a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const stars = id => { const r = st().st[id]; return !r || !r.n ? 0 : !r.best ? 1 : r.days.length > 1 ? 3 : 2; };
const starSvg = f => `<svg class="${f ? 'f' : ''}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6l13 27 30 4-22 21 5 30-26-14-26 14 5-30L7 37l30-4z"/></svg>`;
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/></svg>';
// ぶんを ゆっくり よむ（よみあげの せっていに かかわらず、ボタンを おした ときは よむ）
function read(t) { if (!('speechSynthesis' in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ja-JP'; u.rate = .82; speechSynthesis.speak(u); } catch (e) {} }
const hush = () => { try { speechSynthesis.cancel(); } catch (e) {} };

// ================= がめんの きりかえ =================
const VIEWS = ['home', 'erabu', 'kise', 'seal', 'ouchi'];
function route() {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  VIEWS.forEach(x => $('v-' + x).hidden = x !== v);
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === v || (v === 'ouchi' && b.dataset.go === 'seal')));
  ({home: rHome, erabu: rErabu, kise: rKise, seal: rSeal, ouchi: rOuchi})[v]();
  scrollTo(0, 0);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { if (location.hash === '#' + b.dataset.go) route(); else location.hash = b.dataset.go; } });
addEventListener('hashchange', route);

// ---- 3かげつの すすみかた：にちようび いがい、1にちに 1ぽ。やすんでも へらない ----
const DAYS = WEEK.length * 6;
const ORD = Object.fromEntries(WEEK.flatMap((w, i) => w.map((id, k) => [id, i * 6 + k])));
const monthOf = id => Math.floor(ORD[id] / 24), isSun = () => new Date().getDay() === 0;
const plan = () => st().plan, done = () => plan().last === dayNo(), canPlay = () => !isSun() && !done() && plan().d < DAYS, items = () => Math.floor(plan().d / 6);
function todayTask() { const d = plan().d; if (d >= DAYS) return null; const w = Math.floor(d / 6), k = d % 6; return k < 5 ? {id: WEEK[w][k], w} : {week: true, w}; }
const open = id => ORD[id] < plan().d || stars(id) > 0 || (canPlay() && ORD[id] === plan().d);
const dueList = () => st().mis.filter(m => m.d <= dayNo());
// きせかえた キャラクター
function mas(pose, wear = st().wear) {
  let m = ONE.mascot('book', pose); const on = Object.values(wear).map(id => WEAR.find(w => w.id === id)).filter(Boolean), g = l => l.map(w => w.d).join('');
  return m.replace(/(<ellipse[^>]*opacity="\.15"\/>)/, '$1' + g(on.filter(w => w.s === 'back'))).replace(/<\/svg>$/, ['neck', 'face', 'head', 'hand'].map(k => g(on.filter(w => w.s === k))).join('') + '</svg>');
}
const itemPic = w => `<svg class="wpic" viewBox="${{head: '30 -42 114 82', face: '44 50 86 56', neck: '26 94 108 66', hand: '-20 40 74 122', back: '-16 26 194 146'}[w.s]}" aria-hidden="true">${w.d}</svg>`;
function rHome() {
  const s = st(), d = plan().d, sun = isSun(), t = todayTask(), due = sun ? 0 : dueList().length, w = Math.min(WEEK.length - 1, Math.floor(d / 6)), k = d >= DAYS ? 6 : d % 6, g = STAGE[Math.floor(w / 4)];
  const C = sun ? ['にちようびは おやすみ', 'きせかえで あそぼう', 'moon'] : s.sess ? ['つづきから', s.sess.mode === 'week' ? 'たしかめの ひ' : SM[s.sess.id].t, s.sess.mode === 'week' ? 'star' : SM[s.sess.id].p]
    : !t ? ['そつぎょう おめでとう！', 'すきな ぶんしょうを また よめるよ', 'crown'] : done() ? ['きょうは できたね！', 'よんだ ぶんしょうを もう いちど よめるよ', 'heart'] : t.week ? ['たしかめの ひ', `${t.w + 1}しゅうめの ぶんしょうから 5もん`, 'star'] : ['きょうの ぶんしょう', SM[t.id].t, SM[t.id].p];
  $('hiMas').innerHTML = mas(done() || !t ? 'yay' : 'hi');
  $('hiSay').textContent = sun ? 'ゆっくり やすんで、 また あした！' : s.sess ? 'つづきから できるよ！' : done() ? 'きょうも 1ぽ すすんだね！' : t && t.week ? 'おわったら アイテムが もらえるよ！' : 'おはなしを よんで、 あたまに えを うかべよう！';
  $('ctaT').textContent = C[0]; $('ctaS').textContent = C[1]; $('ctaN').innerHTML = C[2] === 'crown' ? E('star') : E(C[2]);
  $('misB').hidden = !due; $('misB').textContent = due;
  $('misT').textContent = sun ? 'きょうは おやすみ' : due ? `${due}もん あるよ` : s.mis.length ? 'つぎの ひに だすね' : 'いまは ないよ';
  $('roadT').textContent = `${w + 1}しゅうめ（ぜんぶで 12しゅう）`; $('roadN').textContent = `${Math.floor(w / 4) + 1}かげつめ「${g.n}」 ${g.w}`;
  const it = WEAR[w];
  $('road').innerHTML = [0, 1, 2, 3, 4, 5].map(i => i < k ? `<i class="on">${ONE.sticker(i, COL[i % 5])}<span>${i + 1}</span></i>` : `<i class="${i === k ? 'now' : ''}">${E(i < 5 ? SM[WEEK[w][i]].p : 'star')}</i>`).join('') + `<i class="gift" title="ごほうび">${k === 6 ? itemPic(it) : '？'}</i>`;
  $('roadS').textContent = d >= DAYS ? '12しゅう ぜんぶ できたね！' : `あと ${6 - k}にちで、 きせかえアイテムが もらえるよ。`;
}
// その つきの れいを まだ みて いなければ、さきに みせる
const begin = (f, m) => (st().ex || 0) <= m ? example(m, f) : f();
$('cta').onclick = () => {
  if (isSun()) { location.hash = 'kise'; return; }
  if (st().sess) { S = st().sess; return openStep(); }
  const t = todayTask(); if (!t || done()) { location.hash = 'erabu'; return; }
  t.week ? startWeek(t.w) : begin(() => startStory(t.id), Math.floor(t.w / 4));
};
$('goEx').onclick = () => example(Math.min(2, Math.floor(plan().d / 24)));
$('goMis').onclick = () => { if (isSun()) return; const l = dueList(); if (l.length) startMis(l); else $('misT').textContent = st().mis.length ? 'つぎの ひに また だすね' : 'まちがいは いま ないよ'; };
function rErabu() {
  const mo = st().mon, lock = '<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  $('mTabs').innerHTML = STAGE.map((g, i) => `<button class="chip" data-m="${i}" aria-pressed="${i === mo}">${i + 1}かげつめ</button>`).join('');
  $('ug').innerHTML = (isSun() ? '<div class="box"><p>にちようびは おやすみだよ。 また あした よもうね。</p></div>' : '') + WEEK.map((w, i) => Math.floor(i / 4) !== mo ? '' : `<h3 class="lv">${i + 1}しゅうめ</h3><div class="ugrid">${w.map(id => SM[id]).map(s => open(s.id) ? `<button class="unit" data-s="${s.id}" ${isSun() ? 'disabled' : ''}>${E(s.p)}<b>${s.t}</b><div class="stars" role="img" aria-label="ほし ${stars(s.id)}こ">${[1, 2, 3].map(n => starSvg(stars(s.id) >= n)).join('')}</div></button>` : `<div class="unit off">${lock}<b>まだ ひみつ</b></div>`).join('')}</div>`).join('');
}
// ================= きせかえ =================
function rKise() {
  const w = st().wear, n = items(), d = plan().d;
  $('kMas').innerHTML = mas('yay');
  $('kT').textContent = n >= WEAR.length ? 'アイテムが ぜんぶ そろったよ！' : `つぎの アイテムまで あと ${6 - d % 6}にち`;
  $('kL').innerHTML = STAGE.map((g, i) => `<h3 class="lv">${g.n}の アイテム</h3><div class="wgrid">${WEAR.slice(i * 4, i * 4 + 4).map((x, k) => i * 4 + k < n ? `<button class="wit" data-w="${x.id}" aria-pressed="${w[x.s] === x.id}">${itemPic(x)}<b>${x.n}</b><small>${w[x.s] === x.id ? 'つけて いるよ' : SLOT[x.s]}</small></button>` : `<div class="wit off"><i>？</i><b>${i * 4 + k + 1}しゅうめ</b></div>`).join('')}</div>`).join('');
}
$('kL').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; const x = WEAR.find(v => v.id === b.dataset.w), w = st().wear; if (w[x.s] === x.id) delete w[x.s]; else w[x.s] = x.id; ST.save(); rKise(); };
function gift(x) {
  $('exM').hidden = false; $('exB').innerHTML = `<h2 style="text-align:center">6にち できたね！ アイテムを てに いれたよ</h2><div class="giftp pop">${itemPic(x)}</div><p class="ask" style="text-align:center">${x.n}</p><div class="chips" style="justify-content:center"><button class="go" id="gY">つけて みる</button><button class="btn" id="gN">あとで</button></div>`;
  ONE.say(`6にち できたね！ ${x.n}を てに いれたよ`);
  $('gY').onclick = () => { st().wear[x.s] = x.id; ST.save(); $('exM').hidden = true; location.hash = 'kise'; closeAll(); }; $('gN').onclick = () => $('exM').hidden = true;
}
$('ug').onclick = e => { const b = e.target.closest('[data-s]'); if (b && !isSun() && open(b.dataset.s)) begin(() => startStory(b.dataset.s), monthOf(b.dataset.s)); };
$('mTabs').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { st().mon = +b.dataset.m; ST.save(); rErabu(); } };
function rSeal() {
  const days = st().days, now = new Date(), s0 = new Date(now); s0.setDate(now.getDate() - now.getDay() - 21);
  let h = ['にち', 'げつ', 'か', 'すい', 'もく', 'きん', 'ど'].map(w => `<div class="wd">${w}</div>`).join('');
  for (let i = 0; i < 28; i++) { const d = new Date(s0); d.setDate(s0.getDate() + i); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, on = days[k]; h += `<div class="${on ? 'on' : ''} ${k === ONE.today() ? 'td' : ''}">${on ? ONE.sticker(i, COL[i % 5]) : ''}<span>${d.getDate()}</span></div>`; }
  $('cal').innerHTML = h;
  const got = Object.keys(SKILL).filter(k => (st().sk[k] || []).filter(x => x).length >= 5);
  $('stN').textContent = `さくせんが 5かい できると、 シールが もらえるよ。 いま ${got.length}まい。`;
  $('stk').innerHTML = Object.entries(SKILL).map(([k, n], i) => `<div>${got.includes(k) ? ONE.sticker(i, COL[i % 5]) : '<i></i>'}${n}</div>`).join('');
}

// ================= よみかたの れい =================
function example(mo, done) {
  const T = 'ねこが、 いけの なかに います。';
  const line = (...a) => `<div class="story kt">${a.map(x => `<p class="${x[0] === '*' ? 'hit' : ''}">${x.replace('*', '')}</p>`).join('')}</div>`, two = (n, y, a = '', b = '') => `<div class="opts c2"><div class="opt no" style="min-height:84px">${n}${a}</div><div class="opt yes" style="min-height:84px">${y}${b}</div></div>`;
  const P = [[
    {h: '① あたまに えを うかべよう', b: `<div class="story kt"><p>${T}</p></div><div class="stage fin">${SCENE('ki')}<div class="spot done" style="left:80%;top:80%">${E('cat')}</div></div>`, s: 'ぶんを よんだら、 だれが どこに いるか、 えに して みるよ。'},
    {h: '② なにを きかれたか みよう', b: `<p class="ask">ねこは、 <em>どこ</em>に いますか。</p><div class="opts c2"><div class="opt" style="border-color:var(--c)">${E('house')}どこ<small>ばしょ</small></div><div class="opt no">${E('rabbit')}だれ<small>ひと・どうぶつ</small></div></div>`, s: '「どこ」と きかれたから、 ばしょを こたえるよ。'},
    {h: '③ しょうこに せんを ひこう', b: `<p class="ask">ねこは、 どこに いますか。</p><div class="story kt"><p class="hit">${T}</p></div>`, s: 'こたえは、 ぶんの なかに かいて あるよ。'},
    {h: '④ きかれた かたちで こたえよう', b: `<p class="ask">ねこは、 どこに いますか。</p><div class="opts long"><div class="opt no" style="min-height:64px">ねこ</div><div class="opt yes" style="min-height:64px">いけの なか</div></div>`, s: '「ねこ」は どうぶつ。 「どこ」には 「いけの なか」と ばしょで こたえるよ。'}
  ], [
    {h: '① 「それ」は まえの ぶんを みよう', b: line('*ねこは、 かぎを みつけました。', 'ねこは、 それを ひろいました。') + '<p class="ask">「<em>それ</em>」は、 なんですか。</p>' + two('ねこ', 'かぎ'), s: '「それ」は、 まえに でて きた ものを さして いるよ。'},
    {h: '② 2つの ぶんを つなげよう', b: line('*そらが、 くらく なりました。', '*いぬは、 かさを もちました。') + '<p class="ask"><em>どうして</em> かさを もったのでしょう。</p>' + two('かさを もつ。', 'あめが ふりそうだから。'), s: '2つの ぶんを つなげると、 かいて いない わけも わかるよ。'}
  ], [
    {h: '① 「ない」に ちゅうい', b: line('りんごは、 はこには <em>ありません</em>。', '*りんごは、 かごに ありました。') + '<p class="ask">りんごは、 どこに ありましたか。</p>' + two('はこ', 'かご'), s: '「ありません」と かいて あったら、 つぎの ぶんも よもう。'},
    {h: '② おわりまで よもう', b: line('<em>はじめは</em>、 うさぎが さきでした。', '*<em>でも</em>、 かめが さきに つきました。') + '<p class="ask">さきに ついたのは、 だれですか。</p>' + two('うさぎ', 'かめ'), s: '「はじめは」や 「でも」が あったら、 あとで かわるかも しれないよ。'},
    {h: '③ かいて ある ことで こたえよう', b: line('*いぬは、 そうじを して、 おくれました。') + '<p class="ask">どうして おくれたのでしょう。</p>' + two('みちに まよったから。', 'そうじを して いたから。'), s: 'ありそうでも、 かいて いない ことは えらばないよ。'}
  ]][mo];
  let i = 0; $('exM').hidden = false;
  const show = () => { const p = P[i]; $('exB').innerHTML = `<h2>${p.h}</h2>${p.b}<div class="buddy"><div class="bub">${p.s}</div><div>${mas('point')}</div></div><button class="go" id="exN">${i < P.length - 1 ? 'つぎへ ▶' : done ? 'やって みよう ▶' : 'わかった'}</button>`; ONE.say(p.s); $('exN').onclick = () => { if (++i < P.length) return show(); hush(); $('exM').hidden = true; st().ex = Math.max(st().ex || 0, mo + 1); ST.save(); done && done(); }; };
  show();
}

// ================= すすみかた =================
let S = null, X = null, err = 0, helped = false, busy = false, opened = 0, pen = null;
function startStory(id) { const p = todayTask(); S = {mode: 'story', id, pl: canPlay() && !!p && p.id === id, list: [{t: 'read'}, {t: 'move'}, {t: 'q', q: 0}, {t: 'q', q: 1}, {t: 'q', q: 2}, {t: 'ord'}], i: 0, res: [], how: '', taps: 0, day: dayNo()}; st().sess = S; ST.save(); openStep(); }
function startWeek(w) { S = {mode: 'week', w, pl: true, list: WEEK[w].map(id => ({t: 'q', id, q: 3})), i: 0, res: [], day: dayNo()}; st().sess = S; ST.save(); openStep(); }
function startMis(l) { S = {mode: 'mis', list: shuf(l).slice(0, 5).map(m => ({t: 'q', id: m.id, q: m.q})), i: 0, res: [], day: dayNo()}; openStep(); }
$('qR').addEventListener('click', e => { if (performance.now() - opened < 300) { e.stopPropagation(); e.preventDefault(); } }, true);
function openStep() {
  const c = S.list[S.i]; X = SM[c.id || S.id]; err = 0; helped = false; busy = false; hush();
  $('qz').hidden = false; $('fin').hidden = true; document.body.style.overflow = 'hidden'; $('sheet').hidden = true;
  $('pips').innerHTML = S.list.map((_, i) => `<i class="${i < S.i ? 'g2' : ''} ${i === S.i ? 'cur' : ''}"></i>`).join('');
  $('pips').setAttribute('aria-label', `${S.i + 1}ばんめ、ぜんぶで ${S.list.length}`);
  $('qscroll').className = 'qs'; panel();
  ({read: sRead, move: sMove, q: sQ, ord: sOrd})[c.t](c); $('qscroll').scrollTop = 0;
}
const panel = () => { opened = performance.now(); $('hint').hidden = true; $('qR').innerHTML = ''; };
function bud(pose, t, bad, quiet) { $('budM').innerHTML = mas(pose); const m = $('budM').firstChild; if (pose === 'yay') m.classList.add('jump'); if (pose === 'oops') m.classList.add('shake'); $('budB').textContent = t; $('budB').classList.toggle('bad', !!bad); if (!quiet) ONE.say(t); }
function hint(t) { $('hint').innerHTML = `<p>${esc(t)}</p>`; $('hint').hidden = false; ONE.say(t); $('hint').scrollIntoView({block: 'nearest', behavior: 'smooth'}); }
function sheet(g, h, why, go) {
  busy = true; const sh = $('sheet'); sh.className = 'sheetb';
  sh.innerHTML = `<div><div class="mark pop">${g === 2 ? ONE.hanamaru() : ONE.sticker(0, '#f5b70a')}</div><div><h3>${h}</h3><div class="why">${why}</div></div><button class="go" id="nx">つぎへ ▶</button></div>`;
  sh.hidden = false; $('nx').onclick = go || next; $('nx').focus({preventScroll: true}); ONE.say(h);
}
function next() { S.i++; if (S.i >= S.list.length) return finish(); if (S.mode !== 'mis') { st().sess = S; ST.save(); } openStep(); }
const plain = t => t.replace(/\{([^|]+)\|[^}]+\}/g, '$1');
const words = t => t.replace(/\{([^|]+)\|([^}]+)\}/g, (_, w, m) => `<u role="button" tabindex="0" data-m="${m}">${w}</u>`);
const story = (cls = () => '') => `<article class="story kt ${X.b.length > 5 ? 'lng' : ''}" id="sto"><h3>${X.t}</h3>${X.b.map((b, i) => `<p data-p="${i}" class="${cls(i)}">${words(b[0])}</p>`).join('')}</article><div class="mean" id="mean" hidden></div>`;
const P = i => document.querySelector(`#sto [data-p="${i}"]`);
$('qL').addEventListener('click', e => { const u = e.target.closest('u'); if (!u || pen) return; $('mean').textContent = `「${u.textContent}」… ${u.dataset.m}`; $('mean').hidden = false; read(u.textContent + '。' + u.dataset.m); });

// ----- よむ（1ぶんずつ） -----
function sRead() {
  if (!S.how) {
    $('qL').innerHTML = `<p class="ask">「${X.t}」</p><div class="vis hero">${E(X.p)}</div>`;
    $('qR').innerHTML = `<div class="opts long"><button class="opt" data-h="self">じぶんで よむ</button><button class="opt" data-h="with">いっしょに よむ<small style="font-size:15px">こえを ききながら よむ</small></button></div>`;
    bud('hi', 'どんな おはなしかな。 どうやって よむ？');
    $('qR').onclick = e => { const b = e.target.closest('[data-h]'); if (b) { S.how = b.dataset.h; ST.save(); panel(); sRead(); } }; return;
  }
  let i = 0; $('qL').innerHTML = story();
  $('qR').innerHTML = `<button class="go" id="rn"></button><button class="btn" id="rs1">この ぶんを きく</button>`; $('qR').onclick = null;
  const show = () => {
    X.b.forEach((_, k) => P(k).className = k === i ? 'now' : k > i ? 'dim' : ''); P(i).scrollIntoView({block: 'nearest'});
    $('rn').textContent = i < X.b.length - 1 ? 'つぎの ぶん ▶' : 'よめたよ ▶';
    if (S.how === 'with') read(X.b[i][1]);
  };
  bud('stand', 'いろの ついた ぶんを よもう。 あたまに えを うかべてね', false, true); show();
  $('rs1').onclick = () => { S.taps++; read(X.b[i][1]); };
  $('rn').onclick = () => { if (++i < X.b.length) return show(); next(); };
}

// ----- えを うごかす -----
function sMove() {
  const m = X.mv, SP = spotsOf(X), nm = k => (m.names || {})[k] || NAME[k]; let sel = null;
  $('qL').innerHTML = (m.x ? `<p class="extra kt">${m.x[0]}</p>` : '') + story(i => !m.x && i === m.n ? 'now' : '') + `<button class="btn" id="rs1" style="justify-self:start">いろの ぶんを きく</button>`;
  $('qR').innerHTML = `<div class="stage" id="stg">${SCENE(m.bg || X.bg)}${SP.map(([n, x, y], i) => `<button class="spot" data-i="${i}" aria-label="${n}" style="left:${x / 6}%;top:${y / 3.4}%"></button>`).join('')}</div><div class="items">${shuf(m.items).map(k => `<button class="item" data-k="${k}" aria-pressed="false">${E(k)}${nm(k)}</button>`).join('')}</div>`;
  $('rs1').onclick = () => read((m.x || X.b[m.n])[1]);
  bud('point', 'いろの ついた ぶんの とおりに、 えを うごかそう');
  const items = [...$('qR').querySelectorAll('.item')], mark = () => items.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === sel));
  const put = i => {
    if (busy || !sel) return;
    if (sel === m.ok[0] && i === m.ok[1]) {
      const s = $('qR').querySelector(`[data-i="${i}"]`); s.innerHTML = E(sel); s.classList.remove('glow'); s.classList.add('done'); s.firstChild.classList.add('pop'); $('stg').classList.add('fin');
      push(st().sk, 'move', err ? 0 : 1); ST.save(); bud('yay', 'ぶんの とおりに できたね！', false, true);
      return sheet(err ? 1 : 2, 'ぶんが えに なったね！', `「${SP[i][0]}」に 「${nm(sel)}」だね。`);
    }
    err++; const badItem = sel !== m.ok[0]; sel = null; mark(); bud('oops', 'おしい！ もういちど よんで みよう', false, true);
    if (badItem) hint('いろの ついた ぶんを よもう。 なにを うごかすのかな。');
    else { hint(err > 1 ? 'ひかって いる ばしょと、 ぶんを くらべて みよう。' : 'いろの ついた ぶんに、 ばしょの ことばが あるよ。 どこかな。'); if (err > 1) $('qR').querySelector(`[data-i="${m.ok[1]}"]`).classList.add('glow'); }
  };
  $('stg').onclick = e => { const b = e.target.closest('.spot'); if (!b) return; if (!sel) return bud('point', 'さきに、 うごかす えを えらんでね'); put(+b.dataset.i); };
  items.forEach(b => {
    let g = null, x0, y0, id = null, type = '';
    const end = () => { g && g.remove(); g = null; id = null; };
    b.onpointerdown = e => { if (busy || PENCIL.palm(e)) return; if (id !== null) { if (e.pointerType !== 'pen' || type === 'pen') return; end(); } id = e.pointerId; type = e.pointerType; x0 = e.clientX; y0 = e.clientY; sel = b.dataset.k; mark(); try { b.setPointerCapture(id); } catch (_) {} };
    b.onpointermove = e => { if (e.pointerId !== id) return; if (PENCIL.isPalm(id)) return end(); if (!g && Math.hypot(e.clientX - x0, e.clientY - y0) > 8) { g = document.createElement('div'); g.className = 'ghost'; g.innerHTML = E(b.dataset.k); document.body.appendChild(g); } if (g) { g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; } };
    b.onpointerup = e => { if (e.pointerId !== id) return; const drag = !!g && !PENCIL.isPalm(id); end(); if (!drag) return; const near = [...$('qR').querySelectorAll('.spot')].map(s => { const r = s.getBoundingClientRect(); return [Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - 12 - r.top - r.height / 2) / r.width, +s.dataset.i]; }).sort((p, q) => p[0] - q[0])[0]; if (near[0] < .85) put(near[1]); };
    b.onpointercancel = end;
    b.onclick = () => { if (!busy) { sel = b.dataset.k; mark(); } };
  });
}

// ----- もんだい： ①なにを きかれた → ②しょうこ → ③こたえる -----
function sQ(c) {
  const [kind, q, qv, right, wf, wc, ev, why0, trap] = X.q[c.q], K = KIND[kind], W = (q.match(K.r) || [K.w])[0].replace(/[「」]/g, ''), log = {type: null, ev: 1, f: 0, c: 0}, mon = monthOf(X.id);
  const sen = plain(X.b[ev[0]][0]), why = why0 || (/「/.test(sen) ? `${sen} と かいて あるね。` : `「${sen}」と かいて あるね。`);
  // できるように なったら 足場を へらす。3かげつめと たしかめの ひは、はじめから じぶんで（かたちを まちがえたら また でる）
  const ty = st().sk.type || [], skip = S.mode !== 'mis' && (ty.slice(-6).filter(x => x).length === 6 || ((mon === 2 || S.mode === 'week') && ty[ty.length - 1] !== 0)), alone = mon === 2 || S.mode === 'week';
  $('qL').innerHTML = story();
  const head = n => `<div class="steps">${['きかれた こと', 'しょうこ', 'こたえ'].map((t, i) => skip && !i ? '' : `<span class="${i === n ? 'on' : i < n ? 'ok' : ''}"><b>${i < n ? '○' : i + 1}</b>${t}</span>`).join('')}</div><div class="tagrow"><p class="ask">${n > 0 ? q.replace(K.r, m => `<em style="font-style:normal;color:var(--t);text-decoration:underline;text-underline-offset:6px">${m}</em>`) : q}</p><button class="spk" id="spk" aria-label="といを よみあげる">${SPK}</button></div>`;
  const wire = () => $('spk').onclick = () => read(qv);
  const stepK = () => {
    panel(); const odd = ['sore', 'not', 'mean'], o = Object.keys(KIND).filter(k => k !== kind && !odd.includes(k) && !(odd.includes(kind) && ['what', 'how', 'where'].includes(k))); const opts = shuf([kind, ...shuf(o).slice(0, 2)]);
    $('qR').innerHTML = head(0) + `<div class="opts c3w kinds">${opts.map(k => `<button class="opt" data-k="${k}" style="white-space:normal">${E(KIND[k].p)}${KIND[k].n}</button>`).join('')}</div>`; wire();
    bud(c.q ? 'stand' : 'point', 'なにを きかれて いるかな？', false, true); if (st().voice) read(qv + '。何を聞かれているかな。');
    $('qR').onclick = e => { const b = e.target.closest('[data-k]'); if (!b || busy || b.disabled) return;
      if (b.dataset.k === kind) { log.type = log.type === null ? 1 : 0; return stepE(); }
      log.type = 0; err++; b.classList.add('no'); b.disabled = true; bud('oops', 'おしい！ といかけを もういちど よもう', false, true); hint(`といかけの 「${W}」に ちゅうもく！ 「${W}」は なにを きく ことばかな。`); };
  };
  const stepE = () => {
    panel(); let miss = 0; $('mean').hidden = true;
    $('qR').innerHTML = head(1) + `<button class="btn" id="hb" style="justify-self:start">ヒントを みる</button>`; wire(); $('qR').onclick = null;
    bud('point', 'こたえが かいて ある ぶんに、 せんを ひこう', false, true); if (alone) { if (!skip) ONE.say('しょうこに せんを ひこう'); } else { if (!skip) ONE.say(`「${W}」だから、 ${K.n}を こたえるよ。 どこに かいて あるかな。 せんを ひこう`); $('hint').innerHTML = `<p>「${W}」 → ${K.n}を さがそう</p>`; $('hint').hidden = false; }
    const narrow = () => { X.b.forEach((_, i) => P(i).classList.toggle('near', ev.includes(i) || (miss < 2 && i === (ev[0] ? ev[0] - 1 : ev[0] + 1)))); };
    const help = t => { miss++; log.ev = 0; err++; narrow(); hint(t); };
    $('hb').onclick = () => { help(miss ? 'きいろの ぶんを、 ゆっくり よんで みよう。' : 'きいろの ぶんの どれかに かいて あるよ。'); if (miss > 1) $('hb').hidden = true; };
    pen = penOn($('sto'), i => {
      if (ev.includes(i)) { pen(); pen = null; X.b.forEach((_, k) => P(k).classList.remove('near')); P(i).classList.add('hit'); return stepA(); }
      bud('oops', 'その ぶんも だいじだね。 でも べつの ぶんだよ', false, true); help(miss ? 'きいろの ぶんを、 ゆっくり よんで みよう。' : `「${W}」の こたえは、 きいろの ぶんの どれかに あるよ。`);
    });
  };
  const stepA = () => {
    panel(); const o = shuf([[right, 'r'], [wf, 'f'], [wc, 'c']]);
    $('qR').innerHTML = head(2) + `<div class="opts long kt">${o.map(([t, k]) => `<button class="opt" data-a="${k}">${t}</button>`).join('')}</div>`; wire();
    bud('stand', alone ? 'きかれた ことに ぴったりの こたえは どれかな' : K.f + 'よ', false, true); ONE.say('しょうこを みつけたね！ ' + (alone ? '' : K.f + 'よ'));
    $('qR').onclick = e => { const b = e.target.closest('[data-a]'); if (!b || busy || b.disabled) return; const a = b.dataset.a;
      if (a === 'r') { b.classList.add('yes'); return done(); }
      log[a]++; err++; b.classList.add('no'); b.disabled = true; bud('oops', 'おしい！ もういちど かんがえよう', false, true);
      hint(a === 'f' ? `きかれて いるのは 「${W}」だよ。 ${K.x}` : trap ? 'ひっかけに ちゅうい！ ' + trap : 'せんを ひいた ぶんを、 もういちど よんで みよう。'); };
  };
  const done = () => {
    const s = st(), g = err === 0 ? 2 : 1, id = X.id;
    if (log.type !== null) push(s.sk, 'type', log.type); else if (log.f) push(s.sk, 'type', 0); push(s.sk, 'ev', log.ev); push(s.sk, 'ans', log.f || log.c ? 0 : 1); push(s.kd, kind, g === 2 ? 1 : 0); s.er.f += log.f; if (trap) { s.er.t += log.c; push(s.sk, 'trick', log.c ? 0 : 1); } else s.er.c += log.c;
    ev.forEach(i => P(i).classList.add('hit'));
    if (S.mode === 'story') push(s.rd, S.how === 'with' || S.taps > 1 ? 'with' : 'self', g === 2 ? 1 : 0);
    const k = s.mis.findIndex(m => m.id === id && m.q === c.q);
    if (g === 2) { if (k >= 0 && S.mode === 'mis') s.mis.splice(k, 1); } else if (k >= 0) s.mis[k].d = dayNo() + 1; else s.mis.push({id, q: c.q, d: dayNo() + 1});
    S.res.push({id, q: c.q, g}); ST.save(); bud('yay', 'できたね！', false, true);
    sheet(g, g === 2 ? pick(['しょうこを みつけて こたえたね！', 'きかれた ことに ぴったり こたえたね！', 'よく よんで かんがえたね！']) : pick(['ヒントを つかって できたね！', 'もういちど よんで わかったね！']), `「${W}」 → <b>${right}</b><br>${why}`);
  };
  skip ? (read(qv), stepE()) : stepK();
}
// ペンや ゆびで せんを ひく。いちばん ながく とおった ぶんを えらんだ ことに する（タップでも よい）
function penOn(el, cb) {
  el.classList.add('pen'); const ns = 'http://www.w3.org/2000/svg', v = document.createElementNS(ns, 'svg'), l = document.createElementNS(ns, 'polyline'); v.setAttribute('class', 'ink');
  for (const [k, x] of [['fill', 'none'], ['stroke', '#e0412f'], ['stroke-width', 5], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) l.setAttribute(k, x); v.appendChild(l); el.appendChild(v);
  let id = null, pts = [], type = '';
  const add = e => { const r = el.getBoundingClientRect(); pts.push([e.clientX, e.clientY]); l.setAttribute('points', pts.map(([x, y]) => `${(x - r.left - el.clientLeft).toFixed(1)},${(y - r.top - el.clientTop).toFixed(1)}`).join(' ')); };
  const dn = e => { if (PENCIL.reject(e)) return; if (e.pointerType === 'pen' && id !== null && type !== 'pen') id = null; if (id !== null) return; e.preventDefault(); id = e.pointerId; type = e.pointerType; pts = []; try { el.setPointerCapture(id); } catch (_) {} add(e); };
  const mv = e => { if (e.pointerId === id) add(e); };
  const up = e => {
    if (e.pointerId !== id) return; id = null;
    const ps = [...el.querySelectorAll('p')], n = ps.map(() => 0), rs = ps.map(p => p.getBoundingClientRect()), low = pts.length > 4 ? 8 : 0; // せんは もじの したに ひくので、すこし うえを みる
    pts.forEach(([, y]) => rs.forEach((r, i) => { if (y - low >= r.top - 3 && y - low < r.bottom + 3) n[i]++; }));
    const m = Math.max(...n); pts = []; if (e.type === 'pointercancel' || !m) return l.setAttribute('points', ''); setTimeout(() => l.setAttribute('points', ''), 250); cb(n.indexOf(m));
  };
  el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  return () => { el.classList.remove('pen'); v.remove(); el.removeEventListener('pointerdown', dn); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
}

// ----- ならべて、はなす -----
const TURN = ['はじめに', 'つぎに', 'さいごに'];
function sOrd() {
  let put = [], mix; do mix = shuf([0, 1, 2]); while (mix.join('') === '012');
  const card = i => `<button class="cardp" data-i="${i}">${E(X.o[i][0])}${X.o[i][1]}</button>`;
  const show = () => {
    $('qL').innerHTML = `<p class="ask">おはなしの じゅんに ならべよう</p><div class="ord">${TURN.map((t, k) => `<div>${t}${put[k] === undefined ? '<div class="cardp nil"></div>' : card(put[k])}</div>`).join('')}</div>`;
    $('qR').innerHTML = `<div class="three">${mix.filter(i => !put.includes(i)).map(card).join('')}</div><div class="two"><button class="btn" id="pk">おはなしを みる</button><button class="go" id="ok" ${put.length < 3 ? 'disabled' : ''}>これで こたえる</button></div>`;
    $('pk').onclick = peek; $('ok').onclick = check;
  };
  const peek = () => { $('exM').hidden = false; $('exB').innerHTML = `<article class="story kt"><h3>${X.t}</h3>${X.b.map(b => `<p>${b[0].replace(/\{([^|]+)\|[^}]+\}/g, '$1')}</p>`).join('')}</article><button class="go" id="exN">とじる</button>`; $('exN').onclick = () => $('exM').hidden = true; };
  const check = () => {
    if (busy) return;
    if (put.join('') === '012') { push(st().sk, 'ord', err ? 0 : 1); ST.save(); bud('yay', 'じゅんばんに ならんだね！'); return tell(); }
    err++; put = put[0] === 0 ? [0] : []; show(); bud('oops', 'おしい！ もういちど かんがえよう', false, true);
    hint(err > 1 ? '「おはなしを みる」で、 うえから じゅんに たしかめよう。' : put.length ? 'はじめは あって いるよ。 つぎは どうなったかな。' : 'おはなしの いちばん はじめは、 どれだったかな。');
  };
  $('qL').onclick = e => { const b = e.target.closest('.cardp[data-i]'); if (b && !busy) { put = put.filter(i => i !== +b.dataset.i); show(); } };
  $('qR').onclick = e => { const b = e.target.closest('.cardp[data-i]'); if (b && !busy) { put.push(+b.dataset.i); show(); } };
  const tell = () => {
    $('qL').onclick = null; $('hint').hidden = true; $('qR').onclick = null; opened = performance.now();
    $('qL').innerHTML = `<p class="ask">えを みながら、 おはなしして みよう</p><div class="ord">${TURN.map((t, k) => `<div>${t}<div class="cardp">${E(X.o[k][0])}${X.o[k][1]}</div></div>`).join('')}</div>`;
    $('qR').innerHTML = `<button class="btn" id="pk">おはなしを みる</button><button class="go" id="ok">はなせたよ ▶</button>`;
    bud('hi', 'おうちの ひとか、 わたしに おはなしして！'); $('pk').onclick = peek; $('ok').onclick = next;
  };
  show(); bud('think', 'はじめは どれだったかな？');
}
$('quit').onclick = () => { if (pen) { pen(); pen = null; } if (S && S.mode !== 'mis') { st().sess = S; ST.save(); } closeAll(); };
function closeAll() { hush(); $('qL').onclick = null; $('qz').hidden = true; $('fin').hidden = true; document.body.style.overflow = ''; route(); }

// ================= おわり =================
const TAC = [['move', 'えを うごかす', 'ball'], ['type', 'きかれた ことを みる', 'hate'], ['ev', 'しょうこに せん', 'pencil']];
function finish() {
  hush(); $('qL').onclick = null; const s = st(), t = ONE.today(), al = S.res.filter(r => r.g === 2).length, n = S.res.length, isS = S.mode === 'story', p = s.plan;
  let step = false, item = null;
  if (S.pl && canPlay()) { p.d++; p.last = dayNo(); step = true; if (p.d % 6 === 0) item = WEAR[p.d / 6 - 1]; s.mon = Math.min(2, Math.floor(p.d / 24)); }
  s.days[t] = {n: ((s.days[t] || {}).n || 0) + 1};
  if (isS) { const r = s.st[S.id] || (s.st[S.id] = {n: 0, best: 0, days: []}); r.n++; if (al === n) r.best = 1; if (!r.days.includes(dayNo())) r.days = [...r.days, dayNo()].slice(-5); }
  if (S.mode !== 'mis') s.sess = null;
  ST.save(); $('qz').hidden = true; $('fin').hidden = false; $('fin').scrollTop = 0;
  $('fMas').innerHTML = mas('yay');
  $('fHead').innerHTML = `<span class="grade">${isS ? SM[S.id].t : S.mode === 'week' ? `${S.w + 1}しゅうめの たしかめ` : 'なおし'}</span><h1 style="font-size:clamp(28px,5vw,44px)">${isS ? 'さいごまで よめたね！' : S.mode === 'week' ? 'たしかめが できたね！' : 'なおしが できたね！'}</h1><p style="font-weight:800;margin-top:6px">じぶんの ちからで <span class="num" style="font-size:30px;color:var(--ct)">${al}</span>もん${n > al ? `、 ヒントで <span class="num" style="font-size:30px;color:var(--ct)">${n - al}</span>もん` : ''}</p>`;
  const left = 6 - p.d % 6, say = step && !item ? `きょうの 1ぽ、 すすんだね！ アイテムまで あと ${left}にち` : al === n ? 'しょうこを みつけて こたえられたね！' : 'ヒントの もんだいは、 つぎの ひに 「なおし」で だすね'; $('fSay').textContent = say; ONE.say('さいごまで できたね！ ' + say);
  $('faces').innerHTML = TAC.map(([k, l, p]) => `<button data-v="${k}" aria-pressed="false">${E(p)}${l}</button>`).join(''); $('fFaceT').textContent = '';
  $('fList').innerHTML = S.res.map(r => { const q = SM[r.id].q[r.q]; return `<li><div class="m">${r.g === 2 ? ONE.hanamaru() : ONE.sticker(3, '#f5b70a')}</div><div>${q[1]}<small>${q[3]}</small></div></li>`; }).join('');
  $('fAgain').textContent = 'ほかの ぶんしょうを えらぶ'; $('fAgain').onclick = () => { location.hash = 'erabu'; closeAll(); };
  if (item) gift(item);
}
$('fHome').onclick = () => { location.hash = 'home'; closeAll(); };
$('faces').onclick = e => { const b = e.target.closest('button'); if (!b) return; document.querySelectorAll('#faces button').forEach(x => x.setAttribute('aria-pressed', x === b)); const k = b.dataset.v; st().best[k] = (st().best[k] || 0) + 1; ST.save(); $('fFaceT').textContent = 'いい さくせんだね。 つぎに よむ ときも つかって みよう'; };

// ================= おうちの かたへ =================
const TIP = {
  move: ['内容をつかむ', '1文読んだら「誰が、どこにいる？」と聞き、消しゴムや人形を文のとおりに動かしてみてください。'],
  ord: ['順序をつかむ', '寝る前に、今日のことを「はじめに、つぎに、さいごに」で1つずつ話してもらってください。'],
  type: ['問いをつかむ', '答える前に「今の問題は、誰？ どこ？ どうして？」と、問いの言葉だけを聞き返してください。'],
  ev: ['証拠を見つける', '答えが合っていても「どこに書いてあった？」と聞き、文を指でささせてください。'],
  trick: ['引っかけに気づく', '「〜ではない」「はじめは〜、でも〜」のある文を見つけたら、「結局どうなった？」と聞いてみてください。'],
  ans: ['答え方', '「どうして？」には「〜から。」で答える遊びを、会話の中で交代しながらしてみてください。']
};
function rOuchi() {
  const s = st(), sk = s.sk, pc = a => a && a.length ? Math.round(avg(a) * 100) + '%' : '―', any = Object.values(sk).some(a => a.length);
  $('oPlan').innerHTML = STAGE.map((g, i) => { const n = Math.max(0, Math.min(24, s.plan.d - i * 24)); return `<div><b>${i + 1}か月目 ${g.n}</b><strong class="num">${n}<small style="font-size:.55em"> / 24日</small></strong>${['1つの文から答えを見つける', '「それ」や2つの文をつなげて考える', '「〜ない」や途中の変化に気をつける'][i]}</div>`; }).join('');
  $('oSum').textContent = any ? 'つかむ → 問いを見る → 答える、の順に見ます。左から見て、最初に低くなるところが練習の入口です。' : 'まだ記録がありません。文章を1つ読み終えると、ここに様子が出ます。';
  $('oFlow').innerHTML = [['内容をつかむ', [...(sk.move || []), ...(sk.ord || [])], '絵を動かす・順番に並べる'], ['問いと証拠', [...(sk.type || []), ...(sk.ev || [])], '何を聞かれたか・どこに書いてあるか'], ['答え方', sk.ans, `形の間違い ${s.er.f}回・中身の間違い ${s.er.c}回・引っかけ ${s.er.t}回（累計）`]].map(([t, a, d]) => `<div><b>${t}</b><strong class="num">${pc(a)}</strong>${d}</div>`).join('');
  const weak = Object.keys(TIP).filter(k => sk[k] && sk[k].length >= 2 && avg(sk[k]) < .8).sort((a, b) => avg(sk[a]) - avg(sk[b])).slice(0, 3);
  $('oTips').innerHTML = (weak.length ? weak : ['move', 'type', 'ans']).map(k => `<div><b>${TIP[k][0]}</b><p>${TIP[k][1]}</p></div>`).join('') + (s.rd.self.length > 2 && s.rd.with.length > 2 ? `<div><b>自分で読む・聞きながら読む</b><p>できた割合は、自分で読むと${pc(s.rd.self)}、聞きながら読むと${pc(s.rd.with)}です。聞くほうがずっと高いときは、文字を読むこと自体に力を使っている可能性があります。</p></div>` : '');
  const k = Object.keys(KIND).filter(k => s.kd[k] && s.kd[k].length);
  $('oBars').innerHTML = k.length ? `<div class="bars">${k.map(x => { const p = Math.round(avg(s.kd[x]) * 100); return `<div><span>${KIND[x].w}</span><i><b style="width:${p}%"></b></i><span>${p}%（${s.kd[x].length}問）</span></div>`; }).join('')}</div>` : '<p>まだ記録がありません。</p>';
  $('swVoice').setAttribute('aria-checked', s.voice);
}
PENCIL.bind($('swPen'));
$('swVoice').onclick = () => { st().voice = !st().voice; ST.save(); rOuchi(); if (st().voice) ONE.say('こえで よみあげるよ'); };
const msg = t => $('bkMsg').textContent = t;
if (window.claude || location.protocol === 'file:' || /claude/.test(location.hostname)) $('bkFile').hidden = true;
$('bkCopy').onclick = async () => msg(await ONE.copyText(ST.backup()) ? 'コピーしました。メモなどに貼って残してください。' : 'コピーできませんでした。');
$('bkFile').onclick = () => { ONE.saveFile(`yomitori-hikae-${ONE.today()}.json`, ST.backup()); msg('「ファイル」に保存する画面を開きました。'); };
function clean() { // きろくが こわれて いても、ひらける ように する
  const s = st(), O = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, A = a => Array.isArray(a) ? a.map(x => x ? 1 : 0).slice(-10) : [], N = x => Number.isFinite(x) ? x : 0;
  s.st = Object.fromEntries(Object.entries(O(s.st)).filter(([k, r]) => SM[k] && r && Array.isArray(r.days)).map(([k, r]) => [k, {n: N(r.n), best: r.best ? 1 : 0, days: r.days.filter(Number.isFinite)}]));
  s.sk = Object.fromEntries(Object.keys(SKILL).map(k => [k, A(O(s.sk)[k])])); s.kd = Object.fromEntries(Object.keys(KIND).map(k => [k, A(O(s.kd)[k])]));
  s.er = {f: N(O(s.er).f), c: N(O(s.er).c), t: N(O(s.er).t)}; s.plan = {d: Math.max(0, Math.min(DAYS, N(O(s.plan).d) | 0)), last: N(O(s.plan).last)}; s.mon = [0, 1, 2].includes(s.mon) ? s.mon : 0; s.ex = N(s.ex);
  s.wear = Object.fromEntries(Object.entries(O(s.wear)).filter(([k, v]) => WEAR.some((w, i) => w.id === v && w.s === k && i < items()))); s.rd = {self: A(O(s.rd).self), with: A(O(s.rd).with)}; s.days = O(s.days); s.best = Object.fromEntries(TAC.map(([k]) => [k, N(O(s.best)[k])]));
  s.mis = (Array.isArray(s.mis) ? s.mis : []).filter(m => m && SM[m.id] && SM[m.id].q[m.q] && Number.isFinite(m.d));
  const e = s.sess; if (e && !(e.mode === 'week' ? WEEK[e.w] && Array.isArray(e.list) && e.list.length === 5 && e.list.every((x, i) => x && x.t === 'q' && x.q === 3 && x.id === WEEK[e.w][i]) && e.i >= 0 && e.i < 5 && Array.isArray(e.res) && e.res.every(r => r && SM[r.id] && SM[r.id].q[r.q]) : e.mode === 'story' && SM[e.id] && Array.isArray(e.list) && e.list.length === 6 && e.list.every((x, i) => x && x.t === ['read', 'move', 'q', 'q', 'q', 'ord'][i] && (x.t !== 'q' || x.q === i - 2)) && e.i >= 0 && e.i < 6 && Array.isArray(e.res) && e.res.every(r => r && SM[r.id] && SM[r.id].q[r.q]))) s.sess = null;
}
$('bkLoad').onclick = () => { try { ST.restore($('bkText').value.trim()); clean(); ST.save(); rOuchi(); msg('元に戻しました。'); } catch (e) { msg('戻せませんでした：ひかえの形が正しくありません'); } };
$('rs').onclick = () => { $('rs2').hidden = false; };
$('rs2').onclick = () => { ST.reset(); $('rs2').hidden = true; rOuchi(); msg('記録を消しました。'); };
clean(); route();
}
