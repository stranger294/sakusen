"""よみとりの 文章を 組み立てる: stories0.js + stories1〜3.txt -> stories.js
漢字まじりで書いた文（読み上げ用）から、表示用の ひらがなを作る。漢字＜かな＞ で読みを指定できる。
使い方: pip install fugashi unidic-lite ; python yomitori_text.py"""
import re, json, os, fugashi
D = os.path.dirname(os.path.abspath(__file__)) + '/apps/yomitori'
T = fugashi.Tagger()
FIX = {'箱': 'はこ', '母': 'かあ', '私': 'わたし', '風': 'かぜ', '蛙': 'かえる', '月': 'つき', '燕': 'つばめ', '種': 'たね', '蝙蝠': 'こうもり', '甲虫': 'かぶとむし', '角': 'つの', '雄': 'おす', '実': 'み', '明日': 'あした', '日本': 'にほん', '宝物': 'たからもの'}
PHR = [('丸い', 'まるい'), ('一匹', 'いっぴき'), ('一本橋', 'いっぽんばし'), ('一本', 'いっぽん'), ('二本', 'にほん'), ('誕生日', 'たんじょうび'), ('日曜日', 'にちようび'), ('しゃぼん玉', 'しゃぼんだま'), ('兄さん', 'にいさん'), ('父さん', 'とうさん'), ('母さん', 'かあさん'), ('空に なった', 'からに なった'), ('空なの', 'からなの'), ('空に なったんだ', 'からに なったんだ'), ('降りた', 'おりた'), ('降りま', 'おりま'), ('降りな', 'おりな'), ('三時', '3じ'), ('二時', '2じ'), ('四時', '4じ'), ('一時間', '1じかん'), ('四人', 'よにん')]
KJ = re.compile(r'[一-龥々]')
hira = lambda s: ''.join(chr(ord(c) - 96) if 'ァ' <= c <= 'ヶ' else c for c in s)
def kana(s):
    for a, b in PHR: s = s.replace(a, b)
    out = ''
    for part in re.split(r'([一-龥々]+＜[^＞]+＞|\s+|[{}|])', s):
        m = re.match(r'[一-龥々]+＜([^＞]+)＞$', part)
        if m: out += m[1]; continue
        if not part.strip(): out += part; continue
        for w in T(part): t = w.surface; out += t if not KJ.search(t) else FIX.get(t, hira(w.feature.kana or t))
    return out
def voice(s): return re.sub(r'＜[^＞]+＞', '', re.sub(r'\{([^|]+)\|[^}]+\}', r'\1', s)).replace(' ', '')
def parse(path):
    S = []
    for ln in open(path, encoding='utf-8'):
        ln = ln.rstrip('\n'); k, r = ln[:1], ln[2:]
        if k == '@':
            i, t, p, lv = r.split('|'); s = dict(id=i, lv=int(lv), t=kana(t), p=p, b=[], q=[], o=[]); S.append(s)
        elif k == '-': s['b'].append([kana(r), voice(r)])
        elif k == 'm':
            n, bg, ok, no, sp, *x = r.split(' ', 5); s['mv'] = dict(n=int(n), bg=bg, items=[ok, no], ok=[ok, int(sp)])
            if x: s['mv']['x'] = [kana(x[0]), voice(x[0])]
        elif k in 'qx' and ln:
            a = (r.split('|') + ['', ''])[:8]; ev = [int(v) for v in a[5].split(',')]
            # kind, といかけ, こえ, こたえ, かたちちがい, なかみちがい, しょうこ, りゆう, ひっかけの ヒント
            s['q'].append([a[0], kana(a[1]), voice(a[1]), kana(a[2]), kana(a[3]), kana(a[4]), ev, kana(a[6]), kana(a[7])])
        elif k == 'o': s['o'] = [[c.strip().split(' ', 1)[0], kana(c.strip().split(' ', 1)[1])] for c in r.split('|')]
    return S
if __name__ == '__main__':
    A = [s for n in (1, 2, 3) for s in parse(f'{D}/stories{n}.txt')]
    js = open(f'{D}/stories0.js', encoding='utf-8').read()
    js += '\n/* ここから下は yomitori_text.py が stories1〜3.txt から作る */\nSTORY.push(...[\n' + ',\n'.join(json.dumps(s, ensure_ascii=False, separators=(',', ':')) for s in A) + '\n]);\n'
    open(f'{D}/stories.js', 'w', encoding='utf-8').write(js); print(len(A), len(js))
