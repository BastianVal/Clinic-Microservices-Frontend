import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box } from '@mui/material';
import api from '../services/api';
import { notify, notifyError } from '../services/notifications';

export default function RoomModal({ open, onClose, room, onRefresh }) {
  const [formData, setFormData] = useState({
    number: '' // Basado en la propiedad room.number que usamos en el modal de citas
  });

  useEffect(() => {
    if (open) {
      setFormData({
        number: room ? room.number : ''
      });
    }
  }, [open, room]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!formData.number) {
      notify('Por favor, ingresa el identificador del consultorio.', 'warning');
      return;
    }

    try {
      if (room) {
        // MODO EDICIÓN
        await api.put(`/room/${room.id}`, formData);
      } else {
        // MODO CREACIÓN
        await api.post('/room', formData);
      }
      onRefresh(); 
      onClose();   
    } catch (error) {
      notifyError(error, 'Hubo un error al guardar los datos.');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ backgroundColor: room ? '#fff3e0' : '#e3f2fd' }}>
        {room ? 'Editar Consultorio' : 'Nuevo Consultorio'}
      </DialogTitle>
      
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
          <TextField
            fullWidth
            label="Número o Identificador"
            name="number"
            value={formData.number}
            onChange={handleChange}
            placeholder="Ej. 101, Principal, Pediatría A..."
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
