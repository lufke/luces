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

const EMPTY_FORM = { nombre: '', notas: '' }

export const AlimentoDialog = ({ open, mode, alimento, onClose, onSubmit }) => {
    const theme = useTheme()
    const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))

    const [form, setForm] = useState(EMPTY_FORM)
    const [error, setError] = useState(null)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (!open) return
        setForm(alimento
            ? { nombre: alimento.nombre ?? '', notas: alimento.notas ?? '' }
            : EMPTY_FORM)
        setError(null)
        setSaving(false)
    }, [open, alimento])

    const setField = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        const nombre = form.nombre.trim()
        if (!nombre) {
            setError('El nombre del alimento es obligatorio.')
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

                        <TextField
                            autoFocus
                            required
                            fullWidth
                            label="Nombre del alimento"
                            placeholder="Por ejemplo: Dog Chow Adulto"
                            value={form.nombre}
                            onChange={setField('nombre')}
                        />

                        <TextField
                            label="Notas"
                            value={form.notas}
                            onChange={setField('notas')}
                            multiline
                            minRows={2}
                            fullWidth
                            helperText="Marca, tipo de alimento u otra información útil."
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

AlimentoDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    mode: PropTypes.oneOf(['create', 'edit']).isRequired,
    alimento: PropTypes.shape({
        id: PropTypes.string,
        nombre: PropTypes.string,
        notas: PropTypes.string,
    }),
    onClose: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
}
