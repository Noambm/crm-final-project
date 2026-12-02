# AI-ERP / CRM with n8n · אלקטרו-נעם

פרויקט גמר – הטמעת בינה מלאכותית. מערכת ERP/CRM קטנה לעסק אלקטרוניקה ישראלי דמיוני (**אלקטרו-נעם**), שבנויה מ-**n8n**, **סוכני AI**, **RAG** ו-**Airtable**, עם ממשק ניהול בסגנון **monday.com**.

🔗 **האתר והאפליקציה:** https://noambm.github.io/crm-final-project/ &nbsp;·&nbsp; ה-CRM עצמו: https://noambm.github.io/crm-final-project/#/app/dashboard

(האפליקציה רצה במצב הדגמה עם נתוני דמו עד שמזינים ב-⚙️ את כתובת ה-Webhook של WF13 ואת מפתח האפליקציה)

---

## מה יש כאן

- **3 סוכני AI**
  - **סוכן מנהל** – לבעלים בלבד (טלגרם #1 + צ'אט באפליקציה): הכנסות, חשבוניות פתוחות, לידים, יצירת משימות ומסמכי מס.
  - **סוכן שירות לקוחות** – טלגרם #2, אחרי קנייה: מזהה את הלקוח לפי הטלגרם ורואה את כל היסטוריית ההזמנות והחשבוניות שלו + RAG על המדיניות.
  - **סוכן מכירות** – טלגרם #3: עונה על שאלות לפני קנייה, ממליץ, מושך מחיר ומלאי מדויקים, וסוגר הזמנה + חשבונית מס. בנוסף כותב ושולח מיילים קרים ללידים (WF4) ובודק תשובות (WF4b).
- **חנות מקוונת** (`#/shop`) – לקוח נרשם, מוסיף לסל ומזמין. כל רכישה עוברת ל-n8n (WF12) ויוצרת לקוח, הזמנה, חשבונית מס, **ליד לאיש המכירות**, משימת מעקב, עדכון מלאי, התראה בטלגרם למנהל ומייל אישור ללקוח.
- **15 workflows ב-n8n** – אימות מסמכי מס, קליטת לידים, מכירות, RAG, הפקת PDF לדרייב, API לאפליקציה, וטיפול בשגיאות.
- **RAG** על מסמך המדיניות (`docs/policies.md`) וקטלוג המוצרים, ב-Simple Vector Store של n8n עם embeddings רב-לשוניים.
- **כללי מס בישראל** – מע"מ 18% (17% לפני 01/01/2025), מספור רץ לפי סוג מסמך (INV / TAX / REC), הבחנה בין חשבונית / חשבונית מס / קבלה.
- **אתר React** (`web/`) – עמוד הצגה של הפרויקט + אפליקציית CRM בסגנון monday: בורדים בתצוגת טבלה או קנבן (גרירה בין סטטוסים), תוויות צבעוניות, עריכה בתוך התא, חיפוש וסינון, דשבורד עם גרפים וצ'אט עם סוכן המנהל. נבנה ומתפרסם אוטומטית ל-GitHub Pages.
- **טיפול בשגיאות** – כל כשל נשלח במייל ל-`noambmai@gmail.com` ונרשם בטבלת ErrorLog (פירוט בהמשך).

## ארכיטקטורה

```
  Telegram bot #1 (מנהל) ──┐                         ┌──▶ Airtable   (בסיס הנתונים – 8 טבלאות)
  Telegram bot #2 (שירות) ─┤
  Telegram bot #3 (מכירות) ┤                         ├──▶ Gmail      (מיילי מכירות + התראות שגיאה)
  Gmail (תשובות לידים) ─────┼──▶  n8n (שרת Oracle)  ──┼──▶ Google Drive (חשבוניות PDF)
  Schedules ────────────────┤     + סוכני AI          └──▶ Telegram  (תשובות)
  Online store (WF12) ──────┤     + Vector store (RAG)
  CRM App (webhook WF13) ───┘
                                    ▲
                                    └── OpenAI: gpt-5-mini · text-embedding-3-small
```

האפליקציה לא מחזיקה את ה-Token של Airtable: כל קריאה וכתיבה עוברת דרך webhook של n8n (WF13), שמחזיק את ה-credentials ואוכף את הכללים במקום אחד.

## ה-Workflows

| # | Workflow | טריגר | מה עושה |
|---|----------|-------|---------|
| 0 | Setup – Create Airtable tables | ידני | יוצר את 8 הטבלאות דרך Airtable Meta API |
| 1 | Tax-doc validation → file queue | רשומה חדשה ב-Invoices | אימות, חישוב מע"מ, מספור רץ → Queued / Invalid + מייל |
| 2 | WhatsApp bot (sales + service) | Webhook `/webhook/whatsapp` | אותו סוכן AI בוואטסאפ (מכירות + שירות) דרך WhatsApp Cloud API – פעיל לפי הגדרת הערוץ |
| 3 | Contact intake + dedupe | ליד חדש | נרמול שם/אימייל, זיהוי כפילויות → New / Duplicate / Invalid |
| 4 | Lead outreach emails (AI) | כל 3 שעות | ליד אחד בכל ריצה → מייל אישי בעברית מ-AI → Contacted |
| 5 | Customer service bot – Telegram #2 | טלגרם #2 | היסטוריית ההזמנות והחשבוניות של הלקוח + RAG + זיכרון שיחה |
| 6 | Policies → vector store | ידני | embedding של מסמך המדיניות |
| 7 | Products → vector store | ידני | embedding של קטלוג המוצרים מ-Airtable |
| 8 | Document → PDF → Google Drive | כל דקה | HTML RTL → Google Doc → PDF → Drive → PdfUrl → מייל ללקוח עם ה-PDF מצורף |
| 9 | Owner bot – Telegram #1 | טלגרם #1 | בדיקת בעלים → סוכן המנהל |
| 10 | Manager AI brain (sub-workflow) | sub-workflow | הסוכן עצמו + כלי Airtable, מחשבון ו-RAG (משותף ל-WF9 ול-WF13) |
| 11 | Sales bot – Telegram #3 | טלגרם #3 | שאלות לפני קנייה, מחיר ומלאי מ-Airtable, הזמנה + חשבונית מס |
| 12 | Store API (online shop) | Webhook | קטלוג · הרשמה · רכישה → לקוח + הזמנה + חשבונית + ליד + משימה + מלאי + התראות · ההזמנות שלי |
| 13 | App API (CRM webhook) | Webhook | list / create / update / delete / chat לאפליקציה |
| 14 | Payment → receipt | כל דקה | חשבונית מס ששולמה → קבלה אוטומטית (PDF נשלח ללקוח דרך WF8) |
| 15 | WhatsApp connection API | Webhook `/webhook/wa-connect` | חיבור/ניתוק וואטסאפ מהגדרות ה-CRM: בדיקה מול Meta ושמירה ב-Data table של n8n |
| 16 | Gmail replies → lead status | Gmail, כל 30 דק' | תשובה מליד → Replied + תקציר (ההמשך של WF4) |
| 17 | Complaint emails → tickets | Gmail, כל 5 דק' | סוכן AI מזהה תלונה → קריאה ב-Tickets עם SLA → מייל אישור ללקוח + התראה לבעלים |
| 18 | Ticket SLA monitor + replacements | כל 5 דק' | On track / At risk / Breached + התראה ומשימה · החלפה מאושרת → הורדת מלאי + הזמנת החלפה |
| 99 | Error handler | Error Trigger | מייל לבעלים + שורה ב-ErrorLog |

## טיפול בשגיאות

1. **Error workflow גלובלי (WF99)** – כל workflow שנכשל שולח מייל ל-`noambmai@gmail.com` עם שם ה-workflow, הצומת, ההודעה וקישור להרצה, ונרשם בטבלת ErrorLog (שמוצגת גם באפליקציה).
2. **חשבונית לא תקינה (WF1)** – הרשומה מסומנת Invalid עם סיבת השגיאה, ונשלח מייל לבעלים.
3. **הפקת מסמך נכשלה (WF8)** – העלאה לדרייב נכשלה → Status=Failed + מייל. ההמרה ל-PDF נכשלה → נשמר קישור ל-HTML (Issued (HTML)) במקום לעצור.
4. **מייל ללידים נכשל (WF4)** – הליד מסומן EmailFailed עם הסיבה, כדי שלא יישלח שוב בטעות.
5. **הסוכן קרס (WF5 / WF9)** – הלקוח מקבל הודעת התנצלות; המנהל מקבל את הודעת השגיאה בטלגרם.
6. **חנות (WF12)** – מחירים ומלאי מחושבים בשרת (הדפדפן לא יכול לשנות מחיר), מוצר שאזל → 409 עם הודעה ללקוח, שדות לא תקינים → 400. אין קבלת פרטי אשראי באתר.
7. **API (WF13)** – מפתח שגוי → 401, פעולה לא מוכרת → 400, כשל ב-Airtable → 500 עם הודעה שהאפליקציה מציגה.
8. **Retry** – צמתי Airtable / Gmail / Telegram מוגדרים לנסות שוב עד 3 פעמים לפני כישלון.

## החנות המקוונת – רכישה שהופכת לליד

```
לקוח באתר ──▶ WF12 ──▶ Customers (upsert לפי אימייל)
                   ├──▶ Orders (WEB-…, Channel = Online store)
                   ├──▶ Invoices (חשבונית מס) ──▶ WF1 (מע"מ + מספור) ──▶ WF8 (PDF לדרייב)
                   ├──▶ Leads (Source = Online store) ──▶ WF3 ──▶ WF4: מייל המשך אישי מסוכן המכירות
                   ├──▶ Tasks (מעקב לאיש המכירות, עדיפות גבוהה)
                   ├──▶ Products (עדכון מלאי)
                   └──▶ טלגרם למנהל + מייל אישור ללקוח
```

- `#/shop` – קטלוג (מהטבלה Products), סל, קופה בשני שלבים (הרשמה → משלוח ותשלום), עמוד תודה ו״החשבון שלי״.
- ״החשבון שלי״ מציג הזמנות וחשבוניות רק כשמזהה הלקוח **וגם** האימייל תואמים.
- ה-endpoint ציבורי בכוונה: הוא מחזיר רק שדות ציבוריים של מוצרים, והמחיר תמיד נלקח מ-Airtable.
- אם השרת לא זמין, החנות עוברת למצב הדגמה ומציגה על כך הודעה.

## צילומי מסך

### החנות המקוונת
![Store](docs/screenshots/shop-home.png)
| | |
|---|---|
| קטלוג ![](docs/screenshots/shop-catalog.png) | סל קניות ![](docs/screenshots/shop-cart.png) |
| קופה ![](docs/screenshots/shop-checkout-2.png) | אחרי הרכישה ![](docs/screenshots/shop-thanks.png) |
| ההזמנות שלי ![](docs/screenshots/shop-account.png) | מובייל ![](docs/screenshots/shop-mobile.png) |

### אתר הפרויקט
![Landing page](docs/screenshots/site-landing.png)

### CRM – דשבורד
![CRM dashboard](docs/screenshots/app-dashboard.png)

### CRM – בורד לידים בתצוגת קנבן
![Kanban](docs/screenshots/app-kanban.png)

### CRM – מסמכי מס + צ'אט עם סוכן המנהל
![Invoices](docs/screenshots/app-invoices.png)
![Chat](docs/screenshots/app-chat.png)

### n8n
| | |
|---|---|
| WF0 · הקמת טבלאות ![](docs/screenshots/wf00.png) | WF0b · נתוני דמו ![](docs/screenshots/wf00b.png) |
| WF0c · עדכון סכמה ![](docs/screenshots/wf00c.png) | Utility · בדיקת סכמה ![](docs/screenshots/util-schema.png) |
| WF1 · אימות מסמכי מס ![](docs/screenshots/wf01.png) | WF2 · בוט וואטסאפ ![](docs/screenshots/wf02.png) |
| WF3 · קליטת לידים ![](docs/screenshots/wf03.png) | WF4 · מיילים ללידים ![](docs/screenshots/wf04.png) |
| WF5 · בוט שירות לקוחות ![](docs/screenshots/wf05.png) | WF6 · מדיניות → RAG ![](docs/screenshots/wf06.png) |
| WF7 · מוצרים → RAG ![](docs/screenshots/wf07.png) | WF8 · PDF לדרייב + מייל וטלגרם ![](docs/screenshots/wf08.png) |
| WF9 · בוט הבעלים ![](docs/screenshots/wf09.png) | WF10 · מוח ה-AI של המנהל ![](docs/screenshots/wf10.png) |
| WF11 · בוט המכירות ![](docs/screenshots/wf11.png) | WF12 · API לחנות ![](docs/screenshots/wf12.png) |
| WF13 · App API ![](docs/screenshots/wf13.png) | WF14 · תשלום → קבלה ![](docs/screenshots/wf14.png) |
| WF15 · חיבור וואטסאפ ![](docs/screenshots/wf15.png) | WF16 · תשובות מ-Gmail ![](docs/screenshots/wf16.png) |
| WF17 · תלונות במייל ![](docs/screenshots/wf17.png) | WF18 · SLA והחלפות ![](docs/screenshots/wf18.png) |
| WF99 · Error handler ![](docs/screenshots/wf99.png) |  |

## מבנה הריפו

```
web/                    ← אתר React 19 + Vite: עמוד הפרויקט + אפליקציית ה-CRM
  src/components/       ← Landing, CrmShell, Dashboard, Board (טבלה/קנבן), ChatPanel, Modals
  src/components/Shop.jsx ← החנות המקוונת (#/shop)
  src/api.js            ← חיבור ל-n8n (WF13) + מצב הדגמה
  src/shopApi.js        ← חיבור החנות ל-n8n (WF12) + מצב הדגמה
.github/workflows/deploy.yml ← build ו-deploy אוטומטי ל-GitHub Pages
workflows/*.json        ← כל ה-workflows (Export מ-n8n)
templates/invoice.html  ← תבנית חשבונית / חשבונית מס / קבלה (RTL)
docs/policies.md        ← מסמך המדיניות שמוזן ל-RAG
docs/SETUP.md           ← מדריך הקמה מלא (Airtable, טלגרם, Google OAuth, OpenAI)
schema/schema.json      ← מבנה 8 הטבלאות
scripts/sanitize-workflows.sh ← מסיר מפתחות לפני push
```

## טיפול בתלונות ותקלות לקוחות (SLA + החלפות)

```
בוט השירות (WF5) ── open_complaint ──┐
מייל מלקוח ── WF17 (AI מסווג) ───────┼──▶ Airtable · Tickets ──▶ WF18 כל 5 דק׳ ──▶ SLA: בזמן / בסיכון / חריגה
CRM ── "פריט חדש" בבורד התלונות ─────┘                          └─▶ החלפה מאושרת ──▶ מלאי ↓ · הזמנת RPL-… · מייל ללקוח
```

- **פתיחה:** הלקוח כותב לבוט השירות בטלגרם, והסוכן מברר את ההזמנה והבעיה ופותח קריאה (`TKT-…`), או שולח מייל ו-WF17 מזהה שזו תלונה, פותח קריאה ושולח אישור עם מספר הקריאה. אפשר גם לפתוח ידנית ב-CRM.
- **SLA לפי עדיפות:** דחוף 4 שעות · רגיל 24 שעות · נמוך 72 שעות. WF18 מעדכן `SlaStatus`: בזמן → בסיכון (פחות מ-25% מהזמן) → חריגה, שולח התראה לבעלים בטלגרם ובחריגה פותח משימה דחופה. כשסוגרים קריאה נקבע אם עמדה ביעד (Met) ונשמר `ResolvedAt`.
- **החלפה ומלאי:** בקריאה מסמנים פתרון "Replacement", מק״ט וכמות, ומשנים סטטוס ל-"החלפה אושרה". WF18 בודק מלאי, מוריד אותו, יוצר הזמנת החלפה `RPL-…` בסכום ₪0, מעדכן את הקריאה ל-"החלפה נשלחה" ומודיע ללקוח. אין מלאי – התראה, והקריאה ממתינה.
- **מעקב:** הלקוח שואל את הבוט "מה עם התלונה שלי?" (`my_tickets`), הבעלים שואל את סוכן המנהל (`search_tickets`), ובדשבורד יש כרטיס "תלונות פתוחות" עם חריגות SLA.

![Tickets board](docs/screenshots/app-tickets.png)

## ערוץ התקשורת עם לקוחות – טלגרם / וואטסאפ / שניהם

ב-CRM: **⚙️ הגדרות חיבור וערוצים → ערוצי תקשורת עם לקוחות**. הבחירה נשמרת בטבלת **Settings** ב-Airtable (`CustomerChannel`, `WhatsAppNumber`) דרך WF13, וכל workflow קורא אותה בתחילת הריצה – בלי לשנות קוד ובלי Publish מחדש.

| הגדרה | בוטי טלגרם (WF5, WF11) | וואטסאפ (WF2) | PDF בטלגרם (WF8) |
|---|---|---|---|
| `telegram` | עונים כרגיל | מתעלם מהודעות | נשלח |
| `whatsapp` | עונים "עברנו לוואטסאפ" + קישור wa.me | עונה | לא נשלח (המייל עם ה-PDF ממשיך) |
| `both` | עונים כרגיל | עונה | נשלח |

### חיבור וואטסאפ מתוך האתר

ב-**⚙️ הגדרות חיבור וערוצים → חיבור וואטסאפ** מדביקים **Phone Number ID** ו-**Access Token** מ-Meta (developers.facebook.com → WhatsApp → API Setup).
WF15 בודק אותם מול `graph.facebook.com` ושומר אותם ב-Data table `whatsapp_config` בתוך n8n – לא ב-Airtable ולא בדפדפן, והתשובה לאתר לא כוללת את ה-Token.
אחרי החיבור האתר מציג **Callback URL** ו-**Verify token** להדבקה ב-Meta (WhatsApp → Configuration → Webhook), ומסמנים Subscribe על `messages`. אין צורך ליצור credentials ב-n8n.

![הגדרות: חיבור וואטסאפ וערוץ](docs/screenshots/settings-channels.png)

## איך המכירות והשירות מתחברים

כל לקוח שקונה דרך בוט המכירות מקבל מזהה קבוע לפי חשבון הטלגרם שלו: `CUST-<Telegram ID>` (נשמר גם בשדה `TelegramId`).
ההזמנה (Orders, `Channel = Telegram sales bot`) והחשבונית (Invoices) נשמרות תחת אותו מזהה, ולכן בוט השירות – שמקבל את אותו Telegram ID – רואה מיד את כל ההיסטוריה של הלקוח בלי לשאול אותו שום פרט.

## מודל הנתונים

8 טבלאות (`schema/schema.json`): Customers, Leads, Products, Orders, Invoices, Tasks, Suppliers, ErrorLog – ועוד טבלת **Settings** (Key / Value) להגדרות שנערכות מהאפליקציה, וטבלת **Tickets** לתלונות ותקלות לקוחות.
**החלטת תכנון:** במקום שלוש טבלאות נפרדות (Invoices / TaxInvoices / Receipts) יש טבלת **Invoices** אחת עם שדה **DocType** (חשבונית / חשבונית מס / קבלה).
כך יש טריגר אחד, תבנית אחת ומספור רץ נפרד לכל סוג (INV / TAX / REC) – פשוט יותר לתחזוקה ולהצגה באפליקציה.
שדה `Created` (Created time) נדרש רק ב-**Invoices** וב-**Leads**, כי רק עליהן יש טריגרים של Airtable.

## הקמה

ראו [docs/SETUP.md](docs/SETUP.md).

הרצה מקומית של האתר:
```bash
cd web && npm install && npm run dev
```

בקצרה: credentials ב-n8n (Airtable, OpenAI, 2×Telegram, Gmail, Google Drive) → הרצת WF0 → שדה Created ב-Invoices ו-Leads → WF6 + WF7 → Publish לשאר.

## מגבלות ידועות (בכוונה, לשם הפשטות)

- המאגר הווקטורי וזיכרון הסוכנים יושבים בזיכרון של n8n – אחרי restart מריצים שוב WF6 + WF7 (שדרוג מומלץ: Qdrant).
- טריגרים של Airtable סורקים כל דקה ומסתמכים על שדה Created time.
- מספור חשבוניות עלול להתנגש אם שתי חשבוניות נוצרות באותה דקה (WF1 ממספר את כל החבילה ביחד כדי לצמצם זאת).
- WF4 שולח ליד אחד בכל הרצה, כדי שטעות לא תשלח עשרות מיילים.
- קשרים בין טבלאות הם מפתחות טקסט (CUST-0001) ולא קישורי Airtable.
- האפליקציה: משתמש אחד, בלי הרשאות; כתובת ה-Webhook והמפתח נשמרים רק ב-localStorage של הדפדפן ולא בקוד.
- Google OAuth במצב Testing – הטוקן פג אחרי 7 ימים.
