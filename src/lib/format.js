const clpFormatter = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
})

const clpDetailedFormatter = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
})

const quantityFormatter = new Intl.NumberFormat('es-CL', {
    maximumFractionDigits: 3,
})

const toNumber = (value) => {
    const number = Number(value)
    return Number.isFinite(number) ? number : null
}

export const formatCLP = (value) => {
    const number = toNumber(value)
    return number == null ? '—' : clpFormatter.format(number)
}

export const formatUnitCost = (value) => {
    const number = toNumber(value)
    return number == null ? '—' : clpDetailedFormatter.format(number)
}

export const formatQuantity = (value) => {
    const number = toNumber(value)
    return number == null ? '—' : quantityFormatter.format(number)
}

export const formatDate = (value) => {
    if (!value) return '—'
    const [year, month, day] = String(value).slice(0, 10).split('-')
    if (!year || !month || !day) return '—'
    return `${day}-${month}-${year}`
}

export const parseNumberInput = (raw) => {
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null

    const text = String(raw ?? '')
        .trim()
        .replace(/\s/g, '')
        .replace(/\$/g, '')

    if (!text) return null

    const hasComma = text.includes(',')
    const hasDot = text.includes('.')
    let normalized = text

    if (hasComma && hasDot) {
        normalized = text.replace(/\./g, '').replace(',', '.')
    } else if (hasComma) {
        normalized = text.replace(',', '.')
    } else if (hasDot && /^\d{1,3}(\.\d{3})+$/.test(text)) {
        normalized = text.replace(/\./g, '')
    }

    if (!/^\d+(\.\d+)?$/.test(normalized)) return null

    const number = Number(normalized)
    return Number.isFinite(number) ? number : null
}

export const itemTotal = (item) => {
    if (!item || item.costo_unitario == null) return null
    const cantidad = parseNumberInput(item.cantidad)
    const costo = parseNumberInput(item.costo_unitario)
    if (cantidad == null || costo == null) return null
    return cantidad * costo
}

export const daysUntil = (value) => {
    if (!value) return null
    const [year, month, day] = String(value).slice(0, 10).split('-').map(Number)
    if (!year || !month || !day) return null

    const target = new Date(year, month - 1, day)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return Math.round((target.getTime() - today.getTime()) / 86400000)
}

export const expiryInfo = (value) => {
    const days = daysUntil(value)
    if (days == null) return null
    if (days < 0) return { label: 'Vencido', color: 'error', days }
    if (days === 0) return { label: 'Vence hoy', color: 'warning', days }
    if (days <= 7) return { label: `Vence en ${days} d`, color: 'warning', days }
    return { label: formatDate(value), color: 'default', days }
}
