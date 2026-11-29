const headers = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers });
}

const page = `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#171717">
<title>微博備份中心</title>
<style>
:root{color-scheme:dark;font-family:system-ui,-apple-system,"Noto Sans TC",sans-serif}
*{box-sizing:border-box}body{margin:0;background:#111;color:#f5f5f5}
main{max-width:680px;margin:auto;padding:22px 16px 48px}
h1{font-size:25px;margin:8px 0 4px}.muted{color:#aaa;font-size:14px}
.panel{background:#1d1d1d;border:1px solid #333;border-radius:16px;padding:16px;margin-top:16px}
.tabs{display:flex;gap:8px}.tabs button{flex:1}
button,input{font:inherit;border-radius:11px;padding:13px;border:1px solid #444}
button{background:#333;color:white;cursor:pointer}
button.active,.primary{background:#f07835;border-color:#f07835;color:#171717;font-weight:700}
input{width:100%;background:#111;color:white;margin:10px 0}
label{display:flex;gap:10px;align-items:center;padding:8px 0;font-size:14px}
input[type=checkbox]{width:auto;margin:0;accent-color:#f07835}
.primary{width:100%;margin-top:12px}
.notice{background:#292319;border:1px solid #6a4b26;padding:12px;border-radius:12px;color:#f1d5a8;font-size:13px;line-height:1.5}
.job{border-top:1px solid #333;padding:12px 0}.status{color:#f1b77d;font-size:13px}
</style>
</head>
<body><main>
<div class="muted">WEIBO ARCHIVE · MOBILE</div>
<h1>微博備份中心</h1>
<div class="muted">博主與超話的批量備份管理</div>
<section class="panel">
<div class="tabs">
<button id="blogger" class="active" onclick="setKind('blogger')">博主備份</button>
<button id="topic" onclick="setKind('super_topic')">超話備份</button>
</div>
<label id="targetLabel" for="target">博主主頁網址或 UID</label>
<input id="target" placeholder="輸入博主網址或 UID">
<label><input type="checkbox" checked disabled>文章正文、日期及來源網址（資料來源支援後）</label>
<label><input type="checkbox" checked disabled>公開顯示的 IP 屬地（若來源提供）</label>
<label><input type="checkbox" checked disabled>圖片與影片（可取得的最高畫質）</label>
<div class="notice">目前是部署測試版：可以建立備份任務紀錄，但尚未連接微博資料來源，因此不會假稱已開始抓取文章。私人內容、登入限制及平台存取限制不會被繞過。</div>
<button class="primary" onclick="createJob()">建立備份任務</button>
</section>
<section class="panel">
<h2 style="font-size:18px;margin:0 0 8px">備份任務</h2>
<div id="jobs" class="muted">載入中…</div>
</section>
</main>
<script>
let kind='blogger';
function setKind(k){
 kind=k;
 document.getElementById('blogger').classList.toggle('active',k==='blogger');
 document.getElementById('topic').classList.toggle('active',k==='super_topic');
 document.getElementById('targetLabel').textContent=k==='blogger'?'博主主頁網址或 UID':'超話名稱或網址';
 document.getElementById('target').placeholder=k==='blogger'?'輸入博主網址或 UID':'輸入超話名稱或網址';
}
async function loadJobs(){
 const box=document.getElementById('jobs');
 try{
  const r=await fetch('/api/jobs'); const d=await r.json();
  box.innerHTML=d.jobs.length?d.jobs.map(j=>`<div class="job"><b>${esc(j.target)}</b><div class="status">${j.kind==='blogger'?'博主':'超話'} · ${esc(j.status)} · 已保存 ${j.saved_count} · 失敗 ${j.failed_count}</div></div>`).join(''):'目前沒有備份任務';
 }catch(e){box.textContent='無法連接服務，請確認 D1 已設定。'}
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function createJob(){
 const target=document.getElementById('target').value.trim();
 if(!target){alert('請先輸入博主或超話名稱');return;}
 const r=await fetch('/api/jobs',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,target})});
 const d=await r.json(); if(!r.ok){alert(d.error||'建立失敗');return;}
 document.getElementById('target').value=''; await loadJobs();
 alert('任務紀錄已建立。微博資料來源尚未接通，現在不會下載文章。');
}
loadJobs();
</script></body></html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/") {
      return new Response(page, { headers: { "content-type": "text/html; charset=utf-8" } });
    }
    if (!env.DB) return json({ error: "D1 database binding is not configured." }, 503);
    if (url.pathname === "/api/jobs" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT id, kind, target, status, discovered_count, saved_count, failed_count, created_at FROM jobs ORDER BY created_at DESC LIMIT 100"
      ).all();
      return json({ jobs: results || [] });
    }
    if (url.pathname === "/api/jobs" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
      const kind = body.kind;
      const target = String(body.target || "").trim().slice(0, 500);
      if (!["blogger", "super_topic"].includes(kind) || !target) {
        return json({ error: "請提供有效的備份類型與目標。" }, 400);
      }
      const id = crypto.randomUUID();
      await env.DB.prepare(
        "INSERT INTO jobs (id, kind, target, status) VALUES (?, ?, ?, 'waiting_for_source')"
      ).bind(id, kind, target).run();
      return json({ id, status: "waiting_for_source" }, 201);
    }
    return json({ error: "Not found." }, 404);
  }
};
