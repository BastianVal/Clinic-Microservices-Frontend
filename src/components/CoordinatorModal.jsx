import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box } from '@mui/material';
import api from '../services/api';
import { notify, notifyError } from '../services/notifications';

export default function CoordinatorModal({ open, onClose, coordinator, onRefresh }) {
    const [formData, setFormData] = useState({
        name: ''
    });

    useEffect(() => {
        if (open && coordinator) {
            setFormData({
                name: coordinator.name || ''
            });
        }
    }, [open, coordinator]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        if (!formData.name) {
            notify('Por favor, completa todos los campos.', 'warning');
            return;
        }

        try {
            // Solo manejamos PUT porque la creación es por redirección
            await api.put(`/coordinator/${coordinator.id}`, formData);
            onRefresh();
            onClose();
        } catch (error) {
            notifyError(error, 'Hubo un error al actualizar los datos.');
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle sx={{ backgroundColor: '#fff3e0' }}>
                Editar Perfil
            </DialogTitle>

            <DialogContent dividers>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
                    {/* Email informativo (deshabilitado) para que el coordinador sepa a quién edita */}
                    <TextField
                        fullWidth
                        label="Correo electrónico (No editable)"
                        value={coordinator?.email || ''}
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
