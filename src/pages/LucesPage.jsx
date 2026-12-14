import React, { useCallback, useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import {
    Alert,
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import RefreshIcon from '@mui/icons-material/Refresh'
import AddIcon from '@mui/icons-material/Add'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import LightbulbIcon from '@mui/icons-material/Lightbulb'
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined'
import {
    BRIDGE_BASE_URL,
    addDevice,
    discoverDevices,
    getDiscovered,
    listDevices,
    refreshDevices,
    removeDevice,
    renameDevice,
    setPowerState,
} from '../services/bridge'

const POLL_MS = 5000

const normalizeState = (value) => {
    const state = String(value ?? '').toLowerCase()
    return state === 'on' || state === 'off' ? state : 'unknown'
}

const DeviceCard = ({ device, discovered = false, busy, onToggle, onAdd, onRename, onRemove }) => {
    const state = normalizeState(device.estado)
    const title = device.nombre || device.name || device.id
    const details = discovered
        ? [device.id, device.ip || 'IP desconocida', `PID ${device.pid || '?'}`, `RSSI ${device.rssi ?? '?'}`]
        : [device.source || 'CozyLife', device.id, device.ip || 'IP desconocida', `Estado: ${state}`]

    return (
        <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                    <Typography variant="subtitle1" fontWeight={600} noWrap title={title}>
                        {title}
                    </Typography>
                    {!discovered && (
                        <Chip
                            size="small"
                            label={device.online ? 'online' : 'offline'}
                            color={device.online ? 'success' : 'default'}
                            variant={device.online ? 'filled' : 'outlined'}
                        />
                    )}
                </Stack>
                <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1, wordBreak: 'break-all' }}>
                    {details.join(' · ')}
                </Typography>
            </CardContent>

            <Divider />

            <CardActions sx={{ justifyContent: 'flex-end', gap: 0.5 }}>
                {discovered ? (
                    <Button
                        size="small"
                        startIcon={<AddIcon />}
                        disabled={Boolean(device.configured)}
                        onClick={() => onAdd(device)}
                    >
                        {device.configured ? 'Ya registrado' : 'Agregar'}
                    </Button>
                ) : (
                    <>
                        <Tooltip title={state === 'on' ? 'Apagar' : 'Encender'}>
                            <span>
                                <IconButton
                                    color={state === 'on' ? 'primary' : 'default'}
                                    disabled={busy}
                                    onClick={() => onToggle(device)}
                                    aria-label={state === 'on' ? 'Apagar' : 'Encender'}
                                >
                                    {state === 'on'
                                        ? <LightbulbIcon />
                                        : <LightbulbOutlinedIcon />}
                                </IconButton>
                            </span>
                        </Tooltip>
                        {device.source === 'cozylife' && (
                            <>
                                <Tooltip title="Cambiar nombre">
                                    <IconButton size="small" onClick={() => onRename(device)}>
                                        <EditOutlinedIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Quitar del inventario">
                                    <IconButton size="small" color="error" onClick={() => onRemove(device)}>
                                        <DeleteOutlineIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            </>
                        )}
                    </>
                )}
            </CardActions>
        </Card>
    )
}

DeviceCard.propTypes = {
    device: PropTypes.object.isRequired,
    discovered: PropTypes.bool,
    busy: PropTypes.bool,
    onToggle: PropTypes.func.isRequired,
    onAdd: PropTypes.func.isRequired,
    onRename: PropTypes.func.isRequired,
    onRemove: PropTypes.func.isRequired,
}

const DeviceGrid = ({ devices, emptyText, busyId, ...cardProps }) => (
    <Box
        sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 2,
        }}
    >
        {devices.length === 0
            ? <Typography color="text.secondary">{emptyText}</Typography>
            : devices.map((device) => (
                <DeviceCard
                    key={`${device.source || 'discovered'}-${device.id}`}
                    device={device}
                    busy={busyId === device.id}
                    {...cardProps}
                />
            ))}
    </Box>
)

DeviceGrid.propTypes = {
    devices: PropTypes.array.isRequired,
    emptyText: PropTypes.string.isRequired,
    busyId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
}

export const LucesPage = () => {
    const [devices, setDevices] = useState([])
    const [discovered, setDiscovered] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [message, setMessage] = useState(null)
    const [discovering, setDiscovering] = useState(false)
    const [refreshing, setRefreshing] = useState(false)
    const [busyId, setBusyId] = useState(null)
    const [dialog, setDialog] = useState({ open: false, mode: 'add', device: null, name: '' })
    const [saving, setSaving] = useState(false)

    const load = useCallback(async ({ silent = false } = {}) => {
        if (!silent) setLoading(true)
        try {
            const [registered, detected] = await Promise.all([listDevices(), getDiscovered()])
            setDevices(registered.devices ?? [])
            setDiscovered(detected.devices ?? [])
            setError(null)
        } catch (err) {
            setError(err.message)
        } finally {
            if (!silent) setLoading(false)
        }
    }, [])

    useEffect(() => {
        load()
        const interval = setInterval(() => load({ silent: true }), POLL_MS)
        return () => clearInterval(interval)
    }, [load])

    const handleDiscover = async () => {
        setDiscovering(true)
        setMessage({ severity: 'info', text: 'Enviando broadcast CozyLife y escuchando respuestas…' })
        try {
            await discoverDevices()
            await new Promise((resolve) => setTimeout(resolve, 2500))
            await load()
            setMessage({ severity: 'success', text: 'Descubrimiento CozyLife actualizado.' })
        } catch (err) {
            setMessage({ severity: 'error', text: err.message })
        } finally {
            setDiscovering(false)
        }
    }

    const handleRefresh = async () => {
        setRefreshing(true)
        try {
            await refreshDevices('all')
            await load()
            setMessage({ severity: 'success', text: 'Refresco solicitado.' })
        } catch (err) {
            setMessage({ severity: 'error', text: err.message })
        } finally {
            setRefreshing(false)
        }
    }

    const handleToggle = async (device) => {
        const target = normalizeState(device.estado) === 'on' ? 'off' : 'on'
        setBusyId(device.id)
        try {
            await setPowerState(device.source, device.id, target)
            setMessage({
                severity: 'success',
                text: `Comando ${target === 'on' ? 'encender' : 'apagar'} enviado a ${device.nombre || device.id}.`,
            })
            await new Promise((resolve) => setTimeout(resolve, 800))
            await load()
        } catch (err) {
            setMessage({ severity: 'error', text: err.message })
        } finally {
            setBusyId(null)
        }
    }

    const openDialog = (device, mode) => {
        setDialog({
            open: true,
            mode,
            device,
            name: device.nombre || device.name || device.id,
        })
    }

    const closeDialog = () => setDialog((current) => ({ ...current, open: false }))

    const handleSaveDialog = async (event) => {
        event.preventDefault()
        const name = dialog.name.trim()
        if (!name || !dialog.device) return

        setSaving(true)
        try {
            if (dialog.mode === 'rename') {
                await renameDevice(dialog.device.id, name)
            } else {
                await addDevice(dialog.device.id, name)
            }
            setMessage({
                severity: 'success',
                text: dialog.mode === 'rename'
                    ? `Nombre actualizado a ${name}.`
                    : `${name} agregado al inventario.`,
            })
            closeDialog()
            await load()
        } catch (err) {
            setMessage({ severity: 'error', text: err.message })
        } finally {
            setSaving(false)
        }
    }

    const handleRemove = async (device) => {
        if (!window.confirm(`¿Quitar ${device.nombre || device.id} del inventario local?`)) return

        try {
            await removeDevice(device.id)
            setMessage({ severity: 'success', text: `${device.nombre || device.id} quitado del inventario local.` })
            await load()
        } catch (err) {
            setMessage({ severity: 'error', text: err.message })
        }
    }

    return (
        <Stack spacing={3}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                alignItems={{ xs: 'stretch', sm: 'center' }}
                justifyContent="space-between"
            >
                <Box>
                    <Typography variant="h4" fontWeight={600}>
                        Luces
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Inventario del puente y descubrimiento de equipos CozyLife.
                    </Typography>
                </Box>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                    <Button
                        variant="contained"
                        startIcon={discovering ? <CircularProgress size={18} color="inherit" /> : <SearchIcon />}
                        onClick={handleDiscover}
                        disabled={discovering}
                    >
                        Buscar CozyLife
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={refreshing ? <CircularProgress size={18} color="inherit" /> : <RefreshIcon />}
                        onClick={handleRefresh}
                        disabled={refreshing}
                    >
                        Actualizar estados
                    </Button>
                </Stack>
            </Stack>

            {error && (
                <Alert severity="error">
                    {error}
                    <Typography variant="caption" component="div" sx={{ mt: 0.5 }}>
                        Puente: {BRIDGE_BASE_URL}
                    </Typography>
                </Alert>
            )}

            {message && (
                <Alert severity={message.severity} onClose={() => setMessage(null)}>
                    {message.text}
                </Alert>
            )}

            <Box>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
                    <Typography variant="h6">Registrados</Typography>
                    {loading && <CircularProgress size={20} />}
                </Stack>
                <DeviceGrid
                    devices={devices}
                    emptyText="No hay dispositivos registrados."
                    busyId={busyId}
                    onToggle={handleToggle}
                    onAdd={(device) => openDialog(device, 'add')}
                    onRename={(device) => openDialog(device, 'rename')}
                    onRemove={handleRemove}
                />
            </Box>

            <Box>
                <Typography variant="h6" sx={{ mb: 0.5 }}>Detectados en la red</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    Los equipos CozyLife se agregan de forma explícita.
                </Typography>
                <DeviceGrid
                    devices={discovered}
                    emptyText="Usa “Buscar CozyLife” para iniciar un descubrimiento."
                    discovered
                    busyId={busyId}
                    onToggle={handleToggle}
                    onAdd={(device) => openDialog(device, 'add')}
                    onRename={(device) => openDialog(device, 'rename')}
                    onRemove={handleRemove}
                />
            </Box>

            <Dialog open={dialog.open} onClose={closeDialog} fullWidth maxWidth="xs">
                <Box component="form" onSubmit={handleSaveDialog}>
                    <DialogTitle>
                        {dialog.mode === 'rename' ? 'Cambiar nombre del dispositivo' : 'Agregar dispositivo CozyLife'}
                    </DialogTitle>
                    <DialogContent>
                        <Typography variant="caption" color="text.secondary" component="p" sx={{ mb: 2 }}>
                            ID: {dialog.device?.id}
                            {dialog.device?.ip ? ` · IP: ${dialog.device.ip}` : ''}
                        </Typography>
                        <TextField
                            autoFocus
                            fullWidth
                            label="Nombre del dispositivo"
                            value={dialog.name}
                            onChange={(event) => setDialog((current) => ({ ...current, name: event.target.value }))}
                            inputProps={{ maxLength: 64 }}
                            required
                        />
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={closeDialog} disabled={saving}>Cancelar</Button>
                        <Button type="submit" variant="contained" disabled={saving || !dialog.name.trim()}>
                            {saving ? 'Guardando…' : dialog.mode === 'rename' ? 'Guardar nombre' : 'Agregar'}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>
        </Stack>
    )
}
