const API = self.TEMPMAILR_API;
const $ = (id) => document.getElementById(id);
let current = null, timer = null, openId = null;

const api = async (path, opts) => {
  const [a, ...rest] = path.split('/');
  const v = decodeURIComponent(rest.join('/'));
  const r = await fetch(`${API.base}?a=${a}&v=${encodeURIComponent(v)}`, opts);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const t = await r.text();
  try { return JSON.parse(t); } catch { return t.trim(); }
};
const status = (m) => { $('status').textContent = m || ''; };
const store = {
  get: (k) => chrome.storage.local.get(k).then((o) => o[k]),
  set: (k, v) => chrome.storage.local.set({ [k]: v }),
};
const rand = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');

async function loadDomains() {
  const list = await api('domains');
  $('domain').innerHTML = '';
  list.forEach((d) => $('domain').append(new Option(d, d)));
  const saved = await store.get('domain');
  if (saved && list.includes(saved)) $('domain').value = saved;
}
async function newAddress() {
  status('Creating address…');
  const email = `${rand()}@${$('domain').value}`;
  const created = await api(`email/${encodeURIComponent(email)}`).catch(() => null);
  current = (created && typeof created === 'string' && created.includes('@')) ? created : (created && created.email) || email;
  await store.set('email', current); await store.set('domain', $('domain').value);
  $('addr').value = current; status('Address ready. Waiting for mail…'); showList(); refresh();
}
async function refresh() {
  if (!current) return;
  try {
    const msgs = await api(`messages/${encodeURIComponent(current)}`);
    renderList(Array.isArray(msgs) ? msgs : []);
    chrome.action && chrome.action.setBadgeText({ text: Array.isArray(msgs) && msgs.length ? String(msgs.length) : '' });
    status('Updated ' + new Date().toLocaleTimeString());
  } catch (e) { status('Could not refresh (' + e.message + ')'); }
}
function renderList(msgs) {
  const box = $('list'); box.innerHTML = '';
  if (!msgs.length) { box.innerHTML = '<div class="empty">Inbox is empty. Mail arrives here automatically.</div>'; return; }
  msgs.forEach((m) => {
    const d = document.createElement('div'); d.className = 'msg';
    const b = document.createElement('b'); b.textContent = m.subject || 'No subject';
    const s = document.createElement('small'); s.textContent = m.sender_name || m.sender_email || '';
    d.append(b, s); d.onclick = () => openMessage(m.id); box.append(d);
  });
}
async function openMessage(id) {
  openId = id; $('list').hidden = true; $('view').hidden = false;
  const m = await api(`message/${encodeURIComponent(id)}`);
  const msg = Array.isArray(m) ? m[0] : m;
  $('meta').textContent = `From: ${msg.sender_name || ''} <${msg.sender_email || ''}> · ${msg.date || ''} · ${msg.subject || ''}`;
  const csp = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">`;
  $('body').srcdoc = csp + (msg.content || '');
}
function showList() { $('view').hidden = true; $('list').hidden = false; openId = null; }

$('copy').onclick = async () => { await navigator.clipboard.writeText(current || ''); status('Copied'); };
$('new').onclick = newAddress;
$('refresh').onclick = refresh;
$('back').onclick = showList;
$('del').onclick = async () => { if (openId) { await api(`message/${encodeURIComponent(openId)}`, { method: 'DELETE' }); showList(); refresh(); } };
$('domain').onchange = () => store.set('domain', $('domain').value);

(async () => {
  try {
    await loadDomains();
    current = await store.get('email');
    if (current) { $('addr').value = current; refresh(); } else { await newAddress(); }
    timer = setInterval(() => { if (!openId) refresh(); }, 10000);
  } catch (e) { status('Cannot reach TempMailr (' + e.message + ')'); }
})();
