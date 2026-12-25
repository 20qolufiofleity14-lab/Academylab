/* 分子代謝栄養学 — プログラム。記録は localStorage mito_v1（../s.js が端末間でそろえる） */
const KEY="mito_v1", INT=[1,3,7,14,30,60,120];
const $=s=>document.querySelector(s);
let S=load();
function load(){ const d={done:{},cards:{},days:[]}; try{ return Object.assign(d,JSON.parse(localStorage.getItem(KEY)||"{}")); }catch(e){ return d; } }
function save(){ localStorage.setItem(KEY,JSON.stringify(S)); }
function today(d=0){ const t=new Date(Date.now()+d*864e5); return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0"); }
function touch(){ const t=today(); if(!S.days.includes(t)){ S.days.push(t); S.days=S.days.slice(-400); } save(); }
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const qsOf=s=>s.q.map((q,i)=>({...q,id:s.id+"_"+i})), dueQ=()=>ST.flatMap(qsOf).filter(q=>S.cards[q.id]&&S.cards[q.id].due<=today());
function grade(id,ok){ const c=S.cards[id]||{b:0}; if(ok){ c.b=Math.min((c.b||0)+1,INT.length); c.due=today(INT[c.b-1]); } else { c.b=0; c.due=today(1); } S.cards[id]=c; touch(); }

/* ---------- 画面 ---------- */
const TABS=[["home","地図",'<ellipse cx="12" cy="12" rx="10" ry="7"/><path d="M5 12c1.5-4 3-4 3.5 0s3 4 3.5 0 3-4 3.5 0 2 3 3.5 0"/>'],["review","復習",'<path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/>']];
let tab="home", stack=[];
function nav(){ const d=dueQ().length; $("#nav").innerHTML=TABS.map(([k,n,ic])=>`<button class="${tab===k?"on":""}" onclick="go('${k}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${ic}</svg><span>${n}${k==="review"&&d?`<span class="badge">${d}</span>`:""}</span></button>`).join(""); }
function go(k){ tab=k; stack=[]; render(); scrollTo(0,0); }
function push(fn){ stack.push(fn); nav(); fn(); scrollTo(0,0); $("#back").style.display="block"; }
$("#back").onclick=()=>{ stack.pop(); if(stack.length) stack[stack.length-1](); else render(); scrollTo(0,0); };
function head(t,s){ $("#ttl").textContent=t; $("#sttl").textContent=s||""; }
const pc=c=>document.documentElement.style.setProperty("--pc",c);
function render(){ nav(); $("#back").style.display="none"; pc("#0f8a7a"); ({home,review})[tab](); }
const SAFE='<p class="safe">学習用の教材です。実際の食事・薬・点滴の変更は、代謝専門医と相談して決めてください。</p>';

/* ---------- 地図 ---------- */
function mapSVG(){ const ok=i=>S.done[ST[i].id]?" ✓":"", hit=(i,b)=>`<g role="button" tabindex="0" aria-label="${ST[i].no} ${ST[i].t}" onclick="open1('${ST[i].id}')" onkeydown="if(event.key==='Enter')open1('${ST[i].id}')">${b}</g>`;
 return `<svg class="pic map" viewBox="0 0 340 330"><ellipse cx="170" cy="190" rx="162" ry="118" fill="#fff6ea" stroke="${O}" stroke-width="6"/>${tx(80,28,"糖")+tx(260,28,"脂肪")+arrow(80,38,80,95,I,4)+arrow(260,38,260,95,I,4)}<path d="M112 152l28 26M228 152l-28 26M170 239v12" stroke="${I}" stroke-width="4" stroke-linecap="round"/>
 ${hit(0,`<rect x="24" y="100" width="122" height="50" rx="16" fill="${R}"/>`+tx(85,131,"① 糖の門"+ok(0),"#fff",16))}${hit(1,`<rect x="190" y="100" width="130" height="50" rx="16" fill="${G}"/>`+tx(255,131,"② 脂肪の門"+ok(1),"#fff",16))}
 ${hit(2,`<circle cx="170" cy="200" r="37" fill="#fff" stroke="${B}" stroke-width="7"/>`+tx(170,197,"③"+ok(2),B,16)+tx(170,216,"回る炉",B,15))}${hit(3,`<rect x="88" y="253" width="164" height="42" rx="14" fill="${B}"/>`+tx(170,280,"④ 発電機"+ok(3),"#fff",17))}${tx(170,327,"エネルギー（ATP）","#b86a0c",18)}</svg>`; }
function open1(id){ push(()=>story(id,0)); }
function home(){ head("分子代謝栄養学","ミトコンドリアから読む"); const n=ST.find(s=>!S.done[s.id]), d=dueQ().length;
 $("#app").innerHTML=`<div class="cols"><div class="card" style="padding-bottom:10px"><h3 style="font-size:19px;margin:0">細胞の発電所をのぞく</h3><p class="mut" style="margin:4px 0">気になる場所をさわると、そこの病気の話が開きます。</p>${mapSVG()}</div>
 <div>${n?`<div class="card"><div class="mut">今日はこれだけ（約3分）</div><h3 style="margin:4px 0 10px;font-size:19px">${n.no} ${n.t}</h3><button class="btn full" onclick="open1('${n.id}')">読む</button></div>`:`<div class="card"><h3>4つとも読みました</h3><p class="mut" style="margin:0">あとは復習で定着させましょう。</p></div>`}
 ${d?`<div class="card"><h3>復習が ${d} 問あります</h3><button class="btn sub full" onclick="go('review')">復習する</button></div>`:""}
 <div class="card more"><h3>つながっているアプリ</h3><a class="btn full v" href="../mol/">分子から病気を読む ›</a><a class="btn full sub" href="../metab/">代謝を診る ›</a></div></div></div>${SAFE}`; }

/* ---------- 話：4歩 ---------- */
function story(id,k){ const s=ST.find(x=>x.id===id), p=s.s[k]; stack[stack.length-1]=()=>story(id,k); pc(s.c); head(s.no+" "+s.t,s.dx);
 $("#app").innerHTML=`<div class="lesson"><div class="st">${STEPN.map((n,i)=>`<button class="${i===k?"on":i<k?"dn":""}" onclick="step('${id}',${i})">${i+1} ${n}</button>`).join("")}</div>
 <div class="card"><h2>${p.h}</h2>${p.pdb?`<div id="viewer"></div><p class="mut" style="margin:6px 0">${p.cap}<br>指でまわせます。</p><div class="vbtns"><button class="btn sm sub" onclick="spinV()">回す・止める</button><button class="btn sm sub" onclick="zoomLig('${p.lig}')">補酵素に寄る</button><button class="btn sm sub" onclick="if(V){V.zoomTo({},500);V.render();}">全体</button></div>`:p.fig}
 <p>${p.p}</p>${p.li?`<ul>${p.li.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}<div class="wd"><b>${p.w[0]}</b>：${p.w[1]}</div></div>
 ${k<3?`<button class="btn full" onclick="step('${id}',${k+1})">次へ：${STEPN[k+1]}</button>`:`<div id="qz"></div><div id="nx"></div>${more(s)}`}</div>`;
 if(p.pdb) p.big?ask3d(p):show3d(p);
 if(k===3) $("#qz").appendChild(quizBlock(qsOf(s),"確認問題",()=>{ S.done[id]=S.done[id]||today(); touch(); nav(); const n=ST.find(x=>!S.done[x.id]);
  $("#nx").innerHTML=n?`<button class="btn full" onclick="stack=[];open1('${n.id}')">次へ：${n.no} ${n.t}</button>`:`<button class="btn full" onclick="go('home')">地図へもどる</button>`; })); }
function step(id,k){ story(id,k); scrollTo(0,0); }
const PF={pdh:["pyr","tca"],fat:["fat","beta","ga2"],tca:["prop","b12","tca"],etc:["etc","tca"]};
function more(s){ return `<div class="card">${pathFig(PF[s.id])}</div><div class="card more"><h3>もっと見る</h3>${s.mol.map(m=>`<a class="btn full v" href="../mol/#l=${m[0]}">分子：${m[1]}</a>`).join("")}${s.met.map(m=>`<a class="btn full sub" href="../metab/#${m[0]}">代謝：${m[1]}</a>`).join("")}
 <div class="clinic"><b class="h">教科書の図で見る（m3のログインが必要）</b>${s.bk.map(b=>`<a href="${MB}${b[1]}" target="_blank" rel="noopener" style="color:#a9540f;font-weight:700">${b[2]} ↗</a><br><span class="mut">『${MN}』${b[0]}ページ</span>`).join("<br>")}</div></div>
 <div class="card src"><h3>根拠</h3>${s.ref.map(r=>Array.isArray(r)?REF.pdb(r[1]):REF[r]).map(r=>`<a href="${r[1]}" target="_blank" rel="noopener">${r[0]} ↗</a>`).join("")}</div>${SAFE}`; }
function quizBlock(qs,label,onDone){ let i=0, right=0; const box=document.createElement("div"); box.className="card quiz";
 function one(){ if(i>=qs.length){ box.innerHTML=`<h3>${label} ${right}/${qs.length}</h3><p class="mut" style="margin:0">間をあけて「復習」に出ます。まちがえた問題は明日です。</p>`; onDone(); return; }
  const q=qs[i]; box.innerHTML=`<div class="qnum">${label} ${i+1}/${qs.length}</div><div class="qq">${q.q}</div>`+shuffle(q.a.map((a,k)=>[a,k])).map(o=>`<button class="opt" data-k="${o[1]}">${o[0]}</button>`).join("")+'<div class="why"></div>'; let lock=0;
  box.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ if(lock) return; lock=1; const ok=b.dataset.k==="0"; if(ok) right++; else b.classList.add("ng"); box.querySelector('[data-k="0"]').classList.add("ok"); grade(q.id,ok);
   const w=box.querySelector(".why"); w.innerHTML=(ok?"⭕ ":"✕ ")+q.w+'<div style="margin-top:10px"><button class="btn sm">次へ</button></div>'; w.querySelector("button").onclick=()=>{ i++; one(); }; }); }
 one(); return box; }
function review(){ head("復習","1・3・7・14・30・60・120日と間をあける"); const d=shuffle(dueQ());
 $("#app").innerHTML='<div class="lesson"><div id="qz"></div></div>';
 if(d.length) $("#qz").appendChild(quizBlock(d,"復習",nav)); else $("#qz").innerHTML=`<div class="card empty"><h3>今日の復習はありません</h3><p>${Object.keys(S.cards).length?"次の復習日になると出てきます。":"話を読んで確認問題を解くと、ここに出てきます。"}</p><button class="btn sub" onclick="go('home')">地図へ</button></div>`; }

/* ---------- 立体構造（RCSB から読みこむ） ---------- */
let V=null, spin=false;
const COL=["#8f9bf0","#f0a7bf","#9ad5c9","#f3c98f","#b9a3e6","#a9c7ee"];
function lib(){ return window.$3Dmol?Promise.resolve():new Promise((ok,ng)=>{ const s=document.createElement("script"); s.src="../mol/3Dmol-min.js"; s.onload=ok; s.onerror=ng; document.head.appendChild(s); }); }
function ask3d(p){ V=null; const el=$("#viewer"); el.innerHTML='<div class="msg"><div><button class="btn">立体構造を出す</button><p style="font-size:12px;margin:8px 0 0">大きなデータなので（約6MB）、Wi-Fiがおすすめです。</p></div></div>'; el.querySelector("button").onclick=()=>show3d(p); }
async function show3d(p){ const el=$("#viewer"); V=null; spin=false; el.innerHTML='<div class="msg">立体構造を読みこみ中…</div>';
 try{ await lib(); const txt=await fetch("https://files.rcsb.org/download/"+p.pdb+".pdb").then(r=>{ if(!r.ok) throw 0; return r.text(); });
  if(!el.isConnected) return; el.innerHTML=""; V=$3Dmol.createViewer(el,{backgroundColor:"white"}); const m=V.addModel(txt,"pdb",p.big?{}:{doAssembly:true,duplicateAssemblyAtoms:true});
  /* 部品ごとに色を分ける。対称操作で増えた部品は sym で見分ける */
  const keys=[]; m.selectedAtoms({hetflag:false}).forEach(a=>{ const q=a.chain+"|"+(a.sym||0); if(!keys.includes(q)) keys.push(q); });
  const colf=a=>COL[Math.max(0,keys.indexOf(a.chain+"|"+(a.sym||0)))%COL.length];
  V.setStyle({},{}); V.setStyle({hetflag:false},{cartoon:{colorfunc:colf,opacity:.95}}); V.setStyle({resn:"MSE"},{cartoon:{colorfunc:colf,opacity:.95}});
  V.addStyle({resn:p.lig},{sphere:{color:"#f2b70c",scale:.95}}); if(p.lig2) V.addStyle({resn:p.lig2},{sphere:{color:p.big?"#f2b70c":"#12a06a",scale:.9}});
  V.zoomTo(); V.render(); el.dataset.parts=keys.length;
 }catch(e){ el.innerHTML=`<div class="msg"><div>立体構造を読みこめませんでした。<br>通信を確かめてください。続きはこのまま読めます。<br><a href="https://www.rcsb.org/3d-view/${p.pdb}" target="_blank" rel="noopener">RCSBで見る ↗</a></div></div>`; } }
function spinV(){ if(V){ spin=!spin; V.spin(spin?"y":false); } }
function zoomLig(r){ if(!V) return; const a=V.selectedAtoms({resn:r})[0]; if(a){ V.zoomTo({resn:r,chain:a.chain},600); V.zoom(.5,600); V.render(); } }
render();
{ const m=/^#s=(\w+)$/.exec(location.hash); if(m&&ST.some(s=>s.id===m[1])) open1(m[1]); }
