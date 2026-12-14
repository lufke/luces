import React, { useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    IconButton,
    MenuItem,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
    useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import AddIcon from '@mui/icons-material/Add'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import SearchIcon from '@mui/icons-material/Search'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import { ItemDialog } from './ItemDialog'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { SummaryRows } from '../common/SummaryRows'
import {
    daysUntil,
    expiryInfo,
    formatCLP,
    formatDate,
    formatQuantity,
    formatUnitCost,
    itemTotal,
} from '../../lib/format'

const compareItems = (a, b, order) => {
    if (order === 'vence') {
        const daysA = daysUntil(a.vence_en)
        const daysB = daysUntil(b.vence_en)
        if (daysA == null && daysB == null) return a.nombre.localeCompare(b.nombre, 'es')
        if (daysA == null) return 1
        if (daysB == null) return -1
        return daysA - daysB
    }

    if (order === 'compra') {
        const dateA = a.comprado_en ?? ''
        const dateB = b.comprado_en ?? ''
        if (dateA === dateB) return a.nombre.localeCompare(b.nombre, 'es')
        return dateB.localeCompare(dateA)
    }

    return a.nombre.localeCompare(b.nombre, 'es')
}

const ExpiryChip = ({ value }) => {
    const info = expiryInfo(value)
    if (!info) return <Typography variant="body2" color="text.secondary">—</Typography>

    return (
        <Chip
            size="small"
            label={info.label}
            color={info.color}
            variant={info.color === 'default' ? 'outlined' : 'filled'}
        />
    )
}

ExpiryChip.propTypes = {
    value: PropTypes.string,
}

export const InventarioTab = ({ items, despensas, onSave, onDelete }) => {
    const theme = useTheme()
    const isMobile = useMediaQuery(theme.breakpoints.down('md'))

    const [search, setSearch] = useState('')
    const [despensaFilter, setDespensaFilter] = useState('all')
    const [categoriaFilter, setCategoriaFilter] = useState('all')
    const [order, setOrder] = useState('nombre')
    const [dialog, setDialog] = useState({ open: false, mode: 'create', item: null })
    const [toDelete, setToDelete] = useState(null)
    const [deleting, setDeleting] = useState(false)
    const [error, setError] = useState(null)

    const categorias = useMemo(() => {
        const values = new Set()
        items.forEach((item) => {
            const categoria = item.categoria?.trim()
            if (categoria) values.add(categoria)
        })
        return Array.from(values).sort((a, b) => a.localeCompare(b, 'es'))
    }, [items])

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase()

        return items
            .filter((item) => {
                if (term) {
                    const haystack = `${item.nombre ?? ''} ${item.categoria ?? ''} ${item.comprado_en_lugar ?? ''}`
                        .toLowerCase()
                    if (!haystack.includes(term)) return false
                }
                if (despensaFilter === 'none' && item.despensa_id) return false
                if (despensaFilter !== 'all' && despensaFilter !== 'none' && item.despensa_id !== despensaFilter) {
                    return false
                }
                if (categoriaFilter !== 'all' && (item.categoria ?? '') !== categoriaFilter) return false
                return true
            })
            .sort((a, b) => compareItems(a, b, order))
    }, [items, search, despensaFilter, categoriaFilter, order])

    const openCreate = () => setDialog({ open: true, mode: 'create', item: null })
    const openEdit = (item) => setDialog({ open: true, mode: 'edit', item })
    const closeDialog = () => setDialog((current) => ({ ...current, open: false }))

    const handleSave = async (values) => {
        setError(null)
        await onSave(dialog.item?.id ?? null, values)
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

    const productTotal = toDelete ? itemTotal(toDelete) : null

    const renderActions = (item) => (
        <Stack direction="row" justifyContent="flex-end">
            <Tooltip title="Editar">
                <IconButton size="small" onClick={() => openEdit(item)} aria-label={`Editar ${item.nombre}`}>
                    <EditOutlinedIcon fontSize="small" />
                </IconButton>
            </Tooltip>
            <Tooltip title="Eliminar">
                <IconButton
                    size="small"
                    color="error"
                    onClick={() => setToDelete(item)}
                    aria-label={`Eliminar ${item.nombre}`}
                >
                    <DeleteOutlineIcon fontSize="small" />
                </IconButton>
            </Tooltip>
        </Stack>
    )

    return (
        <Stack spacing={2.5}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', sm: 'center' }}
            >
                <Typography variant="body2" color="text.secondary">
                    Qué hay, dónde está y cuánto queda. Todo es opcional salvo el nombre.
                </Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                    Nuevo producto
                </Button>
            </Stack>

            {error && (
                <Alert severity="error" onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '2fr 1fr 1fr 1fr' },
                    gap: 1.5,
                }}
            >
                <TextField
                    size="small"
                    label="Buscar"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    InputProps={{ startAdornment: <SearchIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} /> }}
                />
                <TextField
                    select
                    size="small"
                    label="Despensa"
                    value={despensaFilter}
                    onChange={(event) => setDespensaFilter(event.target.value)}
                >
                    <MenuItem value="all">Todas</MenuItem>
                    <MenuItem value="none">Sin despensa</MenuItem>
                    {despensas.map((despensa) => (
                        <MenuItem key={despensa.id} value={despensa.id}>
                            {despensa.nombre}
                        </MenuItem>
                    ))}
                </TextField>
                <TextField
                    select
                    size="small"
                    label="Categoría"
                    value={categoriaFilter}
                    onChange={(event) => setCategoriaFilter(event.target.value)}
                >
                    <MenuItem value="all">Todas</MenuItem>
                    {categorias.map((categoria) => (
                        <MenuItem key={categoria} value={categoria}>
                            {categoria}
                        </MenuItem>
                    ))}
                </TextField>
                <TextField
                    select
                    size="small"
                    label="Orden"
                    value={order}
                    onChange={(event) => setOrder(event.target.value)}
                >
                    <MenuItem value="nombre">Nombre</MenuItem>
                    <MenuItem value="vence">Vencimiento</MenuItem>
                    <MenuItem value="compra">Compra más reciente</MenuItem>
                </TextField>
            </Box>

            {items.length === 0 ? (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                    <Inventory2OutlinedIcon color="disabled" sx={{ fontSize: 48 }} />
                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                        No hay productos todavía.
                    </Typography>
                    <Button sx={{ mt: 2 }} variant="outlined" startIcon={<AddIcon />} onClick={openCreate}>
                        Agregar el primero
                    </Button>
                </Box>
            ) : filtered.length === 0 ? (
                <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
                    <Typography color="text.secondary">Ningún producto coincide con los filtros.</Typography>
                </Paper>
            ) : isMobile ? (
                <Stack spacing={1.5}>
                    {filtered.map((item) => (
                        <Card key={item.id} variant="outlined">
                            <CardContent>
                                <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
                                    <Box sx={{ minWidth: 0 }}>
                                        <Typography fontWeight={600} noWrap title={item.nombre}>
                                            {item.nombre}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {item.despensa?.nombre ?? 'Sin despensa'}
                                            {item.categoria ? ` · ${item.categoria}` : ''}
                                        </Typography>
                                    </Box>
                                    <ExpiryChip value={item.vence_en} />
                                </Stack>

                                <Box
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: '1fr 1fr',
                                        gap: 1,
                                        mt: 1.5,
                                    }}
                                >
                                    <Typography variant="body2" color="text.secondary">
                                        Cantidad: <strong>{formatQuantity(item.cantidad)} {item.unidad}</strong>
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" textAlign="right">
                                        Total: <strong>{formatCLP(itemTotal(item))}</strong>
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Compra: {formatDate(item.comprado_en)}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" textAlign="right">
                                        Unitario: {formatUnitCost(item.costo_unitario)}
                                    </Typography>
                                </Box>

                                {renderActions(item)}
                            </CardContent>
                        </Card>
                    ))}
                </Stack>
            ) : (
                <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Producto</TableCell>
                                <TableCell>Despensa</TableCell>
                                <TableCell align="right">Cantidad</TableCell>
                                <TableCell>Vence</TableCell>
                                <TableCell>Compra</TableCell>
                                <TableCell align="right">Unitario</TableCell>
                                <TableCell align="right">Total</TableCell>
                                <TableCell align="right">Acciones</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filtered.map((item) => (
                                <TableRow key={item.id} hover>
                                    <TableCell sx={{ maxWidth: 260 }}>
                                        <Typography variant="body2" fontWeight={600} noWrap title={item.nombre}>
                                            {item.nombre}
                                        </Typography>
                                        {item.categoria && (
                                            <Typography variant="caption" color="text.secondary">
                                                {item.categoria}
                                            </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell>{item.despensa?.nombre ?? 'Sin despensa'}</TableCell>
                                    <TableCell align="right">
                                        {formatQuantity(item.cantidad)} {item.unidad}
                                    </TableCell>
                                    <TableCell>
                                        <ExpiryChip value={item.vence_en} />
                                    </TableCell>
                                    <TableCell>{formatDate(item.comprado_en)}</TableCell>
                                    <TableCell align="right">{formatUnitCost(item.costo_unitario)}</TableCell>
                                    <TableCell align="right">{formatCLP(itemTotal(item))}</TableCell>
                                    <TableCell align="right">{renderActions(item)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <ItemDialog
                open={dialog.open}
                mode={dialog.mode}
                item={dialog.item}
                despensas={despensas}
                onClose={closeDialog}
                onSubmit={handleSave}
            />

            <ConfirmDialog
                open={Boolean(toDelete)}
                title="Eliminar producto"
                confirmLabel="Eliminar"
                tone="error"
                busy={deleting}
                busyLabel="Eliminando…"
                onCancel={() => setToDelete(null)}
                onConfirm={confirmDelete}
            >
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Esta acción no se puede deshacer. Revisa el total del producto antes de eliminarlo.
                </Typography>
                <SummaryRows
                    rows={[
                        { label: 'Producto', value: toDelete?.nombre ?? '—' },
                        { label: 'Despensa', value: toDelete?.despensa?.nombre ?? 'Sin despensa' },
                        {
                            label: 'Cantidad',
                            value: toDelete
                                ? `${formatQuantity(toDelete.cantidad)} ${toDelete.unidad}`
                                : '—',
                        },
                    ]}
                    total={productTotal == null ? '—' : formatCLP(productTotal)}
                />
            </ConfirmDialog>
        </Stack>
    )
}

InventarioTab.propTypes = {
    items: PropTypes.array.isRequired,
    despensas: PropTypes.array.isRequired,
    onSave: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
}

