# ころころ ふかぼり装置

- `app.html` … アプリ本体（1ファイル）。直すときはここを直す
- `icon.html` … アイコンの絵。512px と 180px の画像にして `fukabori/icon-512.png` `icon-180.png` に置く
- `build.py` … 書体・manifest・sw.js を付けて `../../fukabori/` に出力する。`python3 build.py <Zen Maru Gothic のフォルダ>`

記録は端末の localStorage（`fukabori_` で始まる名前）だけに残る。名前や形を変えると、今ある記録が読めなくなるので注意。
