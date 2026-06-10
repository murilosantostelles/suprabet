const BASE_URL = import.meta.env.VITE_API_URL

export async function getAll(resource) {
  const res = await fetch(`${BASE_URL}/${resource}`)
  return res.json()
}

export async function getFiltered(resource, params) {
  const query = new URLSearchParams(params).toString()
  const res = await fetch(`${BASE_URL}/${resource}?${query}`)
  return res.json()
}

export async function getById(resource, id) {
  const res = await fetch(`${BASE_URL}/${resource}/${id}`)
  return res.json()
}

export async function post(resource, data) {
  const res = await fetch(`${BASE_URL}/${resource}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  return res.json()
}

export async function patch(resource, id, data) {
  const res = await fetch(`${BASE_URL}/${resource}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  return res.json()
}

export async function remove(resource, id) {
  await fetch(`${BASE_URL}/${resource}/${id}`, { method: "DELETE" })
}