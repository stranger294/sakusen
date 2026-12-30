"""1ねんせい シリーズを組み立てる: apps/<name>/app.html + core -> out/<name>/"""
import json, os, re, shutil, hashlib, subprocess, sys
from fontTools import subset
from fontTools.ttLib import TTFont
ROOT = os.path.dirname(os.path.abspath(__file__))
CORE_CSS = open(f"{ROOT}/core/core.css", encoding="utf-8").read()
CORE_JS = open(f"{ROOT}/core/core.js", encoding="utf-8").read()
PENCIL_JS = open(f"{ROOT}/../pencil/pencil.js", encoding="utf-8").read()  # Pencil と手のひら（全アプリ共通）
SRC_ROUND = f"{ROOT}/../../fonts"
SRC_KLEE = f"{ROOT}/npm/package/files/klee-one-japanese-600-normal.woff2"
SRC_KLEE_L = f"{ROOT}/npm/package/files/klee-one-latin-600-normal.woff2"
APPS = {
  "kakijun": dict(name="1ねんせいの かきじゅん", short="かきじゅん", color="#ee7a2f", dark="#c2581a", kind="pencil"),
  "keisan":  dict(name="けいさん 40もん チャレンジ", short="けいさん", color="#2f6fdf", dark="#1d4fb0", kind="block", klee="0123456789"),
  "fukushu": dict(name="1ねんせいの そうふくしゅう", short="そうふくしゅう", color="#0c857b", dark="#07625a", kind="bag", model="keisan",
                  parts={"STYLE": "style.css", "RECO": "reco.js", "PICS": "pics.js", "BANK": "bank.js", "UNITS": "units.js", "MAIN": "main.js"}),
  "yomitori": dict(klee_num=True, name="1ねんせいの よみとり", short="よみとり", color="#c43f69", dark="#962a4d", kind="book",
                  parts={"BASE": "../fukushu/style.css", "STYLE": "style.css", "PICS": "../fukushu/pics.js", "SCENES": "scenes.js", "STORIES": "stories.js", "MAIN": "main.js"}),
}
def sub(src, dst, text, keep_latin=False):
    opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = ["*"]; opt.name_IDs = ["*"]; opt.notdef_outline = True
    f = TTFont(src); s = subset.Subsetter(opt); s.populate(text=text); s.subset(f); f.flavor = "woff2"; f.save(dst)
    return os.path.getsize(dst)
def build(app):
    cfg = APPS[app]; src = f"{ROOT}/apps/{app}"; out = f"{ROOT}/out/{app}"
    shutil.rmtree(out, ignore_errors=True); os.makedirs(f"{out}/fonts")
    html = open(f"{src}/app.html", encoding="utf-8").read()
    rep = {"%%CORE_CSS%%": CORE_CSS, "%%CORE_JS%%": PENCIL_JS + CORE_JS}
    if os.path.exists(f"{src}/data.json"): rep["%%DATA%%"] = open(f"{src}/data.json", encoding="utf-8").read()
    for extra in ("model.json",):
        if os.path.exists(f"{src}/{extra}"): rep["%%MODEL%%"] = open(f"{src}/{extra}", encoding="utf-8").read()
    if cfg.get("model"): rep["%%MODEL%%"] = open(f"{ROOT}/apps/{cfg['model']}/model.json", encoding="utf-8").read()
    for k, f in cfg.get("parts", {}).items(): rep[f"%%{k}%%"] = open(f"{src}/{f}", encoding="utf-8").read()
    for k, v in rep.items(): html = html.replace(k, v)
    # static svg snippets rendered by node from core.js
    for m in set(re.findall(r"%%(HANA|ST\d)%%", html)):
        js = CORE_JS + f"\nconsole.log({'ONE.hanamaru()' if m=='HANA' else 'ONE.sticker(%s,%r)' % (m[2], ['#ee7a2f','#d94f78','#2f72c4'][int(m[2])])})"
        svg = subprocess.run(["node", "-e", "globalThis.navigator={};globalThis.location={protocol:'file:'};globalThis.document={addEventListener(){}};" + js], capture_output=True, text=True).stdout.strip()
        html = html.replace(f"%%{m}%%", svg)
    assert not re.findall(r"%%\w+%%", html), re.findall(r"%%\w+%%", html)
    open(f"{out}/index.html", "w", encoding="utf-8").write(html)
    text = set(html) | set("0123456789")
    jp = "".join(sorted(c for c in text if ord(c) > 0xff))
    sizes = {}
    sizes["round-500"] = sub(f"{SRC_ROUND}/japanese-500.woff2", f"{out}/fonts/round-500.woff2", jp)
    sizes["round-800"] = sub(f"{SRC_ROUND}/japanese-800.woff2", f"{out}/fonts/round-800.woff2", jp)
    lat = "".join(chr(i) for i in range(0x20, 0x7f)) + "‐–—‘’“”…←→↑↓"
    sizes["round-latin-500"] = sub(f"{SRC_ROUND}/latin-500.woff2", f"{out}/fonts/round-latin-500.woff2", lat)
    sizes["round-latin-800"] = sub(f"{SRC_ROUND}/latin-800.woff2", f"{out}/fonts/round-latin-800.woff2", lat)
    klee_text = cfg.get("klee") or jp
    sizes["klee-600"] = sub(SRC_KLEE, f"{out}/fonts/klee-600.woff2", klee_text + "0123456789")
    if cfg.get("klee_num"): sizes["klee-num"] = sub(SRC_KLEE_L, f"{out}/fonts/klee-num.woff2", "0123456789")
    shutil.copy(f"{ROOT}/core/FONTS-LICENSE.txt", f"{out}/fonts/LICENSE.txt")
    # icons
    shutil.copy(f"{ROOT}/icons/{app}-180.png", f"{out}/icon-180.png"); shutil.copy(f"{ROOT}/icons/{app}-512.png", f"{out}/icon-512.png")
    man = {"id": "./", "name": cfg["name"], "short_name": cfg["short"], "lang": "ja", "start_url": "./", "scope": "./", "display": "standalone",
           "orientation": "any", "background_color": cfg["color"], "theme_color": cfg["color"],
           "icons": [{"src": "icon-180.png", "sizes": "180x180", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"}]}
    json.dump(man, open(f"{out}/manifest.webmanifest", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    files = ["./", "manifest.webmanifest", "icon-180.png", "icon-512.png"] + [f"fonts/{n}.woff2" for n in sizes]
    h = hashlib.sha1()
    for f in sorted(os.listdir(out)) + [f"fonts/{x}" for x in sorted(os.listdir(f"{out}/fonts"))]:
        p = f"{out}/{f}"
        if os.path.isfile(p): h.update(open(p, "rb").read())
    ver = f"{app}-app-{h.hexdigest()[:8]}"
    sw = open(f"{ROOT}/core/sw.js", encoding="utf-8").read().replace("%%VER%%", ver).replace("%%PREFIX%%", f"{app}-app-").replace("%%FILES%%", json.dumps(files, ensure_ascii=False))
    open(f"{out}/sw.js", "w", encoding="utf-8").write(sw)
    print(app, ver, f"html {len(html.encode())//1024}KB", {k: f"{v//1024}KB" for k, v in sizes.items()})
for a in (sys.argv[1:] or APPS): build(a)
