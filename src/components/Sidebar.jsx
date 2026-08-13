import { Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, Divider } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import EventIcon from '@mui/icons-material/Event';
import PeopleIcon from '@mui/icons-material/People';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import CategoryIcon from '@mui/icons-material/Category';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext';

// ¡Redujimos el ancho drásticamente!
const drawerWidth = 100; 

export default function Sidebar() {
  const { user } = useContext(AuthContext)
  const navigate = useNavigate();
  const location = useLocation();

  // Rutas corregidas en singular y textos acortados
  const doctorMenu = [
    { title: 'Citas', path: '/doctor/dashboard', icon: <EventIcon /> },
    { title: 'Pacientes', path: '/patient', icon: <PeopleIcon /> }
  ];

  const coordinatorMenu = [
    { title: 'Citas', path: '/coordinator/dashboard', icon: <EventIcon /> },
    { title: 'Pacientes', path: '/patient', icon: <PeopleIcon /> },
    { title: 'Doctores', path: '/doctor', icon: <MedicalServicesIcon /> },
    { title: 'Coordinador', path: '/coordinator', icon: <AdminPanelSettingsIcon /> },
    { title: 'Salas', path: '/room', icon: <MeetingRoomIcon /> },
    { title: 'Especialidad', path: '/specialties', icon: <CategoryIcon /> }
  ];

  const role = user?.role
  const menuItems = role === 'ROLE_DOCTOR' ? doctorMenu : coordinatorMenu;

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: '#192734',
          color: '#ffffff',
          overflowX: 'hidden' // Previene barras de desplazamiento horizontales
        },
      }}
    >
      {/* Cabecera miniatura */}
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, mt: 1 }}>
        <LocalHospitalIcon sx={{ color: '#64b5f6', fontSize: 26 }} />
        <Typography variant="caption" sx={{ fontWeight: 'bold', letterSpacing: 1, fontSize: '0.7rem' }}>
          CLÍNICA
        </Typography>
      </Box>

      <Divider sx={{ backgroundColor: 'rgba(255,255,255,0.1)', mb: 2, mx: 2 }} />

      <List>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;

          return (
            <ListItem key={item.title} disablePadding sx={{ mb: 1.5 }}>
              <ListItemButton
                onClick={() => navigate(item.path)}
                sx={{
                  display: 'flex',
                  flexDirection: 'column', // ¡MAGIA!: Apila el ícono arriba y el texto abajo
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '8px 4px',
                  mx: 1, // Margen lateral
                  borderRadius: 2,
                  backgroundColor: isActive ? 'rgba(100, 181, 246, 0.15)' : 'transparent',
                  color: isActive ? '#64b5f6' : '#b0bec5',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    color: '#ffffff',
                    transform: 'translateY(-2px)' // Flota un poco hacia arriba al pasar el mouse
                  }
                }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 'auto', mb: 0.5 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.title} 
                  primarytypographyprops={{ 
                    fontSize: '0.65rem', // Letra muy pequeñita
                    fontWeight: isActive ? 'bold' : 'medium',
                    textAlign: 'center',
                    lineHeight: 1.1
                  }} 
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Drawer>
  );
}