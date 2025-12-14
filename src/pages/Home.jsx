// pages/Home.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { albumsData } from '../data/albumsData';

const Home = () => {
  return (
    <>
      <header className="header">
        <div className="logo-container">
          <div className="logo">UCL</div>
          <div>
            <h1>Biblioteca de Cromos da Champions</h1>
            <p className="subtitle">Cadernetas dos últimos 3 anos</p>
          </div>
        </div>
      </header>

      <nav className="nav">
        <div className="nav-container">
          <Link to="/" className="nav-item active">Início</Link>
          <a href="#years" className="nav-item">Temporadas</a>
          <a href="#about" className="nav-item">Sobre</a>
        </div>
      </nav>

      <main className="container">
        <section className="intro">
          <h2>Bem-vindo à Biblioteca de Cromos da Champions League</h2>
          <p>Explore as cadernetas de cromos das últimas três temporadas da UEFA Champions League. 
             Clique em uma temporada para ver todas as equipas participantes.</p>
        </section>

        <section id="years" className="years-section">
          <h2>Temporadas Disponíveis</h2>
          <div className="years-grid">
            {Object.entries(albumsData).map(([year, data]) => (
              <Link to={`/year/${year}`} key={year} className="year-card">
                <div className="year-header">
                  <h3>{year}</h3>
                  <div className="trophy">🏆</div>
                </div>
                <div className="year-content">
                  <div className="champion-info">
                    <strong>Campeão:</strong> {data.winner}
                  </div>
                  <div className="final-info">
                    <strong>Final:</strong> {data.final}
                  </div>
                  <div className="teams-count">
                    {data.teams.length} equipas
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section id="about" className="about-section">
          <h2>Sobre a Coleção</h2>
          <div className="about-content">
            <p>
              Esta biblioteca digital contém réplicas das cadernetas de cromos oficiais 
              da UEFA Champions League das últimas três temporadas. Cada caderneta inclui:
            </p>
            <ul>
              <li>Todas as equipas participantes da fase de grupos</li>
              <li>Jogadores com diferentes níveis de raridade</li>
              <li>Informações detalhadas sobre cada jogador</li>
              <li>Estatísticas das temporadas</li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>© 2024 Biblioteca de Cromos da Champions League - Site não oficial para fins educacionais</p>
      </footer>
    </>
  );
};

export default Home;