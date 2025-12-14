const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'server', 'data', 'app.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

try {
  const result = db.prepare("DELETE FROM clubs WHERE LOWER(SUBSTR(name, 1, 1)) != 'a'").run();
  console.log(`✅ Deleted ${result.changes} club(s) (kept clubs starting with a/A)`);
  
  const kept = db.prepare("SELECT name FROM clubs WHERE LOWER(SUBSTR(name, 1, 1)) = 'a'").all();
  if (kept.length > 0) {
    console.log(`📋 Kept ${kept.length} club(s):`, kept.map(c => c.name).join(', '));
  } else {
    console.log('📋 No clubs starting with "a" or "A" were found.');
  }
  
  db.close();
  process.exit(0);
} catch (e) {
  console.error('❌ Error:', e?.message || e);
  db.close();
  process.exit(1);
}

