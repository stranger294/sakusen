/* たんげん。gen(レベル) が もんだいの ばんごう（すうじだけの ならび）を えらび、mk(ばんごう) が もんだいを つくる。
   ばんごうだけを きろくに のこすので、まちがえた もんだいを あとで そのまま だせる。 */
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[R(0, a.length - 1)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const times = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
const opt = (list, ans, html) => shuf([...new Set(list)]).map(v => ({v: String(v), h: html ? html(v) : String(v), ok: v === ans}));

// ---------- ず ----------
const KINDS = ['apple','mikan','berry','fish','ball','star','car','pencil','rabbit','cat','dog','frog','bear','chick','tulip'];
const NAME = {apple:'りんご',mikan:'みかん',berry:'いちご',fish:'さかな',ball:'ボール',star:'ほし',car:'くるま',pencil:'えんぴつ',rabbit:'うさぎ',cat:'ねこ',dog:'いぬ',frog:'かえる',bear:'くま',chick:'ひよこ',tulip:'チューリップ'};
const things = (k, n) => `<div class="things" role="img" aria-label="${NAME[k]}の え">${times(n, () => PIC(k))}</div>`;
// 10の わく（ブロック）。cells は a=あお b=オレンジ x=とった ブロック .=あき
const frame = cells => `<div class="frame">${[...cells.padEnd(10, '.')].map(c => `<i class="${c === '.' ? '' : c}"></i>`).join('')}</div>`;
const frames = (...f) => `<div class="frames">${f.map(frame).join('')}</div>`;
const fill = (n, c = 'a') => c.repeat(Math.max(0, n));
// 10の ぼうと ばら
const rods = (n, cross = 0) => { const t = Math.floor(n / 10), o = n % 10; return `<div class="rods">${times(t, i => `<b class="rod${i >= t - cross ? ' x' : ''}">${times(10, () => '<i></i>')}</b>`)}${o ? `<b class="ones">${times(o, () => '<i></i>')}</b>` : ''}</div>`; };
const big = t => `<div class="big num">${t}</div>`;
const BOX = '<span class="sq">□</span>';
const series = a => `<div class="series num">${a.map(v => `<span class="${v === null ? 'q' : ''}">${v === null ? '？' : v}</span>`).join('')}</div>`;
// とけい
const minR = m => `${m}${[0, 1, 3, 4, 6, 8].includes(m % 10) ? 'ぷん' : 'ふん'}`;
const timeT = (h, m) => m === 0 ? `${h}じ` : m === 30 ? `${h}じはん` : `${h}じ${minR(m)}`;
function clock(h, m, id = '') {
  const p = (a, r) => [(100 + r * Math.sin(a * Math.PI / 180)).toFixed(1), (100 - r * Math.cos(a * Math.PI / 180)).toFixed(1)];
  let s = '';
  for (let i = 0; i < 60; i++) { const [x1, y1] = p(i * 6, 90), [x2, y2] = p(i * 6, i % 5 ? 85 : 80); s += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#2c2734" stroke-width="${i % 5 ? 1.2 : 3}" stroke-linecap="round"/>`; }
  let t = '';
  for (let i = 1; i <= 12; i++) { const [x, y] = p(i * 30, 67); t += `<text x="${x}" y="${+y + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="#2c2734" stroke="#fffdf6" stroke-width="5" stroke-linejoin="round" paint-order="stroke" style="pointer-events:none">${i}</text>`; }
  return `<svg class="clock" ${id ? `id="${id}"` : ''} viewBox="0 0 200 200" role="img" aria-label="とけい"><circle cx="100" cy="100" r="96" fill="#fffdf6" stroke="var(--k)" stroke-width="7"/>${s}
    <path class="hh" d="M100 110V58" stroke="#e0412f" stroke-width="9" stroke-linecap="round" transform="rotate(${(h % 12) * 30 + m / 2} 100 100)"/><path class="mh" d="M100 114V22" stroke="#2f72c4" stroke-width="6" stroke-linecap="round" transform="rotate(${m * 6} 100 100)"/><circle cx="100" cy="100" r="6" fill="#2c2734"/>${t}</svg>`;
}
// ますめの うえの テープ
function tapes(list, cols) {
  const w = 30, H = 46, W = cols * w + 60;
  return `<svg class="wide" viewBox="0 0 ${W} ${list.length * H + 6}" role="img" aria-label="テープの ながさ">${times(cols + 1, i => `<path d="M${50 + i * w} 2V${list.length * H + 4}" stroke="#cfc7ba" stroke-width="1.5"/>`)}${list.map((t, i) => `<text x="22" y="${i * H + 33}" font-size="24" font-weight="800" text-anchor="middle" fill="var(--ink)">${t.n}</text><rect x="${50 + t.s * w}" y="${i * H + 11}" width="${t.l * w}" height="26" rx="5" fill="${['#e5745a','#4d8bf0','#f5b70a'][i]}"/>`).join('')}</svg>`;
}
const cup = (lv, n, lab) => `<figure class="cup"><svg viewBox="0 0 80 100"><path d="M12 8h56v78a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z" fill="#fff" stroke="#8fa6b8" stroke-width="4"/><path d="M14 ${88 - lv * 7.400}h52V86a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" fill="#6ec1f0"/></svg><figcaption>${lab}</figcaption></figure>`;
const cups = (n, lab) => `<div class="cupline"><b>${lab}</b><div>${times(n, () => '<svg viewBox="0 0 40 46"><path d="M5 4h30l-4 38H9z" fill="#fff" stroke="#8fa6b8" stroke-width="3"/><path d="M7.500 14h25L30 40H10z" fill="#6ec1f0"/></svg>')}</div></div>`;
const grid2 = cells => `<div class="cells">${[...cells].map(c => `<i class="${c}"></i>`).join('')}</div>`;
// かたち
const SOLID = {
  hako: '<svg class="solid" viewBox="0 0 120 110"><path d="M12 36l26-24h70L82 36z" fill="#ffd98a"/><path d="M82 36l26-24v62L82 98z" fill="#d99a3a"/><path d="M12 36h70v62H12z" fill="#f2b84e"/></svg>',
  tsutsu: '<svg class="solid" viewBox="0 0 120 110"><path d="M24 22v66a36 13 0 0 0 72 0V22z" fill="#5fae7e"/><ellipse cx="60" cy="22" rx="36" ry="13" fill="#a5dcb9"/></svg>',
  ball: '<svg class="solid" viewBox="0 0 120 110"><circle cx="60" cy="56" r="44" fill="#4d8bf0"/><ellipse cx="44" cy="38" rx="12" ry="8" fill="#fff" opacity=".55" transform="rotate(-30 44 38)"/></svg>',
  sai: '<svg class="solid" viewBox="0 0 120 110"><path d="M22 38l20-20h58L80 38z" fill="#ffc2cf"/><path d="M80 38l20-20v58L80 96z" fill="#c85a78"/><path d="M22 38h58v58H22z" fill="#ec7f9b"/></svg>'
};
const SNAME = {hako: 'はこの かたち', tsutsu: 'つつの かたち', ball: 'ボールの かたち', sai: 'さいころの かたち'};
const FLAT = {
  maru: '<svg class="solid" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#4d8bf0"/></svg>',
  sankaku: '<svg class="solid" viewBox="0 0 100 100"><path d="M50 10 92 86H8z" fill="#f5a524"/></svg>',
  shikaku: '<svg class="solid" viewBox="0 0 100 100"><path d="M14 14h72v72H14z" fill="#e5745a"/></svg>'
};
const FNAME = {maru: 'まる', sankaku: 'さんかく', shikaku: 'しかく'};
// いろいた（おなじ さんかくで つくった かたち）。t は さんかくの ちょうてん
const ITA = [
  {n: 2, t: ['0,0 60,0 0,60', '60,0 60,60 0,60'], w: 60, h: 60},
  {n: 2, t: ['0,60 60,0 60,60', '60,0 120,60 60,60'], w: 120, h: 60},
  {n: 3, t: ['0,60 60,0 60,60', '60,0 120,0 60,60', '120,0 120,60 60,60'], w: 120, h: 60},
  {n: 4, t: ['0,0 60,0 0,60', '60,0 60,60 0,60', '60,0 120,0 60,60', '120,0 120,60 60,60'], w: 120, h: 60},
  {n: 4, t: ['60,0 60,60 0,60', '60,0 120,60 60,60', '0,60 60,60 60,120', '120,60 60,120 60,60'], w: 120, h: 120},
  {n: 4, t: ['60,0 60,60 0,60', '60,0 120,60 60,60', '0,60 60,60 0,120', '60,60 60,120 0,120'], w: 120, h: 120},
  {n: 5, t: ['0,60 60,0 60,60', '60,0 120,0 60,60', '120,0 120,60 60,60', '120,0 180,0 120,60', '180,0 180,60 120,60'], w: 180, h: 60},
  {n: 6, t: ['60,0 60,60 0,60', '60,0 120,60 60,60', '0,60 60,60 0,120', '60,60 60,120 0,120', '60,60 120,60 60,120', '120,60 120,120 60,120'], w: 120, h: 120}
];
const ita = (i, lines) => { const s = ITA[i]; return `<svg class="ita" viewBox="-4 -4 ${s.w + 8} ${s.h + 8}">${s.t.map((p, j) => `<polygon points="${p}" fill="${lines ? ['#f5a524', '#ffc766'][j % 2] : '#f5a524'}" stroke="${lines ? '#fff' : '#f5a524'}" stroke-width="${lines ? 3 : 1}" stroke-linejoin="round"/>`).join('')}</svg>`; };
// えグラフ
const graph = (ks, ns) => `<div class="graph">${ks.map((k, i) => `<div><span>${times(ns[i], () => PIC(k))}</span><b>${NAME[k]}</b></div>`).join('')}</div>`;

// ---------- かぞえかた ----------
const hon = n => n + ({1: 'ぽん', 3: 'ぼん', 6: 'ぽん', 8: 'ぽん', 0: 'ぽん'}[n % 10] || 'ほん');
const hiki = n => n + ({1: 'ぴき', 3: 'びき', 6: 'ぴき', 8: 'ぴき', 0: 'ぴき'}[n % 10] || 'ひき');
const nin = n => n === 1 ? 'ひとり' : n === 2 ? 'ふたり' : n + 'にん';

const ADDH = (a, b) => { // 10を つくる たしざんの ず
  const L = Math.max(a, b), S = Math.min(a, b), need = 10 - L;
  return [`${L}は あと ${need}で 10。 ${S}を ${need}と ${S - need}に わけよう。 10と ${S - need}で いくつかな。`, frames(fill(L) + fill(need, 'b'), fill(S - need, 'b'))];
};
const SUBH = (a, b) => { const o = a - 10; return [`${a}は 10と ${o}。 10から ${b}を ひくと ${10 - b}。 ${10 - b}と ${o}で いくつかな。`, frames(fill(10 - b) + fill(b, 'x'), fill(o))]; };
const calcH = (a, op, b) => {
  if (op === '+') { if (a < 10 && b < 10 && a + b > 10) return ADDH(a, b); if (a + b <= 10) return ['ブロックを あわせて かぞえよう。', frames(fill(a) + fill(b, 'b'))]; const o = a - 10; return [o ? `${a}は 10と ${o}。 ${o}と ${b}を たそう。` : `10と ${b}で いくつかな。`, frames(fill(10), fill(o) + fill(b, 'b'))]; }
  if (a > 10 && b > a - 10) return b < 10 ? SUBH(a, b) : [`${a}から ${b}を とろう。`, frames(fill(10, 'x'), fill(a - 10))];
  if (a <= 10) return [`${a}こから ${b}こ とると、のこりは いくつかな。`, frames(fill(a - b) + fill(b, 'x'))];
  const o = a - 10; return [`${a}は 10と ${o}。 ${o}から ${b}を ひこう。`, frames(fill(10), fill(o - b) + fill(b, 'x'))];
};
const OP = {'+': '＋', '-': '−'};
const calcQ = (a, op, b) => ({t: 'n', p: 'けいさんを しよう', x: big(`${a} ${OP[op]} ${b} ＝`), ans: op === '+' ? a + b : a - b, say: `${a} ${op === '+' ? 'たす' : 'ひく'} ${b} は？`, h: calcH(a, op, b), eq: `${a} ${OP[op]} ${b} ＝ ${op === '+' ? a + b : a - b}`});

// ---------- ぶんしょうだい ----------
const STORY = [
  (a, b) => [`あかい はなが ${hon(a)}、 しろい はなが ${hon(b)} さいて います。 あわせて なんぼんですか。`, '+', 'あわせる ときは たしざん。'],
  (a, b) => [`こうえんに こどもが ${nin(a)} います。 ${nin(b)} きました。 みんなで なんにんに なりましたか。`, '+', 'ふえる ときは たしざん。'],
  (a, b) => [`ねこが ${hiki(a)} います。 いぬは ねこより ${hiki(b)} おおいです。 いぬは なんびき いますか。`, '+', '「より おおい」ほうの かずは、たしざんで わかるよ。'],
  (a, b) => [`りくさんは まえから ${a}ばんめです。 りくさんの うしろに ${nin(b)} います。 みんなで なんにん いますか。`, '+', `まえから ${a}ばんめまでに ${nin(a)} いるよ。 そこに うしろの ひとを たそう。`],
  (a, b) => [`みかんが ${a}こ あります。 ${b}こ たべました。 のこりは なんこですか。`, '-', 'へる ときは ひきざん。'],
  (a, b) => [`どうぶつが ${hiki(a)} います。 ${hiki(b)}は うさぎで、のこりは りすです。 りすは なんびき いますか。`, '-', 'ぜんぶの かずから わかって いる ほうを ひこう。'],
  (a, b) => [`あめが ${a}こ、 ガムが ${b}こ あります。 あめは ガムより なんこ おおいですか。`, '-', 'ちがいを くらべる ときは ひきざん。'],
  (a, b) => [`おりがみを わたしは ${a}まい もって います。 おとうとは わたしより ${b}まい すくないです。 おとうとは なんまい もって いますか。`, '-', '「より すくない」ほうの かずは、ひきざんで わかるよ。'],
  (a, b) => [`バスに ${nin(a)} のって います。 ${nin(b)} おりました。 いま なんにん のって いますか。`, '-', 'へる ときは ひきざん。'],
  (a, b) => [`いすが ${a}こ あります。 ${nin(b)}が 1こずつ すわります。 いすは なんこ あまりますか。`, '-', 'ひとりに 1こずつ。 すわった かずだけ ひこう。']
];

const SEASON = ['はる', 'なつ', 'あき', 'ふゆ'];
const KANJI = [...'一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六'];
const hl = s => s.replace(/【(.+?)】/, '<em>$1</em>');
const bankGen = k => () => [R(0, BANK[k].length - 1)];
const line = (t, c = '') => `<div class="line kt ${c}">${t}</div>`;
const three = a => a.slice(0, 3);

const U = [
  // ================= さんすう =================
  {id: 'kazu', s: 'm', n: '10までの かず', w: 'かぞえる・くらべる', tip: 'おやつやつみ木を「1、2、3…」と指でさして数え、「ぜんぶでいくつ？」と最後の数を聞き直してください。',
    gen: l => R(0, 2) ? [0, R(0, 14), R(l > 1 ? 6 : 3, 10)] : (() => { const a = R(3, 10); let b; do b = R(3, 10); while (b === a || Math.abs(a - b) > 3); return [1, R(0, 5), a, b]; })(),
    mk: a => a[0] === 0 ? {t: 'n', p: `${NAME[KINDS[a[1]]]}は いくつ ありますか`.replace(/(うさぎ|ねこ|いぬ|かえる|くま|ひよこ|さかな)は いくつ ありますか/, '$1は なんびき いますか').replace('ひよこは なんびき', 'ひよこは なんわ').replace('くまは なんびき', 'くまは なんとう'), x: things(KINDS[a[1]], a[2]), ans: a[2], h: ['ひとつずつ、ゆびで さして かぞえよう。', frames(fill(a[2]))]}
      : (() => { const m = Math.max(a[2], a[3]), k = KINDS[a[1]]; return {t: 'c', p: `${NAME[k]}が おおいのは どちら？`, c: opt([a[2], a[3]], m, v => things(k, v)), wide: 1, h: ['ひとつずつ、せんで むすぶように くらべよう。', frames(fill(a[2])) + frames(fill(a[3], 'b'))], end: `${a[2]}と ${a[3]}では、${m}の ほうが おおきいよ。`}; })()},
  {id: 'ikutsu', s: 'm', n: 'いくつと いくつ', w: '10は 7と 3', tip: '10の分け方は、くり上がり・くり下がりの土台です。おふろで「10は 6と？」と問いかけ合う遊びが効きます。',
    gen: l => { const t = l === 1 ? R(5, 9) : 10; return [t, R(1, t - 1)]; },
    mk: ([t, a]) => ({t: 'n', p: `${t}は ${a}と いくつ？`, x: big(`${t}は ${a}と ${BOX}`), ans: t - a, h: [`${t}この ブロックの うち、あおが ${a}こ。 オレンジは いくつかな。`, frames(fill(a) + fill(t - a, 'b'))], eq: `${t}は ${a}と ${t - a}`})},
  {id: 'banme', s: 'm', n: 'なんばんめ', w: 'まえから 3ばんめ', tip: '「3番目」は1つだけ、「3びき」は3つとも。列に並んだときに「前から何番目？」と聞いてみてください。',
    gen: l => { const n = R(6, 8); return [R(0, 1), l === 1 ? 0 : R(0, 1), R(2, n - 2), n, R(0, 9999)]; },
    mk: ([back, many, k, n, seed]) => { const an = ['rabbit','cat','dog','frog','bear','chick','pig','panda']; const ord = an.map((_, i) => i).sort((x, y) => ((x * 7919 + seed) % 97) - ((y * 7919 + seed) % 97)).slice(0, n);
      const pos = Array.from({length: n}, (_, i) => back ? n - 1 - i : i), want = many ? pos.slice(0, k) : [pos[k - 1]];
      return {t: 'p', p: many ? `${back ? 'うしろ' : 'まえ'}から ${hiki(k)}を ぜんぶ えらぼう` : `${back ? 'うしろ' : 'まえ'}から ${k}ばんめは どれ？`, items: ord.map(i => PIC(an[i])), ans: want, many, h: [many ? `「${hiki(k)}」だから、${back ? 'うしろ' : 'まえ'}から ${hiki(k)} ぜんぶだよ。` : `「${k}ばんめ」は ひとつだけ。 ${back ? 'うしろ' : 'まえ'}から 1、2… と かぞえよう。`, ''], end: many ? `${back ? 'うしろ' : 'まえ'}から ${hiki(k)}は、${k}ひき ぜんぶの ことだよ。`.replace(`${k}ひき`, hiki(k)) : `「${k}ばんめ」は ひとつだけだよ。`}; }},
  {id: 'tashi1', s: 'm', n: 'たしざん ①', w: 'こたえが 10まで', tip: '数えずに答えられるようになるまで、短く何度も。1回1分、5問で十分です。',
    gen: () => { const a = R(0, 9); return [a, R(a ? 0 : 1, Math.max(1, 10 - a))]; }, mk: ([a, b]) => calcQ(a, '+', b)},
  {id: 'hiki1', s: 'm', n: 'ひきざん ①', w: '10までの かずから', tip: '「のこりは？」「ちがいは？」の2つの場面で練習すると、ひき算の意味が身につきます。',
    gen: () => { const a = R(2, 10); return [a, R(0, a)]; }, mk: ([a, b]) => calcQ(a, '-', b)},
  {id: 'nijuu', s: 'm', n: '20までの かず', w: '10と いくつ', tip: '「じゅうさん」は「10と3」。1円玉13枚を10枚と3枚に分けると見て分かります。',
    gen: l => { const t = R(0, l === 1 ? 2 : 4), o = R(1, 9); if (t === 3) { const a = R(1, 8); return [3, a, R(1, 9 - a)]; } if (t === 4) { const a = R(2, 9); return [4, a, R(1, a - 1)]; } if (t === 2) return [2, R(8, 16), R(0, 3)]; return [t, o]; },
    mk: ([t, a, b]) => t === 0 ? {t: 'n', p: `10と ${a}で いくつ？`, x: frames(fill(10), fill(a, 'b')), ans: 10 + a, h: [`10の つぎから 11、12… と かぞえよう。`, ''], eq: `10と ${a}で ${10 + a}`}
      : t === 1 ? {t: 'n', p: `${10 + a}は 10と いくつ？`, x: big(`${10 + a}は 10と ${BOX}`), ans: a, h: ['10の わくから はみだした かずだよ。', frames(fill(10), fill(a, 'b'))], eq: `${10 + a}は 10と ${a}`}
      : t === 2 ? {t: 'n', p: '？に はいる かずは？', x: series([0, 1, 2, 3].map(i => i === b ? null : a + i)), ans: a + b, h: ['1ずつ おおきく なって いるよ。', '']}
      : t === 3 ? calcQ(10 + a, '+', b) : calcQ(10 + a, '-', b)},
  {id: 'mittsu', s: 'm', n: '3つの かずの けいさん', w: '7＋3＋2', tip: '左から順に、途中の答えを小さくメモさせてください。頭の中で覚える負担が減ります。',
    gen: l => { const t = l === 1 ? R(0, 1) : R(0, 3); if (t === 0) { if (R(0, 1)) { const a = R(1, 9); return [0, a, 10 - a, R(1, 9)]; } const a = R(1, 4), b = R(1, 4); return [0, a, b, R(1, 10 - a - b)]; } if (t === 1) { const c = R(1, 5), a = R(6, 10), b = R(1, a - c); return [1, a, b, c]; } if (t === 2) { const a = R(5, 10), b = R(1, a - 1); return [2, a, b, R(1, 10 - a + b)]; } const a = R(1, 7), b = R(1, 9 - a); return [3, a, b, R(1, a + b)]; },
    mk: ([t, a, b, c]) => { const o = [['+', '+'], ['-', '-'], ['-', '+'], ['+', '-']][t], f = (x, p, y) => p === '+' ? x + y : x - y, m = f(a, o[0], b), z = f(m, o[1], c); return {t: 'n', p: 'けいさんを しよう', x: big(`${a} ${OP[o[0]]} ${b} ${OP[o[1]]} ${c} ＝`), ans: z, say: `${a} ${o[0] === '+' ? 'たす' : 'ひく'} ${b} ${o[1] === '+' ? 'たす' : 'ひく'} ${c} は？`, h: [`ひだりから じゅんに。 ${a} ${OP[o[0]]} ${b}は ${m}。 つぎは ${m} ${OP[o[1]]} ${c}。`, calcH(m, o[1], c)[1]], eq: `${a} ${OP[o[0]]} ${b} ${OP[o[1]]} ${c} ＝ ${z}`}; }},
  {id: 'tashi2', s: 'm', n: 'たしざん ②', w: 'くりあがり', tip: '「9はあと1で10」を口に出して計算すると、指で数える段階から抜けやすくなります。',
    gen: l => { let a, b; do { a = l === 1 ? R(8, 9) : R(2, 9); b = R(2, 9); } while (a + b < 11); return [a, b]; }, mk: ([a, b]) => calcQ(a, '+', b)},
  {id: 'hiki2', s: 'm', n: 'ひきざん ②', w: 'くりさがり', tip: 'つまずきが多い単元です。「13は10と3」と分け、「10からひく」と声に出しながら進めてください。',
    gen: l => { const b = l === 1 ? R(8, 9) : R(2, 9), a = R(11, 9 + b); return [a, b]; }, mk: ([a, b]) => calcQ(a, '-', b)},
  {id: 'bunsho', s: 'm', n: 'ぶんしょうだい', w: 'たす？ ひく？', tip: '問題を声に出して読み、「ふえた？へった？」を先に確かめ、絵や○をかかせると式が立ちます。',
    gen: l => { const i = l === 1 ? pick([0, 1, 4, 8]) : R(0, 9), add = i < 4, h = l > 1; let a, b; if (add) { a = h ? R(4, 9) : R(2, 6); b = h ? R(3, 9) : R(2, 10 - a); } else { a = h ? R(8, 16) : R(5, 10); b = R(2, Math.min(9, a - 2)); } return [i, a, b, R(0, 1)]; },
    mk: ([i, a, b, m]) => { const [p, op, why] = STORY[i](a, b), z = op === '+' ? a + b : a - b; return m === 0 ? {t: 'c', p, sub: 'しきは どちら？', c: opt(['+', '-'], op, o => `<span class="num">${a} ${OP[o]} ${b}</span>`), h: [why, ''], eq: `${a} ${OP[op]} ${b} ＝ ${z}`, end: why} : {t: 'n', p, sub: 'こたえの すうじを かこう', ans: z, h: [`${why} しきは ${a} ${OP[op]} ${b} だよ。`, calcH(a, op, b)[1]], eq: `${a} ${OP[op]} ${b} ＝ ${z}`}; }},
  {id: 'ookii', s: 'm', n: 'おおきい かず', w: '100や 120まで', tip: '10円玉と1円玉を使うと「10のまとまり」が見えます。34円、43円など、入れ替わる数も作ってみましょう。',
    gen: l => { const t = l === 1 ? R(0, 3) : R(0, 6); if (t === 0 || t === 1) return [t, R(2, 9), R(1, 9)]; if (t === 2) return [2, R(2, 9), R(1, 9), R(0, 1)]; if (t === 3) { const s = pick([1, 1, 2, 5, 10]), st = s === 1 ? R(28, 96) : s === 2 ? R(5, 40) * 2 : s === 5 ? R(2, 15) * 5 : R(1, 6) * 10; return [3, st, s, R(1, 3)]; } if (t === 4) { let a, b; do { a = R(21, 99); b = R(0, 1) && a % 10 > 0 ? (a % 10) * 10 + Math.floor(a / 10) : a + pick([-11, -9, -1, 1, 9, 10]); } while (a === b || b > 100 || b < 10); return [4, a, b]; } if (t === 5) return [5, R(97, 116), R(0, 3)]; return [6, R(1, 20)]; },
    mk: ([t, a, b, c]) => t === 0 ? {t: 'n', p: 'ブロックは ぜんぶで いくつ？', x: rods(a * 10 + b), ans: a * 10 + b, h: [`ぼうは 1ぽんで 10。 10が ${a}こと、1が ${b}こ。`, ''], eq: `${a * 10 + b}`}
      : t === 1 ? {t: 'n', p: `10が ${a}こと 1が ${b}こで いくつ？`, ans: a * 10 + b, h: [`10が ${a}こで ${a * 10}。`, rods(a * 10 + b)], eq: `${a * 10 + b}`}
      : t === 2 ? {t: 'n', p: `${c ? '十のくらい' : '一のくらい'}の すうじは？`, x: big(`${a * 10 + b}`), ans: c ? a : b, h: ['ひだりが 十のくらい、みぎが 一のくらい。', ''], end: `${a * 10 + b}の ${c ? '十のくらいは ' + a : '一のくらいは ' + b}。`}
      : t === 3 ? {t: 'n', p: '？に はいる かずは？', x: series([0, 1, 2, 3].map(i => i === c ? null : a + i * b)), ans: a + c * b, h: [`となりの かずと くらべよう。 ${b}ずつ おおきく なって いるよ。`, '']}
      : t === 4 ? {t: 'c', p: 'おおきい ほうは どちら？', c: opt([a, b], Math.max(a, b), v => `<span class="num xl">${v}</span>`), h: ['まず 十のくらいを くらべよう。 おなじなら 一のくらい。', rods(a) + '<hr>' + rods(b)]}
      : t === 5 ? {t: 'n', p: '？に はいる かずは？', x: series([0, 1, 2, 3].map(i => i === b ? null : a + i)), ans: a + b, h: ['99の つぎは 100。 100の つぎは 101だよ。', '']}
      : {t: 'n', p: `100と ${a}で いくつ？`, x: big(`100と ${a}`), ans: 100 + a, h: ['100より おおきい かずも、つづけて かぞえるよ。 100、101、102…', ''], eq: `100と ${a}で ${100 + a}`}},
  {id: 'juu', s: 'm', n: '10の まとまりの けいさん', w: '20＋40、34＋5', tip: '「20+40」は「10が 2こと 4こ」。10円玉に置きかえると、2+4と同じだと気づけます。',
    gen: l => { const t = l === 1 ? R(0, 1) : R(0, 3); if (t === 0) { const a = R(1, 8); return [0, a * 10, R(1, 10 - a) * 10]; } if (t === 1) { const a = R(2, 10); return [1, a * 10, R(1, a - 1) * 10]; } const o = R(1, 8), d = R(2, 9) * 10; if (t === 2) return [2, d + o, R(1, 9 - o)]; const q = R(2, 9); return [3, d + q, R(1, q)]; },
    mk: ([t, a, b]) => { const op = t % 2 ? '-' : '+', q = calcQ(a, op, b); q.h = t < 2 ? [`10の まとまりで かんがえよう。 10が ${a / 10}こと ${b / 10}こだよ。`, op === '+' ? rods(a) + rods(b) : rods(a, b / 10)] : [`${Math.floor(a / 10) * 10}は そのまま。 ${a % 10} ${OP[op]} ${b} を けいさんしよう。`, rods(a)]; return q; }},
  {id: 'tokei', s: 'm', n: 'とけい', w: 'なんじ なんぷん', tip: '生活の中で「長いはりが6になったら出発」と予告すると、時刻と予定が結びつきます。',
    gen: l => { const t = R(0, 1), h = R(1, 12), m = l === 1 ? pick([0, 30]) : l === 2 ? pick([0, 30, R(1, 11) * 5, R(1, 11) * 5]) : t ? R(1, 11) * 5 : R(1, 59); return [t, h, m]; },
    mk: ([t, h, m]) => { const h2 = h % 12 + 1, h0 = (h + 10) % 12 + 1, tip = [m === 0 ? 'ながい はりが 12だから「なんじ」ちょうど。' : m === 30 ? 'ながい はりが 6だから「はん」。 みじかい はりは、すぎた ほうの すうじを よむよ。' : 'みじかい はりは、すぎた ほうの すうじ。 ながい はりは、12から 1めもり 1ぷんで かぞえよう。', ''];
      if (t) return {t: 'k', p: `とけいの はりを ${timeT(h, m)}に しよう`, ans: [h, m], h: [m % 5 === 0 ? `ながい はりを ${m === 0 ? 12 : m / 5}に あわせよう。` : tip[0], ''], y: clock(h, m)};
      const w = []; const add = (x, y) => { if (!(x === h && y === m) && !w.some(q => q[0] === x && q[1] === y)) w.push([x, y]); }; add(m > 15 ? h2 : h0, m); if (m === 0) add(12 === h ? 6 : 12, (h % 12) * 5); else if (m === 30) { add(6, (h % 12) * 5); add(h, 0); } else { if (m % 5 === 0) add(h, m / 5); add(h, (m + 5) % 60); }
      return {t: 'c', p: 'なんじ なんぷんですか', x: clock(h, m), c: opt([[h, m], ...w.slice(0, 2)].map(q => q.join(':')), `${h}:${m}`, v => timeT(...v.split(':').map(Number))), h: tip, end: `${timeT(h, m)}`}; }},
  {id: 'nagasa', s: 'm', n: 'ながさ・かさ・ひろさ', w: 'くらべかた', tip: 'コップ何ばい分、えんぴつ何本分と、身近なもので測ってみるのが1年生の学び方です。',
    gen: l => { const t = l === 1 ? pick([0, 2, 4]) : R(0, 4); if (t === 0) { const a = shuf([4, 5, 6, 7, 8]); return [0, a[0], a[1], a[2], R(0, 2), R(0, 2)]; } if (t === 1) { const a = R(5, 9); return [1, a, R(2, a - 1)]; } if (t === 2) { const a = shuf([3, 5, 7, 9]); return [2, a[0], a[1], a[2]]; } if (t === 3) { const a = R(4, 8); return [3, a, R(2, a - 1)]; } let a; do a = R(8, 16); while (a === 12); return [4, a, R(0, 9999)]; },
    mk: g => { const [t, a, b, c, d, e] = g; if (t === 0) { const L = [a, b, c], m = Math.max(...L); return {t: 'c', p: 'いちばん ながい テープは どれ？', x: tapes(['あ', 'い', 'う'].map((n, i) => ({n, l: L[i], s: [d, e, 0][i]})), 10), c: opt([0, 1, 2], L.indexOf(m), i => 'あいう'[i]).sort((x, y) => x.v - y.v), h: ['はしが そろって いない ときは、ますの かずを かぞえよう。', ''], end: `ますの かずは、あ ${a}、い ${b}、う ${c}だよ。`}; }
      if (t === 1) return {t: 'n', p: 'あは いより ますの いくつぶん ながい？', x: tapes([{n: 'あ', l: a, s: 0}, {n: 'い', l: b, s: 0}], 10), ans: a - b, h: [`あは ます ${a}こぶん、いは ます ${b}こぶんだよ。`, ''], eq: `${a} − ${b} ＝ ${a - b}`};
      if (t === 2) { const L = [a, b, c], m = Math.max(...L); return {t: 'c', p: 'おなじ いれもので、みずが いちばん おおいのは どれ？', x: `<div class="cups">${L.map((v, i) => cup(v, 0, 'あいう'[i])).join('')}</div>`, c: opt([0, 1, 2], L.indexOf(m), i => 'あいう'[i]).sort((x, y) => x.v - y.v), h: ['おなじ いれものだから、みずの たかさで くらべられるよ。', '']}; }
      if (t === 3) return {t: 'n', p: 'あは いより コップ なんばいぶん おおい？', x: cups(a, 'あ') + cups(b, 'い'), ans: a - b, h: [`あは コップ ${a}はいぶん、いは ${b}はいぶん。`.replace(/(\d+)はいぶん/g, (_, n) => `${n}${{1: 'ぱい', 3: 'ばい', 6: 'ぱい', 8: 'ぱい'}[n] || 'はい'}ぶん`), ''], eq: `${a} − ${b} ＝ ${a - b}`};
      const r = Array.from({length: 24}, (_, i) => i).sort((x, y) => ((x * 7907 + b) % 211) - ((y * 7907 + b) % 211)), s = new Set(r.slice(0, a)); return {t: 'c', p: 'あおと オレンジ、ひろいのは どちら？', x: grid2(Array.from({length: 24}, (_, i) => s.has(i) ? 'a' : 'b')), c: opt(['a', 'b'], a > 12 ? 'a' : 'b', v => v === 'a' ? '<i class="dot a"></i>あお' : '<i class="dot b"></i>オレンジ'), h: ['おなじ おおきさの ますが なんこ あるか かぞえよう。', ''], end: `あおは ${a}こ、オレンジは ${24 - a}こだよ。`}; }},
  {id: 'katachi', s: 'm', n: 'かたち', w: 'はこ・つつ・さんかく', tip: '空き箱や缶で「ころがる？つめる？」を試し、紙に写しとると、立体の中の平らな形に気づけます。',
    gen: l => { const t = l === 1 ? pick([0, 1, 3]) : R(0, 4); if (t === 0) return [0, R(0, 3)]; if (t === 1) return [1, R(0, 2)]; if (t === 2) return [2, R(0, 2)]; if (t === 3) return [3, l === 1 ? R(0, 3) : R(0, ITA.length - 1)]; return [4, R(0, 2)]; },
    mk: ([t, i]) => { const sk = ['hako', 'tsutsu', 'ball', 'sai']; if (t === 0) { const k = sk[i], o = i === 3 ? ['sai', 'ball', 'tsutsu'] : i === 0 ? ['hako', 'tsutsu', 'ball'] : ['tsutsu', 'ball', 'hako']; return {t: 'c', p: `${SNAME[k]}は どれ？`, c: opt(o, k, v => SOLID[v]), wide: 1, h: ['たいらな ところと、まるい ところを よく みよう。', '']}; }
      if (t === 1) { const Q = [['どの むきでも よく ころがるのは？', 'ball', ['ball', 'hako', 'tsutsu'], 'ボールの かたちは、どこも まるいよ。'], ['うえに たかく つみやすいのは？', 'hako', ['hako', 'ball'], 'たいらな ところが あると つみやすいよ。'], ['たてると つめて、よこに すると ころがるのは？', 'tsutsu', ['tsutsu', 'hako', 'ball'], 'つつの かたちには、たいらな ところと まるい ところが あるよ。']][i]; return {t: 'c', p: Q[0], c: opt(Q[2], Q[1], v => SOLID[v]), wide: 1, h: [Q[3], '']}; }
      if (t === 2) { const Q = [['tsutsu', 'maru', 'つつの かたちの そこ'], ['sai', 'shikaku', 'さいころの かたちの ひとつの めん'], ['hako', 'shikaku', 'はこの かたちの ひとつの めん']][i]; return {t: 'c', p: `${Q[2]}を かみに うつすと、どんな かたち？`, x: SOLID[Q[0]], c: opt(['maru', 'sankaku', 'shikaku'], Q[1], v => FLAT[v] + FNAME[v]), wide: 1, h: ['たいらな ところに かみを あてて、ふちを なぞる ことを かんがえよう。', '']}; }
      if (t === 3) return {t: 'n', p: 'おなじ さんかくの いろいたが なんまいで できる？', x: `<div class="itas"><div>${ita(i, false)}</div><div class="one"><svg viewBox="-4 -4 68 68"><polygon points="0,0 60,0 0,60" fill="#ffc766" stroke="#c98a1a" stroke-width="2"/></svg><small>いろいた 1まい</small></div></div>`, ans: ITA[i].n, h: ['せんを ひいて みたよ。 さんかくを かぞえよう。', ita(i, true)], y: ita(i, true)};
      const k = ['maru', 'sankaku', 'shikaku'][i], Q = {maru: ['かどが ない かたちは？'], sankaku: ['かどが 3つの かたちは？'], shikaku: ['かどが 4つの かたちは？']}[k]; return {t: 'c', p: Q[0], c: opt(['maru', 'sankaku', 'shikaku'], k, v => FLAT[v] + FNAME[v]), wide: 1, h: ['とがって いる ところが「かど」だよ。', '']}; }},
  {id: 'graph', s: 'm', n: 'かずを せいりしよう', w: 'えグラフを よむ', tip: 'くつ下やおもちゃを種類ごとに一列に並べると、数えなくても多い・少ないが見えます。',
    gen: () => { const n = shuf([2, 3, 4, 5, 6, 7]).slice(0, 4); return [R(0, 3), R(0, 2), ...n, R(0, 3)]; },
    mk: ([t, set, a, b, c, d, i]) => { const ks = [['apple', 'mikan', 'berry', 'fish'], ['rabbit', 'cat', 'dog', 'bear'], ['car', 'ball', 'pencil', 'star']][set], ns = [a, b, c, d], x = graph(ks, ns), mx = ns.indexOf(Math.max(...ns)), mn = ns.indexOf(Math.min(...ns)); if (t < 2) { const z = t ? mn : mx; return {t: 'c', p: `いちばん ${t ? 'すくない' : 'おおい'}のは どれ？`, x, c: opt([0, 1, 2, 3], z, v => PIC(ks[v]) + NAME[ks[v]]), h: ['たかさを くらべよう。', ''], end: `${NAME[ks[z]]}は ${ns[z]}だよ。`}; } if (t === 2) return {t: 'n', p: `${NAME[ks[i]]}は いくつ？`, x, ans: ns[i], h: ['したから じゅんに かぞえよう。', '']}; const j = i === mx ? mn : mx, p = Math.max(ns[i], ns[j]), q = Math.min(ns[i], ns[j]), A = ns[i] > ns[j] ? i : j, B = A === i ? j : i; return {t: 'n', p: `${NAME[ks[A]]}は ${NAME[ks[B]]}より いくつ おおい？`, x, ans: p - q, h: [`${NAME[ks[A]]}は ${p}、${NAME[ks[B]]}は ${q}。 ちがいは ひきざんだよ。`, ''], eq: `${p} − ${q} ＝ ${p - q}`}; }},

  // ================= こくご =================
  {id: 'nobasu', s: 'k', n: 'のばす おと', w: 'おとうさん・おおきい', tip: '「おおきい・とおい・こおり・おおかみ・ほのお」は「お」で書く特別な言葉。声に出して覚えるのが近道です。',
    gen: bankGen('nobasu'), mk: ([i]) => { const [a, b] = BANK.nobasu[i]; return {t: 'c', p: 'ただしい かきかたは どちら？', c: opt([a, b], a), kt: 1, h: ['のばす おとの かきかただよ。', ''], end: `「${a}」と かくよ。`}; }},
  {id: 'chiisai', s: 'k', n: 'ちいさい じ', w: 'っ・ゃ・ゅ・ょ', tip: '「きっ・て」と手をたたいて音の数を確かめると、小さい「っ」の位置が分かります。',
    gen: bankGen('chiisai'), mk: ([i]) => { const [a, b, u] = BANK.chiisai[i]; return {t: 'c', p: u ? `「${u}」は どちら？` : 'ただしい かきかたは どちら？', c: opt([a, b], a), kt: 1, h: ['ちいさく かく じが あるよ。 こえに だして よんで みよう。', ''], end: `「${a}」と かくよ。`}; }},
  {id: 'joshi', s: 'k', n: 'は・を・へ', w: 'くっつきの ことば', tip: '「ことばにくっつく『わ・お・え』は、は・を・へ」。日記の1文を一緒に読み直すのがよい練習です。',
    gen: bankGen('joshi'), mk: ([i]) => { const [a, o, x, b] = BANK.joshi[i], inner = i >= 17 && i <= 23; return {t: 'c', p: '□に はいる じは どちら？', x: line(`${a}${BOX}${b}`), c: opt([o, x], o), kt: 1, h: [inner ? 'ひとつの ことばの なかの おとは、きこえた とおりに かくよ。' : 'ことばの うしろに くっつく ときは「は・を・へ」を つかうよ。', ''], done: line(`${a}<em>${o}</em>${b}`)}; }},
  {id: 'kata', s: 'k', n: 'カタカナ', w: 'よむ・えらぶ・かく', tip: '「シとツ」「ソとン」は最後の線の向きが目印。広告やメニューのカタカナ探しも効果的です。',
    gen: l => { const t = R(0, 3); return t === 0 ? [0, R(0, BANK.kata.length - 1)] : t === 1 ? [1, R(0, BANK.kataword.length - 1)] : t === 2 ? (() => { const g = R(0, BANK.katapair.length - 1); return [2, g, R(0, 3)]; })() : [3, R(0, 45)]; },
    mk: ([t, i, j]) => { if (t === 0) { const [h, a, b, c] = BANK.kata[i]; return {t: 'c', p: `「${h}」を カタカナで かくと？`, c: opt([a, b, c], a), kt: 1, h: ['ひともじずつ ゆびで おさえて よもう。', ''], end: `「${a}」と かくよ。`}; }
      if (t === 1) { const [a, b, c] = BANK.kataword[i]; return {t: 'c', p: 'カタカナで かく ことばは どれ？', c: opt([a, b, c].map(kh), kh(a)), kt: 1, h: ['がいこくから きた ことばや、なきごえ・ものの おとは、カタカナで かくよ。', ''], end: `「${a}」と かくよ。`}; }
      if (t === 2) { const g = [...BANK.katapair[i]], a = g[j % g.length]; return {t: 'c', p: `「${kh(a)}」の カタカナは どれ？`, c: opt(three([a, ...shuf(g.filter(x => x !== a))]), a), kt: 1, h: ['せんの むきと、かずを よく みよう。', ''], end: `「${kh(a)}」は「${a}」だよ。`}; }
      return {t: 'w', p: `「${DATA.kata[i].p}」を カタカナで かこう`, g: ['kata', i]}; }},
  {id: 'yomi', s: 'k', n: 'かんじを よむ', w: '1ねんせいの 80じ', tip: '読めない漢字は、その日のうちに看板や本の中で探すと、使い方と一緒に覚えられます。',
    gen: bankGen('yomi'), mk: ([i]) => { const [q, a, b, c] = BANK.yomi[i]; return {t: 'c', p: 'いろの ついた かんじは、なんと よむ？', x: line(hl(q)), c: opt([a, b, c], a), kt: 1, h: ['ぶんを さいごまで よんで、いみを かんがえよう。', ''], done: line(hl(q.replace(/【(.+?)】/, `【${a}】`)))}; }},
  {id: 'kaku', s: 'k', n: 'かんじを かく', w: 'てがきで ひつじゅんも', tip: '1日3字で十分です。書く前に「上から下、左から右」と声に出すと筆順が安定します。',
    gen: () => [R(0, 79)], mk: ([i]) => ({t: 'w', p: 'いろの ところを かんじで かこう', x: line(BANK.kaku[KANJI[i]].replace(/（(.+?)）/, '<em>$1</em>')), g: ['kanji', DATA.kanji.findIndex(e => e.c === KANJI[i])], done: line(BANK.kaku[KANJI[i]].replace(/（(.+?)）/, `<em>${KANJI[i]}</em>`))})},
  {id: 'nite', s: 'k', n: 'にて いる かんじ', w: '右と 石、犬と 大', tip: '「どこがちがう？」と、違う部分を子ども自身の言葉で説明させると定着します。',
    gen: bankGen('nite'), mk: ([i]) => { const [q, a, b, c] = BANK.nite[i]; return {t: 'c', p: '□に はいる かんじは どれ？', x: line(q.replace('□', BOX)), c: opt([a, b, c], a), kt: 1, h: ['せんが 1ぽん あるか、つきでて いるかを よく みよう。', ''], done: line(q.replace(/（.+?）/, '').replace('□', `<em>${a}</em>`))}; }},
  {id: 'nakama', s: 'k', n: 'ことばの なかま', w: 'まとめて よぶ ことば', tip: '「くだもの、いくつ言える？」のしりとり風の遊びで、語彙のまとまりが育ちます。',
    gen: () => { const i = R(0, BANK.nakama.length - 1), t = R(0, 2); return [t, i, R(1, 4), R(0, 9999)]; },
    mk: ([t, i, j, s]) => { const B = BANK.nakama, g = B[i], an = ['どうぶつ', 'むし', 'とり', 'さかな'], ok = B.filter(x => x[0] !== g[0] && !(an.includes(x[0]) && an.includes(g[0]))), o1 = ok[s % ok.length], o2 = ok[(s + 1 + s % (ok.length - 1)) % ok.length] === o1 ? ok[(s + 1) % ok.length] : ok[(s + 1 + s % (ok.length - 1)) % ok.length]; if (t === 0) return {t: 'c', p: '3つを まとめて なんと いう？', x: line(g.slice(1).filter((_, k) => k !== j - 1).join('・')), c: opt([g[0], o1[0], o2[0]], g[0]), kt: 1, h: ['3つに おなじ ところは なにかな。', '']}; if (t === 1) return {t: 'c', p: `「${g[0]}」の なかまは どれ？`, c: opt([g[j], o1[1 + s % 4], o2[1 + s % 4]], g[j]), kt: 1, h: [`ほかの「${g[0]}」を おもいだして みよう。`, '']}; const w = g.slice(1).filter((_, k) => k !== j - 1); return {t: 'c', p: 'なかまでは ない ことばは どれ？', c: opt([...w, o1[1 + s % 4]], o1[1 + s % 4]), kt: 1, h: [`ひとつだけ「${g[0]}」では ないよ。`, ''], end: `ほかの 3つは「${g[0]}」だよ。`}; }},
  {id: 'hantai', s: 'k', n: 'はんたいの ことば', w: 'おおきい ⇔ ちいさい', tip: '「さむい」の反対は？と、場面の会話の中で問いかけてみてください。',
    gen: bankGen('hantai'), mk: ([i]) => { const [q, a, b, c] = BANK.hantai[i]; return {t: 'c', p: `「${q}」の はんたいは どれ？`, c: opt([a, b, c], a), kt: 1, h: ['その ことばを つかって、みじかい ぶんを かんがえよう。', ''], end: `「${q}」 ⇔ 「${a}」`}; }},
  {id: 'narabe', s: 'k', n: 'ぶんを つくる', w: 'だれが どうする', tip: '「だれが」「どうした」の2つがそろっているかを確かめると、伝わる文になります。',
    gen: l => R(0, 1) ? [0, R(0, BANK.narabe.length - 1), R(0, 9999)] : [1, R(0, BANK.shugo.length - 1)],
    mk: ([t, i, s]) => { if (t === 0) { const [w, alt] = BANK.narabe[i], base = w.map((_, k) => k), oks = [base.join(''), ...alt]; let ord, g = 0; do ord = shuf(base); while (ord.join('') === base.join('') && g++ < 9); return {t: 'o', p: 'ことばを ならべて、ぶんを つくろう', tiles: ord.map(k => ({h: w[k], v: k})), oks, kt: 1, h: ['「。」の ついた ことばが さいごだよ。 「だれが・なにが」を さがそう。', ''], done: line(w.join(' '))}; }
      const [b, q, a, x, y] = BANK.shugo[i]; return {t: 'c', p: q, x: line(b), c: opt([a, x, y], a), kt: 1, h: ['ぶんを もういちど よんで、「だれが」「どうした」を さがそう。', '']}; }},
  {id: 'kigou', s: 'k', n: '、 。 「 」', w: 'てん・まる・かぎ', tip: '「。は文の終わり、「」は話した言葉」。教科書の音読で、「。」で止まれているかを見てください。',
    gen: bankGen('kigou'), mk: ([i]) => { const [a, b, c] = BANK.kigou[i]; return {t: 'c', p: '「、」「。」や かぎの つかいかたが ただしいのは どれ？', c: opt([a, b, c], a), kt: 1, long: 1, say: 'てん、まる、かぎの つかいかたが ただしいのは どれ？', h: ['「。」は ぶんの おわり。 「 」は はなした ことばに つけるよ。', '']}; }},
  {id: 'yomu', s: 'k', n: 'ぶんしょうを よむ', w: 'みじかい おはなし', tip: '答えが書いてある場所を指でささせてください。「どこに書いてあった？」が読解の第一歩です。',
    gen: () => [R(0, BANK.yomu.length - 1), R(0, 2)], mk: ([i, j]) => { const y = BANK.yomu[i], [q, a, b, c, k] = y.q[j]; return {t: 'c', p: q, x: `<article class="story kt"><h3>${y.t}</h3>${y.b.map((p, n) => `<p data-p="${n}">${p}</p>`).join('')}</article>`, c: opt([a, b, c], a), kt: 1, long: 1, mark: k, h: ['いろの ついた ところを もういちど よんで みよう。', '']}; }},

  // ================= せいかつ =================
  {id: 'kisetsu', s: 's', n: 'きせつ', w: 'はる なつ あき ふゆ', tip: '散歩で「春はどこ？」と季節さがしを。実物にふれる体験が生活科の中心です。',
    gen: bankGen('kisetsu'), mk: ([i]) => { const [p, w, s] = BANK.kisetsu[i]; return {t: 'c', p: `「${w}」のは どの きせつ？`.replace('がつが くる」のは', 'がつ」は').replace('しきが ある」のは', 'しき」は'), x: p ? `<div class="hero">${PIC(p)}</div>` : '', c: opt([0, 1, 2, 3], s, v => SEASON[v]).sort((a, b) => a.v - b.v), kt: 1, h: ['その ころは あついかな、さむいかな。', '']}; }},
  {id: 'ikimono', s: 's', n: 'いきもの・あさがお', w: 'そだちかた', tip: 'アサガオの種や観察カードが残っていれば、見返しながら育った順に話させてください。',
    gen: () => R(0, 3) ? [1, R(0, BANK.ikimono.length - 1)] : [0], mk: ([t, i]) => { if (t === 0) { const w = [['seed', 'たね'], ['futaba', 'ふたば'], ['tsuru', 'つる'], ['asagao', 'はな'], ['tane2', 'たねが できる']]; let o; do o = shuf([0, 1, 2, 3, 4]); while (o.join('') === '01234'); return {t: 'o', p: 'あさがおが そだつ じゅんに ならべよう', tiles: o.map(k => ({h: PIC(w[k][0]) + w[k][1], v: k})), oks: ['01234'], pic: 1, h: ['たねから めが でて、つるが のびるよ。', ''], end: 'たね → ふたば → つる → はな → たねが できる'}; }
      const [q, a, b, c, p, h] = BANK.ikimono[i]; return {t: 'c', p: q, x: p ? `<div class="hero">${PIC(p)}</div>` : '', c: opt([a, b, c], a), long: 1, h: [h, '']}; }},
  {id: 'kurashi', s: 's', n: 'がっこう・くらし・あんぜん', w: 'まもる ことと あいさつ', tip: '通学路を一緒に歩き、「ここは何に気をつける？」と子どもに説明させてみてください。',
    gen: bankGen('kurashi'), mk: ([i]) => { const [q, a, b, c, p, h] = BANK.kurashi[i]; return {t: 'c', p: q, x: p ? `<div class="hero">${PIC(p)}</div>` : '', c: opt([a, b, c], a), long: 1, h: [h, '']}; }}
];
const UM = Object.fromEntries(U.map((u, i) => [u.id, Object.assign(u, {i})]));
// カタカナ → ひらがな
function kh(s) { return [...s].map(c => { const o = c.charCodeAt(0); return o >= 0x30a1 && o <= 0x30f6 ? String.fromCharCode(o - 0x60) : c; }).join(''); }
