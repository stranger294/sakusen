"""中1地理 くり返しワークの「入れ物」を ../../chiri/ に出力する。教材（ページ画像と答え）はここに置かない。
使い方：python3 build.py <M PLUS Rounded 1c のフォルダ>
書体：npm の @expo-google-fonts/m-plus-rounded-1c。必要：pip install fonttools brotli。アイコンは icon.html を512px・180pxで画像にしたもの"""
import hashlib,json,re,subprocess,sys
from pathlib import Path
S=Path(__file__).parent;O=S.parent.parent/'chiri';F=Path(sys.argv[1]);(O/'fonts').mkdir(parents=True,exist_ok=True)
s=(S/'app.html').read_text()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
r('/*PENCIL*/',(S.parent/'pencil/pencil.js').read_text())
r('/*SHELL*/0','1')
r('<!--PWA-->','''<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="robots" content="noindex">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="default">''')
r('}</script>\n</body>',"if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});\n}</script>\n</body>")
(O/'index.html').write_text(s)
for w in('500','800'):
    f=next(x for x in F.rglob('*.ttf') if w in x.name)
    subprocess.run(['pyftsubset',str(f),f'--text-file={S/"chars.txt"}','--flavor=woff2',f'--output-file={O}/fonts/round-{w}.woff2'],check=True)
(O/'fonts/LICENSE.txt').write_text((S.parent.parent/'bunpo/fonts/LICENSE.txt').read_text())
C='#7650b8'
json.dump({"id":"./","name":"中1地理 くり返しワーク","short_name":"中1地理","lang":"ja","start_url":"./","scope":"./","display":"standalone","background_color":C,"theme_color":C,"icons":[{"src":f"icon-{n}.png","sizes":f"{n}x{n}","type":"image/png"} for n in(180,512)]},open(O/'manifest.webmanifest','w'),ensure_ascii=False,indent=1)
files=["./","manifest.webmanifest","icon-180.png","icon-512.png","fonts/round-500.woff2","fonts/round-800.woff2"]
h=hashlib.sha256(b''.join((O/(f if f!='./' else 'index.html')).read_bytes() for f in files)).hexdigest()[:8]
sw=(S.parent.parent/'bunpo/sw.js').read_text();sw,n=re.subn(r"const C='.*?',F=\[.*?\];",lambda _:f"const C='chiri-app-{h}',F={json.dumps(files)};",sw);assert n==1 and "'bunpo-app-'" in sw
(O/'sw.js').write_text(sw.replace("'bunpo-app-'","'chiri-app-'"));print('cache',h)
