// 教科書データ（レッスン本文・用語集）の暗号化ツール。鍵はリポジトリに置かない。
//   node tools/content.mjs extract <index.html> <out content.js>   … index.html から本文データの行を抜き出す（index.html からは消える）
//   ACADEMY_KEY=... node tools/content.mjs encrypt <content.js> <content.enc>
//   ACADEMY_KEY=... node tools/content.mjs decrypt <content.enc> <content.js>
//   node tools/content.mjs newkey
// content.enc = IV(12バイト) + AES-256-GCM( gzip(content.js) )。index.html の起動処理が同じ形で復号する。
import fs from 'node:fs'; import zlib from 'node:zlib'; import crypto from 'node:crypto';
const [cmd,a,b]=process.argv.slice(2);
const DATA=/^const (GROWTH|WATER|THY|CA|PUB|ADR|DSD|TUM|DM|ST\d+|GN\d+|TERMS) = /;
const key=()=>{ const k=process.env.ACADEMY_KEY; if(!k) throw new Error('ACADEMY_KEY がありません'); const buf=Buffer.from(k,'base64url'); if(buf.length!==32) throw new Error('鍵の長さが違います'); return buf; };
if(cmd==='newkey'){ console.log(crypto.randomBytes(32).toString('base64url')); }
else if(cmd==='extract'){ const lines=fs.readFileSync(a,'utf8').split('\n'); const out=[], keep=[];
  for(const l of lines){ if(DATA.test(l)){ out.push(l); keep.push('/* '+l.match(DATA)[1]+' は content.enc（暗号化）に移動 */'); } else keep.push(l); }
  if(!out.length) throw new Error('本文データの行が見つかりません'); fs.writeFileSync(b,out.join('\n')+'\n'); fs.writeFileSync(a,keep.join('\n')); console.log(out.length+'行を抜き出しました'); }
else if(cmd==='encrypt'){ const iv=crypto.randomBytes(12); const c=crypto.createCipheriv('aes-256-gcm',key(),iv);
  const ct=Buffer.concat([c.update(zlib.gzipSync(fs.readFileSync(a))),c.final(),c.getAuthTag()]); fs.writeFileSync(b,Buffer.concat([iv,ct]));
  console.log('暗号化しました ('+ct.length+' bytes)　版: '+crypto.createHash('sha256').update(ct).digest('hex').slice(0,10)); }
else if(cmd==='decrypt'){ const buf=fs.readFileSync(a); const d=crypto.createDecipheriv('aes-256-gcm',key(),buf.subarray(0,12)); d.setAuthTag(buf.subarray(buf.length-16));
  fs.writeFileSync(b,zlib.gunzipSync(Buffer.concat([d.update(buf.subarray(12,buf.length-16)),d.final()]))); console.log('復号しました'); }
else console.log('使い方は先頭のコメントを見てください');
