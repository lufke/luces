import { supabase } from '../lib/supabase'

const DESPENSAS = 'despensas'
const ITEMS = 'despensa_items'

const cleanText = (value) => {
    const text = String(value ?? '').trim()
    return text || null
}

const cleanNumber = (value) => {
    if (value == null || value === '') return null
    const number = Number(value)
    return Number.isFinite(number) ? number : null
}

const unwrap = ({ data, error }) => {
    if (error) throw new Error(error.message || 'No se pudo acceder a la despensa.')
    return data
}

export const buildDespensaPayload = (values) => ({
    nombre: cleanText(values.nombre),
    ubicacion: cleanText(values.ubicacion),
    notas: cleanText(values.notas),
})

export const buildItemPayload = (values) => ({
    nombre: cleanText(values.nombre),
    categoria: cleanText(values.categoria),
    cantidad: cleanNumber(values.cantidad) ?? 1,
    unidad: cleanText(values.unidad) ?? 'unidad',
    vence_en: cleanText(values.vence_en),
    comprado_en: cleanText(values.comprado_en),
    costo_unitario: cleanNumber(values.costo_unitario),
    comprado_en_lugar: cleanText(values.comprado_en_lugar),
    notas: cleanText(values.notas),
    despensa_id: values.despensa_id || null,
})

export const listDespensas = async () => {
    const result = await supabase
        .from(DESPENSAS)
        .select('*')
        .order('nombre', { ascending: true })

    return unwrap(result) ?? []
}

export const createDespensa = async (values) => {
    const result = await supabase
        .from(DESPENSAS)
        .insert(buildDespensaPayload(values))
        .select()
        .single()

    return unwrap(result)
}

export const updateDespensa = async (id, values) => {
    const result = await supabase
        .from(DESPENSAS)
        .update(buildDespensaPayload(values))
        .eq('id', id)
        .select()
        .single()

    return unwrap(result)
}

export const deleteDespensa = async (id) => {
    const result = await supabase.from(DESPENSAS).delete().eq('id', id)
    return unwrap(result)
}

export const listItems = async () => {
    const result = await supabase
        .from(ITEMS)
        .select('*, despensa:despensas(id, nombre)')
        .order('nombre', { ascending: true })

    return unwrap(result) ?? []
}

export const createItem = async (values) => {
    const result = await supabase
        .from(ITEMS)
        .insert(buildItemPayload(values))
        .select()
        .single()

    return unwrap(result)
}

export const updateItem = async (id, values) => {
    const result = await supabase
        .from(ITEMS)
        .update(buildItemPayload(values))
        .eq('id', id)
        .select()
        .single()

    return unwrap(result)
}

export const deleteItem = async (id) => {
    const result = await supabase.from(ITEMS).delete().eq('id', id)
    return unwrap(result)
}
