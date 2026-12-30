"""とりかえせ！ワスレモン を組み立てて ../../wasuremon/ に出力する。
使い方：python3 build.py <M PLUS Rounded 1c の フォルダ> <Andika の フォルダ>
書体：npm の @expo-google-fonts/m-plus-rounded-1c と @expo-google-fonts/andika。必要：pip install fonttools brotli playwright（アイコン用）"""
import hashlib,json,re,sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
S=Path(__file__).parent;O=S.parent.parent/'wasuremon';M,A=map(Path,sys.argv[1:3]);(O/'fonts').mkdir(parents=True,exist_ok=True)
NAME='とりかえせ！ワスレモン';SHORT='ワスレモン';C='#ffd21f'
src=(S/'index.html').read_text();q=(S/'q.js').read_text();pen=(S/'../pencil/pencil.js').read_text()
kana={chr(c) for a,b in((0x20,0x7f),(0x3040,0x3100),(0xff01,0xff5f)) for c in range(a,b)}
def font(p,out,chars,fam):
    f=TTFont(p);o=subset.Options();o.flavor='woff2';o.layout_features=['kern','palt','liga'];o.name_IDs=['*'];z=subset.Subsetter(o);z.populate(unicodes=[ord(c) for c in chars]);z.subset(f)
    for n in f['name'].names:
        if n.nameID in(1,3,4,6,16):n.string=fam.replace(' ','') if n.nameID==6 else fam
    f.flavor='woff2';f.save(O/'fonts'/out);cm=f.getBestCmap();print(out,(O/'fonts'/out).stat().st_size,'ない字',''.join(sorted(c for c in chars if ord(c)>0x2fff and ord(c) not in cm)))
chars=set(src+q)|kana
font(M/'500Medium/MPLUSRounded1c_500Medium.ttf','round-500.woff2',chars,'Wasuremon Round');font(M/'800ExtraBold/MPLUSRounded1c_800ExtraBold.ttf','round-800.woff2',chars,'Wasuremon Round')
lat={chr(c) for c in range(0x20,0x7f)}|set('−—–’“”²³π')
font(A/'400Regular/Andika_400Regular.ttf','latin-400.woff2',lat,'Wasuremon Latin');font(A/'700Bold/Andika_700Bold.ttf','latin-700.woff2',lat,'Wasuremon Latin')
(O/'fonts/LICENSE.txt').write_text('M PLUS Rounded 1c\n'+(M/'LICENSE_FONT').read_text()+'\n\nAndika\n'+(A/'LICENSE_FONT').read_text())
face=''.join(f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;src:url(fonts/{f}-{w}.woff2) format("woff2")}}\n' for n,f,ws in(('M PLUS Rounded 1c','round',(500,800)),('Andika','latin',(400,700))) for w in ws)
head=f'''<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="robots" content="noindex">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="{SHORT}">
<meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="theme-color" content="{C}">
'''
def sub(p,r,s):
    s,n=re.subn(p,lambda m:r,s,count=1,flags=re.S);assert n==1,p;return s
h=sub(r'<meta name="claude:search"[^>]*>\n','',src)
h=sub(r'<link rel="stylesheet" href="https://fonts[^>]*>\n',head,h);h=sub(r'<style>\n','<style>\n'+face,h)
h=sub(r'<script src="q.js"></script>','<script>window.WEBAPP=1</script>\n<script id="pencil">\n'+pen+'window.PEN=PENCIL;</script>\n<script>\n'+q+'</script>',h)
h=sub(r'window\.__t=[^\n]*\n','',h)
h=sub(r'</script></body></html>',"if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});\n</script></body></html>",h)
assert 'https://fonts' not in h
(O/'index.html').write_text(h)
# アイコン：アプリの中の絵をそのまま使う
if '--icon' in sys.argv:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':512,'height':512});g.goto((S/'index.html').resolve().as_uri());g.wait_for_selector('.cover .mon');svg=g.evaluate("document.querySelector('.cover .mon').outerHTML")
        g.set_content(f'<body style="margin:0;background:{C};display:grid;place-items:center;height:100vh"><style>.mon{{--lm:#2b2540;width:430px;height:450px;margin-top:-6px}}</style>{svg}');g.screenshot(path=str(O/'icon-512.png'));g.set_viewport_size({'width':180,'height':180});g.evaluate("document.querySelector('.mon').style.cssText='width:151px;height:158px;margin-top:-2px'");g.screenshot(path=str(O/'icon-180.png'));b.close()
json.dump({"id":"./","name":NAME,"short_name":SHORT,"lang":"ja","start_url":"./","scope":"./","display":"standalone","background_color":C,"theme_color":C,"icons":[{"src":f"icon-{n}.png","sizes":f"{n}x{n}","type":"image/png"} for n in(180,512)]},open(O/'manifest.webmanifest','w'),ensure_ascii=False,indent=1)
files=["./","manifest.webmanifest","icon-180.png","icon-512.png",*[f"fonts/{f}" for f in("round-500.woff2","round-800.woff2","latin-400.woff2","latin-700.woff2")]]
v=hashlib.sha256(b''.join((O/(f if f!='./' else 'index.html')).read_bytes() for f in files)).hexdigest()[:8]
sw=(S.parent.parent/'bunpo/sw.js').read_text();sw=re.sub(r"const C='.*?',F=\[.*?\];",f"const C='wasuremon-app-{v}',F={json.dumps(files)};",sw).replace("'bunpo-app-'","'wasuremon-app-'")
(O/'sw.js').write_text(sw);print('index',len(h),'cache',v)
