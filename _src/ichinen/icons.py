from playwright.sync_api import sync_playwright
import json, os
ROOT = os.path.dirname(os.path.abspath(__file__))
APPS={"kakijun":("#ee7a2f","#c2581a","pencil"),"keisan":("#2f6fdf","#1d4fb0","block"),"fukushu":("#0c857b","#07625a","bag"),"yomitori":("#c43f69","#962a4d","book")}
import sys
if sys.argv[1:]: APPS={a:APPS[a] for a in sys.argv[1:]}
core=open(f'{ROOT}/core/core.js',encoding='utf-8').read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
    for app,(c,cd,kind) in APPS.items():
        pg=b.new_page(viewport={"width":512,"height":512})
        pg.set_content(f"""<html><body style="margin:0"><div id=i style="width:512px;height:512px;background:{c};position:relative;overflow:hidden">
        <div style="position:absolute;inset:0;background:radial-gradient(circle,{cd} 0 9px,transparent 10px) 0 0/72px 72px;opacity:.35"></div>
        <div id=m style="position:absolute;left:66px;top:48px;width:380px"></div></div><script>{core}</script>
        <script>document.getElementById('m').innerHTML=ONE.mascot('{kind}','yay')</script></body></html>""")
        pg.wait_for_timeout(200)
        pg.screenshot(path=f"{ROOT}/icons/{app}-512.png",clip={"x":0,"y":0,"width":512,"height":512})
        pg.set_viewport_size({"width":512,"height":512})
    b.close()
from PIL import Image
for app in APPS:
    Image.open(f"{ROOT}/icons/{app}-512.png").resize((180,180),Image.LANCZOS).save(f"{ROOT}/icons/{app}-180.png")
print("ok")
