"""ころころ ふかぼり装置を、ホーム画面から開くウェブアプリとして ../../fukabori/ に出力する。
使い方：python3 build.py <Zen Maru Gothic の ttf があるフォルダ>
書体：npm の @expo-google-fonts/zen-maru-gothic。必要：pip install fonttools brotli。アイコンは icon.html を 512px・180px で画像にしたもの"""
import hashlib,json,re,shutil,sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
S=Path(__file__).parent;O=S.parent.parent/'fukabori';F=Path(sys.argv[1]);(O/'fonts').mkdir(parents=True,exist_ok=True)
s=(S/'app.html').read_text()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
# 使う文字と、自分で書く欄のための、かな・英数字・記号・第一水準の漢字
jis={bytes([a,b]).decode('euc_jp') for a in range(0xb0,0xd0) for b in range(0xa1,0xff) if not(a==0xcf and b>0xd3)}
chars=set(s)|jis|{chr(c) for a,b in((0x20,0x7f),(0x3000,0x3100),(0xff01,0xff5f)) for c in range(a,b)}
W=((500,'500Medium/ZenMaruGothic_500Medium.ttf'),(700,'700Bold/ZenMaruGothic_700Bold.ttf'),(900,'900Black/ZenMaruGothic_900Black.ttf'))
for w,p in W:
    f=TTFont(F/p);o=subset.Options();o.flavor='woff2';o.layout_features=['kern','palt','liga'];o.name_IDs=['*'];q=subset.Subsetter(o);q.populate(unicodes=[ord(c) for c in chars]);q.subset(f)
    f.flavor='woff2';f.save(O/f'fonts/zen-{w}.woff2');cm=f.getBestCmap()
    print(w,(O/f'fonts/zen-{w}.woff2').stat().st_size,'missing',''.join(c for c in set(s) if ord(c)>0x2fff and ord(c) not in cm))
shutil.copy(F/'LICENSE_FONT',O/'fonts/LICENSE.txt')
face=''.join(f'@font-face{{font-family:"Zen Maru Gothic";font-weight:{w};font-display:swap;src:url(fonts/zen-{w}.woff2) format("woff2")}}\n' for w,_ in W)
C='#fcdcc2'
i=s.index('<meta charset');j=s.index('<style>')
s=s[:i]+f'''<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>ころころ ふかぼり装置</title>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="robots" content="noindex">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="ふかぼり装置">
<meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="theme-color" content="{C}">
<style>{face}
/* 画面のはしの丸みや棒をよける */
.top{{padding-top:max(10px,env(safe-area-inset-top))!important}}#pbar{{padding-top:max(10px,env(safe-area-inset-top))!important}}
#panel{{padding-bottom:max(16px,env(safe-area-inset-bottom))!important}}.foot{{padding-bottom:max(40px,env(safe-area-inset-bottom))!important}}
.wrap{{padding-left:max(16px,env(safe-area-inset-left))!important;padding-right:max(16px,env(safe-area-inset-right))!important}}
#a2h{{flex-basis:100%;max-width:620px;margin:0 auto;font-size:15px;line-height:1.7;font-weight:700}}
</style>
'''+s[j:]
r('<div class="foot"><button id="bAdult">おとなの方へ</button></div>','<div class="foot"><button id="bAdult">おとなの方へ</button><p id="a2h" hidden>おとなの方へ：Safariの共有ボタンから「ホーム画面に追加」を選ぶと、アプリとして開けます。記録は、アイコンから開いたほうに別にのこります。</p></div>')
r('記録はこの端末のブラウザの中だけに保存され、閲覧データを消すとなくなります。','記録はこの端末の中だけに保存され、外には送りません。ホーム画面のアイコンを消したり、閲覧データを消したりすると、なくなります。')
r('非公式の試作品です。','非公式のアプリです。')
j=s.index('<script>');s=s[:j]+'<script id="pencil">\n'+(S.parent/'pencil/pencil.js').read_text()+'</script>\n'+s[j:]  # Pencil と手のひら（全アプリ共通）
i=s.rindex('</script>')
s=s[:i]+"""if(!navigator.standalone&&!matchMedia('(display-mode:standalone)').matches)document.getElementById('a2h').hidden=false;
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
"""+s[i:]
(O/'index.html').write_text(s)
json.dump({"id":"./","name":"ころころ ふかぼり装置","short_name":"ふかぼり装置","lang":"ja","start_url":"./","scope":"./","display":"standalone","background_color":C,"theme_color":C,"icons":[{"src":f"icon-{n}.png","sizes":f"{n}x{n}","type":"image/png"} for n in(180,512)]},open(O/'manifest.webmanifest','w'),ensure_ascii=False,indent=1)
files=["./","manifest.webmanifest","icon-180.png","icon-512.png"]+[f'fonts/zen-{w}.woff2' for w,_ in W]
h=hashlib.sha256(b''.join((O/(f if f!='./' else 'index.html')).read_bytes() for f in files)).hexdigest()[:8]
sw=(S.parent.parent/'bunpo/sw.js').read_text();sw,n=re.subn(r"const C='.*?',F=\[.*?\];",lambda _:f"const C='fukabori-app-{h}',F={json.dumps(files)};",sw);assert n==1 and "'bunpo-app-'" in sw
(O/'sw.js').write_text(sw.replace("'bunpo-app-'","'fukabori-app-'"));print('index',len(s),'cache',h)
