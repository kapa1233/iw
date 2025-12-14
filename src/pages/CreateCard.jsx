import { useEffect, useMemo, useState } from "react";
import api from "../services/api"; // ajusta o path se necessário
import { albumsData, ACTIVE_YEAR } from "../App.jsx";

export default function CreateCard({ user }) {
    // Dropdown deve listar apenas clubes estáticos (manuais) definidos em App.jsx
    // Cada clube tem seu ID do App.jsx que será usado para mapear no backend
    const staticTeams = useMemo(() => {
        try {
            const teams = albumsData?.[ACTIVE_YEAR]?.teams || [];
            return teams
                .map(t => ({ 
                    id: t?.id || null, 
                    name: t?.name || "",
                    clubId: t?.clubId || t?.id || null // Usar clubId se existir, senão usar id
                }))
                .filter(t => t.name)
                .sort((a, b) => a.name.localeCompare(b.name));
        } catch {
            return [];
        }
    }, []);
    const [selectedClubId, setSelectedClubId] = useState("");

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [position, setPosition] = useState("");
    const [stickerId, setStickerId] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // 🔐 Permissão admin
    if (!user || user.email !== "adm@gmail.com") {
        return <p>Sem permissões para criar stickers.</p>;
    }

    // util para normalizar nomes e comparar com clubes no backend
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

    // Garante que existe um clube no backend usando o ID do App.jsx
    // NÃO cria novos clubes - apenas usa os que já existem ou foram criados manualmente
    async function ensureClubIdByAppId(appClubId, clubName) {
        if (!appClubId) throw new Error("ID do clube inválido");
        const wantedName = String(clubName || "").trim();
        if (!wantedName) throw new Error("Nome do clube inválido");

        // 1) Carregar todos os clubes existentes do backend
        let allClubs = [];
        try {
            const res = await api.get("/clubs", { params: { page: 1, pageSize: 500 } });
            allClubs = Array.isArray(res.data?.items) ? res.data.items : (Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Erro ao carregar clubes:", err);
            throw new Error("Erro ao carregar clubes do backend");
        }

        // 2) Tentar encontrar pelo nome (normalizado)
        const normWanted = normalizeName(wantedName);
        let found = allClubs.find(c => normalizeName(c?.name) === normWanted);
        
        // 3) Se não encontrou, tentar variações parciais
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

        // 4) Se encontrou, retornar o ID do backend
        if (found?.id != null) {
            return Number(found.id);
        }

        // 5) Se NÃO encontrou, lançar erro - NÃO criar novos clubes automaticamente
        // Apenas clubes criados manualmente no backoffice podem ser usados
        throw new Error(`Clube "${wantedName}" não encontrado no backend. Por favor, crie o clube manualmente no backoffice primeiro.`);
    }

    // 📤 Submeter formulário
    async function handleSubmit(e) {
        e.preventDefault();

        if (!selectedClubId) {
            setError("Seleciona um clube");
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            // Encontrar o clube selecionado no App.jsx
            const selectedTeam = staticTeams.find(t => String(t.clubId || t.id) === String(selectedClubId));
            if (!selectedTeam) {
                throw new Error("Clube selecionado inválido");
            }

            // Garantir que o clube existe no backend (NÃO cria novos - apenas usa existentes)
            const resolvedClubId = await ensureClubIdByAppId(selectedTeam.clubId || selectedTeam.id, selectedTeam.name);
            const numericSticker = stickerId ? parseInt(stickerId, 10) : undefined;
            if (!numericSticker || Number.isNaN(numericSticker)) throw new Error("Indica o ID do sticker");
            if (!position) throw new Error("Indica a posição");

            await api.post("/cards", {
                title,
                description,
                imageUrl,
                position,
                stickerId: numericSticker,
                clubId: resolvedClubId
            });

            setSuccess("Sticker criado com sucesso!");

            // limpar formulário
            setTitle("");
            setDescription("");
            setImageUrl("");
            setPosition("");
            setStickerId("");
            setSelectedClubId("");

        } catch (err) {
            setError(err.response?.data?.error || err.message || "Erro ao criar sticker");
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} style={{ maxWidth: 400 }}>
            <h2>Criar Sticker / Jogador</h2>

            {error && <p style={{ color: "red" }}>{error}</p>}
            {success && <p style={{ color: "green" }}>{success}</p>}

            <input
                type="text"
                placeholder="Nome do jogador"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
            />

            <input
                type="text"
                placeholder="Posição"
                value={position}
                onChange={e => setPosition(e.target.value)}
            />

            <input
                type="text"
                placeholder="Sticker ID (ex: 001)"
                value={stickerId}
                onChange={e => setStickerId(e.target.value)}
            />

            <input
                type="text"
                placeholder="URL da imagem"
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
            />

            <textarea
                placeholder="Descrição"
                value={description}
                onChange={e => setDescription(e.target.value)}
            />

            {/* 🏟️ Seleção de clube (APENAS os clubes do App.jsx - devem existir no backend) */}
            <select
                value={selectedClubId}
                onChange={e => setSelectedClubId(e.target.value)}
                required
            >
                <option value="">Seleciona um clube</option>
                {staticTeams.map(club => (
                    <option key={club.clubId || club.id} value={String(club.clubId || club.id)}>
                        {club.name} {club.clubId || club.id ? `(ID: ${club.clubId || club.id})` : ''}
                    </option>
                ))}
            </select>

            <button type="submit" disabled={loading}>
                {loading ? "A criar..." : "Criar Sticker"}
            </button>
        </form>
    );
}
