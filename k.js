/* 鍵の部品（同じサイトの全アプリ共通）。
   各ページの中身は暗号化してあり（<script id="lk"> の LAB1:…）、鍵を持つブラウザだけが開ける。鍵はアカデミーと同じ content_key。
   鍵のないブラウザには白い404だけを見せる。暗号化・取り出しは tools/lock.mjs */
(function(){
  if(window.LabKey) return;
  const KEYK="content_key", CFG="sync_cfg", SFILE=atob("YWNhZGVteS1zeW5jLmpzb24="), KFILE=atob("YWNhZGVteS1rZXkuanNvbg=="), MFILE=atob("YWNhZGVteS1wcml2YXRlLmpzb24=");
  const me=document.currentScript, TAG="LAB1:";
  const lsg=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
  const rd=k=>{ try{ return JSON.parse(lsg(k)||"null"); }catch(e){ return null; } };
  function cfgNow(){ const c=rd(CFG);
    /* 期限つきのブラウザは、期限が来たら合鍵も鍵も消す（アカデミーと同じ） */
    if(c&&c.until&&Date.now()>c.until){ [CFG,"sync_meta",KEYK].forEach(k=>localStorage.removeItem(k)); return null; } return c; }
  const old=()=>!window.DecompressionStream||!(window.crypto&&crypto.subtle);
  const err=m=>new Error(m);
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const keyBytes=s=>bytes(String(s).replace(/[^A-Za-z0-9\-_+\/]/g,"").replace(/-/g,"+").replace(/_/g,"/"));
  /* 暗号のかたまり（IV12＋AES-256-GCM）→ 元のバイト列。鍵違いは "bad" */
  async function raw(buf,k){ if(old()) throw err("old");
    try{ const key=await crypto.subtle.importKey("raw",keyBytes(k||lsg(KEYK)||""),"AES-GCM",false,["decrypt"]);
      return await crypto.subtle.decrypt({name:"AES-GCM",iv:buf.subarray(0,12)},key,buf.subarray(12)); }catch(e){ throw err("bad"); } }
  /* 本文の中の LAB1:… を探して文字に戻す。鍵のかかっていない本文は null */
  const find=t=>{ const i=t.indexOf(TAG); if(i<0) return null; const m=/^[A-Za-z0-9+\/=]{40,}/.exec(t.slice(i+TAG.length));
    /* HTMLなら入れ物の中、それ以外なら先頭にある時だけ */
    return m&&(i===0||t.slice(Math.max(0,i-60),i).includes('id="lk"'))?m[0]:null; };
  async function dec(b64,k){ const pt=await raw(bytes(b64),k); return await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream("gzip"))).text(); }
  const ofetch=window.fetch.bind(window);
  const TXT=/\.(html?|js|json|md|txt)$/i;
  /* 同じサイトのファイルを読むときは、鍵を外した中身を返す（各アプリの fetch はそのままでよい） */
  async function kfetch(input,init){ const r=await ofetch(input,init);
    try{ const u=new URL(typeof input==="string"?input:(input&&input.url)||String(input),document.baseURI);
      const m=((init&&init.method)||(input&&input.method)||"GET").toUpperCase();
      if(m!=="GET"||u.origin!==location.origin||!r.ok||!(TXT.test(u.pathname)||/\/$/.test(u.pathname))) return r;
      const c=find(await r.clone().text()); if(!c) return r;
      return new Response(await dec(c),{status:200,headers:{"Content-Type":r.headers.get("Content-Type")||"text/plain"}});
    }catch(e){ if(e.message==="bad"||e.message==="old") throw e; return r; } }
  window.fetch=kfetch;
  async function script(src){ const r=await kfetch(src); if(!r.ok) throw err("net"); const s=document.createElement("script"); s.textContent=await r.text(); document.head.appendChild(s); }
  window.LabKey={ text:async u=>{ const r=await kfetch(u); if(!r.ok) throw err("net"); return r.text(); }, script };

  /* ---------- 鍵のかかったページを開く ---------- */
  if(!me||!me.hasAttribute("data-lk")) return;
  const BG=me.getAttribute("data-bg")||"#fff", html=document.documentElement;
  cfgNow(); if(lsg(KEYK)) html.style.background=BG;
  async function api(tok,p,o){ o=o||{}; const r=await ofetch("https://api.github.com"+p,Object.assign({},o,{cache:"no-store",headers:Object.assign({"Authorization":"Bearer "+tok,"Accept":"application/vnd.github+json"},o.body?{"Content-Type":"application/json"}:{})}));
    if(r.status===401) throw err("401"); if(!r.ok) throw err("net"); return r.json(); }
  async function findGist(tok){ const all=[]; for(let p=1;p<=5;p++){ const l=await api(tok,"/gists?per_page=100&page="+p); all.push(...l); if(l.length<100) break; }
    const mk=all.filter(g=>g.files&&g.files[MFILE]&&g.files[SFILE]).sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at))||String(a.id).localeCompare(String(b.id)))[0]; const h=mk||all.find(g=>g.files&&g.files[SFILE]); return h?h.id:null; }
  async function gistKey(tok,gid){ const g=await api(tok,"/gists/"+gid); const f=g.files&&g.files[KFILE]; if(!f) return null; try{ return JSON.parse(f.content).k||null; }catch(e){ return null; } }
  /* 絵の束（img.pack）：1回読んだら端末に覚えておく */
  async function pack(url,k){ let r=null, c=null;
    try{ c=await caches.open("lab-pack"); r=await c.match(url); }catch(e){}
    if(!r){ r=await ofetch(url); if(!r.ok) throw err("net");
      if(c) try{ for(const q of await c.keys()) if(new URL(q.url).pathname===new URL(url,location.href).pathname) await c.delete(q); await c.put(url,r.clone()); }catch(e){} }
    const b=new Uint8Array(await raw(new Uint8Array(await r.arrayBuffer()),k)), n=new DataView(b.buffer).getUint32(0,true), hd=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))), out={};
    let p=4+n; for(const [name,size,type] of hd){ out[name]=URL.createObjectURL(new Blob([b.subarray(p,p+size)],{type})); p+=size; } return out; }
  /* 戻り値：開けるHTML。投げるのは "bad"／"old"／"net" */
  async function build(k){ let h=await dec(find(document.getElementById("lk").textContent.trim()),k);
    const pk=me.getAttribute("data-pack");
    if(pk){ const im=await pack(pk,k); window.LabImg=im; h=h.replace(/img\/([\w-]+\.webp)(?:\?v=\w+)?/g,(m,f)=>im[f]||m); }
    /* 同じ場所の data.js なども鍵を外して中に入れる（鍵のないものはそのまま） */
    const re=/<script([^>]*?)\ssrc=(["'])(?!https?:|\/\/|data:)([^"']+)\2([^>]*)><\/script>/g, tags=[...h.matchAll(re)].filter(m=>!/(^|\/)s\.js$/.test(m[3]));
    const got=await Promise.all(tags.map(async m=>{ const r=await ofetch(m[3]).catch(()=>{ throw err("net"); }); if(!r.ok) return null; const c=find(await r.text()); return c?await dec(c,k):null; }));
    const by=new Map(tags.map((m,i)=>[m[0],got[i]]));
    return h.replace(re,(m,a,q,s,b)=>by.get(m)==null?m:"<script"+a+b+">"+by.get(m).replace(/<\/script/gi,"<\\/script")+"<\/script>"); }
  function go(h){ html.style.background=""; document.open(); document.write(h); document.close(); }
  const CSS=`html,body{margin:0;background:#fff}
.nf{position:fixed;inset:0;background:#fff;display:grid;place-items:center;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;z-index:100;overflow:hidden}
.nf-c{text-align:center;padding:24px;width:min(420px,90vw)}
.nf-h{margin:0;font-size:min(28vw,140px);font-weight:300;letter-spacing:.04em;color:#c8c8c8;line-height:1;font-family:inherit;-webkit-user-select:none;user-select:none}
.nf-h span{display:inline-block}#nf0{cursor:default;-webkit-tap-highlight-color:transparent;outline:none}
.nf-p{margin:14px 0 0;font-size:14px;color:#888}
.nf-in{margin-top:26px;display:flex;flex-direction:column;align-items:center;gap:10px}
.nf-in[hidden]{display:none}
.nf-in input{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #ddd;border-radius:0;background:transparent;color:#333;font-size:16px;padding:8px 2px;text-align:center;outline:none;letter-spacing:.06em}
.nf-in input:focus{border-bottom-color:#999}
.nf-d{display:flex;gap:6px}.nf-d[hidden]{display:none}.nf-d button{all:unset;cursor:pointer;font-size:11px;color:#bbb;padding:3px 8px;border-radius:999px}.nf-d button.on{color:#666;background:#f2f2f2}
.nf-m{min-height:14px;font-size:11px;color:#bbb;letter-spacing:.1em}
.nf-in.shake{animation:nfshake .35s}@keyframes nfshake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
.nf.warp{animation:nfbg .9s ease-in forwards}.nf.warp .nf-h{animation:nfzoom .9s cubic-bezier(.6,0,.9,.4) forwards}.nf.warp .nf-p,.nf.warp .nf-in{animation:nffade .25s forwards}
@keyframes nfbg{45%{background:#fff}100%{background:var(--nfend,#fff)}}
@keyframes nfzoom{0%{transform:scale(1);color:#c8c8c8}40%{color:#ff4fa3}100%{transform:scale(14);color:#3ee8ff;opacity:0}}
@keyframes nffade{to{opacity:0}}
@media (prefers-reduced-motion:reduce){.nf.warp,.nf.warp .nf-h{animation-duration:.01s}}`;
  const NOTE={old:"browser?",net:"offline",bad:"×","401":"token?"};
  function lock(note){ let cfg=cfgNow();
    html.style.background="#fff"; html.style.setProperty("--nfend",BG);
    const st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
    const root=document.createElement("div"); document.body.appendChild(root);
    const hasTok=!!(cfg&&cfg.token); let tok=hasTok?cfg.token:"", gid=hasTok&&cfg.v===2?(cfg.gist||null):null, days=0;
    root.innerHTML=`<div class="nf" id="nf"><div class="nf-c"><h1 class="nf-h" aria-label="404"><span>4</span><span id="nf0" role="button" tabindex="-1">0</span><span>4</span></h1>
      <p class="nf-p">お探しのページは見つかりませんでした。</p>
      <form class="nf-in" id="nfIn" hidden autocomplete="off"><input id="nfT" type="password" spellcheck="false" autocapitalize="off" aria-label="code">
        <div class="nf-d" id="nfD" ${hasTok?"hidden":""}>${[[0,"ずっと"],[7,"7日"],[30,"30日"],[90,"90日"]].map(([d,t])=>`<button type="button" data-d="${d}" class="${d===0?"on":""}">${t}</button>`).join("")}</div>
        <div class="nf-m" id="nfM"></div></form></div></div>`;
    const inp=document.getElementById("nfT"), box=document.getElementById("nfIn"), m=document.getElementById("nfM");
    const say=t=>{ m.textContent=t||""; }, shake=t=>{ say(t); box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake"); inp.select(); };
    if(note){ box.hidden=false; say(note); }
    document.getElementById("nf0").onclick=()=>{ box.hidden=false; setTimeout(()=>inp.focus(),30); };
    box.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ days=+b.dataset.d; box.querySelectorAll("[data-d]").forEach(x=>x.classList.toggle("on",x===b)); inp.focus(); });
    const warp=(h,k)=>{ localStorage.setItem(KEYK,k); document.getElementById("nf").classList.add("warp"); setTimeout(()=>go(h),900); };
    const putKey=(t,g,k)=>api(t,"/gists/"+g,{method:"PATCH",body:JSON.stringify({files:{[KFILE]:{content:JSON.stringify({k})}}})}).catch(()=>{});
    box.onsubmit=async e=>{ e.preventDefault(); const v=(inp.value||"").replace(/[\s`'"“”‘’「」]/g,""); if(!v) return; say("…");
      try{
        if(/^(ghp_|github_pat_|gho_)/.test(v)){ tok=v; gid=await findGist(tok); const found=!!gid;
          if(!gid) gid=(await api(tok,"/gists",{method:"POST",body:JSON.stringify({description:"data",public:false,files:{[SFILE]:{content:"{}"}}})})).id;
          const same=hasTok&&cfg.token===tok;
          localStorage.setItem(CFG,JSON.stringify({...(same&&cfg.v===2&&cfg.gist===gid?{v:2,prog:cfg.prog}:{}),token:tok,gist:gid,dev:/iPhone|iPad|Android/i.test(navigator.userAgent)?"スマホ/タブレット":"PC",until:same?(cfg.until||0):(days>0?Date.now()+days*864e5:0)}));
          if(!same) localStorage.setItem("sync_meta",JSON.stringify({rev:"",keys:{},preferCloud:found}));
          cfg=rd(CFG);
          const k=await gistKey(tok,gid); if(!k){ inp.value=""; return say("key?"); }
          return warp(await build(k),k); }
        const h=await build(v);
        if(tok){ if(!gid) gid=await findGist(tok).catch(()=>null); if(gid) await putKey(tok,gid,v); }
        warp(h,v);
      }catch(x){ shake(NOTE[x.message]||"offline"); } }; }
  async function boot(){ const k=lsg(KEYK);
    if(k){ try{ return go(await build(k)); }catch(e){ if(e.message!=="bad") return lock(NOTE[e.message]||"offline"); } }
    const cfg=cfgNow();
    if(cfg&&cfg.token){ try{ const gid=(cfg.v===2&&cfg.gist)||await findGist(cfg.token), k2=gid&&await gistKey(cfg.token,gid); if(gid&&!k2) return lock("key?");
      if(k2){ const h=await build(k2); localStorage.setItem(KEYK,k2); return go(h); } }catch(e){ return lock(NOTE[e.message]||"offline"); } }
    lock(); }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot,{once:true}); else boot();
})();
