import { getById, patch } from "./api"


export async function getUserById(id) {
    return await getById("users", id)
}


export async function updateUserBalance(userId, novoSaldo) {
    return await patch("users", userId, { balance: novoSaldo })
}