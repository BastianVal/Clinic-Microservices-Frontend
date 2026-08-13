import { useState, useEffect } from 'react';
import { 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  Button, TextField, FormControl, InputLabel, Select, MenuItem, Alert 
} from '@mui/material';
import api from '../services/api';
import { format } from 'date-fns';

export default function CreateAppointmentModal({ open, onClose, onAppointmentCreated, date }) {
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    roomId: '',
    dateTime: '' // Tu backend espera "2026-05-05T10:30:00", el input nos dará algo muy similar
  });

  // Estados para los selectores
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');

  // Cargar los catálogos cuando el modal se abre
  useEffect(() => {
    if (open) {
      fetchCatalogs();
      // Reseteamos el formulario cada vez que se abre
      const formattedDate = format(date, 'yyyy-MM-dd');
      setFormData({ patientId: '', doctorId: '', roomId: '', dateTime: `${formattedDate}T07:00` });//AQUIIIIIIIIIIIIIIIIIII
      setError('');
    }
  }, [open, date]);

  const fetchCatalogs = async () => {
    try {
      // Hacemos las 3 peticiones al mismo tiempo para que sea más rápido
      const [doctorsRes, patientsRes, roomsRes] = await Promise.all([
        api.get('/doctor'),
        api.get('/patient'),
        api.get('/room')
      ]);
      setDoctors(doctorsRes.data);
      setPatients(patientsRes.data);
      setRooms(roomsRes.data);
    } catch (err) {
      console.error("Error al cargar catálogos:", err);
      setError("No se pudieron cargar las listas. Verifica tu conexión al servidor.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async () => {
    setError('');
    try {
      // Ajustamos los segundos para que sea un formato ISO estricto si tu backend lo exige
      const payload = {
        ...formData,
        dateTime: formData.dateTime.length === 16 ? `${formData.dateTime}:00` : formData.dateTime
      };

      await api.post('/appointment', payload);
      
      // Le avisamos al Dashboard que la cita se creó para que refresque el calendario
      onAppointmentCreated(); 
      onClose(); // Cerramos el modal
      
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la cita.');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 'bold', color: '#1976d2' }}>Agendar Nueva Cita</DialogTitle>
      
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
        {error && <Alert severity="error">{error}</Alert>}

        {/* Selector de Paciente */}
        <FormControl fullWidth required sx={{ mt: 1 }}>
          <InputLabel>Paciente</InputLabel>
          <Select name="patientId" value={formData.patientId} label="Paciente" onChange={handleChange}>
            {patients.length > 0 ? (
              patients.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)
            ) : (
              <MenuItem value="" disabled>No hay pacientes registrados</MenuItem>
            )}
          </Select>
        </FormControl>

        {/* Selector de Doctor */}
        <FormControl fullWidth required>
          <InputLabel>Doctor</InputLabel>
          <Select name="doctorId" value={formData.doctorId} label="Doctor" onChange={handleChange}>
            {doctors.length > 0 ? (
              doctors.map(d => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)
            ) : (
              <MenuItem value="" disabled>No hay doctores registrados</MenuItem>
            )}
          </Select>
        </FormControl>

        {/* Selector de Sala */}
        <FormControl fullWidth required>
          <InputLabel>Sala (Room)</InputLabel>
          <Select name="roomId" value={formData.roomId} label="Sala (Room)" onChange={handleChange}>
            {rooms.length > 0 ? (
              rooms.map(r => <MenuItem key={r.id} value={r.id}>{r.number || `Sala ${r.id}`}</MenuItem>)
            ) : (
              <MenuItem value="" disabled>No hay salas registradas</MenuItem>
            )}
          </Select>
        </FormControl>

        {/* Selector de Fecha y Hora */}
        <TextField
          label="Fecha y Hora"
          type="datetime-local"
          name="dateTime"
          value={formData.dateTime}
          onChange={handleChange}
          required
          fullWidth
          inputlabelprops={{ shrink: true }} // Para que el texto "Fecha y Hora" no se encime
        />
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} color="inherit">Cancelar</Button>
        <Button onClick={handleSubmit} variant="contained" color="primary">
          Agendar Cita
        </Button>
      </DialogActions>
    </Dialog>
  );
}
