import React, { useEffect, useState } from 'react';

const API_BASE = (import.meta?.env?.VITE_API_BASE) || 'http://localhost:4000';

function getToken() {
  try { return localStorage.getItem('authToken') || ''; } catch { return ''; }
}

export default function AdminClubs() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null); // null | {id?, name, logoUrl}

  const token = getToken();
  const isAuthed = !!token;

  const headers = (isJson = true) => ({
    ...(isJson ? { 'Content-Type': 'application/json' } : {}),
    'Authorization': `Bearer ${token}`,
  });

  const load = async (p = page, query = q) => {
    setLoading(true);
    try {
      const url = new URL(`${API_BASE}/clubs`);
      url.searchParams.set('page', String(p));
      url.searchParams.set('pageSize', String(pageSize));
      if (query) url.searchParams.set('q', query);
      const res = await fetch(url.toString());
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Falha ao carregar');
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch (e) {
      console.error(e);
      alert('Erro a carregar clubes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1, q); /* eslint-disable-next-line */ }, [pageSize]);

  const startCreate = () => setEditing({ name: '', logoUrl: '' });
  const startEdit = (it) => setEditing({ id: it.id, name: it.name || '', logoUrl: it.logoUrl || '' });
  const cancelEdit = () => setEditing(null);

  const save = async () => {
    if (!isAuthed) { alert('Faça login para gerir o backoffice.'); return; }
    const payload = { name: editing.name?.trim(), logoUrl: editing.logoUrl || '' };
    if (!payload.name) { alert('Nome é obrigatório.'); return; }
    try {
      const isUpdate = !!editing.id;
      const url = isUpdate ? `${API_BASE}/clubs/${editing.id}` : `${API_BASE}/clubs`;
      const method = isUpdate ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: headers(true), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Falha ao guardar');
      cancelEdit();
      load(1, q);
      try {
        // sinalizar a outras páginas/abas para recarregar clubes
        localStorage.setItem('clubsDirty', String(Date.now()));
        window.dispatchEvent(new Event('clubs-dirty'));
        // redirecionar automaticamente para a Home para ver o novo clube na grelha
        setTimeout(() => {
          try { window.location.href = '/'; } catch {}
        }, 150);
      } catch {}
    } catch (e) {
      console.error(e);
      alert('Erro ao guardar.');
    }
  };

  const remove = async (id) => {
    if (!isAuthed) { alert('Faça login para gerir o backoffice.'); return; }
    if (!confirm('Tem a certeza que deseja eliminar este clube?')) return;
    try {
      const res = await fetch(`${API_BASE}/clubs/${id}`, { method: 'DELETE', headers: headers(false) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Falha ao eliminar');
      load(page, q);
      try {
        localStorage.setItem('clubsDirty', String(Date.now()));
        window.dispatchEvent(new Event('clubs-dirty'));
      } catch {}
    } catch (e) {
      console.error(e);
      alert('Erro ao eliminar.');
    }
  };


  if (!isAuthed) {
    return (
      <main className="container" style={{ padding: 24 }}>
        <h1>Backoffice</h1>
        <p>É necessário fazer login para aceder ao backoffice.</p>
        <a className="primary-btn" href="/">Ir para Login</a>
      </main>
    );
  }

  return (
    <main className="container" style={{ padding: 24 }}>
      <h1>Backoffice - Clubs</h1>

      {/* Search and actions */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', margin: '12px 0' }}>
        <input
          type="text"
          placeholder="Pesquisar..."
          className="search-input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ flex: '1 1 240px' }}
        />
        <button className="nav-btn" onClick={() => load(1, q)}>Pesquisar</button>
        <button className="primary-btn" onClick={startCreate}>Novo</button>
        <a className="nav-btn" href="/admin/cards">Ir para Cards</a>
      </div>

      {/* Edit/Create form */}
      {editing && (
        <div className="team-card" style={{ padding: 16, marginBottom: 16 }}>
          <h2 style={{ marginTop: 0 }}>{editing.id ? 'Editar' : 'Criar'} Clube</h2>
          <div style={{ display: 'grid', gap: 8 }}>
            <label>
              <div>Nome</div>
              <input type="text" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </label>
            <label>
              <div>Logo (URL)</div>
              <input type="url" value={editing.logoUrl} onChange={(e) => setEditing({ ...editing, logoUrl: e.target.value })} />
            </label>
            {editing.logoUrl ? (
              <img src={editing.logoUrl} alt="preview" style={{ width: 160, height: 160, objectFit: 'cover', borderRadius: 8 }} />
            ) : null}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="primary-btn" onClick={save}>Guardar</button>
            <button className="nav-btn" onClick={cancelEdit}>Cancelar</button>
          </div>
        </div>
      )}

      {/* List */}
      <div className="teams-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {items.map((it) => (
          <div key={it.id} className="team-card" style={{ padding: 12 }}>
            {it.logoUrl ? (
              <img src={it.logoUrl} alt={it.name} style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 8 }} loading="lazy" />
            ) : (
              <div style={{ width: '100%', height: 160, background: '#eee', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Sem logo</div>
            )}
            <h3 style={{ marginTop: 8 }}>{it.name}</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="primary-btn" onClick={() => startEdit(it)}>Editar</button>
              <button className="nav-btn" onClick={() => remove(it.id)}>Eliminar</button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 16, flexWrap: 'wrap' }}>
        <button className="nav-btn" onClick={() => { if (page > 1) { setPage(page - 1); load(page - 1, q); } }} disabled={page <= 1}>Anterior</button>
        <span>Página {page} de {Math.max(1, Math.ceil(total / pageSize))}</span>
        <button className="nav-btn" onClick={() => { const tp = Math.max(1, Math.ceil(total / pageSize)); if (page < tp) { setPage(page + 1); load(page + 1, q); } }} disabled={page >= Math.max(1, Math.ceil(total / pageSize))}>Seguinte</button>
        <span style={{ marginLeft: 'auto' }}>Por página:</span>
        <select value={pageSize} onChange={(e) => setPageSize(parseInt(e.target.value, 10))}>
          <option value={6}>6</option>
          <option value={12}>12</option>
          <option value={24}>24</option>
        </select>
        <span>{loading ? 'A carregar...' : `${total} clube(s)`}</span>
      </div>
    </main>
  );
}
