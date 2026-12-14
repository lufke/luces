import React, { useContext } from 'react'
import PropTypes from 'prop-types'
import { Navigate, useLocation } from 'react-router-dom'
import { Box, CircularProgress } from '@mui/material'
import { AuthContext } from '../contexts/AuthContext'

export const ProtectedRoute = ({ children }) => {
    const { session, loading } = useContext(AuthContext)
    const location = useLocation()

    if (loading) {
        return (
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <CircularProgress />
            </Box>
        )
    }

    if (!session) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />
    }

    return children
}

ProtectedRoute.propTypes = {
    children: PropTypes.node.isRequired,
}
