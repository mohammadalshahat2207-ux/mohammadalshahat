#!/usr/bin/env bash
# Use a trusted private host with PostgreSQL tools, age and environment credentials.
set -euo pipefail
umask 077
: "${PGHOST:?Set PGHOST}" "${PGDATABASE:?Set PGDATABASE}" "${PGUSER:?Set PGUSER}"
: "${AGE_RECIPIENT:?Set your age public recipient}" "${BACKUP_DIR:?Set a private directory outside the checkout}"
mkdir -p "$BACKUP_DIR"
stamp=$(date -u +%Y%m%dT%H%M%SZ)
target="$BACKUP_DIR/rollcall-$stamp.dump.age"
temp=$(mktemp "$BACKUP_DIR/.export-XXXXXXXX")
trap 'rm -f "$temp"' EXIT
pg_dump --no-owner --no-acl -Fc | age -r "$AGE_RECIPIENT" > "$temp"
test -s "$temp"
mv -n "$temp" "$target"
echo "Encrypted export complete: $target"
