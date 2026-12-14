import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
    palette: {
        mode: 'dark',
        primary: {
            main: '#818cf8',
        },
        secondary: {
            main: '#2dd4bf',
        },
        background: {
            default: '#0b1220',
            paper: '#111a2e',
        },
        divider: 'rgba(148, 163, 184, 0.2)',
        text: {
            primary: '#e2e8f0',
            secondary: '#94a3b8',
        },
    },
    shape: {
        borderRadius: 10,
    },
    typography: {
        fontFamily: 'Roboto, Inter, system-ui, Avenir, Helvetica, Arial, sans-serif',
    },
    components: {
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    borderRight: '1px solid rgba(148, 163, 184, 0.2)',
                },
            },
        },
    },
})
