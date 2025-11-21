import React from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const { login } = useAuth();

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ padding: 4, width: '100%' }}>
          <Typography component="h1" variant="h4" align="center" gutterBottom>
            MediCare Portal
          </Typography>
          <Typography component="h2" variant="h5" align="center" gutterBottom>
            Portal de Atención Médica
          </Typography>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body1" sx={{ mb: 3 }}>
              Inicie sesión para acceder al sistema de gestión médica
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={login}
              sx={{ minWidth: 200 }}
            >
              Iniciar Sesión
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Login;
