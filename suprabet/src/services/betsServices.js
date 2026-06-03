import { getAll, post, patch } from "./api"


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