{
const $ = id => document.getElementById(id), esc = ONE.esc, NS = 'http://www.w3.org/2000/svg';
const SUBJ = {m: {n: 'さんすう', c: '#2b67b8'}, k: {n: 'こくご', c: '#c43f69'}, s: {n: 'せいかつ', c: '#2f7d50'}};
const COL = ['#ee7a2f', '#d94f78', '#2f72c4', '#3a8a5c', '#0c857b'];
const GOAL = 30, reco = makeReco(JSON.parse($('model').textContent));
const dayNo = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const ST = ONE.store('ichinen-fukushu', {v: 1, un: {}, mis: [], days: {}, road: 0, roadDay: 0, tests: [], voice: true, num: 10, inp: innerWidth < 700 ? 'keys' : 'pen', adj: 0, sess: null, su: 'm'});
const st = () => ST.data;
ONE.setVoice(() => st().voice);
const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/□/g, 'しかく').replace(/？に/g, 'はてなに').replace(/\s+/g, ' ');
const un = id => st().un[id] || (st().un[id] = {n: 0, r: [], days: [], iv: 0, due: 0});
const acc = u => u.r.length ? u.r.reduce((a, b) => a + b, 0) / u.r.length : 0;
const stars = id => { const u = st().un[id]; if (!u || u.n < 3) return 0; if (u.r.length < 5 || acc(u) < .8) return 1; return u.days.length >= 3 ? 3 : 2; };
const level = id => { const u = un(id), a = st().adj || 0; let l = u.n >= 8 && acc(u) >= .8 ? 3 : u.n >= 3 && acc(u) >= .6 ? 2 : 1; return Math.max(1, Math.min(3, l + a)); };
const same = (x, y) => x.u === y.u && x.a.join() === y.a.join();
const make = q => UM[q.u].mk(q.a);
function gen(id, avoid, l) { let q, g = 0; do q = {u: id, a: UM[id].gen(l || level(id))}; while (avoid.some(x => same(x, q)) && g++ < 25); return q; }
const starSvg = f => `<svg class="${f ? 'f' : ''}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6l13 27 30 4-22 21 5 30-26-14-26 14 5-30L7 37l30-4z"/></svg>`;
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/></svg>';

// ================= なにを だすか =================
// たんげんごとに「つぎに だす 日」を のばして いく（1→2→4→7→14日）。まちがえた もんだいは べつに ためる。
function priority(u) {
  const d = st().un[u.id];
  if (!d || !d.n) return 6 - u.i * .02 + Math.random() * .6;
  return Math.max(-2, Math.min(4, (dayNo() - d.due) / Math.max(1, d.iv))) + (1 - acc(d)) * 3 + (d.n < 5 ? 1.5 : 0) + Math.random() * .8;
}
function todayList(n) {
  const due = shuf(st().mis.filter(m => m.d <= dayNo())).slice(0, Math.round(n * .3)).map(({u, a}) => ({u, a})), out = [...due];
  const quota = n <= 5 ? {m: 2, k: 2, s: 1} : n <= 10 ? {m: 5, k: 4, s: 1} : {m: 7, k: 6, s: 2};
  for (const s of ['m', 'k', 's']) {
    const us = U.filter(u => u.s === s).map(u => [priority(u), u]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    let need = quota[s] - out.filter(q => UM[q.u].s === s).length, i = 0;
    while (need-- > 0) out.push(gen(us[i++ % us.length].id, out));
  }
  return mix(out.slice(0, n), true);
}
// おなじ きょうかが つづかない ように まぜる。はじめは とくいな もんだいから。
function mix(list, easy) {
  let best = list, bs = 1e9;
  for (let t = 0; t < 40; t++) { const a = shuf(list); let c = 0; for (let i = 1; i < a.length; i++) c += (UM[a[i].u].s === UM[a[i - 1].u].s ? 1 : 0) + (a[i].u === a[i - 1].u ? 3 : 0); if (c < bs) { bs = c; best = a; } }
  if (easy) { const k = best.reduce((b, q, i) => { const v = acc(un(q.u)) * (un(q.u).n > 2 ? 1 : .5); return v > b[0] ? [v, i] : b; }, [0, 0])[1]; [best[0], best[k]] = [best[k], best[0]]; }
  return best;
}
const TESTS = {all: {n: 'まとめテスト', c: 25, p: 4, q: {m: 13, k: 9, s: 3}}, m: {n: 'さんすう テスト', c: 20, p: 5, q: {m: 20}}, k: {n: 'こくご テスト', c: 20, p: 5, q: {k: 20}}};
function testList(k) {
  const out = [];
  for (const [s, n] of Object.entries(TESTS[k].q)) { let bag = []; for (let i = 0; i < n; i++) { if (!bag.length) bag = shuf(U.filter(u => u.s === s)); out.push(gen(bag.pop().id, out, R(2, 3))); } }
  return k === 'all' ? mix(out) : out;
}

// ================= がめんの きりかえ =================
const VIEWS = ['home', 'erabu', 'test', 'seal', 'ouchi'];
function route() {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  VIEWS.forEach(x => $('v-' + x).hidden = x !== v);
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === v || (v === 'ouchi' && b.dataset.go === 'seal')));
  ({home: rHome, erabu: rErabu, test: rTest, seal: rSeal, ouchi: rOuchi})[v]();
  scrollTo(0, 0);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { if (location.hash === '#' + b.dataset.go) route(); else location.hash = b.dataset.go; } });
addEventListener('hashchange', route);

function rHome() {
  const s = st(), d = s.days[ONE.today()], did = s.roadDay === dayNo(), due = s.mis.filter(m => m.d <= dayNo()).length;
  $('hiMas').innerHTML = ONE.mascot('bag', did ? 'yay' : 'hi');
  $('hiSay').textContent = s.sess ? 'つづきから できるよ！' : did ? 'きょうの 1ぽ、すすんだね！' : s.road ? 'きょうも 1ぽ すすもう！' : '1ねんせいで ならった ことを たしかめよう！';
  $('ctaT').textContent = s.sess ? 'つづきから' : did ? 'もう 1かい やる' : `きょうの ${s.num}もん`;
  $('ctaS').textContent = s.sess ? `あと ${s.sess.list.length - s.sess.i}もん` : 'さんすう・こくご・せいかつを まぜて だすよ';
  $('ctaN').hidden = !!s.sess;
  $('misB').hidden = !due; $('misB').textContent = due;
  $('misT').textContent = due ? `${due}もん あるよ` : s.mis.length ? 'つぎは また こんど' : 'いまは ないよ';
  $('roadN').textContent = s.road >= GOAL ? 'ゴール！ 2ねんせいの じゅんびが できたね' : `あと ${GOAL - s.road}ぽ`;
  $('road').innerHTML = times(GOAL, i => i < s.road ? `<i class="on">${ONE.sticker(i, COL[i % 5])}<span>${i + 1}</span></i>` : `<i class="${i === s.road ? 'now' : ''} ${i === GOAL - 1 ? 'goal' : ''}">${i === GOAL - 1 ? '2ねん<br>せい' : i + 1}</i>`);
  $('dayBox').textContent = d ? `きょうは ${d.n}もん とりくんだよ。` : '1にちに 1ぽ すすむよ。';
}
$('cta').onclick = () => { if (st().sess) return resume(); start('today', todayList(st().num)); };
$('goMis').onclick = () => { const l = st().mis.filter(m => m.d <= dayNo()); if (l.length) start('mis', mix(shuf(l).slice(0, 10).map(({u, a}) => ({u, a})))); else { $('misT').textContent = st().mis.length ? 'わすれたころに また だすね' : 'まちがいは いま ないよ'; } };

function rErabu() {
  const s = st().su; document.documentElement.style.setProperty('--k', SUBJ[s].c);
  $('sTabs').innerHTML = Object.entries(SUBJ).map(([k, v]) => `<button class="chip" data-s="${k}" style="--k:${v.c}" aria-pressed="${k === s}">${v.n}</button>`).join('');
  $('ug').innerHTML = U.filter(u => u.s === s).map(u => `<button class="unit" data-u="${u.id}"><b>${esc(u.n)}</b><span>${esc(u.w)}</span><div class="stars" role="img" aria-label="ほし ${stars(u.id)}こ">${[1, 2, 3].map(i => starSvg(stars(u.id) >= i)).join('')}</div></button>`).join('');
}
$('sTabs').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { st().su = b.dataset.s; ST.save(); rErabu(); } };
$('ug').onclick = e => { const b = e.target.closest('[data-u]'); if (b) unitStart(b.dataset.u); };
function unitStart(id) { const l = []; for (let i = 0; i < 5; i++) l.push(gen(id, l)); start('unit', l, id); }

function rTest() {
  const h = st().tests.slice(-6).reverse();
  $('tHist').innerHTML = h.length ? h.map(t => { const d = new Date(t.at); return `<li><div class="m">${ONE.sticker(t.at, COL[0])}</div><div>${TESTS[t.k].n}　${t.s}てん<small>${d.getMonth() + 1}がつ ${d.getDate()}にち</small></div></li>`; }).join('') : '<li style="grid-template-columns:1fr">まだ テストを して いないよ</li>';
}
document.querySelectorAll('[data-test]').forEach(b => b.onclick = () => start('test', testList(b.dataset.test), b.dataset.test));

function rSeal() {
  const days = st().days, now = new Date(), s0 = new Date(now); s0.setDate(now.getDate() - now.getDay() - 21);
  let h = ['にち', 'げつ', 'か', 'すい', 'もく', 'きん', 'ど'].map(w => `<div class="wd">${w}</div>`).join('');
  for (let i = 0; i < 28; i++) { const d = new Date(s0); d.setDate(s0.getDate() + i); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, on = days[k]; h += `<div class="${on ? 'on' : ''} ${k === ONE.today() ? 'td' : ''}">${on ? ONE.sticker(i, COL[i % 5]) : ''}<span>${d.getDate()}</span></div>`; }
  $('cal').innerHTML = h;
  const got = U.filter(u => stars(u.id) >= 2).length;
  $('stN').textContent = `ほしが 2こに なった たんげんの シールが もらえるよ。 いま ${got}まい。`;
  $('stk').innerHTML = U.map((u, i) => `<div>${stars(u.id) >= 2 ? ONE.sticker(i, SUBJ[u.s].c) : '<i></i>'}${esc(u.n)}</div>`).join('');
}

// ================= もんだい =================
let S = null, Q = null, T = 0, busy = false, helped = false;
function start(mode, list, key) { S = {mode, key: key || null, list, i: 0, res: [], base: list.length, day: dayNo()}; if (mode !== 'test') st().sess = S; ST.save(); openQ(); }
function resume() { S = st().sess; if (!S || !S.list[S.i]) { st().sess = null; ST.save(); return rHome(); } openQ(); }
let opened = 0; // つづけて タップしても、つぎの もんだいに こたえて しまわない ように
$('ans').addEventListener('click', e => { if (performance.now() - opened < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
const isTest = () => S.mode === 'test';
function openQ() {
  $('qz').hidden = false; $('fin').hidden = true; document.body.style.overflow = 'hidden';
  const q = S.list[S.i], u = UM[q.u]; Q = make(q); T = 0; busy = false; helped = false; stopAnim();
  document.documentElement.style.setProperty('--k', SUBJ[u.s].c);
  $('pips').innerHTML = S.list.length > 16 ? `<b class="num" style="font-size:20px;white-space:nowrap">${S.i + 1} / ${S.list.length}</b><div class="pbar" style="max-width:none"><i style="width:${S.i / S.list.length * 100}%"></i></div>` : S.list.map((_, i) => `<i class="${i < S.res.length ? (isTest() ? 't' : 'g' + S.res[i].g) : ''} ${i === S.i ? 'cur' : ''}"></i>`).join('');
  $('pips').setAttribute('aria-label', `${S.i + 1}もんめ、ぜんぶで ${S.list.length}もん`);
  $('sheet').hidden = true;
  $('qtag').textContent = `${SUBJ[u.s].n}　${u.n}`;
  $('qask').textContent = Q.p; $('qsub').textContent = Q.sub || ''; $('qsub').hidden = !Q.sub;
  $('qvis').innerHTML = Q.x || ''; $('hint').hidden = true; $('hint').innerHTML = '';
  const A = $('ans'); A.innerHTML = ''; ({c: aChoice, n: aNum, p: aPick, o: aOrder, w: aWrite, k: aClock})[Q.t](A);
  $('helpB').hidden = isTest(); $('helpB').textContent = Q.t === 'w' ? 'おてほんを みる' : 'ヒントを みる';
  bud(S.i >= S.base ? 'point' : S.i ? 'stand' : 'hi', isTest() ? 'さいごに まとめて まるつけ するよ' : S.i >= S.base ? 'さっきの もんだいに もういちど ちょうせん！' : S.i ? pick(['じっくり かんがえよう', 'もんだいを よく よもう', 'ゆっくりで いいよ']) : 'わからない ときは ヒントを みてね');
  $('qscroll').scrollTop = 0; opened = performance.now(); speak();
}
const speak = () => ONE.say(strip(Q.say || Q.p) + (Q.sub ? '。' + Q.sub : ''));
$('spk').onclick = () => { const v = st().voice; st().voice = true; speak(); st().voice = v; };
function bud(pose, t, bad) { $('budM').innerHTML = ONE.mascot('bag', pose); const m = $('budM').firstChild; if (pose === 'yay') m.classList.add('jump'); if (pose === 'oops') m.classList.add('shake'); $('budB').textContent = t; $('budB').classList.toggle('bad', !!bad); }
$('helpB').onclick = () => { if (busy) return; helped = true; hint('ヒントを よんで、もういちど かんがえよう'); };
function hint(msg) {
  $('helpB').hidden = true;
  if (Q.t === 'w') { showTrace(); bud('point', 'うすい せんを なぞって みよう'); ONE.say('うすい せんを なぞって みよう'); return; }
  const h = Q.h || ['もんだいを もういちど ゆっくり よもう。', ''];
  $('hint').innerHTML = `<p>${esc(h[0])}</p>${h[1] || ''}`; $('hint').hidden = false;
  if (Q.mark !== undefined) document.querySelector(`[data-p="${Q.mark}"]`)?.classList.add('hot');
  bud('point', msg); ONE.say(msg + '。' + h[0]); $('hint').scrollIntoView({block: 'nearest', behavior: 'smooth'});
}
// こたえあわせ。ok=せいかい / mine=かいた こたえ / last=やりなおしの できない とき
function answer(ok, mine, last) {
  if (busy) return;
  if (isTest()) { busy = true; S.res.push({g: ok ? 2 : 0, mine: mine || ''}); return next(); }
  if (ok) return close(T || helped ? 1 : 2);
  T++;
  if (T >= 2 || last) return close(0);
  hint(pick(['おしい！ もういちど かんがえよう', 'もう すこし！ ヒントを みて みよう', 'だいじょうぶ。 いっしょに かんがえよう']));
  bud('oops', 'おしい！ ヒントを みて もういちど');
}
const right = q => q.done || (q.eq ? `<span class="num">${q.eq}</span>` : '') + (q.end ? ` ${esc(q.end)}` : '') || (q.t === 'c' ? (() => { const o = q.c.find(o => o.ok); return /<(div|svg)/.test(o.h) ? `こたえは ${o.h}` : `こたえは 「${o.h}」`; })() : q.t === 'n' ? `こたえは <span class="num">${q.ans}</span>` : q.t === 'w' ? `こたえは <em class="kt">${DATA[q.g[0]][q.g[1]].c}</em>` : q.t === 'k' ? `こたえは ${timeT(...q.ans)}` : '');
const GOOD = ['じぶんの ちからで かんがえたね！', 'よく みて こたえられたね！', 'おちついて できたね！', 'その かんがえかた、いいね！', 'さいごまで よく よんだね！'];
const HELP = ['ヒントを つかって できたね！', 'あきらめずに かんがえたね！', 'もういちど やって わかったね！'];
function close(g) {
  $('helpB').hidden = true; busy = true; const q = S.list[S.i], again = S.i >= S.base;
  S.res.push({g}); log(q, g, again);
  $('ans').querySelectorAll('button').forEach(b => { b.disabled = true; if (b.dataset.ok === '1') b.classList.add('yes'); });
  if (Q.mark !== undefined) document.querySelector(`[data-p="${Q.mark}"]`)?.classList.add('hot');
  if (Q.t === 'w' && g === 0) showTrace(true);
  const msg = g === 2 ? pick(GOOD) : g === 1 ? pick(HELP) : 'いっしょに たしかめよう';
  bud(g ? 'yay' : 'point', g === 2 ? 'せいかい！' : g === 1 ? 'できたね！' : 'こたえを よんで みよう');
  const sh = $('sheet'); sh.className = 'sheetb' + (g ? '' : ' see');
  sh.innerHTML = `<div><div class="mark pop">${g ? ONE.hanamaru() : ONE.mascot('bag', 'point')}</div><div><h3>${msg}</h3><div class="why">${right(Q)}${g ? '' : (Q.y || (Q.h && Q.h[1]) || '')}</div></div><button class="go" id="nx">つぎへ ▶</button></div>`;
  sh.hidden = false; $('nx').onclick = next; $('nx').focus({preventScroll: true});
  ONE.say(msg);
}
function log(q, g, again) {
  const s = st(), d = dayNo(), t = ONE.today(), day = s.days[t] || (s.days[t] = {n: 0, ok: 0});
  day.n++; if (g === 2) day.ok++;
  if (again) { ST.save(); return; }
  const u = un(q.u); u.n++; u.r.push(g === 2 ? 1 : 0); u.r = u.r.slice(-10);
  if (g === 2) { if (!u.days.includes(d)) { u.days = [...u.days, d].slice(-5); u.iv = {0: 1, 1: 2, 2: 4, 4: 7, 7: 14, 14: 14}[u.iv] || 1; } } else u.iv = 1;
  u.due = d + u.iv;
  const k = s.mis.findIndex(m => same(m, q));
  if (g < 2) { if (k >= 0) s.mis[k] = {...s.mis[k], b: 0, d}; else s.mis.push({u: q.u, a: q.a, b: 0, d}); s.mis = s.mis.slice(-120); }
  else if (k >= 0 && s.mis[k].d <= d) { if (s.mis[k].b >= 1) s.mis.splice(k, 1); else s.mis[k] = {...s.mis[k], b: 1, d: d + 2}; }
  ST.save();
}
function next() {
  S.i++;
  if (S.i === S.base && !isTest()) S.res.slice(0, S.base).map((r, i) => r.g < 2 ? S.list[i] : null).filter(Boolean).slice(0, 3).forEach(q => S.list.push(q));
  if (S.i >= S.list.length) return finish();
  if (!isTest()) { st().sess = S; ST.save(); }
  openQ();
}
$('quit').onclick = () => { stopAnim(); try { speechSynthesis.cancel(); } catch (e) {} if (isTest()) { $('ask').hidden = false; return; } closeAll(); };
$('askNo').onclick = () => $('ask').hidden = true;
$('askYes').onclick = () => { $('ask').hidden = true; closeAll(); };
function closeAll() { $('qz').hidden = true; $('fin').hidden = true; document.body.style.overflow = ''; route(); }

// ----- えらぶ -----
function aChoice(A) {
  const n = Q.c.length, pics = Q.wide;
  A.innerHTML = `<div class="opts ${Q.kt ? 'kt' : ''} ${Q.long ? 'long' : pics && n === 3 ? 'c3w' : n === 2 || n === 4 ? 'c' + n : ''}">${Q.c.map((o, i) => `<button class="opt" data-i="${i}" data-ok="${isTest() ? '' : o.ok ? 1 : 0}">${o.h}</button>`).join('')}</div>`;
  A.firstChild.onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled || busy) return; const o = Q.c[+b.dataset.i]; if (!o.ok && !isTest()) { b.classList.add('no'); b.disabled = true; } answer(o.ok, strip(o.h).trim() || 'べつの え', n === 2); };
}
// ----- すうじ（てがき・ボタン） -----
let pad = null;
function aNum(A) {
  const pen = st().inp === 'pen', mx = Q.ans >= 100 || /ookii/.test(S.list[S.i].u) ? 3 : 2; let val = '';
  A.innerHTML = pen ? `<div class="padbox"><canvas id="pad" aria-label="すうじを かく ところ"></canvas><div class="readrow"><button class="btn" id="nc">けす</button><span class="read">よみとり<b id="nv">？</b></span></div><button class="go k" id="nk">これで こたえる</button></div><button class="swap" id="sw">ボタンで こたえる</button>`
    : `<div class="readrow"><span class="read">こたえ<b id="nv">？</b></span><button class="btn" id="nc">けす</button></div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div><button class="go k" id="nk">これで こたえる</button><button class="swap" id="sw">てがきで こたえる</button>`;
  const show = () => { $('nv').textContent = val || '？'; $('nk').disabled = !val; }; show();
  if (pen) { pad = makePad($('pad'), () => { const r = reco.read(pad.strokes, mx); val = r ? String(+r.text) : ''; show(); }); $('nc').onclick = () => { pad.clear(); val = ''; show(); }; }
  else { A.querySelector('.keys').onclick = e => { const b = e.target.closest('[data-k]'); if (b && !busy && val.length < 3) { val = String(+(val + b.dataset.k)); show(); } }; $('nc').onclick = () => { val = ''; show(); }; }
  $('nk').onclick = () => { if (!val || busy) return; const v = val, ok = +v === Q.ans; if (!ok && !isTest()) { val = ''; if (pen) pad.clear(); show(); } answer(ok, v); };
  $('sw').onclick = () => { if (busy) return; st().inp = pen ? 'keys' : 'pen'; ST.save(); A.innerHTML = ''; aNum(A); };
}
function makePad(cv, onUp) {
  const ctx = cv.getContext('2d'); let strokes = [], cur = null, id = null, type = '', W = 0, H = 0;
  const line = s => { ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); s.forEach(p => ctx.lineTo(p[0], p[1])); if (s.length === 1) ctx.lineTo(s[0][0] + .1, s[0][1]); ctx.stroke(); };
  function draw() { ctx.clearRect(0, 0, W, H); ctx.strokeStyle = '#d9cfbf'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(W / 2, 12); ctx.lineTo(W / 2, H - 12); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = '#2c2734'; ctx.lineWidth = Math.max(6, H * .045); ctx.lineCap = ctx.lineJoin = 'round'; strokes.forEach(line); }
  function size() { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; if (!r.width) return; W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); draw(); }
  const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { if (PENCIL.reject(e)) return; if (e.pointerType === 'pen' && id !== null && type !== 'pen') { strokes.pop(); id = null; } if (id !== null || busy) return; e.preventDefault(); id = e.pointerId; type = e.pointerType; try { cv.setPointerCapture(id); } catch (_) {} cur = [pt(e)]; strokes.push(cur); draw(); });
  cv.addEventListener('pointermove', e => { if (e.pointerId !== id) return; e.preventDefault(); const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (ev.length ? ev : [e]).forEach(x => cur.push(pt(x))); draw(); });
  const up = e => { if (e.pointerId !== id) return; id = null; cur = null; onUp(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('touchmove', e => e.preventDefault(), {passive: false}); cv.addEventListener('touchstart', e => e.preventDefault(), {passive: false});
  const ro = new ResizeObserver(size); ro.observe(cv);
  return {get strokes() { return strokes; }, clear() { strokes = []; cur = null; id = null; draw(); }};
}
// ----- なんばんめ -----
function aPick(A) {
  let sel = new Set();
  $('qvis').innerHTML = `<div class="picks"><b>まえ</b><div>${Q.items.map((h, i) => `<button data-i="${i}" aria-pressed="false" aria-label="${i + 1}こめ">${h}</button>`).join('')}</div><b>うしろ</b></div>`;
  A.innerHTML = '<button class="go k" id="pk" disabled>これで こたえる</button>';
  const bs = [...$('qvis').querySelectorAll('button')], show = () => { bs.forEach((b, i) => b.setAttribute('aria-pressed', sel.has(i))); $('pk').disabled = !sel.size; };
  $('qvis').onclick = e => { const b = e.target.closest('.picks button'); if (!b || busy) return; const i = +b.dataset.i; if (Q.many) sel.has(i) ? sel.delete(i) : sel.add(i); else sel = new Set([i]); show(); };
  $('pk').onclick = () => { const ok = sel.size === Q.ans.length && Q.ans.every(i => sel.has(i)); if (!ok && !isTest()) { if (T + 1 >= 2) sel = new Set(Q.ans); else sel = new Set(); show(); } answer(ok, 'えらんだ え'); };
}
// ----- ならべる -----
function aOrder(A) {
  let put = [];
  A.innerHTML = `<div class="slots" id="sl"></div><div class="tiles" id="tl"></div><div class="two"><button class="btn" id="oz">やりなおす</button><button class="go k" id="ok" disabled>これで こたえる</button></div>`;
  const tile = (t, i) => `<button class="tl ${Q.kt ? 'kt' : ''} ${Q.pic ? 'pc' : ''}" data-i="${i}">${t.h}</button>`;
  const show = () => { $('sl').innerHTML = put.map(i => tile(Q.tiles[i], i)).join('') || '<span class="sub">じゅんばんに タップしてね</span>'; $('tl').innerHTML = Q.tiles.map((t, i) => put.includes(i) ? '' : tile(t, i)).join(''); $('ok').disabled = put.length < Q.tiles.length; };
  show();
  $('tl').onclick = e => { const b = e.target.closest('.tl'); if (b && !busy) { put.push(+b.dataset.i); show(); } };
  $('sl').onclick = e => { const b = e.target.closest('.tl'); if (b && !busy) { put = put.filter(i => i !== +b.dataset.i); show(); } };
  $('oz').onclick = () => { if (!busy) { put = []; show(); } };
  $('ok').onclick = () => { const k = put.map(i => Q.tiles[i].v).join(''), ok = Q.oks.includes(k), m = put.map(i => strip(Q.tiles[i].h).trim()).join(' '); if (!ok && !isTest()) { put = T + 1 >= 2 ? [...Q.oks[0]].map(v => Q.tiles.findIndex(t => t.v === +v)) : []; show(); } answer(ok, m); };
}
// ----- とけいの はり -----
function aClock(A) {
  let h = 12, m = 0;
  A.innerHTML = `<div style="display:grid;justify-items:center;gap:10px">${clock(h, m, 'ck')}<p class="sub">はりを ゆびで まわそう</p></div><div class="two" style="grid-template-columns:1fr 1fr"><button class="btn" id="ch">みじかい はりを すすめる</button><button class="btn" id="cm">ながい はりを すすめる</button></div><button class="go k" id="ck2">これで こたえる</button>`;
  const c = $('ck'), show = () => { c.querySelector('.hh').setAttribute('transform', `rotate(${(h % 12) * 30 + m / 2} 100 100)`); c.querySelector('.mh').setAttribute('transform', `rotate(${m * 6} 100 100)`); };
  const pol = e => { const r = c.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; return [(Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, Math.hypot(x, y) / r.width * 200]; };
  const gap = (a, b) => Math.abs((a - b + 540) % 360 - 180); let drag = null, pid = null, type = '';
  c.addEventListener('pointerdown', e => { if (busy || PENCIL.palm(e) || (drag && !(e.pointerType === 'pen' && type !== 'pen'))) return; pid = e.pointerId; type = e.pointerType; const [a, r] = pol(e), dh = gap(a, (h % 12) * 30 + m / 2), dm = gap(a, m * 6); drag = r > 56 ? 'm' : Math.abs(dh - dm) < 14 ? (r > 44 ? 'm' : 'h') : dh < dm ? 'h' : 'm'; try { c.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
  c.addEventListener('pointermove', e => { if (!drag || busy || e.pointerId !== pid) return; const [a] = pol(e); if (drag === 'm') { const n = Math.round(a / 30) % 12 * 5; if (n !== m) { if (m >= 45 && n <= 10) h = h % 12 + 1; if (m <= 10 && n >= 45) h = (h + 10) % 12 + 1; m = n; } } else h = (Math.round((a - m / 2) / 30) + 24) % 12 || 12; show(); });
  const off = e => { if (e.pointerId === pid) drag = null; }; c.addEventListener('pointerup', off); c.addEventListener('pointercancel', off); c.addEventListener('touchmove', e => e.preventDefault(), {passive: false});
  $('ch').onclick = () => { if (!busy) { h = h % 12 + 1; show(); } }; $('cm').onclick = () => { if (!busy) { m = (m + 5) % 60; if (!m) h = h % 12 + 1; show(); } };
  $('ck2').onclick = () => { const ok = h % 12 === Q.ans[0] % 12 && m === Q.ans[1], t = timeT(h, m); answer(ok, t); };
}
// ----- じを かく（書き順も みる） -----
const N = 32, cache = {};
let anim = 0, W = null; const stopAnim = () => anim++;
const strokesOf = e => cache[e.c] || (cache[e.c] = e.d.map(d => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); $('meas').appendChild(p); const L = p.getTotalLength(), pts = Array.from({length: N}, (_, i) => { const q = p.getPointAtLength(L * i / (N - 1)); return [q.x, q.y]; }); p.remove(); return {pts, rev: pts.slice().reverse(), L}; }));
const plen = a => { let s = 0; for (let i = 1; i < a.length; i++) s += Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]); return s; };
function resample(a, n) { const L = plen(a); if (!L) return Array.from({length: n}, () => a[0]); const out = [a[0]], step = L / (n - 1); let ac = 0, i = 1, pv = a[0]; while (out.length < n - 1 && i < a.length) { const c = a[i], d = Math.hypot(c[0] - pv[0], c[1] - pv[1]); if (ac + d >= step && d > 0) { const t = (step - ac) / d, q = [pv[0] + t * (c[0] - pv[0]), pv[1] + t * (c[1] - pv[1])]; out.push(q); pv = q; ac = 0; } else { ac += d; pv = c; i++; } } while (out.length < n) out.push(a[a.length - 1]); return out; }
const md = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]); return s / a.length; };
function grade(E, user) {
  const S0 = strokesOf(E), n = S0.length, m = user.length; if (m !== n) return {ok: false, n, m, why: m < n ? 'せんの かずが たりないよ' : 'せんの かずが おおいよ'};
  const U0 = user.map(a => resample(a, N)), bb = l => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; l.forEach(s => s.forEach(([x, y]) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); })); return {w: c - a, h: d - b, x: (a + c) / 2, y: (b + d) / 2}; };
  const e = bb(S0.map(s => s.pts)), u = bb(U0), em = Math.max(e.w, e.h), um = Math.max(u.w, u.h), sc = um > 4 ? Math.min(2.6, Math.max(.45, em / um)) : 1;
  const V = U0.map(a => a.map(([x, y]) => [e.x + (x - u.x) * sc, e.y + (y - u.y) * sc]));
  const cost = V.map(v => S0.map(s => { const f = md(v, s.pts), r = md(v, s.rev); return {f, r, v: Math.min(f, r)}; }));
  const full = 1 << n, dp = new Float64Array(full).fill(Infinity), fr = new Int8Array(full); dp[0] = 0; const pc = x => { let c = 0; for (; x; x &= x - 1) c++; return c; };
  for (let k = 0; k < full; k++) { if (dp[k] === Infinity) continue; const i = pc(k); if (i >= n) continue; for (let j = 0; j < n; j++) if (!(k >> j & 1)) { const q = k | 1 << j, v = dp[k] + cost[i][j].v; if (v < dp[q]) { dp[q] = v; fr[q] = j; } } }
  const as = []; let k = full - 1; for (let i = n - 1; i >= 0; i--) { as[i] = fr[k]; k &= ~(1 << as[i]); }
  const tol = j => Math.min(28, Math.max(18, 14 + .13 * S0[j].L));
  if (as.some((j, i) => cost[i][j].v > tol(j))) return {ok: false, why: 'かたちが すこし ちがうみたい'};
  const o = as.findIndex((j, i) => j !== i); if (o >= 0) return {ok: false, order: true, why: `じは かけたよ！ ${o + 1}ばんめに かく せんを たしかめよう`};
  const r = as.findIndex((j, i) => S0[j].L > 12 && cost[i][j].r < cost[i][j].f * .7); if (r >= 0) return {ok: false, order: true, why: `じは かけたよ！ ${r + 1}ばんめの せんの むきを たしかめよう`};
  return {ok: true};
}
function aWrite(A) {
  const E = DATA[Q.g[0]][Q.g[1]]; let ss = [];
  A.innerHTML = `<div class="board"><svg viewBox="0 0 109 109"><path d="M54.500 3V106M3 54.500H106" stroke="#dccfb8" stroke-width=".7" stroke-dasharray="2.500 2.500"/><g id="tr" fill="none" stroke="#2c2734" stroke-opacity=".17" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"></g></svg><canvas id="ink"></canvas><svg class="fx" id="fx" viewBox="0 0 109 109"></svg></div><div class="two" style="grid-template-columns:auto auto minmax(0,1fr)"><button class="btn" id="wc">けす</button><button class="btn" id="wu">ひとつ もどす</button><button class="go k" id="wk" disabled>できた</button></div>`;
  const cv = $('ink'), ctx = cv.getContext('2d'); let live = null, id = null, type = '';
  const line = a => { ctx.beginPath(); ctx.moveTo(a[0][0], a[0][1]); a.forEach(p => ctx.lineTo(p[0], p[1])); ctx.stroke(); };
  const draw = () => { const s = cv.width / 109; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(s, 0, 0, s, 0, 0); ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 5.4; ctx.lineCap = ctx.lineJoin = 'round'; ss.forEach(line); if (live) line(live); $('wk') && ($('wk').disabled = !ss.length || busy); };
  const size = () => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; if (!r.width) return; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); draw(); };
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 109, (e.clientY - r.top) / r.height * 109]; };
  cv.addEventListener('pointerdown', e => { if (PENCIL.reject(e)) return; if (e.pointerType === 'pen' && id !== null && type !== 'pen') { live = null; id = null; } if (id !== null || busy) return; e.preventDefault(); id = e.pointerId; type = e.pointerType; try { cv.setPointerCapture(id); } catch (_) {} live = [pt(e)]; draw(); });
  cv.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (ev.length ? ev : [e]).forEach(x => live.push(pt(x))); draw(); });
  const up = e => { if (e.pointerId !== id) return; id = null; if (plen(live) > 1.5) ss.push(live); live = null; draw(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('touchmove', e => e.preventDefault(), {passive: false}); cv.addEventListener('touchstart', e => e.preventDefault(), {passive: false});
  const ro = new ResizeObserver(size); ro.observe(cv);
  W = {E, clear() { ss = []; draw(); }};
  $('wc').onclick = () => { if (!busy) W.clear(); }; $('wu').onclick = () => { if (!busy) { ss.pop(); draw(); } };
  $('wk').onclick = () => { if (busy || !ss.length) return; const g = grade(E, ss); if (isTest()) return answer(g.ok, g.ok ? '' : g.why); if (!g.ok) { const w = g.why; answer(false); if (!busy) { bud('oops', w); ONE.say(w); setTimeout(() => W.clear(), 900); } else bud('point', w); } else answer(true); };
}
function showTrace(slow) { if (!W) return; $('tr').innerHTML = W.E.d.map(d => `<path d="${d}"/>`).join(''); play($('fx'), W.E, slow ? 520 : 420); }
function play(fx, E, per) {
  const tok = ++anim; fx.innerHTML = ''; let i = 0; const red = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = () => { if (tok !== anim || !fx.isConnected) return; if (i >= E.d.length) return setTimeout(() => { if (tok === anim) fx.innerHTML = ''; }, 900);
    const p = document.createElementNS(NS, 'path'); for (const [k, v] of Object.entries({d: E.d[i++], fill: 'none', stroke: '#e0412f', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'})) p.setAttribute(k, v); fx.appendChild(p);
    if (red) return setTimeout(step, 300); const L = p.getTotalLength(), t0 = performance.now(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    const f = t => { if (tok !== anim) return; const k = Math.min(1, Math.max(0, (t - t0) / per)); p.style.strokeDashoffset = L * (1 - k); k < 1 ? requestAnimationFrame(f) : setTimeout(step, 110); }; requestAnimationFrame(f); };
  setTimeout(step, 250);
}

// ================= おわり =================
const qText = q => { const m = make(q), t = m.x && /class="(big|line|series)/.test(m.x) && !(/class="big/.test(m.x) && m.x.includes('□')) ? '　' + m.x : ''; return strip((m.p === 'けいさんを しよう' ? '' : m.p) + t).trim().replace(/しかく/g, '□'); };
function finish() {
  const s = st(), test = isTest(), r = S.res.slice(0, S.base), al = r.filter(x => x.g === 2).length, hp = r.filter(x => x.g === 1).length;
  let stepped = false, pts = 0;
  if (test) { const t = TESTS[S.key]; pts = al * t.p; S.list.forEach((q, i) => log(q, S.res[i].g, false)); s.tests = [...s.tests, {k: S.key, s: pts, at: Date.now()}].slice(-40); }
  else { s.sess = null; if (S.mode === 'today' && s.roadDay !== dayNo() && s.road < GOAL) { s.road++; s.roadDay = dayNo(); stepped = true; } }
  ST.save(); $('qz').hidden = true; $('fin').hidden = false; $('fin').scrollTop = 0;
  const all = al === S.base;
  $('fMas').innerHTML = ONE.mascot('bag', 'yay');
  $('fHead').innerHTML = test ? `<span class="grade">${TESTS[S.key].n}</span><div class="score num">${pts}<small> てん</small></div><p style="font-weight:800">${S.base}もん、さいごまで よく がんばったね！</p>`
    : `<span class="grade">${S.mode === 'unit' ? esc(UM[S.key].n) : S.mode === 'mis' ? 'なおし' : 'きょうの もんだい'}</span><h1 style="font-size:clamp(28px,5vw,44px)">さいごまで できたね！</h1><p style="font-weight:800;margin-top:6px">じぶんの ちからで <span class="num" style="font-size:30px;color:var(--ct)">${al}</span>もん${hp ? `、ヒントで <span class="num" style="font-size:30px;color:var(--ct)">${hp}</span>もん` : ''}</p>`;
  const say = stepped ? (s.road >= GOAL ? 'ゴール！ 2ねんせいの じゅんびが できたね' : `2ねんせいへの みちを 1ぽ すすんだよ。 あと ${GOAL - s.road}ぽ`) : test ? 'まちがえた もんだいは「なおし」に いれて おいたよ' : all ? 'ぜんぶ じぶんで かんがえて できたね！' : 'まちがえた もんだいは、また こんど だすね';
  $('fSay').textContent = say; ONE.say((test ? `${pts}てん。` : 'さいごまで できたね！ ') + say);
  $('fList').innerHTML = r.map((x, i) => { const q = S.list[i], m = x.g < 2 ? make(q) : null; return `<li><div class="m">${x.g === 2 ? ONE.hanamaru() : x.g === 1 ? ONE.sticker(3, '#f5b70a') : ONE.sticker(0, '#9aa3b2')}</div><div>${esc(UM[q.u].n)}<small>${esc(qText(q))}</small>${m && test ? `<small>あなた：${esc(x.mine || '―')}　/　${m.t === 'c' ? `こたえ：${esc(strip(m.c.find(o => o.ok).h).trim() || 'えを みて たしかめよう')}` : esc(strip(right(m)))}</small>` : ''}</div></li>`; }).join('');
  const hard = test ? [...new Set(r.map((x, i) => x.g < 2 ? S.list[i].u : null).filter(Boolean))].slice(0, 6) : [];
  $('fHard').hidden = !hard.length; $('fHardL').innerHTML = hard.map(id => `<button class="chip" data-u="${id}" style="--k:${SUBJ[UM[id].s].c}">${esc(UM[id].n)}</button>`).join('');
  $('fFace').hidden = test; document.querySelectorAll('#faces button').forEach(b => b.setAttribute('aria-pressed', false));
  $('fAgain').textContent = S.mode === 'unit' ? 'おなじ たんげんを もう 5もん' : r.some(x => x.g < 2) ? 'まちがえた もんだいを なおす' : 'たんげんを えらぶ';
  $('fAgain').onclick = () => { if (S.mode === 'unit') return unitStart(S.key); const l = r.map((x, i) => x.g < 2 ? S.list[i] : null).filter(Boolean).slice(0, 10); if (l.length) return start('mis', l); location.hash = 'erabu'; closeAll(); };
}
$('fHardL').onclick = e => { const b = e.target.closest('[data-u]'); if (b) unitStart(b.dataset.u); };
$('fHome').onclick = () => { location.hash = 'home'; closeAll(); };
$('faces').onclick = e => { const b = e.target.closest('button'); if (!b) return; document.querySelectorAll('#faces button').forEach(x => x.setAttribute('aria-pressed', x === b)); st().adj = +b.dataset.v; const d = st().days[ONE.today()]; if (d) d.f = +b.dataset.v; ST.save(); $('fFaceT').textContent = {1: 'つぎは すこし むずかしい もんだいも だすね', 0: 'この ちょうしで つづけよう', '-1': 'おしえて くれて ありがとう。 つぎは やさしい もんだいを ふやすね'}[b.dataset.v]; };
$('faces').innerHTML = [[1, 'かんたん', 'yay'], [0, 'ちょうど よかった', 'hi'], [-1, 'むずかしかった', 'think']].map(([v, t, p]) => `<button data-v="${v}" aria-pressed="false">${ONE.mascot('bag', p)}${t}</button>`).join('');

// ================= おうちの かたへ =================
function rOuchi() {
  const s = st(), done = U.filter(u => s.un[u.id] && s.un[u.id].n);
  $('oSum').textContent = done.length ? `取り組んだ単元 ${done.length} / ${U.length}。最近10問のうち、ヒントなしで最初に正解した割合です。` : 'まだ記録がありません。「きょうの もんだい」を1回終えると、単元ごとの様子がここに出ます。';
  $('oBars').innerHTML = Object.entries(SUBJ).map(([k, v]) => { const l = done.filter(u => u.s === k); return l.length ? `<h3 style="color:color-mix(in srgb,${v.c} 75%,var(--ink))">${v.n}</h3><div class="bars" style="--k:${v.c}">${l.map(u => { const d = s.un[u.id], p = Math.round(acc(d) * 100); return `<div><span>${esc(u.n)}</span><i><b style="width:${p}%"></b></i><span>${p}%（${d.n}問）</span></div>`; }).join('')}</div>` : ''; }).join('');
  const weak = done.filter(u => s.un[u.id].n >= 3 && acc(s.un[u.id]) < .8).sort((a, b) => acc(s.un[a.id]) - acc(s.un[b.id])).slice(0, 4);
  $('oTips').innerHTML = weak.length ? weak.map(u => `<div><b>${esc(u.n)}</b><p>${esc(u.tip)}</p></div>`).join('') : `<div><b>声かけのヒント</b><p>${done.length ? '大きなつまずきは出ていません。' : ''}「頭がいいね」よりも「最後まで考えたね」「ヒントをうまく使えたね」と、やり方や粘りを言葉にしてあげてください。</p></div>`;
  $('oNum').innerHTML = [5, 10, 15].map(n => `<button class="chip" data-v="${n}" aria-pressed="${s.num === n}">${n}問</button>`).join('');
  $('oInp').innerHTML = [['pen', '手書き'], ['keys', 'ボタン']].map(([v, t]) => `<button class="chip" data-v="${v}" aria-pressed="${s.inp === v}">${t}</button>`).join('');
  $('swVoice').setAttribute('aria-checked', s.voice);
}
$('oNum').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { st().num = +b.dataset.v; ST.save(); rOuchi(); } };
$('oInp').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { st().inp = b.dataset.v; ST.save(); rOuchi(); } };
PENCIL.bind($('swPen'));
$('swVoice').onclick = () => { st().voice = !st().voice; ST.save(); rOuchi(); if (st().voice) ONE.say('こえで よみあげるよ'); };
const msg = t => $('bkMsg').textContent = t;
if (window.claude || location.protocol === 'file:' || /claude/.test(location.hostname)) $('bkFile').hidden = true;
$('bkCopy').onclick = async () => msg(await ONE.copyText(ST.backup()) ? 'コピーしました。メモなどに貼って残してください。' : 'コピーできませんでした。');
$('bkFile').onclick = () => { ONE.saveFile(`fukushu-hikae-${ONE.today()}.json`, ST.backup()); msg('「ファイル」に保存する画面を開きました。'); };
const okQ = q => q && UM[q.u] && Array.isArray(q.a) && q.a.length < 12 && q.a.every(Number.isFinite) && (() => { try { return !!make(q); } catch (e) { return false; } })();
function clean() { // きろくが こわれて いても、ひらける ように する
  const s = st(); s.mis = (Array.isArray(s.mis) ? s.mis : []).filter(okQ);
  for (const k in s.un) { const u = s.un[k]; if (!UM[k] || !u || !Array.isArray(u.r) || !Array.isArray(u.days) || !Number.isFinite(u.n)) delete s.un[k]; else u.r = u.r.map(x => x ? 1 : 0); }
  s.tests = (Array.isArray(s.tests) ? s.tests : []).filter(t => t && TESTS[t.k] && Number.isFinite(t.s) && Number.isFinite(t.at));
  s.road = Math.max(0, Math.min(GOAL, s.road | 0)); s.num = [5, 10, 15].includes(s.num) ? s.num : 10; s.adj = Math.max(-1, Math.min(1, s.adj | 0)); if (!SUBJ[s.su]) s.su = 'm';
  if (s.sess && !(s.sess.day === dayNo() && Array.isArray(s.sess.list) && s.sess.list.every(okQ) && Array.isArray(s.sess.res) && s.sess.res.length === s.sess.i && s.sess.i < s.sess.list.length && ['today', 'mis', 'unit'].includes(s.sess.mode) && (s.sess.mode !== 'unit' || UM[s.sess.key]))) s.sess = null;
  if (s.sess) s.sess.res = s.sess.res.map(r => ({g: [0, 1, 2].includes(r.g) ? r.g : 0}));
}
$('bkLoad').onclick = () => { try { ST.restore($('bkText').value.trim()); clean(); ST.save(); rOuchi(); msg('元に戻しました。'); } catch (e) { msg('戻せませんでした：ひかえの形が正しくありません'); } };
$('rs').onclick = () => { $('rs2').hidden = false; };
$('rs2').onclick = () => { ST.reset(); $('rs2').hidden = true; rOuchi(); msg('記録を消しました。'); };
clean(); route();
}
