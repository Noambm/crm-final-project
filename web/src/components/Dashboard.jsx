import React, { useEffect, useMemo, useState } from 'react';
import { STATUSES, statusInfo, money, fdate, todayISO, C } from '../config.js';
import Icon from './Icon.jsx';

const TABLES = ['Invoices', 'Leads', 'Tasks', 'Orders', 'Tickets'];
const HE_MONTHS = ['ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי', 'יוני', 'יולי', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳'];
const isIssued = (i) => String(i.Status || '').startsWith('Issued') || i.Status === 'Paid';
// A tax document is "stuck" when its PDF failed, it failed validation, or it has waited over 15 minutes in Draft / Queued
const ageMin = (i) => { const t = Date.parse(i.Created || i.createdTime || ''); return Number.isNaN(t) ? 0 : (Date.now() - t) / 60000; };
const isStuck = (i) => ['Failed', 'Invalid'].includes(i.Status) || (['Draft', 'Queued'].includes(i.Status) && ageMin(i) > 15);
const stuckReason = (i) => {
  if (i.Status === 'Failed') return 'הפקת ה-PDF נכשלה';
  if (i.Status === 'Invalid') return 'לא עבר בדיקת תקינות';
  const h = Math.floor(ageMin(i) / 60);
  return 'ממתין ' + (h >= 1 ? `${h} שע׳` : `${Math.round(ageMin(i))} דק׳`) + (i.Status === 'Queued' ? ' בתור להפקה' : ' כטיוטה');
};

export default function Dashboard({ load, data, notify, onRefresh }) {
  const [error, setError] = useState(null);
  useEffect(() => {
    Promise.all(TABLES.map((t) => load(t))).catch((e) => setError(e.message));
  }, [data.Invoices === undefined]); // eslint-disable-line react-hooks/exhaustive-deps

  const ready = TABLES.every((t) => data[t]);
  const m = useMemo(() => (ready ? metrics(data) : null), [ready, data]);

  return (
    <div className="dash">
      <header className="page-head">
        <div className="page-title">
          <span className="title-icon"><Icon name="dashboard" size={22} /></span>
          <div><h1>בוקר טוב, נעם</h1><p>{new Date().toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · תמונת מצב של העסק</p></div>
        </div>
        <div className="toolbar"><button className="btn ghost" onClick={() => { onRefresh(); notify('הנתונים רועננו'); }}><Icon name="refresh" size={16} /> רענון</button></div>
      </header>

      {error ? <div className="empty error">⚠️ {error}</div> : !m ? <div className="kpis">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="kpi sk" />)}</div> : (
        <>
          {m.stuckDocs.length > 0 && (
            <a className="alert-bar" href="#stuck-docs">
              <Icon name="file" size={18} />
              <b>{m.stuckDocs.length === 1 ? 'מסמך מס אחד לא הונפק' : `${m.stuckDocs.length} מסמכי מס לא הונפקו`}</b>
              <span>הלקוח עוד לא קיבל PDF – פרטים בפאנל למטה</span>
            </a>
          )}
          <section className="kpis">
            <Kpi color={C.green} icon="invoices" label="הכנסות החודש" value={money(m.monthRev) || '₪0'} delta={m.delta} note="לעומת החודש הקודם" />
            <Kpi color={C.orange} icon="file" label="חשבוניות פתוחות" value={m.openInv.length} note={money(m.openSum) + ' ממתינים לתשלום'} />
            <Kpi color={C.blue} icon="leads" label="לידים חדשים" value={m.byStatus.New || 0} note={`${m.leads} לידים · ${m.conv}% המרה`} />
            <Kpi color={C.purple} icon="tasks" label="משימות להיום" value={m.todayTasks.length} note={`${m.activeOrders} הזמנות פעילות`} />
            <Kpi color={m.breached ? C.red : C.teal} icon="ticket" label="תלונות פתוחות" value={m.openTickets.length} note={m.breached ? `${m.breached} בחריגת SLA · ${m.atRisk} בסיכון` : `${m.atRisk} בסיכון · ${m.slaMet}% עמדו ביעד`} />
          </section>

          <section className="dash-grid">
            <div className="panel wide">
              <div className="panel-head"><h3>הכנסות – 6 חודשים אחרונים</h3><span className="muted">מסמכים שהופקו (כולל מע״מ)</span></div>
              <RevenueChart months={m.months} values={m.revBy} />
            </div>
            <div className="panel">
              <div className="panel-head"><h3>מסמכי מס לפי סטטוס</h3></div>
              <Donut items={m.invByStatus} />
            </div>
            <div className="panel">
              <div className="panel-head"><h3>משפך הלידים</h3><a href="#/app/Leads" className="link">לבורד ←</a></div>
              {Object.keys(STATUSES.Leads).filter((k) => m.byStatus[k]).map((k) => {
                const s = statusInfo('Leads', k);
                return (
                  <div className="hbar" key={k}>
                    <span>{s.label}</span>
                    <div className="track"><div style={{ width: `${(m.byStatus[k] / m.maxLead) * 100}%`, background: s.color }} /></div>
                    <b>{m.byStatus[k]}</b>
                  </div>
                );
              })}
            </div>
            <div className="panel">
              <div className="panel-head"><h3>משימות להיום</h3><a href="#/app/Tasks" className="link">לבורד ←</a></div>
              {m.todayTasks.length ? (
                <ul className="list">
                  {m.todayTasks.slice(0, 6).map((t) => {
                    const s = statusInfo('Tasks', t.Status); const p = statusInfo('Priority', t.Priority);
                    return <li key={t.id}><span className="dotc" style={{ background: p.color }} title={p.label} />{t.Title}<i className="pill" style={{ background: s.color }}>{s.label}</i></li>;
                  })}
                </ul>
              ) : <div className="empty small">אין משימות פתוחות להיום 🎉</div>}
            </div>
            <div className="panel">
              <div className="panel-head"><h3>תלונות פתוחות · SLA</h3><a href="#/app/Tickets" className="link">לבורד ←</a></div>
              {m.openTickets.length ? (
                <ul className="list">
                  {[...m.openTickets].sort((a, b) => String(a.SlaDue || '9').localeCompare(String(b.SlaDue || '9'))).slice(0, 6).map((t) => {
                    const s = statusInfo('Sla', t.SlaStatus); const p = statusInfo('Priority', t.Priority);
                    return <li key={t.id}><span className="dotc" style={{ background: p.color }} title={p.label} /><span className="grow">{t.Subject}<small className="muted"> · {t.CustomerName}</small></span><i className="pill" style={{ background: s.color }}>{s.label}</i></li>;
                  })}
                </ul>
              ) : <div className="empty small">אין תלונות פתוחות 🎉</div>}
            </div>
            <div className={'panel' + (m.stuckDocs.length ? ' danger' : '')} id="stuck-docs">
              <div className="panel-head"><h3>מסמכים שלא הונפקו</h3><a href="#/app/Invoices" className="link">לבורד ←</a></div>
              {m.stuckDocs.length ? (
                <>
                  <ul className="list">
                    {m.stuckDocs.slice(0, 6).map((i) => {
                      const s = statusInfo('Invoices', i.Status);
                      return <li key={i.id}><b className="mono">{i.InvoiceNumber || '—'}</b><span className="grow">{i.CustomerName || i.CustomerId}<small className="muted"> · {stuckReason(i)}</small></span><i className="pill" style={{ background: s.color }}>{s.label}</i></li>;
                    })}
                  </ul>
                  <p className="hint">לתיקון: בבורד מסמכי המס משנים את הסטטוס ל״בהפקה״ – המסמך מופק מחדש תוך דקה.</p>
                </>
              ) : <div className="empty small">כל המסמכים הונפקו ✅</div>}
            </div>
            <div className="panel">
              <div className="panel-head"><h3>מסמכים אחרונים</h3><a href="#/app/Invoices" className="link">לבורד ←</a></div>
              <ul className="list">
                {m.recent.map((i) => {
                  const s = statusInfo('Invoices', i.Status);
                  return <li key={i.id}><b className="mono">{i.InvoiceNumber || '—'}</b><span className="grow">{i.CustomerName || i.CustomerId}</span><span>{money(i.Total)}</span><i className="pill" style={{ background: s.color }}>{s.label}</i></li>;
                })}
              </ul>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function metrics(data) {
  const inv = data.Invoices, leads = data.Leads, tasks = data.Tasks, orders = data.Orders, tickets = data.Tickets || [];
  const openTickets = tickets.filter((t) => !['Resolved', 'Closed'].includes(t.Status));
  const closedT = tickets.filter((t) => ['Met', 'Breached'].includes(t.SlaStatus) && ['Resolved', 'Closed'].includes(t.Status));
  const today = todayISO();
  const months = [];
  for (let k = 5; k >= 0; k -= 1) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - k); months.push(d.toISOString().slice(0, 7)); }
  const issued = inv.filter(isIssued);
  const revBy = months.map((mm) => issued.filter((i) => String(i.IssueDate || i.createdTime || '').startsWith(mm)).reduce((s, i) => s + Number(i.Total || 0), 0));
  const monthRev = revBy[5], prev = revBy[4];
  const openInv = inv.filter((i) => ['Draft', 'Queued', 'Issued', 'Issued (HTML)'].includes(i.Status) && i.DocType !== 'קבלה');
  const byStatus = {};
  leads.forEach((l) => { const k = l.Status || 'New'; byStatus[k] = (byStatus[k] || 0) + 1; });
  const invByStatus = Object.keys(STATUSES.Invoices).map((k) => ({ ...statusInfo('Invoices', k), n: inv.filter((i) => i.Status === k).length })).filter((x) => x.n);
  return {
    months, revBy, monthRev,
    delta: prev ? Math.round(((monthRev - prev) / prev) * 100) : null,
    openInv, openSum: openInv.reduce((s, i) => s + Number(i.Total || i.Amount || 0), 0),
    byStatus, maxLead: Math.max(1, ...Object.values(byStatus)), leads: leads.length,
    conv: leads.length ? Math.round(((byStatus.Won || 0) / leads.length) * 100) : 0,
    todayTasks: tasks.filter((t) => t.Status !== 'Done' && (!t.DueDate || String(t.DueDate).slice(0, 10) <= today)),
    activeOrders: orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.Status)).length,
    invByStatus, openTickets, breached: openTickets.filter((t) => t.SlaStatus === 'Breached').length, atRisk: openTickets.filter((t) => t.SlaStatus === 'At risk').length,
    slaMet: closedT.length ? Math.round((closedT.filter((t) => t.SlaStatus === 'Met').length / closedT.length) * 100) : 100,
    stuckDocs: inv.filter(isStuck).sort((a, b) => ageMin(b) - ageMin(a)),
    recent: [...inv].filter((i) => i.InvoiceNumber).sort((a, b) => String(b.IssueDate).localeCompare(String(a.IssueDate))).slice(0, 5)
  };
}

function Kpi({ color, icon, label, value, note, delta }) {
  return (
    <div className="kpi" style={{ '--c': color }}>
      <div className="kpi-top"><span className="kpi-icon"><Icon name={icon} size={18} /></span><span>{label}</span></div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-note">
        {delta != null && <b className={delta >= 0 ? 'up' : 'down'}>{delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}%</b>} {note}
      </div>
    </div>
  );
}

function RevenueChart({ months, values }) {
  const max = Math.max(1, ...values) * 1.15;
  const W = 600, H = 220;
  const step = W / (values.length - 1);
  const pts = values.map((v, i) => [W - i * step, H - (v / max) * H]); // RTL: newest on the left
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`;
  return (
    <div className="rev">
      <div className="rev-plot">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="גרף הכנסות">
          <defs>
            <linearGradient id="revg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6161ff" stopOpacity=".35" /><stop offset="1" stopColor="#6161ff" stopOpacity="0" /></linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} className="grid" />)}
          <path d={area} fill="url(#revg)" />
          <path d={line} fill="none" stroke="#6161ff" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        {pts.map((p, i) => (
          <span key={i} className="rev-dot" style={{ right: `${(i / (values.length - 1)) * 100}%`, top: `${(p[1] / H) * 100}%` }}>
            <em>{money(values[i]) || '₪0'}</em>
          </span>
        ))}
      </div>
      <div className="rev-x">{months.map((mm) => <span key={mm}>{HE_MONTHS[Number(mm.slice(5)) - 1]}</span>)}</div>
    </div>
  );
}

function Donut({ items }) {
  const total = items.reduce((s, x) => s + x.n, 0) || 1;
  const r = 52, c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="donut">
      <svg viewBox="0 0 140 140" role="img" aria-label="מסמכים לפי סטטוס">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#eef0f5" strokeWidth="18" />
        {items.map((x) => {
          const len = (x.n / total) * c;
          const el = <circle key={x.label} cx="70" cy="70" r={r} fill="none" stroke={x.color} strokeWidth="18" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-acc} transform="rotate(-90 70 70)" />;
          acc += len;
          return el;
        })}
        <text x="70" y="68" textAnchor="middle" className="donut-n">{items.reduce((s, x) => s + x.n, 0)}</text>
        <text x="70" y="88" textAnchor="middle" className="donut-l">מסמכים</text>
      </svg>
      <ul>{items.map((x) => <li key={x.label}><i style={{ background: x.color }} />{x.label}<b>{x.n}</b></li>)}</ul>
    </div>
  );
}
