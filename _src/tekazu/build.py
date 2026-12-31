"""へらせ！テカズくんを組み立てて ../../tekazu/ に出力する。
使い方：node check.js（問題を変えたとき） → python3 build.py <M PLUS Rounded 1c の ttf があるフォルダ>
書体：npm の @expo-google-fonts/m-plus-rounded-1c。必要：pip install fonttools brotli"""
import hashlib,json,re,sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
S=Path(__file__).parent;O=S.parent.parent/'tekazu';F=Path(sys.argv[1]);(O/'fonts').mkdir(parents=True,exist_ok=True)
rd=lambda n:(S/n).read_text()
css,js=rd('app.css'),[rd(n) for n in('../pencil/pencil.js','engine.js','stages.js','art.js','game.js')]
body=re.search(r'<body>(.*?)<script src',rd('index.html'),re.S).group(1)
# 使う文字だけの書体。自分で書く欄のために、かな・英数字・記号も入れる
chars=set(css+''.join(js)+body)|{chr(c) for a,b in((0x20,0x7f),(0x3040,0x3100),(0xff01,0xff5f)) for c in range(a,b)}|set('、。「」・ー〜…○×▲→')
for w,p in((500,'500Medium/MPLUSRounded1c_500Medium.ttf'),(800,'800ExtraBold/MPLUSRounded1c_800ExtraBold.ttf')):
    f=TTFont(F/p);o=subset.Options();o.flavor='woff2';o.layout_features=['kern','palt','liga'];o.name_IDs=['*'];q=subset.Subsetter(o);q.populate(unicodes=[ord(c) for c in chars]);q.subset(f)
    for n in f['name'].names:
        if n.nameID in(1,3,4,6,16):n.string='TekazuRound' if n.nameID==6 else 'Tekazu Round'
    f.flavor='woff2';f.save(O/f'fonts/round-{w}.woff2')
    lost=[c for c in chars if ord(c)>0x2fff and ord(c) not in f.getBestCmap()];print(w,(O/f'fonts/round-{w}.woff2').stat().st_size,'missing',''.join(lost))
face=''.join(f'@font-face{{font-family:"M PLUS Rounded 1c";font-weight:{w};font-display:swap;src:url(fonts/round-{w}.woff2) format("woff2")}}\n' for w in(500,800))
js=[j.replace('<a href="https','<a target="_blank" rel="noopener" href="https') for j in js]
html=f'''<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>へらせ！テカズくん</title>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="robots" content="noindex">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="テカズくん">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#0b7a8a">
<style>{face}{css}</style>
</head>
<body>{body}<script>
'''+'\n'.join(js)+'''
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
</script>
</body>
</html>
'''
(O/'index.html').write_text(html)
json.dump({"id":"./","name":"へらせ！テカズくん","short_name":"テカズくん","lang":"ja","start_url":"./","scope":"./","display":"standalone","background_color":"#0b7a8a","theme_color":"#0b7a8a","icons":[{"src":f"icon-{n}.png","sizes":f"{n}x{n}","type":"image/png"} for n in(180,512)]},open(O/'manifest.webmanifest','w'),ensure_ascii=False,indent=1)
files=["./","manifest.webmanifest","icon-180.png","icon-512.png","fonts/round-500.woff2","fonts/round-800.woff2"]
h=hashlib.sha256(b''.join((O/(f if f!='./' else 'index.html')).read_bytes() for f in files)).hexdigest()[:8]
sw=(S.parent.parent/'bunpo/sw.js').read_text();sw=re.sub(r"const C='.*?',F=\[.*?\];",f"const C='tekazu-app-{h}',F={json.dumps(files)};",sw).replace("'bunpo-app-'","'tekazu-app-'")
(O/'sw.js').write_text(sw);print('index',len(html),'cache',h)
