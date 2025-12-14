// Simple Express + SQLite backend for user auth and sticker collection
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';
import Database from 'better-sqlite3';

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'server', 'data');
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'app.db');

// Ensure data dir exists
fs.mkdirSync(DATA_DIR, { recursive: true });

// Init DB
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  username TEXT,
  password_hash TEXT NOT NULL,
  stickers_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

// Seed: default admin-like user (for backoffice access)
// Can be configured via envs ADMIN_EMAIL and ADMIN_PASSWORD
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'adm@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'adm123';
try {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(ADMIN_EMAIL.toLowerCase());
  if (!existing) {
    const hash = bcrypt.hashSync(String(ADMIN_PASSWORD), 10);
    db.prepare('INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)')
      .run(ADMIN_EMAIL.toLowerCase(), 'admin', hash);
    console.log(`[seed] Created default user ${ADMIN_EMAIL}`);
  }
} catch (e) {
  console.warn('[seed] Could not ensure default admin user:', e?.message || e);
}

// New entity: cards (for CRUD via REST)
db.exec(`
CREATE TABLE IF NOT EXISTS cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

// New entity: clubs (teams) and relation to cards
db.exec(`
CREATE TABLE IF NOT EXISTS clubs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  logo_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

// Ensure unique index on clubs.name so we can seed safely without duplicates
try {
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_clubs_name_unique ON clubs(name)');
} catch (e) {
  console.warn('[migrate] Could not create unique index on clubs.name:', e?.message || e);
}

// Ensure cards has club_id column (best-effort add)
try {
  const col = db.prepare("PRAGMA table_info(cards)").all();
  const hasClubId = col.some(c => c.name === 'club_id');
  const hasStickerId = col.some(c => c.name === 'sticker_id');
  const hasPosition = col.some(c => c.name === 'position');
  if (!hasClubId) {
    db.exec('ALTER TABLE cards ADD COLUMN club_id INTEGER');
  }
  if (!hasStickerId) {
    db.exec('ALTER TABLE cards ADD COLUMN sticker_id INTEGER');
  }
  if (!hasPosition) {
    db.exec("ALTER TABLE cards ADD COLUMN position TEXT");
  }
  // Ensure unique index on sticker_id to prevent duplicates (allows multiple NULLs)
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_cards_sticker_unique ON cards(sticker_id)');
} catch (e) {
  console.warn('[migrate] Could not add cards.club_id:', e?.message || e);
}

// Delete all clubs from backoffice - será executado no app.listen para evitar deletar durante desenvolvimento

const app = express();
app.use(cors({ origin: '*'}));
app.use(express.json());

// Helpers
function generateToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

function authMiddleware(req, res, next) {
  const hdr = req.headers.authorization || '';
  const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const row = db.prepare('SELECT id, email, username, stickers_json FROM users WHERE id = ?').get(payload.sub);
    if (!row) return res.status(401).json({ error: 'Unauthorized' });
    req.user = { id: row.id, email: row.email, username: row.username, stickers: JSON.parse(row.stickers_json || '[]') };
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

// Routes
app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'stickers-backend', time: new Date().toISOString() });
});

app.post('/auth/register', (req, res) => {
  const { email, password, username } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email e palavra-passe são obrigatórios.' });
  const normEmail = String(email).trim().toLowerCase();
  const uname = username?.trim() || normEmail.split('@')[0];
  const hash = bcrypt.hashSync(String(password), 10);
  try {
    const info = db.prepare('INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)')
      .run(normEmail, uname, hash);
    const user = { id: info.lastInsertRowid, email: normEmail, username: uname };
    return res.status(201).json({ user });
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'Email já registado.' });
    }
    return res.status(500).json({ error: 'Erro no servidor.' });
  }
});

app.post('/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email e palavra-passe são obrigatórios.' });
  const normEmail = String(email).trim().toLowerCase();
  const row = db.prepare('SELECT id, email, username, password_hash, stickers_json FROM users WHERE email = ?').get(normEmail);
  if (!row) return res.status(404).json({ error: 'Utilizador não existe.' });
  const ok = bcrypt.compareSync(String(password), row.password_hash);
  if (!ok) return res.status(401).json({ error: 'Palavra‑passe incorreta.' });
  const token = generateToken(row);
  return res.json({ token, user: { id: row.id, email: row.email, username: row.username }, stickers: JSON.parse(row.stickers_json || '[]') });
});

app.get('/me', authMiddleware, (req, res) => {
  res.json({ user: { id: req.user.id, email: req.user.email, username: req.user.username } });
});

app.get('/me/stickers', authMiddleware, (req, res) => {
  res.json({ stickers: req.user.stickers });
});

app.put('/me/stickers', authMiddleware, (req, res) => {
  const { stickers } = req.body || {};
  if (!Array.isArray(stickers)) return res.status(400).json({ error: 'Formato inválido.' });
  const uniqueInts = Array.from(new Set(stickers.map(x => parseInt(x, 10)).filter(n => Number.isInteger(n))));
  db.prepare('UPDATE users SET stickers_json = ? WHERE id = ?').run(JSON.stringify(uniqueInts), req.user.id);
  return res.json({ stickers: uniqueInts });
});

app.post('/me/stickers/:id', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido.' });
  const set = new Set(req.user.stickers);
  set.add(id);
  const list = Array.from(set);
  db.prepare('UPDATE users SET stickers_json = ? WHERE id = ?').run(JSON.stringify(list), req.user.id);
  return res.json({ stickers: list });
});

app.delete('/me/stickers/:id', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido.' });
  const list = (req.user.stickers || []).filter(x => x !== id);
  db.prepare('UPDATE users SET stickers_json = ? WHERE id = ?').run(JSON.stringify(list), req.user.id);
  return res.json({ stickers: list });
});

// Cards REST (CRUD)
// List with pagination and search
app.get('/cards', (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(parseInt(req.query.pageSize, 10) || 12, 1), 100);
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const clubId = req.query.clubId != null ? parseInt(req.query.clubId, 10) : null;

  const whereParts = [];
  const params = [];
  if (q) {
    whereParts.push('(LOWER(title) LIKE ? OR LOWER(description) LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }
  if (Number.isInteger(clubId)) {
    whereParts.push('club_id = ?');
    params.push(clubId);
  }
  const where = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';

  const totalRow = db.prepare(`SELECT COUNT(1) as cnt FROM cards ${where}`).get(...params);
  const total = totalRow?.cnt || 0;
  const offset = (page - 1) * pageSize;
  const items = db.prepare(`
    SELECT id, title, description, image_url AS imageUrl, club_id AS clubId, sticker_id AS stickerId, position, created_at AS createdAt
    FROM cards
    ${where}
    ORDER BY id DESC
    LIMIT ? OFFSET ?
  `).all(...params, pageSize, offset);

  res.json({ items, page, pageSize, total, totalPages: Math.ceil(total / pageSize) });
});

// Get by id
app.get('/cards/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido.' });
  const row = db.prepare('SELECT id, title, description, image_url AS imageUrl, club_id AS clubId, sticker_id AS stickerId, position, created_at AS createdAt FROM cards WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Não encontrado.' });
  res.json({ item: row });
});

// Create (auth required)
app.post('/cards', authMiddleware, (req, res) => {
  const { title, description, imageUrl, clubId, stickerId, position } = req.body || {};
  if (!title || typeof title !== 'string') return res.status(400).json({ error: 'Título é obrigatório.' });
  const club_id = parseInt(clubId, 10);
  const sticker_id = parseInt(stickerId, 10);
  const pos = position != null ? String(position).trim() : '';
  if (!Number.isInteger(club_id)) return res.status(400).json({ error: 'Clube é obrigatório.' });
  if (!Number.isInteger(sticker_id)) return res.status(400).json({ error: 'Sticker ID é obrigatório.' });
  if (!pos) return res.status(400).json({ error: 'Posição é obrigatória.' });
  // validate club exists
  const club = db.prepare('SELECT id FROM clubs WHERE id = ?').get(club_id);
  if (!club) return res.status(400).json({ error: 'Clube inválido.' });
  // enforce unique sticker id
  const dup = db.prepare('SELECT id FROM cards WHERE sticker_id = ?').get(sticker_id);
  if (dup) return res.status(409).json({ error: 'Sticker ID já existe. Tem de ser único.' });
  const desc = typeof description === 'string' ? description : null;
  const img = typeof imageUrl === 'string' ? imageUrl : null;
  const info = db.prepare('INSERT INTO cards (title, description, image_url, club_id, sticker_id, position) VALUES (?, ?, ?, ?, ?, ?)')
    .run(title.trim(), desc, img, club_id, sticker_id, pos);
  const item = db.prepare('SELECT id, title, description, image_url AS imageUrl, club_id AS clubId, sticker_id AS stickerId, position, created_at AS createdAt FROM cards WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ item });
});

// Update (auth required)
app.put('/cards/:id', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido.' });
  const { title, description, imageUrl, clubId, stickerId, position } = req.body || {};
  const existing = db.prepare('SELECT id FROM cards WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Não encontrado.' });
  if (title !== undefined && typeof title !== 'string') return res.status(400).json({ error: 'Título inválido.' });
  if (description !== undefined && typeof description !== 'string') return res.status(400).json({ error: 'Descrição inválida.' });
  if (imageUrl !== undefined && typeof imageUrl !== 'string') return res.status(400).json({ error: 'Imagem inválida.' });
  if (clubId !== undefined && clubId !== null) {
    const club_id = parseInt(clubId, 10);
    if (!Number.isInteger(club_id)) return res.status(400).json({ error: 'Clube inválido.' });
    const club = db.prepare('SELECT id FROM clubs WHERE id = ?').get(club_id);
    if (!club) return res.status(400).json({ error: 'Clube não existe.' });
  }
  if (stickerId !== undefined && stickerId !== null) {
    const sticker_id = parseInt(stickerId, 10);
    if (!Number.isInteger(sticker_id)) return res.status(400).json({ error: 'Sticker ID inválido.' });
    // unique check against other rows
    const dup = db.prepare('SELECT id FROM cards WHERE sticker_id = ? AND id <> ?').get(sticker_id, id);
    if (dup) return res.status(409).json({ error: 'Sticker ID já existe. Tem de ser único.' });
  }
  if (position !== undefined && position !== null && typeof position !== 'string') {
    return res.status(400).json({ error: 'Posição inválida.' });
  }
  const current = db.prepare('SELECT title, description, image_url, club_id, sticker_id, position FROM cards WHERE id = ?').get(id);
  const newTitle = title !== undefined ? title : current.title;
  const newDesc = description !== undefined ? description : current.description;
  const newImg = imageUrl !== undefined ? imageUrl : current.image_url;
  const newClubId = clubId !== undefined ? parseInt(clubId, 10) : current.club_id;
  const newStickerId = stickerId !== undefined ? parseInt(stickerId, 10) : current.sticker_id;
  const newPos = position !== undefined ? position : current.position;
  db.prepare('UPDATE cards SET title = ?, description = ?, image_url = ?, club_id = ?, sticker_id = ?, position = ? WHERE id = ?')
    .run(newTitle, newDesc, newImg, newClubId, newStickerId, newPos, id);
  const item = db.prepare('SELECT id, title, description, image_url AS imageUrl, club_id AS clubId, sticker_id AS stickerId, position, created_at AS createdAt FROM cards WHERE id = ?').get(id);
  res.json({ item });
});

// Delete (auth required)
app.delete('/cards/:id', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido.' });
  const existing = db.prepare('SELECT id FROM cards WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Não encontrado.' });
  db.prepare('DELETE FROM cards WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Clubs REST (CRUD)
// List with pagination and search
app.get('/clubs', (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(parseInt(req.query.pageSize, 10) || 12, 1), 100);
  const q = (req.query.q || '').toString().trim().toLowerCase();

  const where = q ? 'WHERE LOWER(name) LIKE ?' : '';
  const params = q ? [`%${q}%`] : [];

  const totalRow = db.prepare(`SELECT COUNT(1) as cnt FROM clubs ${where}`).get(...params);
  const total = totalRow?.cnt || 0;
  const offset = (page - 1) * pageSize;
  const items = db.prepare(`
    SELECT id, name, logo_url AS logoUrl, created_at AS createdAt
    FROM clubs
    ${where}
    ORDER BY id DESC
    LIMIT ? OFFSET ?
  `).all(...params, pageSize, offset);

  res.json({ items, page, pageSize, total, totalPages: Math.ceil(total / pageSize) });
});

// Get club by id
app.get('/clubs/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido.' });
  const row = db.prepare('SELECT id, name, logo_url AS logoUrl, created_at AS createdAt FROM clubs WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Não encontrado.' });
  res.json({ item: row });
});

// Create club (auth required)
app.post('/clubs', authMiddleware, (req, res) => {
  const { name, logoUrl } = req.body || {};
  if (!name || typeof name !== 'string') return res.status(400).json({ error: 'Nome é obrigatório.' });
  const logo = typeof logoUrl === 'string' ? logoUrl : null;
  const trimmedName = name.trim();
  try {
    const info = db.prepare('INSERT INTO clubs (name, logo_url) VALUES (?, ?)').run(trimmedName, logo);
    const item = db.prepare('SELECT id, name, logo_url AS logoUrl, created_at AS createdAt FROM clubs WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ item });
  } catch (e) {
    // Verificar se é erro de nome duplicado (índice único)
    if (e.message && e.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'Já existe um clube com este nome.' });
    }
    console.error('[create club]', e);
    res.status(500).json({ error: 'Falha ao criar clube.' });
  }
});

// Update club (auth required)
app.put('/clubs/:id', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido.' });
  const { name, logoUrl } = req.body || {};
  const existing = db.prepare('SELECT id FROM clubs WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Não encontrado.' });
  if (name !== undefined && typeof name !== 'string') return res.status(400).json({ error: 'Nome inválido.' });
  if (logoUrl !== undefined && typeof logoUrl !== 'string') return res.status(400).json({ error: 'Logo inválido.' });
  const current = db.prepare('SELECT name, logo_url FROM clubs WHERE id = ?').get(id);
  const newName = name !== undefined ? name : current.name;
  const newLogo = logoUrl !== undefined ? logoUrl : current.logo_url;
  db.prepare('UPDATE clubs SET name = ?, logo_url = ? WHERE id = ?').run(newName, newLogo, id);
  const item = db.prepare('SELECT id, name, logo_url AS logoUrl, created_at AS createdAt FROM clubs WHERE id = ?').get(id);
  res.json({ item });
});

// Delete club (auth required)
app.delete('/clubs/:id', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido.' });
  const existing = db.prepare('SELECT id FROM clubs WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Não encontrado.' });
  db.prepare('DELETE FROM clubs WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Delete all clubs except those starting with 'a' or 'A' (auth required)
app.delete('/clubs', authMiddleware, (req, res) => {
  try {
    const result = db.prepare("DELETE FROM clubs WHERE LOWER(SUBSTR(name, 1, 1)) != 'a'").run();
    res.json({ ok: true, deleted: result.changes });
  } catch (e) {
    console.error('[delete all clubs]', e);
    res.status(500).json({ error: 'Falha ao eliminar clubes.' });
  }
});

// Endpoint para deletar todos os clubes exceto os que começam com 'a' ou 'A'
app.post('/admin/delete-all-clubs', authMiddleware, (req, res) => {
  try {
    const result = db.prepare("DELETE FROM clubs WHERE LOWER(SUBSTR(name, 1, 1)) != 'a'").run();
    const kept = db.prepare("SELECT name FROM clubs WHERE LOWER(SUBSTR(name, 1, 1)) = 'a'").all();
    res.json({ 
      ok: true, 
      deleted: result.changes, 
      kept: kept.length,
      keptClubs: kept.map(c => c.name),
      message: `Deleted ${result.changes} club(s), kept ${kept.length} club(s) starting with 'a' or 'A'` 
    });
  } catch (e) {
    console.error('[delete all clubs]', e);
    res.status(500).json({ error: 'Falha ao eliminar clubes.' });
  }
});

app.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
  // Nota: Para deletar todos os clubes, use o endpoint POST /admin/delete-all-clubs
});
