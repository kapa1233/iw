import React, { useEffect, useMemo, useState } from 'react';

const API_BASE = (import.meta?.env?.VITE_API_BASE) || 'http://localhost:4000';

export default function Catalog() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize]);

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
      alert('Erro a carregar catálogo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1, q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageSize]);

  const onSubmitSearch = (e) => {
    e.preventDefault();
    setPage(1);
    load(1, q);
  };

  const goPage = (next) => {
    if (next < 1 || next > totalPages) return;
    setPage(next);
    load(next, q);
  };

  return (
    <main className="container" style={{ padding: '24px' }}>
      <h1>Catálogo</h1>
      <form onSubmit={onSubmitSearch} className="search-box" style={{ margin: '12px 0' }}>
        <input
          type="text"
          className="search-input"
          placeholder="Pesquisar por título ou descrição..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button className="primary-btn" type="submit" style={{ marginLeft: 8 }}>Pesquisar</button>
      </form>

      <div className="search-count" style={{ marginBottom: 12 }}>
        {loading ? 'A carregar...' : `${total} item(ns) encontrado(s)`}
      </div>

      <div className="teams-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
        {items.map((it) => (
          <div key={it.id} className="team-card" style={{ padding: 12 }}>
            {it.imageUrl ? (
              <img src={it.imageUrl} alt={it.title} style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 8 }} loading="lazy" />
            ) : (
              <div style={{ width: '100%', height: 160, background: '#eee', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Sem imagem</div>
            )}
            <h3 style={{ marginTop: 8 }}>{it.title}</h3>
            {it.description && <p style={{ color: '#555' }}>{it.description}</p>}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 16, flexWrap: 'wrap' }}>
        <button className="nav-btn" onClick={() => goPage(page - 1)} disabled={page <= 1}>Anterior</button>
        <span>Página {page} de {totalPages}</span>
        <button className="nav-btn" onClick={() => goPage(page + 1)} disabled={page >= totalPages}>Seguinte</button>
        <span style={{ marginLeft: 'auto' }}>Por página:</span>
        <select value={pageSize} onChange={(e) => setPageSize(parseInt(e.target.value, 10))}>
          <option value={6}>6</option>
          <option value={12}>12</option>
          <option value={24}>24</option>
        </select>
      </div>
    </main>
  );
}
