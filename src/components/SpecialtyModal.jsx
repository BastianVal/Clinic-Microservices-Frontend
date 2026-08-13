import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box } from '@mui/material';
import api from '../services/api';

export default function SpecialtyModal({ open, onClose, specialty, onRefresh }) {
  const [formData, setFormData] = useState({
    name: ''
  });

  useEffect(() => {
    if (open) {
      setFormData({
        name: specialty ? specialty.name : ''
      });
    }
  }, [open, specialty]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      alert("Por favor, ingresa el nombre de la especialidad.");
      return;
    }

    try {
      if (specialty) {
        // MODO EDICIÓN
        await api.put(`/specialty/${specialty.id}`, formData);
      } else {
        // MODO CREACIÓN
        await api.post('/specialty', formData);
      }
      onRefresh(); 
      onClose();   
    } catch (error) {
      console.error("Error al guardar la especialidad:", error);
      alert("Hubo un error al guardar los datos.");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ backgroundColor: specialty ? '#fff3e0' : '#e3f2fd' }}>
        {specialty ? 'Editar Especialidad' : 'Nueva Especialidad'}
      </DialogTitle>
      
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
          <TextField
            fullWidth
            label="Nombre de la Especialidad"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Ej. Cardiología, Pediatría, Dermatología..."
            autoFocus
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