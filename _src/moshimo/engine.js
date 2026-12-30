/* ルールの判定。画面と検証プログラムの両方が、この1つを使う */
const E={
  ev(c,d){const m=c.match(/^([a-z]+)(>=|<=|=)(\d+)$/),x=d[m[1]],n=+m[3];return m[2]==='='?x===n:m[2]==='>='?x>=n:x<=n},
  ex(w,d){return w.split('|').some(p=>p.split('&').every(c=>E.ev(c,d)))},
  hit(r,d){if(!r.c||!r.a)return false;const a=E.ev(r.c,d);if(!r.c2)return a;const b=E.ev(r.c2,d);return r.op==='or'?a||b:a&&b},
  /* 動くルールの番号。first のステージは、上から見て最初の1つだけ */
  fired(s,d,rs){const f=[];for(let i=0;i<rs.length;i++)if(E.hit(rs[i],d)){f.push(i);if(s.first)break}return f},
  judge(s,W,d,rs,els){
    const f=E.fired(s,d,rs),did=[...new Set(f.map(i=>rs[i].a))];if(!f.length&&els)did.push(els);
    if(s.j){const a={};f.forEach(i=>(a[rs[i].a]||(a[rs[i].a]=[])).push(rs[i].c));return s.j(d,a,els)}
    const A=W.acts,on=s.needs.filter(n=>E.ex(n.w,d));
    for(const n of on)if(!n.ok.some(a=>did.includes(a))){const t=(s.mm||[]).find(x=>E.ex(x[0],d));return[0,0,t?t[1]:A[n.ok[0]][1]]}
    for(const a of did)if(!on.some(n=>n.ok.includes(a)))return[0,0,A[a][2]];
    return[1,1,did.length?A[did[0]][3]:W.fine]}
};
if(typeof module!=='undefined')module.exports=E;
