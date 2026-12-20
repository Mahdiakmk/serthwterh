const BASE = '/api'

async function parse(response) {
  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = null
  }
  if (!response.ok) {
    const error = new Error(data?.error || `http_${response.status}`)
    error.status = response.status
    error.data = data
    throw error
  }
  return data
}

export function api(path, { method = 'GET', body, headers, signal } = {}) {
  const isForm = body instanceof FormData
  return fetch(`${BASE}${path}`, {
    method,
    credentials: 'include',
    signal,
    headers: isForm ? headers : { 'Content-Type': 'application/json', ...headers },
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  }).then(parse)
}

export const apiGet = (path) => api(path)
export const apiPost = (path, body) => api(path, { method: 'POST', body })
export const apiPut = (path, body) => api(path, { method: 'PUT', body })
export const apiPatch = (path, body) => api(path, { method: 'PATCH', body })
export const apiDelete = (path) => api(path, { method: 'DELETE' })
