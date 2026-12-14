import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { theme } from './theme';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './components/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { LucesPage } from './pages/LucesPage';
import { DespensaPage } from './pages/DespensaPage';
import { MascotasPage } from './pages/MascotasPage';
import { MascotaDetailPage } from './pages/MascotaDetailPage';

const App = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path='/login' element={<LoginPage />} />
            <Route element={<AppLayout />}>
              <Route index element={<LucesPage />} />
              <Route path='dispositivos' element={<Navigate to='/' replace />} />
              <Route path='ewelink' element={<Navigate to='/' replace />} />
              <Route
                path='despensa'
                element={
                  <ProtectedRoute>
                    <DespensaPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path='mascotas'
                element={
                  <ProtectedRoute>
                    <MascotasPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path='mascotas/:id'
                element={
                  <ProtectedRoute>
                    <MascotaDetailPage />
                  </ProtectedRoute>
                }
              />
            </Route>
            <Route path='*' element={<Navigate to='/' replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
