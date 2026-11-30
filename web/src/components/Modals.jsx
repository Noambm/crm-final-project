import React, { useState } from 'react';
import { BOARDS, STATUSES, DEFAULTS } from '../config.js';
import { getConfig, setConfig } from '../api.js';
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

export function SettingsModal({ onClose, onSaved }) {
  const cfg = getConfig();
  const [url, setUrl] = useState(cfg.url || '');
  const [key, setKey] = useState(cfg.key || '');
  return (
    <Modal title="הגדרות חיבור ל-n8n" onClose={onClose}>
      <div className="form">
        <label className="field"><span>כתובת ה-Webhook של WF13 (Production URL)</span>
          <input dir="ltr" placeholder="https://n8n-noam.duckdns.org/webhook/crm-api" value={url} onChange={(e) => setUrl(e.target.value)} /></label>
        <label className="field"><span>מפתח האפליקציה (מצומת "Valid key & table?" ב-WF13)</span>
          <input dir="ltr" type="password" value={key} onChange={(e) => setKey(e.target.value)} /></label>
        <p className="hint">ההגדרות נשמרות רק בדפדפן הזה. ה-Token של Airtable לא נמצא באפליקציה – כל קריאה וכתיבה עוברת דרך n8n. השאירו את הכתובת ריקה כדי לעבוד במצב הדגמה.</p>
        <footer>
          <button className="btn primary" onClick={() => { setConfig({ url: url.trim(), key: key.trim() }); onSaved(Boolean(url.trim())); }}>שמירה וחיבור</button>
          <button className="btn ghost" onClick={onClose}>ביטול</button>
        </footer>
      </div>
    </Modal>
  );
}
