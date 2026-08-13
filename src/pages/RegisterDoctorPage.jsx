import { useState, useEffect } from 'react';
import { TextField, Button, Box, Typography, Paper, Alert, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

export default function RegisterDoctorPage() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        specialtyId: '' // Ajusta el nombre de esta variable según el DTO de tu backend
    });

    const [specialties, setSpecialties] = useState([]);
    const [status, setStatus] = useState({ type: '', message: '' });

    // Se ejecuta automáticamente al cargar la pantalla para llenar el select
    useEffect(() => {
        const fetchSpecialties = async () => {
            try {
                // Ajusta esta ruta según el endpoint que devuelva la lista de especialidades
                const response = await api.get('/specialty');
                setSpecialties(response.data);
            } catch (error) {
                console.error("Error al cargar especialidades:", error);
                setStatus({ type: 'error', message: 'No se pudieron cargar las especialidades médicas.' });
            }
        };

        fetchSpecialties();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: '', message: '' });

        try {
            await api.post('/authenticate/doctor', formData);
            setStatus({ type: 'success', message: '¡Doctor registrado con éxito! Redirigiendo al login...' });

            setTimeout(() => {
                navigate('/login');
            }, 2000);

        } catch (error) {
            setStatus({
                type: 'error',
                message: error.response?.data?.message || 'Ocurrió un error al registrar al doctor.'
            });
        }
    };

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
            <Paper elevation={3} sx={{ padding: 4, width: '100%', maxWidth: '450px', display: 'flex', flexDirection: 'column', gap: 2 }}>

                <Typography variant="h5" align="center" fontWeight="bold" color="primary">
                    Registro Médico
                </Typography>
                <Typography variant="body2" align="center" color="textSecondary" mb={2}>
                    Da de alta a un nuevo doctor en el sistema
                </Typography>

                {status.message && (
                    <Alert severity={status.type}>{status.message}</Alert>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <TextField
                        label="Nombre Completo"
                        variant="outlined"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        fullWidth
                    />
                    <TextField
                        label="Correo Electrónico"
                        type="email"
                        variant="outlined"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        fullWidth
                    />
                    <TextField
                        label="Contraseña"
                        type="password"
                        variant="outlined"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        fullWidth
                    />

                    {/* Selector de Especialidad */}
                    <FormControl fullWidth required>
                        <InputLabel id="specialty-label">Especialidad</InputLabel>
                        <Select
                            labelId="specialty-label"
                            name="specialtyId"
                            value={formData.specialtyId}
                            label="Especialidad"
                            onChange={handleChange}
                        >
                            {specialties.length > 0
                                ? (specialties.map((spec) => (
                                    <MenuItem key={spec.id} value={spec.id}>
                                        {spec.name} {/* Ajusta 'spec.name' según cómo devuelva los datos tu DTO */}
                                    </MenuItem>
                                ))
                                )
                                : (<MenuItem value="" disabled>Cargando especialidades...</MenuItem>
                                )}
                        </Select>
                    </FormControl>

                    <Button type="submit" variant="contained" color="primary" size="large" sx={{ mt: 2 }}>
                        Registrar Doctor
                    </Button>
                </form>

                <Box textalign="center" mt={2}>
                    <Typography variant="body2">
                        ¿Ya tienes cuenta? <Link to="/login" style={{ color: '#1976d2', textDecoration: 'none' }}>Inicia Sesión aquí</Link>
                    </Typography>
                </Box>

            </Paper>
        </Box>
    );
}