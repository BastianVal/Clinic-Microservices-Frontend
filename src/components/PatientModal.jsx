import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box } from '@mui/material';
import api from '../services/api';
import { notify, notifyError } from '../services/notifications';

export default function PatientModal({ open, onClose, patient, onRefresh }) {
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  });

  // Efecto para llenar el formulario si estamos editando
  useEffect(() => {
    if (open) {
      setFormData({
        name: patient ? patient.name : '',
        email: patient ? patient.email : ''
      });
    }
  }, [open, patient]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    // Validación básica
    if (!formData.name || !formData.email) {
      notify('Por favor, completa ambos campos.', 'warning');
      return;
    }

    try {
      if (patient) {
        // MODO EDICIÓN: PUT /patient/{id}
        await api.put(`/patient/${patient.id}`, formData);
      } else {
        // MODO CREACIÓN: POST /patient
        await api.post('/patient', formData);
      }
      onRefresh(); // Recargamos la tabla
      onClose();   // Cerramos el modal
    } catch (error) {
      notifyError(error, 'Hubo un error al guardar los datos.');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ backgroundColor: patient ? '#fff3e0' : '#e3f2fd' }}>
        {patient ? 'Editar Paciente' : 'Nuevo Paciente'}
      </DialogTitle>
      
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
          <TextField
            fullWidth
            label="Nombre completo"
            name="name"
            value={formData.name}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            label="Correo electrónico"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} color="inherit">Cancelar</Button>
        <Button onClick={handleSave} color="primary" variant="contained">
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
