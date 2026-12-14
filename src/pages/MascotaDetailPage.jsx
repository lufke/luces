import React, { useCallback, useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { useNavigate, useParams } from 'react-router-dom'
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Divider,
    IconButton,
    Paper,
    Stack,
    Tab,
    Tabs,
    Tooltip,
    Typography,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import AddIcon from '@mui/icons-material/Add'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import PetsOutlinedIcon from '@mui/icons-material/PetsOutlined'
import { MascotaDialog } from '../components/mascotas/MascotaDialog'
import { ComidaDialog } from '../components/mascotas/ComidaDialog'
import { VacunaDialog } from '../components/mascotas/VacunaDialog'
import { SaludDialog } from '../components/mascotas/SaludDialog'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import {
    createComida,
    createSalud,
    createVacuna,
    deleteComida,
    deleteMascota,
    deleteSalud,
    deleteVacuna,
    ensureAlimento,
    getMascota,
    listAlimentos,
    listComidas,
    listSalud,
    listVacunas,
    updateComida,
    updateMascota,
    updateSalud,
    updateVacuna,
} from '../services/mascotas'
import {
    comidaResumen,
    doseInfo,
    especieLabel,
    formatAge,
    porcionesLabel,
    sexoLabel,
    totalDiario,
} from '../lib/mascotas'
import { formatDate, formatQuantity } from '../lib/format'

const InfoItem = ({ label, value }) => (
    <Box>
        <Typography variant="caption" color="text.secondary" display="block">
            {label}
        </Typography>
        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {value || '—'}
        </Typography>
    </Box>
)

InfoItem.propTypes = {
    label: PropTypes.string.isRequired,
    value: PropTypes.node,
}

const EntryCard = ({ children }) => (
    <Paper variant="outlined" sx={{ p: 2 }}>
        {children}
    </Paper>
)

EntryCard.propTypes = {
    children: PropTypes.node.isRequired,
}

const entryActions = (onEdit, onDelete, label) => (
    <Stack direction="row">
        <Tooltip title="Editar">
            <IconButton size="small" onClick={onEdit} aria-label={`Editar ${label}`}>
                <EditOutlinedIcon fontSize="small" />
            </IconButton>
        </Tooltip>
        <Tooltip title="Eliminar">
            <IconButton size="small" color="error" onClick={onDelete} aria-label={`Eliminar ${label}`}>
                <DeleteOutlineIcon fontSize="small" />
            </IconButton>
        </Tooltip>
    </Stack>
)

export const MascotaDetailPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()

    const [mascota, setMascota] = useState(null)
    const [vacunas, setVacunas] = useState([])
    const [salud, setSalud] = useState([])
    const [comidas, setComidas] = useState([])
    const [alimentos, setAlimentos] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [tab, setTab] = useState(0)

    const [mascotaDialog, setMascotaDialog] = useState(false)
    const [comidaDialog, setComidaDialog] = useState({ open: false, mode: 'create', comida: null })
    const [vacunaDialog, setVacunaDialog] = useState({ open: false, mode: 'create', vacuna: null })
    const [saludDialog, setSaludDialog] = useState({ open: false, mode: 'create', registro: null })
    const [deleteTarget, setDeleteTarget] = useState(null)
    const [deleting, setDeleting] = useState(false)

    const load = useCallback(async () => {
        setLoading(true)
        try {
            const pet = await getMascota(id)
            if (!pet) {
                setMascota(null)
                setVacunas([])
                setSalud([])
                setComidas([])
                setAlimentos([])
                setError(null)
                return
            }

            const [doses, records, foods, catalogo] = await Promise.all([
                listVacunas(pet.id),
                listSalud(pet.id),
                listComidas(pet.id),
                listAlimentos(),
            ])
            setMascota(pet)
            setVacunas(doses)
            setSalud(records)
            setComidas(foods)
            setAlimentos(catalogo)
            setError(null)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [id])

    useEffect(() => {
        load()
    }, [load])

    const refreshVacunas = async () => setVacunas(await listVacunas(id))
    const refreshSalud = async () => setSalud(await listSalud(id))
    const refreshComidas = async () => setComidas(await listComidas(id))
    const refreshAlimentos = async () => setAlimentos(await listAlimentos())

    const saveMascota = async (values) => {
        await updateMascota(mascota.id, values)
        await load()
    }

    const saveComida = async (values) => {
        const alimento = values.alimento_id
            ? { id: values.alimento_id }
            : await ensureAlimento(values.alimento_nombre)

        const yaAsignado = comidas.some((comida) => (
            comida.alimento_id === alimento.id && comida.id !== comidaDialog.comida?.id
        ))
        if (yaAsignado) {
            throw new Error('Ese alimento ya está asignado a esta mascota.')
        }

        const payload = { ...values, alimento_id: alimento.id }
        if (comidaDialog.comida?.id) {
            await updateComida(comidaDialog.comida.id, payload)
        } else {
            await createComida(mascota.id, payload)
        }
        await Promise.all([refreshComidas(), refreshAlimentos()])
    }

    const saveVacuna = async (values) => {
        if (vacunaDialog.vacuna?.id) {
            await updateVacuna(vacunaDialog.vacuna.id, values)
        } else {
            await createVacuna(mascota.id, values)
        }
        await refreshVacunas()
    }

    const saveSalud = async (values) => {
        if (saludDialog.registro?.id) {
            await updateSalud(saludDialog.registro.id, values)
        } else {
            await createSalud(mascota.id, values)
        }
        await refreshSalud()
    }

    const confirmDelete = async () => {
        if (!deleteTarget) return
        setDeleting(true)
        try {
            if (deleteTarget.type === 'mascota') {
                await deleteMascota(mascota.id)
                navigate('/mascotas')
                return
            }
            if (deleteTarget.type === 'comida') {
                await deleteComida(deleteTarget.item.id)
                await refreshComidas()
            }
            if (deleteTarget.type === 'vacuna') {
                await deleteVacuna(deleteTarget.item.id)
                await refreshVacunas()
            }
            if (deleteTarget.type === 'salud') {
                await deleteSalud(deleteTarget.item.id)
                await refreshSalud()
            }
            setDeleteTarget(null)
        } catch (err) {
            setError(err.message)
        } finally {
            setDeleting(false)
        }
    }

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                <CircularProgress />
            </Box>
        )
    }

    if (!mascota) {
        return (
            <Paper variant="outlined" sx={{ p: 5, textAlign: 'center' }}>
                <PetsOutlinedIcon color="disabled" sx={{ fontSize: 48 }} />
                <Typography variant="h6" sx={{ mt: 1 }}>
                    No encontramos esta mascota
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                    Puede que se haya eliminado o que el enlace no sea válido.
                </Typography>
                <Button variant="contained" onClick={() => navigate('/mascotas')}>
                    Volver a mascotas
                </Button>
            </Paper>
        )
    }

    const deleteText = () => {
        if (deleteTarget?.type === 'mascota') {
            return `Se eliminará ${mascota.nombre} junto con sus comidas, vacunas y registros de salud.`
        }
        if (deleteTarget?.type === 'comida') {
            return `Se eliminará el alimento “${deleteTarget.item.alimento?.nombre ?? deleteTarget.item.nombre}”.`
        }
        if (deleteTarget?.type === 'vacuna') {
            return `Se eliminará la vacuna “${deleteTarget.item.nombre}”.`
        }
        return `Se eliminará el registro “${deleteTarget?.item?.descripcion ?? ''}”.`
    }

    return (
        <Stack spacing={3}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', sm: 'flex-start' }}
            >
                <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <Tooltip title="Volver">
                        <IconButton onClick={() => navigate('/mascotas')} aria-label="Volver a mascotas">
                            <ArrowBackIcon />
                        </IconButton>
                    </Tooltip>
                    <Box>
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                            <Typography variant="h4" fontWeight={600}>
                                {mascota.nombre}
                            </Typography>
                            <Chip size="small" label={especieLabel(mascota.especie)} />
                            {mascota.fallecido && (
                                <Chip size="small" label="Fallecido" variant="outlined" />
                            )}
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                            {[
                                mascota.sexo ? sexoLabel(mascota.sexo) : null,
                                mascota.raza || 'Sin raza',
                                formatAge(mascota.fecha_nacimiento),
                                mascota.peso != null ? `${mascota.peso} kg` : null,
                            ].filter(Boolean).join(' · ')}
                        </Typography>
                    </Box>
                </Stack>
                <Stack direction="row" spacing={1}>
                    <Button
                        variant="outlined"
                        startIcon={<EditOutlinedIcon />}
                        onClick={() => setMascotaDialog(true)}
                    >
                        Editar
                    </Button>
                    <Button
                        variant="outlined"
                        color="error"
                        startIcon={<DeleteOutlineIcon />}
                        onClick={() => setDeleteTarget({ type: 'mascota', item: mascota })}
                    >
                        Eliminar
                    </Button>
                </Stack>
            </Stack>

            {error && (
                <Alert severity="error" onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            <Paper variant="outlined">
                <Tabs
                    value={tab}
                    onChange={(_, value) => setTab(value)}
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{ px: 1 }}
                >
                    <Tab label="Datos" />
                    <Tab label={`Comidas (${comidas.length})`} />
                    <Tab label={`Vacunas (${vacunas.length})`} />
                    <Tab label={`Salud (${salud.length})`} />
                </Tabs>
                <Divider />
                <Box sx={{ p: { xs: 2, sm: 3 } }}>
                    {tab === 0 && (
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '1fr 1fr 1fr' },
                                gap: 2.5,
                            }}
                        >
                            <InfoItem label="Especie" value={especieLabel(mascota.especie)} />
                            <InfoItem label="Sexo" value={mascota.sexo ? sexoLabel(mascota.sexo) : null} />
                            <InfoItem label="Raza" value={mascota.raza} />
                            <InfoItem label="Chip" value={mascota.chip} />
                            <InfoItem label="Estado" value={mascota.fallecido ? 'Fallecido' : 'Vivo'} />
                            <InfoItem label="Nacimiento" value={formatDate(mascota.fecha_nacimiento)} />
                            <InfoItem label="Edad" value={formatAge(mascota.fecha_nacimiento)} />
                            <InfoItem
                                label="Peso"
                                value={mascota.peso != null ? `${formatQuantity(mascota.peso)} kg` : null}
                            />
                            <InfoItem label="Alimentación" value={comidaResumen(comidas)} />
                        </Box>
                    )}

                    {tab === 0 && mascota.notas && (
                        <Box sx={{ mt: 3 }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                                Notas
                            </Typography>
                            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                                {mascota.notas}
                            </Typography>
                        </Box>
                    )}

                    {tab === 1 && (
                        <Stack spacing={2}>
                            <Stack
                                direction={{ xs: 'column', sm: 'row' }}
                                spacing={1.5}
                                justifyContent="space-between"
                                alignItems={{ xs: 'stretch', sm: 'center' }}
                            >
                                <Box>
                                    <Typography variant="body2" color="text.secondary">
                                        Alimentos, porciones y total diario de {mascota.nombre}.
                                    </Typography>
                                    {comidas.length > 0 && (
                                        <Typography variant="body2" color="text.secondary">
                                            Total: <strong>{formatQuantity(totalDiario(comidas))} g/día</strong>
                                        </Typography>
                                    )}
                                </Box>
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={() => setComidaDialog({ open: true, mode: 'create', comida: null })}
                                >
                                    Nuevo alimento
                                </Button>
                            </Stack>

                            {comidas.length === 0 ? (
                                <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                                    No hay alimentos registrados.
                                </Typography>
                            ) : (
                                <Box
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
                                        gap: 1.5,
                                    }}
                                >
                                    {comidas.map((comida) => (
                                        <EntryCard key={comida.id}>
                                            <Stack direction="row" justifyContent="space-between" spacing={1}>
                                                <Box sx={{ minWidth: 0 }}>
                                                    <Typography fontWeight={600}>
                                                        {comida.alimento?.nombre ?? comida.nombre}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {comida.porcion_gramos != null
                                                            ? `${formatQuantity(comida.porcion_gramos)} g/porción`
                                                            : 'Porción sin definir'}
                                                        {' · '}
                                                        {porcionesLabel(comida.porciones_por_dia)}
                                                    </Typography>
                                                </Box>
                                                {entryActions(
                                                    () => setComidaDialog({ open: true, mode: 'edit', comida }),
                                                    () => setDeleteTarget({ type: 'comida', item: comida }),
                                                    comida.alimento?.nombre ?? comida.nombre,
                                                )}
                                            </Stack>
                                            {comida.notas && (
                                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                                    {comida.notas}
                                                </Typography>
                                            )}
                                        </EntryCard>
                                    ))}
                                </Box>
                            )}
                        </Stack>
                    )}

                    {tab === 2 && (
                        <Stack spacing={2}>
                            <Stack
                                direction={{ xs: 'column', sm: 'row' }}
                                spacing={1.5}
                                justifyContent="space-between"
                                alignItems={{ xs: 'stretch', sm: 'center' }}
                            >
                                <Typography variant="body2" color="text.secondary">
                                    Vacunas aplicadas y próximas dosis.
                                </Typography>
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={() => setVacunaDialog({ open: true, mode: 'create', vacuna: null })}
                                >
                                    Nueva vacuna
                                </Button>
                            </Stack>

                            {vacunas.length === 0 ? (
                                <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                                    No hay vacunas registradas.
                                </Typography>
                            ) : (
                                <Box
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
                                        gap: 1.5,
                                    }}
                                >
                                    {vacunas.map((vacuna) => {
                                        const info = mascota.fallecido ? null : doseInfo(vacuna.proxima_dosis)
                                        return (
                                            <EntryCard key={vacuna.id}>
                                                <Stack direction="row" justifyContent="space-between" spacing={1}>
                                                    <Box sx={{ minWidth: 0 }}>
                                                        <Typography fontWeight={600}>{vacuna.nombre}</Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            Aplicada: {formatDate(vacuna.fecha)}
                                                        </Typography>
                                                    </Box>
                                                    {info && (
                                                        <Chip
                                                            size="small"
                                                            color={info.color}
                                                            variant={info.color === 'default' ? 'outlined' : 'filled'}
                                                            label={`Próxima: ${info.label}`}
                                                        />
                                                    )}
                                                </Stack>
                                                {vacuna.notas && (
                                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                                        {vacuna.notas}
                                                    </Typography>
                                                )}
                                                <Stack direction="row" justifyContent="flex-end" sx={{ mt: 1 }}>
                                                    {entryActions(
                                                        () => setVacunaDialog({ open: true, mode: 'edit', vacuna }),
                                                        () => setDeleteTarget({ type: 'vacuna', item: vacuna }),
                                                        vacuna.nombre,
                                                    )}
                                                </Stack>
                                            </EntryCard>
                                        )
                                    })}
                                </Box>
                            )}
                        </Stack>
                    )}

                    {tab === 3 && (
                        <Stack spacing={2}>
                            <Stack
                                direction={{ xs: 'column', sm: 'row' }}
                                spacing={1.5}
                                justifyContent="space-between"
                                alignItems={{ xs: 'stretch', sm: 'center' }}
                            >
                                <Typography variant="body2" color="text.secondary">
                                    Enfermedades, lesiones y controles.
                                </Typography>
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={() => setSaludDialog({ open: true, mode: 'create', registro: null })}
                                >
                                    Nuevo registro
                                </Button>
                            </Stack>

                            {salud.length === 0 ? (
                                <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                                    No hay registros de salud.
                                </Typography>
                            ) : (
                                <Stack spacing={1.5}>
                                    {salud.map((registro) => (
                                        <EntryCard key={registro.id}>
                                            <Stack
                                                direction="row"
                                                justifyContent="space-between"
                                                alignItems="flex-start"
                                                spacing={1}
                                            >
                                                <Box sx={{ minWidth: 0 }}>
                                                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                                        {registro.tipo && <Chip size="small" label={registro.tipo} />}
                                                        <Typography variant="caption" color="text.secondary">
                                                            {formatDate(registro.fecha)}
                                                        </Typography>
                                                    </Stack>
                                                    <Typography sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>
                                                        {registro.descripcion}
                                                    </Typography>
                                                    {registro.tratamiento && (
                                                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                                            Tratamiento: {registro.tratamiento}
                                                        </Typography>
                                                    )}
                                                </Box>
                                                {entryActions(
                                                    () => setSaludDialog({ open: true, mode: 'edit', registro }),
                                                    () => setDeleteTarget({ type: 'salud', item: registro }),
                                                    registro.descripcion,
                                                )}
                                            </Stack>
                                        </EntryCard>
                                    ))}
                                </Stack>
                            )}
                        </Stack>
                    )}
                </Box>
            </Paper>

            <MascotaDialog
                open={mascotaDialog}
                mode="edit"
                mascota={mascota}
                onClose={() => setMascotaDialog(false)}
                onSubmit={saveMascota}
            />

            <ComidaDialog
                open={comidaDialog.open}
                mode={comidaDialog.mode}
                comida={comidaDialog.comida}
                alimentos={alimentos}
                onClose={() => setComidaDialog((current) => ({ ...current, open: false }))}
                onSubmit={saveComida}
            />

            <VacunaDialog
                open={vacunaDialog.open}
                mode={vacunaDialog.mode}
                vacuna={vacunaDialog.vacuna}
                onClose={() => setVacunaDialog((current) => ({ ...current, open: false }))}
                onSubmit={saveVacuna}
            />

            <SaludDialog
                open={saludDialog.open}
                mode={saludDialog.mode}
                registro={saludDialog.registro}
                onClose={() => setSaludDialog((current) => ({ ...current, open: false }))}
                onSubmit={saveSalud}
            />

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Confirmar eliminación"
                confirmLabel="Eliminar"
                tone="error"
                busy={deleting}
                busyLabel="Eliminando…"
                onCancel={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
            >
                <Typography variant="body2" color="text.secondary">
                    {deleteText()} Esta acción no se puede deshacer.
                </Typography>
            </ConfirmDialog>
        </Stack>
    )
}
