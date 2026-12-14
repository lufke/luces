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

const EMPTY_FORM = { nombre: '', fecha: '', proxima_dosis: '', notas: '' }

export const VacunaDialog = ({ open, mode, vacuna, onClose, onSubmit }) => {
    const theme = useTheme()
    const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))

    const [form, setForm] = useState(EMPTY_FORM)
    const [error, setError] = useState(null)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (!open) return
        setForm(vacuna
            ? {
                nombre: vacuna.nombre ?? '',
                fecha: vacuna.fecha ?? '',
                proxima_dosis: vacuna.proxima_dosis ?? '',
                notas: vacuna.notas ?? '',
            }
            : EMPTY_FORM)
        setError(null)
        setSaving(false)
    }, [open, vacuna])

    const setField = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        const nombre = form.nombre.trim()
        if (!nombre) {
            setError('El nombre de la vacuna es obligatorio.')
            return
        }

        setSaving(true)
        setError(null)
        try {
            await onSubmit({ ...form, nombre })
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
                    {mode === 'edit' ? 'Editar vacuna' : 'Nueva vacuna'}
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
                            label="Vacuna"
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
                                type="date"
                                label="Fecha aplicada"
                                value={form.fecha}
                                onChange={setField('fecha')}
                                InputLabelProps={{ shrink: true }}
                            />
                            <TextField
                                type="date"
                                label="Próxima dosis"
                                value={form.proxima_dosis}
                                onChange={setField('proxima_dosis')}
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

VacunaDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    mode: PropTypes.oneOf(['create', 'edit']).isRequired,
    vacuna: PropTypes.shape({
        id: PropTypes.string,
        nombre: PropTypes.string,
        fecha: PropTypes.string,
        proxima_dosis: PropTypes.string,
        notas: PropTypes.string,
    }),
    onClose: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
}
