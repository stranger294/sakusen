# 1ねんせい シリーズ（共通デザインの元ファイル）

- `core/core.css` … 共通の見た目（じゆうちょうの表紙・ボタン・タブ・シール）。アプリで変えるのは `--c --cd --ct --cs --cl --on` だけ
- `core/core.js` … キャラクター（顔・手足は共通、体だけアプリごと）、はなまる、シール、記録の保存とひかえ、声
- `apps/<名前>/app.html` … アプリごとの画面
- `build.py` … 共通部分を差し込み、使う文字だけの書体・アイコン・manifest・sw.js を作って `out/<名前>/` に出力

新しいアプリを足すときは、`APPS` に色とキャラクターを1行足し、`core.js` の `BODY` と `GEO` に体を1つ足します。

`yomitori` は、見た目と絵の一部を `apps/fukushu/`（`style.css`・`pics.js`）から読み込みます。fukushu 側を直したら yomitori も組み立て直してください。文章は `apps/yomitori/stories0.js` と `stories1〜3.txt`（1〜3か月目）で直し、`yomitori_text.py` で `stories.js` を作ってから組み立てます（fugashi・unidic-lite が必要）。

`kakijun` の流れ（選ぶ→番号なしテスト→間違えたら8回書いて再テスト、自由練習はシールなし）・1日の文字数・6日ごとのアイテムは `apps/kakijun/app.html` の「1にちの もじ・6にちごとの アイテム」にあります。日の数え方と着せ替えの部位は `yomitori` と同じです。書体は `npm/package/`（@fontsource/klee-one）を置いてから組み立てます。

Apple Pencil と手のひらの扱いは、全アプリ共通で `../pencil/pencil.js` にあります（`build.py` が読み込みます）。書く欄は `PENCIL.reject(e)`、選ぶ・動かす操作は `PENCIL.palm(e)` で手を無視します。直したら、1年生向けを組み立て直し、`python3 _src/pencil/apply.py` も動かしてください。
