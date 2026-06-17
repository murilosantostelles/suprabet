
import { getAll, getById } from "./api"


export async function getAllEvents() {
    return await getAll("events")
}


export async function getOpenEvents() {
    const events = await getAll("events")
    return events.filter(event => event.status === "open")
}


export async function getOpenEventsBySport(sport) {
    const events = await getOpenEvents()
    if (!sport || sport === "todos") return events
    return events.filter(
        event => event.sport.toLowerCase() === sport.toLowerCase()
    )
}


export async function getEventById(id) {
    return await getById("events", id)
}


export async function getAvailableSports() {
    const events = await getOpenEvents()
    const sports = events.map(event => event.sport)
    return ["Todos", ...new Set(sports)]
}
