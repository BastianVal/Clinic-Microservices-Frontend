import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, TextField, MenuItem, Box, Grid } from '@mui/material';
import { format } from 'date-fns';
import api from '../services/api';
import { notifyError } from '../services/notifications';
import ConfirmDeleteModal from './ConfirmDeleteModal';

export default function AppointmentDetailsModal({ open, onClose, appointment, onRefresh }) {
  const [isEditing, setIsEditing] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [rooms, setRooms] = useState([]); 
  const [patients, setPatients] = useState([]); // <-- NUEVO: Estado para pacientes
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);

  const [formData, setFormData] = useState({
    patientId: '', // <-- NUEVO: Agregamos patientId
    doctorId: '',
    roomId: '',
    dateTime: ''
  });

  useEffect(() => {
    if (open && appointment) {
      setIsEditing(false); 
      setFormData({
        patientId: appointment.patientId || '', // <-- Inicializamos con el paciente actual
        doctorId: appointment.doctorId || '',
        roomId: appointment.roomId || '',
        dateTime: appointment.dateTime ? format(new Date(appointment.dateTime), "yyyy-MM-dd'T'HH:mm") : ''
      });
    }
  }, [open, appointment]);

  useEffect(() => {
    if (isEditing) {
      fetchCatalogs();
    }
  }, [isEditing]);

  const fetchCatalogs = async () => {
    try {
      // Hacemos las 3 peticiones al mismo tiempo
      const [docsRes, roomsRes, patientsRes] = await Promise.all([
        api.get('/doctor'),
        api.get('/room'),
        api.get('/patient') // <-- NUEVO: Pedimos la lista de pacientes
      ]);
      setDoctors(Array.isArray(docsRes.data) ? docsRes.data : (docsRes.data.content || []));
      setRooms(Array.isArray(roomsRes.data) ? roomsRes.data : (roomsRes.data.content || []));
      setPatients(Array.isArray(patientsRes.data) ? patientsRes.data : (patientsRes.data.content || []));
    } catch (error) {
      notifyError(error, 'No se pudieron cargar los datos de la cita.');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      await api.put(`/appointment/${appointment.id}`, {
        patientId: formData.patientId, // <-- Mandamos el patientId modificado
        doctorId: formData.doctorId,
        roomId: formData.roomId,
        dateTime: `${formData.dateTime}:00`
      });
      onRefresh(); 
      onClose();
    } catch (error) {
      notifyError(error, 'Hubo un error al actualizar la cita.');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/appointment/${appointment.id}`);
      setIsCancelConfirmOpen(false);
      onRefresh();
      onClose();
    } catch (error) {
      notifyError(error, 'Hubo un error al cancelar la cita.');
    }
  };

  if (!appointment) return null;

  return (
    <>
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ backgroundColor: isEditing ? '#fff3e0' : 'transparent' }}>
        {isEditing ? 'Editar Cita' : 'Detalles de la Cita'}
      </DialogTitle>
      
      <DialogContent dividers>
        {!isEditing ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 1 }}>
            <Typography variant="h6" color="primary">
              Paciente: {appointment.patientName || `ID: ${appointment.patientId}`}
            </Typography>
            <Typography variant="body1">
              <strong>Fecha y Hora:</strong> {format(new Date(appointment.dateTime), 'dd/MM/yyyy - HH:mm')}
            </Typography>
            <Typography variant="body1">
              <strong>Doctor Asignado:</strong> {appointment.doctorName || `Doctor ID: ${appointment.doctorId}`}
            </Typography>
            <Typography variant="body1">
              <strong>Consultorio / Sala:</strong> {appointment.roomNumber || `Sala ID: ${appointment.roomId}`}
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {/* NUEVO: Selector de Pacientes */}
            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Paciente"
                name="patientId"
                value={formData.patientId}
                onChange={handleChange}
              >
                {patients.map((pat) => (
                  <MenuItem key={pat.id} value={pat.id}>
                    {pat.name || `Paciente ${pat.id}`}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Fecha y Hora"
                type="datetime-local"
                name="dateTime"
                value={formData.dateTime}
                onChange={handleChange}
                inputlabelprops={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Doctor"
                name="doctorId"
                value={formData.doctorId}
                onChange={handleChange}
              >
                {doctors.map((doc) => (
                  <MenuItem key={doc.id} value={doc.id}>{doc.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Sala (Room)"
                name="roomId"
                value={formData.roomId}
                onChange={handleChange}
              >
                {rooms.map((room) => (
                  <MenuItem key={room.id} value={room.id}>
                    {room.number || `Sala ${room.id}`}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        {!isEditing ? (
          <>
            <Button onClick={() => setIsCancelConfirmOpen(true)} color="error" sx={{ mr: 'auto' }}>Cancelar Cita</Button>
            <Button onClick={onClose} color="inherit">Cerrar</Button>
            <Button onClick={() => setIsEditing(true)} color="primary" variant="contained">Editar</Button>
          </>
        ) : (
          <>
            <Button onClick={() => setIsEditing(false)} color="inherit">Cancelar Edición</Button>
            <Button onClick={handleSave} color="secondary" variant="contained">Guardar Cambios</Button>
          </>
        )}
      </DialogActions>
    </Dialog>

    <ConfirmDeleteModal
      open={isCancelConfirmOpen}
      onClose={() => setIsCancelConfirmOpen(false)}
      onConfirm={handleDelete}
      title="Cancelar Cita"
      confirmLabel="Cancelar cita"
      message={
        <>
          ¿Estás seguro de que deseas cancelar esta cita?
          <br /><br />
          Esta acción no se puede deshacer.
        </>
      }
    />
    </>
  );
}
