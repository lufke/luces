import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import {
    Autocomplete,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Stack,
    TextField,
    Typography,
    useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { formatQuantity, parseNumberInput } from '../../lib/format'

const EMPTY_FORM = { alimento: null, inputValue: '', porcion_gramos: '', porciones_por_dia: '1', notas: '' }

const toForm = (comida, alimentos) => {
    if (!comida) return EMPTY_FORM

    const vinculado = comida.alimento
        ?? (alimentos ?? []).find((item) => item.id === comida.alimento_id)
        ?? comida.nombre
        ?? null
    const nombre = typeof vinculado === 'string' ? vinculado : vinculado?.nombre ?? ''

    return {
        alimento: vinculado,
        inputValue: nombre,
        porcion_gramos: comida.porcion_gramos != null ? String(comida.porcion_gramos) : '',
        porciones_por_dia: comida.porciones_por_dia != null ? String(comida.porciones_por_dia) : '1',
        notas: comida.notas ?? '',
    }
}

export const ComidaDialog = ({ open, mode, comida, alimentos, onClose, onSubmit }) => {
    const theme = useTheme()
    const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))

    const [form, setForm] = useState(EMPTY_FORM)
    const [error, setError] = useState(null)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (!open) return
        setForm(mode === 'edit' ? toForm(comida, alimentos) : EMPTY_FORM)
        setError(null)
        setSaving(false)
    }, [open, mode, comida, alimentos])

    const setField = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        const seleccionado = form.alimento
        const nombre = (
            typeof seleccionado === 'string'
                ? seleccionado
                : seleccionado?.nombre ?? form.inputValue
        ).trim()

        if (!nombre) {
            setError('Elige un alimento del catálogo o escribe uno nuevo.')
            return
        }

        const porcionRaw = form.porcion_gramos.trim()
        const porcion = porcionRaw ? parseNumberInput(porcionRaw) : null
        if (porcionRaw && (porcion == null || porcion < 0)) {
            setError('La porción debe ser un número mayor o igual a 0.')
            return
        }

        const porcionesRaw = form.porciones_por_dia.trim()
        const porciones = porcionesRaw ? parseNumberInput(porcionesRaw) : null
        if (porciones == null || porciones <= 0) {
            setError('Indica cuántas porciones al día (mayor que 0).')
            return
        }

        const alimentoId = seleccionado && typeof seleccionado === 'object'
            ? seleccionado.id
            : null

        setSaving(true)
        setError(null)
        try {
            await onSubmit({
                alimento_id: alimentoId,
                alimento_nombre: alimentoId ? null : nombre,
                porcion_gramos: porcion,
                porciones_por_dia: porciones,
                notas: form.notas,
            })
            onClose()
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    const porcionPreview = parseNumberInput(form.porcion_gramos)
    const porcionesPreview = parseNumberInput(form.porciones_por_dia)
    const totalPreview = porcionPreview != null && porcionesPreview != null && porcionesPreview > 0
        ? porcionPreview * porcionesPreview
        : null

    return (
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
                sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}
            >
                <DialogTitle>
                    {mode === 'edit' ? 'Editar alimento' : 'Nuevo alimento'}
                </DialogTitle>
                <Divider />
                <DialogContent sx={{ flex: '1 1 auto', minHeight: 0, overflowY: 'auto' }}>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        {error && (
                            <Typography color="error" variant="body2">
                                {error}
                            </Typography>
                        )}

                        <Autocomplete
                            autoFocus
                            freeSolo
                            options={alimentos}
                            value={form.alimento}
                            inputValue={form.inputValue}
                            onChange={(_, value) => setForm((current) => ({ ...current, alimento: value }))}
                            onInputChange={(_, value) => setForm((current) => ({ ...current, inputValue: value }))}
                            getOptionLabel={(option) => (
                                typeof option === 'string' ? option : option?.nombre ?? ''
                            )}
                            isOptionEqualToValue={(option, value) => option.id === value?.id}
                            noOptionsText="Sin coincidencias. Escribe el nombre para crearlo."
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    required
                                    label="Alimento"
                                    placeholder="Elige uno o escribe para crearlo"
                                    helperText="Si escribes uno nuevo, se guardará en el catálogo para reutilizarlo."
                                />
                            )}
                        />

                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                                gap: 2,
                            }}
                        >
                            <TextField
                                fullWidth
                                label="Porción (g/porción)"
                                value={form.porcion_gramos}
                                onChange={setField('porcion_gramos')}
                                inputProps={{ inputMode: 'decimal' }}
                                helperText="Gramos de este alimento en cada porción."
                            />

                            <TextField
                                fullWidth
                                required
                                label="Porciones al día"
                                value={form.porciones_por_dia}
                                onChange={setField('porciones_por_dia')}
                                inputProps={{ inputMode: 'decimal' }}
                                helperText="Cuántas veces al día sirves esta porción."
                            />
                        </Box>

                        {totalPreview != null && (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: -1 }}>
                                Total al día: {formatQuantity(totalPreview)} g
                            </Typography>
                        )}

                        <TextField
                            label="Notas"
                            value={form.notas}
                            onChange={setField('notas')}
                            multiline
                            minRows={2}
                            fullWidth
                        />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2, flexShrink: 0 }}>
                    <Button onClick={onClose} disabled={saving}>
                        Cancelar
                    </Button>
                    <Button type="submit" variant="contained" disabled={saving}>
                        {saving ? 'Guardando…' : 'Guardar'}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    )
}

ComidaDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    mode: PropTypes.oneOf(['create', 'edit']).isRequired,
    comida: PropTypes.shape({
        id: PropTypes.string,
        alimento_id: PropTypes.string,
        alimento: PropTypes.shape({
            id: PropTypes.string,
            nombre: PropTypes.string,
        }),
        nombre: PropTypes.string,
        porcion_gramos: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        porciones_por_dia: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        notas: PropTypes.string,
    }),
    alimentos: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string,
        nombre: PropTypes.string,
    })),
    onClose: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
}

ComidaDialog.defaultProps = {
    alimentos: [],
}
