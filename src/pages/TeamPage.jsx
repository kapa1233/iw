// pages/TeamPage.jsx
import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { albumsData } from '../data/albumsData';

const TeamPage = () => {
  const { yearId, teamId } = useParams();
  const yearData = albumsData[yearId];
  
  if (!yearData) {
    return (
      <div className="error-page">
        <h2>Temporada não encontrada</h2>
        <Link to="/" className="back-button">Voltar ao Início</Link>
      </div>
    );
  }

  const team = yearData.teams.find(t => t.id === parseInt(teamId));

  if (!team) {
    return (
      <div className="error-page">
        <h2>Equipa não encontrada</h2>
        <Link to={`/year/${yearId}`} className="back-button">Voltar à Temporada</Link>
      </div>
    );
  }

  const playersByPosition = {
    'Goleiro': team.players.filter(p => p.position === 'Goleiro'),
    'Defensor': team.players.filter(p => p.position === 'Defensor'),
    'Meio-campista': team.players.filter(p => p.position === 'Meio-campista'),
    'Atacante': team.players.filter(p => p.position === 'Atacante')
  };

  return (
    <>
      <header className="header">
        <div className="logo-container">
          <Link to="/" className="logo-link">
            <div className="logo">UCL</div>
          </Link>
          <div>
            <h1>{team.name}</h1>
            <p className="subtitle">
              {yearData.title}
            </p>
          </div>
        </div>
      </header>

      <nav className="nav">
        <div className="nav-container">
          <Link to="/" className="nav-item">Início</Link>
          <Link to={`/year/${yearId}`} className="nav-item">Temporada {yearId}</Link>
          <Link to={`/year/${yearId}/team/${teamId}`} className="nav-item active">
            {team.name}
          </Link>
        </div>
      </nav>

      <main className="container">
        <section className="team-header-section">
          <div className="team-banner">
            <div className="team-info">
              <div className="country-flag">{team.country}</div>
              <h2>{team.name}</h2>
              <p className="team-stats-overview">
                {team.players.length} jogadores
              </p>
            </div>
            <div className="team-actions">
              <Link to={`/year/${yearId}`} className="back-button">
                ← Voltar à Temporada
              </Link>
            </div>
          </div>
        </section>

        <section className="players-section">
          <h2>Plantel Completo</h2>
          
          {Object.entries(playersByPosition).map(([position, players]) => (
            players.length > 0 && (
              <div key={position} className="position-group">
                <h3 className="position-title">{position}s ({players.length})</h3>
                <div className="players-grid">
                  {players.map(player => (
                    <div key={player.id} className={`player-card`}>
                      <div className="player-image">
                        <div className="player-number">{player.id}</div>
                      </div>
                      <div className="player-info">
                        <h4>{player.name}</h4>
                        <p className="player-position">{player.position}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          ))}
        </section>

        <section className="team-stats-section">
          <h2>Estatísticas da Equipa</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Distribuição por Posição</h3>
              <div className="position-stats">
                {Object.entries(playersByPosition).map(([position, players]) => (
                  players.length > 0 && (
                    <div key={position} className="position-stat">
                      <span className="position-name">{position}</span>
                      <span className="position-count">{players.length}</span>
                    </div>
                  )
                ))}
              </div>
            </div>
            <div className="stat-card">
              <h3>Distribuição por Raridade</h3>
              <div className="rarity-stats">
                <div className="rarity-stat">
                  <span className="rarity-name comum">Comum</span>
                  <span className="rarity-count">
                    {team.players.filter(p => p.rarity === 'Comum').length}
                  </span>
                </div>
                <div className="rarity-stat">
                  <span className="rarity-name raro">Raro</span>
                  <span className="rarity-count">
                    {team.players.filter(p => p.rarity === 'Raro').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>© 2024 Biblioteca de Cromos da Champions League - {team.name} ({yearId})</p>
      </footer>
    </>
  );
};

export default TeamPage;