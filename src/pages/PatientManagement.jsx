import { useState, useContext } from 'react';
import { Box, Typography, Paper, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress } from '@mui/material';
import api from '../services/api';
import { notifyError } from '../services/notifications';
import PatientModal from '../components/PatientModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { AuthContext } from '../context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function PatientManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const { user } = useContext(AuthContext)
  const canManagePatients = user?.role === 'ROLE_COORDINATOR';

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState(null);

  const queryClient = useQueryClient(); // Herramienta para manipular la caché

  // 1. LA MAGIA DE LECTURA (GET): Reemplaza al useEffect y al estado manual
  const { data: patients = [], isLoading } = useQuery({
    queryKey: ['patients'], // Esta es la "llave" de la caché
    queryFn: async () => {
      const response = await api.get('/patient');
      return Array.isArray(response.data) ? response.data : (response.data.content || []);
    }
  });

  // 2. LA MAGIA DE ESCRITURA (DEACTIVATE): Maneja el borrado y refresca la tabla solo
  const deletePatientMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/patient/${id}`)
    },
    onSuccess: () => {
      // Si se borró con éxito, invalidamos la caché para que TanStack vuelva a pedir los datos
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      setIsDeleteModalOpen(false);
      setPatientToDelete(null);
    },
    onError: (error) => {
      notifyError(error, 'No se pudo eliminar al paciente. Es posible que tenga citas asignadas.');
    }
  });

  const handleOpenCreate = () => {
    setSelectedPatient(null); // Pasamos null para que el modal sepa que es Crear
    setIsModalOpen(true);
  };

  const handleOpenEdit = (patient) => {
    setSelectedPatient(patient); // Le pasamos los datos del paciente a editar
    setIsModalOpen(true);
  };

  // 1. Esta función solo abre el modal y "prepara" al paciente en la mira
  const handleOpenDelete = (patient) => {
    setPatientToDelete(patient);
    setIsDeleteModalOpen(true);
  };

  // 2. Esta es la que realmente va al backend si el usuario dice que SÍ
  const confirmDelete = async () => {
    if (!patientToDelete) return;
    deletePatientMutation.mutate(patientToDelete.id);
  };

  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" color="primary">Gestión de Pacientes</Typography>

        {canManagePatients &&
          <Button variant="contained" color="secondary" onClick={handleOpenCreate}>
            + Nuevo Paciente
          </Button>
        }

      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.05)' }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#f8fbff' }}>
            <TableRow>
              {/* <TableCell sx={{ fontWeight: 'bold' }}>ID</TableCell> */}
              <TableCell sx={{ fontWeight: 'bold' }}>Nombre</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
              {canManagePatients && (
                <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Acciones</TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading
              ? <TableRow>
                <TableCell colSpan={canManagePatients ? 3 : 2} align="center" sx={{ py: 3 }}>
                  <CircularProgress size={30} sx={{ color: '#64b5f6' }} />
                </TableCell>
              </TableRow>
              : patients.length > 0 ? (
                patients.map((patient) => (
                  <TableRow key={patient.id} hover>
                    {/* <TableCell>{patient.id}</TableCell> */}
                    <TableCell>{patient.name}</TableCell>
                    <TableCell>{patient.email}</TableCell>
                    {canManagePatients && (
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Button
                          size="small"
                          color="primary"
                          onClick={() => handleOpenEdit(patient)}
                          sx={{ mr: 1 }}
                        >
                          Editar
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          onClick={() => handleOpenDelete(patient)}
                        >
                          Eliminar
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={canManagePatients ? 3 : 2} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    No hay pacientes registrados aún.
                  </TableCell>
                </TableRow>
              )}
          </TableBody>
        </Table>
      </TableContainer>

      {canManagePatients && (
        <>
          <PatientModal
            open={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            patient={selectedPatient}
            onRefresh={() => queryClient.invalidateQueries({ queryKey: ['patients'] })}
          />

          <ConfirmDeleteModal
            open={isDeleteModalOpen}
            onClose={() => setIsDeleteModalOpen(false)}
            onConfirm={confirmDelete}
            title="Eliminar Paciente"
            message={
              <>
                ¿Estás seguro de que deseas eliminar a
                <br></br>
                <strong>{patientToDelete?.name}</strong>?
                <br></br>
                Todos los datos asociados podrían verse afectados.
              </>
            }
          />
        </>
      )}
    </Box>
  );
}
