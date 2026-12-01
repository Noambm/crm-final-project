import React, { useEffect, useState } from 'react';
import { BOARDS, STATUSES, DEFAULTS } from '../config.js';
import { api, waApi, getConfig, setConfig } from '../api.js';
import Icon from './Icon.jsx';

function Modal({ title, onClose, children, width = 520 }) {
  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={{ width }} role="dialog" aria-modal="true" aria-label={title}>
        <header><h2>{title}</h2><button className="btn ghost icon" onClick={onClose} aria-label="סגירה"><Icon name="close" /></button></header>
        {children}
      </div>
    </div>
  );
}

export function ItemModal({ table, preset, onClose, onCreate }) {
  const b = BOARDS[table];
  const fields = [[b.primary, b.primaryLabel, 'text'], ...b.cols].filter((c) => !c[3] && !(table === 'Invoices' && c[0] === 'InvoiceNumber'));
  const [form, setForm] = useState({ ...DEFAULTS(table), ...preset });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    const payload = {};
    for (const [f, , type] of fields) {
      let v = form[f];
      if (v === '' || v == null) continue;
      if (type === 'number' || type === 'money') v = Number(v);
      if (type === 'checkbox') v = v === true || v === 'true';
      payload[f] = v;
    }
    setBusy(true); setErr('');
    try { await onCreate(payload); onClose(); } catch (e2) { setErr(e2.message); setBusy(false); }
  }

  const set = (f) => (e) => setForm((s) => ({ ...s, [f]: e.target.value }));
  return (
    <Modal title={`${b.title} · פריט חדש`} onClose={onClose}>
      <form onSubmit={submit} className="form">
        {fields.map(([f, label, type]) => (
          <label key={f} className="field">
            <span>{label}</span>
            {type === 'status' || type === 'priority' ? (
              <select value={form[f] || ''} onChange={set(f)}>
                {Object.entries(STATUSES[type === 'priority' ? 'Priority' : table] || {}).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
              </select>
            ) : type.startsWith('select:') ? (
              <select value={form[f] || ''} onChange={set(f)}>{type.slice(7).split('|').map((o) => <option key={o}>{o}</option>)}</select>
            ) : type === 'checkbox' ? (
              <select value={String(form[f] ?? 'true')} onChange={set(f)}><option value="true">כן</option><option value="false">לא</option></select>
            ) : (
              <input
                value={form[f] ?? ''} onChange={set(f)} required={f === b.primary}
                type={{ number: 'number', money: 'number', date: 'date', email: 'email' }[type] || 'text'}
                step={type === 'money' ? '0.01' : undefined}
              />
            )}
          </label>
        ))}
        {table === 'Invoices' && <p className="hint">המע״מ, המספר הרץ וקובץ ה-PDF מחושבים אוטומטית תוך 1–2 דקות (WF1 → WF8).</p>}
        {err && <p className="form-err">⚠️ {err}</p>}
        <footer><button className="btn primary" disabled={busy}>{busy ? 'שומר…' : 'שמירה'}</button><button type="button" className="btn ghost" onClick={onClose}>ביטול</button></footer>
      </form>
    </Modal>
  );
}

export function ConfirmModal({ text, onConfirm, onCancel }) {
  return (
    <Modal title="אישור מחיקה" onClose={onCancel} width={420}>
      <p className="confirm-text">{text}</p>
      <footer><button className="btn danger" onClick={onConfirm}>מחיקה</button><button className="btn ghost" onClick={onCancel}>ביטול</button></footer>
    </Modal>
  );
}

const CHANNELS = [
  { id: 'telegram', title: 'טלגרם בלבד', desc: 'בוטי המכירות והשירות בטלגרם עונים ללקוחות, וחשבוניות/קבלות נשלחות גם בצ׳אט.' },
  { id: 'whatsapp', title: 'וואטסאפ בלבד', desc: 'הסוכן עונה בוואטסאפ (WF2). בוטי הטלגרם מפנים את הלקוח לקישור wa.me, ומסמכים לא נשלחים בטלגרם.' },
  { id: 'both', title: 'טלגרם + וואטסאפ', desc: 'שני הערוצים פעילים במקביל – כל לקוח מדבר איפה שנוח לו.' }
];

function WhatsAppConnect({ connected, onNumber }) {
  const [st, setSt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [pid, setPid] = useState('');
  const [token, setToken] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!connected) return;
    waApi({ action: 'status' }).then((r) => { setSt(r); setPid(r.phoneNumberId || ''); }).catch((e) => setErr(e.message));
  }, [connected]);

  async function connect() {
    setBusy(true); setErr('');
    try {
      const r = await waApi({ action: 'connect', phoneNumberId: pid.trim(), accessToken: token.trim() });
      setSt(r); setToken(''); setOpen(false);
      if (r.displayNumber) onNumber(r.displayNumber.replace(/\D/g, ''));
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }
  async function disconnect() {
    setBusy(true); setErr('');
    try { await waApi({ action: 'disconnect' }); setSt((s) => ({ ...s, connected: false })); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }
  const copy = (t) => { try { navigator.clipboard.writeText(t); } catch { /* clipboard unavailable */ } };

  if (!connected) return <p className="hint">כדי לחבר וואטסאפ צריך קודם לחבר את האפליקציה ל-n8n (למעלה).</p>;
  return (
    <div className={'wa-box' + (st?.connected ? ' on' : '')}>
      <div className="wa-head">
        <Icon name="whatsapp" size={22} />
        <div>
          <b>WhatsApp Business</b>
          <small>{!st ? 'בודק חיבור…' : st.connected ? `מחובר · ${st.verifiedName || ''} ${st.displayNumber || ''}` : 'לא מחובר'}</small>
        </div>
        {st?.connected
          ? <button className="btn ghost" disabled={busy} onClick={disconnect}>ניתוק</button>
          : <button className="btn" disabled={!st} onClick={() => setOpen((o) => !o)}>{open ? 'סגירה' : 'חיבור וואטסאפ'}</button>}
      </div>
      {open && !st?.connected && (
        <div className="wa-form">
          <ol className="wa-steps">
            <li>ב-<a href="https://developers.facebook.com/apps" target="_blank" rel="noreferrer">developers.facebook.com</a> פותחים אפליקציה מסוג Business ומוסיפים את המוצר <b>WhatsApp</b>.</li>
            <li>בעמוד <b>API Setup</b> מעתיקים את <b>Phone Number ID</b>, ויוצרים <b>Access Token</b> קבוע (System User ב-Business Settings).</li>
            <li>מדביקים כאן ולוחצים "חיבור" – n8n בודק את הפרטים מול Meta ושומר אותם אצלו בלבד.</li>
          </ol>
          <label className="field"><span>Phone Number ID</span>
            <input dir="ltr" inputMode="numeric" placeholder="123456789012345" value={pid} onChange={(e) => setPid(e.target.value)} /></label>
          <label className="field"><span>Access Token</span>
            <input dir="ltr" type="password" autoComplete="off" placeholder="EAAG…" value={token} onChange={(e) => setToken(e.target.value)} /></label>
          <button className="btn primary" disabled={busy || !pid.trim() || token.trim().length < 30} onClick={connect}>{busy ? 'בודק מול Meta…' : 'חיבור'}</button>
        </div>
      )}
      {st?.connected && (
        <div className="wa-form">
          <p className="hint">שלב אחרון ב-Meta: <b>WhatsApp → Configuration → Webhook → Edit</b>, להדביק את שני הערכים, ללחוץ Verify and save, ואז לסמן <b>Subscribe</b> על השדה <b>messages</b>.</p>
          <div className="copy-row"><span>Callback URL</span><code dir="ltr">{st.webhookUrl}</code><button className="btn ghost" onClick={() => copy(st.webhookUrl)}>העתקה</button></div>
          <div className="copy-row"><span>Verify token</span><code dir="ltr">{st.verifyToken}</code><button className="btn ghost" onClick={() => copy(st.verifyToken)}>העתקה</button></div>
        </div>
      )}
      {err && <p className="hint err">{err}</p>}
    </div>
  );
}

function ChannelSettings({ connected }) {
  const [rows, setRows] = useState([]);
  const [channel, setChannel] = useState('telegram');
  const [wa, setWa] = useState('');
  const [state, setState] = useState(connected ? 'loading' : 'demo');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!connected) return;
    api({ action: 'list', table: 'Settings' })
      .then((r) => {
        const recs = r.records || [];
        setRows(recs);
        const get = (k) => String((recs.find((x) => x.Key === k) || {}).Value || '');
        setChannel(get('CustomerChannel') || 'telegram');
        setWa(get('WhatsAppNumber'));
        setState('ready');
      })
      .catch((e) => { setState('error'); setMsg(e.message); });
  }, [connected]);

  const waDigits = wa.replace(/\D/g, '');
  const needsWa = channel !== 'telegram';

  async function save() {
    if (needsWa && waDigits && !/^972\d{8,9}$/.test(waDigits)) { setMsg('מספר וואטסאפ בפורמט בינלאומי, למשל 972501234567'); return; }
    setState('saving'); setMsg('');
    try {
      const put = async (Key, Value) => {
        const rec = rows.find((x) => x.Key === Key);
        if (rec) await api({ action: 'update', table: 'Settings', id: rec.id, payload: { Value } });
        else await api({ action: 'create', table: 'Settings', payload: { Key, Value } });
      };
      await put('CustomerChannel', channel);
      await put('WhatsAppNumber', waDigits);
      const r = await api({ action: 'list', table: 'Settings' });
      setRows(r.records || []);
      setState('ready'); setMsg('נשמר ✓ הבוטים יפעלו לפי ההגדרה החדשה מההודעה הבאה.');
    } catch (e) { setState('error'); setMsg(e.message); }
  }

  return (
    <section className="channel-box">
      <h3>חיבור וואטסאפ</h3>
      <WhatsAppConnect connected={connected} onNumber={(n) => setWa(n)} />
      <h3>ערוצי תקשורת עם לקוחות</h3>
      {state === 'demo' && <p className="hint">כדי לשנות ערוץ צריך קודם לחבר את האפליקציה ל-n8n (למעלה). ההגדרה נשמרת ב-Airtable ומשפיעה על כל הבוטים.</p>}
      {state === 'loading' && <p className="hint">טוען את ההגדרה הנוכחית…</p>}
      <div className="channel-options" role="radiogroup" aria-label="ערוץ תקשורת">
        {CHANNELS.map((c) => (
          <label key={c.id} className={'channel-opt' + (channel === c.id ? ' on' : '')}>
            <input type="radio" name="channel" value={c.id} checked={channel === c.id} disabled={state === 'demo' || state === 'loading'} onChange={() => setChannel(c.id)} />
            <span><b>{c.title}</b><small>{c.desc}</small></span>
          </label>
        ))}
      </div>
      {needsWa && (
        <label className="field"><span>מספר הוואטסאפ של העסק (לקישור wa.me שנשלח ללקוחות)</span>
          <input dir="ltr" inputMode="tel" placeholder="972501234567" value={wa} disabled={state === 'demo'} onChange={(e) => setWa(e.target.value)} /></label>
      )}
      {needsWa && <p className="hint">⚠️ הסוכן בוואטסאפ עונה רק אחרי שהחיבור למעלה מראה ״מחובר״ והגדרתם את ה-Webhook ב-Meta.</p>}
      {msg && <p className={'hint ' + (state === 'error' ? 'err' : 'ok')}>{msg}</p>}
      <button className="btn" disabled={state === 'demo' || state === 'loading' || state === 'saving'} onClick={save}>{state === 'saving' ? 'שומר…' : 'שמירת ערוץ'}</button>
    </section>
  );
}

export function SettingsModal({ onClose, onSaved }) {
  const cfg = getConfig();
  const [url, setUrl] = useState(cfg.url || '');
  const [key, setKey] = useState(cfg.key || '');
  return (
    <Modal title="הגדרות" onClose={onClose} width={600}>
      <div className="form">
        <h3 className="sec-title">חיבור ל-n8n</h3>
        <label className="field"><span>כתובת ה-Webhook של WF13 (Production URL)</span>
          <input dir="ltr" placeholder="https://n8n-noam.duckdns.org/webhook/crm-api" value={url} onChange={(e) => setUrl(e.target.value)} /></label>
        <label className="field"><span>מפתח האפליקציה (מצומת "Valid key & table?" ב-WF13)</span>
          <input dir="ltr" type="password" value={key} onChange={(e) => setKey(e.target.value)} /></label>
        <p className="hint">ההגדרות נשמרות רק בדפדפן הזה. ה-Token של Airtable לא נמצא באפליקציה – כל קריאה וכתיבה עוברת דרך n8n. השאירו את הכתובת ריקה כדי לעבוד במצב הדגמה.</p>
        <footer>
          <button className="btn primary" onClick={() => { setConfig({ url: url.trim(), key: key.trim() }); onSaved(Boolean(url.trim())); }}>שמירה וחיבור</button>
          <button className="btn ghost" onClick={onClose}>סגירה</button>
        </footer>
        <ChannelSettings connected={Boolean(cfg.url)} />
      </div>
    </Modal>
  );
}
