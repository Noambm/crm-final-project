// Online store ↔ n8n WF12 (POST /webhook/store-api).
// The endpoint is public by design: it only exposes the catalog and lets a customer register, buy and see their own orders.
// Prices and stock are always recalculated on the server – the browser can't change what a customer pays.
const STORE_URL = 'https://n8n-noam.duckdns.org/webhook/store-api';

class StoreError extends Error {}
let demoMode = false;
export const isShopDemo = () => demoMode;

export async function storeApi(body) {
  if (!demoMode) {
    try {
      const res = await fetch(STORE_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      let json;
      try { json = await res.json(); } catch { throw new StoreError(`תגובה לא תקינה מהשרת (${res.status})`); }
      if (!res.ok || json.ok === false) throw new StoreError(json.error || `שגיאה ${res.status}`);
      return json;
    } catch (e) {
      if (e instanceof StoreError) throw e;
      demoMode = true; // server unreachable (offline / blocked) → keep the store usable with sample data
    }
  }
  return demoStore(body);
}

// ---------- local persistence (cart + signed-in customer) ----------
export function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

// ---------- shared pricing rules (display only – the server is the source of truth) ----------
export const FREE_SHIPPING = 300;
export const SHIPPING = {
  standard: { label: 'משלוח רגיל', sub: '3–5 ימי עסקים', fee: (sub) => (sub >= FREE_SHIPPING ? 0 : 29) },
  express: { label: 'משלוח אקספרס', sub: '1–2 ימי עסקים', fee: () => 59 },
  pickup: { label: 'איסוף עצמי', sub: 'מנקודת האיסוף, בד״כ תוך יום', fee: () => 0 }
};
export const PAYMENT = {
  cod: { label: 'אשראי / מזומן במסירה', sub: 'משלמים כשהמשלוח מגיע' },
  bit: { label: 'ביט', sub: 'נציג ישלח בקשת תשלום' },
  transfer: { label: 'העברה בנקאית', sub: 'לעסקים – פרטים במייל' },
  pickup: { label: 'תשלום באיסוף', sub: 'רק עם איסוף עצמי' }
};
export const money = (n) => '₪' + Number(n || 0).toLocaleString('he-IL', { maximumFractionDigits: 2 });

// ---------- demo backend (same rules as WF12) ----------
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const DEMO_PRODUCTS = [
  { sku: 'APL-MBA3', name: 'MacBook Air M3 13"', category: 'מחשבים', price: 5990, description: 'מחשב נייד, 16GB RAM, 512GB SSD, אחריות יבואן רשמי', stock: 5 },
  { sku: 'SNY-XM5', name: 'אוזניות Sony WH-1000XM5', category: 'אוזניות', price: 1390, description: 'אוזניות אלחוטיות עם סינון רעשים אקטיבי, 30 שעות סוללה, טעינה מהירה USB-C', stock: 12 },
  { sku: 'APL-IP17', name: 'iPhone 17', category: 'טלפונים', price: 4290, description: 'סמארטפון 256GB, אחריות יבואן רשמי', stock: 3 },
  { sku: 'DEL-U27', name: 'Dell UltraSharp 27"', category: 'מסכים', price: 1390, description: 'מסך QHD 27 אינץ׳ עם USB-C 90W', stock: 7 },
  { sku: 'JBL-F6', name: 'JBL Flip 6', category: 'רמקולים', price: 450, description: 'רמקול בלוטות׳ נייד, עמיד במים IP67', stock: 20 },
  { sku: 'APL-APP2', name: 'AirPods Pro 2', category: 'אוזניות', price: 990, description: 'אוזניות אלחוטיות של אפל, USB-C, סינון רעשים. כרגע אזל מהמלאי', stock: 0 }
];
const demoOrders = load('shop-demo-orders', []);

async function demoStore(b) {
  await wait(350);
  if (b.action === 'products') {
    return { ok: true, products: DEMO_PRODUCTS.map(({ stock, ...p }) => ({ ...p, available: stock > 0, lowStock: stock > 0 && stock <= 3 })) };
  }
  if (b.action === 'register') {
    const c = b.customer || {};
    if (!c.name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email || '')) throw new Error('נא למלא שם ואימייל תקינים');
    return { ok: true, isNew: true, customer: { customerId: 'CUST-' + String(Date.now()).slice(-9), ...c } };
  }
  if (b.action === 'checkout') {
    const lines = [];
    for (const it of b.items || []) {
      const p = DEMO_PRODUCTS.find((x) => x.sku === it.sku);
      if (!p || p.stock < it.qty) throw new Error(`${p ? p.name : it.sku}: אזל מהמלאי`);
      lines.push({ sku: p.sku, name: p.name, qty: it.qty, price: p.price, lineTotal: p.price * it.qty });
    }
    const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
    const shippingFee = SHIPPING[b.shipping]?.fee(subtotal) ?? 0;
    const order = {
      ok: true, orderId: 'WEB-' + new Date().toISOString().replace(/\D/g, '').slice(2, 14), customer: b.customer, lines, subtotal,
      shippingFee, shippingName: SHIPPING[b.shipping]?.label, total: subtotal + shippingFee, payment: PAYMENT[b.payment]?.label
    };
    demoOrders.unshift({ orderId: order.orderId, product: lines.map((l) => `${l.qty}× ${l.name}`).join(', '), total: order.total, status: 'New', date: new Date().toISOString().slice(0, 10), channel: 'Online store' });
    save('shop-demo-orders', demoOrders);
    return order;
  }
  if (b.action === 'my_orders') return { ok: true, orders: demoOrders, invoices: [] };
  throw new Error('unknown action');
}
