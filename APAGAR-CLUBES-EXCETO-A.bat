@echo off
cd /d "%~dp0"
node -e "const Database = require('better-sqlite3'); const db = new Database('./server/data/app.db'); const r = db.prepare(\"DELETE FROM clubs WHERE LOWER(SUBSTR(name, 1, 1)) != 'a'\").run(); console.log('Deleted', r.changes, 'clubs (kept clubs starting with a/A)'); const kept = db.prepare(\"SELECT name FROM clubs WHERE LOWER(SUBSTR(name, 1, 1)) = 'a'\").all(); if (kept.length > 0) console.log('Kept:', kept.map(c => c.name).join(', ')); db.close();"
pause

