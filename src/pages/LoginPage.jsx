import { useState, useContext } from 'react'
import { TextField, Button, Box, Typography, Paper, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

function LoginPage(){
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);

    const [credentials, setCredentails] = useState({
        email:'',
        password:''
    });

    const [error, setError] = useState('');

    const handleChange = (e) => {
        const {name, value} = e.target;
        setCredentails({
            ...credentials,
            [name]:value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await api.post('/authenticate/login', credentials);
            const { token, role, profileId } = response.data;

            login(token, role, profileId)

            if(role === 'ROLE_DOCTOR'){
                navigate('/doctor/dashboard');
            }
            else if (role === 'ROLE_COORDINATOR' || role === 'ROLE_ADMIN'){
                navigate('/coordinator/dashboard');
            }
            else{
                navigate('/');
            }

        } catch {
            setError('Credenciales incorrectas o error en el servidor. Intenta de nuevo.');
        }
    };

    return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#eef2f6' }}>
      <Paper elevation={4} sx={{ padding: 4, width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: 3 }}>
        
        <Box textalign="center">
          <Typography variant="h4" fontWeight="bold" color="primary">
            Clínica App
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Inicia sesión en tu cuenta
          </Typography>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <TextField 
            label="Correo Electrónico" 
            type="email"
            variant="outlined" 
            name="email"
            value={credentials.email}
            onChange={handleChange}
            required
            fullWidth 
          />
          <TextField 
            label="Contraseña" 
            type="password" 
            variant="outlined" 
            name="password"
            value={credentials.password}
            onChange={handleChange}
            required
            fullWidth 
          />
          <Button type="submit" variant="contained" color="primary" size="large">
            Entrar
          </Button>
        </form>

      </Paper>
    </Box>
  );
}

export default LoginPage;
