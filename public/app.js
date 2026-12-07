const $ = (id) => document.getElementById(id);
let token = localStorage.getItem('token') || '';
$('token').value = token;

function api(path, opts = {}) {
  return fetch(path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`, ...(opts.headers || {}) },
  }).then(async (r) => {
    if (r.status === 204) return null;
    const d = await r.json().catch(() => null);
    if (!r.ok) throw new Error(d?.error || r.status);
    return d;
  });
}

$('save').onclick = () => { token = $('token').value.trim(); localStorage.setItem('token', token); loadAuthor(); };

async function loadAuthor() {
  try { const a = await api('/api/author/'); $('author').textContent = a.fullName + ' (' + a.login + ')'; }
  catch (e) { $('author').textContent = 'ошибка: ' + e.message; }
}

async function loadList() {
  const runId = $('runId').value.trim();
  const list = await api('/api/tasks/?runId=' + encodeURIComponent(runId));
  const ul = $('list'); ul.innerHTML = '';
  for (const t of list) {
    const li = document.createElement('li');
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = t.done;
    cb.onchange = async () => { await api('/api/tasks/' + t.id + '/', { method: 'PATCH', body: JSON.stringify({ done: cb.checked }) }); loadList(); };
    const title = document.createElement('span'); title.textContent = ' ' + t.title + ' ';
    const ren = document.createElement('button'); ren.textContent = '✎';
    ren.onclick = async () => { const v = prompt('Новое название', t.title); if (v === null) return; await api('/api/tasks/' + t.id + '/', { method: 'PATCH', body: JSON.stringify({ title: v }) }); loadList(); };
    const del = document.createElement('button'); del.textContent = '✕';
    del.onclick = async () => { await api('/api/tasks/' + t.id + '/', { method: 'DELETE' }); loadList(); };
    li.append(cb, title, ren, del); ul.append(li);
  }
}

$('add').onclick = async () => {
  await api('/api/tasks/', { method: 'POST', body: JSON.stringify({ title: $('title').value, runId: $('runId').value.trim() }) });
  $('title').value = ''; loadList();
};

if (token) { loadAuthor(); loadList(); }
