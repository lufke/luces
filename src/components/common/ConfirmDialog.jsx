import React from 'react'
import PropTypes from 'prop-types'
import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
} from '@mui/material'

export const ConfirmDialog = ({
    open,
    title,
    children,
    confirmLabel = 'Confirmar',
    cancelLabel = 'Cancelar',
    busyLabel = 'Procesando…',
    busy = false,
    tone = 'primary',
    onCancel,
    onConfirm,
}) => (
    <Dialog open={open} onClose={busy ? undefined : onCancel} fullWidth maxWidth="xs">
        <DialogTitle>{title}</DialogTitle>
        <Divider />
        <DialogContent>
            <Box sx={{ pt: 1 }}>{children}</Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={onCancel} disabled={busy}>
                {cancelLabel}
            </Button>
            <Button
                onClick={onConfirm}
                variant="contained"
                color={tone}
                disabled={busy}
                startIcon={busy ? <CircularProgress size={16} color="inherit" /> : null}
            >
                {busy ? busyLabel : confirmLabel}
            </Button>
        </DialogActions>
    </Dialog>
)

ConfirmDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    title: PropTypes.string.isRequired,
    children: PropTypes.node,
    confirmLabel: PropTypes.string,
    cancelLabel: PropTypes.string,
    busyLabel: PropTypes.string,
    busy: PropTypes.bool,
    tone: PropTypes.oneOf(['primary', 'secondary', 'error', 'warning', 'info', 'success']),
    onCancel: PropTypes.func.isRequired,
    onConfirm: PropTypes.func.isRequired,
}
