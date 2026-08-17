import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import CoordinatorDashboard from './pages/CoordinatorDashboard'
import DoctorDashboard from './pages/DoctorDashboard'
import RegisterCoordinatorPage from './pages/RegisterCoordinatorPage'
import RegisterDoctorPage from './pages/RegisterDoctorPage'
import PatientManagement from './pages/PatientManagement'
import DoctorManagement from './pages/DoctorManagement'
import CoordinatorManagement from './pages/CoordinatorManagement'
import RoomManagement from './pages/RoomManagement'
import SpecialtyManagement from './pages/SpecialtyManagement'
import Sidebar from './components/Sidebar'
import NotificationCenter from './components/NotificationCenter'
import { Box } from '@mui/material';

function MainLayout() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: 'calc(100% - 100px)',
        }}
      >
        {/* LA MAGIA: Outlet renderiza la ruta hija que el usuario haya solicitado */}
        <Outlet />
      </Box>
    </Box>
  );
}

function App() {
  return (
    <AuthProvider>
      <NotificationCenter />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="*" element={<h1>404 - Not Found</h1>} />

          <Route element={<MainLayout />}>
            <Route path="/coordinator/dashboard"
              element={
                <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_COORDINATOR']}>
                  <CoordinatorDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="/doctor/dashboard"
              element={
                <ProtectedRoute allowedRoles={['ROLE_DOCTOR']}>
                  <DoctorDashboard />
                </ProtectedRoute>
              }
            />

            <Route path='/register/coordinator'
              element={
                <ProtectedRoute allowedRoles={['ROLE_COORDINATOR']}>
                  <RegisterCoordinatorPage />
                </ProtectedRoute>
              }
            />

            <Route path='/register/doctor'
              element={
                <ProtectedRoute allowedRoles={['ROLE_COORDINATOR']}>
                  <RegisterDoctorPage />
                </ProtectedRoute>
              }
            />

            <Route path="/patient"
              element={
                <ProtectedRoute allowedRoles={['ROLE_DOCTOR', 'ROLE_COORDINATOR']}>
                  <PatientManagement />
                </ProtectedRoute>
              }
            />

            <Route path="/doctor"
              element={
                <ProtectedRoute allowedRoles={['ROLE_COORDINATOR']}>
                  <DoctorManagement />
                </ProtectedRoute>
              }
            />

            <Route path="/coordinator"
              element={
                <ProtectedRoute allowedRoles={['ROLE_COORDINATOR']}>
                  <CoordinatorManagement />
                </ProtectedRoute>
              }
            />

            <Route path="/room"
              element={
                <ProtectedRoute allowedRoles={['ROLE_COORDINATOR']}>
                  <RoomManagement />
                </ProtectedRoute>
              }
            />

            <Route path="/specialties"
              element={
                <ProtectedRoute allowedRoles={['ROLE_COORDINATOR']}>
                  <SpecialtyManagement />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App
