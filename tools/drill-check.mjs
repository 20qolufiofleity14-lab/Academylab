// 問題集のデータ確認。資料や問題を足したら、pack の前に実行する。
//   node tools/drill-check.mjs <unpackした dir>/content.js
import fs from 'node:fs';
const src=fs.readFileSync(process.argv[2],'utf8');
const {S,Q}=new Function(src+'\n;return {S:DRILL_SETS,Q:DRILL_Q};')();
const ids=S.flatMap(s=>s.src.map(x=>x[0])), bad=[]; let n=0, long=0;
if(new Set(ids).size!==ids.length) bad.push('資料idが重複');
ids.forEach(i=>{ if(!Q[i]||!Q[i].length) bad.push(i+'：問題がない'); });
for(const k in Q){ if(!ids.includes(k)) bad.push(k+'：棚にない'); const seen=new Set();
  Q[k].forEach(([no,q,o,e,r])=>{ n++; const at=k+'-'+no;
    if(seen.has(no)) bad.push(at+'：番号が重複'); seen.add(no);
    if(!q||!e||!r) bad.push(at+'：問題・解説・出どころのどれかが空');
    if(!Array.isArray(o)||o.length!==4||new Set(o).size!==4) bad.push(at+'：選択肢が4つそろっていない');
    else if(o[0].length>Math.max(...o.slice(1).map(x=>x.length))) long++; }); }
console.log(`${n}問、資料${ids.length}。正解がいちばん長い問題 ${long}（4分の1くらいが目安）`);
if(bad.length){ console.log(bad.join('\n')); process.exit(1); }
