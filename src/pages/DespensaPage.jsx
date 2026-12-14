import React, { useCallback, useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import {
    Alert,
    Box,
    CircularProgress,
    Divider,
    IconButton,
    LinearProgress,
    Paper,
    Stack,
    Tab,
    Tabs,
    Tooltip,
    Typography,
} from '@mui/material'
import RefreshIcon from '@mui/icons-material/Refresh'
import KitchenOutlinedIcon from '@mui/icons-material/KitchenOutlined'
import { InventarioTab } from '../components/despensa/InventarioTab'
import { DespensasTab } from '../components/despensa/DespensasTab'
import {
    createDespensa,
    createItem,
    deleteDespensa,
    deleteItem,
    listDespensas,
    listItems,
    updateDespensa,
    updateItem,
} from '../services/despensa'
import { daysUntil, formatCLP, itemTotal } from '../lib/format'

const StatCard = ({ label, value }) => (
    <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary" display="block">
            {label}
        </Typography>
        <Typography variant="h6" fontWeight={600} noWrap>
            {value}
        </Typography>
    </Paper>
)

StatCard.propTypes = {
    label: PropTypes.string.isRequired,
    value: PropTypes.node.isRequired,
}

export const DespensaPage = () => {
    const [despensas, setDespensas] = useState([])
    const [items, setItems] = useState([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [error, setError] = useState(null)
    const [tab, setTab] = useState(0)

    const load = useCallback(async ({ silent = false } = {}) => {
        if (silent) {
            setRefreshing(true)
        } else {
            setLoading(true)
        }

        try {
            const [pantries, products] = await Promise.all([listDespensas(), listItems()])
            setDespensas(pantries)
            setItems(products)
            setError(null)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [])

    useEffect(() => {
        load()
    }, [load])

    const stats = useMemo(() => {
        const total = items.reduce((sum, item) => sum + (itemTotal(item) ?? 0), 0)
        const soon = items.filter((item) => {
            const days = daysUntil(item.vence_en)
            return days != null && days >= 0 && days <= 7
        }).length

        return { total, soon }
    }, [items])

    const saveItem = async (itemId, values) => {
        if (itemId) {
            await updateItem(itemId, values)
        } else {
            await createItem(values)
        }
        await load({ silent: true })
    }

    const removeItem = async (itemId) => {
        await deleteItem(itemId)
        await load({ silent: true })
    }

    const saveDespensa = async (despensaId, values) => {
        if (despensaId) {
            await updateDespensa(despensaId, values)
        } else {
            await createDespensa(values)
        }
        await load({ silent: true })
    }

    const removeDespensa = async (despensaId) => {
        await deleteDespensa(despensaId)
        await load({ silent: true })
    }

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                <CircularProgress />
            </Box>
        )
    }

    return (
        <Stack spacing={3}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', sm: 'center' }}
            >
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <KitchenOutlinedIcon color="primary" sx={{ fontSize: 32 }} />
                    <Box>
                        <Typography variant="h4" fontWeight={600}>
                            Despensa
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Inventario de tus despensas, en pesos chilenos.
                        </Typography>
                    </Box>
                </Stack>
                <Tooltip title="Recargar">
                    <span>
                        <IconButton onClick={() => load({ silent: true })} disabled={refreshing} aria-label="Recargar">
                            <RefreshIcon />
                        </IconButton>
                    </span>
                </Tooltip>
            </Stack>

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
                    gap: 1.5,
                }}
            >
                <StatCard label="Productos" value={items.length} />
                <StatCard label="Despensas" value={despensas.length} />
                <StatCard label="Valor estimado" value={formatCLP(stats.total)} />
                <StatCard label="Vencen en 7 días" value={stats.soon} />
            </Box>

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
                    <Tab label={`Inventario (${items.length})`} />
                    <Tab label={`Despensas (${despensas.length})`} />
                </Tabs>
                <Divider />
                {refreshing && <LinearProgress />}
                <Box sx={{ p: { xs: 2, sm: 3 } }}>
                    {tab === 0 ? (
                        <InventarioTab
                            items={items}
                            despensas={despensas}
                            onSave={saveItem}
                            onDelete={removeItem}
                        />
                    ) : (
                        <DespensasTab
                            despensas={despensas}
                            items={items}
                            onSave={saveDespensa}
                            onDelete={removeDespensa}
                        />
                    )}
                </Box>
            </Paper>
        </Stack>
    )
}
