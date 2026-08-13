import { useState } from 'react'
import { TextField, Button, Box, Typography, Paper, Alert } from '@mui/material';
import api from '../services/api';
import { useNavigate, Link } from 'react-router-dom';


function RegisterCoordinatorPage() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });

    const [status, setStatus] = useState({
        type: '',
        message: ''
    });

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
            await api.post('/authenticate/coordinator', formData);
            setStatus({ type: 'success', message: '¡Coordinador registrado con éxito! Redirigiendo...' });

            setTimeout(() => {
                navigate('/login');

            }, 2000);
            
        } catch (error) {
            setStatus({
                type: 'error',
                message: error.response?.data?.message || 'Ocurrió un error al registrar el coordinador.'
            });
        }
    };

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
            <Paper elevation={3} sx={{ padding: 4, width: '100%', maxWidth: '450px', display: 'flex', flexDirection: 'column', gap: 2 }}>

                <Typography variant="h5" align="center" fontWeight="bold" color="primary">
                    Registro de Coordinador
                </Typography>
                <Typography variant="body2" align="center" color="textSecondary" mb={2}>
                    Crea una cuenta administrativa para la clínica
                </Typography>

                {/* Alerta dinámica para mostrar errores o éxito */}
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
                    <Button type="submit" variant="contained" color="primary" size="large" sx={{ mt: 2 }}>
                        Registrar Coordinador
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

export default RegisterCoordinatorPage;
