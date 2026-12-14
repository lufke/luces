import React, { useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    MenuItem,
    Stack,
    TextField,
    Typography,
    useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { SummaryRows } from '../common/SummaryRows'
import {
    formatCLP,
    formatDate,
    formatQuantity,
    formatUnitCost,
    itemTotal,
    parseNumberInput,
} from '../../lib/format'

const UNIDADES = ['unidad', 'kg', 'g', 'L', 'ml', 'paquete', 'lata', 'caja', 'botella']
const CATEGORIAS = [
    'Alimentos',
    'Bebidas',
    'Limpieza',
    'Aseo',
    'Cuidado personal',
    'Congelados',
    'Mascotas',
    'Otros',
]

const EMPTY_FORM = {
    nombre: '',
    categoria: '',
    cantidad: '1',
    unidad: 'unidad',
    vence_en: '',
    comprado_en: '',
    costo_unitario: '',
    comprado_en_lugar: '',
    notas: '',
    despensa_id: '',
}

const toForm = (item) => {
    if (!item) return EMPTY_FORM

    return {
        nombre: item.nombre ?? '',
        categoria: item.categoria ?? '',
        cantidad: item.cantidad != null ? String(item.cantidad) : '1',
        unidad: item.unidad ?? 'unidad',
        vence_en: item.vence_en ?? '',
        comprado_en: item.comprado_en ?? '',
        costo_unitario: item.costo_unitario != null ? String(item.costo_unitario) : '',
        comprado_en_lugar: item.comprado_en_lugar ?? '',
        notas: item.notas ?? '',
        despensa_id: item.despensa_id ?? '',
    }
}

const text = (value) => {
    const trimmed = String(value ?? '').trim()
    return trimmed || '—'
}

export const ItemDialog = ({ open, mode, item, despensas, onClose, onSubmit }) => {
    const theme = useTheme()
    const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))

    const [form, setForm] = useState(EMPTY_FORM)
    const [error, setError] = useState(null)
    const [saving, setSaving] = useState(false)
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [pending, setPending] = useState(null)

    useEffect(() => {
        if (!open) return
        setForm(mode === 'edit' ? toForm(item) : EMPTY_FORM)
        setError(null)
        setConfirmOpen(false)
        setPending(null)
        setSaving(false)
    }, [open, mode, item])

    const setField = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }))
    }

    const liveTotal = useMemo(
        () => itemTotal({
            cantidad: parseNumberInput(form.cantidad),
            costo_unitario: parseNumberInput(form.costo_unitario),
        }),
        [form.cantidad, form.costo_unitario],
    )

    const despensaName = (id) => despensas.find((despensa) => despensa.id === id)?.nombre

    const handleSubmit = (event) => {
        event.preventDefault()

        const nombre = form.nombre.trim()
        if (!nombre) {
            setError('El nombre del producto es obligatorio.')
            return
        }

        const cantidadRaw = form.cantidad.trim()
        const cantidad = cantidadRaw ? parseNumberInput(cantidadRaw) : 1
        if (cantidad == null || cantidad < 0) {
            setError('La cantidad debe ser un número mayor o igual a 0.')
            return
        }

        const costoRaw = form.costo_unitario.trim()
        const costo = costoRaw ? parseNumberInput(costoRaw) : null
        if (costoRaw && (costo == null || costo < 0)) {
            setError('El costo unitario debe ser un número mayor o igual a 0.')
            return
        }

        setError(null)
        setPending({ ...form, nombre, cantidad, costo_unitario: costo })
        setConfirmOpen(true)
    }

    const handleConfirm = async () => {
        if (!pending) return

        setSaving(true)
        try {
            await onSubmit(pending)
            setConfirmOpen(false)
            setPending(null)
            onClose()
        } catch (err) {
            setError(err.message)
            setConfirmOpen(false)
        } finally {
            setSaving(false)
        }
    }

    const pendingTotal = pending
        ? itemTotal({
            cantidad: pending.cantidad,
            costo_unitario: pending.costo_unitario,
        })
        : null

    return (
        <>
            <Dialog
                open={open}
                onClose={saving ? undefined : onClose}
                fullWidth
                fullScreen={fullScreen}
                maxWidth="sm"
            >
                <Box
                    component="form"
                    onSubmit={handleSubmit}
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                        minHeight: 0,
                    }}
                >
                    <DialogTitle>
                        {mode === 'edit' ? 'Editar producto' : 'Nuevo producto'}
                    </DialogTitle>
                    <Divider />
                    <DialogContent sx={{ flex: '1 1 auto', minHeight: 0, overflowY: 'auto' }}>
                        <Stack spacing={2} sx={{ pt: 1 }}>
                            {error && (
                                <Typography color="error" variant="body2">
                                    {error}
                                </Typography>
                            )}

                            <TextField
                                autoFocus
                                required
                                fullWidth
                                label="Nombre del producto"
                                value={form.nombre}
                                onChange={setField('nombre')}
                            />

                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                                    gap: 2,
                                }}
                            >
                                <TextField
                                    label="Categoría"
                                    value={form.categoria}
                                    onChange={setField('categoria')}
                                    inputProps={{ list: 'despensa-categorias' }}
                                />
                                <TextField
                                    select
                                    label="Despensa"
                                    value={form.despensa_id}
                                    onChange={setField('despensa_id')}
                                >
                                    <MenuItem value="">Sin despensa</MenuItem>
                                    {despensas.map((despensa) => (
                                        <MenuItem key={despensa.id} value={despensa.id}>
                                            {despensa.nombre}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Box>

                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                                    gap: 2,
                                }}
                            >
                                <TextField
                                    label="Cantidad"
                                    value={form.cantidad}
                                    onChange={setField('cantidad')}
                                    inputProps={{ inputMode: 'decimal' }}
                                />
                                <TextField
                                    label="Unidad"
                                    value={form.unidad}
                                    onChange={setField('unidad')}
                                    inputProps={{ list: 'despensa-unidades' }}
                                />
                            </Box>

                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                                    gap: 2,
                                }}
                            >
                                <TextField
                                    label="Costo unitario (CLP)"
                                    value={form.costo_unitario}
                                    onChange={setField('costo_unitario')}
                                    inputProps={{ inputMode: 'decimal' }}
                                    helperText={`Total: ${liveTotal == null ? '—' : formatCLP(liveTotal)}`}
                                />
                                <TextField
                                    label="Comprado en"
                                    value={form.comprado_en_lugar}
                                    onChange={setField('comprado_en_lugar')}
                                />
                            </Box>

                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                                    gap: 2,
                                }}
                            >
                                <TextField
                                    type="date"
                                    label="Fecha de compra"
                                    value={form.comprado_en}
                                    onChange={setField('comprado_en')}
                                    InputLabelProps={{ shrink: true }}
                                />
                                <TextField
                                    type="date"
                                    label="Vence"
                                    value={form.vence_en}
                                    onChange={setField('vence_en')}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Box>

                            <TextField
                                label="Notas"
                                value={form.notas}
                                onChange={setField('notas')}
                                multiline
                                minRows={2}
                                fullWidth
                            />

                            <datalist id="despensa-unidades">
                                {UNIDADES.map((unidad) => (
                                    <option key={unidad} value={unidad} />
                                ))}
                            </datalist>
                            <datalist id="despensa-categorias">
                                {CATEGORIAS.map((categoria) => (
                                    <option key={categoria} value={categoria} />
                                ))}
                            </datalist>
                        </Stack>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2, flexShrink: 0 }}>
                        <Button onClick={onClose} disabled={saving}>
                            Cancelar
                        </Button>
                        <Button type="submit" variant="contained" disabled={saving}>
                            Continuar
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>

            <ConfirmDialog
                open={confirmOpen}
                title={mode === 'edit' ? 'Confirmar cambios' : 'Confirmar nuevo producto'}
                confirmLabel={mode === 'edit' ? 'Guardar cambios' : 'Agregar producto'}
                busy={saving}
                busyLabel="Guardando…"
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleConfirm}
            >
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Revisa los datos y valida el total antes de guardar.
                </Typography>
                <SummaryRows
                    rows={[
                        { label: 'Producto', value: text(pending?.nombre) },
                        {
                            label: 'Despensa',
                            value: pending?.despensa_id
                                ? text(despensaName(pending.despensa_id))
                                : 'Sin despensa',
                        },
                        {
                            label: 'Cantidad',
                            value: `${formatQuantity(pending?.cantidad)} ${text(pending?.unidad)}`,
                        },
                        { label: 'Costo unitario', value: formatUnitCost(pending?.costo_unitario) },
                        { label: 'Vence', value: formatDate(pending?.vence_en) },
                        { label: 'Compra', value: formatDate(pending?.comprado_en) },
                    ]}
                    total={pendingTotal == null ? '—' : formatCLP(pendingTotal)}
                />
            </ConfirmDialog>
        </>
    )
}

ItemDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    mode: PropTypes.oneOf(['create', 'edit']).isRequired,
    item: PropTypes.shape({
        id: PropTypes.string,
        nombre: PropTypes.string,
        categoria: PropTypes.string,
        cantidad: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        unidad: PropTypes.string,
        vence_en: PropTypes.string,
        comprado_en: PropTypes.string,
        costo_unitario: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        comprado_en_lugar: PropTypes.string,
        notas: PropTypes.string,
        despensa_id: PropTypes.string,
    }),
    despensas: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.string, nombre: PropTypes.string }))
        .isRequired,
    onClose: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
}

