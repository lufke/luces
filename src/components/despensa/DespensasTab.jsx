import React, { useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import {
    Alert,
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    Chip,
    Divider,
    IconButton,
    Stack,
    Tooltip,
    Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import { DespensaDialog } from './DespensaDialog'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { SummaryRows } from '../common/SummaryRows'
import { formatCLP, itemTotal } from '../../lib/format'

const statsFor = (despensaId, items) => {
    const owned = items.filter((item) => item.despensa_id === despensaId)
    const total = owned.reduce((sum, item) => sum + (itemTotal(item) ?? 0), 0)
    return { count: owned.length, total }
}

export const DespensasTab = ({ despensas, items, onSave, onDelete }) => {
    const [dialog, setDialog] = useState({ open: false, mode: 'create', despensa: null })
    const [toDelete, setToDelete] = useState(null)
    const [deleting, setDeleting] = useState(false)
    const [error, setError] = useState(null)

    const totals = useMemo(
        () => new Map(despensas.map((despensa) => [despensa.id, statsFor(despensa.id, items)])),
        [despensas, items],
    )

    const openCreate = () => setDialog({ open: true, mode: 'create', despensa: null })
    const openEdit = (despensa) => setDialog({ open: true, mode: 'edit', despensa })
    const closeDialog = () => setDialog((current) => ({ ...current, open: false }))

    const handleSave = async (values) => {
        setError(null)
        await onSave(dialog.despensa?.id ?? null, values)
    }

    const confirmDelete = async () => {
        if (!toDelete) return
        setDeleting(true)
        try {
            await onDelete(toDelete.id)
            setToDelete(null)
        } catch (err) {
            setError(err.message)
        } finally {
            setDeleting(false)
        }
    }

    const deleteStats = toDelete ? totals.get(toDelete.id) ?? { count: 0, total: 0 } : null

    return (
        <Stack spacing={2.5}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', sm: 'center' }}
            >
                <Typography variant="body2" color="text.secondary">
                    Organiza tus despensas; los productos son opcionales de asignar.
                </Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                    Nueva despensa
                </Button>
            </Stack>

            {error && (
                <Alert severity="error" onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {despensas.length === 0 ? (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                    <Inventory2OutlinedIcon color="disabled" sx={{ fontSize: 48 }} />
                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                        Todavía no tienes despensas creadas.
                    </Typography>
                    <Button sx={{ mt: 2 }} variant="outlined" startIcon={<AddIcon />} onClick={openCreate}>
                        Crear la primera
                    </Button>
                </Box>
            ) : (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                        gap: 2,
                    }}
                >
                    {despensas.map((despensa) => {
                        const stats = totals.get(despensa.id) ?? { count: 0, total: 0 }
                        return (
                            <Card key={despensa.id} variant="outlined" sx={{ display: 'flex', flexDirection: 'column' }}>
                                <CardContent sx={{ flexGrow: 1 }}>
                                    <Typography variant="h6" fontWeight={600} noWrap title={despensa.nombre}>
                                        {despensa.nombre}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                                        {despensa.ubicacion || 'Sin ubicación'}
                                    </Typography>
                                    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                                        <Chip
                                            size="small"
                                            label={`${stats.count} ${stats.count === 1 ? 'producto' : 'productos'}`}
                                        />
                                        <Chip
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                            label={formatCLP(stats.total)}
                                        />
                                    </Stack>
                                    {despensa.notas && (
                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            component="p"
                                            sx={{ mt: 1.5, whiteSpace: 'pre-wrap' }}
                                        >
                                            {despensa.notas}
                                        </Typography>
                                    )}
                                </CardContent>
                                <Divider />
                                <CardActions sx={{ justifyContent: 'flex-end' }}>
                                    <Tooltip title="Editar">
                                        <IconButton size="small" onClick={() => openEdit(despensa)} aria-label={`Editar ${despensa.nombre}`}>
                                            <EditOutlinedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Eliminar">
                                        <IconButton size="small" color="error" onClick={() => setToDelete(despensa)} aria-label={`Eliminar ${despensa.nombre}`}>
                                            <DeleteOutlineIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </CardActions>
                            </Card>
                        )
                    })}
                </Box>
            )}

            <DespensaDialog
                open={dialog.open}
                mode={dialog.mode}
                despensa={dialog.despensa}
                onClose={closeDialog}
                onSubmit={handleSave}
            />

            <ConfirmDialog
                open={Boolean(toDelete)}
                title="Eliminar despensa"
                confirmLabel="Eliminar"
                tone="error"
                busy={deleting}
                busyLabel="Eliminando…"
                onCancel={() => setToDelete(null)}
                onConfirm={confirmDelete}
            >
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Los productos no se borran: quedarán como “Sin despensa”. Revisa el total antes de continuar.
                </Typography>
                <SummaryRows
                    rows={[
                        { label: 'Despensa', value: toDelete?.nombre ?? '—' },
                        {
                            label: 'Productos',
                            value: `${deleteStats?.count ?? 0}`,
                        },
                    ]}
                    total={formatCLP(deleteStats?.total ?? 0)}
                />
            </ConfirmDialog>
        </Stack>
    )
}

DespensasTab.propTypes = {
    despensas: PropTypes.array.isRequired,
    items: PropTypes.array.isRequired,
    onSave: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
}

