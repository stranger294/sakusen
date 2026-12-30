/* 1ねんせい シリーズ共通：キャラクター・はなまる・シール・きろくの保存とひかえ・こえ */
const ONE = (() => {
  const INK = '#2a2333';
  // ---- かお（全キャラ共通。かおの まんなか cx,cy だけ キャラごとに かえる） ----
  function face(pose, cx, cy) {
    const L = cx - 15, R = cx + 15, ey = cy - 4;
    let eyes;
    if (pose === 'yay') eyes = `<path d="M${L-6} ${ey+2}q6-9 12 0M${R-6} ${ey+2}q6-9 12 0" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>`;
    else if (pose === 'oops') eyes = `<path d="M${L-6} ${ey-5}l12 5-12 5M${R+6} ${ey-5}l-12 5 12 5" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    else {
      const dx = pose === 'think' ? -2 : pose === 'point' ? -3 : 0, dy = pose === 'think' ? -2 : 0;
      eyes = `<g fill="${INK}"><ellipse cx="${L}" cy="${ey}" rx="5.6" ry="7.4"/><ellipse cx="${R}" cy="${ey}" rx="5.6" ry="7.4"/></g><g fill="#fff"><circle cx="${L+dx+1.6}" cy="${ey+dy-3}" r="2.3"/><circle cx="${R+dx+1.6}" cy="${ey+dy-3}" r="2.3"/></g>`;
    }
    const my = cy + 10;
    const mouth = {
      yay: `<path d="M${cx-10} ${my-2}h20q-1 13-10 13t-10-13z" fill="#e2574c" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`,
      oops: `<path d="M${cx-8} ${my+4}q4-5 8 0t8 0" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`,
      think: `<path d="M${cx-5} ${my+3}h10" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`
    }[pose] || `<path d="M${cx-8} ${my}q8 8 16 0" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`;
    const blush = `<g fill="#ff8fa3" opacity=".55"><ellipse cx="${L-9}" cy="${cy+8}" rx="7" ry="4.5"/><ellipse cx="${R+9}" cy="${cy+8}" rx="7" ry="4.5"/></g>`;
    const sweat = pose === 'oops' ? `<path d="M${R+20} ${ey-20}q6 9 0 12-6-3 0-12z" fill="#8fd0ff" stroke="${INK}" stroke-width="2"/>` : '';
    return blush + eyes + mouth + sweat;
  }
  // ---- うで・あし（全キャラ共通） ----
  function limbs(pose, lx, rx, ay, ly, lx2, rx2) {
    const A = {
      hi: `M${lx} ${ay}q-14 10-10 26M${rx} ${ay}q20-8 18-36`,
      yay: `M${lx} ${ay}Q${lx-20} ${ay-12} ${lx-16} ${ay-38}M${rx} ${ay}Q${rx+20} ${ay-12} ${rx+16} ${ay-38}`,
      oops: `M${lx} ${ay}q-14 2-8-18M${rx} ${ay}q14 2 8-18`,
      think: `M${lx} ${ay}q-14 10-10 26M${rx} ${ay}q16 10-2 22-12 4-20-6`,
      point: `M${lx} ${ay}q-18-4-34-10M${rx} ${ay}q14 10 10 26`,
      stand: `M${lx} ${ay}q-14 10-10 26M${rx} ${ay}q14 10 10 26`
    }[pose] || '';
    return `<g fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="${A}"/><path d="M${lx2} ${ly}v14h-8M${rx2} ${ly}v14h8"/></g>`;
  }
  // ---- からだ（キャラごと） ----
  const BODY = {
    // えんぴつ（かきじゅん）
    pencil: () => `<path d="M80 6 50 46h60z" fill="#f4d3a2"/><path d="M80 6 70 19h20z" fill="${INK}"/>
      <path d="M50 46h60v86H50z" fill="#ffc83d"/><path d="M50 46h16v86H50zM94 46h16v86H94z" fill="#f5a524"/>
      <path d="M48 132h64v10H48z" fill="#b9bcc8"/><path d="M48 142h64v8a12 12 0 0 1-12 12H60a12 12 0 0 1-12-12z" fill="#ff8fab"/>
      <path d="M50 46l10 6 10-6 10 6 10-6 10 6 10-6" fill="none" stroke="#e0b57a" stroke-width="3" stroke-linejoin="round"/>`,
    // かずブロック（けいさん）
    block: () => `<path d="M36 50l20-20h88l-20 20z" fill="#9cc2ff"/><path d="M124 50l20-20v88l-20 20z" fill="#2c64c4"/>
      <rect x="34" y="48" width="92" height="92" rx="14" fill="#4d8bf0"/>
      <g fill="#fff" opacity=".9"><circle cx="70" cy="40" r="4.5"/><circle cx="90" cy="40" r="4.5"/><circle cx="110" cy="40" r="4.5"/></g>`,
    // ランドセル（そうふくしゅう）
    bag: () => `<path d="M62 38q0-16 18-16t18 16" fill="none" stroke="#8f3a28" stroke-width="7" stroke-linecap="round"/>
      <rect x="28" y="84" width="16" height="44" rx="8" fill="#a8452f"/><rect x="116" y="84" width="16" height="44" rx="8" fill="#a8452f"/>
      <rect x="36" y="36" width="88" height="108" rx="18" fill="#c9583d"/><rect x="42" y="118" width="76" height="26" rx="10" fill="#a8452f"/>
      <path d="M36 54a18 18 0 0 1 18-18h52a18 18 0 0 1 18 18v56a16 16 0 0 1-16 16H52a16 16 0 0 1-16-16z" fill="#e2755a"/>
      <path d="M44 56a12 12 0 0 1 12-12h48a12 12 0 0 1 12 12v50a12 12 0 0 1-12 12H56a12 12 0 0 1-12-12z" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4" opacity=".6"/>
      <rect x="71" y="119" width="18" height="15" rx="4" fill="#ffd54a" stroke="#c99a1c" stroke-width="2"/>
      <path d="M46 34q4-26 34-26t34 26z" fill="#ffd21f"/><path d="M38 34h84q8 0 8 5t-8 5H38q-8 0-8-5t8-5z" fill="#f5b70a"/><circle cx="80" cy="8" r="4.500" fill="#f5b70a"/>`,
    // ほん（よみとり）
    book: () => `<path d="M42 24h80a8 8 0 0 1 8 8v104H42z" fill="#2f8a57"/><path d="M40 122h84v16H40z" fill="#fff8e6"/><path d="M44 127h80M44 133h80" stroke="#d9cba8" stroke-width="2"/>
      <path d="M32 34a14 14 0 0 1 14-14h70a8 8 0 0 1 8 8v94H46a10 10 0 0 0 0 20h78v4H46a14 14 0 0 1-14-14z" fill="#4db378"/><path d="M32 34a14 14 0 0 1 14-14h4v102h-4a14 14 0 0 0-14 8z" fill="#2f8a57"/>
      <rect x="58" y="29" width="58" height="19" rx="7" fill="#fff8e6"/><path d="M66 38.500h42" stroke="#4db378" stroke-width="4" stroke-linecap="round"/><path d="M100 122h14v34l-7-7-7 7z" fill="#ffd21f"/>`
  };
  const GEO = { pencil: {cx: 80, cy: 86, lx: 50, rx: 110, ay: 104, ly: 160, lx2: 68, rx2: 92, vh: 184},
                block:  {cx: 80, cy: 92, lx: 36, rx: 145, ay: 100, ly: 138, lx2: 64, rx2: 98, vh: 166},
                bag:    {cx: 80, cy: 80, lx: 34, rx: 126, ay: 92, ly: 142, lx2: 66, rx2: 94, vh: 168},
                book:   {cx: 87, cy: 82, lx: 32, rx: 128, ay: 94, ly: 146, lx2: 62, rx2: 92, vh: 172} };
  function mascot(kind, pose = 'stand', cls = 'mas') {
    const g = GEO[kind];
    return `<svg class="${cls}" viewBox="-20 -10 200 ${g.vh + 12}" aria-hidden="true"><ellipse cx="80" cy="${g.vh}" rx="46" ry="7" fill="#000" opacity=".15"/>${limbs(pose, g.lx, g.rx, g.ay, g.ly, g.lx2, g.rx2)}${BODY[kind]()}${face(pose, g.cx, g.cy)}</svg>`;
  }
  // ---- はなまる ----
  function hanamaru(color = '#e2483d') {
    let p = '';
    const n = 9, R = 36, r = 12;
    for (let i = 0; i < n; i++) {
      const a1 = i / n * Math.PI * 2 - Math.PI / 2, a2 = (i + 1) / n * Math.PI * 2 - Math.PI / 2;
      const x1 = 60 + R * Math.cos(a1), y1 = 60 + R * Math.sin(a1), x2 = 60 + R * Math.cos(a2), y2 = 60 + R * Math.sin(a2);
      p += (i ? '' : `M${x1.toFixed(1)} ${y1.toFixed(1)}`) + `A${r} ${r} 0 1 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }
    return `<svg class="hana" viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"><path d="${p}"/><path d="M60 34a26 26 0 1 1-26 26 18 18 0 0 1 18-18 12 12 0 0 1 12 12"/></g></svg>`;
  }
  const batsu = (color = '#3b6fd4') => `<svg class="hana" viewBox="0 0 120 120" aria-hidden="true"><path d="M30 30l60 60M90 30l-60 60" stroke="${color}" stroke-width="13" stroke-linecap="round"/></svg>`;
  // ---- シール（ほし・はな・ハート・まる） ----
  const SHAPES = [
    c => `<path d="M50 6l13 27 30 4-22 21 5 30-26-14-26 14 5-30L7 37l30-4z" fill="${c}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`,
    c => `<g fill="${c}" stroke="#fff" stroke-width="4">${[0,72,144,216,288].map(a => `<circle cx="${50+24*Math.sin(a*Math.PI/180)}" cy="${50-24*Math.cos(a*Math.PI/180)}" r="20"/>`).join('')}</g><circle cx="50" cy="50" r="15" fill="#ffd54a" stroke="#fff" stroke-width="4"/>`,
    c => `<path d="M50 88C18 64 8 46 14 30c6-16 28-18 36 0 8-18 30-16 36 0 6 16-4 34-36 58z" fill="${c}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`,
    c => `<circle cx="50" cy="50" r="42" fill="${c}" stroke="#fff" stroke-width="5"/><circle cx="36" cy="36" r="8" fill="#fff" opacity=".5"/>`
  ];
  const sticker = (i, color) => `<svg viewBox="0 0 100 100" aria-hidden="true">${SHAPES[i % SHAPES.length](color)}</svg>`;

  // ---- きろく（このiPadの中だけ。外には送らない） ----
  function store(key, defaults) {
    let s;
    try { s = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { s = {}; }
    for (const k in defaults) if (s[k] === undefined) s[k] = structuredClone(defaults[k]);
    const save = () => { try { s.at = Date.now(); localStorage.setItem(key, JSON.stringify(s)); } catch (e) {} };
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
    return {
      get data() { return s; }, save,
      backup: () => JSON.stringify({app: key, ...s}),
      restore(txt) {
        const o = JSON.parse(txt);
        if (!o || o.app !== key) throw new Error('ちがう アプリの ひかえです');
        delete o.app; s = Object.assign(structuredClone(defaults), o); save();
      },
      reset() { s = structuredClone(defaults); save(); }
    };
  }
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };

  // ---- こえ ----
  let voiceOn = () => true;
  function say(t) {
    if (!voiceOn() || !('speechSynthesis' in window)) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ja-JP'; u.rate = 1.02; speechSynthesis.speak(u); } catch (e) {}
  }
  // ---- ひかえ（コピー・ファイル・はりつけ） ----
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; }
    catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} a.remove(); return ok; }
  }
  function saveFile(name, text) {
    const url = URL.createObjectURL(new Blob([text], {type: 'application/json'}));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  // ---- 通信なしで ひらけるように ----
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost'))
    try { navigator.serviceWorker.register('sw.js', {scope: './', updateViaCache: 'none'}).then(r => r.update()).catch(() => {}); } catch (e) {}
  document.addEventListener('gesturestart', e => e.preventDefault());
  const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  return { mascot, hanamaru, batsu, sticker, store, today, say, setVoice: f => voiceOn = f, copyText, saveFile, esc };
})();
