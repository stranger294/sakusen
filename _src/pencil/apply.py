"""index.html が元ファイルのアプリ（3行シート・中1の4教科）に pencil.js を入れ直し、sw.js の版の名前を変える。
使い方：python3 _src/pencil/apply.py   ほかのアプリは それぞれの build.py が pencil.js を読み込む。"""
import hashlib, re
from pathlib import Path
R = Path(__file__).resolve().parents[2]; G = (R/'_src/pencil/pencil.js').read_text()
for a, pre in (('.', 'sangyo'), ('bunpo', 'bunpo'), ('eitan', 'eitan'), ('sugaku', 'sugaku'), ('kanji', 'kanji')):
    p = R/a/'index.html'; s = p.read_text()
    s, n = re.subn(r'<script id="pencil">.*?</script>', lambda m: '<script id="pencil">\n' + G + '</script>', s, count=1, flags=re.S); assert n == 1, a
    p.write_text(s); w = R/a/'sw.js'; t = w.read_text(); ver = f"{pre}-app-{hashlib.sha1(s.encode()).hexdigest()[:8]}"
    t, n = re.subn(r"const C='[^']*'", f"const C='{ver}'", t, count=1); assert n == 1, a
    w.write_text(t); print(ver)
