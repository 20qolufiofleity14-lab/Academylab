// 画面・CSS・プログラム・データをまとめて暗号化するツール。鍵はリポジトリに置かない。
// 公開される index.html は「白い404ページ＋起動処理」だけ。中身はすべて content.enc にある。
//   ACADEMY_KEY=... node tools/content.mjs unpack content.enc <dir>   … 編集用に取り出す（dir はリポジトリの外に置くこと）
//   ACADEMY_KEY=... node tools/content.mjs pack <dir> content.enc      … 暗号化し、index.html の版（VER）も更新
//   node tools/content.mjs newkey
// <dir> の中身：title.txt / head.html（manifest・アイコン等）/ style.css / shell.html（ヘッダー・タブ等）/ content.js（データ）/ app.js（プログラム）
// content.enc = IV(12バイト) + AES-256-GCM( gzip(JSON) )
import fs from 'node:fs'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import path from 'node:path';
const [cmd,a,b]=process.argv.slice(2);
const PARTS={title:'title.txt',head:'head.html',css:'style.css',shell:'shell.html',content:'content.js',app:'app.js'};
const key=()=>{ const k=process.env.ACADEMY_KEY; if(!k) throw new Error('ACADEMY_KEY がありません'); const buf=Buffer.from(k,'base64url'); if(buf.length!==32) throw new Error('鍵の長さが違います'); return buf; };
const dec=f=>{ const buf=fs.readFileSync(f); const d=crypto.createDecipheriv('aes-256-gcm',key(),buf.subarray(0,12)); d.setAuthTag(buf.subarray(buf.length-16));
  return zlib.gunzipSync(Buffer.concat([d.update(buf.subarray(12,buf.length-16)),d.final()])).toString('utf8'); };
if(cmd==='newkey') console.log(crypto.randomBytes(32).toString('base64url'));
else if(cmd==='unpack'){ const o=JSON.parse(dec(a)); fs.mkdirSync(b,{recursive:true}); for(const k in PARTS) fs.writeFileSync(path.join(b,PARTS[k]),o[k]||''); console.log('取り出しました → '+b); }
else if(cmd==='pack'){ const o={}; for(const k in PARTS) o[k]=fs.readFileSync(path.join(a,PARTS[k]),'utf8');
  const iv=crypto.randomBytes(12); const c=crypto.createCipheriv('aes-256-gcm',key(),iv);
  const ct=Buffer.concat([c.update(zlib.gzipSync(Buffer.from(JSON.stringify(o)))),c.final(),c.getAuthTag()]); const out=Buffer.concat([iv,ct]); fs.writeFileSync(b,out);
  const ver=crypto.createHash('sha256').update(out).digest('hex').slice(0,10);
  const idx=path.join(path.dirname(b),'index.html'); if(fs.existsSync(idx)){ const s=fs.readFileSync(idx,'utf8').replace(/VER="[0-9a-f]*"/,'VER="'+ver+'"'); fs.writeFileSync(idx,s); }
  console.log('暗号化しました ('+out.length+' bytes)　VER='+ver); }
else console.log('使い方は先頭のコメントを見てください');
