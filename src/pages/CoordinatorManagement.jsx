import { useState } from 'react';
import { Box, Typography, Paper, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress } from '@mui/material';
import api from '../services/api';
import CoordinatorModal from '../components/CoordinatorModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal'; // ¡Reciclando ando!
import ConfirmActivateModal from '../components/ConfirmActivateModal'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// ... otros imports
import { useNavigate } from 'react-router-dom';

export default function CoordinatorManagement() {

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCoordinator, setSelectedCoordinator] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [coordinatorToDelete, setCoordinatorToDelete] = useState(null);

  const [isActivateModalOpen, setIsActivateModalOpen] = useState(false);
  const [coordinatorToActivate, setCoordinatorToActivate] = useState(null);

  const navigate = useNavigate();
  // ... estados y funciones anteriores

  const queryClient = useQueryClient(); // Herramienta para manipular la caché

  // 1. LA MAGIA DE LECTURA (GET): Reemplaza al useEffect y al estado manual
  const { data: coordinators = [], isLoading } = useQuery({
    queryKey: ['coordinators'], // Esta es la "llave" de la caché
    queryFn: async () => {
      const response = await api.get('/coordinator');
      return Array.isArray(response.data) ? response.data : (response.data.content || []);
    }
  });

  // 2. LA MAGIA DE ESCRITURA (DEACTIVATE): Maneja el borrado y refresca la tabla solo
  const deleteDoctorMutation = useMutation({
    mutationFn: async (id) => {
      await api.post(`/account/deactivate/${id}`)
    },
    onSuccess: () => {
      // Si se borró con éxito, invalidamos la caché para que TanStack vuelva a pedir los datos
      queryClient.invalidateQueries({ queryKey: ['coordinators'] });
      setIsDeleteModalOpen(false);
      setCoordinatorToDelete(null);
    },
    onError: (error) => {
      console.error("Error al eliminar:", error);
      alert("No se pudo deshabilitar al doctor. Es posible que tenga citas asignadas.");
    }
  });

  // 3. LA MAGIA DE ESCRITURA (ACTIVATE)
  const activateDoctorMutation = useMutation({
    mutationFn: async (id) => {
      await api.post(`/account/activate/${id}`);
    },
    onSuccess: () => {
      // Si se borró con éxito, invalidamos la caché para que TanStack vuelva a pedir los datos
      queryClient.invalidateQueries({ queryKey: ['coordinators'] });
      setIsActivateModalOpen(false);
      setCoordinatorToActivate(null);
    },
    onError: (error) => {
      console.error("Error al activar:", error);
      alert("No se pudo activar al coordinator.");
    }
  });

  const handleOpenCreate = () => {
    setSelectedCoordinator(null);
    navigate('/register/coordinator');
  };

  const handleOpenEdit = (coordinator) => {
    setSelectedCoordinator(coordinator);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (coordinator) => {
    setCoordinatorToDelete(coordinator);
    setIsDeleteModalOpen(true);
  };

  const handleOpenActivate = (coordinator) => {
    setCoordinatorToActivate(coordinator);
    setIsActivateModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!coordinatorToDelete) return;
    deleteDoctorMutation.mutate(coordinatorToDelete.appUserId);
  }; 

  const confirmActivate = async () => {
    if (!coordinatorToActivate) return;
    activateDoctorMutation.mutate(coordinatorToActivate.appUserId);
  };

  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" color="primary">Gestión de Doctores</Typography>
        <Button variant="contained" color="secondary" onClick={handleOpenCreate}>
          + Nuevo Coordinador
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.05)' }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#f8fbff' }}>
            <TableRow>
              {/* <TableCell sx={{ fontWeight: 'bold' }}>ID</TableCell> */}
              <TableCell sx={{ fontWeight: 'bold' }}>Nombre</TableCell>
              {/* <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell> */}
              <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading
              ? <TableRow>
                <TableCell colSpan={3} align="center" sx={{ py: 3 }}>
                  <CircularProgress size={30} sx={{ color: '#64b5f6' }} />
                </TableCell>
              </TableRow>
              : coordinators.length > 0
                ? coordinators.map((coor) => (
                  <TableRow key={coor.id} hover>
                    {/* <TableCell>{coor.id}</TableCell> */}
                    <TableCell>{coor.name}</TableCell>
                    {/* <TableCell>{coor.email}</TableCell> */}
                    <TableCell sx={{ textAlign: 'center' }}>
                      <Button size="small" color="primary" onClick={() => handleOpenEdit(coor)} sx={{ mr: 1 }}>
                        Editar
                      </Button>
                      {coor.isActive
                        ? <Button size="small" color="error" onClick={() => handleOpenDelete(coor)}>
                          Desactivar
                        </Button>
                        : <Button size="small" color="success" onClick={() => handleOpenActivate(coor)}>
                          Activar
                        </Button>}
                    </TableCell>
                  </TableRow>))
                : <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    No hay coordinadores registrados aún.
                  </TableCell>
                </TableRow>
            }
          </TableBody>
        </Table>
      </TableContainer>

      <CoordinatorModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        coordinator={selectedCoordinator}
        onRefresh={() => queryClient.invalidateQueries({ queryKey: ['coordinators'] })} />

      <ConfirmDeleteModal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Eliminar Doctor"
        message={
          <>
            ¿Estás seguro de que deseas deshabilitar a este coordinador <strong>{coordinatorToDelete?.name}</strong>?
          </>
        }
      />

      <ConfirmActivateModal
        open={isActivateModalOpen}
        onClose={() => setIsActivateModalOpen(false)}
        onConfirm={confirmActivate}
        title="Habilitar Coordinador"
        message={
          <>
            ¿Estás seguro de que deseas habilitar a este coordinador <strong>{coordinatorToActivate?.name}</strong>?
          </>
        }
      />
    </Box>
  );
}
