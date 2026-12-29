// ---- digit recognizer (runs fully inside the page) ----
function makeReco(M){
  const raw=atob(M.b64),i8=new Int8Array(raw.length);
  for(let i=0;i<raw.length;i++)i8[i]=(raw.charCodeAt(i)<<24)>>24;
  const W=k=>{const m=M.meta[k],a=new Float32Array(m.n);for(let i=0;i<m.n;i++)a[i]=i8[m.o+i]*m.s;return a};
  const c1=W('c1'),c2=W('c2'),f1=W('f1'),f2=W('f2'),b1=M.meta.b1,b2=M.meta.b2,g1=M.meta.g1,g2=M.meta.g2;
  function conv(x,H,Wd,C,k,b,O){
    const o=new Float32Array(H*Wd*O);
    for(let y=0;y<H;y++)for(let xx=0;xx<Wd;xx++){
      const base=(y*Wd+xx)*O;
      for(let q=0;q<O;q++)o[base+q]=b[q];
      for(let dy=0;dy<3;dy++){const yy=y+dy-1;if(yy<0||yy>=H)continue;
        for(let dx=0;dx<3;dx++){const x2=xx+dx-1;if(x2<0||x2>=Wd)continue;
          const xi=(yy*Wd+x2)*C,ki=(dy*3+dx)*C*O;
          for(let c=0;c<C;c++){const v=x[xi+c];if(!v)continue;const kc=ki+c*O;
            for(let q=0;q<O;q++)o[base+q]+=v*k[kc+q];}}}
      for(let q=0;q<O;q++)if(o[base+q]<0)o[base+q]=0;
    }return o}
  function pool(x,H,Wd,C){const h=H/2,w=Wd/2,o=new Float32Array(h*w*C);
    for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++)for(let c=0;c<C;c++){
      let m=-1e9;for(let a=0;a<2;a++)for(let b=0;b<2;b++){const v=x[((2*y+a)*Wd+2*xx+b)*C+c];if(v>m)m=v}
      o[(y*w+xx)*C+c]=m}return o}
  function net(img){
    let x=pool(conv(img,28,28,1,c1,b1,16),28,28,16);
    x=pool(conv(x,14,14,16,c2,b2,32),14,14,32);
    const h=new Float32Array(64);
    for(let j=0;j<64;j++)h[j]=g1[j];
    for(let i=0;i<1568;i++){const v=x[i];if(!v)continue;const r=i*64;for(let j=0;j<64;j++)h[j]+=v*f1[r+j]}
    const lg=new Float32Array(10);
    for(let j=0;j<10;j++){let s=g2[j];for(let i=0;i<64;i++)if(h[i]>0)s+=h[i]*f2[i*10+j];lg[j]=s}
    return lg}
  // strokes: [[ [x,y],... ], ...] -> 28x28 image, same normalisation as training
  function raster(strokes){
    let mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;
    for(const s of strokes)for(const [x,y] of s){if(x<mnx)mnx=x;if(y<mny)mny=y;if(x>mxx)mxx=x;if(y>mxy)mxy=y}
    const sc=20/Math.max(mxx-mnx,mxy-mny,1e-3),cx=(mnx+mxx)/2,cy=(mny+mxy)/2,S=4,N=112,r=2.2/2*S;
    const big=new Float32Array(N*N);
    const T=([x,y])=>[((x-cx)*sc+14)*S,((y-cy)*sc+14)*S];
    for(const s of strokes){
      const P=s.map(T);if(P.length===1)P.push(P[0]);
      for(let i=1;i<P.length;i++){
        const [ax,ay]=P[i-1],[bx,by]=P[i],dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy;
        const x0=Math.max(0,Math.floor(Math.min(ax,bx)-r-1)),x1=Math.min(N-1,Math.ceil(Math.max(ax,bx)+r+1));
        const y0=Math.max(0,Math.floor(Math.min(ay,by)-r-1)),y1=Math.min(N-1,Math.ceil(Math.max(ay,by)+r+1));
        for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){
          const qx=px+0.5,qy=py+0.5;let t=L?((qx-ax)*dx+(qy-ay)*dy)/L:0;t=t<0?0:t>1?1:t;
          const ex=qx-ax-t*dx,ey=qy-ay-t*dy,d=Math.sqrt(ex*ex+ey*ey);
          let v=r+0.5-d;v=v<0?0:v>1?1:v;const k=py*N+px;if(v>big[k])big[k]=v}}}
    const img=new Float32Array(784);let m=0,sx=0,sy=0;
    for(let y=0;y<28;y++)for(let x=0;x<28;x++){let s=0;
      for(let a=0;a<4;a++)for(let b=0;b<4;b++)s+=big[(y*4+a)*N+x*4+b];
      s/=16;img[y*28+x]=s;m+=s;sx+=s*x;sy+=s*y}
    if(!m)return img;
    const ox=13.5-sx/m,oy=13.5-sy/m,out=new Float32Array(784);
    const at=(x,y)=>x<0||y<0||x>27||y>27?0:img[y*28+x];
    for(let y=0;y<28;y++)for(let x=0;x<28;x++){
      const X=x-ox,Y=y-oy,x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0;
      out[y*28+x]=at(x0,y0)*(1-fx)*(1-fy)+at(x0+1,y0)*fx*(1-fy)+at(x0,y0+1)*(1-fx)*fy+at(x0+1,y0+1)*fx*fy}
    return out}
  function classify(strokes){
    const lg=net(raster(strokes));let mx=-1e9,arg=0;for(let j=0;j<10;j++)if(lg[j]>mx){mx=lg[j];arg=j}
    let z=0;for(let j=0;j<10;j++)z+=Math.exp(lg[j]-mx);return{d:arg,p:1/z}}
  // split the writing into digits (left to right) by horizontal overlap of strokes
  function group(strokes,max){
    const items=strokes.filter(s=>s.length).map(s=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;
      for(const [x,y] of s){if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>d)d=y}return{s:[s],x0:a,x1:b,y0:c,y1:d}});
    if(!items.length)return[];
    const H=Math.max(...items.map(i=>i.y1))-Math.min(...items.map(i=>i.y0));
    items.sort((p,q)=>(p.x0+p.x1)-(q.x0+q.x1));
    const g=[];
    for(const it of items){
      const last=g[g.length-1];
      if(last){
        const wa=Math.max(last.x1-last.x0,H*0.12),wb=Math.max(it.x1-it.x0,H*0.12);
        const ov=Math.min(last.x1,it.x1)-Math.max(last.x0,it.x0);
        const mid=(it.x0+it.x1)/2,tiny=Math.max(it.x1-it.x0,it.y1-it.y0)<H*0.18;
        if(ov>0.3*Math.min(wa,wb)||(mid>last.x0&&mid<last.x1)||(tiny&&ov>-H*0.15)){
          last.s.push(...it.s);last.x0=Math.min(last.x0,it.x0);last.x1=Math.max(last.x1,it.x1);
          last.y0=Math.min(last.y0,it.y0);last.y1=Math.max(last.y1,it.y1);continue}}
      g.push({...it,s:[...it.s]})}
    while(g.length>(max||2)){let bi=0,bg=1e9;
      for(let i=0;i<g.length-1;i++){const gap=g[i+1].x0-g[i].x1;if(gap<bg){bg=gap;bi=i}}
      const a=g[bi],b=g[bi+1];a.s.push(...b.s);a.x1=Math.max(a.x1,b.x1);a.x0=Math.min(a.x0,b.x0);g.splice(bi+1,1)}
    return g}
  function read(strokes,max){
    const g=group(strokes,max);if(!g.length)return null;
    const ds=g.map(x=>classify(x.s));
    return{value:Number(ds.map(x=>x.d).join('')),text:ds.map(x=>x.d).join(''),conf:Math.min(...ds.map(x=>x.p))}}
  return{read,net,raster,classify}
}

