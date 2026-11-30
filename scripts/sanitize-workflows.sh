#!/usr/bin/env bash
# Run before pushing to a PUBLIC repo. Strips your private values from the exported workflow JSON files.
# Usage:  BASE_ID=appYourBaseId OWNER_ID=123456789 bash scripts/sanitize-workflows.sh
set -e
cd "$(dirname "$0")/../workflows"
for f in *.json; do
  sed -i -E 's/crm_[A-Za-z0-9_-]{20,}/CHANGE_ME_APP_KEY/g' "$f"
  [ -n "$BASE_ID" ]  && sed -i "s/$BASE_ID/appXXXXXXXXXXXXXX/g" "$f"
  [ -n "$OWNER_ID" ] && sed -i "s/\"$OWNER_ID\"/\"OWNER_CHAT_ID\"/g" "$f"
done
if grep -l -E 'crm_[A-Za-z0-9_-]{20,}' *.json; then echo "⚠️ app key still present"; else echo "✅ workflows sanitized"; fi
