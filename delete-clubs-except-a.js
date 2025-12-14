// Script para apagar todos os clubes exceto os que começam com 'a' ou 'A'
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Tentar diferentes caminhos
let DB_PATH = path.join(__dirname, 'server', 'data', 'app.db');
if (!fs.existsSync(DB_PATH)) {
  DB_PATH = path.join(process.cwd(), 'server', 'data', 'app.db');
}

if (!fs.existsSync(DB_PATH)) {
  console.error('Database not found. Tried:', DB_PATH);
  process.exit(1);
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

try {
  // Deletar todos os clubes exceto os que começam com 'a' ou 'A'
  const result = db.prepare("DELETE FROM clubs WHERE LOWER(SUBSTR(name, 1, 1)) != 'a'").run();
  console.log(`✅ Deleted ${result.changes} club(s) from backoffice (kept clubs starting with 'a' or 'A').`);
  
  // Mostrar quais clubes foram mantidos
  const kept = db.prepare("SELECT name FROM clubs WHERE LOWER(SUBSTR(name, 1, 1)) = 'a'").all();
  if (kept.length > 0) {
    console.log(`📋 Kept ${kept.length} club(s):`, kept.map(c => c.name).join(', '));
  }
  
  db.close();
  process.exit(0);
} catch (e) {
  console.error('❌ Error:', e?.message || e);
  db.close();
  process.exit(1);
}

