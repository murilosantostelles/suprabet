import { getAll, getFiltered, post } from "./api"

// Calcula o valor atual de progresso do usuário para uma conquista
function calcularValorAtual(achievement, bets) {
    switch (achievement.type) {
        case "total_bets":
            return bets.length

        case "won_bets":
            return bets.filter((b) => b.status === "won").length

        case "max_single_bet":
            return bets.length > 0 ? Math.max(...bets.map((b) => Number(b.amount))) : 0

        case "net_profit": {
            const ganho = bets
                .filter((b) => b.status === "won")
                .reduce((acc, b) => acc + Number(b.payout || 0), 0)
            const perdido = bets
                .filter((b) => b.status === "lost")
                .reduce((acc, b) => acc + Number(b.amount || 0), 0)
            return ganho - perdido
        }

        default:
            return 0
    }
}

// Busca todas as conquistas disponíveis
export async function getAllAchievements() {
    return await getAll("achievements")
}

// Busca conquistas já desbloqueadas pelo usuário
export async function getUserAchievements(userId) {
    return await getFiltered("userAchievements", { userId })
}

// Verifica e desbloqueia conquistas com base nas apostas do usuário
export async function verificarConquistas(userId, bets) {
    const [todasConquistas, conquistasDoUsuario] = await Promise.all([
        getAllAchievements(),
        getUserAchievements(userId),
    ])

    const idsJaDesbloqueados = new Set(
        conquistasDoUsuario.map((ua) => ua.achievementId)
    )

    const novasConquistas = []

    for (const achievement of todasConquistas) {
        // Pula se já desbloqueada
        if (idsJaDesbloqueados.has(achievement.id)) continue

        const valorAtual = calcularValorAtual(achievement, bets)

        if (valorAtual >= achievement.requirement) {
            const nova = await post("userAchievements", {
                userId,
                achievementId: achievement.id,
                unlockedAt: new Date().toISOString(),
            })
            novasConquistas.push({ ...achievement, ...nova })
        }
    }

    return novasConquistas
}

// Monta o array completo de conquistas com progresso para a tela
export async function getAchievementsComProgresso(userId, bets) {
    const [todasConquistas, conquistasDoUsuario] = await Promise.all([
        getAllAchievements(),
        getUserAchievements(userId),
    ])

    const mapaDesbloqueadas = new Map(
        conquistasDoUsuario.map((ua) => [ua.achievementId, ua.unlockedAt])
    )

    return todasConquistas.map((achievement) => {
        const desbloqueada = mapaDesbloqueadas.has(achievement.id)
        const valorAtual = calcularValorAtual(achievement, bets)
        const progresso = Math.min(
            Math.round((valorAtual / achievement.requirement) * 100),
            100
        )

        return {
            ...achievement,
            desbloqueada,
            valorAtual,
            progresso,
            unlockedAt: mapaDesbloqueadas.get(achievement.id) || null,
        }
    })
}