import { useState, useEffect, useRef } from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { es } from 'date-fns/locale';
import api from '../services/api';
// import { AuthContext } from '../context/AuthContext'; // Lo usaremos para saber quién es el doctor

import 'react-big-calendar/lib/css/react-big-calendar.css';
import '../styles/calendar-modern.css';

const locales = { 'es': es };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales,
});

const CustomEvent = ({ event }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', height: '100%', overflow: 'hidden' }}>
    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', lineHeight: '1.1', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
      {event.title}
    </span>
    <span style={{ fontSize: '0.7rem', opacity: 0.9, lineHeight: '1' }}>
      {format(event.start, 'HH:mm')} - {format(event.end, 'HH:mm')}
    </span>
  </div>
);

export default function DoctorDashboard() {
  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  const [, setIsDetailsModalOpen] = useState(false);
  const [, setSelectedAppointment] = useState(null);

  // Recuperamos el profileId que guardamos al iniciar sesión
  // Si usas localStorage, sería algo así:
  const profileId = localStorage.getItem('profile_id');

  const eventsCache = useRef({}); // <-- NUEVO: Memoria para los días ya consultados

  useEffect(() => {
    if (profileId) {
      fetchMyAppointments();
    }
    // The profile and visible date are the intended refresh triggers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId, currentDate]);

  const fetchMyAppointments = async () => {
    try {
      const dateParam = format(currentDate, 'yyyy-MM-dd');

      const cacheKey = dateParam;

      // 1. Si ya tenemos los datos en la memoria caché, los pintamos INSTANTÁNEAMENTE
      if (eventsCache.current[cacheKey]) {
        setEvents(eventsCache.current[cacheKey]);
        // Podríamos hacer un return aquí si no queremos refrescar la base de datos,
        // o dejar que siga ejecutándose silenciosamente en el fondo para actualizar si alguien más agregó una cita.
        return;
      }

      // Usamos el profileId recuperado del login
      const response = await api.get(`/appointment/doctor/dashboard?date=${dateParam}`);

      const dataArray = Array.isArray(response.data) ? response.data : (response.data.content || []);

      const formattedEvents = dataArray.map(cita => ({
        id: cita.id,
        title: `Paciente: ${cita.patientName || cita.patientId}`,
        start: new Date(cita.dateTime),
        end: new Date(new Date(cita.dateTime).getTime() + 60 * 60 * 1000),
        resource: cita
      }));

      // 2. Guardamos el resultado en la caché para el futuro
      eventsCache.current[cacheKey] = formattedEvents;

      setEvents(formattedEvents);

    } catch (error) {
      console.error("Error cargando las citas:", error);
    }
  };

  const handleSelectEvent = (event) => {
    console.log("El doctor hizo clic en la cita:", event);
    // Aquí podríamos abrir un modal de "Ver Detalles del Paciente" o "Iniciar Consulta"
    setSelectedAppointment(event.resource); 
    setIsDetailsModalOpen(true);
  };

  // NUEVO: Función para recargar después de editar/eliminar
  // Reserved for the appointment details modal when it is enabled.
  // eslint-disable-next-line no-unused-vars
  const handleRefreshAfterUpdate = () => {
    // Vaciamos la caché para obligar al sistema a ir a la Base de Datos
    eventsCache.current = {}; 
    setIsDetailsModalOpen(false); // Cerramos el modal
    
    // Llamamos a la función de búsqueda que ya tienes 
    // (fetchAppointments en Coordinador o fetchMyAppointments en Doctor)
    fetchMyAppointments(); 
  };

  const minTime = new Date();
  minTime.setHours(7, 0, 0, 0);

  const maxTime = new Date();
  maxTime.setHours(21, 0, 0, 0);

  const dayColors = ['#d32f2f', '#1976d2', '#388e3c', '#f57c00', '#8e24aa', '#00838f', '#e64a19'];

  const eventPropGetter = (event) => {
    const day = new Date(event.start).getDay();
    const color = dayColors[day % dayColors.length];

    return {
      style: {
        backgroundColor: color,
        borderColor: color
      }
    };
  };

  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" color="primary">Mi Agenda</Typography>
        <Typography variant="subtitle1" color="textSecondary">Bienvenido a tu panel de consultas</Typography>
      </Box>

      {/* Calendario a pantalla completa (12 columnas) */}
      <Paper sx={{ p: 2, borderRadius: 3, height: 'calc(100vh - 130px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Calendar
          localizer={localizer}
          events={events}
          defaultView={Views.DAY}
          views={[Views.DAY, Views.WEEK]}
          culture="es"
          components={{ event: CustomEvent }}
          min={minTime}
          max={maxTime}
          style={{ flexGrow: 1 }}
          onSelectEvent={handleSelectEvent}
          // ¡Ojo! Aquí omitimos la propiedad 'resources' intencionalmente
          date={currentDate}
          onNavigate={(date) => setCurrentDate(date)}

          eventPropGetter={eventPropGetter}
        />
      </Paper>
    </Box>
  );
}
