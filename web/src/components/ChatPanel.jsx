import React, { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import Icon from './Icon.jsx';

const SUGGESTIONS = ['מה ההכנסות החודש?', 'כמה חשבוניות פתוחות יש?', 'אילו לידים הגיבו השבוע?', 'צור משימה להתקשר לספק מחר'];

export default function ChatPanel({ open, onClose, onTaskCreated }) {
  const [msgs, setMsgs] = useState([{ who: 'bot', text: 'שלום נעם 👋 אני סוכן המנהל. אפשר לשאול על הכנסות, חשבוניות, לידים והזמנות – או לבקש ממני ליצור משימה.' }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef();
  const inputRef = useRef();

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  async function send(text) {
    const t = (text ?? input).trim();
    if (!t || busy) return;
    setInput(''); setBusy(true);
    setMsgs((m) => [...m, { who: 'me', text: t }]);
    try {
      const j = await api({ action: 'chat', message: t });
      setMsgs((m) => [...m, { who: 'bot', text: j.reply || '(אין תשובה)' }]);
      if (/משימה|task/i.test(t)) onTaskCreated();
    } catch (e) {
      setMsgs((m) => [...m, { who: 'bot', text: '⚠️ ' + e.message, error: true }]);
    } finally { setBusy(false); }
  }

  return (
    <aside className={`chat ${open ? 'open' : ''}`} aria-hidden={!open}>
      <header>
        <span className="chat-avatar"><Icon name="bot" size={20} /></span>
        <div><b>סוכן המנהל</b><small>WF10 · gpt-5-mini + Airtable + RAG</small></div>
        <button onClick={onClose} aria-label="סגירה"><Icon name="close" /></button>
      </header>
      <div className="msgs">
        {msgs.map((m, i) => <div key={i} className={`msg ${m.who} ${m.error ? 'error' : ''}`}>{m.text}</div>)}
        {busy && <div className="msg bot typing"><i /><i /><i /></div>}
        <div ref={end} />
      </div>
      <div className="suggest">{SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="כתבו הודעה…" />
        <button className="btn primary icon" disabled={busy || !input.trim()} aria-label="שליחה"><Icon name="send" size={16} /></button>
      </form>
    </aside>
  );
}
