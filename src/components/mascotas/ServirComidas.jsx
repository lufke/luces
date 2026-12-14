import React, { useMemo } from 'react'
import PropTypes from 'prop-types'
import {
    Box,
    Chip,
    Divider,
    List,
    ListItem,
    ListItemText,
    Paper,
    Stack,
    Typography,
} from '@mui/material'
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined'
import { ESPECIES, especieLabel, gramosPorDia, porcionesLabel, totalDiario } from '../../lib/mascotas'
import { formatQuantity } from '../../lib/format'

export const ServirComidas = ({ mascotas, comidasByPet }) => {
    const grupos = useMemo(() => {
        const vivas = (mascotas ?? []).filter((mascota) => !mascota.fallecido)
        const conocidas = new Set(ESPECIES.map((especie) => especie.value))

        return [...ESPECIES.map((especie) => especie.value), null]
            .map((especie) => {
                const delGrupo = vivas.filter((mascota) => (
                    especie ? mascota.especie === especie : !conocidas.has(mascota.especie)
                ))

                const filas = delGrupo
                    .map((mascota) => {
                        const comidas = comidasByPet.get(mascota.id) ?? []
                        return {
                            mascota,
                            comidas,
                            total: totalDiario(comidas),
                        }
                    })
                    .filter((fila) => fila.comidas.length > 0)

                const totales = new Map()
                filas.forEach(({ comidas }) => {
                    comidas.forEach((comida) => {
                        const nombre = comida.alimento?.nombre ?? comida.nombre ?? 'Alimento'
                        const actual = totales.get(comida.alimento_id) ?? { nombre, gramos: 0 }
                        actual.gramos += gramosPorDia(comida)
                        totales.set(comida.alimento_id, actual)
                    })
                })

                return {
                    key: especie ?? 'sin-especie',
                    titulo: especie ? `${especieLabel(especie)}s` : 'Sin especie',
                    vivos: delGrupo.length,
                    filas,
                    porciones: filas.reduce((sum, fila) => sum + fila.total, 0),
                    totales: [...totales.values()]
                        .filter((total) => total.gramos > 0)
                        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
                }
            })
            .filter((grupo) => grupo.vivos > 0)
    }, [mascotas, comidasByPet])

    if (grupos.length === 0) {
        return (
            <Paper variant="outlined" sx={{ py: 6, px: 2, textAlign: 'center' }}>
                <RestaurantOutlinedIcon color="disabled" sx={{ fontSize: 44 }} />
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                    Todavía no hay porciones para servir.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Asigna alimentos y porciones en la ficha de cada mascota para verlas aquí.
                </Typography>
            </Paper>
        )
    }

    return (
        <Stack spacing={2.5}>
            <Box>
                <Typography variant="h6" fontWeight={600}>
                    Porciones para servir
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Raciones diarias por mascota, separadas por especie. No incluye mascotas fallecidas.
                </Typography>
            </Box>

            {grupos.map((grupo) => (
                <Paper key={grupo.key} variant="outlined">
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={1}
                        justifyContent="space-between"
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                        sx={{ p: 2 }}
                    >
                        <Box>
                            <Typography variant="h6" fontWeight={600}>
                                {grupo.titulo}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {grupo.filas.length === grupo.vivos
                                    ? `${grupo.vivos} ${grupo.vivos === 1 ? 'mascota' : 'mascotas'}`
                                    : `${grupo.filas.length} de ${grupo.vivos} mascotas con ración`}
                                {grupo.porciones > 0 ? ` · ${formatQuantity(grupo.porciones)} g/día en total` : ''}
                            </Typography>
                        </Box>

                        {grupo.totales.length > 0 && (
                            <Stack
                                direction="row"
                                spacing={0.5}
                                sx={{ flexWrap: 'wrap', rowGap: 0.5, justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}
                            >
                                {grupo.totales.map((total) => (
                                    <Chip
                                        key={total.nombre}
                                        size="small"
                                        variant="outlined"
                                        label={`${total.nombre}: ${formatQuantity(total.gramos)} g/día`}
                                    />
                                ))}
                            </Stack>
                        )}
                    </Stack>
                    <Divider />
                    {grupo.filas.length === 0 ? (
                        <Box sx={{ px: 2, py: 3 }}>
                            <Typography variant="body2" color="text.secondary">
                                Sin porciones definidas. Asigna alimentos en la ficha de cada mascota.
                            </Typography>
                        </Box>
                    ) : (
                        <List disablePadding>
                            {grupo.filas.map(({ mascota, comidas, total }, index) => (
                                <ListItem
                                    key={mascota.id}
                                    divider={index < grupo.filas.length - 1}
                                    alignItems="flex-start"
                                >
                                    <ListItemText
                                        primary={<Typography fontWeight={600}>{mascota.nombre}</Typography>}
                                        secondary={
                                            <Stack component="span" spacing={0.25} sx={{ mt: 0.5 }}>
                                                {comidas.map((comida) => (
                                                    <Typography
                                                        key={comida.id}
                                                        component="span"
                                                        variant="body2"
                                                        color="text.secondary"
                                                    >
                                                        {comida.alimento?.nombre ?? comida.nombre ?? 'Alimento'}
                                                        {' — '}
                                                        {comida.porcion_gramos != null
                                                            ? `${formatQuantity(comida.porcion_gramos)} g/porción`
                                                            : 'porción sin definir'}
                                                        {' · '}
                                                        {porcionesLabel(comida.porciones_por_dia)}
                                                    </Typography>
                                                ))}
                                            </Stack>
                                        }
                                    />
                                    <Box sx={{ pl: 2, textAlign: 'right', flexShrink: 0 }}>
                                        <Typography fontWeight={600}>
                                            {total > 0 ? `${formatQuantity(total)} g` : '—'}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            al día
                                        </Typography>
                                    </Box>
                                </ListItem>
                            ))}
                        </List>
                    )}
                </Paper>
            ))}
        </Stack>
    )
}

ServirComidas.propTypes = {
    mascotas: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        nombre: PropTypes.string,
        especie: PropTypes.string,
        fallecido: PropTypes.bool,
    })),
    comidasByPet: PropTypes.instanceOf(Map).isRequired,
}

ServirComidas.defaultProps = {
    mascotas: [],
}
