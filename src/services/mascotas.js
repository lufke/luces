import { supabase } from '../lib/supabase'

const MASCOTAS = 'mascotas'
const VACUNAS = 'mascota_vacunas'
const SALUD = 'mascota_salud'
const COMIDAS = 'mascota_comidas'
const ALIMENTOS = 'alimentos'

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
    if (error) throw new Error(error.message || 'No se pudo acceder a las mascotas.')
    return data
}

export const buildMascotaPayload = (values) => ({
    nombre: cleanText(values.nombre),
    especie: values.especie || null,
    sexo: values.sexo || null,
    raza: cleanText(values.raza),
    fecha_nacimiento: cleanText(values.fecha_nacimiento),
    peso: cleanNumber(values.peso),
    chip: cleanText(values.chip),
    fallecido: Boolean(values.fallecido),
    notas: cleanText(values.notas),
})

export const buildComidaPayload = (values) => ({
    alimento_id: values.alimento_id,
    porcion_gramos: cleanNumber(values.porcion_gramos),
    porciones_por_dia: cleanNumber(values.porciones_por_dia) ?? 1,
    notas: cleanText(values.notas),
})

export const buildAlimentoPayload = (values) => ({
    nombre: cleanText(values.nombre),
    notas: cleanText(values.notas),
})

export const buildVacunaPayload = (values) => ({
    nombre: cleanText(values.nombre),
    fecha: cleanText(values.fecha),
    proxima_dosis: cleanText(values.proxima_dosis),
    notas: cleanText(values.notas),
})

export const buildSaludPayload = (values) => ({
    tipo: cleanText(values.tipo),
    descripcion: cleanText(values.descripcion),
    fecha: cleanText(values.fecha),
    tratamiento: cleanText(values.tratamiento),
})

export const listMascotas = async () => {
    const result = await supabase
        .from(MASCOTAS)
        .select('*')
        .order('fallecido', { ascending: true })
        .order('nombre', { ascending: true })

    return unwrap(result) ?? []
}

export const getMascota = async (id) => {
    const result = await supabase
        .from(MASCOTAS)
        .select('*')
        .eq('id', id)
        .maybeSingle()

    return unwrap(result)
}

export const createMascota = async (values) => {
    const result = await supabase
        .from(MASCOTAS)
        .insert(buildMascotaPayload(values))
        .select()
        .single()

    return unwrap(result)
}

export const updateMascota = async (id, values) => {
    const result = await supabase
        .from(MASCOTAS)
        .update(buildMascotaPayload(values))
        .eq('id', id)
        .select()
        .single()

    return unwrap(result)
}

export const deleteMascota = async (id) => {
    const result = await supabase.from(MASCOTAS).delete().eq('id', id)
    return unwrap(result)
}

const sortByAlimento = (comidas) => (comidas ?? []).slice().sort((a, b) => (
    (a.alimento?.nombre ?? '').localeCompare(b.alimento?.nombre ?? '', 'es')
))

export const listTodasLasComidas = async () => {
    const result = await supabase
        .from(COMIDAS)
        .select('*, alimento:alimentos(id, nombre)')
        .order('created_at', { ascending: true })

    return sortByAlimento(unwrap(result))
}

export const listComidas = async (mascotaId) => {
    const result = await supabase
        .from(COMIDAS)
        .select('*, alimento:alimentos(id, nombre)')
        .eq('mascota_id', mascotaId)
        .order('created_at', { ascending: true })

    return sortByAlimento(unwrap(result))
}

export const createComida = async (mascotaId, values) => {
    const result = await supabase
        .from(COMIDAS)
        .insert({ ...buildComidaPayload(values), mascota_id: mascotaId })
        .select('*, alimento:alimentos(id, nombre)')
        .single()

    return unwrap(result)
}

export const updateComida = async (id, values) => {
    const result = await supabase
        .from(COMIDAS)
        .update(buildComidaPayload(values))
        .eq('id', id)
        .select('*, alimento:alimentos(id, nombre)')
        .single()

    return unwrap(result)
}

export const deleteComida = async (id) => {
    const result = await supabase.from(COMIDAS).delete().eq('id', id)
    return unwrap(result)
}

export const listAlimentos = async () => {
    const result = await supabase
        .from(ALIMENTOS)
        .select('*')
        .order('nombre', { ascending: true })

    return unwrap(result) ?? []
}

export const createAlimento = async (values) => {
    const result = await supabase
        .from(ALIMENTOS)
        .insert(buildAlimentoPayload(values))
        .select()
        .single()

    return unwrap(result)
}

export const updateAlimento = async (id, values) => {
    const result = await supabase
        .from(ALIMENTOS)
        .update(buildAlimentoPayload(values))
        .eq('id', id)
        .select()
        .single()

    return unwrap(result)
}

export const deleteAlimento = async (id) => {
    const result = await supabase.from(ALIMENTOS).delete().eq('id', id)
    return unwrap(result)
}

export const ensureAlimento = async (nombre) => {
    const limpio = cleanText(nombre)
    if (!limpio) throw new Error('El nombre del alimento es obligatorio.')

    const existentes = await listAlimentos()
    const encontrado = existentes.find(
        (alimento) => alimento.nombre.trim().toLowerCase() === limpio.toLowerCase(),
    )
    if (encontrado) return encontrado

    try {
        return await createAlimento({ nombre: limpio })
    } catch (err) {
        const reintento = await listAlimentos()
        const creadoPorOtro = reintento.find(
            (alimento) => alimento.nombre.trim().toLowerCase() === limpio.toLowerCase(),
        )
        if (creadoPorOtro) return creadoPorOtro
        throw err
    }
}

export const listTodasLasVacunas = async () => {
    const result = await supabase
        .from(VACUNAS)
        .select('*')
        .order('proxima_dosis', { ascending: true, nullsFirst: false })

    return unwrap(result) ?? []
}

export const listVacunas = async (mascotaId) => {
    const result = await supabase
        .from(VACUNAS)
        .select('*')
        .eq('mascota_id', mascotaId)
        .order('fecha', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false })

    return unwrap(result) ?? []
}

export const createVacuna = async (mascotaId, values) => {
    const result = await supabase
        .from(VACUNAS)
        .insert({ ...buildVacunaPayload(values), mascota_id: mascotaId })
        .select()
        .single()

    return unwrap(result)
}

export const updateVacuna = async (id, values) => {
    const result = await supabase
        .from(VACUNAS)
        .update(buildVacunaPayload(values))
        .eq('id', id)
        .select()
        .single()

    return unwrap(result)
}

export const deleteVacuna = async (id) => {
    const result = await supabase.from(VACUNAS).delete().eq('id', id)
    return unwrap(result)
}

export const listSalud = async (mascotaId) => {
    const result = await supabase
        .from(SALUD)
        .select('*')
        .eq('mascota_id', mascotaId)
        .order('fecha', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false })

    return unwrap(result) ?? []
}

export const createSalud = async (mascotaId, values) => {
    const result = await supabase
        .from(SALUD)
        .insert({ ...buildSaludPayload(values), mascota_id: mascotaId })
        .select()
        .single()

    return unwrap(result)
}

export const updateSalud = async (id, values) => {
    const result = await supabase
        .from(SALUD)
        .update(buildSaludPayload(values))
        .eq('id', id)
        .select()
        .single()

    return unwrap(result)
}

export const deleteSalud = async (id) => {
    const result = await supabase.from(SALUD).delete().eq('id', id)
    return unwrap(result)
}
