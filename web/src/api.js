// Talks to n8n WF13 (POST /webhook/crm-api). No Airtable token ever lives in the browser.
import { DEMO } from './demoData.js';

const KEY = 'crmcfg';

export function getConfig() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
}
export function setConfig(cfg) {
  try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch { /* storage unavailable */ }
}
export const isDemo = () => !getConfig().url;

export async function api(body) {
  const cfg = getConfig();
  if (!cfg.url) return demoApi(body);
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: cfg.key, ...body })
  });
  let json;
  try { json = await res.json(); } catch { throw new Error(`תגובה לא תקינה מהשרת (${res.status})`); }
  if (!res.ok || json.ok === false) throw new Error(json.error || `HTTP ${res.status}`);
  return json;
}

// WhatsApp connection (WF15) – same n8n host, path /webhook/wa-connect. The access token goes to n8n only.
export async function waApi(body) {
  const cfg = getConfig();
  if (!cfg.url) throw new Error('קודם מחברים את האפליקציה ל-n8n');
  const url = cfg.url.replace(/\/crm-api\/?$/, '/wa-connect');
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: cfg.key, ...body }) });
  let json;
  try { json = await res.json(); } catch { throw new Error(`תגובה לא תקינה מהשרת (${res.status})`); }
  if (!res.ok || json.ok === false) throw new Error(json.error || `HTTP ${res.status}`);
  return json;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function demoApi(b) {
  await wait(220);
  const rows = (DEMO[b.table] = DEMO[b.table] || []);
  switch (b.action) {
    case 'list': return { ok: true, records: structuredClone(rows) };
    case 'create': { const r = { id: 'rec' + Date.now(), ...b.payload }; rows.push(r); return { ok: true, record: r }; }
    case 'update': { const r = rows.find((x) => x.id === b.id); if (r) Object.assign(r, b.payload); return { ok: true, record: r }; }
    case 'delete': DEMO[b.table] = rows.filter((x) => x.id !== b.id); return { ok: true };
    case 'chat': await wait(600); return { ok: true, reply: demoReply(b.message) };
    default: throw new Error('unknown action');
  }
}

function demoReply(msg = '') {
  if (/הכנס/.test(msg)) {
    const ym = new Date().toISOString().slice(0, 7);
    const sum = (DEMO.Invoices || []).filter((i) => String(i.Status).startsWith('Issued') && String(i.IssueDate).startsWith(ym))
      .reduce((s, i) => s + Number(i.Total || 0), 0);
    return `(הדגמה) ההכנסות החודש עומדות על ₪${sum.toLocaleString('he-IL')} מתוך מסמכים שהופקו.\nבמערכת האמיתית הסוכן שולף את הנתונים מ-Airtable דרך WF10.`;
  }
  if (/משימה/.test(msg)) return '(הדגמה) במערכת האמיתית הסוכן יוצר את המשימה בטבלת Tasks בעזרת הכלי create_task ✅';
  return '(הדגמה) כדי לשוחח עם סוכן ה-AI האמיתי, חברו את האפליקציה ל-n8n דרך ⚙️ הגדרות חיבור.';
}
