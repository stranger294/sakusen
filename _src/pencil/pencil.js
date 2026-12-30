/* Apple Pencil と 手のひら（全アプリ共通。元ファイル：_src/pencil/pencil.js）
   ・Pencil を一度使ったら、書く欄では 指・手のひらを受けつけない（設定で切れる。端末に覚えておく）
   ・Pencil で書いている間に触れていた手は、離しても ボタンを押さず、画面も動かさない */
const PENCIL=(()=>{
  const K='pencil.'+(location.pathname.split('/').slice(-2,-1)[0]||'root');
  const s={on:true,seen:false};try{const o=JSON.parse(localStorage.getItem(K));if(o){s.on=o.on!==false;s.seen=!!o.seen}}catch(e){}
  const save=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}};
  let down=false,at=-1e9,palmUp=false,upId=-1;const touches=new Set(),palms=new Set(),now=()=>performance.now();
  // 離した合図が届かなくても、5秒動きがなければ 離れたとみなす
  const writing=()=>down&&now()-at<5000,on=(t,f,o)=>document.addEventListener(t,f,o||true);
  on('pointerdown',e=>{
    if(e.pointerType==='pen'){down=true;at=now();touches.forEach(i=>palms.add(i));if(!s.seen){s.seen=true;save()}}
    else if(e.pointerType==='touch'){touches.add(e.pointerId);if(writing())palms.add(e.pointerId)}});
  on('pointermove',e=>{if(e.pointerType==='pen'){at=now();if(!e.buttons)down=false}});
  for(const t of['pointerup','pointercancel'])on(t,e=>{
    if(e.pointerType==='pen'){down=false;at=now()}
    palmUp=palms.delete(e.pointerId);upId=e.pointerId;touches.delete(e.pointerId)});
  on('click',e=>{if(!palmUp)return;palmUp=false;if(e.pointerType!=='pen'&&e.isTrusted){e.preventDefault();e.stopImmediatePropagation()}});
  on('visibilitychange',()=>{down=false;touches.clear();palms.clear()});
  for(const t of['touchstart','touchmove'])on(t,e=>{
    const c=[...e.changedTouches];if(writing()&&e.cancelable&&c.length&&c.every(x=>x.touchType==='direct'))e.preventDefault()},{capture:true,passive:false});
  return{
    get on(){return s.on},set on(v){s.on=!!v;save()},
    forget(){s.seen=false;save()},
    writing,recent:()=>down||now()-at<2500,
    // 書く欄の pointerdown で使う：true なら 手なので 無視する
    reject:e=>e.pointerType==='touch'&&((s.on&&s.seen)||writing()||now()-at<2500),
    // 選ぶ・動かす操作で使う：Pencil で書いている最中の手だけ 無視する
    palm:e=>e.pointerType==='touch'&&writing(),
    isPalm:i=>palms.has(i)||(palmUp&&upId===i),
    bind(b){if(!b)return;const f=()=>b.setAttribute('aria-checked',s.on);b.onclick=()=>{s.on=!s.on;save();f()};f()}
  }})();
