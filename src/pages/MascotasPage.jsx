import React, { useCallback, useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { Link as RouterLink } from 'react-router-dom'
import {
    Alert,
    Box,
    Button,
    ButtonBase,
    Card,
    CardActions,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    IconButton,
    List,
    ListItem,
    ListItemText,
    Paper,
    Stack,
    Tab,
    Tabs,
    Tooltip,
    Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import PetsOutlinedIcon from '@mui/icons-material/PetsOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { MascotaDialog } from '../components/mascotas/MascotaDialog'
import { AlimentoDialog } from '../components/mascotas/AlimentoDialog'
import { ServirComidas } from '../components/mascotas/ServirComidas'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import {
    createAlimento,
    createMascota,
    deleteAlimento,
    deleteMascota,
    listAlimentos,
    listMascotas,
    listTodasLasComidas,
    listTodasLasVacunas,
    updateAlimento,
    updateMascota,
} from '../services/mascotas'
import {
    comidaResumen,
    doseInfo,
    especieLabel,
    formatAge,
    proximaDosis,
    sexoLabel,
} from '../lib/mascotas'
import { formatDate } from '../lib/format'

const StatCard = ({ label, value, onClick, active = false, ariaLabel }) => {
    const content = (
        <Box>
            <Typography variant="caption" color={active ? 'primary' : 'text.secondary'} display="block">
                {label}
            </Typography>
            <Typography variant="h6" fontWeight={600}>
                {value}
            </Typography>
        </Box>
    )

    if (!onClick) return content

    return (
        <ButtonBase
            onClick={onClick}
            aria-pressed={active}
            aria-label={ariaLabel ?? label}
            sx={{
                px: 1.5,
                py: 0.75,
                mx: -1.5,
                my: -0.75,
                borderRadius: 2,
                border: 1,
                borderColor: active ? 'primary.main' : 'transparent',
                bgcolor: active ? 'action.selected' : 'transparent',
                textAlign: 'left',
                '&:hover': { bgcolor: 'action.hover' },
                '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
            }}
        >
            {content}
        </ButtonBase>
    )
}

StatCard.propTypes = {
    label: PropTypes.string.isRequired,
    value: PropTypes.node.isRequired,
    onClick: PropTypes.func,
    active: PropTypes.bool,
    ariaLabel: PropTypes.string,
}

export const MascotasPage = () => {
    const [tab, setTab] = useState(0)
    const [mascotas, setMascotas] = useState([])
    const [especieFiltro, setEspecieFiltro] = useState(null)
    const [vacunas, setVacunas] = useState([])
    const [comidas, setComidas] = useState([])
    const [alimentos, setAlimentos] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [dialog, setDialog] = useState({ open: false, mode: 'create', mascota: null })
    const [toDelete, setToDelete] = useState(null)
    const [deleting, setDeleting] = useState(false)
    const [alimentoDialog, setAlimentoDialog] = useState({ open: false, mode: 'create', alimento: null })
    const [alimentoToDelete, setAlimentoToDelete] = useState(null)
    const [deletingAlimento, setDeletingAlimento] = useState(false)

    const load = useCallback(async () => {
        setLoading(true)
        try {
            const [pets, doses, foods, catalogo] = await Promise.all([
                listMascotas(),
                listTodasLasVacunas(),
                listTodasLasComidas(),
                listAlimentos(),
            ])
            setMascotas(pets)
            setVacunas(doses)
            setComidas(foods)
            setAlimentos(catalogo)
            setError(null)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        load()
    }, [load])

    const dosesByPet = useMemo(() => {
        const map = new Map()
        vacunas.forEach((vacuna) => {
            const current = map.get(vacuna.mascota_id) ?? []
            current.push(vacuna)
            map.set(vacuna.mascota_id, current)
        })
        return map
    }, [vacunas])

    const comidasByPet = useMemo(() => {
        const map = new Map()
        comidas.forEach((comida) => {
            const current = map.get(comida.mascota_id) ?? []
            current.push(comida)
            map.set(comida.mascota_id, current)
        })
        return map
    }, [comidas])

    const usoPorAlimento = useMemo(() => {
        const map = new Map()
        comidas.forEach((comida) => {
            map.set(comida.alimento_id, (map.get(comida.alimento_id) ?? 0) + 1)
        })
        return map
    }, [comidas])

    const stats = useMemo(() => {
        const perros = mascotas.filter((mascota) => mascota.especie === 'perro').length
        const gatos = mascotas.filter((mascota) => mascota.especie === 'gato').length
        const alerts = mascotas.filter((mascota) => {
            if (mascota.fallecido) return false
            const info = doseInfo(proximaDosis(dosesByPet.get(mascota.id))?.proxima_dosis)
            return info && info.days <= 30
        }).length

        return { perros, gatos, alerts }
    }, [mascotas, dosesByPet])

    const mascotasFiltradas = useMemo(
        () => (especieFiltro
            ? mascotas.filter((mascota) => mascota.especie === especieFiltro)
            : mascotas),
        [mascotas, especieFiltro],
    )

    const toggleEspecie = (especie) => setEspecieFiltro(
        (current) => (current === especie ? null : especie),
    )

    const openCreate = () => setDialog({ open: true, mode: 'create', mascota: null })
    const openEdit = (mascota) => setDialog({ open: true, mode: 'edit', mascota })
    const closeDialog = () => setDialog((current) => ({ ...current, open: false }))

    const openCreateAlimento = () => setAlimentoDialog({ open: true, mode: 'create', alimento: null })
    const openEditAlimento = (alimento) => setAlimentoDialog({ open: true, mode: 'edit', alimento })
    const closeAlimentoDialog = () => setAlimentoDialog((current) => ({ ...current, open: false }))

    const handleSave = async (values) => {
        if (dialog.mascota?.id) {
            await updateMascota(dialog.mascota.id, values)
        } else {
            await createMascota(values)
        }
        await load()
    }

    const handleSaveAlimento = async (values) => {
        if (alimentoDialog.alimento?.id) {
            await updateAlimento(alimentoDialog.alimento.id, values)
        } else {
            await createAlimento(values)
        }
        await load()
    }

    const confirmDelete = async () => {
        if (!toDelete) return
        setDeleting(true)
        try {
            await deleteMascota(toDelete.id)
            setToDelete(null)
            await load()
        } catch (err) {
            setError(err.message)
        } finally {
            setDeleting(false)
        }
    }

    const confirmDeleteAlimento = async () => {
        if (!alimentoToDelete) return
        setDeletingAlimento(true)
        try {
            await deleteAlimento(alimentoToDelete.id)
            setAlimentoToDelete(null)
            await load()
        } catch (err) {
            setError(err.message)
        } finally {
            setDeletingAlimento(false)
        }
    }

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                <CircularProgress />
            </Box>
        )
    }

    const usosAlimentoAEliminar = alimentoToDelete
        ? (usoPorAlimento.get(alimentoToDelete.id) ?? 0)
        : 0

    return (
        <Stack spacing={3}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', sm: 'center' }}
            >
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <PetsOutlinedIcon color="primary" sx={{ fontSize: 32 }} />
                    <Box>
                        <Typography variant="h4" fontWeight={600}>
                            Mascotas
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Datos, alimentación, vacunas y salud de tus mascotas.
                        </Typography>
                    </Box>
                </Stack>
                {tab === 0 && (
                    <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                        Nueva mascota
                    </Button>
                )}
                {tab === 1 && (
                    <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateAlimento}>
                        Nuevo alimento
                    </Button>
                )}
            </Stack>

            <Tabs
                value={tab}
                onChange={(_, value) => setTab(value)}
                variant="scrollable"
                allowScrollButtonsMobile
            >
                <Tab label={`Mascotas (${mascotas.length})`} />
                <Tab label={`Alimentos (${alimentos.length})`} />
                <Tab label="Porciones" />
            </Tabs>
            <Divider />

            {error && (
                <Alert severity="error" onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {tab === 0 && (
                <>
                    <Stack
                        direction={{ xs: 'row', sm: 'row' }}
                        spacing={{ xs: 2, sm: 5 }}
                        divider={<Divider orientation="vertical" flexItem />}
                        sx={{ flexWrap: 'wrap', rowGap: 2 }}
                    >
                        <StatCard
                            label="Mascotas"
                            value={mascotas.length}
                            onClick={() => setEspecieFiltro(null)}
                            active={!especieFiltro}
                            ariaLabel="Ver todas las mascotas"
                        />
                        <StatCard
                            label="Perros"
                            value={stats.perros}
                            onClick={() => toggleEspecie('perro')}
                            active={especieFiltro === 'perro'}
                            ariaLabel={especieFiltro === 'perro'
                                ? 'Quitar filtro de perros'
                                : 'Filtrar por perros'}
                        />
                        <StatCard
                            label="Gatos"
                            value={stats.gatos}
                            onClick={() => toggleEspecie('gato')}
                            active={especieFiltro === 'gato'}
                            ariaLabel={especieFiltro === 'gato'
                                ? 'Quitar filtro de gatos'
                                : 'Filtrar por gatos'}
                        />
                        <StatCard label="Dosis próximas" value={stats.alerts} />
                    </Stack>

                    {especieFiltro && (
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mt: -1.5 }}>
                            <Typography variant="body2" color="text.secondary">
                                Filtrando por
                            </Typography>
                            <Chip
                                size="small"
                                color="primary"
                                label={`${especieLabel(especieFiltro)}s`}
                                onDelete={() => setEspecieFiltro(null)}
                            />
                            <Typography variant="body2" color="text.secondary">
                                {mascotasFiltradas.length} de {mascotas.length}
                            </Typography>
                        </Stack>
                    )}

                    {mascotas.length === 0 ? (
                        <Box sx={{ py: 6, textAlign: 'center' }}>
                            <PetsOutlinedIcon color="disabled" sx={{ fontSize: 48 }} />
                            <Typography color="text.secondary" sx={{ mt: 1 }}>
                                Todavía no tienes mascotas registradas.
                            </Typography>
                            <Button sx={{ mt: 2 }} variant="outlined" startIcon={<AddIcon />} onClick={openCreate}>
                                Agregar la primera
                            </Button>
                        </Box>
                    ) : mascotasFiltradas.length === 0 ? (
                        <Box sx={{ py: 6, textAlign: 'center' }}>
                            <Typography color="text.secondary">
                                No hay mascotas de esta especie.
                            </Typography>
                            <Button sx={{ mt: 2 }} variant="outlined" onClick={() => setEspecieFiltro(null)}>
                                Ver todas
                            </Button>
                        </Box>
                    ) : (
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                                gap: 2,
                            }}
                        >
                            {mascotasFiltradas.map((mascota) => {
                                const dose = mascota.fallecido ? null : proximaDosis(dosesByPet.get(mascota.id))
                                const doseData = doseInfo(dose?.proxima_dosis)

                                return (
                                    <Card
                                        key={mascota.id}
                                        variant="outlined"
                                        sx={{ display: 'flex', flexDirection: 'column' }}
                                    >
                                        <CardContent sx={{ flexGrow: 1 }}>
                                            <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
                                                <Box sx={{ minWidth: 0 }}>
                                                    <Typography variant="h6" fontWeight={600} noWrap title={mascota.nombre}>
                                                        {mascota.nombre}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {[
                                                            mascota.sexo ? sexoLabel(mascota.sexo) : null,
                                                            mascota.raza || 'Sin raza',
                                                            formatAge(mascota.fecha_nacimiento),
                                                        ].filter(Boolean).join(' · ')}
                                                    </Typography>
                                                </Box>
                                                <Stack direction="row" spacing={0.5} flexWrap="wrap" justifyContent="flex-end">
                                                    <Chip size="small" label={especieLabel(mascota.especie)} />
                                                    {mascota.fallecido && (
                                                        <Chip size="small" label="Fallecido" variant="outlined" />
                                                    )}
                                                </Stack>
                                            </Stack>

                                            <Stack spacing={0.5} sx={{ mt: 1.5 }}>
                                                <Typography variant="body2" color="text.secondary">
                                                    Peso: {mascota.peso != null ? `${mascota.peso} kg` : '—'}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Comida: {comidaResumen(comidasByPet.get(mascota.id))}
                                                </Typography>
                                                {!mascota.fallecido && (
                                                    <Typography variant="body2" color="text.secondary">
                                                        Próxima dosis: {dose ? formatDate(dose.proxima_dosis) : '—'}
                                                    </Typography>
                                                )}
                                                {doseData && (
                                                    <Box>
                                                        <Chip
                                                            size="small"
                                                            label={dose.nombre ? `${dose.nombre}: ${doseData.label}` : doseData.label}
                                                            color={doseData.color}
                                                            variant={doseData.color === 'default' ? 'outlined' : 'filled'}
                                                        />
                                                    </Box>
                                                )}
                                            </Stack>
                                        </CardContent>
                                        <Divider />
                                        <CardActions sx={{ justifyContent: 'space-between' }}>
                                            <Button
                                                size="small"
                                                endIcon={<ArrowForwardIcon />}
                                                component={RouterLink}
                                                to={`/mascotas/${mascota.id}`}
                                            >
                                                Ver ficha
                                            </Button>
                                            <Box>
                                                <Tooltip title="Editar">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => openEdit(mascota)}
                                                        aria-label={`Editar ${mascota.nombre}`}
                                                    >
                                                        <EditOutlinedIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Eliminar">
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => setToDelete(mascota)}
                                                        aria-label={`Eliminar ${mascota.nombre}`}
                                                    >
                                                        <DeleteOutlineIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </CardActions>
                                    </Card>
                                )
                            })}
                        </Box>
                    )}
                </>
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
                            <Typography variant="h6" fontWeight={600}>
                                Catálogo de alimentos
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Créalos una vez y elígelos al asignar la comida de cada mascota.
                            </Typography>
                        </Box>
                        <Button variant="outlined" startIcon={<AddIcon />} onClick={openCreateAlimento}>
                            Nuevo alimento
                        </Button>
                    </Stack>

                    {alimentos.length === 0 ? (
                        <Paper variant="outlined" sx={{ py: 6, textAlign: 'center' }}>
                            <Typography color="text.secondary">
                                Todavía no hay alimentos en el catálogo.
                            </Typography>
                            <Button
                                sx={{ mt: 2 }}
                                variant="outlined"
                                startIcon={<AddIcon />}
                                onClick={openCreateAlimento}
                            >
                                Crear el primero
                            </Button>
                        </Paper>
                    ) : (
                        <Paper variant="outlined">
                            <List disablePadding>
                                {alimentos.map((alimento, index) => {
                                    const usos = usoPorAlimento.get(alimento.id) ?? 0
                                    return (
                                        <ListItem
                                            key={alimento.id}
                                            divider={index < alimentos.length - 1}
                                            secondaryAction={
                                                <Stack direction="row" spacing={0.5}>
                                                    <Tooltip title="Editar">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => openEditAlimento(alimento)}
                                                            aria-label={`Editar ${alimento.nombre}`}
                                                        >
                                                            <EditOutlinedIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Eliminar">
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={() => setAlimentoToDelete(alimento)}
                                                            aria-label={`Eliminar ${alimento.nombre}`}
                                                        >
                                                            <DeleteOutlineIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Stack>
                                            }
                                        >
                                            <ListItemText
                                                primary={alimento.nombre}
                                                secondary={[
                                                    alimento.notas || 'Sin notas',
                                                    usos === 0
                                                        ? 'Sin uso'
                                                        : `${usos} ${usos === 1 ? 'mascota' : 'mascotas'}`,
                                                ].join(' · ')}
                                            />
                                        </ListItem>
                                    )
                                })}
                            </List>
                        </Paper>
                    )}
                </Stack>
            )}

            {tab === 2 && (
                <ServirComidas mascotas={mascotas} comidasByPet={comidasByPet} />
            )}

            <MascotaDialog
                open={dialog.open}
                mode={dialog.mode}
                mascota={dialog.mascota}
                onClose={closeDialog}
                onSubmit={handleSave}
            />

            <AlimentoDialog
                open={alimentoDialog.open}
                mode={alimentoDialog.mode}
                alimento={alimentoDialog.alimento}
                onClose={closeAlimentoDialog}
                onSubmit={handleSaveAlimento}
            />

            <ConfirmDialog
                open={Boolean(toDelete)}
                title="Eliminar mascota"
                confirmLabel="Eliminar"
                tone="error"
                busy={deleting}
                busyLabel="Eliminando…"
                onCancel={() => setToDelete(null)}
                onConfirm={confirmDelete}
            >
                <Typography variant="body2" color="text.secondary">
                    Se eliminará <strong>{toDelete?.nombre}</strong> junto con sus comidas, vacunas y registros de salud.
                    Esta acción no se puede deshacer.
                </Typography>
            </ConfirmDialog>

            <ConfirmDialog
                open={Boolean(alimentoToDelete)}
                title="Eliminar alimento"
                confirmLabel="Eliminar"
                tone="error"
                busy={deletingAlimento}
                busyLabel="Eliminando…"
                onCancel={() => setAlimentoToDelete(null)}
                onConfirm={confirmDeleteAlimento}
            >
                <Typography variant="body2" color="text.secondary">
                    Se eliminará “{alimentoToDelete?.nombre}” del catálogo.
                    {usosAlimentoAEliminar === 0
                        ? ' No está asignado a ninguna mascota.'
                        : ` También se quitará de ${usosAlimentoAEliminar} ${usosAlimentoAEliminar === 1 ? 'mascota' : 'mascotas'}.`}
                </Typography>
            </ConfirmDialog>
        </Stack>
    )
}
