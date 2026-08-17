import { useState } from 'react';
import { Box, Typography, Paper, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress } from '@mui/material';
import api from '../services/api';
import { notifyError } from '../services/notifications';
import RoomModal from '../components/RoomModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function RoomManagement() {

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState(null);

  const queryClient = useQueryClient(); // Herramienta para manipular la caché

  // 1. LECTURA (GET): Reemplaza al useEffect y al estado manual
  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ['rooms'], // Esta es la "llave" de la caché
    queryFn: async () => {
      const response = await api.get('/room');
      return Array.isArray(response.data) ? response.data : (response.data.content || []);
    }
  });

  const handleOpenCreate = () => {
    setSelectedRoom(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (room) => {
    setSelectedRoom(room);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (room) => {
    setRoomToDelete(room);
    setIsDeleteModalOpen(true);
  };

  // 2. ESCRITURA (DELETE): Maneja el borrado y refresca la tabla solo
  const deleteRoomMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/room/${id}`)
    },
    onSuccess: () => {
      // Si se borró con éxito, invalidamos la caché para que TanStack vuelva a pedir los datos
      queryClient.invalidateQueries({ queryKey: ['rooms'] });//corregido doctors
      setIsDeleteModalOpen(false);
      setRoomToDelete(null);
    },
    onError: (error) => {
      notifyError(error, 'No se pudo eliminar el consultorio. Es posible que tenga citas asignadas.');
    }
  });

    const confirmDelete = async () => {
    if (!roomToDelete) return;
    deleteRoomMutation.mutate(roomToDelete.id);
  };

  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" color="primary">Gestión de Consultorios</Typography>
        <Button variant="contained" color="secondary" onClick={handleOpenCreate}>
          + Nuevo Consultorio
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.05)', maxWidth: 800 }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#f8fbff' }}>
            <TableRow>
              {/* <TableCell sx={{ fontWeight: 'bold', width: '20%' }}>ID</TableCell> */}
              <TableCell sx={{ fontWeight: 'bold', width: '50%' }}>Identificador / Número</TableCell>
              <TableCell sx={{ fontWeight: 'bold', textAlign: 'center', width: '30%' }}>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading
              ? <TableRow>
                <TableCell colSpan={3} align="center" sx={{ py: 3 }}>
                  <CircularProgress size={30} sx={{ color: '#64b5f6' }} />
                </TableCell>
              </TableRow>
              : rooms.length > 0 ? (
                rooms.map((room) => (
                  <TableRow key={room.id} hover>
                    {/* <TableCell>{room.id}</TableCell> */}
                    <TableCell>{room.number}</TableCell>
                    <TableCell sx={{ textAlign: 'center' }}>
                      <Button size="small" color="primary" onClick={() => handleOpenEdit(room)} sx={{ mr: 1 }}>
                        Editar
                      </Button>
                      <Button size="small" color="error" onClick={() => handleOpenDelete(room)}>
                        Eliminar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    No hay consultorios registrados aún.
                  </TableCell>
                </TableRow>
              )}
          </TableBody>
        </Table>
      </TableContainer>

      <RoomModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        room={selectedRoom}
        onRefresh={() => queryClient.invalidateQueries({ queryKey: ['rooms'] })} />

      <ConfirmDeleteModal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Eliminar Consultorio"
        message={
          <>
            ¿Estás seguro de que deseas eliminar el consultorio <strong>{roomToDelete?.number}</strong>?
            <br /><br />
            No podrás deshacer esta acción.
          </>
        }
      />
    </Box>
  );
}
