import React, { useContext, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
    AppBar,
    Box,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Tooltip,
    Typography,
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined'
import KitchenOutlinedIcon from '@mui/icons-material/KitchenOutlined'
import PetsOutlinedIcon from '@mui/icons-material/PetsOutlined'
import LogoutIcon from '@mui/icons-material/Logout'
import LoginIcon from '@mui/icons-material/Login'
import { AuthContext } from '../contexts/AuthContext'

export const DRAWER_WIDTH = 264

const navItems = [
    { label: 'Luces', to: '/', icon: <LightbulbOutlinedIcon /> },
    { label: 'Despensa', to: '/despensa', icon: <KitchenOutlinedIcon /> },
    { label: 'Mascotas', to: '/mascotas', icon: <PetsOutlinedIcon /> },
]

export const AppLayout = () => {
    const [mobileOpen, setMobileOpen] = useState(false)
    const location = useLocation()
    const { user, signOut } = useContext(AuthContext)

    const activeItem = navItems.find((item) => item.to === location.pathname) ?? navItems[0]

    const handleDrawerToggle = () => setMobileOpen((open) => !open)

    const handleSignOut = async () => {
        setMobileOpen(false)
        await signOut()
    }

    const drawerContent = (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Toolbar sx={{ gap: 1.5, px: 2 }}>
                <Box
                    sx={{
                        width: 34,
                        height: 34,
                        borderRadius: 2,
                        bgcolor: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <LightbulbOutlinedIcon fontSize="small" />
                </Box>
                <Typography variant="h6" fontWeight={700} noWrap>
                    KatNil
                </Typography>
            </Toolbar>
            <Divider />
            <List sx={{ px: 1.5, py: 2 }}>
                {navItems.map((item) => {
                    const selected = location.pathname === item.to
                    return (
                        <ListItemButton
                            key={item.to}
                            component={NavLink}
                            to={item.to}
                            selected={selected}
                            onClick={() => setMobileOpen(false)}
                            sx={{ borderRadius: 2, mb: 0.5 }}
                        >
                            <ListItemIcon sx={{ minWidth: 40 }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText primary={item.label} />
                        </ListItemButton>
                    )
                })}
            </List>
            <Box sx={{ mt: 'auto', p: 2 }}>
                <Divider sx={{ mb: 2 }} />
                {user ? (
                    <>
                        <Typography variant="caption" color="text.secondary" noWrap display="block" sx={{ mb: 1 }}>
                            {user.email}
                        </Typography>
                        <Tooltip title="Cerrar sesión">
                            <ListItemButton onClick={handleSignOut} sx={{ borderRadius: 2 }}>
                                <ListItemIcon sx={{ minWidth: 40 }}>
                                    <LogoutIcon fontSize="small" />
                                </ListItemIcon>
                                <ListItemText primary="Cerrar sesión" />
                            </ListItemButton>
                        </Tooltip>
                    </>
                ) : (
                    <ListItemButton
                        component={NavLink}
                        to="/login"
                        onClick={() => setMobileOpen(false)}
                        sx={{ borderRadius: 2 }}
                    >
                        <ListItemIcon sx={{ minWidth: 40 }}>
                            <LoginIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary="Iniciar sesión" />
                    </ListItemButton>
                )}
            </Box>
        </Box>
    )

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            <AppBar
                position="fixed"
                color="transparent"
                elevation={0}
                sx={{
                    width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
                    ml: { md: `${DRAWER_WIDTH}px` },
                    bgcolor: 'background.paper',
                    borderBottom: 1,
                    borderColor: 'divider',
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { md: 'none' } }}
                        aria-label="Abrir menú"
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" noWrap component="div">
                        {activeItem.label}
                    </Typography>
                </Toolbar>
            </AppBar>

            <Box
                component="nav"
                aria-label="Menú principal"
                sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{ keepMounted: true }}
                    sx={{
                        display: { xs: 'block', md: 'none' },
                        '& .MuiDrawer-paper': {
                            width: DRAWER_WIDTH,
                            boxSizing: 'border-box',
                        },
                    }}
                >
                    {drawerContent}
                </Drawer>
                <Drawer
                    variant="permanent"
                    open
                    sx={{
                        display: { xs: 'none', md: 'block' },
                        '& .MuiDrawer-paper': {
                            width: DRAWER_WIDTH,
                            boxSizing: 'border-box',
                        },
                    }}
                >
                    {drawerContent}
                </Drawer>
            </Box>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: { xs: 2, sm: 3 },
                    width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
                    minWidth: 0,
                }}
            >
                <Toolbar />
                <Outlet />
            </Box>
        </Box>
    )
}
