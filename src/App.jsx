import React, { useState, useRef } from 'react';
import './App.css';

// Temporada ativa a ser exibida na interface
export const ACTIVE_YEAR = '2024-25';

// Backend API base (para carregar clubes criados no backoffice)
const API_BASE = (import.meta?.env?.VITE_API_BASE) || 'http://localhost:4000';

// Traduções simples (PT/EN)
const TRANSLATIONS = {
    pt: {
        app: {
            title: 'Minha Caderneta',
            subtitle: 'Champions League {year}',
            copyright: '© 2024 Biblioteca de Cromos da Champions'
        },
        nav: {
            home: 'Início',
            account: 'Conta'
        },
        home: {
            heroTitle: 'O Teu Álbum Digital',
            season: 'Temporada {year}',
            progress: 'Progresso da Caderneta',
            searchPlaceholder: 'Buscar equipas ou jogadores...',
            emptyResults: 'Nenhuma equipa encontrada com "{query}".',
            completeStar: '★ Completo',
            stickers: 'cromos'
        },
        team: {
            youHave: 'Tens {have} de {total} cromos',
            back: 'Voltar',
            clickHint: 'Clique nos cartões para colar/remover da coleção',
            emblem: 'Emblema',
            card: 'Carta',
            inCollection: '✓ Na Coleção',
            missing: 'Em Falta'
        },
        auth: {
            loginTab: 'Login',
            registerTab: 'Registar',
            email: 'Email',
            password: 'Palavra‑passe',
            confirmPassword: 'Confirmar palavra‑passe',
            username: 'Nome de utilizador',
            login: 'Entrar',
            create: 'Criar conta',
            backHome: 'Voltar ao início',
            fillEmailPass: 'Preencha email e palavra-passe.',
            fillAll: 'Preencha todos os campos.',
            passMismatch: 'As palavras-passe não coincidem.',
            loginOk: 'Login efetuado.',
            registerOk: 'Registo efetuado (demo).'
        },
        settings: {
            title: 'Definições da Conta',
            profile: 'Perfil',
            username: 'Nome de utilizador',
            email: 'Email',
            prefs: 'Preferências',
            theme: 'Tema',
            theme_system: 'Sistema',
            theme_light: 'Claro',
            theme_dark: 'Escuro',
            language: 'Idioma',
            lang_pt: 'Português',
            lang_en: 'English',
            favTeam: 'Equipa preferida',
            none: '— Nenhuma —',
            collection: 'Coleção',
            export: 'Exportar JSON',
            import: 'Importar JSON',
            clear: 'Limpar coleção',
            session: 'Sessão',
            logout: 'Terminar sessão',
            backHome: 'Voltar ao início',
            confirmLogout: 'Terminar sessão?',
            exportError: 'Não foi possível exportar a coleção.',
            importPrompt: 'Cole aqui o JSON da sua coleção (lista de IDs).',
            importOk: 'Coleção importada com sucesso!',
            importInvalid: 'JSON inválido. Tente novamente.',
            clearConfirm: 'Tem a certeza que deseja limpar a coleção? Esta ação é irreversível.'
        },
        positions: {
            '0': 'CLUBE',
            'Emblema': 'CLUBE',
            'GOL': 'GOL',
            'DEF': 'DEF',
            'MC': 'MC',
            'ATA': 'ATA'
        }
    },
    en: {
        app: {
            title: 'My Sticker Album',
            subtitle: 'Champions League {year}',
            copyright: '© 2024 Champions Stickers Library'
        },
        nav: {
            home: 'Home',
            account: 'Account'
        },
        home: {
            heroTitle: 'Your Digital Album',
            season: 'Season {year}',
            progress: 'Album Progress',
            searchPlaceholder: 'Search teams or players...',
            emptyResults: 'No teams found for "{query}".',
            completeStar: '★ Complete',
            stickers: 'stickers'
        },
        team: {
            youHave: 'You have {have} of {total} stickers',
            back: 'Back',
            clickHint: 'Click the cards to add/remove from your collection',
            emblem: 'Badge',
            card: 'Card',
            inCollection: '✓ In Collection',
            missing: 'Missing'
        },
        auth: {
            loginTab: 'Login',
            registerTab: 'Register',
            email: 'Email',
            password: 'Password',
            confirmPassword: 'Confirm password',
            username: 'Username',
            login: 'Sign in',
            create: 'Create account',
            backHome: 'Back to home',
            fillEmailPass: 'Fill email and password.',
            fillAll: 'Fill all fields.',
            passMismatch: 'Passwords do not match.',
            loginOk: 'Logged in.',
            registerOk: 'Registration completed (demo).'
        },
        settings: {
            title: 'Account Settings',
            profile: 'Profile',
            username: 'Username',
            email: 'Email',
            prefs: 'Preferences',
            theme: 'Theme',
            theme_system: 'System',
            theme_light: 'Light',
            theme_dark: 'Dark',
            language: 'Language',
            lang_pt: 'Portuguese',
            lang_en: 'English',
            favTeam: 'Favorite team',
            none: '— None —',
            collection: 'Collection',
            export: 'Export JSON',
            import: 'Import JSON',
            clear: 'Clear collection',
            session: 'Session',
            logout: 'Log out',
            backHome: 'Back to home',
            confirmLogout: 'Log out?',
            exportError: 'Could not export the collection.',
            importPrompt: 'Paste here your collection JSON (list of IDs).',
            importOk: 'Collection imported successfully!',
            importInvalid: 'Invalid JSON. Please try again.',
            clearConfirm: 'Are you sure you want to clear the collection? This action is irreversible.'
        },
        positions: {
            '0': 'CLUB',
            'Emblema': 'CLUB',
            'GOL': 'GK',
            'DEF': 'DEF',
            'MC': 'MID',
            'ATA': 'FWD'
        }
    }
};

// Emblema padrão (fallback) como data URI SVG simples
const DEFAULT_EMBLEM =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="16" fill="#e2e8f0"/>
      <g fill="#94a3b8" font-family="Arial,Helvetica,sans-serif" font-size="12" text-anchor="middle">
        <text x="60" y="62">Emblema</text>
        <text x="60" y="80">indisponível</text>
      </g>
    </svg>`
    );

// Imagem padrão para jogador (face/carta) como data URI SVG
const DEFAULT_PLAYER_IMAGE =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 220">
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#e2e8f0"/>
          <stop offset="1" stop-color="#cbd5e1"/>
        </linearGradient>
      </defs>
      <rect width="160" height="220" rx="12" fill="url(#g)"/>
      <g fill="#475569" font-family="Arial,Helvetica,sans-serif" font-size="14" text-anchor="middle">
        <text x="80" y="110">Imagem</text>
        <text x="80" y="130">indisponível</text>
      </g>
    </svg>`
    );

// Aliases para normalizar nomes de equipas a uma forma canónica
const TEAM_ALIASES = {
    'Atlético de Madrid': 'Atletico Madrid',
    'Atletico de Madrid': 'Atletico Madrid',
    'Barcelona': 'FC Barcelona',
    'Bayern de Munique': 'FC Bayern Munich',
    'Bolonha': 'Bologna',
    'Club Brugge': 'Club Brugge',
    'Crvena Zvezda (Estrela Vermelha)': 'Red Star Belgrade',
    'GNK Dinamo': 'Dinamo Zagreb',
    'Inter de Milão': 'Inter Milan',
    'Leipzig': 'RB Leipzig',
    'Leverkusen': 'Bayer Leverkusen',
    'Mónaco': 'AS Monaco',
    'Man City (Manchester City)': 'Manchester City',
    'PSV Eindhoven': 'PSV Eindhoven',
    'Paris Saint-Germain': 'Paris Saint-Germain',
    'Salzburg': 'Red Bull Salzburg',
    'Slavia Praga': 'Slavia Prague',
    'Sparta Praga': 'Sparta Prague',
    'Sporting CP': 'Sporting CP',
    'Sturm Graz': 'Sturm Graz',
    'Union SG (Union Saint-Gilloise)': 'Union Saint-Gilloise'
};

// Candidatos de URLs por equipa (tentaremos por ordem até uma carregar)
const EMBLEM_CANDIDATES = {

    'AC Milan': [
        'https://upload.wikimedia.org/wikipedia/commons/d/d0/Logo_of_AC_Milan.svg'
    ],
    'Arsenal': [
        'https://upload.wikimedia.org/wikipedia/en/5/53/Arsenal_FC.svg'
    ],
    'AS Monaco': [
        'https://upload.wikimedia.org/wikipedia/pt/6/6f/ASMonacoFC2021.png'
    ],
    'Aston Villa': [
        'https://upload.wikimedia.org/wikipedia/pt/2/29/Aston_Villa_FC_2024_logo.png  '
    ],
    'Atletico Madrid': [
        'https://upload.wikimedia.org/wikipedia/pt/thumb/c/c1/Atletico_Madrid_logo.svg/567px-Atletico_Madrid_logo.svg.png?20100911155031'
    ],
    'Atalanta': [
        'https://upload.wikimedia.org/wikipedia/en/6/66/AtalantaBC.svg'
    ],
    'FC Barcelona': [
        'https://upload.wikimedia.org/wikipedia/en/4/47/FC_Barcelona_%28crest%29.svg'
    ],
    'FC Bayern Munich': [
        'https://upload.wikimedia.org/wikipedia/commons/8/8d/FC_Bayern_M%C3%BCnchen_logo_%282024%29.svg'
    ],
    'Benfica': [
        'https://upload.wikimedia.org/wikipedia/en/a/a2/SL_Benfica_logo.svg'
    ],
    'Bologna': [
        'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Bologna_F.C._1909_logo.svg/244px-Bologna_F.C._1909_logo.svg.png'
    ],
    'Borussia Dortmund': [
        'https://upload.wikimedia.org/wikipedia/commons/6/67/Borussia_Dortmund_logo.svg'
    ],
    'Brest': [
        'https://upload.wikimedia.org/wikipedia/pt/4/4e/SB29_logo.png'
    ],
    'Club Brugge': [
        'https://upload.wikimedia.org/wikipedia/pt/c/cc/Club_Brugge_KV_Logo.png'
    ],
    'Celtic': [
        'https://upload.wikimedia.org/wikipedia/en/7/71/Celtic_FC_crest.svg'
    ],
    'Red Star Belgrade': [
        'https://upload.wikimedia.org/wikipedia/en/c/c2/Red_Star_Belgrade_crest.svg'
    ],
    'Feyenoord': [
        'https://upload.wikimedia.org/wikipedia/commons/f/f9/Feyenoord_logo_since_2024.svg'
    ],
    'Girona': [
        'https://upload.wikimedia.org/wikipedia/pt/5/5d/Girona_FC.png'
    ],
    'Dinamo Zagreb': [
        'https://upload.wikimedia.org/wikipedia/pt/7/73/Dinamo_Zagreb_logo.png'
    ],
    'Inter Milan': [
        'https://upload.wikimedia.org/wikipedia/commons/0/05/FC_Internazionale_Milano_2021.svg'
    ],
    'Juventus': [
        'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg/500px-Juventus_FC_-_logo_black_%28Italy%2C_2020%29.svg.png'
    ],
    'RB Leipzig': [
        'https://upload.wikimedia.org/wikipedia/en/0/04/RB_Leipzig_2014_logo.svg'
    ],
    'Bayer Leverkusen': [
        'https://upload.wikimedia.org/wikipedia/en/5/59/Bayer_04_Leverkusen_logo.svg'
    ],
    'Lille': [
        'https://upload.wikimedia.org/wikipedia/pt/7/74/Lille_osc.png'
    ],
    'Liverpool': [
        'https://upload.wikimedia.org/wikipedia/en/0/0c/Liverpool_FC.svg'
    ],
    'Manchester City': [
        'https://upload.wikimedia.org/wikipedia/en/e/eb/Manchester_City_FC_badge.svg'
    ],

    'Napoli': [
        'https://upload.wikimedia.org/wikipedia/commons/2/2d/SSC_Neapel.svg',
        'https://upload.wikimedia.org/wikipedia/en/2/27/SSC_Napoli.svg'
    ],
    'Newcastle United': [
        'https://upload.wikimedia.org/wikipedia/en/5/56/Newcastle_United_Logo.svg'
    ],
    'Paris Saint-Germain': [
        'https://upload.wikimedia.org/wikipedia/en/a/a7/Paris_Saint-Germain_F.C..svg',
        'https://upload.wikimedia.org/wikipedia/en/3/3b/Paris_Saint-Germain_logo.svg'
    ],
    'PSV Eindhoven': [
        'https://upload.wikimedia.org/wikipedia/en/0/05/PSV_Eindhoven.svg'
    ],
    'Qarabag FK': [
        'https://upload.qarabagh.com/templates/garabagh/assets/img/logo/qarabagh.png'
    ],
    'Real Madrid': [
        'https://upload.wikimedia.org/wikipedia/en/5/56/Real_Madrid_CF.svg'
    ],
    'Red Bull Salzburg': [
        'https://upload.wikimedia.org/wikipedia/en/7/77/FC_Red_Bull_Salzburg_logo.svg',
        'https://upload.wikimedia.org/wikipedia/en/5/5f/FC_Red_Bull_Salzburg_Logo.svg'
    ],
    'Shakhtar Donetsk': [
        'https://upload.wikimedia.org/wikipedia/pt/2/20/FC_Shakhtar_Donetsk.png'
    ],

    'Sparta Prague': [
        'https://upload.wikimedia.org/wikipedia/commons/d/dd/AC-Sparta-LOGO2021.svg',

    ],
    'Sporting CP': [
        'https://upload.wikimedia.org/wikipedia/commons/7/76/Sporting_logo.png'
    ],
    'Sturm Graz': [
        'https://upload.wikimedia.org/wikipedia/pt/8/88/SK_Sturm_Graz.png'
    ],
    'Stuttgart': [
        'https://upload.wikimedia.org/wikipedia/commons/e/eb/VfB_Stuttgart_1893_Logo.svg'
    ],
    'Tottenham Hotspur': [
        'https://upload.wikimedia.org/wikipedia/en/b/b4/Tottenham_Hotspur.svg'
    ],
    'Union Saint-Gilloise': [
        'https://upload.wikimedia.org/wikipedia/en/0/02/Royale_Union_Saint-Gilloise_logo.png'
    ],
    'Young Boys': [
        'https://upload.wikimedia.org/wikipedia/pt/b/bc/BSC_Young_Boys_logo.png'
    ],
    'Slovan Bratislava': [
        'https://upload.wikimedia.org/wikipedia/commons/0/01/SK_Slovan_Bratislava_logo.svg'
    ]
};

// Normaliza o nome da equipa para chave canónica
const toCanonicalTeamName = (name) => {
    const trimmed = name.replace(/\s+/g, ' ').trim();
    if (TEAM_ALIASES[trimmed]) return TEAM_ALIASES[trimmed];
    return trimmed;
};

// Componente de imagem que tenta múltiplas fontes até carregar
const EmblemImage = ({ teamName, alt }) => {
    const canonical = toCanonicalTeamName(teamName);
    const sources = EMBLEM_CANDIDATES[canonical] || EMBLEM_CANDIDATES[teamName] || [];
    const [idx, setIdx] = React.useState(0);
    const src = sources[idx] || DEFAULT_EMBLEM;

    return (
        <img
            src={src}
            alt={alt || `Emblema de ${teamName}`}
            loading="lazy"
            onError={(e) => {
                if (idx + 1 < sources.length) {
                    setIdx(idx + 1);
                } else {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_EMBLEM;
                }
            }}
            style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                display: 'block'
            }}
        />
    );
};

// Componente genérico de imagem de jogador com fallback
const PlayerImage = ({ src, alt }) => {
    const [failed, setFailed] = React.useState(false);
    const safeSrc = failed || !src ? DEFAULT_PLAYER_IMAGE : src;
    return (
        <img
            src={safeSrc}
            alt={alt}
            loading="lazy"
            onError={() => setFailed(true)}
            className="media-img"
        />
    );
};

export const albumsData = {
    '2024-25': {
        title: 'UEFA Champions League 2024-25',
        winner: '—',
        final: '—',
        teams: [
            // 1. Milan
            { id: 1000,  name: 'AC Milan', players: [
                    { id: 16, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0028_c7bfb290-6639-4195-ad21-ad913b195d6f.jpg?v=1739036975&width=1296' },
                    { id: 17, name: 'MIKE MAIGNAN', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0029_ce60b71f-6b29-48a9-ad5d-c88cda8a6aca.jpg?v=1739036994&width=1296' },
                    { id: 18, name: 'THEO HERNÁNDEZ', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0030_86b7ac30-7c48-4eba-94f6-38a9dc56d234.jpg?v=1739036994&width=1296' },
                    { id: 19, name: 'FIKAYO TOMORI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0031_845bf054-b878-409a-8b79-3b431a040eca.jpg?v=1739036994&width=1296' },
                    { id: 20, name: 'MALICK THIAW', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0032_eb519a58-2f32-4b9d-ba6f-3ec969c89d88.jpg?v=1739036994&width=1296' },
                    { id: 21, name: 'DAVIDE CALABRIA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0033_e836fca5-2d05-4508-9573-88867dd80049.jpg?v=1739036995&width=1296' },
                    { id: 22, name: 'TIJJANI REIJNDERS', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0034_4850dd3e-270b-435c-a0f8-de14c91b0e58.jpg?v=1739036994&width=1296' },
                    { id: 23, name: 'RUBEN LOFTUS-CHEEK', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0035_0802b00e-a650-4ffc-a420-01e1ab61087c.jpg?v=1739036994&width=1296' },
                    { id: 24, name: 'YOUSSOUF FOFANA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0036_b205b169-d5b7-4322-bc10-30b12c937a85.jpg?v=1739036994&width=1296' },
                    { id: 25, name: 'CHRISTIAN PULISIC', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0037_77e1ef1c-9cd3-42cb-ac01-e0d5065c9a51.jpg?v=1739036994&width=1296' },
                    { id: 26, name: 'RAFAEL LEÃO', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0038_8d5a2f57-7f32-4b90-a30f-28769c2f1d17.jpg?v=1739036994&width=1296' },
                    { id: 27, name: 'ÁLVARO MORATA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0039_83d7955f-5ae9-43a0-8019-a09c828f71ca.jpg?v=1739036994&width=1296' }
                ] },
            // 2. Arsenal
            { id: 1001,  name: 'Arsenal', players: [
                    // IDs seguem a numeração da coleção fornecida; 40 é o escudo (não incluído como jogador)
                    // Para cada jogador, suportamos opcionalmente faceUrl e cardUrl
                    { id: 40, name: 'Arsenal', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0040_f0428526-38bc-40d0-a967-e56052060e5f.jpg?v=1739037420' },
                    { id: 41, name: 'MARTIN ODEGAARD', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0041_1cde2faa-80c8-472f-81f4-9c9263297432.jpg?v=1739037420' },
                    { id: 42, name: 'DAVID RAYA', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0042_135c976e-26f4-4612-899d-0ba84b081ca9.jpg?v=1739037420' },
                    { id: 43, name: 'WILLIAM SALIBA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0043_eda1369f-a3d9-44d8-9682-503f21f1d337.jpg?v=1739037420' },
                    { id: 44, name: 'GABRIEL', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0044_ddaebca5-133e-498b-b664-5a78eeb5b677.jpg?v=1739037420&width=1296' },
                    { id: 45, name: 'BEN WHITE', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0045_b0bdf2c1-f4fa-4b01-9f88-7bf7d85d9f2e.jpg?v=1739037420&width=1296' },
                    { id: 46, name: 'RICCARDO CALAFIORI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0046_f5f17a8f-c24d-485f-b4b6-a6f6bd081c1a.jpg?v=1739037420&width=1296' },
                    { id: 47, name: 'DECLAN RICE', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0047_77dc2d8b-06a0-4b65-9e6f-b0e85e4a174f.jpg?v=1739037421&width=1296' },
                    { id: 48, name: 'KAI HAVERTZ', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0048_85a2a426-0ee0-4d45-ae9a-0ee2bbdde33b.jpg?v=1739037421&width=1296' },
                    { id: 49, name: 'BUKAYO SAKA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0049_db278cf0-6b6d-44dc-9a4c-72a6afebb34c.jpg?v=1739037420&width=1296' },
                    { id: 50, name: 'GABRIEL MARTINELLI', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0050_0d43aca7-2b48-4a16-aedc-c7d9f1cac0d7.jpg?v=1739037420&width=1296' },
                    { id: 51, name: 'RAHEEM STERLING', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0051_fc10e4d3-daa1-4776-8f72-872def9b6446.jpg?v=1739037420&width=1296' }
                ] },
            // 3. Monaco
            { id: 24,  name: 'Mónaco', players: [
                    { id: 52, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0052_4a751f17-ce16-41db-afb1-382b002113cd.jpg?v=1739037730&width=1296' },
                    { id: 53, name: 'DENIS ZAKARIA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0053_9785edfb-9ce6-4ed9-ae33-bf60afe1787e.jpg?v=1739037730&width=1296' },
                    { id: 54, name: 'RADOSLAW MAJECKI', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0054_2296dae3-5aa1-4963-9c95-92f6feed6e3f.jpg?v=1739037729&width=1296' },
                    { id: 55, name: 'VANDERSON', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0055_41538dea-3b73-4539-9f59-716754267327.jpg?v=1739037730&width=1296' },
                    { id: 56, name: 'THILO KEHRER', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0056_caa4b2c9-5ad6-4a2f-9917-c1a3e630a339.jpg?v=1739037729&width=1296' },
                    { id: 57, name: 'MOHAMED SALISU', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0057_2865e789-cf9c-4687-a531-ea24dcf385a9.jpg?v=1739037729&width=1296' },
                    { id: 58, name: 'CAIO HENRIQUE', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0058_d7c1fc60-16c1-4fae-aa2c-4fdd456a650a.jpg?v=1739037730&width=1296' },
                    { id: 59, name: 'ALEKSANDR GOLOVIN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0059_8b6c5246-d56b-4ffe-afed-6920cb9fb02f.jpg?v=1739037730&width=1296' },
                    { id: 60, name: 'ELIESSE BEN SEGHIR', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0060_77c61936-c93b-48b3-85cd-c1b71d1feda8.jpg?v=1739037730&width=1296' },
                    { id: 61, name: 'MAGHNES AKLIOUCHE', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0061_a8d110f6-3d69-42fb-bc2d-b81a148dc902.jpg?v=1739037729&width=1296' },
                    { id: 62, name: 'TAKUMI MINAMINO', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0062_511a739e-df8e-415b-b02c-43a7d1fb72e5.jpg?v=1739037730&width=1296' },
                    { id: 63, name: 'BREEL EMBOLO', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0063_399e32e0-f1f2-4adc-9e60-d51649e62ae5.jpg?v=1739037729&width=1296' }
                ] },
            // 4. Aston Villa
            { id: 1002,  name: 'Aston Villa', players: [
                    // IDs seguem a numeração da coleção fornecida; 40 é o escudo (não incluído como jogador)
                    // Para cada jogador, suportamos opcionalmente faceUrl e cardUrl
                    // Primeira Fileira (ID 64 a 69)
                    { id: 64, name: 'Aston Villa', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0064_84111ff2-fb2a-48ee-b6ef-26d5930cdcb2.jpg?v=1739038398&width=1296' },
                    { id: 65, name: 'JOHN MCGINN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0065_2c467ead-9bc3-4922-a303-543d8f163090.jpg?v=1739038397&width=1296' },
                    { id: 66, name: 'EMILIANO MARTINEZ', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0066_69a3ccea-74a8-4280-84b6-587e7dc32464.jpg?v=1739038397&width=1296' },
                    { id: 67, name: 'EZRI KONSA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0067_1c2d3ac3-1b6d-41a7-b6c4-72bab84e7ede.jpg?v=1739038397&width=1296' },
                    { id: 68, name: 'PAU TORRES', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0068_d3b96e76-b91a-4cd8-9e73-f2439363a658.jpg?v=1739038397&width=1296' },
                    { id: 69, name: 'IAN MAATSEN', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0069_fd4b3e39-0239-4857-8322-b2427e6f7f51.jpg?v=1739038397&width=1296' },

                    // Segunda Fileira (ID 70 a 75)
                    { id: 70, name: 'BOUBACAR KAMARA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0070_8f489fc0-adf4-434b-a847-9a2c558bde0f.jpg?v=1739038398&width=1296' },
                    { id: 71, name: 'AMADOU ONANA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0071_1ee20384-364c-4b54-ae19-b43a48a9cd51.jpg?v=1739038398&width=1296\n' },
                    { id: 72, name: 'YOURI TIELEMANS', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0072_a6242876-18a8-4a69-a7c7-1a7cefd3456a.jpg?v=1739038398&width=1296' },
                    { id: 73, name: 'LEON BAILEY', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0073_e5916d28-579a-4bda-8193-be24f3d35cd8.jpg?v=1739038397&width=1296' },
                    { id: 74, name: 'OLLIE WATKINS', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0074_ee6c8a12-0f5f-4212-8789-9f8df835dfdd.jpg?v=1739038397&width=1296' },
                    { id: 75, name: 'MORGAN ROGERS', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0075_c45794bb-bedd-4552-9672-9a28fccd8c79.jpg?v=1739038398&width=1296' }
                ] },
            // 5. Atalanta
            { id: 4,  name: 'Atalanta', players: [
                    { id: 76, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0076_09a4e7bc-6b3e-4a82-9e13-e9642e6d21fd.jpg?v=1739038700&width=1296' },
                    { id: 77, name: 'RAFAEL TOLÓI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0077_b68b371e-ab3f-4725-afad-987f4dbaf1f2.jpg?v=1739038700&width=1296' },
                    { id: 78, name: 'MARCO CARNESECCHI', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0078_3c86a4d2-a328-4da0-af59-e30133c41af4.jpg?v=1739038700&width=1296' },
                    { id: 79, name: 'GIORGIO SCALVINI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0079_c11a225c-2c54-49e2-82b7-6f303b791b49.jpg?v=1739038700&width=1296' },
                    { id: 80, name: 'BERAT DJIMSITI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0080_82a74ea1-08e1-4222-9912-d37d6707a55d.jpg?v=1739038700&width=1296' },
                    { id: 81, name: 'ODILON KOSSOUNOU', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0001_1539dfe4-3604-4b45-be7d-2b24705ffc9b.jpg?v=1739038700&width=1296' },
                    { id: 82, name: 'LAZAR SAMARDZIC', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0002_6ec488fd-9dae-47d5-b9ac-75b43bd51b33.jpg?v=1739038699&width=1296' },
                    { id: 83, name: 'ÉDERSON', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0003_eb092291-a5f6-4aab-8843-41932c85bf19.jpg?v=1739038699&width=1296' },
                    { id: 84, name: 'MARTEN DE ROON', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0004_d8dcccc6-6ccd-41b1-9363-5855d4129efc.jpg?v=1739038700&width=1296' },
                    { id: 85, name: 'CHARLES DE KETELAERE', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0005_b6b49a4c-4386-4abe-90ae-db037b6f6b9f.jpg?v=1739038699&width=1296' },
                    { id: 86, name: 'ADEMOLA LOOKMAN', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0006_4221e6f3-454e-49f8-8d90-298d79833008.jpg?v=1739038700&width=1296' },
                    { id: 87, name: 'MATEO RETEGUI', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0007_ded83e01-a355-422c-a5e9-9c87f244634b.jpg?v=1739038700&width=1296' }
                ] },
            // 6. Atletico Madrid
            { id: 1003,  name: 'Atlético de Madrid', players: [
                    // Nota: O emblema do Atlético de Madrid tem um cardUrl, por isso continua a aparecer como sticker.
                    // Se não tivesse um cardUrl, não apareceria na vista da equipa.
                    { id: 88, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0008_1f3aef79-1e44-4e0b-8bcd-25b8baff1bee.jpg?v=1739039020&width=1296' },
                    { id: 89, name: 'KOKE', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0009_5957e207-e405-4fe1-a72c-953d3fb0e4a8.jpg?v=1739039019&width=1296' },
                    { id: 90, name: 'JAN OBLAK', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0010_b3eedc77-c3b4-4474-8503-fba3fd6c24d5.jpg?v=1739039019&width=1296' },
                    { id: 91, name: 'JOSE MARIA GIMÉNEZ', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0011_45eb625c-d635-4019-a8ff-3d58e5159e0d.jpg?v=1739039019&width=1296' },
                    { id: 92, name: 'MANUEL MOLINA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0012_860a620e-0448-49d6-9511-4d1bb75a2d4f.jpg?v=1739039019&width=1296' },
                    { id: 93, name: 'ROBIN LE NORMAND', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0013_0d9e02d9-7c95-4574-9d8c-ae38294b2d8f.jpg?v=1739039019&width=1296' },
                    { id: 94, name: 'SAMUEL LINO', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0014_8df8f268-7333-4cc9-9e0b-e90b2ad67a00.jpg?v=1739039020&width=1296' },
                    { id: 95, name: 'RODRIGO DE PAUL', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0015_219e90a7-f9cd-4257-a502-e52810f0fabd.jpg?v=1739039020&width=1296' },
                    { id: 96, name: 'CONOR GALLAGHER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0016_4c9f9ec9-5896-406c-aaf2-96fab4ffefdd.jpg?v=1739039019&width=1296' },
                    { id: 97, name: 'ALEXANDER SORLOTH', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0017_7dc4964a-cd7f-4456-a6ab-ddc69747dfeb.jpg?v=1739039020&width=1296' },
                    { id: 98, name: 'ANTOINE GRIEZMANN', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0018_2256961a-19d6-4226-aa62-1b86323245b0.jpg?v=1739039020&width=1296' },
                    { id: 99, name: 'JULIAN ALVAREZ', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0019_61ac0819-5f8f-4d6a-8727-b33b38ad5697.jpg?v=1739039019&width=1296' }
                ] },
            // 7. Leverkusen
            { id: 20, name: 'Leverkusen', players: [
                    { id: 307, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://upload.wikimedia.org/wikipedia/en/5/59/Bayer_04_Leverkusen_logo.svg' },
                    // Estes dados estão misturados no código original, mas vou tentar mantê-los sob Leverkusen, assumindo que eles seriam substituídos pelos dados reais de Leverkusen:
                    // O ID 20 estava com dados do RB Leipzig no código original, o que é um erro de dados. Mantenho o erro para não alterar o ficheiro, exceto a ordem.
                    { id: 308, name: 'WILLI ORBÁN', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0108_affad7cd-99bd-4bca-a728-b17579e6600f.jpg?v=1739044347&width=1296' },
                    { id: 309, name: 'PÉTER GULÁCSI', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0109_71dca9f7-2e7d-4fb6-9d19-8f9d112e3822.jpg?v=1739044348&width=1296' },
                    { id: 310, name: 'CASTELLO LUKÉBA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0110_4187b5ff-8011-4ddd-81e8-8062030eb850.jpg?v=1739044347&width=1296' },
                    { id: 311, name: 'LUTSHAREL GEERTRUIDA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0111_5c248e8a-fdfb-4962-9359-4f2674e49eb2.jpg?v=1739044348&width=1296' },
                    { id: 312, name: 'DAVID RAUM', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0112_3e205af0-019d-443a-9b79-a444d7623143.jpg?v=1739044347&width=1296' },
                    { id: 313, name: 'XAVER SCHLAGER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0113_878fff1c-3a39-4635-9859-18003745e02a.jpg?v=1739044347&width=1296' },
                    { id: 314, name: 'ELJIF ELMAS', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0114_a7f52c76-bdaa-423a-a04e-b2ff95507057.jpg?v=1739044349&width=1296' },
                    { id: 315, name: 'CHRISTOPH BAUMGARTNER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0115_7c94c5a5-9701-4601-98bd-b3b83dbced49.jpg?v=1739044347&width=1296' },
                    { id: 316, name: 'XAVI SIMONS', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0116_51b4b91e-8b1b-4599-835d-c22ecb842062.jpg?v=1739044348&width=1296' },
                    { id: 317, name: 'LOÏS OPENDA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0117_33484a9d-25fc-4e75-a782-7c72c656daec.jpg?v=1739044347&width=1296' },
                    { id: 318, name: 'BENJAMIN SESKO', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0118_8ce61f02-1d95-47d1-abb8-5643648041a0.jpg?v=1739044347&width=1296' }
                ] },
            // 8. Bolonha
            { id: 8,  name: 'Bolonha', players: [
                    { id: 112, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0032_6ab94443-fef9-4bfc-9805-0b3e770615eb.jpg?v=1739039649&width=1296' },
                    { id: 113, name: 'LEWIS FERGUSON', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0033_960a73ba-cb02-4924-8c23-b81e0de9ccf8.jpg?v=1739039649&width=1296' },
                    { id: 114, name: 'LUKASZ SKORUPSKI', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0034_01614cac-2afe-4698-9007-a66eb36c06ee.jpg?v=1739039649&width=1296' },
                    { id: 115, name: 'JHON LUCUMI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0035_6be1eace-8c3c-410e-8cc7-f64a31483a8b.jpg?v=1739039649&width=1296' },
                    { id: 116, name: 'SAM BEUKEMA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0036_a97de680-f6ac-41dc-97a7-a24a17a1e698.jpg?v=1739039649&width=1296' },
                    { id: 117, name: 'STEFAN POSCH', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0037_5ec017d6-f548-4308-90e7-986aacbff4f1.jpg?v=1739039649&width=1296' },
                    { id: 118, name: 'REMO FREULER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0038_fb17e599-46a0-44ae-8f22-365fd8b3732e.jpg?v=1739039649&width=1296' },
                    { id: 119, name: 'MICHEL AEBISCHER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0039_0f5f7470-f357-40d7-a617-940d16741419.jpg?v=1739039649&width=1296' },
                    { id: 120, name: 'RICCARDO ORSOLINI', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0040_7630c899-2939-426a-8608-14ebb26be22e.jpg?v=1739039649&width=1296' },
                    { id: 121, name: 'THIJS DALLINGA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0041_80ebb218-8aab-4e8e-a16c-1c61790610df.jpg?v=1739039649&width=1296' },
                    { id: 122, name: 'JESPER KARLSSON', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0042_85618c32-36ae-48d1-94ce-aca572846961.jpg?v=1739039649&width=1296' },
                    { id: 123, name: 'DAN NDOYE', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0043_6fdac8d6-5e65-436d-bf8c-8d746612c5b9.jpg?v=1739039649&width=1296' }
                ] },
            // 9. Dortmund
            { id: 9,  name: 'Borussia Dortmund', players: [
                    { id: 124, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0044_c77c04aa-6eac-4a92-a3a6-c5cf77e5ff06.jpg?v=1739039959&width=1296' },
                    { id: 125, name: 'EMRE CAN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0045_97966587-a054-4f18-82be-9c113680de3f.jpg?v=1739039959&width=1296' },
                    { id: 126, name: 'GREGOR KOBEL', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0046_3237738f-e8bd-4630-b83d-8f1c207fb798.jpg?v=1739039959&width=1296' },
                    { id: 127, name: 'NICO SCHLOTTERBECK', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0047_3e17a785-6e84-4400-bf18-c9cb8118bdc2.jpg?v=1739039959&width=1296' },
                    { id: 128, name: 'YAN COUTO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0048_3cab19f9-e9c7-47f3-b0cb-840fa9685464.jpg?v=1739039959&width=1296' },
                    { id: 129, name: 'WALDEMAR ANTON', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0049_6eb2fb0b-8d98-4848-978a-a8b7e7f104ab.jpg?v=1739039959&width=1296' },
                    { id: 130, name: 'MARCEL SABITZER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0050_b3a2002f-d0fc-4e0d-a705-178788f3ffee.jpg?v=1739039959&width=1296' },
                    { id: 131, name: 'JULIAN BRANDT', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0051_9af79640-8300-4832-ace5-22680e6d5d34.jpg?v=1739039959&width=1296' },
                    { id: 132, name: 'PASCAL GROB', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0052_bf19a7e5-42d3-4dcd-9c3a-5334dbfefc5c.jpg?v=1739039959&width=1296' },
                    { id: 133, name: 'SERHOU GUIRASSY', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0053_79ec5ef7-e251-484a-9c2a-b06da5c0b4ed.jpg?v=1739039959&width=1296' },
                    { id: 134, name: 'KARIM ADEYEMI', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0054_c302a263-e9d6-4085-9bd0-e8c5d85f3652.jpg?v=1739039959&width=1296' },
                    { id: 135, name: 'MAXIMILIAN BEIER', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0055_c2fae870-c847-4c40-a0c7-468f22367d32.jpg?v=1739039959&width=1296' }
                ] },
            // 10. Celtic
            { id: 12, name: 'Celtic', players: [
                    { id: 136, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0056_99d04827-76a5-44e0-93d5-8eef01506a70.jpg?v=1739040228&width=1296' },
                    { id: 137, name: 'CALLUM MCGREGOR', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0057_766a21c4-65a0-4cf3-91b4-a1be665a359c.jpg?v=1739040227&width=1296' },
                    { id: 138, name: 'KASPER SCHMEICHEL', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0058_e2eccdb0-5057-476a-a273-67a441c3e639.jpg?v=1739040227&width=1296' },
                    { id: 139, name: 'GREG TAYLOR', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0059_81c32159-a63b-45c4-9bf7-dec3eb9655ce.jpg?v=1739040227&width=1296' },
                    { id: 140, name: 'ALISTAIR JOHNSTON', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0060_d62beafe-64c4-4553-913a-c1ce119f6a7b.jpg?v=1739040228&width=1296' },
                    { id: 141, name: 'CAMERON CARTER-VICKERS', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0061_768de84e-a3a5-4dc1-b490-8817f42ad557.jpg?v=1739040227&width=1296' },
                    { id: 142, name: 'PAULO BERNARDO', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0062_f5ff54ff-d148-4004-a1fe-49591a256fd0.jpg?v=1739040227&width=1296' },
                    { id: 143, name: 'REO HATATE', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0063_66dd3113-c35c-4b32-9eb6-1d1283f557f4.jpg?v=1739040227&width=1296' },
                    { id: 144, name: 'NICOLAS KÜHN', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0064_f3bc9c50-8f4c-49d5-a7c6-b47534231b78.jpg?v=1739040227&width=1296' },
                    { id: 145, name: 'LUIS PALMA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0065_1655b457-67a1-42e0-b89a-9dafffa08e31.jpg?v=1739040227&width=1296' },
                    { id: 146, name: 'DAIZEN MAEDA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0066_14993056-3524-40a6-a84c-d7380dcb4b40.jpg?v=1739040227&width=1296' },
                    { id: 147, name: 'KYOGO FURUHASHI', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0067_ca7b3217-7f5e-4aed-850e-d327d93549b6.jpg?v=1739040227&width=1296' }
                ] },
            // 11. Brugge
            { id: 11, name: 'Club Brugge', players: [
                    { id: 148, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0068_878b8ff7-c472-424e-b33c-06c8cae18fae.jpg?v=1739040522&width=1296' },
                    { id: 149, name: 'HANS VANAKEN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0069_17205fc3-093d-4667-9967-fe391b05fd2d.jpg?v=1739040521&width=1296' },
                    { id: 150, name: 'SIMON MIGNOLET', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0070_8fd6e370-c826-4e11-b141-fcf79bf1d2e4.jpg?v=1739040521&width=1296' },
                    { id: 151, name: 'BRANDON MECHELE', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0071_49481458-d172-492b-b294-7e019e534355.jpg?v=1739040521&width=1296' },
                    { id: 152, name: 'JOEL ORDÓÑEZ', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0072_0c842150-d40d-4d02-a49e-fe6adcd8617e.jpg?v=1739040521&width=1296' },
                    { id: 153, name: 'MAXIM DE CUYPER', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0073_93f7405c-f34a-4198-9083-6e22affea37f.jpg?v=1739040522&width=1296' },
                    { id: 154, name: 'CASPER NIELSEN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0074_e130921d-7f7c-4822-b5cb-ddc7cc4a5fbf.jpg?v=1739040522&width=1296' },
                    { id: 155, name: 'HUGO VETLESEN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0075_85ddffd5-1cb6-434d-8529-fa61793ac0cb.jpg?v=1739040522&width=1296' },
                    { id: 156, name: 'ROMEO VERMANT', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0076_73e0110c-5955-4d17-8651-ea764b3a1413.jpg?v=1739040522&width=1296' },
                    { id: 157, name: 'CHRISTOS TZOLIS', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0077_1f500baa-769c-4ad6-9017-ef139c19937d.jpg?v=1739040522&width=1296' },
                    { id: 158, name: 'FERRAN JUTGLÁ', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0078_9866bfb8-710f-4105-8d04-fa95d59577d5.jpg?v=1739040521&width=1296' },
                    { id: 159, name: 'GUSTAFF NILSSON', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0079_a8cbf398-06a5-4962-9d3d-ad290710d077.jpg?v=1739040521&width=1296' }
                ] },
            // 12. Barcelona
            { id: 1005,  name: 'Barcelona', players: [
                    { id: 160, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0080_583eb92f-c014-4254-b0cd-303da82692f1.jpg?v=1739040806&width=1296' },
                    { id: 161, name: 'MARC-ANDRÉ TER STEGEN', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0081_20238d3e-c9bd-4be9-934e-67e581ad2621.jpg?v=1739040805&width=1296' },
                    { id: 162, name: 'RONALD ARAUJO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0082_41b667db-9178-4d05-b34b-da8662270e55.jpg?v=1739040806&width=1296' },
                    { id: 163, name: 'JULES KOUNDÉ', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0083_f8fedc30-2ef4-4954-a4a8-37a7f09d36df.jpg?v=1739040806&width=1296' },
                    { id: 164, name: 'PAU CUBARSÍ', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0084_c386a46a-6cd0-443a-941b-b06fca9daf54.jpg?v=1739040805&width=1296' },
                    { id: 165, name: 'FRENKIE DE JONG', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0085_367664fa-c44c-4ce1-a555-1bf6d067c19d.jpg?v=1739040806&width=1296' },
                    { id: 166, name: 'FERMÍN LÓPEZ', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0086_3c433c20-28b9-4865-bb91-e2f6f0305f0c.jpg?v=1739040805&width=1296' },
                    { id: 167, name: 'PEDRI', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0087_14590471-5e90-4167-b8f4-3cf79671f68b.jpg?v=1739040806&width=1296' },
                    { id: 168, name: 'GAVI', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0088_9b99fcd6-fca1-4033-9081-19b8c72beae9.jpg?v=1739040806&width=1296' },
                    { id: 169, name: 'DANI OLMO', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0089_98e432a0-2f08-4760-905b-31d272fa957f.jpg?v=1739040805&width=1296' },
                    { id: 170, name: 'LAMINE YAMAL', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0090_732d9b8e-fc83-4a7b-a428-46dc3fb6f554.jpg?v=1739040806&width=1296' },
                    { id: 171, name: 'ROBERT LEWANDOWSKI', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0091_852719ed-68f4-4e98-a6b0-fe95c49d1b43.jpg?v=1739040806&width=1296' }
                ] },
            // 13. Bayern Munchen
            { id: 1006,  name: 'Bayern de Munique', players: [
                    { id: 172, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0092_4096059f-322e-4903-bc85-a0df73304c22.jpg?v=1739041094&width=1296' },
                    { id: 173, name: 'MANUEL NEUER', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0093_3903ed49-9244-42b1-8802-810636972c77.jpg?v=1739041093&width=1296' },
                    { id: 174, name: 'HIROKI ITO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0094_612e6eb7-eefb-4767-b95e-cd7d38d41fd0.jpg?v=1739041094&width=1296' },
                    { id: 175, name: 'MINJAE KIM', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0095_621710bf-1342-4891-9745-253748a1f548.jpg?v=1739041093&width=1296' },
                    { id: 176, name: 'ALPHONSO DAVIES', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0096_a2b91d36-5922-4d87-af49-05a422367c1e.jpg?v=1739041093&width=1296' },
                    { id: 177, name: 'JOAO PALHINHA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0097_a3c60962-878f-4387-bbe1-ff334ccae33e.jpg?v=1739041094&width=1296' },
                    { id: 178, name: 'JOSHUA KIMMICH', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0098_632111d8-2d70-422a-a0fe-11a66be78c92.jpg?v=1739041093&width=1296' },
                    { id: 179, name: 'LEON GORETZKA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0099_5b9cc56c-62cb-48be-999e-3f5954bee6e3.jpg?v=1739041093&width=1296' },
                    { id: 180, name: 'JAMAL MUSIALA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0100_a68fec2b-e2ff-41b5-be35-e70adfa40a66.jpg?v=1739041093&width=1296' },
                    { id: 181, name: 'MICHAEL OLİSE', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0101_fbf1e2da-b8f0-43ac-988b-243654d40275.jpg?v=1739041093&width=1296' },
                    { id: 182, name: 'HARRY KANE', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0102_c2a9ff15-91b4-4f11-9937-c8f692236cb3.jpg?v=1739041093&width=1296' },
                    { id: 183, name: 'LEROY SANÉ', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0103_8fc13e07-d437-4cbf-9432-37b988fd4817.jpg?v=1739041093&width=1296' }
                ] },
            // 14. Inter Milan
            { id: 17, name: 'Inter de Milão', players: [
                    { id: 184, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0104_7fe43050-de50-4080-91ca-d66b5626536a.jpg?v=1739041378&width=1296' },
                    { id: 185, name: 'LAUTARO MARTÍNEZ', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0105_125b48c3-fb7e-49e8-94b9-eabe18a36c99.jpg?v=1739041379&width=1296' },
                    { id: 186, name: 'YANN SOMMER', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0106_8539eddd-16de-497e-afd0-679a0e1433ae.jpg?v=1739041379&width=1296' },
                    { id: 187, name: 'ALESSANDRO BASTONI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0107_228475b3-c9de-4329-a3fe-cc00e7b94569.jpg?v=1739041378&width=1296' },
                    { id: 188, name: 'BENJAMIN PAVARD', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0108_8874cd53-e599-4b26-b50e-9ac9347e834d.jpg?v=1739041379&width=1296' },
                    { id: 189, name: 'FEDERICO DIMARCO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0109_9732732e-9334-4410-b9fc-1e64e3602c1d.jpg?v=1739041378&width=1296' },
                    { id: 190, name: 'DAVIDE FRATTESI', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0110_92a7d763-b065-42a2-a769-5b03af8eb4c6.jpg?v=1739041378&width=1296' },
                    { id: 191, name: 'NICOLÓ BARELLA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0111_bc3b449e-c269-493b-a6bf-2533a9ffde16.jpg?v=1739041378&width=1296' },
                    { id: 192, name: 'HAKAN CALHANOGLU', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0112_526411e3-abad-4b1d-9443-2e849edec93a.jpg?v=1739041378&width=1296' },
                    { id: 193, name: 'PIOTR ZIELINSKI', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0113_99e499cf-72b5-4d2b-8355-047f38c86a0d.jpg?v=1739041378&width=1296' },
                    { id: 194, name: 'MARCUS THURAM', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0114_3a686187-e5c6-4d93-8cb2-a247505a0b9f.jpg?v=1739041378&width=1296' },
                    { id: 195, name: 'MEHDI TAREMI', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0115_150dea9d-843a-4634-aa99-2b2985a28d3e.jpg?v=1739041378&width=1296' }
                ] },
            // 15. Dontesk (Shakhtar Donetsk - Sem dados de jogadores na lista)
            { id: 32, name: 'Shakhtar Donetsk', players: [
                    { id: 196, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0001_323a37d4-e73b-4d80-993e-3c9747f660cb.jpg?v=1739097576&width=1296' },
                    { id: 197, name: 'TARAS STEPANENKO', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0002_a1e39f1d-cf61-4b2b-bf54-7dc24a317665.jpg?v=1739097576&width=1296' },
                    { id: 198, name: 'DMYTRO RIZNYK', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0003_9d8a393d-4ff7-41a6-be0a-a3d218d8c9e3.jpg?v=1739097576&width=1296' },
                    { id: 199, name: 'VALERII BONDAR', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0004_05c9d424-640e-4884-9bf8-390d512f26b3.jpg?v=1739097576&width=1296' },
                    { id: 200, name: 'VINICIUS TOBIAS', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0005_d7918fd4-7c7f-4832-901f-51c04be7b92e.jpg?v=1739097576&width=1296' },
                    { id: 201, name: 'MYKOLA MATVIIENKO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0006_224e6d26-619b-4852-96fa-26a3f162e60d.jpg?v=1739097576&width=1296' },
                    { id: 202, name: 'MARLON GOMES', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0007_d474bf15-f268-4b7f-a3f2-9354a07d482c.jpg?v=1739097576&width=1296' },
                    { id: 203, name: 'DMYTRO KRYSKIV', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0116_22f7f78f-b2df-4fae-9d0e-6266fe2909cf.jpg?v=1739097576&width=1296' },
                    { id: 204, name: 'HEORHII SUDAKOV', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0117_5cb2ebd7-d755-4724-9b3f-d884d3e1c58d.jpg?v=1739041725&width=1296' },
                    { id: 205, name: 'ARTEM BONDARENKO', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0118_bbc6b54e-7f51-48a1-bacc-278b3ac35012.jpg?v=1739041725&width=1296' },
                    { id: 206, name: 'OLEKSANDR ZUBKOV', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0119_9372761b-eb0a-4b00-80be-8025570d610b.jpg?v=1739041724&width=1296' },
                    { id: 207, name: 'DANYLO SIKAN', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0120_b2f7b5d4-347c-4d1b-b19c-d13b5e3b4b8d.jpg?v=1739041725&width=1296' }
                ] },
            // 16. Feyenord
            { id: 14, name: 'Feyenoord', players: [
                    { id: 208, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0008_92cf914c-92cf-4446-8832-2099c19597ee.jpg?v=1739042035&width=1296' },
                    { id: 209, name: 'GERNOT TRAUNER', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0009_2453473b-f24c-45e9-90c6-5e5b402b8bf2.jpg?v=1739042035&width=1296' },
                    { id: 210, name: 'TIMON WELLENREUTHER', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0010_96b27224-d79d-44a2-8db0-2340e1f0ca58.jpg?v=1739042035&width=1296' },
                    { id: 211, name: 'DÁVID HANCKO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0011_165498ba-22aa-4615-a178-3dad1c675b9e.jpg?v=1739042035&width=1296' },
                    { id: 212, name: 'THOMAS BEELEN', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0012_c5c70762-1b7e-465c-8185-45f1b0a1b112.jpg?v=1739042036&width=1296' },
                    { id: 213, name: 'HUGO BUENO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0013_f681127f-298d-407f-86d0-0ac596d862a9.jpg?v=1739042035&width=1296' },
                    { id: 214, name: 'RAMIZ ZERROUKI', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0014_0333ab2b-6c42-4b37-9c98-254b09974e08.jpg?v=1739042035&width=1296' },
                    { id: 215, name: 'QUINTEN TIMBER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0015_158c5ccf-e3cc-4fe9-8d6c-ab43b02af4fe.jpg?v=1739042036&width=1296' },
                    { id: 216, name: 'CALVIN STENGS', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0016_eb1eb4ee-b6cc-462f-b115-9bfeb616ab93.jpg?v=1739042035&width=1296' },
                    { id: 217, name: 'LUKA IVANUSEC', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0017_cd1d41c9-4ad1-4e80-bf5c-8a67176e80a6.jpg?v=1739042035&width=1296' },
                    { id: 218, name: 'SANTIAGO GIMENEZ', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0018_852e81c0-def6-4376-a5d8-58f648e6f4bd.jpg?v=1739042035&width=1296' },
                    { id: 219, name: 'IGOR PAIXAO', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0019_e8902049-01f7-4164-bc12-9438c83e9bba.jpg?v=1739042035&width=1296' }
                ] },
            // 17. Girona
            { id: 15, name: 'Girona', players: [
                    { id: 220, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0020_b2da0612-4940-4f99-aca0-8b52f1aa72db.jpg?v=1739042290&width=1296' },
                    { id: 221, name: 'CHRISTIAN STUANI', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0021_fb8b7d0a-44cd-4e23-99d4-756033779958.jpg?v=1739042291&width=1296' },
                    { id: 222, name: 'PAULO GAZZANIGA', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0022_97ac57b5-4ea4-4bd2-9fce-1fe59235a2ec.jpg?v=1739042291&width=1296' },
                    { id: 223, name: 'ARNAU MARTÍNEZ', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0023_c3dd22b2-71d5-47ec-8006-81bee1fbc8dd.jpg?v=1739042290&width=1296' },
                    { id: 224, name: 'ALEJANDRO FRANCÉS', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0024_b2f2eaba-97d8-4914-bcf7-bc6287e1cb50.jpg?v=1739042292&width=1296' },
                    { id: 225, name: 'DALEY BLIND', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0025_37b77ce8-f762-4c73-ae7b-889417a0bcb7.jpg?v=1739042290&width=1296' },
                    { id: 226, name: 'LADISLAV KREJCI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0026_b1d61351-00d9-4a3d-9681-0b5fa0be8616.jpg?v=1739042290&width=1296' },
                    { id: 227, name: 'IVÁN MARTÍN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0027_2a06be07-7a69-4581-9fe5-0010bb445d11.jpg?v=1739042290&width=1296' },
                    { id: 228, name: 'YANGEL HERRERA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0028_0f855b56-e6fc-421a-8180-021e07203655.jpg?v=1739042291&width=1296' },
                    { id: 229, name: 'VIKTOR TSYGANKOV', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0029_6c935b67-6ed1-4fe3-8a3b-15e10948fe96.jpg?v=1739042291&width=1296' },
                    { id: 230, name: 'DONNY VAN DE BEEK', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0030_e9a2e498-8ada-4987-860d-05e72a5249e2.jpg?v=1739042290&width=1296' },
                    { id: 231, name: 'ABEL RUIZ', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0031_c8ae2c48-111d-4948-8192-3170b0fc9255.jpg?v=1739042291&width=1296' }
                ] },
            // 18. Juventus
            { id: 18, name: 'Juventus', players: [
                    { id: 247, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0047_75f6e5f9-348d-4d78-a1dd-fb88bc97e8ef.jpg?v=1739042958&width=1296' },
                    { id: 248, name: 'DANILO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0048_f42866fe-30bf-465b-90ea-e1bca2137467.jpg?v=1739042958&width=1296' },
                    { id: 249, name: 'MICHELE DI GREGORIO', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0049_97c11f04-40ed-4595-b243-5c5d7e24dc98.jpg?v=1739042958&width=1296' },
                    { id: 250, name: 'BREMER', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0050_67992202-12f6-4c6b-bacb-1450ca3bd405.jpg?v=1739042958&width=1296' },
                    { id: 251, name: 'ANDREA CAMBIASO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0051_e5a4aeae-adc8-445a-984d-f87d34ce21f7.jpg?v=1739042958&width=1296' },
                    { id: 252, name: 'FEDERICO GATTI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0052_10a91cfb-2db4-4e72-870f-01f08f4564d4.jpg?v=1739042958&width=1296' },
                    { id: 253, name: 'TEUN KOOPMEINERS', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0053_507f2271-a8b7-4ba7-9ea5-7000939e3d6d.jpg?v=1739042957&width=1296' },
                    { id: 254, name: 'DOUGLAS LUIZ', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0054_4e3c039b-ff1f-4afc-8472-abc14314863c.jpg?v=1739042959&width=1296' },
                    { id: 255, name: 'KHÉPHREN THURAM', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0055_6f4aab92-2c7d-4995-9b9f-5684a1887bbd.jpg?v=1739042958&width=1296' },
                    { id: 256, name: 'NICOLÁS GONZÁLEZ', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0056_5a5e601f-8281-47a0-a499-23d697485944.jpg?v=1739042959&width=1296' },
                    { id: 257, name: 'DUSAN VLAHOVIC', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0057_ddaffcba-b674-4f59-b460-228005b8139d.jpg?v=1739042958&width=1296' },
                    { id: 258, name: 'KENAN YILDIZ', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0058_383926bc-7ef4-4d64-a56d-7ec9d29c1002.jpg?v=1739042958&width=1296' }
                ] },
            // 19. Liverpool
            { id: 22, name: 'Liverpool', players: [
                    { id: 259, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0059_6c89515b-0d3b-44d3-b42d-e2bc2dfffc13.jpg?v=1739043225&width=1296' },
                    { id: 260, name: 'VIRGIL VAN DIJK', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0060_edb040b0-4052-48e8-9005-663d9910f9f9.jpg?v=1739043225&width=1296' },
                    { id: 261, name: 'ALISSON BECKER', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0061_7f06793c-6f78-4e60-b418-0a687d239ec1.jpg?v=1739043226&width=1296' },
                    { id: 262, name: 'IBRAHIMA KONATÉ', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0062_47f6e4f9-8ce5-4534-9626-ce2d95e2fff3.jpg?v=1739043226&width=1296' },
                    { id: 263, name: 'TRENT ALEXANDER-ARNOLD', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0063_be6a1783-db6d-4bed-96a6-ee526d1ce754.jpg?v=1739043225&width=1296' },
                    { id: 264, name: 'ANDY ROBERTSON', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0064_a7bbdbda-d864-4681-8326-bb69e73d239e.jpg?v=1739043225&width=1296' },
                    { id: 265, name: 'DOMINIK SZOBOSZLAI', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0065_9e88ba33-16a7-442a-99da-443d8a8e0681.jpg?v=1739043226&width=1296' },
                    { id: 266, name: 'ALEXIS MAC ALLISTER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0066_61820909-c75d-4b49-8ccc-13425a1ff227.jpg?v=1739043226&width=1296' },
                    { id: 267, name: 'FEDERICO CHIESA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0067_c5e5ed23-a9f1-4832-a7a9-7d56bc57e388.jpg?v=1739043225&width=1296' },
                    { id: 268, name: 'LUIS DÍAZ', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0068_6fc13c0f-d20f-4902-8f92-2839f0f0865f.jpg?v=1739043226&width=1296' },
                    { id: 269, name: 'DIOGO JOTA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0069_d0279e25-81aa-4fad-8537-a8b23921ef32.jpg?v=1739043225&width=1296' },
                    { id: 270, name: 'MOHAMED SALAH', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0070_8b0e0c39-1e00-4166-bdc0-4148007221cf.jpg?v=1739043226&width=1296' }
                ] },
            // 20. Manchester City
            { id: 23, name: 'Man City (Manchester City)', players: [
                    { id: 271, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0071_4f7fa558-6fbf-42e5-a484-2a0f40c7523b.jpg?v=1739043486&width=1296' },
                    { id: 272, name: 'EDERSON', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0072_bd25e761-aee5-4f25-9ad3-54e510167b42.jpg?v=1739043487&width=1296' },
                    { id: 273, name: 'JOSKO GVARDIOL', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0073_2b251980-24e6-47a3-954d-4a59d6698c27.jpg?v=1739043487&width=1296' },
                    { id: 274, name: 'RÚBEN DIAS', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0074_d08b03dd-df19-470a-a6d2-6f09d083d4ff.jpg?v=1739043487&width=1296' },
                    { id: 275, name: 'MANUEL AKANJI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0075_f6dafdae-f3ee-4e8a-b80f-87020696492a.jpg?v=1739043487&width=1296' },
                    { id: 276, name: 'RICO LEWIS', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0076_681ba9c9-9948-4d70-b95f-3fe2af18dda4.jpg?v=1739043487&width=1296' },
                    { id: 277, name: 'RODRIGO', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0077_903dc679-e948-44d3-8ca4-9f921c48c79d.jpg?v=1739043487&width=1296' },
                    { id: 278, name: 'MATEO KOVACIC', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0078_d9c333df-9a03-4c80-885e-b75dfb446b57.jpg?v=1739043487&width=1296' },
                    { id: 279, name: 'KEVIN DE BRUYNE', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0079_155c0a14-063c-4567-9425-6bb0e2f83b9b.jpg?v=1739043486&width=1296' },
                    { id: 280, name: 'BERNARDO SILVA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0080_924a1bed-db6b-46be-a16d-f55d622a9900.jpg?v=1739043486&width=1296' },
                    { id: 281, name: 'PHIL FODEN', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0081_9cd1905b-0e43-4e4e-8f10-cd46eb821ce6.jpg?v=1739043486&width=1296' },
                    { id: 282, name: 'ERLING HAALAND', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0082_502205ec-e704-4916-95d6-1ee8bc1c50b9.jpg?v=1739043487&width=1296' }
                ]},
            // 21. PSG
            { id: 27, name: 'Paris Saint-Germain', players: [
                    { id: 283, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0083_b2f46d1e-cb7d-4283-b15b-f765193cc99d.jpg?v=1739043756&width=1296' },
                    { id: 284, name: 'GIANLUIGI DONNARUMMA', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0084_a8a09b50-6930-4b5a-9058-ced4e4d9ca99.jpg?v=1739043755&width=1296' },
                    { id: 285, name: 'ACHRAF HAKIMI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0085_8eac7728-778c-4866-a7f6-273c361ad265.jpg?v=1739043756&width=1296' },
                    { id: 286, name: 'MARQUINHOS', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0086_d87e2c10-3ea2-4736-b909-65abb565c4d4.jpg?v=1739043755&width=1296' },
                    { id: 287, name: 'LUCAS HERNÁNDEZ', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0087_1e63ed3e-347a-403c-a632-7236473573f2.jpg?v=1739043755&width=1296' },
                    { id: 288, name: 'NUNO MENDES', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0088_54ac9ddd-f0bf-40d9-a326-b9e1939af298.jpg?v=1739043755&width=1296' },
                    { id: 289, name: 'WILLIAN PACHO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0089_805cb137-ef58-4f10-92b8-25585fb2a02b.jpg?v=1739043755&width=1296' },
                    { id: 290, name: 'WARREN ZAÏRE-EMERY', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0090_41d8f52d-2c92-4561-8539-0617570b008b.jpg?v=1739043755&width=1296' },
                    { id: 291, name: 'VITINHA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0091_3bda5ab2-b5f9-44cb-970f-9816fa8cfa3c.jpg?v=1739043755&width=1296' },
                    { id: 292, name: 'JOÃO NEVES', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0092_e9cb1eb0-57db-449d-a214-1b5f71d1ccf3.jpg?v=1739043755&width=1296' },
                    { id: 293, name: 'OUSMANE DEMBÉLÉ', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0093_3e981e1d-e2e2-4fa9-8f73-4d410941f2d3.jpg?v=1739043755&width=1296' },
                    { id: 294, name: 'BRADLEY BARCOLA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0094_90843254-7da9-4f03-a313-d4c06d65687c.jpg?v=1739043755&width=1296' }
                ] },
            // 22. PSV
            { id: 28, name: 'PSV Eindhoven', players: [
                    { id: 295, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0095_20a56493-67c7-4e89-b692-f1a19a9db1a1.jpg?v=1739044036&width=1296' },
                    { id: 296, name: 'LUUK DE JONG', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0096_5985d3eb-299f-47b4-93e5-56ba375334f1.jpg?v=1739044036&width=1296' },
                    { id: 297, name: 'WALTER BENITEZ', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0097_5d897543-ad5e-4caf-bc7c-5a1af1d02b0f.jpg?v=1739044035&width=1296' },
                    { id: 298, name: 'OLIVIER BOSCAGLI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0098_042f662b-011f-4d36-a990-49c607e2e04f.jpg?v=1739044035&width=1296' },
                    { id: 299, name: 'RYAN FLAMINGO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0099_a2632403-6e4b-4789-8b84-06f4bb16a91e.jpg?v=1739044037&width=1296' },
                    { id: 300, name: 'SERGIÑO DEST', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0100_8f868239-9b8f-498b-b491-f9a8a0723897.jpg?v=1739044037&width=1296' },
                    { id: 301, name: 'JOEY VEERMAN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0101_80326dc4-ad1b-41d0-a2b2-fb7ee3f98dfc.jpg?v=1739044036&width=1296' },
                    { id: 302, name: 'JERDY SCHOUTEN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0102_c910e318-852b-4dd8-8d78-f06294f059eb.jpg?v=1739044037&width=1296' },
                    { id: 303, name: 'ISMAEL SAIBARI', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0103_88d68065-8a27-49f8-a57e-326597d583a7.jpg?v=1739044036&width=1296' },
                    { id: 304, name: 'MALIK TILLMAN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0104_eaee4097-cf77-4d67-a991-0664df127bbf.jpg?v=1739044037&width=1296' },
                    { id: 305, name: 'JOHAN BAKAYOKO', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0105_9e4f364b-bf14-4b18-bbeb-d44033f855bb.jpg?v=1739044036&width=1296' },
                    { id: 306, name: 'NOA LANG', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0106_340fe6b5-f6bc-41dd-8d88-12e22adbb6cf.jpg?v=1739044037&width=1296' }
                ] },
            // 23. RB LEIPZIG
            { id: 19, name: 'Leipzig', players: [
                    // NOTA: Os dados deste ID 19 e ID 20 (Leverkusen) eram idênticos no código original. Mantenho a duplicação para preservar a fidelidade ao código original.
                    { id: 307, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0107_15e28e22-aa71-4691-9394-ec9be9d6fa50.jpg?v=1739044347&width=1296' },
                    { id: 308, name: 'WILLI ORBÁN', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0108_affad7cd-99bd-4bca-a728-b17579e6600f.jpg?v=1739044347&width=1296' },
                    { id: 309, name: 'PÉTER GULÁCSI', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0109_71dca9f7-2e7d-4fb6-9d19-8f9d112e3822.jpg?v=1739044348&width=1296' },
                    { id: 310, name: 'CASTELLO LUKÉBA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0110_4187b5ff-8011-4ddd-81e8-8062030eb850.jpg?v=1739044347&width=1296' },
                    { id: 311, name: 'LUTSHAREL GEERTRUIDA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0111_5c248e8a-fdfb-4962-9359-4f2674e49eb2.jpg?v=1739044348&width=1296' },
                    { id: 312, name: 'DAVID RAUM', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0112_3e205af0-019d-443a-9b79-a444d7623143.jpg?v=1739044347&width=1296' },
                    { id: 313, name: 'XAVER SCHLAGER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0113_878fff1c-3a39-4635-9859-18003745e02a.jpg?v=1739044347&width=1296' },
                    { id: 314, name: 'ELJIF ELMAS', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0114_a7f52c76-bdaa-423a-a04e-b2ff95507057.jpg?v=1739044349&width=1296' },
                    { id: 315, name: 'CHRISTOPH BAUMGARTNER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0115_7c94c5a5-9701-4601-98bd-b3b83dbced49.jpg?v=1739044347&width=1296' },
                    { id: 316, name: 'XAVI SIMONS', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0116_51b4b91e-8b1b-4599-835d-c22ecb842062.jpg?v=1739044348&width=1296' },
                    { id: 317, name: 'LOÏS OPENDA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0117_33484a9d-25fc-4e75-a782-7c72c656daec.jpg?v=1739044347&width=1296' },
                    { id: 318, name: 'BENJAMIN SESKO', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0118_8ce61f02-1d95-47d1-abb8-5643648041a0.jpg?v=1739044347&width=1296' }
                ] },
            // 24. REAL MADRID
            { id: 30, name: 'Real Madrid', players: [
                    { id: 319, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0119_c715278d-e6ac-4859-ae18-93693df479b3.jpg?v=1739090836&width=1296' },
                    { id: 320, name: 'LUKA MODRIC', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0120_3031e1c9-fb7d-4653-b64d-98db4c2efe4d.jpg?v=1739090836&width=1296' },
                    { id: 321, name: 'THIBAUT COURTOIS', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0001_ebb3c4ad-fe12-4118-a168-20b66e52569b.jpg?v=1739090835&width=1296' },
                    { id: 322, name: 'ANTONIO RÜDIGER', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0002_c5d921b0-db32-4502-bb2c-6d31f3209793.jpg?v=1739090835&width=1296' },
                    { id: 323, name: 'AURÉLIEN TCHOUAMENI', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0003_56721e17-5cfc-4f77-9c65-0f45a8ba419f.jpg?v=1739090835&width=1296' },
                    { id: 324, name: 'EDUARDO CAMAVINGA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0004_babed7bc-5652-4655-8cd7-4130eeb5e4c4.jpg?v=1739090835&width=1296' },
                    { id: 325, name: 'FEDERICO VALVERDE', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0005_d5f43354-c33a-47ee-9db9-c816a7d0b8b8.jpg?v=1739090836&width=1296' },
                    { id: 326, name: 'JUDE BELLINGHAM', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0006_94295cd5-c552-43f8-90d9-1da2ba96482c.jpg?v=1739090835&width=1296' },
                    { id: 327, name: 'KYLIAN MBAPPÉ', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0007_b1f772f4-d3cd-488e-a7ef-5960c338549f.jpg?v=1739090836&width=1296' },
                    { id: 328, name: 'RODRIGO', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0008_f676e196-33c4-4fb4-a4b6-fb18ad3b14f3.jpg?v=1739090835&width=1296' },
                    { id: 329, name: 'ENDRICK', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0009_b90c4761-0832-4169-a7b9-aa02a64ef4f5.jpg?v=1739090835&width=1296' },
                    { id: 330, name: 'VINI JR.', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0010_09c32112-bd69-402c-8a89-d56213960403.jpg?v=1739090835&width=1296' },
                    { id: 1000, name: 'KYLIAN MBAPPÉ', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0007_b1f772f4-d3cd-488e-a7ef-5960c338549f.jpg?v=1739090836&width=1296' }

                ] },
            // 25. STURM GRAZ (Sem dados de jogadores na lista)
            { id: 36, name: 'Sturm Graz', players: [
                    { id: 431, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0011_651f2a61-d6c1-4e83-9597-d7f84c8cc87a.jpg?v=1739091150&width=1296' },
                    { id: 432, name: 'STEFAN HIERLÄNDER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0012_a37aeb1a-0f8b-4706-8637-7697363c058f.jpg?v=1739091150&width=1296' },
                    { id: 433, name: 'KJELL SCHERPEN', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0013_9a8cfc7e-f866-4c71-85ab-aeae5f714cb3.jpg?v=1739091150&width=1296' },
                    { id: 434, name: 'JUSUF GAZIBEGOVIĆ', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0014_76f13a05-3541-4cdb-9139-7fa9b67d50b2.jpg?v=1739091150&width=1296' },
                    { id: 435, name: 'DIMITRI LAVALÉE', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0015_20d10cce-a310-4576-ba09-e9e696b0e5ab.jpg?v=1739091150&width=1296' },
                    { id: 436, name: 'GREGORY WÜTHRICH', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0016_9f3296ab-d3bd-473a-aa13-49ef3db4e81f.jpg?v=1739091150&width=1296' },
                    { id: 437, name: 'JON GORENC STANKOVIČ', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0017_ab2a6f9d-3a29-4140-8357-afc02d41fcaa.jpg?v=1739091150&width=1296' },
                    { id: 438, name: 'TOMI HORVAT', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0018_01bb60e7-de84-4d93-9e12-e9a7d5c2d891.jpg?v=1739091151&width=1296' },
                    { id: 439, name: 'OTAR KITEISHVILI', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0019_239cb778-9ef3-4366-a2ec-cf939a65f030.jpg?v=1739091150&width=1296' },
                    { id: 440, name: 'WILLIAM BØVING', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0020_bb3f5780-6ccd-436f-8f07-87fc95abc4f6.jpg?v=1739091150&width=1296' },
                    { id: 441, name: 'MIKA BIERETH', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0021_f58ea1e3-6efa-48f0-a5d8-7721259c822f.jpg?v=1739091151&width=1296' },
                    { id: 442, name: 'SEEDY JATTA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0022_027e3feb-2e07-4520-a154-0987f16d0bd2.jpg?v=1739091150&width=1296' }
                ] },
            // 26. BENFICA
            { id: 7,  name: 'Benfica', players: [
                    { id: 343, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0023_eecb3667-3ea2-4212-96e1-47cb4dad302d.jpg?v=1739091453&width=1296' },
                    { id: 344, name: 'NICOLÁS OTAMENDI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0024_eb879729-eebe-434a-a767-32a7a9dded22.jpg?v=1739091453&width=1296' },
                    { id: 345, name: 'ANATOLIY TRUBIN', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0025_ab39fc8c-78b0-40c3-930c-9142ccbc1bb2.jpg?v=1739091453&width=1296' },
                    { id: 346, name: 'ANTÓNIO SILVA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0026_7fb6a327-d2ca-495b-a929-f8b399e66fa2.jpg?v=1739091454&width=1296' },
                    { id: 347, name: 'ALEXANDER BAH', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0027_aa6aa124-310c-40f5-925a-383848bfe8ed.jpg?v=1739091453&width=1296' },
                    { id: 348, name: 'JAN-NIKLAS BESTE', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0028_9d0536dc-219c-4d60-b7ed-b0078bd87099.jpg?v=1739091454&width=1296' },
                    { id: 349, name: 'FREDRIK AURSNES', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0029_4d8c32d8-e628-4025-b4c2-679903dbb216.jpg?v=1739091453&width=1296' },
                    { id: 350, name: 'ORKUN KÖKCÜ', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0030_e8ce6990-1849-42ce-b90c-71f786d987e3.jpg?v=1739091453&width=1296' },
                    { id: 351, name: 'FLORENTINO', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0031_d4091e19-c9df-436c-b650-7799552f1d36.jpg?v=1739091453&width=1296' },
                    { id: 352, name: 'GIANLUCA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0032_734ae058-cb56-483a-8d84-84dd4a6394da.jpg?v=1739091453&width=1296' },
                    { id: 353, name: 'VANGELIS PAVLIDIS', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0033_a6012a60-8f09-4bf0-99e5-cbb7836a196f.jpg?v=1739091453&width=1296' },
                    { id: 354, name: 'ANGEL DI MARÍA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0034_e63abe21-b16c-4580-befa-cfe1b4784016.jpg?v=1739091454&width=1296' }
                ] },
            // 27. SPORTING (Sem dados de jogadores na lista)
            { id: 35, name: 'Sporting CP', players: [
                    { id: 355, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0035_ef456f0d-2b23-4f01-8769-feb0360ba896.jpg?v=1739091749&width=1296' },
                    { id: 356, name: 'MORTEN HJULMAND', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0036_f64f9f4f-6b88-4e38-9fd3-4ba75c7e579e.jpg?v=1739091750&width=1296' },
                    { id: 357, name: 'VLADAN KOVACEVIC', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0037_1acae163-643c-42cb-bdcd-e45f5db7cacb.jpg?v=1739091749&width=1296' },
                    { id: 358, name: 'GONCALO INÁCIO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0038_e67ff0a4-2ceb-4b45-823b-3124a20c7be6.jpg?v=1739091749&width=1296' },
                    { id: 359, name: 'OUSMANE DIOMANDE', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0039_1721bc7a-045b-4699-9128-014984d1e8b4.jpg?v=1739091748&width=1296' },
                    { id: 360, name: 'MATHEUS REIS', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0040_21e0b1ca-5641-4130-8a76-e978e2890203.jpg?v=1739091749&width=1296' },
                    { id: 361, name: 'ZENO DEBAST', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0041_555fca45-226a-4c96-9537-d3d8ded40284.jpg?v=1739091750&width=1296' },
                    { id: 362, name: 'HIDEMASA MORITA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0042_cc614f16-88dd-4f91-8b19-c68fcfe9333d.jpg?v=1739091749&width=1296' },
                    { id: 363, name: 'PEDRO GONCALVES', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0043_931217fd-e3dd-45c0-bec2-f514f1c66936.jpg?v=1739091749&width=1296' },
                    { id: 364, name: 'MARCUS EDWARDS', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0044_0d752d63-1079-4142-865f-3ce32fbed868.jpg?v=1739091749&width=1296' },
                    { id: 365, name: 'VIKTOR GYÖKERES', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0045_fd9b4db7-1c15-4f36-b884-6e6244633c90.jpg?v=1739091749&width=1296' },
                    { id: 366, name: 'FRANCISCO TRINCAO', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0046_aaa9902c-c5db-4142-88a9-afca1f8c1487.jpg?v=1739091749&width=1296' }
                ] },
            // 28. BRESTOIS
            { id: 10, name: 'Brest', players: [
                    { id: 367, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0047_55d1ef79-7f1c-4634-a839-e09f0e31bed3.jpg?v=1739092054&width=1296' },
                    { id: 368, name: 'BRENDAN CHARDONNET', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0048_4765dabf-d246-48b7-b718-04b458cfe55d.jpg?v=1739092054&width=1296' },
                    { id: 369, name: 'MARCO BIZOT', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0049_bd695829-afdb-489c-9b99-723254c1bcca.jpg?v=1739092054&width=1296' },
                    { id: 370, name: 'KENNY LALA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0050_aa39d505-bae3-4673-9dd0-f8d83f6fe66c.jpg?v=1739092054&width=1296' },
                    { id: 371, name: 'JORDAN AMAVI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0051_635ee8f3-6620-41eb-8c29-e06cf8168222.jpg?v=1739092054&width=1296' },
                    { id: 372, name: 'JULIEN LE CARDINAL', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0052_4994d089-3551-40a3-af12-e7cc8207482b.jpg?v=1739092054&width=1296' },
                    { id: 373, name: 'HUGO MAGNETTI', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0053_2275afe9-7b3a-4096-926f-05b52ca727e3.jpg?v=1739092055&width=1296' },
                    { id: 374, name: 'PIERRE LEES-MELOU', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0054_44569b62-b4ff-463f-9e95-21a7512265e0.jpg?v=1739092054&width=1296' },
                    { id: 375, name: 'MAHDI CAMARA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0055_2946fc3a-15b9-4b83-ad87-dc2778fba9f4.jpg?v=1739092054&width=1296' },
                    { id: 376, name: 'MATHIAS PEREIRA LAGE', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0056_eff4bf89-cae8-4f4d-84ec-7b4f5e3d5a42.jpg?v=1739092054&width=1296' },
                    { id: 377, name: 'ROMAIN DEL CASTILLO', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0057_9529351a-a34d-4932-83ab-1ca1a224bcd0.jpg?v=1739092054&width=1296' },
                    { id: 378, name: 'LUDOVIC AJORQUE', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0058_f140253d-defd-4eb3-b486-67ddd0e0f2b6.jpg?v=1739092055&width=1296' }
                ] },
            // 29. STUTTGART (Sem dados de jogadores na lista)
            { id: 37, name: 'Stuttgart', players: [
                    { id: 379, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0059_0db6ee31-7065-4b4c-8c14-a577e358980f.jpg?v=1739092345&width=1296' },
                    { id: 380, name: 'ATAKAN KARAZOR', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0060_612c2a64-f5dd-4cda-9a19-62a277dd2f38.jpg?v=1739092347&width=1296' },
                    { id: 381, name: 'ALEXANDER NÜBEL', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0061_71474923-98da-443d-bba6-399fb73902c2.jpg?v=1739092345&width=1296' },
                    { id: 382, name: 'ANTHONY ROUAULT', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0062_137acee1-fbba-462f-94cf-9afb1b6896d0.jpg?v=1739092346&width=1296' },
                    { id: 383, name: 'MAXIMILIAN MITTELSTÄDT', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0063_2baa52b6-4f49-40f8-98d9-4b343f605609.jpg?v=1739092345&width=1296' },
                    { id: 384, name: 'JOSHA VAGNOMAN', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0064_4105b9b7-aba2-4fdb-aba0-76fdda026968.jpg?v=1739092346&width=1296' },
                    { id: 385, name: 'ANGELO STILLER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0065_c0abb5d0-596a-44a2-a3c9-fd6220a5bca8.jpg?v=1739092345&width=1296' },
                    { id: 386, name: 'FABIAN RIEDER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0066_5b7b8f16-e8d8-45e8-ba08-a8901a7c0c95.jpg?v=1739092346&width=1296' },
                    { id: 387, name: 'ENZO MILLOT', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0067_ee8ac2ab-0024-4655-817a-727968a535c4.jpg?v=1739092346&width=1296' },
                    { id: 388, name: 'DENIZ UNDAV', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0068_7e4adc29-180b-4711-b571-8903354b7ad7.jpg?v=1739092345&width=1296' },
                    { id: 389, name: 'CHRIS FÜHRICH', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0069_5c5628cf-45b3-466b-a1be-12b73aaef866.jpg?v=1739092346&width=1296' },
                    { id: 390, name: 'ERMEDIN DEMIROVIC', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0070_e9c7961e-b41e-42d7-9cf6-d3b13d36dd53.jpg?v=1739092346&width=1296' }
                ]  },
            // 30. RC SPARTA PRAHA (Sem dados de jogadores na lista)
            { id: 34, name: 'Sparta Praga', players: [
                    { id: 419, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0099_1adea2fb-2736-4076-a367-27e7f8d34346.jpg?v=1739097940&width=1296' },
                    { id: 420, name: 'FILIP PANÁK', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0100_daec472b-232d-42bc-9cf2-297eb0607629.jpg?v=1739097940&width=1296' },
                    { id: 421, name: 'PETER VINDAHL JENSEN', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0101_7e2dbf9e-cc1e-42c2-843e-726477d94943.jpg?v=1739097940&width=1296' },
                    { id: 422, name: 'MARTIN VITÍK', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0102_c1b88e04-e3ba-47ba-8902-613d94eb3467.jpg?v=1739097940&width=1296' },
                    { id: 423, name: 'ASGER SORENSEN', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0103_afd36e92-36c6-4444-a02b-9276d4df3260.jpg?v=1739097940&width=1296' },
                    { id: 424, name: 'MATEJ RYNES', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0104_94358dc3-dc42-436f-b2e3-2e067c2934eb.jpg?v=1739097940&width=1296' },
                    { id: 425, name: 'ÁNGELO PRECIADO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0105_e33b9e4d-7306-4443-8f0a-6e69622ed0c3.jpg?v=1739097940&width=1296' },
                    { id: 426, name: 'KAAN KAIRINEN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0106_2b132333-33e2-4f36-92e9-4e0839e3ec04.jpg?v=1739097940&width=1296' },
                    { id: 427, name: 'QAZIM LACI', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0107_747087e6-234a-4e2b-8772-2319ef473434.jpg?v=1739097940&width=1296' },
                    { id: 428, name: 'LUKÁS HARASLIN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0108_09c73797-2936-4c4d-a7ca-6eb4c0290940.jpg?v=1739097940&width=1296' },
                    { id: 429, name: 'VELJKO BIRMANCEVIC', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0109_4fcca29e-2972-4632-9dfc-63e264c8d9e7.jpg?v=1739097940&width=1296' },
                    { id: 430, name: 'VICTOR OLATUNJI', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0110_4c49e7b3-6c70-4966-bf96-f94dd672c72b.jpg?v=1739097940&width=1296' }
                ] },
            // 31. BSC YOUNG BOYS (Sem dados de jogadores na lista)
            { id: 40, name: 'Young Boys', players: [
                    { id: 431, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0111_638ab5ec-de30-4ad7-ae99-4d820847575b.jpg?v=1739093811&width=1296' },
                    { id: 432, name: 'DAVID VON BALLMOOS', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0112_7197a1ba-2bfe-4cc3-b6ca-c27aeeec4be9.jpg?v=1739093812&width=1296' },
                    { id: 433, name: 'JAOUEN HADJAM', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0113_4d7a83cd-e7fc-49ec-90fc-0ad748798314.jpg?v=1739093811&width=1296' },
                    { id: 434, name: 'MOHAMED ALI CAMARA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0114_239f1085-1c14-43e0-b99c-5df0ef522b44.jpg?v=1739093811&width=1296' },
                    { id: 435, name: 'TANGUY ZOUKROU', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0115_e8298670-5abe-4a69-ad23-754489b32855.jpg?v=1739093811&width=1296' },
                    { id: 436, name: 'LEWIN BLUM', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0116_4dbdbf6d-49d6-468d-9f6d-8a45450ecc7a.jpg?v=1739093812&width=1296' },
                    { id: 437, name: 'SANDRO LAUPER', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0117_13b60de8-93ff-4a06-80ea-7dfcd41a860d.jpg?v=1739093812&width=1296' },
                    { id: 438, name: 'CHEIKH NIASSE', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0118_90be795c-0bc1-42c8-9f79-1d73ac3e2dd8.jpg?v=1739093812&width=1296' },
                    { id: 439, name: 'DARIAN MALES', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0119_2488b13f-080f-4f4d-ad4f-29884f926875.jpg?v=1739093811&width=1296' },
                    { id: 440, name: 'FILIP UGRINIC', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0120_b7d039b0-3f9a-4f97-a929-e4faa0abd6df.jpg?v=1739093812&width=1296' },
                    { id: 441, name: 'JOËL MONTEIRO', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0001_acb399ac-a27f-4de0-a9c8-0de6dc13d885.jpg?v=1739093811&width=1296' },
                    { id: 442, name: 'MESCHACK ELIA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0002_aa58b343-200a-4827-b406-e875c3a9f8b1.jpg?v=1739093811&width=1296' }
                ] },
            // 32. SALZBURG
            { id: 31, name: 'Salzburg', players: [
                    { id: 443, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0003_3cab2e36-e84c-4f9e-ab2d-380e5ddc208c.jpg?v=1739094120&width=1296' },
                    { id: 444, name: 'JANIS BLASWICH', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0004_0d1484e3-504c-4192-8526-8c2303799ac5.jpg?v=1739094120&width=1296' },
                    { id: 445, name: 'SAMSON BAIDOO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0005_2b142017-6b16-4fd1-ac4f-7eb827415396.jpg?v=1739094120&width=1296' },
                    { id: 446, name: 'AMAR DEDIC', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0006_53bd7e30-ccd3-4d48-b8b5-4e965b557745.jpg?v=1739094120&width=1296' },
                    { id: 447, name: 'HENDRY BLANK', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0007_554c558f-ac8f-4e81-b43e-60af0859b9ae.jpg?v=1739094120&width=1296' },
                    { id: 448, name: 'ALEKSA TERZIC', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0008_d7690aa0-4a71-441e-8b5f-86f44e041e5b.jpg?v=1739094119&width=1296' },
                    { id: 449, name: 'MADS BIDSTRUP', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0009_ecfaf218-6542-4ae2-a50e-ecb10d9266d5.jpg?v=1739094120&width=1296' },
                    { id: 450, name: 'LUCAS GOURNA-DOURTH', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0010_7acc3ed2-af71-4877-bab6-95cfada7f307.jpg?v=1739094119&width=1296' },
                    { id: 451, name: 'MAURITS KJAERGAARD', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0011_7a48e119-06b9-4b44-99ee-f0552b6a7c5b.jpg?v=1739094120&width=1296' },
                    { id: 452, name: 'OSCAR GLOUKH', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0012_4d3c571a-ca55-4e8b-88dc-3c8abd78c157.jpg?v=1739094120&width=1296' },
                    { id: 453, name: 'DORGELES NENE', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0013_25a1471d-f410-44f6-bd7f-d6c418cc8348.jpg?v=1739094119&width=1296' },
                    { id: 454, name: 'KARIM KONATE', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0014_ea02e6ae-91ff-4fd7-b51c-638a33600150.jpg?v=1739094120&width=1296' }
                ] },
            // 33. CRVENA ZVEZDA
            { id: 13, name: 'Crvena Zvezda (Estrela Vermelha)', players: [
                    { id: 196, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0015_879d1aa1-24cb-4e57-b086-e03d96f78362.jpg?v=1739094410&width=1296' },
                    { id: 197, name: 'OMRI GLAZER', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0016_bd6c0678-7d14-485a-adde-4536eb31b3d5.jpg?v=1739094410&width=1296' },
                    { id: 198, name: 'NASSER DJIGA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0017_de4daf1f-2d91-4874-a343-5b22a7646aa4.jpg?v=1739094411&width=1296' },
                    { id: 199, name: 'UROS SPAJIC', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0018_60d9814c-9a70-44c4-83bf-824c0993fcaa.jpg?v=1739094410&width=1296' },
                    { id: 200, name: 'YOUNG-WOO SEOL', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0019_c92ee625-9811-4311-a452-0a20b5ce8a32.jpg?v=1739094410&width=1296' },
                    { id: 201, name: 'MILAN RODIC', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0020_8061767d-e8b9-4624-9817-a79e3615e8e2.jpg?v=1739094410&width=1296' },
                    { id: 202, name: 'HWANG IN-BEOM', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0021_10a71dc2-2ede-41e1-bbd5-825b5286f4fa.jpg?v=1739094411&width=1296' },
                    { id: 203, name: 'TIMI MAX ELSNIK', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0022_d50550c7-3530-45a2-ab3a-eec636f58a67.jpg?v=1739094410&width=1296' },
                    { id: 204, name: 'MIRKO IVANIC', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0023_03bd5add-687e-4817-8788-1bdd80c1077e.jpg?v=1739094411&width=1296' },
                    { id: 205, name: 'PETER OLAYINKA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0024_9b853260-4676-4520-b076-09cfbfebaa93.jpg?v=1739094411&width=1296' },
                    { id: 206, name: 'CHERIF NDIAYE', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0025_031cfa96-cfb4-4e86-89cc-e34187e78de5.jpg?v=1739094411&width=1296' },
                    { id: 207, name: 'BRUNO DUARTE', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0026_93925378-6f52-4d0a-bccb-1711698a688d.jpg?v=1739094410&width=1296' }
                ] },
            // 34. GNK ZAGREB
            { id: 16, name: 'GNK Dinamo', players: [
                    { id: 467, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0027_b887ad90-4c82-4fce-a596-7259e084cc08.jpg?v=1739095279&width=1296' },
                    { id: 468, name: 'ARIJAN ADEMI', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0028_f1c70fa2-6598-4359-95f5-2edc5764f229.jpg?v=1739095279&width=1296' },
                    { id: 469, name: 'IVAN NEVISTIC', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0029_596cba56-8468-42cb-b31b-3910ccbb9f90.jpg?v=1739095279&width=1296' },
                    { id: 470, name: 'STEFAN RISTOVSKI', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0030_d412fdc1-400f-412c-b845-048dbf302156.jpg?v=1739095279&width=1296' },
                    { id: 471, name: 'RONAËL PIERRE-GABRIEL', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0031_47ced78f-5d9e-4d93-aff2-a8c16c83fbf5.jpg?v=1739095279&width=1296' },
                    { id: 472, name: 'KEVIN THEOPHILE-CATHERINE', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0032_e17a055a-d0bc-4cd4-8258-7e1b5708ea08.jpg?v=1739095279&width=1296' },
                    { id: 473, name: 'JOSIP MISIC', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0033_de6f3fe0-d28c-42b0-8405-b0b18ef9e71f.jpg?v=1739095279&width=1296' },
                    { id: 474, name: 'MARTIN BATURINA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0034_c3b9a97d-fe58-4b36-b3f8-ec9d25affe57.jpg?v=1739095279&width=1296' },
                    { id: 475, name: 'PETAR SUCIC', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0035_b70b6567-6eb6-4a7a-96f1-a44f9e6efc9a.jpg?v=1739095279&width=1296' },
                    { id: 476, name: 'MARKO PJACA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0036_ad786a89-9ef7-44dd-a584-857dcac7e5b2.jpg?v=1739095279&width=1296' },
                    { id: 477, name: 'BRUNO PETKOVIC', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0037_e2474103-8884-4220-81bb-d9dbb982d1e5.jpg?v=1739095279&width=1296' },
                    { id: 478, name: 'ARBËR HOXHA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0038_44820c48-bcc7-45ef-bbb1-bb430d9e39f7.jpg?v=1739095279&width=1296' }
                ] },
            // 35. LILLE
            { id: 21, name: 'Lille', players: [
                    { id: 479, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0039_abf64d73-2078-4a43-97b1-a8430d596a71.jpg?v=1739095573&width=1296' },
                    { id: 480, name: 'BENJAMIN ANDRÉ', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0040_87bc0dae-4b45-4e50-b177-c38f363b30b4.jpg?v=1739095573&width=1296' },
                    { id: 481, name: 'LUCAS CHEVALIER', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0041_8c9c7093-d8b8-41a1-9c06-3ed6982c89fe.jpg?v=1739095573&width=1296' },
                    { id: 482, name: 'TIAGO SANTOS', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0042_fc762438-a472-4522-a564-55dfef8fdf17.jpg?v=1739095573&width=1296' },
                    { id: 483, name: 'BAFODÉ DIAKATÉ', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0043_de891ff3-741b-434f-8205-ee8f68a25d5a.jpg?v=1739095573&width=1296' },
                    { id: 484, name: 'ALEXSANDRO', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0044_2896ed07-299e-4dd7-9a35-6aa892e7cc23.jpg?v=1739095573&width=1296' },
                    { id: 485, name: 'GABRIEL GUDMUNDSSON', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0045_e946afdf-2a19-4786-aa0c-f735cd16c61c.jpg?v=1739095574&width=1296' },
                    { id: 486, name: 'RÉMY CABELLA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0046_99a77bf1-45b6-4d92-8e76-e1311fe36da1.jpg?v=1739095573&width=1296' },
                    { id: 487, name: 'ANGEL GOMES', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0047_d4cb17c6-d05c-4c90-bff6-12aba715492a.jpg?v=1739095573&width=1296' },
                    { id: 488, name: 'EDON ZHEGROVA', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0048_2939fba7-e2ad-4afe-a336-d8b035575cab.jpg?v=1739095573&width=1296' },
                    { id: 489, name: 'HÁKON HARALDSSON', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0049_2f5002a2-fe67-4405-a6f5-ed87fcbee1af.jpg?v=1739095573&width=1296' },
                    { id: 490, name: 'JONATHAN DAVID', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0050_f41d14ca-150c-4f59-bbad-129b6da907c8.jpg?v=1739095573&width=1296' }
                ] },
            // 36. SLOVAN BRATISLAVA (Adicionado com novo ID 41, pois não estava na lista original)
            { id: 41, name: 'Slovan Bratislava', players: [
                    { id: 491, name: 'ESCUDO', position: 'Emblema', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0051_6cb64efc-99ba-4760-b13b-c029c8e51d25.jpg?v=1739095878&width=1296' },
                    { id: 492, name: 'VLADIMÍR WEISS', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0052_11c971b1-21b1-4971-9e34-48740c1ca2ec.jpg?v=1739095878&width=1296' },
                    { id: 493, name: 'DOMINIK TAKÁC', position: 'GOL', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0053_ad6ae7cc-65fd-4e69-9e01-ff450f50d417.jpg?v=1739095879&width=1296' },
                    { id: 494, name: 'CÉSAR BLACKMAN', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0054_fe36c220-554d-46ec-941c-ea4dbeced248.jpg?v=1739095878&width=1296' },
                    { id: 495, name: 'GURAM KASHIA', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0055_2c8e8d06-b16a-4ad6-89eb-2ae18ac23298.jpg?v=1739095878&width=1296' },
                    { id: 496, name: 'KEVIN WIMMER', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0056_4d7d42ad-4d46-487a-a01b-9e59bccda46b.jpg?v=1739095878&width=1296' },
                    { id: 497, name: 'KENAN BAJRIC', position: 'DEF', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0057_dfc0905a-dda4-457c-ad55-df2df875b96c.jpg?v=1739095878&width=1296' },
                    { id: 498, name: 'TIGRAN BARSEGHYAN', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0058_722c1075-d602-4342-a950-a20df0da571d.jpg?v=1739095878&width=1296' },
                    { id: 499, name: 'MARKO TOLIC', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0059_d5f98465-4911-4c99-ba98-feec922dd435.jpg?v=1739095878&width=1296' },
                    { id: 500, name: 'JURAJ KUCKA', position: 'MC', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0060_db588028-1213-4b6c-93a9-e54385bc5ce0.jpg?v=1739095878&width=1296' },
                    { id: 501, name: 'RÓBERT MAK', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0061_358c82d5-9261-4a6d-aaa8-819a6ac94f03.jpg?v=1739095878&width=1296' },
                    { id: 502, name: 'DAVID STRELEC', position: 'ATA', faceUrl: '', cardUrl: 'https://mascromos.com/cdn/shop/files/Scan_0062_529bf55e-b7dd-46b7-91bf-66ee4f33bdd8.jpg?v=1739095878&width=1296' }
                ] },


            // Clubes que foram removidos para cumprir a nova ordem, mas estão listados no código original (mantidos no final para não perder dados)
            // O ID 1000 (AC Milan) foi reordenado
            // O ID 1001 (Arsenal) foi reordenado
            // O ID 1002 (Aston Villa) foi reordenado
            // O ID 1003 (Atlético de Madrid) foi reordenado
            // O ID 4 (Atalanta) foi reordenado
            // O ID 1005 (Barcelona) foi reordenado
            // O ID 1006 (Bayern de Munique) foi reordenado
            // O ID 7 (Benfica) foi reordenado
            // O ID 8 (Bolonha) foi reordenado
            // O ID 9 (Borussia Dortmund) foi reordenado
            // O ID 10 (Brest) foi reordenado
            // O ID 11 (Club Brugge) foi reordenado
            // O ID 12 (Celtic) foi reordenado
            // O ID 13 (Crvena Zvezda) foi reordenado
            // O ID 14 (Feyenoord) foi reordenado
            // O ID 15 (Girona) foi reordenado
            // O ID 16 (GNK Dinamo) foi reordenado
            // O ID 17 (Inter de Milão) foi reordenado
            // O ID 18 (Juventus) foi reordenado
            // O ID 19 (Leipzig) foi reordenado
            // O ID 20 (Leverkusen) foi reordenado
            // O ID 21 (Lille) foi reordenado
            // O ID 22 (Liverpool) foi reordenado
            // O ID 23 (Man City) foi reordenado
            // O ID 24 (Mónaco) foi reordenado
            // O ID 27 (PSG) foi reordenado
            // O ID 28 (PSV Eindhoven) foi reordenado
            // O ID 30 (Real Madrid) foi reordenado
            // O ID 31 (Salzburg) foi reordenado
            // O ID 32 (Shakhtar Donetsk) foi reordenado
            // O ID 33 (Slavia Praga) foi mantido, mas não estava na ordem solicitada, então movido para o final.

            // O ID 34 (Sparta Praga) foi reordenado
            // O ID 35 (Sporting CP) foi reordenado
            // O ID 36 (Sturm Graz) foi reordenado
            // O ID 37 (Stuttgart) foi reordenado
            // O ID 40 (Young Boys) foi reordenado
        ]
    }
};

// ... (Mantenha todo o código anterior: imports, constantes, EMBLEM_CANDIDATES, albumsData, etc.)

const App = () => {
    const [currentView, setCurrentView] = useState('home');
    const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('authUser');
            if (!saved) return null;
            const parsed = JSON.parse(saved);
            // Migração: se existir email mas faltar username, derivar do email e persistir
            if (parsed && parsed.email && !parsed.username) {
                const derivedUsername = String(parsed.email).split('@')[0];
                const migrated = { ...parsed, username: derivedUsername };
                try {
                    localStorage.setItem('authUser', JSON.stringify(migrated));
                } catch (_) {
                    // ignore persistence errors
                }
                return migrated;
            }
            return parsed;
        } catch (e) {
            return null;
        }
    });
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [userSettings, setUserSettings] = useState(() => {
        try {
            const savedUser = localStorage.getItem('authUser');
            const username = savedUser ? (JSON.parse(savedUser)?.username) : null;
            const key = username ? `userSettings_${username}` : 'userSettings';
            const saved = localStorage.getItem(key);
            return saved ? JSON.parse(saved) : { theme: 'system', language: 'pt', favoriteTeamId: null };
        } catch (e) {
            return { theme: 'system', language: 'pt', favoriteTeamId: null };
        }
    });

    // Helper de tradução simples
    const lang = (userSettings?.language === 'en' || userSettings?.language === 'pt') ? userSettings.language : 'pt';
    const t = (path, params = {}) => {
        const dict = TRANSLATIONS[lang] || TRANSLATIONS.pt;
        const value = path.split('.').reduce((acc, key) => (acc && acc[key] != null ? acc[key] : undefined), dict);
        if (typeof value !== 'string') return path;
        return value.replace(/\{(.*?)\}/g, (_, k) => (params[k] != null ? String(params[k]) : ''));
    };

    // Helpers para coleção por utilizador (namespacing)
    const getCollectionKey = (username) => (username ? `myCollection_${username}` : 'myCollection_guest');
    const loadCollectionForUser = (username) => {
        // Lê e normaliza a coleção para um mapa { [id:number]: count:number }
        const normalize = (val) => {
            try {
                if (Array.isArray(val)) {
                    // legacy: array de IDs únicos
                    const map = {};
                    val.forEach((x) => {
                        const id = parseInt(x, 10);
                        if (Number.isInteger(id)) map[id] = Math.max(1, (map[id] || 0));
                    });
                    return map;
                }
                if (val && typeof val === 'object') {
                    const map = {};
                    Object.entries(val).forEach(([k, v]) => {
                        const id = parseInt(k, 10);
                        const cnt = parseInt(v, 10);
                        if (Number.isInteger(id) && Number.isFinite(cnt) && cnt > 0) {
                            map[id] = cnt;
                        }
                    });
                    return map;
                }
                return {};
            } catch (_) {
                return {};
            }
        };

        try {
            const key = getCollectionKey(username);
            let raw = localStorage.getItem(key);
            // Migração suave: se for convidado e não existir ainda, tenta legacy 'myCollection'
            if (!raw && !username) {
                const legacy = localStorage.getItem('myCollection');
                if (legacy) {
                    raw = legacy;
                }
            }
            const parsed = raw ? JSON.parse(raw) : {};
            const map = normalize(parsed);
            // Persistir de volta no novo formato
            try { localStorage.setItem(key, JSON.stringify(map)); } catch (_) {}
            return map;
        } catch (_) {
            return {};
        }
    };

    // 1. ESTADO PARA A COLEÇÃO (por utilizador)
    // Agora é um mapa { id: count }
    const [collectedStickers, setCollectedStickers] = useState(() => loadCollectionForUser(user?.username));

    // 2. FUNÇÕES PARA GERIR QUANTIDADES
    const persistCollection = (map) => {
        setCollectedStickers(map);
        try {
            const key = getCollectionKey(user?.username);
            localStorage.setItem(key, JSON.stringify(map));
        } catch (_) {}
    };

    const incrementSticker = (id) => {
        if (!user) {
            navigateToAuth('login');
            return;
        }
        const prev = collectedStickers[id] || 0;
        const next = { ...collectedStickers, [id]: prev + 1 };
        persistCollection(next);
    };

    const decrementSticker = (id) => {
        if (!user) {
            navigateToAuth('login');
            return;
        }
        const prev = collectedStickers[id] || 0;
        if (prev <= 1) {
            const { [id]: _, ...rest } = collectedStickers;
            persistCollection(rest);
        } else {
            const next = { ...collectedStickers, [id]: prev - 1 };
            persistCollection(next);
        }
    };

    // Navegação
    const navigateToHome = () => {
        setCurrentView('home');
        setSelectedTeam(null);
        setSearchTerm('');
    };

    const navigateToTeam = (team) => {
        setCurrentView('team');
        setSelectedTeam(team);
    };

    const navigateToAuth = (tab = 'login') => {
        setAuthTab(tab);
        setCurrentView('auth');
    };

    const navigateToTrades = () => {
        setCurrentView('trades');
        setSelectedTeam(null);
        setSearchTerm('');
    };

    const navigateToEvents = () => {
        setCurrentView('events');
        setSelectedTeam(null);
        setSearchTerm('');
    };

    const navigateToDuplicates = () => {
        setCurrentView('duplicates');
        setSelectedTeam(null);
        setSearchTerm('');
    };

    // Swipe da barra de progresso (Home) para abrir Repetidos
    const progressTouchStartXRef = useRef(null);
    const onProgressTouchStart = (e) => {
        if (!user) return; // só faz sentido autenticado
        const t = e.changedTouches?.[0];
        if (t) progressTouchStartXRef.current = t.clientX;
    };
    const onProgressTouchEnd = (e) => {
        if (!user) return;
        const t = e.changedTouches?.[0];
        if (!t || progressTouchStartXRef.current == null) return;
        const dx = t.clientX - progressTouchStartXRef.current;
        if (dx < -50) navigateToDuplicates(); // swipe esquerda
        progressTouchStartXRef.current = null;
    };

    // Persist and apply theme when settings change
    const persistSettings = (settings) => {
        setUserSettings(settings);
        try {
            const username = user?.username;
            const key = username ? `userSettings_${username}` : 'userSettings';
            localStorage.setItem(key, JSON.stringify(settings));
        } catch (_) {}

        // Apply theme to document
        const theme = settings?.theme || 'system';
        if (typeof document !== 'undefined') {
            if (theme === 'system') {
                document.documentElement.removeAttribute('data-theme');
            } else {
                document.documentElement.setAttribute('data-theme', theme);
            }
        }
    };

    // Apply saved theme on mount and when user changes (key may change)
    React.useEffect(() => {
        try {
            const username = user?.username;
            const key = username ? `userSettings_${username}` : 'userSettings';
            const saved = localStorage.getItem(key);
            const settings = saved ? JSON.parse(saved) : userSettings;
            // ensure defaults
            const withDefaults = { theme: 'system', language: 'pt', favoriteTeamId: null, ...settings };
            persistSettings(withDefaults);
        } catch (_) {
            // ignore
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.username]);

    // Recarrega a coleção quando o utilizador muda (login/logout)
    React.useEffect(() => {
        setCollectedStickers(loadCollectionForUser(user?.username));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.username]);

    // Filtros
    // Mostrar apenas as equipas estáticas que têm emblema definido (removidos clubes do backoffice)
    const getFilteredTeams = () => {
        const yearData = albumsData[ACTIVE_YEAR];
        const q = searchTerm.toLowerCase();

        // Filtrar apenas clubes estáticos que têm emblema definido no EMBLEM_CANDIDATES
        const staticTeams = yearData.teams.filter(team => {
            const teamName = team?.name || '';
            const canonical = toCanonicalTeamName(teamName);
            // Verificar se o clube tem emblema definido
            return EMBLEM_CANDIDATES[canonical] || EMBLEM_CANDIDATES[teamName];
        });

        // Aplicar pesquisa por nome da equipa ou por jogadores
        return staticTeams.filter(team =>
            (team.name || '').toLowerCase().includes(q) ||
            (Array.isArray(team.players) && team.players.some(player =>
                (player.name || '').toLowerCase().includes(q)
            ))
        );
    };

    // ===== Clubes (dinâmicos via backend) =====
    const [clubs, setClubs] = useState([]);
    const [clubsLoading, setClubsLoading] = useState(false);
    // Cards dos clubes dinâmicos (carregados do backend quando se entra no clube)
    const [dynamicTeamCards, setDynamicTeamCards] = useState([]);
    const [dynamicTeamLoading, setDynamicTeamLoading] = useState(false);

    const loadClubs = async () => {
        setClubsLoading(true);
        try {
            const url = new URL(`${API_BASE}/clubs`);
            url.searchParams.set('page', '1');
            url.searchParams.set('pageSize', '200'); // mostrar muitos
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

    // Carregar clubes ao entrar na app
    React.useEffect(() => { loadClubs(); }, []);

    // Recarregar clubes quando a app ganha foco, volta a ficar visível
    // ou quando o backoffice sinaliza alterações (via localStorage/evento custom)
    React.useEffect(() => {
        const onFocus = () => { loadClubs(); };
        const onVisibility = () => { if (document.visibilityState === 'visible') loadClubs(); };
        const onStorage = (e) => { if (e.key === 'clubsDirty') loadClubs(); };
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

    // ===== Carregar stickers (cards) para clubes dinâmicos =====
    const getNumericClubIdFromTeam = (team) => {
        if (!team) return null;
        if (typeof team.id === 'string' && team.id.startsWith('club-')) {
            const n = parseInt(String(team.id).slice(5), 10);
            return Number.isInteger(n) ? n : null;
        }
        // alguns casos podem já fornecer o id numérico
        return Number.isInteger(team.id) ? team.id : null;
    };

    const loadCardsForDynamicClub = async (clubId) => {
        if (!Number.isInteger(clubId)) { setDynamicTeamCards([]); return; }
        setDynamicTeamLoading(true);
        try {
            const url = new URL(`${API_BASE}/cards`);
            url.searchParams.set('page', '1');
            url.searchParams.set('pageSize', '200');
            url.searchParams.set('clubId', String(clubId));
            const res = await fetch(url.toString());
            const data = await res.json();
            if (!res.ok) throw new Error(data?.error || 'Falha ao carregar cards');
            const items = Array.isArray(data.items) ? data.items : [];
            // mapear para formato de jogador esperado pelo UI
            const mapped = items
                .filter(it => it && it.stickerId != null)
                .map(it => ({
                    id: it.stickerId,
                    name: it.title || `Sticker #${it.stickerId}`,
                    position: it.position || '0',
                    cardUrl: it.imageUrl || '',
                }));
            setDynamicTeamCards(mapped);
        } catch (e) {
            console.error(e);
            setDynamicTeamCards([]);
        } finally {
            setDynamicTeamLoading(false);
        }
    };

    // Função auxiliar para normalizar nomes (mesma lógica usada em CreateCard)
    const normalizeName = (str) => {
        try {
            return String(str || "")
                .normalize("NFD")
                .replace(/\p{Diacritic}+/gu, "")
                .toLowerCase()
                .replace(/[^a-z0-9\s]/g, " ")
                .replace(/\s+/g, " ")
                .trim();
        } catch {
            return String(str || "").toLowerCase().trim();
        }
    };

    // Carregar cards do backend para a equipa selecionada (mesmo que seja estática)
    React.useEffect(() => {
        if (!selectedTeam) {
            setDynamicTeamCards([]);
            return;
        }

        // Função para encontrar o ID do clube no backend pelo nome da equipa
        const findBackendClubId = async (teamName) => {
            try {
                const url = new URL(`${API_BASE}/clubs`);
                url.searchParams.set('page', '1');
                url.searchParams.set('pageSize', '500');
                const res = await fetch(url.toString());
                const data = await res.json();
                if (!res.ok) return null;
                
                const allClubs = Array.isArray(data.items) ? data.items : [];
                const normTeamName = normalizeName(teamName);
                
                // Tentar encontrar pelo nome exato
                let found = allClubs.find(c => normalizeName(c.name) === normTeamName);
                
                // Se não encontrou, tentar variações parciais
                if (!found) {
                    const wantedWords = normTeamName.split(/\s+/).filter(w => w.length > 2);
                    if (wantedWords.length > 0) {
                        found = allClubs.find(c => {
                            const normClub = normalizeName(c?.name);
                            return wantedWords.some(w => normClub.includes(w)) || 
                                   normClub.split(/\s+/).some(w => normTeamName.includes(w));
                        });
                    }
                }
                
                return found?.id || null;
            } catch (e) {
                console.error('Erro ao procurar clube no backend:', e);
                return null;
            }
        };

        // Carregar cards do backend para a equipa selecionada
        const loadCardsForTeam = async () => {
            if (!selectedTeam?.name) {
                setDynamicTeamCards([]);
                return;
            }

            const backendClubId = await findBackendClubId(selectedTeam.name);
            if (backendClubId) {
                loadCardsForDynamicClub(backendClubId);
            } else {
                setDynamicTeamCards([]);
            }
        };

        loadCardsForTeam();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedTeam?.id, selectedTeam?.name]);

    // Lógica de contagem
    const getTotalStickersCount = () => {
        let total = 0;
        albumsData[ACTIVE_YEAR].teams.forEach(team => {
            total += team.players.length;
        });
        return total;
    };

    const getTeamCollectedCount = (team) => {
        return team.players.filter(p => (collectedStickers[p.id] || 0) > 0).length;
    };

    // Helper para obter metadados (equipa/jogador) por ID
    const getStickerMetaById = (id) => {
        const yearData = albumsData[ACTIVE_YEAR];
        for (const team of yearData.teams) {
            const player = team.players.find(p => p.id === id);
            if (player) return { team, player };
        }
        return null;
    };

    // Renderização condicional
    // Dentro do componente App, procure a função renderHome:

    const renderHome = () => {
        const yearData = albumsData[ACTIVE_YEAR];
        const filteredTeams = getFilteredTeams();

        // Estatísticas Globais
        const totalStickers = getTotalStickersCount();
        const userHas = user ? Object.values(collectedStickers).filter(c => (parseInt(c, 10) || 0) > 0).length : 0;
        const percentage = user ? (totalStickers > 0 ? Math.round((userHas / totalStickers) * 100) : 0) : 0;
        const duplicatesCount = user ? Object.values(collectedStickers).filter(c => (parseInt(c, 10) || 0) > 1).length : 0;

        // Handlers definidos ao nível do componente

        return (
            <>
                {/* INÍCIO DA ALTERAÇÃO: Novo Cartão Champions League */}
                <div className="welcome-card">
                    <div className="welcome-content">
                        {/* Logótipo da Champions (Bola) */}
                        <img
                            src="https://upload.wikimedia.org/wikipedia/commons/d/d1/UEFA_Champions_League_logo_no_text.svg"
                            alt="UCL Logo"
                            className="ucl-logo-hero"
                        />

                        <h2>{t('home.heroTitle')}</h2>
                        <p>{t('home.season', { year: ACTIVE_YEAR })}</p>

                        {/* Área da Barra de Progresso */}
                        <div className="progress-stats" onTouchStart={onProgressTouchStart} onTouchEnd={onProgressTouchEnd}>
                            <div className="progress-header">
                                <span>{t('home.progress')}</span>
                                {user ? (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                        {percentage}% ({userHas}/{totalStickers})
                                        <button
                                            type="button"
                                            className="progress-chip"
                                            title="Ver repetidos"
                                            onClick={navigateToDuplicates}
                                            disabled={!duplicatesCount}
                                        >
                                            Repetidos {duplicatesCount ? `(${duplicatesCount})` : ''}
                                        </button>
                                    </span>
                                ) : (
                                    <span>—</span>
                                )}
                            </div>
                            <div className="progress-bar-container">
                                <div className="progress-fill" style={{ width: `${percentage}%` }}></div>
                            </div>
                        </div>
                    </div>
                </div>
                {/* FIM DA ALTERAÇÃO */}

                <div className="search-box">
                    {/* ... o resto do código da search-box mantém-se igual ... */}
                    <input
                        type="text"
                        placeholder={t('home.searchPlaceholder')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>

                {/* ... o resto do código da grid de equipas mantém-se igual ... */}
                {filteredTeams.length === 0 && searchTerm !== '' ? (
                    // ... código existente ...
                    <div className="empty-state" style={{ padding: '1rem 0', color: 'var(--text-secondary)' }}>
                        {t('home.emptyResults', { query: searchTerm })}
                    </div>
                ) : (
                    <div className="teams-grid">
                        {/* ... código existente do map das equipas ... */}
                        {filteredTeams.map(team => {
                            const teamCollected = getTeamCollectedCount(team);
                            const teamTotal = team.players.length;
                            const isComplete = teamCollected === teamTotal && teamTotal > 0;

                            return (
                                <div
                                    key={team.id}
                                    className="team-card"
                                    onClick={() => { navigateToTeam(team); }}
                                    style={{ border: isComplete ? '2px solid var(--accent-green)' : '1px solid var(--border)' }}
                                >
                                    <div className="team-header">
                                        <h4>{team.name}</h4>
                                        {isComplete && <span style={{color: 'var(--accent-green)', fontSize: '0.8rem'}}>{t('home.completeStar')}</span>}
                                    </div>
                                    <div className="team-stats">
                                        <div
                                            className="team-emblem-space"
                                            style={{
                                                width: '100%',
                                                height: '160px',
                                                borderRadius: '8px',
                                                backgroundColor: 'var(--background)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                padding: '16px',
                                                position: 'relative'
                                            }}
                                        >
                                            {team.logoUrl ? (
                                                <img src={team.logoUrl} alt={team.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                            ) : (
                                                <EmblemImage teamName={team.name} alt={`Emblema de ${team.name}`} />
                                            )}
                                        </div>
                                        <div style={{ marginTop: '10px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                            {(teamTotal > 0 && user) ? (
                                                <>{teamCollected} / {teamTotal} {t('home.stickers')}</>
                                            ) : (
                                                <>—</>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

            </>
        );
    };

    const POSITION_TITLES = TRANSLATIONS[lang].positions;
    const getPositionTitle = (pos) => POSITION_TITLES[pos] || pos;

    const renderTeam = () => {
        if (!selectedTeam) return null;

        // Mesclar jogadores estáticos do App.jsx com cards do backend
        const staticPlayers = selectedTeam.players || [];
        const backendPlayers = dynamicTeamCards || [];
        
        // Criar um mapa dos jogadores estáticos por ID para evitar duplicados
        const staticPlayersMap = new Map();
        staticPlayers.forEach(p => {
            if (p.id != null) {
                staticPlayersMap.set(p.id, p);
            }
        });
        
        // Adicionar jogadores do backend que não estão nos estáticos (ou substituir se tiverem o mesmo ID)
        backendPlayers.forEach(backendPlayer => {
            if (backendPlayer.id != null) {
                // Se já existe um jogador estático com o mesmo ID, manter o estático
                // Caso contrário, adicionar o do backend
                if (!staticPlayersMap.has(backendPlayer.id)) {
                    staticPlayersMap.set(backendPlayer.id, backendPlayer);
                }
            }
        });
        
        // Converter o mapa de volta para array
        const allPlayers = Array.from(staticPlayersMap.values());

        const playersByPosition = {
            '0': allPlayers.filter(p => p.position === '0' || p.position === 'Emblema'),
            'GOL': allPlayers.filter(p => p.position === 'GOL'),
            'DEF': allPlayers.filter(p => p.position === 'DEF'),
            'MC': allPlayers.filter(p => p.position === 'MC'),
            'ATA': allPlayers.filter(p => p.position === 'ATA')
        };

        // Contar jogadores coletados usando allPlayers (que inclui os do backend)
        const teamCollected = allPlayers.filter(p => (collectedStickers[p.id] || 0) > 0).length;

        return (
            <>
                <div className="team-header-card">
                    <div className="team-main-info">
                        <div>
                            <h2>{selectedTeam.name}</h2>
                            <p className="team-subtitle">
                                {user ? (
                                    <>Tens {teamCollected} de {allPlayers.length} cromos</>
                                ) : (
                                    <>—</>
                                )}
                            </p>
                        </div>
                    </div>
                    <button onClick={() => setCurrentView('home')} className="back-btn">
                        {t('team.back')}
                    </button>
                </div>

                <div style={{ textAlign: 'center', margin: '10px 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <i>{t('team.clickHint')}</i>
                </div>

                <div className="players-section">
                    {Object.entries(playersByPosition).map(([position, players]) => (
                        players.length > 0 && (
                            <div key={position} className="position-section">
                                <div className="position-title-row">
                                    <span className="position-chip">{getPositionTitle(position)}</span>
                                </div>
                                <div className="players-grid">
                                    {players.map(player => {
                                        const count = collectedStickers[player.id] || 0;
                                        const isCollected = count > 0;

                                        return (
                                            <div
                                                key={player.id}
                                                // Aplica classes CSS baseadas no estado
                                                className={`player-card ${isCollected ? 'collected' : 'missing'}`}
                                                // Evento de clique para marcar/desmarcar (se convidado, abre login)
                                                onClick={() => incrementSticker(player.id)}
                                            >
                                                {/* Contador de repetidos */}
                                                {isCollected && (
                                                    <div className="count-badge">x{count}</div>
                                                )}
                                                <div className="player-details">
                                                    <h4>{player.name}</h4>
                                                    <p>
                                                        {player.position} • #{player.id || '—'}
                                                    </p>
                                                </div>

                                                <div className="player-media">
                                                    <div className="media-box">
                                                        <div className="media-label">
                                                            {player.position === 'Emblema' ? t('team.emblem') : t('team.card')}
                                                        </div>
                                                        <PlayerImage src={player.cardUrl} alt={`Carta - ${player.name}`} />
                                                    </div>
                                                </div>

                                                {/* Texto de status e controlos de quantidade */}
                                                <div className="collection-status" style={{textAlign: 'center'}}>
                                                    {isCollected ? (
                                                        <span className="status-text-collected">{t('team.inCollection')}</span>
                                                    ) : (
                                                        <span className="status-text-missing">{t('team.missing')}</span>
                                                    )}
                                                    {user && (
                                                        <div className="qty-controls" onClick={(e) => e.stopPropagation()}>
                                                            <button type="button" className="qty-btn" onClick={() => decrementSticker(player.id)}>−</button>
                                                            <span className="qty-value">{count}</span>
                                                            <button type="button" className="qty-btn" onClick={() => incrementSticker(player.id)}>+</button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )
                    ))}
                </div>
            </>
        );
    };

    // Vista de Repetidos
    const renderDuplicates = () => {
        if (!user) return null;
        const items = Object.entries(collectedStickers)
            .map(([id, count]) => ({ id: parseInt(id, 10), count: parseInt(count, 10) || 0 }))
            .filter(x => x.count > 1)
            .map(x => ({ ...x, meta: getStickerMetaById(x.id) }))
            .filter(x => x.meta)
            .sort((a, b) => a.id - b.id);

        return (
            <div className="duplicates-wrapper">
                <div className="team-header-card">
                    <div className="team-main-info">
                        <div>
                            <h2>Repetidos</h2>
                            <p className="team-subtitle">{items.length} cromos com mais de 1 unidade</p>
                        </div>
                    </div>
                    <button onClick={() => setCurrentView('home')} className="back-btn">
                        {t('team.back')}
                    </button>
                </div>

                {items.length === 0 ? (
                    <div className="empty-state" style={{ padding: '1rem 0', color: 'var(--text-secondary)' }}>
                        Não tem repetidos neste momento.
                    </div>
                ) : (
                    <div className="duplicates-list">
                        {items.map(({ id, count, meta }) => (
                            <div key={id} className="duplicate-item">
                                <div className="duplicate-main">
                                    <div className="duplicate-header">
                                        <div className="duplicate-thumb">
                                            {meta.player.cardUrl ? (
                                                <img src={meta.player.cardUrl} alt={`Carta - ${meta.player.name}`} loading="lazy" />
                                            ) : (
                                                <div style={{
                                                    width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    color: 'var(--text-secondary)', fontSize: '0.7rem'
                                                }}>Sem imagem</div>
                                            )}
                                        </div>
                                        <div>
                                            <div className="duplicate-title">
                                                <strong>#{id}</strong> • {meta.player.name}
                                            </div>
                                            <div className="duplicate-sub">{meta.team.name} • {meta.player.position}</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="duplicate-actions">
                                    <div className="count-badge">x{count}</div>
                                    <div className="qty-controls">
                                        <button type="button" className="qty-btn" onClick={() => decrementSticker(id)}>-</button>
                                        <button type="button" className="qty-btn" onClick={() => incrementSticker(id)}>+</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    // Vistas simples de manutenção
    const renderTrades = () => {
        return (
            <div className="maintenance-wrapper">
                <div className="maintenance-card">Futuramente poderá trocar os seus stickers repetidos por novos com outros colecionadores.</div>
            </div>
        );
    };

    const renderEvents = () => {
        return (
            <div className="maintenance-wrapper">
                <div className="maintenance-card">Futuramente poderá participar em eventos locais em que poderá trocar os stickers com outros colecionadores.</div>
            </div>
        );
    };

    const renderAuth = () => {
        const API_BASE = (import.meta?.env?.VITE_API_BASE) || 'http://localhost:4000';
        // If logged in, show Settings (Conta)
        if (user) {
            const yearData = albumsData[ACTIVE_YEAR];
            const allTeams = yearData?.teams || [];

            const onLogout = () => {
                if (!confirm('Terminar sessão?')) return;
                try {
                    localStorage.removeItem('authUser');
                    localStorage.removeItem('authToken');
                } catch (_) {}
                setUser(null);
                navigateToHome();
            };

            const onExportCollection = () => {
                try {
                    const key = getCollectionKey(user?.username);
                    const data = localStorage.getItem(key) || '[]';
                    const blob = new Blob([data], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'colecao.json';
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    URL.revokeObjectURL(url);
                } catch (_) {
                    alert('Não foi possível exportar a coleção.');
                }
            };

            const onImportCollection = async () => {
                const text = prompt('Cole aqui o JSON da sua coleção (pode ser lista de IDs ou mapa {id: quantidade}).');
                if (!text) return;
                try {
                    const parsed = JSON.parse(text);
                    let map = {};
                    if (Array.isArray(parsed)) {
                        // Converter array (possivelmente com repetidos) em mapa de contagens
                        for (const v of parsed) {
                            const id = parseInt(v, 10);
                            if (!Number.isInteger(id)) continue;
                            map[id] = (map[id] || 0) + 1;
                        }
                    } else if (parsed && typeof parsed === 'object') {
                        // Normalizar objeto {id: count}
                        for (const [k, v] of Object.entries(parsed)) {
                            const id = parseInt(k, 10);
                            const cnt = parseInt(v, 10) || 0;
                            if (!Number.isInteger(id) || cnt <= 0) continue;
                            map[id] = cnt;
                        }
                    } else {
                        throw new Error('Formato inválido');
                    }
                    setCollectedStickers(map);
                    try {
                        const key = getCollectionKey(user?.username);
                        localStorage.setItem(key, JSON.stringify(map));
                    } catch (_) {}
                    alert('Coleção importada com sucesso!');
                } catch (e) {
                    alert('JSON inválido. Tente novamente.');
                }
            };

            const onClearCollection = () => {
                if (confirm('Tem a certeza que deseja limpar a coleção? Esta ação é irreversível.')) {
                    setCollectedStickers({});
                    try {
                        const key = getCollectionKey(user?.username);
                        localStorage.setItem(key, JSON.stringify({}));
                    } catch (_) {}
                }
            };

            const handleThemeChange = (e) => {
                persistSettings({ ...userSettings, theme: e.target.value });
            };
            const handleLanguageChange = (e) => {
                persistSettings({ ...userSettings, language: e.target.value });
            };
            const handleFavoriteTeamChange = (e) => {
                const val = e.target.value ? Number(e.target.value) : null;
                persistSettings({ ...userSettings, favoriteTeamId: val });
            };

            return (
                <div className="auth-wrapper">
                    <div className="auth-card settings-card">
                        <div className="auth-tabs">
                            <button type="button" className={`auth-tab active`}>
                                Definições da Conta
                            </button>
                        </div>

                        <div className="settings-section">
                            <h3>Perfil</h3>
                            <div className="settings-row">
                                <div>
                                    <div className="settings-label">Nome de utilizador</div>
                                    <div className="settings-value">{user.username || '—'}</div>
                                </div>
                            </div>
                            <div className="settings-row">
                                <div>
                                    <div className="settings-label">Email</div>
                                    <div className="settings-value">{user.email}</div>
                                </div>
                            </div>
                        </div>

                        <div className="settings-section">
                            <h3>Preferências</h3>
                            <div className="settings-row">
                                <label className="settings-label" htmlFor="theme">Tema</label>
                                <select id="theme" value={userSettings.theme} onChange={handleThemeChange}>
                                    <option value="system">Sistema</option>
                                    <option value="light">Claro</option>
                                    <option value="dark">Escuro</option>
                                </select>
                            </div>
                            <div className="settings-row">
                                <label className="settings-label" htmlFor="language">Idioma</label>
                                <select id="language" value={userSettings.language} onChange={handleLanguageChange}>
                                    <option value="pt">Português</option>
                                    <option value="en">English</option>
                                </select>
                            </div>
                            <div className="settings-row">
                                <label className="settings-label" htmlFor="fav-team">Equipa preferida</label>
                                <select id="fav-team" value={userSettings.favoriteTeamId ?? ''} onChange={handleFavoriteTeamChange}>
                                    <option value="">— Nenhuma —</option>
                                    {allTeams.map(t => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="settings-section">
                            <h3>Coleção</h3>
                            <div className="settings-actions">
                                <button type="button" className="primary-btn" onClick={onExportCollection}>Exportar JSON</button>
                                <button type="button" className="primary-btn" onClick={onImportCollection}>Importar JSON</button>
                                <button type="button" className="danger-btn" onClick={onClearCollection}>Limpar coleção</button>
                            </div>
                        </div>

                        <div className="settings-section">
                            <h3>Sessão</h3>
                            <div className="settings-actions">
                                <button type="button" className="primary-btn" onClick={onLogout}>Terminar sessão</button>
                                <button className="link-btn" onClick={navigateToHome}>Voltar ao início</button>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }
        const onLogin = async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const email = String(form.get('email') || '').trim();
            const password = String(form.get('password') || '');
            if (!email || !password) {
                alert('Preencha email e palavra-passe.');
                return;
            }
            try {
                const res = await fetch(`${API_BASE}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    // Mensagens do servidor: 'Credenciais inválidas.' ou outras
                    alert(data?.error || 'Falha no login.');
                    return;
                }
                const loggedUser = data?.user;
                const token = data?.token;
                if (!loggedUser || !token) {
                    alert('Resposta inválida do servidor.');
                    return;
                }
                setUser(loggedUser);
                try {
                    localStorage.setItem('authUser', JSON.stringify(loggedUser));
                    localStorage.setItem('authToken', token);
                } catch (_) {}
                alert('Login efetuado.');
                navigateToHome();
            } catch (err) {
                alert('Não foi possível ligar ao servidor de autenticação.');
            }
        };

        const onRegister = async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const username = String(form.get('username') || '').trim();
            const email = String(form.get('email') || '').trim();
            const password = String(form.get('password') || '');
            const confirm = String(form.get('confirm') || '');
            if (!username || !email || !password || !confirm) {
                alert('Preencha todos os campos.');
                return;
            }
            if (password !== confirm) {
                alert('As palavras-passe não coincidem.');
                return;
            }
            try {
                const res = await fetch(`${API_BASE}/auth/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email, password })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    alert(data?.error || 'Falha no registo.');
                    return;
                }
                alert('Registo efetuado. Pode iniciar sessão.');
                setAuthTab('login');
            } catch (_) {
                alert('Não foi possível ligar ao servidor de autenticação.');
            }
        };

        return (
            <div className="auth-wrapper">
                <div className="auth-card">
                    <div className="auth-tabs">
                        <button
                            type="button"
                            className={`auth-tab ${authTab === 'login' ? 'active' : ''}`}
                            onClick={() => setAuthTab('login')}
                        >
                            Login
                        </button>
                        <button
                            type="button"
                            className={`auth-tab ${authTab === 'register' ? 'active' : ''}`}
                            onClick={() => setAuthTab('register')}
                        >
                            Registar
                        </button>
                    </div>

                    {authTab === 'login' ? (
                        <form className="auth-form" onSubmit={onLogin}>
                            <div className="form-field">
                                <label htmlFor="login-email">Email</label>
                                <input id="login-email" name="email" type="email" placeholder="voce@exemplo.com" />
                            </div>
                            <div className="form-field">
                                <label htmlFor="login-password">Palavra‑passe</label>
                                <input id="login-password" name="password" type="password" placeholder="••••••••" />
                            </div>
                            <button type="submit" className="primary-btn">Entrar</button>
                        </form>
                    ) : (
                        <form className="auth-form" onSubmit={onRegister}>
                            <div className="form-field">
                                <label htmlFor="reg-username">Nome de utilizador</label>
                                <input id="reg-username" name="username" type="text" placeholder="ex: joaosilva" />
                            </div>
                            <div className="form-field">
                                <label htmlFor="reg-email">Email</label>
                                <input id="reg-email" name="email" type="email" placeholder="voce@exemplo.com" />
                            </div>
                            <div className="form-field">
                                <label htmlFor="reg-password">Palavra‑passe</label>
                                <input id="reg-password" name="password" type="password" placeholder="••••••••" />
                            </div>
                            <div className="form-field">
                                <label htmlFor="reg-confirm">Confirmar palavra‑passe</label>
                                <input id="reg-confirm" name="confirm" type="password" placeholder="••••••••" />
                            </div>
                            <button type="submit" className="primary-btn">Criar conta</button>
                        </form>
                    )}

                    <button className="link-btn" onClick={navigateToHome}>
                        Voltar ao início
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className="app">
            <header className="header">
                <div className="header-content">
                    <div className="logo" onClick={navigateToHome}>
                        <img
                            src="https://upload.wikimedia.org/wikipedia/commons/d/d1/UEFA_Champions_League_logo_no_text.svg"
                            alt="UEFA Champions League"
                        />
                    </div>
                    <div className="header-text">
                        <h1>Minha Caderneta</h1>
                        <p>Champions League {ACTIVE_YEAR}</p>
                    </div>
                </div>
            </header>

            <nav className="nav">
                <div className="nav-left">
                    <button className={`nav-btn ${currentView === 'home' ? 'active' : ''}`} onClick={navigateToHome}>
                        Início
                    </button>
                    <button
                        className={`nav-btn muted ${currentView === 'trades' ? 'active' : ''}`}
                        onClick={navigateToTrades}
                    >
                        Trocas
                    </button>
                    <button
                        className={`nav-btn muted ${currentView === 'events' ? 'active' : ''}`}
                        onClick={navigateToEvents}
                    >
                        Eventos
                    </button>
                    {currentView === 'duplicates' && (
                        <button className="nav-btn active">
                            Repetidos
                        </button>
                    )}
                    {currentView === 'team' && (
                        <button className="nav-btn active">
                            {selectedTeam?.name}
                        </button>
                    )}
                </div>
                <div className="nav-right">
                    {user && (user.email === 'adm@gmail.com') && (
                        <>
                            <a className="nav-btn" href="/admin/cards">Backoffice Cards</a>
                            <a className="nav-btn" href="/admin/clubs">Backoffice Clubs</a>
                        </>
                    )}
                    {user ? (
                        <button className="nav-btn active" onClick={() => navigateToAuth('login')}>
                            {user.username || user.name || user.email}
                        </button>
                    ) : (
                        <button className={`nav-btn ${currentView === 'auth' ? 'active' : ''}`} onClick={() => navigateToAuth('login')}>
                            Conta
                        </button>
                    )}
                </div>
            </nav>

            <main className="main-content">
                {currentView === 'home' && renderHome()}
                {currentView === 'team' && renderTeam()}
                {currentView === 'auth' && renderAuth()}
                {currentView === 'trades' && renderTrades()}
                {currentView === 'events' && renderEvents()}
                {currentView === 'duplicates' && renderDuplicates()}
            </main>

            {/* Overlay de convite a login/registro quando não autenticado */}
            {!user && currentView !== 'auth' && (
                <div className="auth-gate-overlay" role="dialog" aria-modal="true">
                    <div className="auth-gate-card">
                        <h3>Inicie sessão para continuar</h3>
                        <p className="auth-gate-text">Crie conta ou faça login para guardar a sua coleção de cromos.</p>
                        <div className="auth-gate-actions">
                            <button className="primary-btn" onClick={() => navigateToAuth('login')}>Entrar</button>
                            <button className="link-btn" onClick={() => navigateToAuth('register')}>Registar</button>
                        </div>
                    </div>
                </div>
            )}

            <footer className="footer">
                <p>© 2024 Biblioteca de Cromos da Champions</p>
            </footer>
        </div>
    );
};

export default App;