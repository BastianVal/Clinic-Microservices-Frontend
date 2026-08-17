import { useState, useEffect, useRef } from 'react';
import { Box, Typography, Paper, Button, Checkbox, FormControlLabel, FormGroup, Divider } from '@mui/material';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { es } from 'date-fns/locale';
import api from '../services/api';
import { notifyError } from '../services/notifications';
import CreateAppointmentModal from '../components/CreateAppointmentModal';
import AppointmentDetailsModal from '../components/AppointmentDetailsModal';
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

export default function CoordinatorDashboard() {
  const [events, setEvents] = useState([]);
  const [doctors, setDoctors] = useState([]);
  // const [selectedDoctors, setSelectedDoctors] = useState([]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  // Cambia 'selectedDoctors' por el nombre real que tenga tu estado
  const [selectedDoctors, setSelectedDoctors] = useState(() => {
    // 1. Buscamos si ya hay algo guardado en la memoria del navegador
    const savedDoctors = localStorage.getItem('dashboard_selected_doctors');

    // 2. Si hay algo guardado, lo convertimos de texto a arreglo de nuevo
    if (savedDoctors) {
      return JSON.parse(savedDoctors);
    }

    // 3. Si es la primera vez que entra y no hay nada, devolvemos el valor por defecto (ej. arreglo vacío)
    return [];
  });

  const [currentDate, setCurrentDate] = useState(new Date()); // <-- NUEVO ESTADO

  const eventsCache = useRef({}); // <-- NUEVO: Memoria para los días ya consultados

  useEffect(() => {
    fetchDoctors();
  }, []);

  // Este efecto vigila a 'selectedDoctors'. Cada vez que cambie, lo guarda en la memoria.
  useEffect(() => {
    localStorage.setItem('dashboard_selected_doctors', JSON.stringify(selectedDoctors));
  }, [selectedDoctors]);

  useEffect(() => {
    fetchAppointments();
    // The selected filters and date are the intended refresh triggers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDoctors, currentDate]);

  const fetchDoctors = async () => {
    try {
      const response = await api.get('/doctor');
      const dataArray = Array.isArray(response.data) ? response.data : (response.data.content || []);
      setDoctors(dataArray);
    } catch (error) {
      notifyError(error, 'No se pudieron cargar los doctores.');
    }
  };

  const fetchAppointments = async () => {
    try {
      const doctorIdsParam = selectedDoctors.join(',');
      const dateParam = format(currentDate, 'yyyy-MM-dd');


      // Creamos una "llave" única para este día y estos doctores
      const cacheKey = `${dateParam}-${doctorIdsParam}`;

      // 1. Si ya tenemos los datos en la memoria caché, los pintamos INSTANTÁNEAMENTE
      if (eventsCache.current[cacheKey]) {
        setEvents(eventsCache.current[cacheKey]);
        // Podríamos hacer un return aquí si no queremos refrescar la base de datos,
        // o dejar que siga ejecutándose silenciosamente en el fondo para actualizar si alguien más agregó una cita.
        // return; //LA CITAS NO SE REFRESCAN AL CREAR UNA NUEVA
      }


      const response = await api.get(`/appointment/coordinator/dashboard?date=${dateParam}&doctorIds=${doctorIdsParam}`);

      const dataArray = Array.isArray(response.data) ? response.data : (response.data.content || []);

      const formattedEvents = dataArray.map(cita => ({
        id: cita.id,
        title: `Paciente: ${cita.patientName || cita.patientId}`,
        start: new Date(cita.dateTime),
        end: new Date(new Date(cita.dateTime).getTime() + 60 * 60 * 1000),
        resourceId: cita.doctorId, // <-- ¡CLAVE! Liga la cita a la columna del doctor
        resource: cita
      }));

      // 2. Guardamos el resultado en la caché para el futuro
      eventsCache.current[cacheKey] = formattedEvents;

      setEvents(formattedEvents);

    } catch (error) {
      notifyError(error, 'No se pudieron cargar las citas.');
    }
  };

  const handleDoctorToggle = (doctorId) => {
    setSelectedDoctors(prev =>
      prev.includes(doctorId) ? prev.filter(id => id !== doctorId) : [...prev, doctorId]
    );
  };

  const handleSelectEvent = (event) => {
    setSelectedAppointment(event.resource);
    setIsDetailsModalOpen(true);
  };

  // NUEVO: Función para recargar después de editar/eliminar
  const handleRefreshAfterUpdate = () => {
    // Vaciamos la caché para obligar al sistema a ir a la Base de Datos
    eventsCache.current = {};
    setIsDetailsModalOpen(false); // Cerramos el modal

    // Llamamos a la función de búsqueda que ya tienes 
    // (fetchAppointments en Coordinador o fetchMyAppointments en Doctor)
    fetchAppointments();
  };

  // --- NUEVO: Generar columnas (Resources) basadas en los doctores seleccionados ---
  // Si hay doctores seleccionados, creamos las columnas con sus nombres.
  const activeResources = doctors
    .filter(doc => selectedDoctors.includes(doc.id))
    .map(doc => ({
      resourceId: doc.id,
      resourceTitle: doc.name // Este texto saldrá arriba en cada columna
    }));

  const minTime = new Date();
  minTime.setHours(7, 0, 0, 0);
  const maxTime = new Date();
  maxTime.setHours(21, 0, 0, 0);

  // Paleta de colores profesionales (Azul, Verde, Naranja, Morado, Rojo, Teal)
  const doctorColors = ['#1976d2', '#388e3c', '#f57c00', '#8e24aa', '#d32f2f', '#00838f'];

  const eventPropGetter = (event) => {
    // Buscamos qué posición ocupa el doctor en nuestro arreglo
    const doctorIndex = doctors.findIndex(doc => doc.id === event.resourceId);

    // Si lo encuentra, le asigna su color. Si tienes más de 6 doctores, los colores se repiten cíclicamente.
    const color = doctorColors[doctorIndex >= 0 ? (doctorIndex % doctorColors.length) : 0];

    return {
      style: {
        backgroundColor: color,
        borderColor: color
      }
    };
  };

  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" color="primary">Gestión de Clínica</Typography>
        <Button variant="contained" color="secondary" onClick={() => setIsCreateModalOpen(true)}>+ Nueva Cita</Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ width: { xs: '100%', md: '15%' }, minWidth: '250px' }}>
          <Paper sx={{ p: 3, borderRadius: 3, height: 'calc(100vh - 130px)', overflowY: 'auto' }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>Doctores</Typography>
            <Divider sx={{ mb: 2 }} />
            <FormGroup>
              {doctors.map((doc) => (
                <FormControlLabel
                  key={doc.id}
                  control={
                    <Checkbox checked={selectedDoctors.includes(doc.id)} onChange={() => handleDoctorToggle(doc.id)} />
                  }
                  label={doc.name}
                />
              ))}
            </FormGroup>
          </Paper>
        </Box>

        <Box sx={{ width: { xs: '100%', md: '85%' }, flexGrow: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <Paper sx={{ p: 2, borderRadius: 3, height: 'calc(100vh - 130px)', display: 'flex', flexDirection: 'column' }}>
            <Calendar
              eventPropGetter={eventPropGetter} // <-- AGREGA ESTO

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

              // --- ¡CONFIGURACIÓN CLAVE DE COLUMNAS (RECURSOS)! ---
              // Si el arreglo activeResources tiene algo, lo inyecta para hacer columnas
              resources={activeResources.length > 0 ? activeResources : undefined}
              resourceIdAccessor="resourceId"
              resourceTitleAccessor="resourceTitle"

              // ---------------------------------------------------
              date={currentDate} // Le dice al calendario qué fecha mostrar
              onNavigate={(date) => setCurrentDate(date)} // Escucha cuando das clic a Next/Back/Today

            />
          </Paper>
        </Box>
      </Box>

      <CreateAppointmentModal
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onAppointmentCreated={fetchAppointments}
        date={currentDate} />

      <AppointmentDetailsModal
        open={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        appointment={selectedAppointment}
        onRefresh={handleRefreshAfterUpdate} />
    </Box>
  );
}
