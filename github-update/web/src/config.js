// Board + status configuration – mirrors the Airtable schema (schema/schema.json)

export const C = {
  green: '#00c875', orange: '#fdab3d', red: '#df2f4a', purple: '#9d50dd', blue: '#579bfc',
  grey: '#c4c4c4', dark: '#3d3d4e', teal: '#00a9a5', pink: '#ff5ac4', lime: '#9cd326', navy: '#225091', yellow: '#ffcb00'
};

const st = (label, color) => ({ label, color });

export const STATUSES = {
  Leads: {
    New: st('חדש', C.blue), Contacted: st('נשלח מייל', C.orange), Replied: st('הגיב', C.purple),
    Won: st('נסגר', C.green), Lost: st('אבוד', C.dark), Duplicate: st('כפילות', C.grey),
    Invalid: st('לא תקין', C.red), EmailFailed: st('שליחה נכשלה', C.red)
  },
  Invoices: {
    Draft: st('טיוטה', C.grey), Queued: st('בהפקה', C.orange), Issued: st('הופק', C.green),
    'Issued (HTML)': st('הופק (HTML)', C.lime), Paid: st('שולם', C.teal), Invalid: st('לא תקין', C.red), Failed: st('נכשל', C.red)
  },
  Orders: {
    New: st('חדשה', C.blue), Paid: st('שולמה', C.teal), Packing: st('באריזה', C.orange),
    Shipped: st('נשלחה', C.purple), Delivered: st('נמסרה', C.green), Cancelled: st('בוטלה', C.dark)
  },
  Tasks: { Todo: st('לביצוע', C.grey), 'To Do': st('לביצוע', C.grey), Doing: st('בעבודה', C.orange), Stuck: st('תקוע', C.red), Done: st('בוצע', C.green) },
  Tickets: {
    New: st('חדשה', C.blue), 'In progress': st('בטיפול', C.orange), 'Waiting for customer': st('ממתין ללקוח', C.purple),
    'Replacement approved': st('החלפה אושרה', C.pink), 'Replacement sent': st('החלפה נשלחה', C.teal), Resolved: st('נפתרה', C.green), Closed: st('נסגרה', C.dark)
  },
  Sla: { 'On track': st('בזמן', C.green), 'At risk': st('בסיכון', C.orange), Breached: st('חריגה', C.red), Met: st('עמד ביעד', C.teal) },
  Customers: { Active: st('פעיל', C.green), VIP: st('VIP', C.purple), Inactive: st('לא פעיל', C.grey) },
  Priority: { High: st('גבוהה', C.red), Medium: st('בינונית', C.orange), Low: st('נמוכה', C.blue) }
};

// column: [field, label, type, readOnly]
export const BOARDS = {
  Leads: {
    icon: 'leads', title: 'לידים', primary: 'Name', primaryLabel: 'שם', group: 'Status',
    sub: 'WF3 מסנן כפילויות · WF4 שולח מייל אישי · WF16 מזהה תשובות',
    cols: [['Status', 'סטטוס', 'status'], ['Company', 'חברה', 'text'], ['Email', 'אימייל', 'email'], ['Phone', 'טלפון', 'text'],
      ['Source', 'מקור', 'text'], ['LastContacted', 'פנייה אחרונה', 'date'], ['Notes', 'הערות', 'text']]
  },
  Customers: {
    icon: 'customers', title: 'לקוחות', primary: 'Name', primaryLabel: 'שם לקוח', group: 'Status',
    sub: 'מזהה לקוח בפורמט CUST-0001 – משמש כמפתח בחשבוניות ובהזמנות',
    cols: [['Status', 'סטטוס', 'status'], ['CustomerId', 'מס׳ לקוח', 'text'], ['Email', 'אימייל', 'email'], ['Phone', 'טלפון', 'text'],
      ['City', 'עיר', 'text'], ['Notes', 'הערות', 'text']]
  },
  Orders: {
    icon: 'orders', title: 'הזמנות', primary: 'OrderId', primaryLabel: 'מס׳ הזמנה', group: 'Status',
    sub: 'מעקב הזמנות מהקליטה ועד המסירה',
    cols: [['Status', 'סטטוס', 'status'], ['CustomerId', 'לקוח', 'text'], ['Product', 'מוצר', 'text'], ['Quantity', 'כמות', 'number'],
      ['Total', 'סכום', 'money'], ['OrderDate', 'תאריך', 'date']]
  },
  Tickets: {
    icon: 'ticket', title: 'תלונות ותקלות', primary: 'Subject', primaryLabel: 'נושא', group: 'Status',
    sub: 'נפתחות מבוט השירות (WF5) וממיילים (WF17) · WF18 עוקב אחרי SLA ומוריד מלאי כשמאשרים החלפה',
    cols: [['Status', 'סטטוס', 'status'], ['SlaStatus', 'SLA', 'sla', true], ['Priority', 'עדיפות', 'priority'], ['SlaDue', 'יעד טיפול', 'datetime', true],
      ['TicketId', 'מס׳ קריאה', 'text', true], ['CustomerName', 'לקוח', 'text'], ['Channel', 'ערוץ', 'select:Telegram|Email|WhatsApp|CRM'],
      ['Category', 'קטגוריה', 'select:Defect|Delivery|Billing|Service|Other'], ['OrderId', 'הזמנה', 'text'], ['Product', 'מוצר', 'text'],
      ['Resolution', 'פתרון', 'select:Replacement|Refund|Repair|Explanation|None'], ['ReplacementSKU', 'מק״ט להחלפה', 'text'],
      ['ReplacementQty', 'כמות', 'number'], ['StockUpdated', 'מלאי עודכן', 'checkbox', true], ['Owner', 'אחראי', 'text'],
      ['Email', 'אימייל', 'email'], ['Description', 'תיאור', 'text'], ['Notes', 'הערות', 'text']]
  },
  Invoices: {
    icon: 'invoices', title: 'מסמכי מס', primary: 'InvoiceNumber', primaryLabel: 'מס׳ מסמך', primaryReadOnly: true, group: 'Status',
    sub: 'WF1 מאמת ומחשב מע״מ 18% ומספור רץ · WF8 מפיק PDF ומעלה לגוגל דרייב',
    cols: [['Status', 'סטטוס', 'status'], ['DocType', 'סוג', 'select:חשבונית מס|חשבונית|קבלה'], ['CustomerName', 'שם לקוח', 'text'],
      ['Total', 'סה״כ', 'money', true], ['PdfUrl', 'מסמך', 'link', true], ['IssueDate', 'תאריך', 'date'], ['CustomerId', 'לקוח', 'text'],
      ['Amount', 'לפני מע״מ', 'money'], ['VatAmount', 'מע״מ', 'money', true], ['Description', 'תיאור', 'text'], ['ValidationError', 'שגיאת אימות', 'text', true]]
  },
  Products: {
    icon: 'products', title: 'מוצרים', primary: 'Name', primaryLabel: 'מוצר', group: 'Category',
    sub: 'הקטלוג שמזין את סוכן שירות הלקוחות (RAG) – אחרי שינוי מריצים WF7',
    cols: [['SKU', 'מק״ט', 'text'], ['Category', 'קטגוריה', 'text'], ['Price', 'מחיר', 'money'], ['Stock', 'מלאי', 'number'],
      ['InStock', 'זמין', 'checkbox'], ['Description', 'תיאור', 'text']]
  },
  Tasks: {
    icon: 'tasks', title: 'משימות', primary: 'Title', primaryLabel: 'משימה', group: 'Status',
    sub: 'משימות של בעל העסק – גם סוכן המנהל יכול ליצור משימות מטלגרם או מהצ׳אט',
    cols: [['Status', 'סטטוס', 'status'], ['Priority', 'עדיפות', 'priority'], ['Assignee', 'אחראי', 'text'], ['DueDate', 'תאריך יעד', 'date'],
      ['Description', 'פירוט', 'text']]
  },
  ErrorLog: {
    icon: 'errors', title: 'יומן שגיאות', primary: 'Workflow', primaryLabel: 'Workflow', primaryReadOnly: true, group: null,
    sub: 'כל כשל באוטומציה נרשם כאן על ידי WF99 ונשלח גם במייל לבעלים',
    cols: [['Node', 'צומת', 'text', true], ['Message', 'הודעה', 'text', true], ['Mode', 'מצב', 'text', true],
      ['ExecutionUrl', 'הרצה', 'link', true], ['createdTime', 'זמן', 'date', true]]
  }
};

export const DEFAULTS = (table) => {
  const today = new Date().toISOString().slice(0, 10);
  return {
    Invoices: { Status: 'Draft', DocType: 'חשבונית מס', IssueDate: today },
    Leads: { Status: 'New', Source: 'CRM App' },
    Tasks: { Status: 'Todo', Priority: 'Medium' },
    Orders: { Status: 'New', OrderDate: today },
    Customers: { Status: 'Active' },
    Tickets: { Status: 'New', Priority: 'Medium', Channel: 'CRM', Category: 'Other', OpenedAt: new Date().toISOString() }
  }[table] || {};
};

export const GROUP_COLORS = [C.blue, C.purple, C.orange, C.green, C.teal, C.pink, C.navy, C.red];

export function statusInfo(table, value) {
  const map = STATUSES[table] || {};
  return map[value] || { label: value || '—', color: value ? C.grey : '#e6e9ef' };
}

export const money = (n) =>
  n === '' || n == null || isNaN(Number(n)) ? '' : '₪' + Number(n).toLocaleString('he-IL', { maximumFractionDigits: 2 });

export const fdate = (d) => {
  if (!d) return '';
  const s = String(d).slice(0, 10).split('-');
  return s.length === 3 ? `${s[2]}/${s[1]}/${s[0]}` : String(d);
};

export const todayISO = () => new Date().toISOString().slice(0, 10);
