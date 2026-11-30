# n8n workflows (Export)

18 קבצי JSON – כל ה-workflows של הפרויקט, אחרי ניקוי מפתחות.

## ייבוא ל-n8n
1. n8n → Create workflow → ⋯ → **Import from File** → לבחור קובץ.
2. לחבר credentials בכל צומת (Airtable PAT, OpenAI, Gmail, Google Drive, Telegram ×3).
3. להחליף את ערכי ה-placeholder:
   - `appXXXXXXXXXXXXXX` → ה-Base ID שלכם ב-Airtable
   - `CHANGE_ME_APP_KEY` → מפתח סודי לאפליקציה (WF13, וגם בהגדרות האפליקציה)
   - `OWNER_CHAT_ID` → ה-Chat ID שלכם בטלגרם (WF9, WF12)
   - `WF99_ERROR_HANDLER_ID` → ב-Settings של כל workflow: Error workflow = WF99
4. סדר הרצה: WF99 → WF0 → WF0b → WF6 + WF7 → לפרסם את השאר (WF10 לפני WF9 ו-WF13).

| קובץ | מה עושה |
|---|---|
| wf00-setup-tables | יוצר 8 טבלאות ב-Airtable |
| wf00b-seed-sample-data | נתוני דוגמה |
| wf00c-schema-update | שדות TelegramId / Channel |
| utility-check-airtable-schema | בדיקת מבנה הטבלאות |
| wf01-tax-doc-validation | אימות מסמכי מס, מע"מ ומספור |
| wf03-contact-intake-dedupe | קליטת לידים וסינון כפילויות |
| wf04a-sales-agent-emails | מיילי מכירות (קרים / המשך אחרי רכישה) |
| wf04b-sales-reply-check | זיהוי תשובות לידים ב-Gmail |
| wf05-customer-service-bot | בוט שירות לקוחות (טלגרם #2) |
| wf06 / wf07 | RAG – מדיניות וקטלוג |
| wf08-document-pdf-drive | PDF לדרייב + מייל ללקוח |
| wf09 / wf10 | בוט המנהל + הסוכן |
| wf11-sales-bot | בוט המכירות (טלגרם #3) |
| wf12-store-api | API לחנות המקוונת |
| wf13-app-api | API לאפליקציית ה-CRM |
| wf99-error-handler | טיפול בשגיאות |
