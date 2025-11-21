import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material';
import { AccountCircle } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const [patients, setPatients] = useState([]);
  const [labOrders, setLabOrders] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [patientsRes, ordersRes] = await Promise.all([
        axios.get('/api/patients'),
        axios.get('/api/lab-orders')
      ]);
      setPatients(patientsRes.data);
      setLabOrders(ordersRes.data);
    } catch (error) {
      console.error('Error cargando datos:', error);
    }
  };

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
    logout();
  };

  return (
    <div>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            MediCare Portal
          </Typography>
          <Typography variant="body1" sx={{ mr: 2 }}>
            Bienvenido, {user?.name}
          </Typography>
          <div>
            <IconButton
              size="large"
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleMenu}
              color="inherit"
            >
              <AccountCircle />
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorEl}
              anchorOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              keepMounted
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              open={Boolean(anchorEl)}
              onClose={handleClose}
            >
              <MenuItem onClick={handleLogout}>Cerrar Sesión</MenuItem>
            </Menu>
          </div>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Dashboard
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h5" component="div">
                  Pacientes
                </Typography>
                <Typography variant="h3" color="primary">
                  {patients.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total de pacientes registrados
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h5" component="div">
                  Órdenes de Laboratorio
                </Typography>
                <Typography variant="h3" color="secondary">
                  {labOrders.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total de órdenes creadas
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" gutterBottom>
            Acciones Rápidas
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button variant="contained" color="primary">
              Nuevo Paciente
            </Button>
            <Button variant="contained" color="secondary">
              Nueva Orden de Laboratorio
            </Button>
            <Button variant="outlined">
              Ver Citas
            </Button>
            <Button variant="outlined">
              Ver Reportes
            </Button>
          </Box>
        </Box>
      </Container>
    </div>
  );
};

export default Dashboard;
