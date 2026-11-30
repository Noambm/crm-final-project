# מדריך הקמה – AI-ERP / CRM על n8n

המערכת רצה על **n8n בשרת Oracle** (`https://n8n-noam.duckdns.org`), עם Airtable כבסיס נתונים, טלגרם, Gmail ו-Google Drive.
כל ה-workflows כבר קיימים ב-n8n. נשאר לחבר את החשבונות (Credentials) ולהחליף 3 ערכים.

> ⚠️ **חשוב לשרת self-hosted:** כדי שהטריגרים של טלגרם יעבדו, הקונטיינר של n8n חייב לרוץ עם
> `WEBHOOK_URL=https://n8n-noam.duckdns.org/` (וגם `N8N_PROTOCOL=https`, `N8N_HOST=n8n-noam.duckdns.org`).
> בדיקה: ב-WF13 ה-Production URL צריך להתחיל ב-`https://n8n-noam.duckdns.org/webhook/…` ✔️ (כבר מוגדר נכון).

---

## שלב 1 · Airtable

1. נכנסים ל-<https://airtable.com> → **Create** → **Build an app on your own** / Start from scratch → שם: `AI-ERP`.
2. מעתיקים את ה-**Base ID** מהכתובת: `airtable.com/`**`appXXXXXXXXXXXXXX`**`/…`
3. יוצרים Personal Access Token: <https://airtable.com/create/tokens> → **Create token**
   - Scopes: `data.records:read`, `data.records:write`, `schema.bases:read`, `schema.bases:write`
   - Access: הבסיס `AI-ERP`
   - מעתיקים את ה-Token (מוצג פעם אחת).
4. ב-n8n: **Credentials → Add credential → Airtable Personal Access Token API** → שם: **`Airtable`** → מדביקים את ה-Token.
5. פותחים את **WF0 · Setup** → **Execute workflow** → נוצרות 8 טבלאות (Customers, Leads, Products, Orders, Invoices, Tasks, Suppliers, ErrorLog).
6. ב-Airtable מוחקים את הטבלה הריקה `Table 1`, ומוסיפים ידנית שדה בשם **`Created`** מסוג **Created time** בטבלאות **Invoices** ו-**Leads**
   (ה-API של Airtable לא מאפשר ליצור את סוג השדה הזה – בלי השדה הטריגרים של WF1/WF3 לא יפעלו).

## שלב 2 · OpenAI

1. <https://platform.openai.com/api-keys> → **Create new secret key**.
2. ב-n8n: **Add credential → OpenAI** → שם: **`OpenAI`**.
   משמש לצ'אט (`gpt-5-mini`) ול-embeddings (`text-embedding-3-small`, רב-לשוני – מתאים לעברית).

## שלב 3 · שלושה בוטים בטלגרם

1. בטלגרם פותחים שיחה עם **@BotFather** → `/newbot`
   - שם: `Electro-Noam Manager` · username שמסתיים ב-`bot`, למשל `electronoam_manager_bot`
   - שומרים את ה-Token שמתקבל.
2. שוב `/newbot` לבוט השירות: `Electro-Noam Support` · `electronoam_support_bot`.
3. ושוב `/newbot` לבוט המכירות: `Electro-Noam Sales` · `electronoam_sales_bot`.
3. (מומלץ) ב-BotFather: `/setdescription`, `/setuserpic`, ו-`/setprivacy` → Disable לא נדרש (צ'אט פרטי).
4. ב-n8n יוצרים שלושה credentials מסוג **Telegram API**:
   - **`Telegram Manager Bot`** ← Token של בוט המנהל
   - **`Telegram Customer Bot`** ← Token של בוט השירות
   - **`Telegram Sales Bot`** ← Token של בוט המכירות
5. **Chat ID של הבעלים:** אחרי הפעלת WF9 שולחים הודעה כלשהי לבוט המנהל – הבוט עונה "⛔ … (chat id: 123456789)".
   מעתיקים את המספר לצומת **Owner check** ב-WF9 במקום `OWNER_CHAT_ID`. (לחלופין: לשלוח הודעה ל-@userinfobot.)

> כל בוט יכול להיות מחובר רק ל-workflow אחד עם Telegram Trigger. אל תשתמשו באותו בוט בשני workflows פעילים.

## שלב 4 · Google (Gmail + Drive) – OAuth ל-n8n בשרת שלך

ב-n8n self-hosted צריך OAuth Client משלכם (פעם אחת, ~10 דקות):

1. <https://console.cloud.google.com> → פרויקט חדש `ai-erp-n8n`.
2. **APIs & Services → Library**: להפעיל **Gmail API** ו-**Google Drive API**.
3. **OAuth consent screen** → External → שם האפליקציה, אימייל `noambmai@gmail.com` → **Test users**: להוסיף `noambmai@gmail.com`.
4. **Credentials → Create credentials → OAuth client ID** → Web application
   - Authorized redirect URI: `https://n8n-noam.duckdns.org/rest/oauth2-credential/callback`
5. מעתיקים Client ID + Client Secret.
6. ב-n8n יוצרים:
   - **Gmail OAuth2 API** → שם **`Gmail`** → Client ID/Secret → **Sign in with Google** עם `noambmai@gmail.com`
   - **Google Drive OAuth2 API** → שם **`Google Drive`** → אותו Client ID/Secret → Sign in.

> במצב "Testing" גוגל מפקיע את ה-refresh token אחרי 7 ימים – אם המיילים מפסיקים, לוחצים שוב Sign in ב-credential (או מעבירים את ה-consent screen ל-In production).

## שלב 5 · חיבור ה-credentials לצמתים

ב-n8n, בכל workflow פותחים כל צומת עם ⚠️ ובוחרים את ה-credential לפי השם (Airtable / OpenAI / Gmail / Google Drive / Telegram …).
בצמתי **HTTP Request** (WF0, WF8) בוחרים *Predefined credential type* → Airtable / Google Drive.

## שלב 6 · הפעלה

| סדר | Workflow | מה עושים |
|---|---|---|
| 1 | WF0 · Setup | Execute פעם אחת (שלב 1) |
| 2 | WF99 · Error handler | **Publish** – ואז ב-Settings של כל workflow לבחור Error workflow = WF99 |
| 3 | WF6 · Policies, WF7 · Products | Execute ידני (אחרי שיש מוצרים ב-Airtable). שוב אחרי כל restart של n8n |
| 4 | WF1, WF3, WF4a, WF4b, WF5, WF8, WF9, WF10, WF13 | **Publish / Activate** |

## שלב 7 · האתר והאפליקציה (React, בסגנון monday)

האתר יושב בתיקייה `web/` ומתפרסם אוטומטית ל-GitHub Pages בכל push ל-main (`.github/workflows/deploy.yml`).
1. ב-GitHub: **Settings → Pages → Source: GitHub Actions** (פעם אחת).
2. אחרי ה-push הראשון, ב-Actions רואים את ה-build; האתר זמין ב-`https://noambm.github.io/crm-final-project/`.
3. ב-CRM: ⚙️ **הגדרות חיבור** → כתובת: `https://n8n-noam.duckdns.org/webhook/crm-api` + מפתח האפליקציה מצומת **Valid key & table?** ב-WF13.
   ההגדרות נשמרות רק בדפדפן שלך – המפתח לא נכנס לקוד ב-GitHub. בלי הגדרות האפליקציה רצה במצב הדגמה.
4. הרצה מקומית: `cd web && npm install && npm run dev`.

## שלב 8 · בדיקה מקצה לקצה

- בוט הלקוחות: *"מה מדיניות ההחזרות?"* · *"יש לכם אוזניות אלחוטיות?"*
- בוט המנהל: *"מה ההכנסות החודש?"* · *"צור משימה להתקשר לספק X מחר"*
- באפליקציה: מסמכי מס → + פריט חדש (חשבונית מס, CUST-0001, 1000) → תוך ~2 דקות: מספר TAX-1001, מע"מ 180, PDF בדרייב.
- ליד חדש עם אימייל קיים → Status=Duplicate.
- שגיאה (למשל לנתק את credential של Drive) → מייל ל-`noambmai@gmail.com` + שורה ב-ErrorLog.

## ייצוא ה-workflows ל-GitHub

על השרת (SSH):
```bash
docker exec -u node n8n n8n export:workflow --all --separate --pretty --output=/home/node/.n8n/export
docker cp n8n:/home/node/.n8n/export ./workflows
```
(או בכל workflow: ⋯ → **Download**.) לפני push לריפו ציבורי:
```bash
BASE_ID=appXXXX OWNER_ID=123456789 bash scripts/sanitize-workflows.sh
```
