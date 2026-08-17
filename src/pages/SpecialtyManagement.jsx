import { useState } from 'react';
import { Box, Typography, Paper, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress } from '@mui/material';
import api from '../services/api';
import { notifyError } from '../services/notifications';
import SpecialtyModal from '../components/SpecialtyModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function SpecialtyManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSpecialty, setSelectedSpecialty] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [specialtyToDelete, setSpecialtyToDelete] = useState(null);

  const queryClient = useQueryClient();

  // 1. LA MAGIA DE LECTURA (GET): Reemplaza al useEffect y al estado manual
  const { data: specialties = [], isLoading } = useQuery({
    queryKey: ['specialties'], // Esta es la "llave" de la caché
    queryFn: async () => {
      const response = await api.get('/specialty');
      return Array.isArray(response.data) ? response.data : (response.data.content || []);
    }
  });

  // 2. LA MAGIA DE ESCRITURA (DEACTIVATE): Maneja el borrado y refresca la tabla solo
  const deleteSpecialtyMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/specialty/${id}`)
    },
    onSuccess: () => {
      // Si se borró con éxito, invalidamos la caché para que TanStack vuelva a pedir los datos
      queryClient.invalidateQueries({ queryKey: ['specialties'] });
      setIsDeleteModalOpen(false);
      setSpecialtyToDelete(null);
    },
    onError: (error) => {
      notifyError(error, 'No se pudo eliminar la especialidad. Es posible que tenga doctores asignados.');
    }
  });

  const handleOpenCreate = () => {
    setSelectedSpecialty(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (specialty) => {
    setSelectedSpecialty(specialty);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (specialty) => {
    setSpecialtyToDelete(specialty);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!specialtyToDelete) return;
    deleteSpecialtyMutation.mutate(specialtyToDelete.id);
  };

  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" color="primary">Gestión de Especialidades</Typography>
        <Button variant="contained" color="secondary" onClick={handleOpenCreate}>
          + Nueva Especialidad
        </Button>
      </Box>

      {/* Ajusté el maxWidth a 600 porque al tener solo dos columnas no necesita ser tan ancha */}
      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.05)', maxWidth: 600 }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#f8fbff' }}>
            <TableRow>
              {/* ¡Columna de ID eliminada! Solo mostramos Nombre y Acciones */}
              <TableCell sx={{ fontWeight: 'bold', width: '70%' }}>Nombre de la Especialidad</TableCell>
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
              : specialties.length > 0 ? (
                specialties.map((specialty) => (
                  <TableRow key={specialty.id} hover>
                    <TableCell>{specialty.name}</TableCell>
                    <TableCell sx={{ textAlign: 'center' }}>
                      <Button size="small" color="primary" onClick={() => handleOpenEdit(specialty)} sx={{ mr: 1 }}>
                        Editar
                      </Button>
                      <Button size="small" color="error" onClick={() => handleOpenDelete(specialty)}>
                        Eliminar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={2} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    No hay especialidades registradas aún.
                  </TableCell>
                </TableRow>
              )}
          </TableBody>
        </Table>
      </TableContainer>

      <SpecialtyModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        specialty={selectedSpecialty}
        onRefresh={() => queryClient.invalidateQueries({ queryKey: ['specialties'] })} />

      <ConfirmDeleteModal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Eliminar Especialidad"
        message={
          <>
            ¿Estás seguro de que deseas eliminar la especialidad de <strong>{specialtyToDelete?.name}</strong>?
            <br /><br />
            Asegúrate de que no haya doctores vinculados a esta especialidad antes de proceder.
          </>
        }
      />
    </Box>
  );
}
