import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BOARDS } from '../config.js';
import { api, isDemo } from '../api.js';
import Icon from './Icon.jsx';
import Dashboard from './Dashboard.jsx';
import Board from './Board.jsx';
import ChatPanel from './ChatPanel.jsx';
import { SettingsModal } from './Modals.jsx';

const NAV = [['dashboard', 'דשבורד', 'dashboard'], ...Object.entries(BOARDS).map(([k, b]) => [k, b.title, b.icon])];

export default function CrmShell({ view }) {
  const [data, setData] = useState({});
  const [toast, setToast] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [demo, setDemo] = useState(isDemo());
  const toastTimer = useRef();

  const notify = useCallback((msg, error = false) => {
    setToast({ msg, error });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const load = useCallback(async (table, force = false) => {
    if (!force && data[table]) return data[table];
    const j = await api({ action: 'list', table });
    setData((d) => ({ ...d, [table]: j.records || [] }));
    return j.records || [];
  }, [data]);

  const setRows = useCallback((table, updater) => {
    setData((d) => ({ ...d, [table]: updater(d[table] || []) }));
  }, []);

  const current = view === 'dashboard' || BOARDS[view] ? view : 'dashboard';
  useEffect(() => { setNavOpen(false); }, [current]);

  return (
    <div className="crm">
      <aside className={`crm-side ${navOpen ? 'open' : ''}`}>
        <a className="brand" href="#/">
          <span className="brand-mark"><i /><i /><i /></span>
          <span>אלקטרו-נעם <b>CRM</b></span>
        </a>
        <div className="side-label">סביבת עבודה ראשית</div>
        <nav>
          {NAV.map(([key, label, icon]) => (
            <a key={key} href={`#/app/${key}`} className={`side-link ${current === key ? 'active' : ''}`}>
              <Icon name={icon} /> <span>{label}</span>
              {data[key] && key !== 'dashboard' && <em>{data[key].length}</em>}
            </a>
          ))}
        </nav>
        <div className="side-bottom">
          <button className="side-link" onClick={() => setSettingsOpen(true)}><Icon name="settings" /> <span>הגדרות חיבור וערוצים</span></button>
          <div className={`conn ${demo ? 'demo' : 'live'}`}><span className="dot" />{demo ? 'מצב הדגמה · נתוני דמו' : 'מחובר ל-n8n'}</div>
        </div>
      </aside>
      {navOpen && <div className="side-scrim" onClick={() => setNavOpen(false)} />}

      <main className="crm-main">
        <button className="mobile-menu" onClick={() => setNavOpen(true)} aria-label="תפריט"><Icon name="menu" /></button>
        {current === 'dashboard'
          ? <Dashboard load={load} data={data} notify={notify} onRefresh={() => setData({})} />
          : <Board key={current} table={current} rows={data[current]} load={load} setRows={setRows} notify={notify} />}
      </main>

      <button className="chat-fab" onClick={() => setChatOpen((o) => !o)} aria-label="צ׳אט עם סוכן המנהל">
        <Icon name={chatOpen ? 'close' : 'bot'} size={24} />
      </button>
      <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} onTaskCreated={() => setData((d) => ({ ...d, Tasks: undefined }))} />

      {settingsOpen && (
        <SettingsModal
          onClose={() => setSettingsOpen(false)}
          onSaved={async (connected) => {
            setSettingsOpen(false); setData({}); setDemo(isDemo());
            if (connected) {
              try { await api({ action: 'list', table: 'Tasks' }); notify('מחובר ל-n8n ✓'); }
              catch (e) { notify('החיבור נכשל: ' + e.message, true); }
            }
          }}
        />
      )}
      {toast && <div className={`toast ${toast.error ? 'err' : ''}`} role="status">{toast.msg}</div>}
    </div>
  );
}
