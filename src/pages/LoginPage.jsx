import React, { useContext, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import {
    Alert,
    Avatar,
    Box,
    Button,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import { AuthContext } from '../contexts/AuthContext'

const getAuthErrorMessage = (error) => {
    const message = error?.message ?? 'No se pudo iniciar sesión.'

    if (message.includes('Invalid login credentials')) {
        return 'Email o contraseña incorrectos.'
    }
    if (message.includes('Email not confirmed')) {
        return 'La cuenta todavía no está confirmada. Revisa tu correo.'
    }
    if (message.includes('rate limit') || message.includes('Too many requests')) {
        return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'
    }
    if (message.includes('Failed to fetch')) {
        return 'No se pudo conectar con Supabase. Revisa tu conexión.'
    }

    return message
}

export const LoginPage = () => {
    const { session, signIn } = useContext(AuthContext)
    const location = useLocation()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    const from = location.state?.from && location.state.from !== '/login'
        ? location.state.from
        : '/'

    if (session) {
        return <Navigate to={from} replace />
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError(null)
        setSubmitting(true)

        const { error: authError } = await signIn(email.trim(), password)

        if (authError) {
            setError(getAuthErrorMessage(authError))
        }
        setSubmitting(false)
    }

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 2,
                background: 'radial-gradient(circle at 20% 20%, #1e293b 0%, #0f172a 45%, #020617 100%)',
            }}
        >
            <Paper elevation={8} sx={{ width: '100%', maxWidth: 420, p: { xs: 3, sm: 5 }, borderRadius: 3 }}>
                <Stack spacing={3}>
                    <Stack spacing={1} alignItems="center">
                        <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
                            <LockOutlinedIcon />
                        </Avatar>
                        <Typography variant="h5" component="h1" fontWeight={600}>
                            KatNil
                        </Typography>
                        <Typography variant="body2" color="text.secondary" textAlign="center">
                            Inicia sesión para continuar
                        </Typography>
                    </Stack>

                    {error && <Alert severity="error">{error}</Alert>}

                    <Box component="form" onSubmit={handleSubmit}>
                        <Stack spacing={2}>
                            <TextField
                                label="Email"
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                autoComplete="email"
                                autoFocus
                                required
                                fullWidth
                            />
                            <TextField
                                label="Contraseña"
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                autoComplete="current-password"
                                required
                                fullWidth
                            />
                            <Button
                                type="submit"
                                variant="contained"
                                size="large"
                                disabled={submitting}
                                fullWidth
                            >
                                {submitting ? 'Ingresando…' : 'Ingresar'}
                            </Button>
                        </Stack>
                    </Box>

                    <Typography variant="caption" color="text.secondary" textAlign="center">
                        Las cuentas se crean desde el panel de Supabase.
                    </Typography>
                </Stack>
            </Paper>
        </Box>
    )
}
