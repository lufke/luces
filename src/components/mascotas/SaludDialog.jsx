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
    Stack,
    TextField,
    Typography,
    useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { TIPOS_SALUD } from '../../lib/mascotas'

const EMPTY_FORM = { tipo: '', descripcion: '', fecha: '', tratamiento: '' }

export const SaludDialog = ({ open, mode, registro, onClose, onSubmit }) => {
    const theme = useTheme()
    const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))

    const [form, setForm] = useState(EMPTY_FORM)
    const [error, setError] = useState(null)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (!open) return
        setForm(registro
            ? {
                tipo: registro.tipo ?? '',
                descripcion: registro.descripcion ?? '',
                fecha: registro.fecha ?? '',
                tratamiento: registro.tratamiento ?? '',
            }
            : EMPTY_FORM)
        setError(null)
        setSaving(false)
    }, [open, registro])

    const setField = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        const descripcion = form.descripcion.trim()
        if (!descripcion) {
            setError('La descripción es obligatoria.')
            return
        }

        setSaving(true)
        setError(null)
        try {
            await onSubmit({ ...form, descripcion })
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
                    {mode === 'edit' ? 'Editar registro de salud' : 'Nuevo registro de salud'}
                </DialogTitle>
                <Divider />
                <DialogContent sx={{ flex: '1 1 auto', minHeight: 0, overflowY: 'auto' }}>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        {error && (
                            <Typography color="error" variant="body2">
                                {error}
                            </Typography>
                        )}

                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                                gap: 2,
                            }}
                        >
                            <TextField
                                label="Tipo"
                                value={form.tipo}
                                onChange={setField('tipo')}
                                inputProps={{ list: 'mascota-tipos-salud' }}
                                placeholder="Enfermedad, lesión, control…"
                            />
                            <TextField
                                type="date"
                                label="Fecha"
                                value={form.fecha}
                                onChange={setField('fecha')}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Box>

                        <TextField
                            autoFocus
                            required
                            fullWidth
                            label="Descripción"
                            value={form.descripcion}
                            onChange={setField('descripcion')}
                            multiline
                            minRows={2}
                        />

                        <TextField
                            label="Tratamiento"
                            value={form.tratamiento}
                            onChange={setField('tratamiento')}
                            multiline
                            minRows={2}
                            fullWidth
                        />

                        <datalist id="mascota-tipos-salud">
                            {TIPOS_SALUD.map((tipo) => (
                                <option key={tipo} value={tipo} />
                            ))}
                        </datalist>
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

SaludDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    mode: PropTypes.oneOf(['create', 'edit']).isRequired,
    registro: PropTypes.shape({
        id: PropTypes.string,
        tipo: PropTypes.string,
        descripcion: PropTypes.string,
        fecha: PropTypes.string,
        tratamiento: PropTypes.string,
    }),
    onClose: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
}
