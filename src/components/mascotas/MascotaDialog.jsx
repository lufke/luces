import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControlLabel,
    MenuItem,
    Stack,
    Switch,
    TextField,
    Typography,
    useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { ESPECIES, SEXOS } from '../../lib/mascotas'
import { parseNumberInput } from '../../lib/format'

const EMPTY_FORM = {
    nombre: '',
    especie: '',
    sexo: '',
    raza: '',
    fecha_nacimiento: '',
    peso: '',
    chip: '',
    fallecido: false,
    notas: '',
}

const toForm = (mascota) => {
    if (!mascota) return EMPTY_FORM

    return {
        nombre: mascota.nombre ?? '',
        especie: mascota.especie ?? '',
        sexo: mascota.sexo ?? '',
        raza: mascota.raza ?? '',
        fecha_nacimiento: mascota.fecha_nacimiento ?? '',
        peso: mascota.peso != null ? String(mascota.peso) : '',
        chip: mascota.chip ?? '',
        fallecido: Boolean(mascota.fallecido),
        notas: mascota.notas ?? '',
    }
}

export const MascotaDialog = ({ open, mode, mascota, onClose, onSubmit }) => {
    const theme = useTheme()
    const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))

    const [form, setForm] = useState(EMPTY_FORM)
    const [error, setError] = useState(null)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (!open) return
        setForm(mode === 'edit' ? toForm(mascota) : EMPTY_FORM)
        setError(null)
        setSaving(false)
    }, [open, mode, mascota])

    const setField = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        const nombre = form.nombre.trim()
        if (!nombre) {
            setError('El nombre es obligatorio.')
            return
        }

        const pesoRaw = form.peso.trim()
        const peso = pesoRaw ? parseNumberInput(pesoRaw) : null
        if (pesoRaw && (peso == null || peso < 0)) {
            setError('El peso debe ser un número mayor o igual a 0.')
            return
        }

        setSaving(true)
        setError(null)
        try {
            await onSubmit({ ...form, nombre, peso })
            onClose()
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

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
                    {mode === 'edit' ? 'Editar mascota' : 'Nueva mascota'}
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
                            label="Nombre"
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
                            <TextField select label="Especie" value={form.especie} onChange={setField('especie')}>
                                <MenuItem value="">Sin especificar</MenuItem>
                                {ESPECIES.map((especie) => (
                                    <MenuItem key={especie.value} value={especie.value}>
                                        {especie.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                            <TextField label="Raza" value={form.raza} onChange={setField('raza')} />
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
                                label="Fecha de nacimiento"
                                value={form.fecha_nacimiento}
                                onChange={setField('fecha_nacimiento')}
                                InputLabelProps={{ shrink: true }}
                            />
                            <TextField
                                label="Peso (kg)"
                                value={form.peso}
                                onChange={setField('peso')}
                                inputProps={{ inputMode: 'decimal' }}
                            />
                        </Box>

                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                                gap: 2,
                            }}
                        >
                            <TextField select label="Sexo" value={form.sexo} onChange={setField('sexo')}>
                                <MenuItem value="">Sin especificar</MenuItem>
                                {SEXOS.map((sexo) => (
                                    <MenuItem key={sexo.value} value={sexo.value}>
                                        {sexo.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                            <TextField label="Chip" value={form.chip} onChange={setField('chip')} />
                        </Box>

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={form.fallecido}
                                    onChange={(event) => setForm((current) => ({
                                        ...current,
                                        fallecido: event.target.checked,
                                    }))}
                                />
                            }
                            label="Fallecido"
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ mt: -1.5 }}>
                            Marca esta opción si la mascota ya no está con nosotros.
                        </Typography>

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

MascotaDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    mode: PropTypes.oneOf(['create', 'edit']).isRequired,
    mascota: PropTypes.shape({
        id: PropTypes.number,
        nombre: PropTypes.string,
        especie: PropTypes.string,
        sexo: PropTypes.string,
        raza: PropTypes.string,
        fecha_nacimiento: PropTypes.string,
        peso: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        chip: PropTypes.string,
        fallecido: PropTypes.bool,
        notas: PropTypes.string,
    }),
    onClose: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
}
