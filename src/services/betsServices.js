import { getAll, post, patch, getFiltered } from "./api"
import { verificarConquistas } from "./achievementsService"


export async function getBetsByUser(userId) {
    const bets = await getAll("bets")
    return bets.filter(bet => bet.userId === userId)
}

// cria uma aposta e desconta o saldo do usuário
export async function placeBet({ userId, eventId, option, odd, amount, updateBalance, currentBalance }) {
    if (amount <= 0) throw new Error("O valor da aposta deve ser maior que zero.")
    if (amount > currentBalance) throw new Error("Saldo insuficiente para realizar esta aposta.")

    const novaBet = {
        userId,
        eventId,
        option,
        odd,
        amount,
        status: "pending",
        payout: null,
        createdAt: new Date().toISOString(),
    }

    const betSalva = await post("bets", novaBet)

    const novoSaldo = currentBalance - amount
    await updateBalance(novoSaldo)


    // Verifica conquistas após a aposta     
    const betsAtualizadas = await getBetsByUser(userId)
    await verificarConquistas(userId, betsAtualizadas)

    return betSalva

}


export function calcularResumo(bets) {
    const totalApostado = bets.reduce((acc, bet) => acc + bet.amount, 0)
    const totalGanho = bets
        .filter(bet => bet.status === "won")
        .reduce((acc, bet) => acc + (bet.payout || 0), 0)
    const totalPerdido = bets
        .filter(bet => bet.status === "lost")
        .reduce((acc, bet) => acc + bet.amount, 0)
    const lucroLiquido = totalGanho - totalPerdido

    return { totalApostado, totalGanho, totalPerdido, lucroLiquido }
}

export async function processEventBets(eventId, eventOptions) {
    const allBets = await getAll("bets")
    const eventBets = allBets.filter(bet => bet.eventId === eventId)

    for (const bet of eventBets) {
        const optionInfo = eventOptions.find(opt => opt.label === bet.option)

        if (optionInfo) {
            const newStatus = optionInfo.status
            let payout = null

            if (newStatus === "won") {
                payout = bet.amount * bet.odd
            }

            await patch("bets", bet.id, {
                status: newStatus,
                payout: payout
            })
        }
    }
}

export async function updateUserBalance(userId) {
    const bets = await getAll("bets")
    const userBets = bets.filter(bet => bet.userId === userId)

    let totalGanho = 0
    let totalPerdido = 0

    for (const bet of userBets) {
        if (bet.status === "won" && bet.payout) {
            totalGanho += bet.payout
        } else if (bet.status === "lost") {
            totalPerdido += bet.amount
        }
    }

    let novoSaldo = 1000 + (totalGanho - totalPerdido)

    if (novoSaldo <= 0) {
        novoSaldo = 1000
    }

    await patch("users", userId, { balance: novoSaldo })
}