const BRIDGE_BASE_URL = (import.meta.env.VITE_BRIDGE_URL || '/bridge-api').replace(/\/$/, '')

async function request(path, options = {}) {
    const response = await fetch(`${BRIDGE_BASE_URL}${path}`, {
        headers: { 'content-type': 'application/json' },
        ...options,
    })

    let payload = {}
    try {
        payload = await response.json()
    } catch {
        payload = {}
    }

    if (!response.ok) {
        throw new Error(payload.error || `Error ${response.status} en el puente de dispositivos.`)
    }

    return payload
}

export const listDevices = () => request('/api/devices')

export const getDiscovered = () => request('/api/discovery')

export const discoverDevices = () => request('/api/discovery', { method: 'POST', body: '{}' })

export const refreshDevices = (source = 'all') => request('/api/refresh', {
    method: 'POST',
    body: JSON.stringify({ source }),
})

export const addDevice = (id, name) => request('/api/devices', {
    method: 'POST',
    body: JSON.stringify({ source: 'cozylife', id, name }),
})

export const renameDevice = (id, name) => request(`/api/devices/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ source: 'cozylife', name }),
})

export const removeDevice = (id) => request(
    `/api/devices/${encodeURIComponent(id)}?source=cozylife`,
    { method: 'DELETE' },
)

export const setPowerState = (source, id, state) => request(
    `/api/devices/${encodeURIComponent(id)}/set`,
    { method: 'POST', body: JSON.stringify({ source, state }) },
)

export { BRIDGE_BASE_URL }
