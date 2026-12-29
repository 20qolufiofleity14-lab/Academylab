/* 端末間の記録そろえ（同じサイトの各アプリ共通）。合鍵が入っている端末だけで動く */
(function(){
  if(window.LabSync) return;
  const SKIP=["hub_home_url","sync_cfg","sync_meta","sync_meta_endo","content_key","ui_theme","ui_bg","ui_home","sync_prog_day"];
  const CFG="sync_cfg", META="sync_meta", FILE=atob("YWNhZGVteS1zeW5jLmpzb24="), KA=atob("ZW5kb19hY2FkZW15X3Yx"), KW="lab_wallet_v1", MARK=atob("YWNhZGVteS1wcml2YXRlLmpzb24="), PROG=atob("YWNhZGVteS1wcm9ncmVzcy5qc29u");
  const SJ=x=>JSON.stringify(x);
  function cfg(){ let c=null; try{ c=JSON.parse(localStorage.getItem(CFG)||"null"); }catch(e){}
    if(c&&c.until&&Date.now()>c.until){ [CFG,META,"content_key"].forEach(k=>localStorage.removeItem(k)); return null; } return c; }
  function meta(){ try{ return JSON.parse(localStorage.getItem(META)||"{}"); }catch(e){ return {}; } }
  function setMeta(m){ localStorage.setItem(META,JSON.stringify(m)); }
  function snap(){ const o={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(!SKIP.includes(k)) o[k]=localStorage.getItem(k); } return o; }
  function hash(o){ const s=JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]])); let h=5381; for(let i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return String(h>>>0)+":"+s.length; }
  function keyHash(k,v){ if(v==null) return ""; if(k===KW){ try{ const o=JSON.parse(v); delete o.updated; delete o.bal; delete o.seenBal; v=JSON.stringify(o); }catch(e){} } return hash({v}); }
  async function api(path,opt={}){ const c=cfg();
    const r=await fetch("https://api.github.com"+path,{...opt,cache:"no-store",headers:{"Authorization":"Bearer "+c.token,"Accept":"application/vnd.github+json",...(opt.body?{"Content-Type":"application/json"}:{})}});
    if(r.status===401) throw new Error("トークンが無効です（期限切れ・打ち間違い）");
    if(r.status===404) throw new Error("同期の保管場所が見つかりません");
    if(!r.ok) throw new Error("GitHubとの通信に失敗しました（"+r.status+"）");
    return r.json(); }
  /* 全記録の保管場所（目印つき）を優先して探す。目印つきがなければ昔の場所。戻り値 {id, v2, prog} */
  async function findGist(){ const all=[]; for(let p=1;p<=5;p++){ const l=await api("/gists?per_page=100&page="+p); all.push(...l); if(l.length<100) break; }
    const mk=all.filter(g=>g.files&&g.files[MARK]&&g.files[FILE]).sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at))||String(a.id).localeCompare(String(b.id)))[0];
    if(mk){ const pg=all.find(g=>g.files&&!g.files[MARK]&&g.files[PROG]); return {id:mk.id,v2:true,prog:pg?pg.id:""}; }
    const h=all.find(g=>g.files&&g.files[FILE]); return h? {id:h.id} : null; }
  /* 引っ越し前の場所で同期を続けていた端末は、手元の「前回そろえた時点」が新しい場所の流れと食い違う（そのままだとその間の記録が上書きで消える）。
     分けた時点の中身（目印ファイルの from）を共通の出発点にして、両方の変更を残す */
  const revT=r=>parseInt(String(r||"").slice(0,8),36)||0;
  async function rebase(gid){ const m=meta(); if(!m.rev) return; const g=await api("/gists/"+gid), x=g.files&&g.files[MARK]; if(!x) return;
    let f=null; try{ f=JSON.parse(x.truncated? await (await fetch(x.raw_url,{cache:"no-store"})).text() : x.content).from; }catch(e){ throw new Error("保管場所を読めませんでした"); }
    if(!f||!f.data||revT(m.rev)<=revT(f.rev)) return;
    const keys={}; for(const k in f.data) keys[k]=keyHash(k,f.data[k]); await baseSet(f.data); setMeta({rev:f.rev,keys,at:m.at}); }
  async function put(c,g){ if(g.v2&&c.v!==2) await rebase(g.id); c.gist=g.id; if(g.v2){ c.v=2; if(g.prog) c.prog=g.prog; } localStorage.setItem(CFG,JSON.stringify(c)); }
  async function pull(gid){ const g=await api("/gists/"+gid); const f=g.files&&g.files[FILE]; if(!f) return null;
    let t=f.content; if(f.truncated) t=await (await fetch(f.raw_url,{cache:"no-store"})).text(); try{ return JSON.parse(t); }catch(e){ return null; } }
  function idArr(a){ return Array.isArray(a)&&a.length>0&&a.every(x=>x&&typeof x==="object"&&!Array.isArray(x)&&x.id!=null)&&new Set(a.map(x=>String(x.id))).size===a.length; }
  function merge3(b,l,c){
    if(SJ(l)===SJ(c)) return l;
    if(b!==undefined&&SJ(b)===SJ(l)) return c;
    if(b!==undefined&&SJ(b)===SJ(c)) return l;
    if(l===undefined) return c; if(c===undefined) return l;
    if(typeof l==="number"&&typeof c==="number"){ if(typeof b!=="number") return Math.max(l,c); const dl=l-b, dc=c-b; return dl===dc? l : b+dl+dc; }
    if(Array.isArray(l)&&Array.isArray(c)){ const B=Array.isArray(b)?b:[];
      if((idArr(l)||!l.length)&&(idArr(c)||!c.length)&&(idArr(B)||!B.length)&&(l.length||c.length)){
        const bm=new Map(B.map(x=>[String(x.id),x])), lm=new Map(l.map(x=>[String(x.id),x])), cm=new Map(c.map(x=>[String(x.id),x])); const out=[];
        [...new Set([...lm.keys(),...cm.keys()])].forEach(id=>{ const bx=bm.get(id), lx=lm.get(id), cx=cm.get(id);
          if(lx===undefined&&bx!==undefined&&SJ(bx)===SJ(cx)) return; if(cx===undefined&&bx!==undefined&&SJ(bx)===SJ(lx)) return; out.push(merge3(bx,lx,cx)); });
        return out; }
      const bs=new Set(B.map(SJ)), ls=new Set(l.map(SJ)), cs=new Set(c.map(SJ)), out=[], seen=new Set();
      const keep=x=>{ const j=SJ(x); if(seen.has(j)) return; seen.add(j); if(bs.has(j)&&(!ls.has(j)||!cs.has(j))) return; out.push(x); };
      l.forEach(keep); c.forEach(keep); return out; }
    if(l&&c&&typeof l==="object"&&typeof c==="object"){ const B=(b&&typeof b==="object"&&!Array.isArray(b))?b:{}, out={};
      new Set([...Object.keys(l),...Object.keys(c)]).forEach(k=>{ const inL=k in l, inC=k in c, inB=k in B;
        if(!inL&&inB&&SJ(B[k])===SJ(c[k])) return; if(!inC&&inB&&SJ(B[k])===SJ(l[k])) return;
        const v=merge3(inB?B[k]:undefined, inL?l[k]:undefined, inC?c[k]:undefined); if(v!==undefined) out[k]=v; });
      return out; }
    return l; }
  function union(a,b){
    if(idArr(a)&&idArr(b)){ const out=a.map(x=>{ const y=b.find(z=>String(z.id)===String(x.id)); return y? union(x,y) : x; }); b.forEach(y=>{ if(!a.some(x=>String(x.id)===String(y.id))) out.push(y); }); return out; }
    if(Array.isArray(a)&&Array.isArray(b)){ const out=[...a], seen=new Set(a.map(SJ)); b.forEach(x=>{ const j=SJ(x); if(!seen.has(j)){ seen.add(j); out.push(x); } }); return out; }
    if(a&&b&&typeof a==="object"&&typeof b==="object"){ const out=Object.assign({},a); for(const k in b) out[k]= k in a? union(a[k],b[k]) : b[k]; return out; }
    if(typeof a==="number"&&typeof b==="number") return Math.max(a,b);
    return b; }
  function dedupeHub(h){ if(!Array.isArray(h)) return h; const out=[], by={};
    h.forEach(a=>{ if(!a||!a.id){ out.push(a); return; } const b=by[a.id]; if(!b){ by[a.id]=a; out.push(a); return; }
      Object.keys(a).forEach(k=>{ if(Array.isArray(a[k])&&Array.isArray(b[k])) b[k]=[...new Set([...b[k],...a[k]])]; else if(!(k in b)) b[k]=a[k]; }); });
    return out; }
  function db(){ return new Promise((res,rej)=>{ if(!window.indexedDB) return rej(new Error("no idb")); const r=indexedDB.open("academy_sync",1);
    r.onupgradeneeded=()=>r.result.createObjectStore("kv"); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
  async function baseGet(){ try{ const d=await db(); return await new Promise(res=>{ const q=d.transaction("kv").objectStore("kv").get("base"); q.onsuccess=()=>res(q.result||null); q.onerror=()=>res(null); }); }catch(e){ return null; } }
  async function baseSet(o){ try{ const d=await db(); await new Promise(res=>{ const t=d.transaction("kv","readwrite"); t.objectStore("kv").put(o,"base"); t.oncomplete=res; t.onerror=res; }); }catch(e){} }
  let busy=false;
  /* 戻り値："pulled"（ほかの端末の記録を取り込んだ）/"pushed"/"same"/"error"/null（この端末は未設定） */
  async function now(){ let c=cfg(); if(!c||!c.token||busy) return null; busy=true;
    try{ /* まだ引っ越し前の端末は、新しい保管場所ができていないか毎回たしかめる（作るのはアカデミー本体だけ） */
      if(!c.gist||c.v!==2){ const g=await findGist(); if(g&&(g.v2||!c.gist)) await put(c,g); if(!c.gist) throw new Error("同期の保管場所がまだありません"); }
      const m=meta(), base=m.keys||{}, local=snap(), bvals=(await baseGet())||{};
      const cloud=await pull(c.gist), cdata=(cloud&&cloud.data)||{}, changed=!!(cloud&&cloud.rev&&cloud.rev!==m.rev);
      let pulled=false, push=!cloud||!cloud.rev;
      for(const k of new Set([...Object.keys(local),...(changed?Object.keys(cdata):[])])){ if(SKIP.includes(k)) continue;
        const lv=local[k], cv=changed? cdata[k] : undefined;
        const lc= lv!==undefined && keyHash(k,lv)!==base[k], cc= cv!==undefined && keyHash(k,cv)!==base[k];
        if(cc&&!lc){ if(lv!==cv){ localStorage.setItem(k,cv); pulled=true; } }
        else if(cc&&lc){ if(keyHash(k,lv)!==keyHash(k,cv)){ let v, B; const bv=bvals[k];
            try{ B= bv!==undefined&&keyHash(k,bv)===base[k]? JSON.parse(bv) : undefined; }catch(e){ B=undefined; }
            try{ v= B!==undefined? SJ(merge3(B,JSON.parse(lv),JSON.parse(cv))) : SJ(m.preferCloud? union(JSON.parse(lv),JSON.parse(cv)) : union(JSON.parse(cv),JSON.parse(lv))); }catch(e){ v=lv; }
            if(k===KA){ try{ const o=JSON.parse(v); o.hub=dedupeHub(o.hub); v=SJ(o); }catch(e){} }
            if(v!==lv){ localStorage.setItem(k,v); pulled=true; } push=true; } }
        else if(lc) push=true; }
      const after=snap(), keys={}; for(const k in after) keys[k]=keyHash(k,after[k]);
      let rev= changed? cloud.rev : (m.rev||"");
      if(push){ rev=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
        await api("/gists/"+c.gist,{method:"PATCH",body:SJ({files:{[FILE]:{content:SJ({rev,at:Date.now(),dev:c.dev||"",data:after})}}})}); }
      setMeta({rev,keys,at:Date.now()}); await baseSet(after);
      return pulled? "pulled" : push? "pushed" : "same";
    }catch(e){ const mm=meta(); mm.err=e.message||String(e); setMeta(mm); return "error"; }
    finally{ busy=false; } }
  /* つなぐ：トークンを入れる。初回は手元とクラウドを必ず足し合わせる */
  async function setup(token,days){ token=String(token||"").replace(/[\s`'"]/g,""); if(!token) throw new Error("トークンを貼り付けてください");
    const old=cfg(), dev=/iPhone|iPad|Android/i.test(navigator.userAgent)? "スマホ/タブレット":"PC";
    const until= days>0? Date.now()+days*864e5 : (old&&old.token===token? old.until||0 : 0);
    localStorage.setItem(CFG,JSON.stringify({token,dev,until}));
    try{ let g=await findGist(); const found=!!g;
      if(!g) g={id:(await api("/gists",{method:"POST",body:SJ({description:"data",public:false,files:{[FILE]:{content:"{}"}}})})).id};
      await put(old&&old.token===token? {token,dev,until,v:old.v} : {token,dev,until},g);
      if(!old||old.token!==token) setMeta({rev:"",keys:{},preferCloud:found});
    }catch(e){ if(old) localStorage.setItem(CFG,JSON.stringify(old)); else localStorage.removeItem(CFG); throw e; }
    return run(); }
  /* 取り込んだら、そのページの中身（読み込み済みの記録）を入れ替えるために開き直す */
  let pending=false;
  function apply(){ if(typeof LabSync.onPulled==="function"){ try{ LabSync.onPulled(); return; }catch(e){} } location.reload(); }
  async function run(){ const r=await now(); if(r==="pulled"){ if(document.hidden) pending=true; else apply(); }
    try{ if(typeof LabSync.onStatus==="function") LabSync.onStatus(r); }catch(e){} return r; }
  window.LabSync={now,run,setup,cfg,meta,onPulled:null,onStatus:null};
  const start=()=>{ run(); setInterval(()=>{ if(!document.hidden) run(); },60000); };
  document.addEventListener("visibilitychange",()=>{ if(document.hidden) run(); else if(pending){ pending=false; apply(); } else run(); });
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else start();
})();
