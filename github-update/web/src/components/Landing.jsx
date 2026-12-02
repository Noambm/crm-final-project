import React from 'react';
import Icon from './Icon.jsx';
import { C } from '../config.js';

const REPO = 'https://github.com/Noambm/crm-final-project';

const AGENTS = [
  {
    icon: 'brain', color: C.purple, name: 'סוכן המנהל', where: 'טלגרם #1 · צ׳אט באפליקציה', wf: 'WF9 + WF10',
    text: 'לבעלים בלבד. שולף נתונים מ-Airtable, מחשב הכנסות וחשבוניות פתוחות, יוצר משימות ומסמכי מס.',
    q: 'מה ההכנסות החודש?', a: 'ההכנסות בנובמבר: ₪14,760 מ-2 חשבוניות מס. עוד ₪1,390 בהפקה.'
  },
  {
    icon: 'telegram', color: C.blue, name: 'סוכן שירות לקוחות', where: 'טלגרם #2 · אחרי קנייה', wf: 'WF5 · WF18',
    text: 'מזהה את הלקוח לפי חשבון הטלגרם ורואה את ההזמנות והחשבוניות שלו. פותח קריאת שירות על תקלה, נותן מספר מעקב וזמן טיפול (SLA), ועונה על סטטוס התלונה.',
    q: 'האוזניות שקניתי הפסיקו לעבוד', a: 'פתחתי קריאה TKT-261202-1104 (עדיפות דחופה) – נציג יטפל תוך 4 שעות, ואם צריך – החלפה מהמלאי 🔁'
  },
  {
    icon: 'mail', color: C.orange, name: 'סוכן המכירות', where: 'טלגרם #3 · Gmail', wf: 'WF11 + WF4 + WF16',
    text: 'עונה על שאלות לפני קנייה, ממליץ ומושך מחיר ומלאי מדויקים. סוגר הזמנה ופותח חשבונית מס – וגם שולח מיילים אישיים ללידים חדשים.',
    q: 'אני מחפשת אוזניות עם סינון רעשים', a: 'Sony WH-1000XM5 ב-₪1,390 (12 במלאי). לאשר הזמנה? ✓ ORD-251129 נוצרה'
  },
  {
    icon: 'whatsapp', color: C.green, name: 'סוכן וואטסאפ', where: 'WhatsApp Business · מכירות + שירות', wf: 'WF2 + WF15',
    text: 'אותו מוח של בוטי הטלגרם במספר וואטסאפ אחד: ממליץ, מתמחר ועונה על הזמנות לפי הטלפון המאומת. מתחברים ומחליפים ערוץ מתוך הגדרות ה-CRM.',
    q: 'הזמנתי אתמול רמקול, מתי מגיע?', a: 'ההזמנה WEB-261130 (JBL Flip 6) בסטטוס Packing – משלוח רגיל 3–5 ימי עסקים 🚚'
  }
];

const STORE_FLOW = [
  ['cart', 'קנייה בחנות', 'הרשמה, סל וקופה – בלי פרטי אשראי'],
  ['customers', 'לקוח + הזמנה', 'WF12 שומר ב-Airtable ומעדכן מלאי'],
  ['invoices', 'חשבונית מס', 'WF1 → WF8 מפיקים PDF בדרייב'],
  ['leads', 'ליד לאיש מכירות', 'WF3 קולט · WF4 שולח מייל המשך'],
  ['telegram', 'התראה למנהל', 'טלגרם + משימת מעקב ב-Tasks']
];

const WORKFLOWS = [
  ['0', 'הקמת טבלאות Airtable', 'ידני', 'יוצר את 8 הטבלאות דרך Meta API'],
  ['1', 'אימות מסמכי מס', 'רשומה חדשה', 'מע״מ 18% / 17%, מספור רץ INV·TAX·REC'],
  ['2', 'בוט וואטסאפ', 'WhatsApp Webhook', 'אותו סוכן AI בוואטסאפ · פעיל לפי הגדרת הערוץ'],
  ['3', 'קליטת לידים', 'ליד חדש', 'נרמול וזיהוי כפילויות לפי אימייל'],
  ['4', 'מיילים ללידים', 'כל 3 שעות', 'ליד אחד בכל ריצה – בטוח מטעויות'],
  ['5', 'בוט שירות לקוחות', 'טלגרם #2', 'היסטוריית הזמנות + RAG + זיכרון'],
  ['6', 'מדיניות → וקטורים', 'ידני', 'embeddings רב-לשוניים לעברית'],
  ['7', 'מוצרים → וקטורים', 'ידני', 'הקטלוג מ-Airtable למאגר'],
  ['8', 'מסמך → PDF → Drive', 'כל דקה', 'HTML RTL → Google Doc → PDF'],
  ['9', 'בוט הבעלים', 'טלגרם #1', 'בדיקת בעלים לפי Chat ID'],
  ['10', 'מוח ה-AI של המנהל', 'sub-workflow', '8 כלים: Airtable, מחשבון, RAG'],
  ['11', 'בוט המכירות', 'טלגרם #3', 'ממליץ, מתמחר וסוגר הזמנה + חשבונית'],
  ['12', 'API לחנות המקוונת', 'Webhook', 'קטלוג · הרשמה · קנייה → ליד · הזמנות שלי'],
  ['13', 'API לאפליקציה', 'Webhook', 'list · create · update · delete · chat'],
  ['14', 'תשלום → קבלה', 'כל דקה', 'חשבונית מס ששולמה → קבלה אוטומטית ללקוח'],
  ['15', 'חיבור וואטסאפ', 'Webhook', 'מההגדרות ב-CRM · בדיקה מול Meta · שמירה בתוך n8n'],
  ['16', 'תשובות מ-Gmail', 'Gmail · 30 דק׳', 'מי הגיב ל-WF4 → Replied + תקציר'],
  ['17', 'תלונות במייל', 'Gmail · 5 דק׳', 'AI מזהה תלונה → קריאת שירות + אישור ללקוח'],
  ['18', 'SLA והחלפות', 'כל 5 דק׳', 'בזמן / בסיכון / חריגה · החלפה → עדכון מלאי'],
  ['99', 'מטפל שגיאות', 'Error Trigger', 'מייל לבעלים + יומן ErrorLog']
];

const JOURNEY = [
  ['invoices', 'נוצרת חשבונית', 'בוט המכירות, האפליקציה או סוכן המנהל'],
  ['shield', 'WF1 מאמת', 'לקוח, סכום וסוג · מע״מ · TAX-1007'],
  ['file', 'WF8 מפיק', 'תבנית RTL → PDF'],
  ['drive', 'Google Drive', 'הקובץ נשמר בדרייב'],
  ['check', 'קישור חוזר', 'PdfUrl + Status = הופק']
];

const SAFEGUARDS = [
  ['Error workflow גלובלי', 'כל כשל נשלח במייל ל-noambmai@gmail.com ונרשם ב-ErrorLog'],
  ['חשבונית לא תקינה', 'מסומנת Invalid עם הסיבה, ומייל לבעלים'],
  ['המרה ל-PDF נכשלה', 'נשמר קישור ל-HTML במקום לעצור את התהליך'],
  ['שליחת מייל נכשלה', 'הליד מסומן EmailFailed ולא יישלח שוב בטעות'],
  ['הסוכן קרס', 'הלקוח מקבל התנצלות, המנהל מקבל את השגיאה'],
  ['API מוגן', '401 / 400 / 500 עם הודעה ברורה לאפליקציה'],
  ['Retry אוטומטי', 'Airtable, Gmail וטלגרם מנסים שוב עד 3 פעמים']
];

const STACK = ['n8n (self-hosted · Oracle Cloud)', 'Airtable', 'NVIDIA Nemotron 3 Ultra', 'OpenAI gpt-5-mini (גיבוי)', 'text-embedding-3-small', 'Simple Vector Store', 'Telegram Bot API', 'WhatsApp Cloud API', 'Gmail', 'Google Drive', 'React 19 + Vite', 'GitHub Pages'];

export default function Landing() {
  return (
    <div className="land">
      <nav className="land-nav">
        <a className="brand light" href="#/"><span className="brand-mark"><i /><i /><i /></span><span>אלקטרו-נעם <b>AI CRM</b></span></a>
        <div className="land-links">
          <a href="#agents" onClick={scrollTo('agents')}>סוכנים</a>
          <a href="#workflows" onClick={scrollTo('workflows')}>אוטומציות</a>
          <a href="#arch" onClick={scrollTo('arch')}>ארכיטקטורה</a>
          <a href="#/shop">החנות</a>
          <a href={REPO} target="_blank" rel="noreferrer" className="gh"><Icon name="github" /> GitHub</a>
        </div>
        <a className="btn primary" href="#/app/dashboard">כניסה ל-CRM</a>
      </nav>

      <header className="hero">
        <div className="orbs"><i /><i /><i /><i /></div>
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow"><Icon name="sparkles" size={15} /> פרויקט גמר · הטמעת בינה מלאכותית</span>
            <h1>ה-CRM שממשיך לעבוד <span className="grad">גם כשאתה לא</span></h1>
            <p>מערכת ERP חכמה לעסק אלקטרוניקה ישראלי: ארבעה סוכני AI, 20 אוטומציות ב-n8n, טיפול בתלונות עם SLA, טלגרם ווואטסאפ, חנות מקוונת, RAG בעברית וחוקי מע״מ ישראליים – עם ממשק ניהול בסגנון monday.</p>
            <div className="hero-cta">
              <a className="btn primary lg" href="#/app/dashboard">לפתוח את ה-CRM <Icon name="back" size={18} /></a>
              <a className="btn glass lg" href="#/shop"><Icon name="cart" size={18} /> לחנות המקוונת</a>
            </div>
            <dl className="stats">
              <div><dt>20</dt><dd>אוטומציות n8n</dd></div>
              <div><dt>3</dt><dd>סוכני AI</dd></div>
              <div><dt>8</dt><dd>טבלאות Airtable</dd></div>
              <div><dt>18%</dt><dd>מע״מ אוטומטי</dd></div>
            </dl>
          </div>
          <HeroMock />
        </div>
      </header>

      <section className="sec" id="agents">
        <div className="sec-head"><span className="kicker">העובדים הדיגיטליים</span><h2>ארבעה סוכני AI, כל אחד עם תפקיד ברור</h2></div>
        <div className="agents">
          {AGENTS.map((a) => (
            <article key={a.name} className="agent" style={{ '--c': a.color }}>
              <div className="agent-top"><span className="agent-icon"><Icon name={a.icon} size={22} /></span><div><h3>{a.name}</h3><small>{a.where}</small></div><em>{a.wf}</em></div>
              <p>{a.text}</p>
              <div className="convo"><div className="q">{a.q}</div><div className="a">{a.a}</div></div>
            </article>
          ))}
        </div>
      </section>

      <section className="sec tint">
        <div className="sec-head"><span className="kicker">מקצה לקצה</span><h2>המסע של חשבונית – בלי שאף אחד נוגע בה</h2></div>
        <ol className="journey">
          {JOURNEY.map(([icon, t, d], i) => (
            <li key={t} style={{ '--i': i }}><span className="j-icon"><Icon name={icon} size={22} /></span><b>{t}</b><span>{d}</span></li>
          ))}
        </ol>
      </section>

      <section className="sec" id="store">
        <div className="sec-head"><span className="kicker">חנות מקוונת</span><h2>כל קנייה בחנות הופכת לליד לאיש המכירות</h2><p>הלקוח נרשם וקונה, ו-n8n עושה את כל השאר: לקוח, הזמנה, חשבונית מס, ליד, משימת מעקב והתראה למנהל.</p></div>
        <ol className="journey">
          {STORE_FLOW.map(([icon, t, d], i) => (
            <li key={t} style={{ '--i': i }}><span className="j-icon"><Icon name={icon} size={22} /></span><b>{t}</b><span>{d}</span></li>
          ))}
        </ol>
        <div className="store-cta"><a className="btn primary lg" href="#/shop"><Icon name="cart" size={18} /> לנסות את החנות</a></div>
      </section>

      <section className="sec" id="workflows">
        <div className="sec-head"><span className="kicker">n8n</span><h2>20 אוטומציות שמריצות את העסק</h2><p>כל workflow מתחיל בפתק שמסביר מה הוא עושה, וכולם מחוברים למטפל שגיאות אחד.</p></div>
        <div className="wf-grid">
          {WORKFLOWS.map(([n, t, trig, d]) => (
            <article key={n} className="wf"><span className="wf-n">WF{n}</span><h4>{t}</h4><p>{d}</p><span className="wf-trig"><Icon name="zap" size={13} /> {trig}</span></article>
          ))}
        </div>
      </section>

      <section className="sec dark" id="arch">
        <div className="sec-head"><span className="kicker">ארכיטקטורה</span><h2>n8n במרכז, הכל מתחבר אליו</h2><p>האפליקציה לא מחזיקה אף מפתח של Airtable – כל קריאה וכתיבה עוברת דרך webhook מאובטח ב-n8n.</p></div>
        <div className="arch">
          <div className="arch-col">
            <Node icon="telegram" t="בוט מנהל" d="טלגרם #1" /><Node icon="telegram" t="בוט שירות" d="טלגרם #2" /><Node icon="telegram" t="בוט מכירות" d="טלגרם #3" />
            <Node icon="whatsapp" t="וואטסאפ" d="Webhook WF2" /><Node icon="mail" t="Gmail" d="תשובות לידים" /><Node icon="cart" t="חנות מקוונת" d="Webhook WF12" /><Node icon="dashboard" t="אפליקציית CRM" d="Webhook WF13" />
          </div>
          <div className="arch-core">
            <div className="core-ring"><Icon name="workflow" size={34} /><b>n8n</b><span>Oracle Cloud · ירושלים</span></div>
            <div className="core-tags"><span>סוכני AI</span><span>RAG</span><span>Schedules</span><span>Error handler</span></div>
            <div className="core-brain"><Icon name="brain" size={16} /> NVIDIA Nemotron · גיבוי OpenAI + embeddings</div>
          </div>
          <div className="arch-col">
            <Node icon="db" t="Airtable" d="8 טבלאות" /><Node icon="drive" t="Google Drive" d="חשבוניות PDF" />
            <Node icon="mail" t="Gmail" d="מיילי מכירות והתראות" /><Node icon="telegram" t="טלגרם / וואטסאפ" d="תשובות ללקוחות" />
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec-head"><span className="kicker">אמינות</span><h2>מה קורה כשמשהו נשבר?</h2></div>
        <div className="safe">
          {SAFEGUARDS.map(([t, d]) => <div key={t} className="safe-item"><Icon name="shield" size={20} /><div><b>{t}</b><span>{d}</span></div></div>)}
        </div>
        <div className="stack">{STACK.map((s) => <span key={s}>{s}</span>)}</div>
      </section>

      <section className="cta-band">
        <h2>רוצים לראות את זה עובד?</h2>
        <p>ה-CRM נפתח במצב הדגמה עם נתוני דמו. חברו אותו ל-n8n (ולוואטסאפ) דרך ⚙️ הגדרות חיבור וערוצים כדי לעבוד על הנתונים האמיתיים.</p>
        <a className="btn white lg" href="#/app/dashboard">כניסה ל-CRM <Icon name="back" size={18} /></a>
      </section>

      <footer className="land-foot">
        <span>אלקטרו-נעם הוא עסק דמיוני · פרויקט גמר בהטמעת בינה מלאכותית · {new Date().getFullYear()}</span>
        <a href={REPO} target="_blank" rel="noreferrer"><Icon name="github" size={16} /> Noambm/crm-final-project</a>
      </footer>
    </div>
  );
}

const scrollTo = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };

function Node({ icon, t, d }) {
  return <div className="node"><Icon name={icon} size={18} /><div><b>{t}</b><span>{d}</span></div></div>;
}

function HeroMock() {
  const rows = [
    ['יוסי לוי', 'טק-איל', 'חדש', C.blue], ['מיכל ברק', 'ברק סטודיו', 'נשלח מייל', C.orange],
    ['אבי מזרחי', 'מזרחי שיווק', 'הגיב', C.purple], ['רונית שגיא', 'עמותת שגיא', 'נסגר', C.green]
  ];
  return (
    <div className="mock" aria-hidden="true">
      <div className="mock-win">
        <div className="mock-bar"><i /><i /><i /><span>לידים · בורד ראשי</span></div>
        <div className="mock-body">
          <div className="mock-group" style={{ color: C.blue }}>▾ כל הלידים <small>4 פריטים</small></div>
          {rows.map(([n, c, s, col], i) => (
            <div className="mock-row" key={n} style={{ '--d': `${i * 0.12}s` }}>
              <span className="mr-name" style={{ borderColor: col }}>{n}</span><span>{c}</span><span className="mr-st" style={{ background: col }}>{s}</span>
            </div>
          ))}
          <div className="mock-kpis"><div><small>הכנסות החודש</small><b>₪14,760</b></div><div><small>חשבוניות פתוחות</small><b>3</b></div></div>
        </div>
      </div>
      <div className="float f1"><Icon name="file" size={18} /><div><b>TAX-1007 הופק</b><span>PDF נשמר בדרייב · מע״מ ₪212</span></div></div>
      <div className="float f2"><Icon name="bot" size={18} /><div><b>סוכן המנהל</b><span>יצרתי משימה: להתקשר לספק Sony ✓</span></div></div>
    </div>
  );
}
