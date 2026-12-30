"""地図データ map.json を作り直すとき用（ふだんは不要）。
使い方：python3 map.py <作業フォルダ> <mapshaper のパス>
作業フォルダに Natural Earth（パブリックドメイン）の GeoJSON を置く：
  ne_10m_admin_0_countries_jpn.geojson（日本の立場の国境）, ne_10m_populated_places.geojson, ne_50m_lakes.geojson"""
import json,subprocess,sys
from pathlib import Path
S=Path(__file__).parent;W=Path(sys.argv[1]);M=sys.argv[2]
def clip(r,lim,up):
    o=[];ins=lambda p:p[1]>=lim if up else p[1]<=lim
    for i in range(len(r)):
        a,b=r[i-1],r[i]
        if ins(a)!=ins(b):t=(lim-a[1])/(b[1]-a[1]);o.append([a[0]+t*(b[0]-a[0]),lim])
        if ins(b):o.append(b)
    if o and o[0]!=o[-1]:o.append(o[0])
    return o
# 国と分けて示す、はなれた領土（本国に含まれている形を取り出す）
FR=[('GUF',-56,-50,1,7),('GLP',-62.5,-60.9,15.7,16.7),('MTQ',-61.4,-60.6,14.2,15.1),('REU',55,56,-21.6,-20.6),('MYT',44.8,45.5,-13.2,-12.4)]
merge={'ESB':'CYP','WSB':'CYP','BRI':'BRA','USG':'CUB','PGA':None,'SCR':None,'BRT':'NON'}
out={}
def add(k,p):out.setdefault(k,[]).append(p)
for f in json.loads((W/'ne_10m_admin_0_countries_jpn.geojson').read_text())['features']:
    k0=f['properties']['ADM0_A3'];k0=merge.get(k0,k0)
    if k0 is None:continue
    g=f['geometry']
    for p in g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]:
        xs=[c[0] for c in p[0]];ys=[c[1] for c in p[0]];cx=(min(xs)+max(xs))/2;cy=(min(ys)+max(ys))/2;k=k0
        if k=='FRA':k=next((n for n,a,b,c,d in FR if a<cx<b and c<cy<d),k)
        if k=='RUS':
            if 141.5<cx<145 and 45<min(ys)<47 and max(ys)>50:   # 樺太は北緯50度で分ける
                add('RUS',[clip(p[0],50,True)]);add('KRF',[clip(p[0],50,False)]);continue
            if 141<cx<145 and 45.5<min(ys) and max(ys)<50:k='KRF'
            elif 148.9<cx<156.8 and 45.4<cy<51:k='KRL'         # ウルップ島から北
        add(k,p)
def dump(path):path.write_text(json.dumps({'type':'FeatureCollection','features':[{'type':'Feature','properties':{'id':k},'geometry':{'type':'MultiPolygon','coordinates':v}} for k,v in out.items()]}))
run=lambda *a:subprocess.run([M,*map(str,a)],check=True)
# どの国にも入っていない「すき間」（ゴラン高原、アビエイなど）を NON にする。カスピ海は除く
dump(W/'a.geojson');run(W/'a.geojson','-clean','-dissolve2','-o',W/'d.geojson','force')
d=json.loads((W/'d.geojson').read_text());d=d['geometries'][0] if 'geometries' in d else d['features'][0]['geometry']
for p in d['coordinates']:
    for h in p[1:]:
        s=abs(sum(h[i-1][0]*h[i][1]-h[i][0]*h[i-1][1] for i in range(len(h))))/2
        if .002<s<10:add('NON',[h])
dump(W/'b.geojson')
topo={}
for n,pc in(('hi','11%'),('lo','3%')):
    # hi は小さな島（竹島・尖閣諸島など）も消えないよう、1つずつばらしてから形を簡単にする
    ex=['-explode'] if n=='hi' else [];di=['-dissolve','id'] if n=='hi' else []
    run(W/'b.geojson','-clean',*ex,'-simplify','weighted',pc,'keep-shapes',*di,'-o',W/f'{n}.json','format=topojson','quantization=100000','force')
    t=json.loads((W/f'{n}.json').read_text());o=next(iter(t['objects'].values()))['geometries']
    topo[n]={'s':t['transform']['scale'],'t':t['transform']['translate'],'a':[[v for q in a for v in q] for a in t['arcs']],
      'g':{x['properties']['id']:(x['arcs'] if x['type']=='MultiPolygon' else [x['arcs']]) for x in o}}
# となり合う国が同じ色にならないように4〜5色で塗り分ける
use={}
for k,ps in topo['hi']['g'].items():
    for p in ps:
        for r in p:
            for a in r:use.setdefault(a if a>=0 else ~a,set()).add(k)
nb={k:set() for k in topo['hi']['g']}
for s in use.values():
    for x in s:nb[x]|=s-{x}
col={};rest=set(nb)
while rest:   # 使われた色の種類が多い国から決める（DSATUR）
    k=max(rest,key=lambda k:(len({col[n] for n in nb[k] if n in col}),len(nb[k]),k));u={col.get(n) for n in nb[k]}
    cand=[c for c in range(5) if c not in u][:4];col[k]=min(cand[:max(1,4-min(cand))],key=lambda c:list(col.values()).count(c));rest.discard(k)
assert all(col[a]!=col[b] for a in nb for b in nb[a]);print('色数',max(col.values())+1)
# 首都の位置：同じ国に複数の候補があるときは外務省の首都に合わせて選ぶ
pick={'LKA':'Sri Jayawardenepura Kotte','TZA':'Dodoma','BEN':'Porto-Novo','ZAF':'Pretoria','BOL':'La Paz','CIV':'Yamoussoukro','MMR':'Naypyidaw','NLD':'Amsterdam','MYS':'Kuala Lumpur','PHL':'Manila','JPN':'Tokyo','MAR':'Rabat','CHL':'Santiago','NGA':'Abuja','ISR':'Jerusalem','SWZ':'Mbabane'}
cap={'BDI':[29.93,-3.43],'GNQ':[10.82,1.59],'COK':[-159.78,-21.21],'NIU':[-169.92,-19.06],'NRU':[166.92,-.55]}   # 元データにない、または変わった所
for f in json.loads((W/'ne_10m_populated_places.geojson').read_text())['features']:
    p=f['properties'];k=p['ADM0_A3'];k={'SSD':'SDS'}.get(k,k)
    if k in cap or not p['FEATURECLA'].startswith('Admin-0 capital'):continue
    if k in pick and p['NAME_EN']!=pick[k]:continue
    cap[k]=[round(p['LONGITUDE'],2),round(p['LATITUDE'],2)]
ids=[l.split('|')[0] for l in (S/'countries.txt').read_text().splitlines() if l and l[0]!='#']
print('首都の位置がない',[k for k in ids if k not in cap])
# 国名の文字を置く所
lab={f['properties']['ADM0_A3']:[round(f['properties']['LABEL_X'],1),round(f['properties']['LABEL_Y'],1)] for f in json.loads((W/'ne_10m_admin_0_countries_jpn.geojson').read_text())['features']}
lakes=[]
for f in json.loads((W/'ne_50m_lakes.geojson').read_text())['features']:
    if f['properties']['scalerank']>0:continue
    g=f['geometry']
    for p in g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]:
        if 45<p[0][0][0]<56 and 36<p[0][0][1]<48:continue
        lakes.append([round(v,2) for c in p[0] for v in c[:2]])
(S/'map.json').write_text(json.dumps({'hi':topo['hi'],'lo':topo['lo'],'col':col,'cap':{k:cap[k] for k in ids},'lab':{k:v for k,v in lab.items() if k in topo['hi']['g']},'lakes':lakes},separators=(',',':')))
print('map.json',(S/'map.json').stat().st_size,'点',{n:sum(len(a)//2 for a in topo[n]['a']) for n in topo})
