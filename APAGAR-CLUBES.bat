@echo off
cd /d "%~dp0"
node -e "const Database = require('better-sqlite3'); const db = new Database('./server/data/app.db'); const r = db.prepare('DELETE FROM clubs').run(); console.log('Deleted', r.changes, 'clubs'); db.close();"

