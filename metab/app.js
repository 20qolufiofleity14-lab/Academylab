/* 代謝を診る — プログラム。記録は localStorage metab_v1（../s.js が端末間でそろえる） */
const KEY="metab_v1", INT=[1,3,7,14,30,60,120], W={"病態":20,"検査":20,"栄養":25,"薬":20,"フォロー":15};
const $=s=>document.querySelector(s);
let S=load();
function load(){ const d={done:{},cards:{},days:[],ca:{},calc:{n:0,ok:0}}; try{ return Object.assign(d,JSON.parse(localStorage.getItem(KEY)||"{}")); }catch(e){ return d; } }
function save(){ localStorage.setItem(KEY,JSON.stringify(S)); }
function today(d=0){ const t=new Date(Date.now()+d*864e5); return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0"); }
function touch(){ const t=today(); if(!S.days.includes(t)){ S.days.push(t); S.days=S.days.slice(-400); } save(); }
function streak(){ let n=0; for(let i=0;i<800;i++){ if(S.days.includes(today(-i))) n++; else if(i>0) break; } return n; }
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const patQ=(p,i)=>{ const near=PATS.filter(x=>x[3]===p[3]&&x[1]!==p[1]), far=PATS.filter(x=>x[3]!==p[3]); const o=shuffle(near).concat(shuffle(far)).slice(0,3).map(x=>x[1]); return {id:"p_"+i,q:p[0],a:[p[1],...o],c:0,why:p[2]}; };
const ALLQ=[]; LESSONS.forEach(l=>l.q.forEach((q,i)=>ALLQ.push({...q,id:l.id+"_"+i}))); MINI.forEach((m,i)=>ALLQ.push(miniQ(m,i))); ACP.forEach((m,i)=>ALLQ.push(...acQs(i))); EMP.forEach((m,i)=>ALLQ.push(...emQs(i))); FUP.forEach((m,i)=>ALLQ.push(...fuQs(i))); PATS.forEach((p,i)=>ALLQ.push(patQ(p,i)));
const isDue=id=>S.cards[id]&&S.cards[id].due<=today();
const dueQ=()=>ALLQ.filter(q=>isDue(q.id)), dueC=()=>CASES.filter(c=>isDue("c_"+c.id));
function grade(id,ok){ const c=S.cards[id]||{b:0}; if(ok){ c.b=Math.min((c.b||0)+1,INT.length); c.due=today(INT[c.b-1]); } else { c.b=0; c.due=today(1); } S.cards[id]=c; touch(); }
const partOf=id=>PARTS.find(p=>p.id===id);
const KN={G:"ガイドライン",O:"研究",C:"症例報告",R:"総説"};
const refs=a=>a.map(r=>REF[r]).map(r=>`<a class="rf" href="${r.u}" target="_blank" rel="noopener"><em class="${r.k}">${KN[r.k]}</em>${esc(r.t)} ↗</a>`).join("");
const SAFE='<p class="safe">教育用の教材です。症例・基準範囲・ミルクの組成は架空の設定で、実際の治療変更は代謝専門医と相談して決めてください。</p>';

const IC={home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',learn:'<path d="M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>',drill:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',cases:'<path d="M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12h8M8 16h5"/>',review:'<path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/>'};
const TABS=[["home","ホーム"],["learn","学ぶ"],["drill","練習"],["cases","症例"],["review","復習"]];
let tab="home", stack=[];
function nav(){ const d=dueQ().length+dueC().length; $("#nav").innerHTML=TABS.map(([k,n])=>`<button class="${tab===k?"on":""}" onclick="go('${k}')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${IC[k]}</svg><span>${n}${k==="review"&&d?`<span class="badge">${d}</span>`:""}</span></button>`).join(""); }
function go(k){ tab=k; stack=[]; render(); scrollTo(0,0); }
function push(fn){ stack.push(fn); nav(); fn(); scrollTo(0,0); $("#back").style.display="block"; }
$("#back").onclick=()=>{ stack.pop(); if(stack.length) stack[stack.length-1](); else render(); scrollTo(0,0); };
function head(t,s){ $("#ttl").textContent=t; $("#sttl").textContent=s||""; }
const pc=c=>document.documentElement.style.setProperty("--pc",c);
function render(){ nav(); $("#back").style.display="none"; pc("#0f8a7a"); ({home,learn,drill,cases,review})[tab](); }
const nextLesson=()=>LESSONS.find(l=>!S.done[l.id])||null;
const nextCase=()=>CASES.slice().sort((a,b)=>a.lv-b.lv).find(c=>!(S.ca[c.id]&&S.ca[c.id].n))||null;
const star=n=>`<span class="lv">${"★".repeat(n)}${"☆".repeat(3-n)}</span>`;

/* ---------- ホーム ---------- */
const EARLY=["ac","p0","fu","em"], lsOf=k=>LESSONS.filter(l=>k==="more"?!EARLY.includes(l.part):l.part===k), lsDone=k=>lsOf(k).filter(l=>S.done[l.id]).length, miniDone=()=>MINI.filter((m,i)=>S.cards["m_"+i]).length, acDone=()=>ACP.filter((m,i)=>S.cards["acb_"+i]).length, fuDone=()=>FUP.filter((m,i)=>S.cards["fub_"+i]).length, emDone=()=>EMP.filter((m,i)=>S.cards["emb_"+i]).length;
/* [名前, 説明, 済, 全部, 一覧への移動, 種類] */
function steps(){ const L=(t,s,k)=>[t,s,lsDone(k),lsOf(k).length,"go('learn')","l:"+k];
 return [L("アシルカルニチン分析","何を測っているか、から","ac"),["グラフを読む練習","検査表を見て2問ずつ",acDone(),ACP.length,"go('drill')","acRun"],L("代謝のはじめの一歩","1話2分の図つき","p0"),["ミニ症例","1場面1問、ヒントつき",miniDone(),MINI.length,"go('cases')","miniRun"],L("平時の外来","元気な時に、何を見て何を変えるか","fu"),["平時の外来の練習","「今日どうする？」を選ぶ",fuDone(),FUP.length,"go('drill')","fuRun"],L("救急の5つの検査","1つの検査に、聞くことは1つ","em"),["5つをまとめて読む練習","救急の検査表を見て2問ずつ",emDone(),EMP.length,"go('drill')","emRun"],L("くわしく学ぶ","検査・栄養・病気ごと","more"),["じっくり症例","外来の判断を通しで",CASES.filter(c=>S.ca[c.id]&&S.ca[c.id].n).length,CASES.length,"go('cases')","case"]]; }
function home(){ head("代謝を診る","1日1つ、ゼロから");
 const st=steps(), cur=st.findIndex(x=>x[2]<x[3]), k=cur<0?"":st[cur][5], nc=nextCase(), d=dueQ().length+dueC().length;
 const nl=k[0]==="l"&&lsOf(k.slice(2)).find(l=>!S.done[l.id]);
 const big=(m,t,b,f)=>`<div class="mut">${m}</div><h3 style="margin:4px 0 10px;font-size:19px">${t}</h3><button class="btn full" onclick="${f}">${b}</button>`;
 const now=nl?big(`今日はこれだけ（約${nl.min}分）`,esc(nl.title),"読む",`tab='learn';push(()=>lesson('${nl.id}'))`)
  :k==="acRun"?big("今日はこれだけ（2人分）","グラフを読む練習","やってみる","tab='drill';push(()=>acRun())")
  :k==="fuRun"?big("今日はこれだけ（2人分）","平時の外来「今日どうする？」","やってみる","tab='drill';push(()=>fuRun())")
  :k==="emRun"?big("今日はこれだけ（2人分）","5つの検査をまとめて読む","やってみる","tab='drill';push(()=>emRun())")
  :k==="miniRun"?big("今日はこれだけ（3問）","ミニ症例","やってみる","tab='cases';push(()=>miniRun())")
  :k==="case"?big(`今日の症例 ${star(nc.lv)}`,esc(nc.title),"解く",`tab='cases';push(()=>caseView('${nc.id}'))`)
  :`<h3>全部ひととおり終わりました</h3><p class="mut">あとは復習で定着させましょう。</p>`;
 $("#app").innerHTML=`<div class="cols"><div><div class="card" style="border-color:#bfe0da;padding:18px">${now}</div>
 ${d?`<div class="card"><h3>復習が ${d} 件あります</h3><button class="btn sub full" onclick="go('review')">復習する</button></div>`:""}
 ${lsDone("fu")<lsOf("fu").length||fuDone()<FUP.length?`<div class="card"><h3>平時の管理を先にやる</h3><p class="mut" style="margin:0 0 10px">外来で何を見て、何を変えるか（話 ${lsDone("fu")}/${lsOf("fu").length}、練習 ${fuDone()}/${FUP.length}）</p><button class="btn sub full" onclick="${lsDone("fu")<lsOf("fu").length?`tab='learn';push(()=>lesson('${(lsOf("fu").find(l=>!S.done[l.id])||{}).id}'))`:"tab='drill';push(()=>fuRun())"}">ここから始める</button></div>`:""}
 <div class="card" onclick="push(()=>cards())" style="cursor:pointer"><div class="case-li"><div class="t"><b>病気ごとの外来カード</b><span>糖原病・シトリン欠損症も。目標・間隔・備えを1枚で</span></div><span style="color:var(--mut)">›</span></div></div>
 <a class="card" href="../mito/" style="display:block;color:inherit;text-decoration:none"><div class="case-li"><div class="t"><b>ミトコンドリアの地図</b><span>形・補酵素・検査・食事と薬を、1本につなげる</span></div><span style="color:var(--mut)">›</span></div></a>
 <div class="card" onclick="push(()=>words())" style="cursor:pointer"><div class="case-li"><div class="t"><b>ことば</b><span>NH₃、tHcy、C3…略語が出てきたらここで</span></div><span style="color:var(--mut)">›</span></div></div></div>
 <div><div class="card"><div class="ph" style="display:flex;justify-content:space-between"><h3>進み具合</h3><span class="mut">${streak()}日連続</span></div>${st.map((x,i)=>`<div class="li ${x[2]>=x[3]?"done":""}" onclick="${x[4]}" style="${cur>=0&&i>cur?"opacity:.55":""}"><div class="n">${x[2]>=x[3]?"✓":i+1}</div><div class="t">${x[0]}<div class="m" style="font-weight:400">${x[1]}</div></div><div class="m">${x[2]}/${x[3]}</div></div>`).join("")}<p class="mut" style="margin:8px 0 0">薄い段階は、今は気にしなくて大丈夫です。</p></div></div></div>${SAFE}`; }
function words(){ head("ことば","略語と用語"); const g=[...new Set(WORDS.map(w=>w[0]))];
 $("#app").innerHTML='<div class="cols">'+g.map(k=>`<div class="card"><h3>${k}</h3><table class="kv">${WORDS.filter(w=>w[0]===k).map(w=>`<tr><td>${w[1]}</td><td>${w[2]}</td></tr>`).join("")}</table></div>`).join("")+'</div>'; }
function acRun(){ head("グラフを読む練習","①C0は足りる？ ②線を超えた棒は？"); const ix=ACP.map((m,i)=>i), fr=ix.filter(i=>!S.cards["acb_"+i]), qs=(fr.length?fr:shuffle(ix)).slice(0,2);
 $("#app").innerHTML='<div class="lesson"><div id="qz"></div><p class="mut">数値と目安は教材用の架空です。実際は検査した施設の基準で読みます。</p></div>'; $("#qz").appendChild(quizBlock(qs.flatMap(acQs),"グラフを読む",()=>$("#qz").insertAdjacentHTML("beforeend",`<div class="row"><button class="btn" onclick="acRun()">もう2人</button><button class="btn sub" onclick="go('home')">今日はここまで</button></div>`))); }
function fuRun(){ head("平時の外来","伸びる・食べる・飲む・測る・備える"); const ix=FUP.map((m,i)=>i), fr=ix.filter(i=>!S.cards["fub_"+i]), qs=(fr.length?fr:shuffle(ix)).slice(0,2);
 $("#app").innerHTML='<div class="lesson"><div id="qz"></div><p class="mut">症例は架空です。実際の変更は、代謝専門医と相談して決めてください。</p></div>'; $("#qz").appendChild(quizBlock(qs.flatMap(fuQs),"平時の外来",()=>$("#qz").insertAdjacentHTML("beforeend",`<div class="row"><button class="btn" onclick="fuRun()">もう2人</button><button class="btn sub" onclick="go('home')">今日はここまで</button></div>`))); }
const FIVE=["伸びる","食べる","飲む","測る","備える"];
function cards(){ head("病気ごとの外来カード","診察の前に、1枚だけ見る");
 $("#app").innerHTML=["アミノ酸の病気","有機酸の病気","脂肪酸の病気","糖の病気","エネルギーの病気","金属の病気"].map(g=>`<div class="card"><h3>${g}</h3>${CARDS.filter(c=>c.g===g).map(c=>`<div class="li" onclick="push(()=>cardOf('${c.id}'))"><div class="t">${c.n}<div class="m" style="font-weight:400">${c.s}</div></div><div class="m">›</div></div>`).join("")}</div>`).join("")+SAFE; }
function cardOf(id){ const c=CARDS.find(x=>x.id===id); head(c.n,c.s);
 $("#app").innerHTML=`<div class="lesson"><div class="card" style="--pc:#8a4bb5"><h3>まず見る数字</h3><div class="big">${c.main}</div>${pathFig(c.id)}${c.r.map((x,i)=>`<h4>${i+1}. ${FIVE[i]}</h4><p style="margin:2px 0 8px">${x}</p>`).join("")}<h4>ほかに</h4>${c.more[0]==="<"?c.more:`<p>${c.more}</p>`}${c.diff?`<h4>出典によるちがい</h4><p>${c.diff}</p>`:""}${bookFig(c.id)}<h4>根拠</h4>${refs(c.ref)}</div>${SAFE}</div>`; }
/* 外来の計算シート：入力は端末にも同期にも残さない */
function sheet(){ head("外来の計算シート","体重で割り直す"); const I=(id,l,u)=>`<label class="sh"><span>${l}</span><input id="sh_${id}" inputmode="decimal" autocomplete="off"><em>${u}</em></label>`;
 $("#app").innerHTML=`<div class="cols"><div class="card"><h3>体重</h3>${I("w0","前回","kg")}${I("w1","今日","kg")}<h3>今の1日量</h3>${I("nm","母乳・一般乳","mL")}${I("nc","その蛋白","g/100 mL")}${I("nf","食事の自然蛋白","g")}${I("sm","特殊ミルク","mL")}${I("sc","その蛋白相当量","g/100 mL")}${I("kc","カロリー合計","kcal")}${I("d1","薬 A","mg")}${I("d2","薬 B","mg")}${I("d3","薬 C","mg")}</div><div class="card"><h3>体重あたり</h3><div id="sh_o"></div><p class="mut">1日量が前回から同じ場合の比べ方です。割り算だけで、よい・悪いの判定はしません。入力は保存も同期もされません。名前は入れないでください。</p></div></div>`;
 const v=k=>num($("#sh_"+k).value), ok=x=>isFinite(x)&&x>0, calc=()=>{ const w0=v("w0"),w1=v("w1"), z=x=>ok(x)?x:0; if(!ok(w1)){ $("#sh_o").innerHTML='<p class="mut">今日の体重を入れると出ます。</p>'; return; }
  const n=z(v("nm"))*z(v("nc"))/100+z(v("nf")), s=z(v("sm"))*z(v("sc"))/100, rows=[["自然蛋白",n,"g",2],["特殊ミルク由来",s,"g",2],["蛋白の合計",n+s,"g",2],["カロリー",z(v("kc")),"kcal",0],["薬 A",z(v("d1")),"mg",0],["薬 B",z(v("d2")),"mg",0],["薬 C",z(v("d3")),"mg",0]].filter(r=>r[1]>0), f=(x,d)=>d||x>=10?x.toFixed(d):x.toFixed(1);
  $("#sh_o").innerHTML=(ok(w0)?`<p>体重は ${w0} → ${w1} kg。同じ量なら、体重あたりは <b>${Math.abs((w0/w1-1)*100).toFixed(0)}% ${w1>=w0?"減っています":"増えています"}</b>。</p>`:"")+(rows.length?`<table class="tb"><tr><th></th>${ok(w0)?"<th>前回の体重</th>":""}<th>今日の体重</th></tr>${rows.map(r=>`<tr><td>${r[0]}<br><span class="mut">${r[2]}/kg/日</span></td>${ok(w0)?`<td>${f(r[1]/w0,r[3])}</td>`:""}<td style="font-weight:700">${f(r[1]/w1,r[3])}</td></tr>`).join("")}</table>`:'<p class="mut">量を入れると、割り算が出ます。</p>'); };
 document.querySelectorAll(".sh input").forEach(e=>e.oninput=calc); calc(); }
function emRun(){ head("5つをまとめて読む","迷ったらヒントを押す"); const ix=EMP.map((m,i)=>i), fr=ix.filter(i=>!S.cards["emb_"+i]), qs=(fr.length?fr:shuffle(ix)).slice(0,2);
 $("#app").innerHTML='<div class="lesson"><div id="qz"></div><p class="mut">数値と目安は教材用の架空です。実際は検査した施設の基準で読みます。</p></div>'; $("#qz").appendChild(quizBlock(qs.flatMap(emQs),"まとめて読む",()=>$("#qz").insertAdjacentHTML("beforeend",`<div class="row"><button class="btn" onclick="emRun()">もう2人</button><button class="btn sub" onclick="go('home')">今日はここまで</button></div>`))); }
function miniRun(){ head("ミニ症例","1場面1問。迷ったらヒントを押す"); const ix=MINI.map((m,i)=>i), fr=ix.filter(i=>!S.cards["m_"+i]), qs=(fr.length?fr:shuffle(ix)).slice(0,3);
 $("#app").innerHTML='<div class="lesson"><div id="qz"></div></div>'; $("#qz").appendChild(quizBlock(qs.map(i=>miniQ(MINI[i],i)),"ミニ症例",()=>$("#qz").insertAdjacentHTML("beforeend",`<div class="row"><button class="btn" onclick="miniRun()">もう3問</button><button class="btn sub" onclick="go('home')">今日はここまで</button></div>`))); }

/* ---------- 学ぶ ---------- */
const partCard=p=>{ const ls=LESSONS.filter(l=>l.part===p.id), dn=ls.filter(l=>S.done[l.id]).length;
  return `<div class="card part" style="--pc:${p.color}"><div class="ph"><h3>${p.no?p.no+"部　":""}${p.title}</h3><span>${dn}/${ls.length}</span></div><p class="s">${p.sub}</p><div class="bar"><i style="width:${dn/ls.length*100}%"></i></div><div style="margin-top:6px">${ls.map((l,i)=>`<div class="li ${S.done[l.id]?"done":""}" onclick="push(()=>lesson('${l.id}'))"><div class="n">${S.done[l.id]?"✓":i+1}</div><div class="t">${esc(l.title)}</div><div class="m">${l.min}分</div></div>`).join("")}</div></div>`; };
const later=(open,t,h)=>`<details class="later" ${open?"open":""}><summary>${t}</summary>${h}</details>`;
function learn(){ head("学ぶ","上から順に"); const P=k=>PARTS.find(p=>p.id===k), all=k=>lsDone(k)>=lsOf(k).length;
 $("#app").innerHTML=partCard(P("ac"))+later(all("ac"),"次の段階：代謝のはじめの一歩（1話2分）",partCard(P("p0")))+later(true,"平時の外来（先にここからでも大丈夫）",partCard(P("fu")))+later(all("p0"),"その次：救急の5つの検査（1話2〜3分）",partCard(P("em")))+later(all("em"),"そのあと：くわしく学ぶ（1話5〜8分）",'<div class="cols">'+PARTS.filter(p=>p.no).map(partCard).join("")+'</div>'); }
function quizBlock(qs,label,onDone){ let i=0,right=0; const box=document.createElement("div"); box.className="card quiz";
 function one(){ if(i>=qs.length){ box.innerHTML=`<h3>${label} ${right}/${qs.length}</h3><p class="mut">まちがえた問題は明日、合った問題は間をあけて「復習」に出ます。</p>`; onDone&&onDone(right); return; }
  const q=qs[i], ord=shuffle(q.a.map((a,k)=>({a,k}))); let lock=false;
  box.innerHTML=`<div class="qnum">${label} ${i+1}/${qs.length}</div>${q.pre||""}<div class="qq">${esc(q.q)}</div>`+ord.map(o=>`<button class="opt" data-k="${o.k}">${esc(o.a)}</button>`).join("")+(q.hint?`<button class="btn sub sm hb" style="margin-top:6px">💡 ヒント</button>`:"")+`<div class="why" style="display:none"></div>`;
  const hb=box.querySelector(".hb"); if(hb) hb.onclick=()=>{ hb.outerHTML=`<div class="hint">💡 ${esc(q.hint)}</div>`; };
  box.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ if(lock) return; lock=true; const ok=+b.dataset.k===q.c; if(ok) right++;
   box.querySelectorAll(".opt").forEach(x=>{ if(+x.dataset.k===q.c) x.classList.add("ok"); }); if(!ok) b.classList.add("ng"); const hh=box.querySelector(".hb"); if(hh) hh.remove(); grade(q.id,ok); nav();
   const w=box.querySelector(".why"); w.style.display="block"; w.innerHTML=(ok?"⭕ ":"✕ ")+esc(q.why)+`<div style="margin-top:10px"><button class="btn sm">次へ</button></div>`; w.querySelector("button").onclick=()=>{ i++; one(); }; }); }
 one(); return box; }
function lesson(id){ const l=LESSONS.find(x=>x.id===id), p=partOf(l.part); pc(p.color); head(l.title,p.no?p.no+"部 "+p.title:p.title);
 $("#app").innerHTML=`<div class="lesson"><div class="card"><span class="tag">${p.no?p.no+"部":p.title}　約${l.min}分</span><h2>${esc(l.title)}</h2>${l.body}<div class="clinic"><b class="h">外来で使う</b>${l.clinic}</div>${pathFig(l.id)}${bookFig(l.id)}${l.ref.length?"<h4>根拠</h4>"+refs(l.ref):""}<button class="btn sub sm" style="margin-top:10px" onclick="push(()=>words())">ことばを調べる</button></div><div id="qz"></div><div id="nx"></div></div>`;
 $("#qz").appendChild(quizBlock(l.q.map((q,i)=>({...q,id:l.id+"_"+i})),"確認問題",()=>{ S.done[l.id]=S.done[l.id]||today(); touch(); nav(); const n=nextLesson(), early=EARLY.includes(l.part), go2=n&&(!early||n.part===l.part);
  $("#nx").innerHTML=(early?'<p class="mut" style="text-align:center">今日はここまででも十分です</p>':"")+(go2?`<button class="btn full" onclick="push(()=>lesson('${n.id}'))">次へ：${esc(n.title)}</button>`:l.part==="ac"?`<button class="btn full" onclick="tab='drill';push(()=>acRun())">グラフを読む練習へ</button>`:l.part==="p0"?`<button class="btn full" onclick="tab='cases';push(()=>miniRun())">ミニ症例へ進む</button>`:l.part==="fu"?`<button class="btn full" onclick="tab='drill';push(()=>fuRun())">外来の場面でやってみる</button>`:l.part==="em"?`<button class="btn full" onclick="tab='drill';push(()=>emRun())">5つの検査をまとめて読む</button>`:`<button class="btn full" onclick="go('cases')">症例へ進む</button>`); })); }

/* ---------- 練習 ---------- */
function drill(){ head("練習","読む速さと計算を体に入れる"); const seen=PATS.filter((p,i)=>S.cards["p_"+i]).length;
 $("#app").innerHTML=`<div class="lesson"><div class="card"><div class="drill" style="grid-template-columns:1fr"><button onclick="push(()=>acRun())"><b>アシルカルニチンのグラフを読む</b><span>まずはここから。ヒントつき、2人分ずつ（${acDone()}/${ACP.length}）</span></button><button onclick="push(()=>fuRun())"><b>平時の外来「今日どうする？」</b><span>安定期の子を見て、次の一手を選ぶ（${fuDone()}/${FUP.length}）</span></button><button onclick="push(()=>sheet())"><b>外来の計算シート</b><span>体重で割り直して、前回とくらべる。入力は保存されません</span></button><button onclick="push(()=>emRun())"><b>救急の5つの検査をまとめて読む</b><span>血糖・ガス・アンモニア・乳酸・ケトン。採血の失敗も混ざっています（${emDone()}/${EMP.length}）</span></button><button onclick="push(()=>patDrill())"><b>検査パターン</b><span>検査の組み合わせから病気を当てる。8問ずつ（${seen}/${PATS.length} 出題ずみ）</span></button><button onclick="push(()=>calcDrill())"><b>計算ドリル</b><span>自然蛋白と特殊ミルク、mg/kg/日、増量後のmL、糖の投与速度。数字は毎回変わる（これまで ${S.calc.ok}/${S.calc.n} 正解）</span></button></div></div></div>`; }
function patDrill(){ head("検査パターン","8問ずつ"); const idx=PATS.map((p,i)=>i), fresh=shuffle(idx.filter(i=>!S.cards["p_"+i])), seen=shuffle(idx.filter(i=>S.cards["p_"+i]));
 $("#app").innerHTML='<div class="lesson"><div id="qz"></div></div>'; $("#qz").appendChild(quizBlock(fresh.concat(seen).slice(0,8).map(i=>patQ(PATS[i],i)),"検査パターン",()=>$("#qz").insertAdjacentHTML("beforeend",'<button class="btn full" onclick="patDrill()">もう8問</button>'))); }
const rnd=(a,b,s)=>+(a+Math.round(Math.random()*((b-a)/s))*s).toFixed(4), r2=x=>Math.round(x*100)/100, r1=x=>Math.round(x*10)/10, r0=x=>Math.round(x);
const CALC=[
 ()=>{ const w=rnd(6,12,.5),a=rnd(200,600,50),pa=rnd(1.6,2.2,.1),b=rnd(200,600,50),pb=1.5,f=rnd(1,6,.5); return {t:"自然蛋白と特殊ミルクを分ける",q:`体重 ${w} kg。特殊ミルク（蛋白相当量 ${pa} g/100 mL）${a} mL、一般乳（${pb} g/100 mL）${b} mL、離乳食の蛋白 ${f} g。`,f:[["自然蛋白","g/kg/日",(b*pb/100+f)/w,.03],["特殊ミルク由来","g/kg/日",a*pa/100/w,.03]],why:`自然蛋白＝（${b}×${pb}/100＋${f}）÷${w}＝${r2((b*pb/100+f)/w)}<br>特殊ミルク＝${a}×${pa}/100÷${w}＝${r2(a*pa/100/w)}`}; },
 ()=>{ const a=rnd(200,600,50),b=rnd(200,600,50),pa=rnd(1.8,2.4,.1),pb=rnd(1.3,1.6,.1),A=a*pa/100,B=b*pb/100; return {t:"mL比と蛋白比は違う",q:`特殊ミルク（${pa} g/100 mL）${a} mL と一般乳（${pb} g/100 mL）${b} mL だけを飲んでいます。`,f:[["特殊ミルクのmLの割合","%",a/(a+b)*100,1.5],["特殊ミルクの蛋白の割合","%",A/(A+B)*100,1.5]],why:`mL：${a}÷${a+b}＝${r0(a/(a+b)*100)}%<br>蛋白：${r2(A)}÷（${r2(A)}＋${r2(B)}）＝${r0(A/(A+B)*100)}%`}; },
 ()=>{ const w0=rnd(5,12,.5),k=[100,150,200,250][rnd(0,3,1)],d=w0*k,w=+(w0*rnd(1.15,1.45,.05)).toFixed(1); return {t:"体重が増えたら薬は薄まる",q:`体重 ${w0} kg のとき ${k} mg/kg/日で始め、量は ${d} mg/日のまま。今の体重は ${w} kg。`,f:[["今の量","mg/kg/日",d/w,k*.02],[`${k} mg/kg/日に戻す量`,"mg/日",k*w,k*w*.02]],why:`今：${d}÷${w}＝${r0(d/w)} mg/kg/日<br>戻す量：${k}×${w}＝${r0(k*w)} mg/日`}; },
 ()=>{ const w=rnd(4,14,.5),k=[.3,.35,.4,.5][rnd(0,3,1)],c=[1,5][rnd(0,1,1)]; return {t:"OH-Cblの量と注射のmL",q:`体重 ${w} kg。OH-Cblを ${k} mg/kg/日にします。製剤の濃度は ${c} mg/mL。`,f:[["1日の量","mg/日",w*k,w*k*.03],["注射の量","mL/日",w*k/c,w*k/c*.03]],why:`${w}×${k}＝${r2(w*k)} mg/日、÷${c}＝${r2(w*k/c)} mL/日。濃度が低いと、体重とともに注射の量が負担になります。`}; },
 ()=>{ const w=rnd(6,14,.5),m=rnd(500,900,50),e=rnd(66,72,1),f=rnd(100,400,50),E=m*e/100+f; return {t:"エネルギー",q:`体重 ${w} kg。ミルク合計 ${m} mL（${e} kcal/100 mL）、食事 ${f} kcal。`,f:[["総エネルギー","kcal/kg/日",E/w,E/w*.02]],why:`（${m}×${e}/100＋${f}）÷${w}＝${r0(E/w)} kcal/kg/日`}; },
 ()=>{ const w=rnd(4,18,.5),g=rnd(6,10,1),c=[10,12.5][rnd(0,1,1)],v=g*w*60/(c*10); return {t:"糖の投与速度",q:`体重 ${w} kg。${c}%ブドウ糖液で ${g} mg/kg/分にします。`,f:[["輸液の速度","mL/時",v,v*.02]],why:`${g}×${w}×60＝${r0(g*w*60)} mg/時。${c}%は ${c*10} mg/mL なので ${r1(v)} mL/時。水分量と電解質も必ず合わせて決めます。`}; },
 ()=>{ const w=rnd(6,12,.5),a=rnd(100,400,50),pa=rnd(1.8,2.2,.1),pb=1.5,ea=68,eb=67,A=a*pa/100; return {t:"置き換えの設計",q:`体重 ${w} kg。特殊ミルク（${pa} g・${ea} kcal/100 mL）${a} mL をやめ、同じ蛋白量を一般乳（${pb} g・${eb} kcal/100 mL）で入れます。`,f:[["必要な一般乳","mL",A/pb*100,A/pb*2],["エネルギーの増減（増は＋）","kcal/日",A/pb*eb-a*ea/100,6]],why:`蛋白 ${r2(A)} g ÷ ${pb} ×100＝${r0(A/pb*100)} mL<br>エネルギー：${r0(A/pb*eb)}−${r0(a*ea/100)}＝${r0(A/pb*eb-a*ea/100)} kcal/日`}; }
];
const num=s=>parseFloat(String(s).replace(/[０-９．－]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/[，,＋+]/g,"").replace(/[−ー]/g,"-"));
const fmt=x=>Math.abs(x)>=100?String(r0(x)):Math.abs(x)>=5?String(r1(x)):String(r2(x));
const numRows=f=>f.map((x,i)=>`<div class="numrow"><span>${esc(x[0])}</span><input type="text" inputmode="decimal" autocomplete="off" aria-label="${esc(x[0])}" data-i="${i}"><i>${esc(x[1])}</i></div>`).join("");
function checkNum(box,f){ let ok=0; box.querySelectorAll(".numrow input").forEach((el,i)=>{ const v=num(el.value), good=Math.abs(v-f[i][2])<=f[i][3]+1e-9; el.classList.add(good?"ok":"ng"); el.readOnly=true; if(good) ok++; }); return ok; }
const ansLine=f=>"答え："+f.map(x=>`${esc(x[0])} <b>${fmt(x[2])}</b> ${esc(x[1])}`).join("、")+"<br>";
let calcI=0;
function calcDrill(){ head("計算ドリル","数字は毎回変わります。電卓を使ってOK"); const c=CALC[calcI++%CALC.length]();
 $("#app").innerHTML=`<div class="lesson"><div class="card" id="cb"><div class="qnum">${esc(c.t)}</div><div class="qq">${esc(c.q)}</div>${numRows(c.f)}<button class="btn full" id="ck">答え合わせ</button><div id="cw"></div></div><p class="mut" style="text-align:center">ミルクの組成は架空の設定です</p></div>`;
 $("#ck").onclick=()=>{ const n=checkNum($("#cb"),c.f), ok=n===c.f.length; S.calc.n++; if(ok) S.calc.ok++; touch(); $("#ck").remove(); $("#cw").innerHTML=`<div class="why">${ok?"⭕ ":"✕ "}${ansLine(c.f)}${c.why}</div><button class="btn full" style="margin-top:10px" onclick="calcDrill()">次の問題</button>`; }; }

/* ---------- 症例 ---------- */
function cases(){ head("症例","まずはミニ症例から"); const md=miniDone();
 $("#app").innerHTML=`<div class="card"><h3>ミニ症例</h3><p class="mut" style="margin:0 0 10px">1場面1問の3択。ヒントつき。3問ずつ（${md}/${MINI.length}）</p><button class="btn full" onclick="push(()=>miniRun())">${md?"続ける":"やってみる"}</button></div>`+later(md>=MINI.length,"次の段階：じっくり症例（1例15分ほど）",`<p class="mut" style="margin:4px 4px 0">★が少ないものから。全部架空の症例です。80点以上で合格、間をあけてもう一度出ます。</p><div class="cols" style="gap:0 18px">`+CASES.slice().sort((a,b)=>a.lv-b.lv).map(c=>{ const r=S.ca[c.id]; return `<div class="card" onclick="push(()=>caseView('${c.id}'))" style="cursor:pointer"><div class="case-li"><div class="t"><b>${r&&r.n?(r.best>=80?"✓ ":""):""}${esc(c.title)}</b><span>${star(c.lv)}　${esc(c.dx)}・${esc(c.age)}</span></div><span style="color:var(--mut)">${r&&r.n?r.best+"点":""} ›</span></div></div>`; }).join("")+'</div>')+SAFE; }
const tbl=t=>`<table class="tb"><tr>${t.h.map(x=>`<th>${x}</th>`).join("")}</tr>${t.r.map(y=>`<tr>${y.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;
const caseInfo=c=>`<span class="tag" style="background:var(--pri)">${esc(c.dx)}</span> ${star(c.lv)}<h2 style="font-size:19px;margin:6px 0 2px">${esc(c.title)}</h2><b>${esc(c.age)}</b>${c.story}<h4>今の治療と食事</h4><table class="kv">${c.now.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join("")}</table><h4>成長</h4>${tbl(c.growth)}<h4>検査</h4>${tbl(c.labs).replace(/<\/?b>/g,'')}<p style="font-size:14px">${c.other}</p><h4>発達・合併症</h4><p style="font-size:14px;margin:0">${c.dev}</p>`;
function caseView(id){ const c=CASES.find(x=>x.id===id); pc("#0f8a7a"); head(c.title,c.dx+"・"+c.age);
 const run={i:0,res:[],memo:(S.ca[id]&&S.ca[id].memo)||""};
 $("#app").innerHTML=`<div class="casewrap"><div class="left"><div class="card">${caseInfo(c)}</div></div><div id="st"></div></div>${SAFE}`;
 const st=$("#st");
 st.innerHTML=`<div class="card"><h3>まず自分の言葉で</h3><p class="mut" style="margin:0 0 8px">評価、食事、薬、次の検査をどうするか。箇条書きで十分です。最後に模範と見比べます。患者さんの個人情報は書かないでください。</p><textarea id="memo" rows="5" placeholder="例：メチオニンが低い。ミルクは…、OH-Cblは…">${esc(run.memo)}</textarea><div class="row" style="margin-top:10px"><button class="btn" id="go1">書いた。問題へ進む</button><button class="btn sub" id="go0" style="flex:0 0 auto">書かずに進む</button></div></div>`;
 const begin=()=>{ run.memo=$("#memo").value.trim(); if(run.memo){ S.ca[id]=Object.assign({n:0,best:0},S.ca[id],{memo:run.memo}); touch(); } step(); };
 $("#go1").onclick=begin; $("#go0").onclick=begin;
 function dots(){ return `<div class="pdots">${c.steps.map((_,k)=>`<i class="${k<run.res.length?(run.res[k]>=1?"ok":"ng"):k===run.i?"now":""}"></i>`).join("")}</div>`; }
 function step(){ if(run.i>=c.steps.length) return finish(); const s=c.steps[run.i]; let lock=false;
  st.innerHTML=`<div class="card quiz">${dots()}<div class="qnum"><span class="k">${s.k}</span>${run.i+1}/${c.steps.length}<button class="back2" onclick="scrollTo({top:0,behavior:'smooth'})">↑ 症例を見返す</button></div><div class="qq">${esc(s.q)}</div>${s.t==="num"?numRows(s.f)+'<button class="btn full" id="ck">答え合わせ</button>':shuffle(s.a.map((a,k)=>({a,k}))).map(o=>`<button class="opt" data-k="${o.k}">${esc(o.a)}</button>`).join("")}<div id="cw"></div></div>`;
  if(innerWidth<1000) st.scrollIntoView({block:"start"}); 
  const after=(r,pre)=>{ run.res.push(r); $("#cw").innerHTML=`<div class="why">${r>=1?"⭕ ":r>0?"△ ":"✕ "}${pre||""}${s.why}</div><button class="btn full" style="margin-top:10px" id="nx">${run.i+1<c.steps.length?"次へ":"結果を見る"}</button>`; $("#nx").onclick=()=>{ run.i++; step(); }; };
  if(s.t==="num") $("#ck").onclick=()=>{ const n=checkNum(st,s.f); $("#ck").remove(); after(n/s.f.length,ansLine(s.f)); };
  else st.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ if(lock) return; lock=true; const ok=b.dataset.k==="0"; st.querySelectorAll(".opt").forEach(x=>{ if(x.dataset.k==="0") x.classList.add("ok"); }); if(!ok) b.classList.add("ng"); run["p"+run.i]=s.a[+b.dataset.k]; after(ok?1:0); }); }
 function finish(){ const ax={}; Object.keys(W).forEach(k=>{ const ix=c.steps.map((s,i)=>s.k===k?i:-1).filter(i=>i>=0); ax[k]=ix.length?W[k]*ix.reduce((t,i)=>t+run.res[i],0)/ix.length:0; });
  const tot=Math.round(Object.values(ax).reduce((a,b)=>a+b,0)), o=S.ca[id]||{n:0,best:0}; S.ca[id]=Object.assign(o,{n:(o.n||0)+1,best:Math.max(o.best||0,tot),last:tot,d:today()}); grade("c_"+id,tot>=80); nav();
  const ord=shuffle(c.vari.a.map((a,k)=>({a,k})));
  st.innerHTML=`<div class="card"><div class="mut">今回の点数</div><div class="score">${tot}<span style="font-size:18px">/100</span></div>${Object.keys(W).map(k=>`<div class="ax"><span>${k}</span><div class="bar"><i style="width:${ax[k]/W[k]*100}%;background:var(--pri)"></i></div><span>${r0(ax[k])}/${W[k]}</span></div>`).join("")}<p class="mut" style="margin:8px 0 0">${tot>=80?"合格。間をあけてもう一度出ます。":"明日、復習にもう一度出ます。"}</p></div>
  ${run.memo?`<div class="card"><h3>自分の答え</h3><p style="white-space:pre-wrap;margin:0">${esc(run.memo)}</p></div>`:""}
  <div class="card"><h3>模範的な判断</h3><p style="margin:0">${c.model}</p><div class="clinic"><b class="h">別の判断が妥当になる条件</b>${c.other_ok}</div></div>
  <div class="card quiz"><div class="qnum">応用：条件を変えると</div><div class="qq">${esc(c.vari.q)}</div>${ord.map(x=>`<button class="opt" data-k="${x.k}">${esc(x.a)}</button>`).join("")}<div id="vw"></div></div>
  <div class="card"><h3>Claudeに採点してもらう</h3><p class="mut" style="margin:0 0 10px">症例と自分の答えをまとめてコピーします。Claudeの会話に貼ると、文章の答えまで見てもらえます。</p><button class="btn sub full" id="cp">コピーする</button></div>
  <div class="card"><h3>根拠</h3>${refs(c.ref)}</div><button class="btn full" onclick="go('cases')">症例一覧へ</button>`;
  let vl=false; st.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ if(vl) return; vl=true; const ok=b.dataset.k==="0"; st.querySelectorAll(".opt").forEach(x=>{ if(x.dataset.k==="0") x.classList.add("ok"); }); if(!ok) b.classList.add("ng"); $("#vw").innerHTML=`<div class="why">${ok?"⭕ ":"✕ "}${c.vari.why}</div>`; });
  $("#cp").onclick=async()=>{ const t=claudeText(c,run,tot); let ok=false; try{ await navigator.clipboard.writeText(t); ok=true; }catch(e){ const a=document.createElement("textarea"); a.value=t; document.body.appendChild(a); a.select(); try{ ok=document.execCommand("copy"); }catch(_){} a.remove(); } $("#cp").textContent=ok?"コピーしました":"コピーできませんでした"; };
  scrollTo(0,innerWidth<1000?Math.max(0,st.getBoundingClientRect().top+scrollY-64):0); } }
function claudeText(c,run,tot){ const d=document.createElement("div"); d.innerHTML=caseInfo(c).replace(/<\/t[dh]>/g," | ").replace(/<\/(tr|p|h\d|table)>/g,"\n").replace(/<br>/g,"\n");
 return `小児代謝の指導医として、次の架空症例に対する私の答えを採点してください。\n配点：病態20・検査20・栄養25・薬20・フォロー15。良かった点、見落とし、模範的な判断、根拠となる実在の文献（ガイドライン・研究・専門家の経験を区別）、応用問題1問の順でお願いします。\n\n【症例】\n${d.textContent.trim()}\n\n【私の答え】\n${run.memo||"（文章の答えはなし）"}\n\n【選択・計算問題の結果】${tot}点\n${c.steps.map((s,i)=>`${i+1}. [${s.k}] ${s.q} → ${run.res[i]>=1?"正解":run.res[i]>0?"一部正解":"不正解"}${run["p"+i]?"（選んだ答え："+run["p"+i]+"）":""}`).join("\n")}`; }

/* ---------- 復習 ---------- */
function review(){ head("復習","1・3・7・14・30・60・120日と間をあける"); const dc=dueC(), d=shuffle(dueQ()).slice(0,20);
 const ch=dc.length?`<div class="card"><h3>もう一度解く症例</h3>${dc.map(c=>`<div class="li" onclick="push(()=>caseView('${c.id}'))"><div class="n">${S.ca[c.id]?S.ca[c.id].last:""}</div><div class="t">${esc(c.title)}<div class="m">${esc(c.dx)}</div></div></div>`).join("")}</div>`:"";
 if(!d.length){ $("#app").innerHTML=`<div class="lesson">${ch}${dc.length?"":`<div class="card empty"><h3>今日の復習はありません</h3><p>${Object.keys(S.cards).length?"次の復習日になると出てきます。":"レッスンや練習を解くと、ここに復習が出てきます。"}</p><button class="btn sub" onclick="go('learn')">学ぶへ</button></div>`}</div>`; return; }
 $("#app").innerHTML=`<div class="lesson">${ch}<div id="qz"></div></div>`; $("#qz").appendChild(quizBlock(d,"復習",()=>{ nav(); $("#qz").insertAdjacentHTML("beforeend",`<button class="btn full" onclick="${dueQ().length?"review()":"go('home')"}">${dueQ().length?"続ける":"ホームへ"}</button>`); })); }
render();
/* 直接リンク（ミトコンドリアの地図などから）。移動したらハッシュを消す */
{ const m=/^#(l|c)=(\w+)$/.exec(location.hash), id=m&&m[2], fn=!m?null:m[1]==="l"?(LESSONS.some(x=>x.id===id)&&(()=>lesson(id))):(CARDS.some(x=>x.id===id)&&(()=>cardOf(id)));
 if(fn){ tab="learn"; push(fn); $("#app").insertAdjacentHTML("beforebegin",'<a id="toMito" href="../mito/">‹ ミトコンドリアの地図へもどる</a>'); }
 document.addEventListener("click",e=>{ if(location.hash&&e.target.closest("#back,#nav button")) history.replaceState(null,"",location.pathname); }); }
