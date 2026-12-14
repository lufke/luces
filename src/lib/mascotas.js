import { daysUntil, formatDate, formatQuantity } from './format'

export const ESPECIES = [
    { value: 'perro', label: 'Perro' },
    { value: 'gato', label: 'Gato' },
]

export const SEXOS = [
    { value: 'macho', label: 'Macho' },
    { value: 'hembra', label: 'Hembra' },
]

export const TIPOS_SALUD = ['Enfermedad', 'Lesión', 'Control', 'Cirugía', 'Alergia', 'Otro']

export const especieLabel = (value) => (
    ESPECIES.find((especie) => especie.value === value)?.label ?? 'Sin especie'
)

export const sexoLabel = (value) => (
    SEXOS.find((sexo) => sexo.value === value)?.label ?? 'Sin especificar'
)

export const formatAge = (fechaNacimiento) => {
    if (!fechaNacimiento) return '—'

    const [year, month, day] = String(fechaNacimiento).slice(0, 10).split('-').map(Number)
    if (!year || !month || !day) return '—'

    const today = new Date()
    let months = (today.getFullYear() - year) * 12 + (today.getMonth() - (month - 1))
    if (today.getDate() < day) months -= 1
    if (months < 0) return '—'

    const years = Math.floor(months / 12)
    const rest = months % 12

    if (years === 0) return `${rest} ${rest === 1 ? 'mes' : 'meses'}`
    if (rest === 0) return `${years} ${years === 1 ? 'año' : 'años'}`
    return `${years} a ${rest} m`
}

export const doseInfo = (value) => {
    const days = daysUntil(value)
    if (days == null) return null
    if (days < 0) return { label: 'Atrasada', color: 'error', days }
    if (days === 0) return { label: 'Hoy', color: 'warning', days }
    if (days <= 30) return { label: `En ${days} d`, color: 'warning', days }
    return { label: formatDate(value), color: 'default', days }
}

export const porcionesPorDia = (comida) => {
    if (comida?.porciones_por_dia == null) return 1
    const value = Number(comida.porciones_por_dia)
    return Number.isFinite(value) ? value : 1
}

export const gramosPorDia = (comida) => (
    (Number(comida?.porcion_gramos) || 0) * porcionesPorDia(comida)
)

export const totalDiario = (comidas) => (comidas ?? []).reduce(
    (sum, comida) => sum + gramosPorDia(comida),
    0,
)

export const porcionesLabel = (value) => {
    const porciones = Number(value)
    const cantidad = Number.isFinite(porciones) ? porciones : 1
    return `${formatQuantity(cantidad)} ${cantidad === 1 ? 'porción' : 'porciones'}/día`
}

export const comidaResumen = (comidas) => {
    const lista = comidas ?? []
    if (lista.length === 0) return '—'

    const nombres = lista
        .map((comida) => comida.alimento?.nombre ?? comida.nombre)
        .filter(Boolean)
        .join(', ')

    const total = totalDiario(lista)
    if (total > 0) return `${nombres || 'Sin nombre'} · ${formatQuantity(total)} g/día`
    return nombres || '—'
}

export const proximaDosis = (vacunas) => {
    const pendientes = (vacunas ?? [])
        .filter((vacuna) => vacuna.proxima_dosis)
        .sort((a, b) => String(a.proxima_dosis).localeCompare(String(b.proxima_dosis)))
    return pendientes[0] ?? null
}
