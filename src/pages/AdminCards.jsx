import React, { useEffect, useMemo, useState } from 'react';
import { albumsData, ACTIVE_YEAR } from '../App.jsx';

const API_BASE = (import.meta?.env?.VITE_API_BASE) || 'http://localhost:4000';

function getToken() {
  try { return localStorage.getItem('authToken') || ''; } catch { return ''; }
}

export default function AdminCards() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null); // null | {id?, title, description, imageUrl, clubId, stickerId, position}
  const [clubs, setClubs] = useState([]);
  const [clubsLoading, setClubsLoading] = useState(false);
  // Lista de clubes: APENAS as 36 equipas originais do álbum (a partir do App.jsx)
  // Cada clube tem seu ID do App.jsx que será usado para mapear no backend
  const combinedClubOptions = useMemo(() => {
    const staticTeams = (albumsData?.[ACTIVE_YEAR]?.teams || [])
      .map(t => ({ 
        id: t?.clubId || t?.id || null, 
        name: t?.name || '',
        appId: t?.clubId || t?.id || null // ID do App.jsx
      }))
      .filter(t => t.name);
    return staticTeams.sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const token = getToken();
  const isAuthed = !!token;

  const headers = (isJson = true) => ({
    ...(isJson ? { 'Content-Type': 'application/json' } : {}),
    'Authorization': `Bearer ${token}`,
  });

  const load = async (p = page, query = q) => {
    setLoading(true);
    try {
      const url = new URL(`${API_BASE}/cards`);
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
      alert('Erro a carregar items.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1, q); /* eslint-disable-next-line */ }, [pageSize]);

  // Carregar clubes para a listbox
  const loadClubs = async () => {
    setClubsLoading(true);
    try {
      const url = new URL(`${API_BASE}/clubs`);
      url.searchParams.set('page', '1');
      url.searchParams.set('pageSize', '200');
      const res = await fetch(url.toString());
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Falha ao carregar clubes');
      setClubs(Array.isArray(data.items) ? data.items : []);
    } catch (e) {
      console.error(e);
    } finally {
      setClubsLoading(false);
    }
  };

  useEffect(() => { loadClubs(); }, []);

  // Recarregar lista de clubes automaticamente quando houver alterações no backoffice
  useEffect(() => {
    const onFocus = () => { loadClubs(); };
    const onVisibility = () => { try { if (document.visibilityState === 'visible') loadClubs(); } catch {} };
    const onStorage = (e) => { try { if (e.key === 'clubsDirty') loadClubs(); } catch {} };
    const onCustom = () => { loadClubs(); };

    try { window.addEventListener('focus', onFocus); } catch {}
    try { document.addEventListener('visibilitychange', onVisibility); } catch {}
    try { window.addEventListener('storage', onStorage); } catch {}
    try { window.addEventListener('clubs-dirty', onCustom); } catch {}

    return () => {
      try { window.removeEventListener('focus', onFocus); } catch {}
      try { document.removeEventListener('visibilitychange', onVisibility); } catch {}
      try { window.removeEventListener('storage', onStorage); } catch {}
      try { window.removeEventListener('clubs-dirty', onCustom); } catch {}
    };
  }, []);

  const startCreate = () => setEditing({ title: '', description: '', imageUrl: '', clubId: '', stickerId: '', position: '' });
  const startEdit = (it) => setEditing({ id: it.id, title: it.title || '', description: it.description || '', imageUrl: it.imageUrl || '', clubId: it.clubId ?? '', stickerId: it.stickerId ?? '', position: it.position ?? '' });
  const cancelEdit = () => setEditing(null);

  // normaliza nomes para comparação robusta (sem acentos, espaços múltiplos, case-insensitive)
  const normalizeName = (str) => {
    try {
      return String(str || '')
        .normalize('NFD')
        .replace(/\p{Diacritic}+/gu, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    } catch {
      return String(str || '').toLowerCase().trim();
    }
  };

  const save = async () => {
    if (!isAuthed) { alert('Faça login para gerir o backoffice.'); return; }
    const payload = {
      title: editing.title?.trim(),
      description: editing.description || '',
      imageUrl: editing.imageUrl || '',
      // clubId será resolvido mais abaixo (pode vir como nome)
      clubId: undefined,
      stickerId: editing.stickerId ? parseInt(editing.stickerId, 10) : undefined,
      position: editing.position || ''
    };
    if (!payload.title) { alert('Título é obrigatório.'); return; }
    // Resolver clubId: pode ser um número (ID de clube existente) ou um nome (equipa estática)
    let selectedClubId = undefined;
    const rawClub = editing.clubId;
    if (rawClub == null || rawClub === '') {
      alert('Selecione um clube.');
      return;
    }

    const parsed = parseInt(rawClub, 10);
    if (!Number.isNaN(parsed)) {
      // Se é um número, pode ser um ID do backend ou do App.jsx
      // Verificar se é um ID do App.jsx primeiro
      const appClub = combinedClubOptions.find(c => c.appId === parsed);
      if (appClub) {
        // É um clube do App.jsx - encontrar no backend
        const clubName = appClub.name;
        const normWanted = normalizeName(clubName);
        try {
          const searchUrl = new URL(`${API_BASE}/clubs`);
          searchUrl.searchParams.set('page', '1');
          searchUrl.searchParams.set('pageSize', '500');
          const checkRes = await fetch(searchUrl.toString());
          const checkData = await checkRes.json().catch(() => ({}));
          const allClubs = Array.isArray(checkData?.items) ? checkData.items : [];
          let found = allClubs.find(c => normalizeName(c.name) === normWanted);
          
          if (!found) {
            const wantedWords = normWanted.split(/\s+/).filter(w => w.length > 2);
            if (wantedWords.length > 0) {
              found = allClubs.find(c => {
                const normClub = normalizeName(c?.name);
                return wantedWords.some(w => normClub.includes(w)) || 
                       normClub.split(/\s+/).some(w => normWanted.includes(w));
              });
            }
          }
          
          if (found) {
            selectedClubId = found.id;
          } else {
            alert(`Clube "${clubName}" não encontrado no backend. Por favor, crie o clube manualmente no backoffice primeiro.`);
            return;
          }
        } catch (e) {
          console.error(e);
          alert('Erro ao procurar clube no backend.');
          return;
        }
      } else {
        // É um ID do backend diretamente (pode ser de um clube criado manualmente)
        selectedClubId = parsed;
      }
    } else {
      // Trata como nome: tentar corresponder a um clube do App.jsx
      const clubName = String(rawClub).trim();
      if (!clubName) { alert('Selecione um clube.'); return; }
      
      // Procurar no App.jsx primeiro
      const appClub = combinedClubOptions.find(c => normalizeName(c.name) === normalizeName(clubName));
      if (!appClub) {
        alert(`Clube "${clubName}" não é um clube válido do App.jsx. Apenas clubes do código base podem ser usados.`);
        return;
      }
      
      // Encontrar o clube no backend
      const normWanted = normalizeName(clubName);
      try {
        const searchUrl = new URL(`${API_BASE}/clubs`);
        searchUrl.searchParams.set('page', '1');
        searchUrl.searchParams.set('pageSize', '500');
        const checkRes = await fetch(searchUrl.toString());
        const checkData = await checkRes.json().catch(() => ({}));
        const allClubs = Array.isArray(checkData?.items) ? checkData.items : [];
        let found = allClubs.find(c => normalizeName(c.name) === normWanted);
        
        if (!found) {
          const wantedWords = normWanted.split(/\s+/).filter(w => w.length > 2);
          if (wantedWords.length > 0) {
            found = allClubs.find(c => {
              const normClub = normalizeName(c?.name);
              return wantedWords.some(w => normClub.includes(w)) || 
                     normClub.split(/\s+/).some(w => normWanted.includes(w));
            });
          }
        }
        
        if (found) {
          selectedClubId = found.id;
        } else {
          alert(`Clube "${clubName}" não encontrado no backend. Por favor, crie o clube manualmente no backoffice primeiro.`);
          return;
        }
      } catch (e) {
        console.error(e);
        alert('Erro ao procurar clube no backend.');
        return;
      }
    }

    payload.clubId = selectedClubId;
    if (!payload.clubId || Number.isNaN(payload.clubId)) { alert('Selecione um clube.'); return; }
    if (!payload.stickerId || Number.isNaN(payload.stickerId)) { alert('Indique o ID do sticker.'); return; }
    if (!payload.position) { alert('Selecione a posição.'); return; }
    try {
      const isUpdate = !!editing.id;
      const url = isUpdate ? `${API_BASE}/cards/${editing.id}` : `${API_BASE}/cards`;
      const method = isUpdate ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: headers(true), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Falha ao guardar');
      cancelEdit();
      load(1, q);
      try {
        // sinal opcional para páginas que queiram recarregar cards/clubs
        window.dispatchEvent(new Event('cards-dirty'));
      } catch {}
    } catch (e) {
      console.error(e);
      alert('Erro ao guardar.');
    }
  };

  const remove = async (id) => {
    if (!isAuthed) { alert('Faça login para gerir o backoffice.'); return; }
    if (!confirm('Tem a certeza que deseja eliminar este item?')) return;
    try {
      const res = await fetch(`${API_BASE}/cards/${id}`, { method: 'DELETE', headers: headers(false) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Falha ao eliminar');
      load(page, q);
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
      <h1>Backoffice - Cards</h1>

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
      </div>

      {/* Edit/Create form */}
      {editing && (
        <div className="team-card" style={{ padding: 16, marginBottom: 16 }}>
          <h2 style={{ marginTop: 0 }}>{editing.id ? 'Editar' : 'Criar'} Card</h2>
          <div style={{ display: 'grid', gap: 8 }}>
            <label>
              <div>Título</div>
              <input type="text" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </label>
            <label>
              <div>Descrição</div>
              <textarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </label>
            <label>
              <div>Imagem (URL)</div>
              <input type="url" value={editing.imageUrl} onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })} />
            </label>
            <label>
              <div>Clube (apenas clubes do App.jsx)</div>
              <select value={editing.clubId} onChange={(e) => setEditing({ ...editing, clubId: e.target.value })}>
                <option value="">— selecione —</option>
                {combinedClubOptions.map(opt => (
                  <option key={opt.appId != null ? `appid-${opt.appId}` : `name-${opt.name}`} value={opt.appId != null ? String(opt.appId) : opt.name}>
                    {opt.name} {opt.appId ? `(ID: ${opt.appId})` : ''}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <div>ID do Sticker</div>
              <input type="number" value={editing.stickerId} onChange={(e) => setEditing({ ...editing, stickerId: e.target.value })} />
            </label>
            <label>
              <div>Posição</div>
              <select value={editing.position} onChange={(e) => setEditing({ ...editing, position: e.target.value })}>
                <option value="">— selecione —</option>
                <option value="0">Clube/Emblema</option>
                <option value="GOL">GOL</option>
                <option value="DEF">DEF</option>
                <option value="MC">MC</option>
                <option value="ATA">ATA</option>
              </select>
            </label>
            {editing.imageUrl ? (
              <img src={editing.imageUrl} alt="preview" style={{ width: 240, height: 160, objectFit: 'cover', borderRadius: 8 }} />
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
            {it.imageUrl ? (
              <img src={it.imageUrl} alt={it.title} style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 8 }} loading="lazy" />
            ) : (
              <div style={{ width: '100%', height: 160, background: '#eee', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Sem imagem</div>
            )}
            <h3 style={{ marginTop: 8 }}>{it.title}</h3>
            {it.description && <p style={{ color: '#555' }}>{it.description}</p>}
            <div style={{ color: '#555', fontSize: 14, display: 'grid', gap: 4 }}>
              {it.stickerId != null && <div><strong>Sticker ID:</strong> {it.stickerId}</div>}
              {it.position && <div><strong>Posição:</strong> {it.position}</div>}
              {it.clubId != null && (
                <div><strong>Clube:</strong> {clubs.find(c => c.id === it.clubId)?.name || `#${it.clubId}`}</div>
              )}
            </div>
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
        <span>{loading ? 'A carregar...' : `${total} item(ns)`}</span>
      </div>
    </main>
  );
}
