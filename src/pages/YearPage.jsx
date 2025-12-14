// pages/YearPage.jsx
import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { albumsData } from '../data/albumsData';

const YearPage = () => {
  const { yearId } = useParams();
  const [searchTerm, setSearchTerm] = useState('');
  const yearData = albumsData[yearId];

  if (!yearData) {
    return (
      <div className="error-page">
        <h2>Temporada não encontrada</h2>
        <Link to="/" className="back-button">Voltar ao Início</Link>
      </div>
    );
  }

  const filteredTeams = yearData.teams.filter(team =>
    team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.players.some(player =>
      player.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <>
      <header className="header">
        <div className="logo-container">
          <Link to="/" className="logo-link">
            <div className="logo">UCL</div>
          </Link>
          <div>
            <h1>{yearData.title}</h1>
            <p className="subtitle">Caderneta de Cromos - Temporada {yearId}</p>
          </div>
        </div>
      </header>

      <nav className="nav">
        <div className="nav-container">
          <Link to="/" className="nav-item">Início</Link>
          <Link to={`/year/${yearId}`} className="nav-item active">Temporada {yearId}</Link>
        </div>
      </nav>

      <main className="container">
        <section className="year-intro">
          <div className="champion-highlight">
            <div className="trophy-large">🏆</div>
            <div className="champion-details">
              <h3>Campeão da Temporada</h3>
              <h2>{yearData.winner}</h2>
              <p>Final: {yearData.final}</p>
            </div>
          </div>
        </section>

        <section className="search-section">
          <input
            type="text"
            placeholder="Buscar equipas, países ou jogadores..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <div className="search-stats">
            {filteredTeams.length} de {yearData.teams.length} equipas encontradas
          </div>
        </section>

        <section className="teams-section">
          <h2>Equipas Participantes</h2>
          <div className="teams-grid">
            {filteredTeams.map(team => (
              <Link 
                to={`/year/${yearId}/team/${team.id}`} 
                key={team.id} 
                className="team-card"
              >
                <div className="team-header">
                  <div className="team-flag">{team.country}</div>
                  <h3>{team.name}</h3>
                </div>
                <div className="team-stats">
                  <div className="stat">
                    <span className="stat-number">{team.players.length}</span>
                    <span className="stat-label">Jogadores</span>
                  </div>
                </div>
                <div className="team-players-preview">
                  {team.players.slice(0, 3).map(player => (
                    <span key={player.id} className="player-tag">
                      {player.name}
                    </span>
                  ))}
                  {team.players.length > 3 && (
                    <span className="player-tag more">+{team.players.length - 3}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>© 2024 Biblioteca de Cromos da Champions League - Temporada {yearId}</p>
      </footer>
    </>
  );
};

export default YearPage;