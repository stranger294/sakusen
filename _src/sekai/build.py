"""世界の国と首都を、ホーム画面から開くウェブアプリとして ../../sekai/ に出力する。
使い方：python3 build.py <M PLUS Rounded 1c のフォルダ> [1ファイル版の出力先]
書体：npm の @expo-google-fonts/m-plus-rounded-1c。必要：pip install fonttools brotli。アイコンは icon.html を512px・180pxで画像にしたもの"""
import base64,hashlib,json,re,sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
S=Path(__file__).parent;O=S.parent.parent/'sekai';F=Path(sys.argv[1]);(O/'fonts').mkdir(parents=True,exist_ok=True)
rows=lambda f:[l.split('|') for l in (S/f).read_text().splitlines() if l and l[0]!='#']
ct=[(r+['']*7)[:7] for r in rows('countries.txt')];ar=rows('areas.txt');M=json.loads((S/'map.json').read_text())
assert len(ct)==197 and {r[0] for r in ct+ar}==set(M['hi']['g']) and all(r[0] in M['cap'] for r in ct),'国の表と地図が合わない'
js=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
s=(S/'app.html').read_text()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
r('/*MAP*/0',js(M));r('/*CT*/0',js(ct));r('/*AR*/0',js(ar))
j=s.index('<script>');s=s[:j]+'<script id="pencil">\n'+(S.parent/'pencil/pencil.js').read_text()+'</script>\n'+s[j:]  # Pencil と手のひら（全アプリ共通）
chars=set(s)|{chr(c) for a,b in((0x20,0x7f),(0x3000,0x3100)) for c in range(a,b)}
W=((500,'500Medium/MPLUSRounded1c_500Medium.ttf'),(800,'800ExtraBold/MPLUSRounded1c_800ExtraBold.ttf'))
for w,p in W:
    f=TTFont(F/p);o=subset.Options();o.flavor='woff2';o.layout_features=['kern','liga'];q=subset.Subsetter(o);q.populate(unicodes=[ord(c) for c in chars]);q.subset(f)
    f.flavor='woff2';f.save(O/f'fonts/round-{w}.woff2');cm=f.getBestCmap();print(w,(O/f'fonts/round-{w}.woff2').stat().st_size,'missing',''.join(c for c in chars if ord(c)>0x2fff and ord(c) not in cm))
(O/'fonts/LICENSE.txt').write_text((S.parent.parent/'bunpo/fonts/LICENSE.txt').read_text())
face=lambda u:''.join(f'@font-face{{font-family:"M PLUS Rounded 1c";font-weight:{w};font-display:swap;src:url({u(w)}) format("woff2")}}\n' for w,_ in W)
T='世界の国と首都';C='#7d9a2c'
base=f'<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>{T}</title>\n'
if len(sys.argv)>2:
    b64=lambda w:'data:font/woff2;base64,'+base64.b64encode((O/f'fonts/round-{w}.woff2').read_bytes()).decode()
    Path(sys.argv[2]).write_text(s.replace('<!--HEAD-->',base+f'<style>{face(b64)}</style>').replace('/*BOOT*/',''))
r('<!--HEAD-->',base+f'''<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="robots" content="noindex">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="世界地図">
<meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="theme-color" content="{C}">
<style>{face(lambda w:f'fonts/round-{w}.woff2')}</style>''')
r('/*BOOT*/',"""if(!navigator.standalone&&!matchMedia('(display-mode:standalone)').matches)$('a2h').hidden=false;
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});""")
(O/'index.html').write_text(s)
json.dump({"id":"./","name":T,"short_name":"世界地図","lang":"ja","start_url":"./","scope":"./","display":"standalone","background_color":C,"theme_color":C,"icons":[{"src":f"icon-{n}.png","sizes":f"{n}x{n}","type":"image/png"} for n in(180,512)]},open(O/'manifest.webmanifest','w'),ensure_ascii=False,indent=1)
files=["./","manifest.webmanifest","icon-180.png","icon-512.png"]+[f'fonts/round-{w}.woff2' for w,_ in W]
h=hashlib.sha256(b''.join((O/(f if f!='./' else 'index.html')).read_bytes() for f in files)).hexdigest()[:8]
sw=(S.parent.parent/'bunpo/sw.js').read_text();sw,n=re.subn(r"const C='.*?',F=\[.*?\];",lambda _:f"const C='sekai-app-{h}',F={json.dumps(files)};",sw);assert n==1 and "'bunpo-app-'" in sw
(O/'sw.js').write_text(sw.replace("'bunpo-app-'","'sekai-app-'"));print('index',len(s),'cache',h)
