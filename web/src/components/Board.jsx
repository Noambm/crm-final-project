import React, { useEffect, useMemo, useState } from 'react';
import { BOARDS, STATUSES, GROUP_COLORS, statusInfo, money, fdate } from '../config.js';
import { api } from '../api.js';
import Icon from './Icon.jsx';
import { ItemModal, ConfirmModal } from './Modals.jsx';

export default function Board({ table, rows, load, setRows, notify }) {
  const b = BOARDS[table];
  const [error, setError] = useState(null);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [mode, setMode] = useState(() => { try { return localStorage.getItem('view:' + table) || 'table'; } catch { return 'table'; } });
  const [closed, setClosed] = useState({});
  const [creating, setCreating] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => { load(table).catch((e) => setError(e.message)); }, [table]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { try { localStorage.setItem('view:' + table, mode); } catch { /* ignore */ } }, [mode, table]);

  const groupTable = b.group === 'Status' ? table : null;
  const groups = useMemo(() => {
    let list = rows || [];
    const s = q.trim().toLowerCase();
    if (s) list = list.filter((r) => Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(s)));
    if (statusFilter) list = list.filter((r) => r.Status === statusFilter);
    if (!b.group) return [{ key: 'all', name: 'כל הרשומות', color: GROUP_COLORS[0], rows: list }];
    const order = groupTable ? Object.keys(STATUSES[table]) : [];
    const map = new Map(order.map((k) => [k, []]));
    list.forEach((r) => { const k = r[b.group] || ''; if (!map.has(k)) map.set(k, []); map.get(k).push(r); });
    return [...map.entries()].map(([k, rs], i) => ({
      key: k,
      name: groupTable ? statusInfo(table, k).label : (k || 'ללא קטגוריה'),
      color: groupTable ? statusInfo(table, k).color : GROUP_COLORS[i % GROUP_COLORS.length],
      rows: rs
    }));
  }, [rows, q, statusFilter, table, b.group, groupTable]);

  async function save(id, field, value) {
    const prev = rows.find((r) => r.id === id)?.[field];
    setRows(table, (rs) => rs.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
    try { await api({ action: 'update', table, id, payload: { [field]: value } }); notify('נשמר ✓'); }
    catch (e) {
      setRows(table, (rs) => rs.map((r) => (r.id === id ? { ...r, [field]: prev } : r)));
      notify('השמירה נכשלה: ' + e.message, true);
    }
  }
  async function create(payload) {
    const j = await api({ action: 'create', table, payload });
    setRows(table, (rs) => [...rs, { ...payload, id: j.record?.id || 'tmp' + Date.now() }]);
    notify('נוצר ✓');
  }
  async function remove(id) {
    try { await api({ action: 'delete', table, id }); setRows(table, (rs) => rs.filter((r) => r.id !== id)); notify('נמחק'); }
    catch (e) { notify('המחיקה נכשלה: ' + e.message, true); }
  }

  const visible = groups.filter((g) => g.rows.length || (mode === 'kanban' && groupTable && !q && !statusFilter));
  const total = (rows || []).length;

  return (
    <div className="board-page">
      <header className="page-head">
        <div className="page-title">
          <span className="title-icon"><Icon name={b.icon} size={22} /></span>
          <div>
            <h1>{b.title}</h1>
            <p>{b.sub}</p>
          </div>
        </div>
        <div className="toolbar">
          {b.icon !== 'errors' && <button className="btn primary" onClick={() => setCreating({})}><Icon name="plus" size={16} /> פריט חדש</button>}
          <label className="search"><Icon name="search" size={16} /><input placeholder="חיפוש" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          {STATUSES[table] && (
            <select className="chip" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">כל הסטטוסים</option>
              {Object.entries(STATUSES[table]).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
          )}
          {b.group && (
            <div className="seg" role="tablist">
              <button className={mode === 'table' ? 'on' : ''} onClick={() => setMode('table')}><Icon name="table" size={16} /> טבלה</button>
              <button className={mode === 'kanban' ? 'on' : ''} onClick={() => setMode('kanban')}><Icon name="kanban" size={16} /> קנבן</button>
            </div>
          )}
          <button className="btn ghost icon" title="רענון" onClick={() => { setError(null); load(table, true).catch((e) => setError(e.message)); }}><Icon name="refresh" size={16} /></button>
          <span className="count">{total} פריטים</span>
        </div>
      </header>

      {error ? <div className="empty error">⚠️ {error}</div>
        : !rows ? <SkeletonBoard />
        : !visible.length ? <div className="empty">אין פריטים להצגה. לחצו "פריט חדש" כדי להתחיל.</div>
        : mode === 'kanban' && b.group ? <Kanban table={table} groups={visible} save={save} onAdd={(k) => setCreating({ [b.group]: k })} />
        : visible.map((g) => (
          <section key={g.key} className={`group ${closed[g.key] ? 'closed' : ''}`} style={{ '--gc': g.color }}>
            <button className="group-head" onClick={() => setClosed((c) => ({ ...c, [g.key]: !c[g.key] }))}>
              <Icon name="chevron" size={18} className="caret" /> <span>{g.name}</span> <small>{g.rows.length} פריטים</small>
            </button>
            {!closed[g.key] && (
              <div className="table-wrap">
                <table className="board" style={{ minWidth: 260 + b.cols.length * 120 }}>
                  <thead><tr><th>{b.primaryLabel}</th>{b.cols.map((c) => <th key={c[0]}>{c[1]}</th>)}<th className="act" /></tr></thead>
                  <tbody>
                    {g.rows.map((r) => (
                      <tr key={r.id}>
                        <td className="prim">
                          {b.primaryReadOnly
                            ? (r[b.primary] || <span className="muted">{table === 'Invoices' ? 'ממתין למספור…' : '—'}</span>)
                            : <EditableCell value={r[b.primary]} type="text" onSave={(v) => save(r.id, b.primary, v)} />}
                        </td>
                        {b.cols.map(([f, , type, ro]) => (
                          <td key={f} className={`t-${type.split(':')[0]}`}>
                            <Cell table={table} row={r} field={f} type={type} readOnly={ro} onSave={(v) => save(r.id, f, v)} />
                          </td>
                        ))}
                        <td className="act">{b.icon !== 'errors' && <button className="del" title="מחיקה" onClick={() => setDeleting(r)}><Icon name="trash" size={15} /></button>}</td>
                      </tr>
                    ))}
                    {b.icon !== 'errors' && (
                      <tr className="add-row"><td colSpan={b.cols.length + 2}><button onClick={() => setCreating(b.group ? { [b.group]: g.key } : {})}>+ הוספת פריט</button></td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}

      {creating && <ItemModal table={table} preset={creating} onClose={() => setCreating(null)} onCreate={create} />}
      {deleting && (
        <ConfirmModal
          text={`למחוק את "${deleting[b.primary] || 'הפריט'}"? לא ניתן לבטל.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => { const id = deleting.id; setDeleting(null); remove(id); }}
        />
      )}
    </div>
  );
}

function Cell({ table, row, field, type, readOnly, onSave }) {
  const v = row[field];
  if (type === 'status' || type === 'priority') {
    const t = type === 'priority' ? 'Priority' : table;
    return <StatusCell table={t} value={v} onSave={readOnly ? null : onSave} />;
  }
  if (type === 'sla') return <StatusCell table="Sla" value={v} onSave={null} />;
  if (type === 'datetime') return <span className={'dt' + (row.SlaStatus === 'Breached' ? ' late' : '')}>{v ? new Date(v).toLocaleString('he-IL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''}</span>;
  if (type === 'link') return v ? <a className="doc-link" href={v} target="_blank" rel="noreferrer"><Icon name="file" size={15} /> פתיחה</a> : null;
  if (type === 'checkbox') return (
    <button className={`check ${v ? 'on' : ''}`} disabled={readOnly} onClick={() => onSave(!v)} aria-label={v ? 'כן' : 'לא'}>{v && <Icon name="check" size={14} />}</button>
  );
  if (readOnly) return <span title={String(v ?? '')}>{type === 'money' ? money(v) : type === 'date' ? fdate(v) : v}</span>;
  return <EditableCell value={v} type={type} onSave={onSave} />;
}

export function StatusCell({ table, value, onSave }) {
  const [open, setOpen] = useState(false);
  const s = statusInfo(table, value);
  useEffect(() => {
    if (!open) return undefined;
    const close = () => setOpen(false);
    setTimeout(() => document.addEventListener('click', close), 0);
    return () => document.removeEventListener('click', close);
  }, [open]);
  return (
    <div className="status-wrap">
      <button className="status" style={{ background: s.color }} onClick={() => onSave && setOpen((o) => !o)} disabled={!onSave}>{s.label}</button>
      {open && (
        <div className="status-menu">
          {Object.entries(STATUSES[table] || {}).map(([k, o]) => (
            <button key={k} style={{ background: o.color }} onClick={() => { setOpen(false); if (k !== value) onSave(k); }}>{o.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function EditableCell({ value, type, onSave }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState('');
  const isSelect = type.startsWith('select:');
  const shown = type === 'money' ? money(value) : type === 'date' ? fdate(value) : value;

  function start() { setVal(type === 'date' ? String(value || '').slice(0, 10) : value ?? ''); setEditing(true); }
  function commit(next = val) {
    setEditing(false);
    let out = next;
    if ((type === 'number' || type === 'money') && out !== '') out = Number(out);
    if (out !== (value ?? '')) onSave(out);
  }
  if (!editing) return <button className="cell-btn" onClick={start} title={String(value ?? '')}>{shown || <span className="placeholder">—</span>}</button>;
  if (isSelect) return (
    <select autoFocus className="cell-input" value={val} onChange={(e) => commit(e.target.value)} onBlur={() => setEditing(false)}>
      <option value="" />
      {type.slice(7).split('|').map((o) => <option key={o}>{o}</option>)}
    </select>
  );
  return (
    <input
      autoFocus className="cell-input" value={val}
      type={{ number: 'number', money: 'number', date: 'date', email: 'email' }[type] || 'text'}
      step={type === 'money' ? '0.01' : undefined}
      onChange={(e) => setVal(e.target.value)} onBlur={() => commit()}
      onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }}
    />
  );
}

function Kanban({ table, groups, save, onAdd }) {
  const b = BOARDS[table];
  const [over, setOver] = useState(null);
  const sub = b.cols.filter(([f, , t]) => f !== b.group && ['money', 'text', 'email', 'date', 'priority', 'sla'].includes(t.split(':')[0])).slice(0, 3);
  return (
    <div className="kanban">
      {groups.map((g) => (
        <div
          key={g.key}
          className={`k-col ${over === g.key ? 'over' : ''}`}
          style={{ '--gc': g.color }}
          onDragOver={(e) => { e.preventDefault(); setOver(g.key); }}
          onDragLeave={() => setOver(null)}
          onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) save(id, b.group, g.key); }}
        >
          <div className="k-head"><span>{g.name}</span><b>{g.rows.length}</b></div>
          <div className="k-cards">
            {g.rows.map((r) => (
              <article key={r.id} className="k-card" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', r.id)}>
                <h4>{r[b.primary] || '—'}</h4>
                {sub.map(([f, label, t]) => r[f] ? (
                  <div key={f} className="k-meta">
                    <span>{label}</span>
                    {t === 'priority' || t === 'sla' ? <i className="pill" style={{ background: statusInfo(t === 'sla' ? 'Sla' : 'Priority', r[f]).color }}>{statusInfo(t === 'sla' ? 'Sla' : 'Priority', r[f]).label}</i>
                      : <b>{t === 'money' ? money(r[f]) : t === 'date' ? fdate(r[f]) : r[f]}</b>}
                  </div>
                ) : null)}
              </article>
            ))}
            <button className="k-add" onClick={() => onAdd(g.key)}>+ הוספה</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function SkeletonBoard() {
  return (
    <div className="skeleton">
      {[0, 1].map((g) => (
        <div key={g} className="sk-group"><div className="sk-line w30" />{[0, 1, 2].map((i) => <div key={i} className="sk-row" />)}</div>
      ))}
    </div>
  );
}
