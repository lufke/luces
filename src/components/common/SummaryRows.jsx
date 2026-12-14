import React from 'react'
import PropTypes from 'prop-types'
import { Box, Stack, Typography } from '@mui/material'

export const SummaryRows = ({ rows, total }) => (
    <Stack spacing={1}>
        {rows.map((row) => (
            <Stack
                key={row.label}
                direction="row"
                spacing={2}
                justifyContent="space-between"
                alignItems="baseline"
            >
                <Typography variant="body2" color="text.secondary">
                    {row.label}
                </Typography>
                <Typography variant="body2" textAlign="right" sx={{ wordBreak: 'break-word' }}>
                    {row.value}
                </Typography>
            </Stack>
        ))}
        {total !== undefined && (
            <Box sx={{ pt: 1.5, mt: 0.5, borderTop: 1, borderColor: 'divider' }}>
                <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="baseline">
                    <Typography fontWeight={600}>Total</Typography>
                    <Typography fontWeight={700} color="primary" variant="h6">
                        {total}
                    </Typography>
                </Stack>
            </Box>
        )}
    </Stack>
)

SummaryRows.propTypes = {
    rows: PropTypes.arrayOf(
        PropTypes.shape({
            label: PropTypes.string.isRequired,
            value: PropTypes.node.isRequired,
        }),
    ).isRequired,
    total: PropTypes.node,
}
