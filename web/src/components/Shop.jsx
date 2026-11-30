import React, { useEffect, useMemo, useState } from 'react';
import Icon from './Icon.jsx';
import { storeApi, isShopDemo, load, save, money, SHIPPING, PAYMENT, FREE_SHIPPING } from '../shopApi.js';

// Online store: catalog → cart → sign-up → checkout. Every purchase is sent to n8n WF12,
// which creates the customer, order, tax invoice and a sales lead for the sales team.

const CATS = {
  'מחשבים': { icon: 'laptop', grad: 'linear-gradient(135deg,#5b5cf0,#9a7bff)' },
  'אוזניות': { icon: 'headphones', grad: 'linear-gradient(135deg,#ff5a7a,#ff9a6b)' },
  'טלפונים': { icon: 'smartphone', grad: 'linear-gradient(135deg,#1c1f3f,#4a4f8f)' },
  'מסכים': { icon: 'monitor', grad: 'linear-gradient(135deg,#00a9a5,#4fd1a5)' },
  'רמקולים': { icon: 'speaker', grad: 'linear-gradient(135deg,#ff9f1c,#ffcb47)' }
};
const catOf = (c) => CATS[c] || { icon: 'bag', grad: 'linear-gradient(135deg,#6161ff,#579bfc)' };
const go = (path) => { window.location.hash = path; };

export default function Shop({ sub }) {
  const [products, setProducts] = useState(null);
  const [loadErr, setLoadErr] = useState('');
  const [cart, setCart] = useState(() => load('shop-cart', []));
  const [customer, setCustomer] = useState(() => load('shop-customer', null));
  const [lastOrder, setLastOrder] = useState(() => load('shop-last-order', null));
  const [cartOpen, setCartOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => { save('shop-cart', cart); }, [cart]);
  useEffect(() => { save('shop-customer', customer); }, [customer]);
  useEffect(() => { window.scrollTo(0, 0); }, [sub]);
  useEffect(() => {
    storeApi({ action: 'products' }).then((r) => setProducts(r.products)).catch((e) => setLoadErr(e.message));
  }, []);
  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t); }, [toast]);

  const bySku = useMemo(() => Object.fromEntries((products || []).map((p) => [p.sku, p])), [products]);
  const lines = cart.filter((l) => bySku[l.sku]).map((l) => ({ ...l, p: bySku[l.sku] }));
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.qty * l.p.price, 0);

  const setQty = (sku, qty) => setCart((c) => (qty <= 0 ? c.filter((l) => l.sku !== sku) : c.some((l) => l.sku === sku) ? c.map((l) => (l.sku === sku ? { ...l, qty: Math.min(qty, 5) } : l)) : [...c, { sku, qty: Math.min(qty, 5) }]));
  const add = (p) => { const cur = cart.find((l) => l.sku === p.sku)?.qty || 0; if (cur >= 5) { setToast('אפשר להזמין עד 5 יחידות מכל מוצר'); return; } setQty(p.sku, cur + 1); setToast(`${p.name} נוסף לסל`); };
  const qtyOf = (sku) => cart.find((l) => l.sku === sku)?.qty || 0;

  const shared = { products, bySku, lines, count, subtotal, customer, setCustomer, setQty, add, qtyOf, setDetail, setCartOpen };
  let page;
  if (sub === 'checkout') page = <Checkout {...shared} onDone={(o) => { setLastOrder(o); save('shop-last-order', o); setCart([]); go('#/shop/order/' + o.orderId); }} />;
  else if (sub === 'account') page = <Account customer={customer} setCustomer={setCustomer} />;
  else if (sub?.startsWith('order/')) page = <ThankYou order={lastOrder} />;
  else page = <Catalog {...shared} loadErr={loadErr} />;

  return (
    <div className="shop">
      <div className="shop-promo">
        <span><Icon name="truck" size={15} /> משלוח חינם מעל {money(FREE_SHIPPING)}</span>
        <span><Icon name="card" size={15} /> עד 12 תשלומים ללא ריבית מעל ₪1,000</span>
        <span><Icon name="badge" size={15} /> אחריות יבואן רשמי</span>
      </div>
      <header className="shop-head">
        <a className="shop-brand" href="#/shop"><span className="shop-mark"><Icon name="zap" size={18} /></span><span>אלקטרו<b>-נעם</b></span></a>
        <nav className="shop-nav">
          <a href="#/shop" className={!sub ? 'on' : ''}>חנות</a>
          <a href="#/shop/account" className={sub === 'account' ? 'on' : ''}><Icon name="user" size={17} /> {customer ? customer.name.split(' ')[0] : 'החשבון שלי'}</a>
          <a href="#/" className="shop-proj"><Icon name="workflow" size={16} /> על הפרויקט</a>
        </nav>
        <button className="cart-btn" onClick={() => setCartOpen(true)} aria-label={`סל קניות, ${count} פריטים`}>
          <Icon name="cart" size={20} />{count > 0 && <em key={count}>{count}</em>}
        </button>
      </header>
      {isShopDemo() && <div className="shop-demo"><Icon name="info" size={15} /> השרת לא זמין כרגע – החנות מוצגת במצב הדגמה (ההזמנה לא תגיע ל-n8n).</div>}

      <main className="shop-main">{page}</main>

      <footer className="shop-foot">
        <div><b>אלקטרו-נעם</b> · חנות דמיונית לפרויקט גמר בהטמעת AI</div>
        <div className="muted">כל הזמנה עוברת ל-n8n: לקוח → הזמנה → חשבונית מס → ליד לאיש מכירות · ללא פרטי אשראי באתר</div>
      </footer>

      {cartOpen && <CartDrawer {...shared} onClose={() => setCartOpen(false)} />}
      {detail && <ProductModal p={detail} qty={qtyOf(detail.sku)} add={add} onClose={() => setDetail(null)} />}
      {toast && <div className="shop-toast" role="status"><Icon name="check" size={16} /> {toast}</div>}
    </div>
  );
}

/* ---------------- catalog ---------------- */
function Catalog({ products, loadErr, add, qtyOf, setQty, setDetail }) {
  const [cat, setCat] = useState('הכל');
  const [q, setQ] = useState('');
  const cats = ['הכל', ...new Set((products || []).map((p) => p.category))];
  const list = (products || []).filter((p) => (cat === 'הכל' || p.category === cat) && (!q || (p.name + p.description).toLowerCase().includes(q.toLowerCase())));
  const hero = (products || []).find((p) => p.sku === 'APL-MBA3') || (products || [])[0];

  return (
    <>
      <section className="shop-hero">
        <div className="sh-copy">
          <span className="sh-eyebrow"><Icon name="sparkles" size={14} /> קנייה חכמה, שירות אנושי + AI</span>
          <h1>הגאדג׳טים הבאים שלך,<br /><span>במחיר הוגן ובלי כאב ראש.</span></h1>
          <p>נרשמים בשנייה, מוסיפים לסל ומזמינים. נציג מכירות חוזר אליך לתיאום תשלום ומשלוח, וחשבונית מס נשלחת אוטומטית.</p>
          <div className="sh-cta">
            <a className="btn primary lg" href="#catalog" onClick={(e) => { e.preventDefault(); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }); }}>לקטלוג <Icon name="back" size={18} /></a>
            {hero && <button className="btn glass lg" onClick={() => setDetail(hero)}>{hero.name} · {money(hero.price)}</button>}
          </div>
        </div>
        <div className="sh-art" aria-hidden="true">
          <div className="sh-tile t1"><Icon name="laptop" size={64} /></div>
          <div className="sh-tile t2"><Icon name="headphones" size={44} /></div>
          <div className="sh-tile t3"><Icon name="smartphone" size={40} /></div>
          <div className="sh-tile t4"><Icon name="speaker" size={36} /></div>
        </div>
      </section>

      <section className="perks">
        <div><Icon name="truck" size={22} /><b>משלוח עד הבית</b><span>3–5 ימי עסקים, או אקספרס</span></div>
        <div><Icon name="badge" size={22} /><b>אחריות רשמית</b><span>שנה לפחות על כל מוצר</span></div>
        <div><Icon name="undo" size={22} /><b>14 יום להחזרה</b><span>לפי חוק הגנת הצרכן</span></div>
        <div><Icon name="telegram" size={22} /><b>שירות בטלגרם 24/7</b><span>בוט AI למשלוחים, החזרות ואחריות</span></div>
      </section>

      <section id="catalog" className="catalog">
        <div className="cat-bar">
          <h2>הקטלוג</h2>
          <div className="chips">{cats.map((c) => <button key={c} className={c === cat ? 'chip on' : 'chip'} onClick={() => setCat(c)}>{c}</button>)}</div>
          <label className="shop-search"><Icon name="search" size={17} /><input placeholder="חיפוש מוצר…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        </div>
        {loadErr && <div className="shop-err">{loadErr}</div>}
        {!products && !loadErr && <div className="grid">{[0, 1, 2, 3].map((i) => <div key={i} className="pcard skel" />)}</div>}
        {products && (
          <div className="grid">
            {list.map((p, i) => {
              const c = catOf(p.category); const inCart = qtyOf(p.sku);
              return (
                <article key={p.sku} className={'pcard' + (p.available ? '' : ' out')} style={{ '--d': `${i * 0.06}s` }}>
                  <button className="pc-visual" style={{ background: c.grad }} onClick={() => setDetail(p)} aria-label={`פרטים על ${p.name}`}>
                    <Icon name={c.icon} size={58} />
                    {!p.available && <span className="badge out">אזל מהמלאי</span>}
                    {p.available && p.lowStock && <span className="badge low">נשארו יחידות אחרונות</span>}
                  </button>
                  <div className="pc-body">
                    <small>{p.category}</small>
                    <h3><button onClick={() => setDetail(p)}>{p.name}</button></h3>
                    <p>{p.description}</p>
                    <div className="pc-foot">
                      <b className="price">{money(p.price)}</b>
                      {!p.available ? <span className="muted">בקרוב במלאי</span>
                        : inCart ? <Stepper qty={inCart} onChange={(n) => setQty(p.sku, n)} />
                          : <button className="btn primary" onClick={() => add(p)}><Icon name="plus" size={16} /> לסל</button>}
                    </div>
                  </div>
                </article>
              );
            })}
            {!list.length && <div className="empty">לא נמצאו מוצרים.</div>}
          </div>
        )}
      </section>
    </>
  );
}

function Stepper({ qty, onChange }) {
  return (
    <div className="stepper">
      <button onClick={() => onChange(qty + 1)} aria-label="עוד אחד" disabled={qty >= 5}><Icon name="plus" size={15} /></button>
      <span className="mono">{qty}</span>
      <button onClick={() => onChange(qty - 1)} aria-label="פחות אחד">{qty === 1 ? <Icon name="trash" size={15} /> : <Icon name="minus" size={15} />}</button>
    </div>
  );
}

function ProductModal({ p, qty, add, onClose }) {
  const c = catOf(p.category);
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="shop-overlay" onClick={onClose}>
      <div className="pmodal" role="dialog" aria-label={p.name} onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose} aria-label="סגירה"><Icon name="close" /></button>
        <div className="pm-visual" style={{ background: c.grad }}><Icon name={c.icon} size={110} /></div>
        <div className="pm-body">
          <small>{p.category} · מק״ט {p.sku}</small>
          <h2>{p.name}</h2>
          <p>{p.description}</p>
          <ul className="pm-feats">
            <li><Icon name="badge" size={16} /> אחריות יבואן רשמי</li>
            <li><Icon name="truck" size={16} /> {p.price >= FREE_SHIPPING ? 'משלוח חינם' : 'משלוח ₪29 · חינם מעל ₪300'}</li>
            {p.price >= 1000 && <li><Icon name="card" size={16} /> עד 12 תשלומים ללא ריבית</li>}
            <li><Icon name="undo" size={16} /> 14 יום להחזרה</li>
          </ul>
          <div className="pm-buy">
            <b className="price xl">{money(p.price)}</b>
            {p.available
              ? <button className="btn primary lg" onClick={() => { add(p); onClose(); }}><Icon name="cart" size={18} /> {qty ? `עוד אחד לסל (${qty} בסל)` : 'הוספה לסל'}</button>
              : <span className="badge out static">אזל מהמלאי</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- cart ---------------- */
function CartDrawer({ lines, subtotal, setQty, onClose }) {
  const left = Math.max(0, FREE_SHIPPING - subtotal);
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="shop-overlay" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-label="סל הקניות" onClick={(e) => e.stopPropagation()}>
        <div className="dr-head"><h3><Icon name="cart" /> הסל שלי</h3><button className="btn icon ghost" onClick={onClose} aria-label="סגירה"><Icon name="close" /></button></div>
        {!lines.length ? (
          <div className="dr-empty"><Icon name="cart" size={44} /><p>הסל ריק</p><button className="btn primary" onClick={onClose}>להמשיך לקנות</button></div>
        ) : (
          <>
            {subtotal > 0 && (
              <div className="ship-meter">
                <span>{left ? <>עוד <b>{money(left)}</b> למשלוח חינם</> : <><Icon name="check" size={14} /> יש לך משלוח חינם!</>}</span>
                <i><s style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING) * 100)}%` }} /></i>
              </div>
            )}
            <ul className="dr-lines">
              {lines.map((l) => (
                <li key={l.sku}>
                  <span className="dr-thumb" style={{ background: catOf(l.p.category).grad }}><Icon name={catOf(l.p.category).icon} size={22} /></span>
                  <div className="dr-info"><b>{l.p.name}</b><span className="muted">{money(l.p.price)} ליחידה</span></div>
                  <Stepper qty={l.qty} onChange={(n) => setQty(l.sku, n)} />
                  <b className="mono dr-sum">{money(l.qty * l.p.price)}</b>
                </li>
              ))}
            </ul>
            <div className="dr-foot">
              <div className="dr-total"><span>סה״כ מוצרים</span><b>{money(subtotal)}</b></div>
              <small className="muted">המחירים כוללים מע״מ · דמי משלוח נבחרים בקופה</small>
              <button className="btn primary lg block" onClick={() => { onClose(); go('#/shop/checkout'); }}>לקופה <Icon name="back" size={18} /></button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

/* ---------------- checkout ---------------- */
function Checkout({ lines, subtotal, customer, setCustomer, products, onDone }) {
  const [step, setStep] = useState(customer ? 2 : 1);
  const [form, setForm] = useState(() => customer || { name: '', email: '', phone: '', city: '' });
  const [shipping, setShipping] = useState('standard');
  const [payment, setPayment] = useState('cod');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [agree, setAgree] = useState(false);

  const fee = SHIPPING[shipping].fee(subtotal);
  const total = subtotal + fee;
  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (products && !lines.length) {
    return <div className="co-empty"><Icon name="cart" size={48} /><h2>הסל ריק</h2><p className="muted">הוסיפו מוצרים מהקטלוג כדי להמשיך לקופה.</p><a className="btn primary lg" href="#/shop">לקטלוג</a></div>;
  }

  const register = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const r = await storeApi({ action: 'register', customer: form });
      setCustomer(r.customer); setForm(r.customer); setStep(2);
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  const placeOrder = async () => {
    setErr(''); setBusy(true);
    try {
      const r = await storeApi({ action: 'checkout', customer: customer || form, items: lines.map((l) => ({ sku: l.sku, qty: l.qty })), shipping, payment, notes });
      onDone(r);
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  return (
    <div className="checkout">
      <div className="co-main">
        <a className="co-back" href="#/shop"><Icon name="arrowRight" size={16} /> חזרה לחנות</a>
        <h1>קופה</h1>
        <ol className="co-steps">
          <li className={step === 1 ? 'on' : 'done'}><span>{step > 1 ? <Icon name="check" size={14} /> : 1}</span> הרשמה / פרטים</li>
          <li className={step === 2 ? 'on' : ''}><span>2</span> משלוח ותשלום</li>
        </ol>

        {step === 1 && (
          <form className="co-card" onSubmit={register}>
            <h3>נעים להכיר 👋</h3>
            <p className="muted">נרשמים פעם אחת – אחר כך אפשר לראות את כל ההזמנות והחשבוניות ב״החשבון שלי״.</p>
            <div className="co-grid">
              <label>שם מלא<input required minLength={2} value={form.name} onChange={upd('name')} autoComplete="name" /></label>
              <label>אימייל<input required type="email" value={form.email} onChange={upd('email')} autoComplete="email" dir="ltr" /></label>
              <label>טלפון<input required type="tel" value={form.phone} onChange={upd('phone')} autoComplete="tel" dir="ltr" placeholder="050-0000000" /></label>
              <label>עיר למשלוח<input value={form.city} onChange={upd('city')} autoComplete="address-level2" /></label>
            </div>
            {err && <div className="shop-err">{err}</div>}
            <button className="btn primary lg" disabled={busy}>{busy ? 'נרשם…' : 'הרשמה והמשך'} <Icon name="back" size={18} /></button>
          </form>
        )}

        {step === 2 && (
          <div className="co-card">
            <div className="co-who">
              <span className="avatar">{(customer?.name || form.name || '?').slice(0, 1)}</span>
              <div><b>{customer?.name}</b><span className="muted">{customer?.email} · {customer?.phone}</span></div>
              <button className="btn ghost" onClick={() => setStep(1)}>עריכה</button>
            </div>

            <h3>משלוח</h3>
            <div className="opts">
              {Object.entries(SHIPPING).map(([k, s]) => (
                <label key={k} className={shipping === k ? 'opt on' : 'opt'}>
                  <input type="radio" name="ship" checked={shipping === k} onChange={() => { setShipping(k); if (k !== 'pickup' && payment === 'pickup') setPayment('cod'); }} />
                  <div><b>{s.label}</b><span>{s.sub}</span></div><em>{s.fee(subtotal) ? money(s.fee(subtotal)) : 'חינם'}</em>
                </label>
              ))}
            </div>

            <h3>תשלום</h3>
            <div className="opts">
              {Object.entries(PAYMENT).filter(([k]) => k !== 'pickup' || shipping === 'pickup').map(([k, s]) => (
                <label key={k} className={payment === k ? 'opt on' : 'opt'}>
                  <input type="radio" name="pay" checked={payment === k} onChange={() => setPayment(k)} />
                  <div><b>{s.label}</b><span>{s.sub}</span></div>
                </label>
              ))}
            </div>
            <p className="co-safe"><Icon name="shield" size={16} /> לא מזינים כאן פרטי אשראי. נציג מכירות יחזור אליך לתיאום התשלום.</p>

            <label className="co-notes">הערה להזמנה (לא חובה)<textarea rows={2} maxLength={300} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="למשל: להתקשר לפני המשלוח" /></label>
            <label className="co-agree"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> קראתי ואני מסכים/ה למדיניות המשלוחים וההחזרות</label>
            {err && <div className="shop-err">{err}</div>}
            <button className="btn primary lg block" disabled={busy || !agree || !lines.length} onClick={placeOrder}>
              {busy ? 'שולח הזמנה…' : <>ביצוע הזמנה · {money(total)}</>}
            </button>
          </div>
        )}
      </div>

      <aside className="co-summary">
        <h3>סיכום הזמנה</h3>
        <ul>{lines.map((l) => <li key={l.sku}><span className="dr-thumb sm" style={{ background: catOf(l.p.category).grad }}><Icon name={catOf(l.p.category).icon} size={16} /></span><span>{l.qty}× {l.p.name}</span><b className="mono">{money(l.qty * l.p.price)}</b></li>)}</ul>
        <div className="sum-row"><span>מוצרים</span><span className="mono">{money(subtotal)}</span></div>
        <div className="sum-row"><span>{SHIPPING[shipping].label}</span><span className="mono">{fee ? money(fee) : 'חינם'}</span></div>
        <div className="sum-row total"><span>סה״כ לתשלום</span><b className="mono">{money(total)}</b></div>
        <small className="muted">כולל מע״מ 18% ({money(total - total / 1.18)})</small>
      </aside>
    </div>
  );
}

/* ---------------- thank-you ---------------- */
function ThankYou({ order }) {
  if (!order) return <div className="co-empty"><h2>ההזמנה לא נמצאה</h2><a className="btn primary" href="#/shop/account">להזמנות שלי</a></div>;
  const steps = [
    ['check', 'ההזמנה נקלטה', `נשמרה ב-Airtable כ-${order.orderId}`],
    ['file', 'חשבונית מס בדרך', 'WF1 מחשב מע״מ ומספור → WF8 מפיק PDF'],
    ['phone', 'איש מכירות יחזור אליך', 'נפתח ליד + משימת מעקב לצוות'],
    ['mail', 'אישור במייל', 'פירוט ההזמנה נשלח לתיבה שלך']
  ];
  return (
    <div className="thanks">
      <div className="ty-burst"><Icon name="checkBig" size={56} /></div>
      <h1>תודה, {order.customer?.name?.split(' ')[0]}! ההזמנה התקבלה</h1>
      <p className="muted">מספר הזמנה <b className="mono">{order.orderId}</b> · אישור נשלח ל-{order.customer?.email}</p>
      <div className="ty-grid">
        <div className="co-card">
          <h3>מה הזמנת</h3>
          <ul className="ty-lines">{order.lines.map((l) => <li key={l.sku}><span>{l.qty}× {l.name}</span><b className="mono">{money(l.lineTotal)}</b></li>)}</ul>
          <div className="sum-row"><span>{order.shippingName}</span><span className="mono">{order.shippingFee ? money(order.shippingFee) : 'חינם'}</span></div>
          <div className="sum-row total"><span>סה״כ</span><b className="mono">{money(order.total)}</b></div>
          <div className="sum-row"><span>תשלום</span><span>{order.payment}</span></div>
        </div>
        <div className="co-card">
          <h3>מה קורה עכשיו מאחורי הקלעים</h3>
          <ol className="ty-steps">{steps.map(([i, t, d], n) => <li key={t} style={{ '--d': `${0.2 + n * 0.25}s` }}><span><Icon name={i} size={18} /></span><div><b>{t}</b><small>{d}</small></div></li>)}</ol>
        </div>
      </div>
      <div className="ty-cta"><a className="btn primary lg" href="#/shop">להמשיך לקנות</a><a className="btn lg" href="#/shop/account">ההזמנות שלי</a></div>
    </div>
  );
}

/* ---------------- account ---------------- */
const ORDER_ST = { New: ['חדשה', '#579bfc'], Paid: ['שולמה', '#00a9a5'], Packing: ['באריזה', '#fdab3d'], Shipped: ['נשלחה', '#9d50dd'], Delivered: ['נמסרה', '#00c875'], Cancelled: ['בוטלה', '#3d3d4e'] };
const INV_ST = { Draft: 'טיוטה', Queued: 'בהפקה', Issued: 'הופקה', 'Issued (HTML)': 'הופקה', Paid: 'שולמה', Invalid: 'בבדיקה', Failed: 'בבדיקה' };

function Account({ customer, setCustomer }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!customer) return;
    setData(null); setErr('');
    storeApi({ action: 'my_orders', customerId: customer.customerId, email: customer.email }).then(setData).catch((e) => setErr(e.message));
  }, [customer]);

  if (!customer) {
    const submit = async (e) => {
      e.preventDefault(); setBusy(true); setErr('');
      try { const r = await storeApi({ action: 'register', customer: form }); setCustomer(r.customer); } catch (x) { setErr(x.message); } finally { setBusy(false); }
    };
    return (
      <div className="acct-auth">
        <form className="co-card" onSubmit={submit}>
          <span className="acct-ic"><Icon name="user" size={26} /></span>
          <h2>הרשמה / כניסה</h2>
          <p className="muted">כבר קנית אצלנו? אותו אימייל מחבר אותך לחשבון הקיים ולכל ההזמנות.</p>
          <div className="co-grid">
            <label>שם מלא<input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label>אימייל<input required type="email" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label>טלפון<input required type="tel" dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
            <label>עיר<input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
          </div>
          {err && <div className="shop-err">{err}</div>}
          <button className="btn primary lg block" disabled={busy}>{busy ? 'רגע…' : 'כניסה לחשבון'}</button>
        </form>
      </div>
    );
  }

  return (
    <div className="account">
      <div className="acct-head">
        <span className="avatar lg">{customer.name.slice(0, 1)}</span>
        <div><h1>שלום, {customer.name}</h1><span className="muted">{customer.email} · מס׳ לקוח <span className="mono">{customer.customerId}</span></span></div>
        <button className="btn" onClick={() => { setCustomer(null); setData(null); }}><Icon name="logout" size={16} /> יציאה</button>
      </div>
      {err && <div className="shop-err">{err}</div>}
      {!data && !err && <div className="pcard skel wide" />}
      {data && (
        <div className="acct-grid">
          <section className="co-card">
            <h3><Icon name="orders" size={18} /> ההזמנות שלי</h3>
            {!data.orders.length ? <p className="muted">עדיין אין הזמנות. <a href="#/shop">לקטלוג ←</a></p> : (
              <ul className="acct-list">{data.orders.map((o) => {
                const [label, color] = ORDER_ST[o.status] || [o.status, '#c4c4c4'];
                return <li key={o.orderId}><div><b className="mono">{o.orderId}</b><span>{o.product}</span><small className="muted">{o.date} · {o.channel === 'Online store' ? 'חנות אונליין' : o.channel || ''}</small></div><b className="mono">{money(o.total)}</b><em style={{ background: color }}>{label}</em></li>;
              })}</ul>
            )}
          </section>
          <section className="co-card">
            <h3><Icon name="invoices" size={18} /> חשבוניות</h3>
            {!data.invoices.length ? <p className="muted">החשבוניות יופיעו כאן אחרי ההפקה.</p> : (
              <ul className="acct-list">{data.invoices.map((v, i) => <li key={v.number || i}><div><b className="mono">{v.number || 'בהפקה…'}</b><span>{v.description}</span><small className="muted">{v.date}</small></div><b className="mono">{money(v.total)}</b><em className="soft">{INV_ST[v.status] || v.status}</em></li>)}</ul>
            )}
          </section>
        </div>
      )}
      <div className="acct-help"><Icon name="telegram" size={20} /><div><b>שאלה על הזמנה?</b><span>איש המכירות שלנו חוזר לכל הזמנה, ובוט שירות הלקוחות בטלגרם עונה 24/7 על משלוחים, החזרות ואחריות.</span></div></div>
    </div>
  );
}
