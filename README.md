# アプリ

ページの中身は暗号化して置いてあります。鍵を入れたブラウザだけで開けます（鍵はアカデミーと共通）。

## 直すとき（Claude 向け）
`index.html` などを直接書き換えないでください。必ず次の順で直します。鍵はリポジトリに書かず、公開ページ・コミット文にも出しません（鍵は Md さんのプロジェクトのメモリ、または「制作物の鍵」スキルにあります。無ければ Md さんに聞く）。

1. `git pull` のあと `LAB_KEY=鍵 node lock.mjs open /tmp/work` … 中身を取り出す（フォルダはリポジトリの外）
2. `/tmp/work` の中のファイルを直す
3. `LAB_KEY=鍵 node lock.mjs close /tmp/work` … 暗号化して戻す
4. `node lock.mjs check` が OK なら、コミットして push

取り出した中身はコミットしません。鍵のかかっていないファイルも push しません。

`index.html` と `content.enc` だけは別の方式です（`tools/content.mjs` を使う）。共通の鍵の部品は `k.js`、同期の部品は `s.js`。
