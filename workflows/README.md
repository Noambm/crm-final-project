# workflows/

קובצי ה-JSON של כל ה-workflows (Export מ-n8n).

ייצוא מהשרת:
```bash
docker exec -u node n8n n8n export:workflow --all --separate --pretty --output=/home/node/.n8n/export
docker cp n8n:/home/node/.n8n/export/. ./workflows/
BASE_ID=appXXXX OWNER_ID=123456789 bash scripts/sanitize-workflows.sh
```
