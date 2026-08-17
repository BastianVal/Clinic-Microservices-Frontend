import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box, MenuItem } from '@mui/material';
import api from '../services/api';
import { notify, notifyError } from '../services/notifications';

export default function DoctorModal({ open, onClose, doctor, onRefresh }) {
  const [specialties, setSpecialties] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    specialtyId: ''
  });

  useEffect(() => {
    if (open && doctor) {
      setFormData({
        name: doctor.name || '',
        specialtyId: doctor.specialtyId || ''
      });
      fetchSpecialties();
    }
  }, [open, doctor]);

  const fetchSpecialties = async () => {
    try {
      const response = await api.get('/specialty');
      const dataArray = Array.isArray(response.data) ? response.data : (response.data.content || []);
      setSpecialties(dataArray);
    } catch (error) {
      notifyError(error, 'No se pudieron cargar las especialidades.');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.name || !formData.specialtyId) {
      notify('Por favor, completa todos los campos.', 'warning');
      return;
    }

    try {
      // Solo manejamos PUT porque la creación es por redirección
      await api.put(`/doctor/${doctor.id}`, formData);
      onRefresh(); 
      onClose();   
    } catch (error) {
      notifyError(error, 'Hubo un error al actualizar los datos.');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ backgroundColor: '#fff3e0' }}>
        Editar Perfil Profesional
      </DialogTitle>
      
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
          {/* Email informativo (deshabilitado) para que el coordinador sepa a quién edita */}
          <TextField
            fullWidth
            label="Correo electrónico (No editable)"
            value={doctor?.email || ''}
            disabled
            variant="filled"
          />

          <TextField
            fullWidth
            label="Nombre completo"
            name="name"
            value={formData.name}
            onChange={handleChange}
          />
          
          <TextField
            select
            fullWidth
            label="Especialidad"
            name="specialtyId"
            value={formData.specialtyId}
            onChange={handleChange}
          >
            {specialties.map((spec) => (
              <MenuItem key={spec.id} value={spec.id}>
                {spec.name}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} color="inherit">Cancelar</Button>
        <Button onClick={handleSave} color="primary" variant="contained">
          Guardar Cambios
        </Button>
      </DialogActions>
    </Dialog>
  );
}
