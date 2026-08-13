import { useState } from 'react';
import { Box, Typography, Paper, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress } from '@mui/material';
import api from '../services/api';
import DoctorModal from '../components/DoctorModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal'; // ¡Reciclando ando!
import ConfirmActivateModal from '../components/ConfirmActivateModal'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// ... otros imports
import { useNavigate } from 'react-router-dom';

export default function DoctorManagement() {
  // const [doctors, setDoctors] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [doctorToDelete, setDoctorToDelete] = useState(null);

  const [isActivateModalOpen, setIsActivateModalOpen] = useState(false);
  const [doctorToActivate, setDoctorToActivate] = useState(null);

  const navigate = useNavigate();
  // ... estados y funciones anteriores

  const queryClient = useQueryClient(); // Herramienta para manipular la caché

  // useEffect(() => {
  //   fetchDoctors();
  // }, []);

  // 1. LA MAGIA DE LECTURA (GET): Reemplaza al useEffect y al estado manual
  const { data: doctors = [], isLoading } = useQuery({
    queryKey: ['doctors'], // Esta es la "llave" de la caché
    queryFn: async () => {
      const response = await api.get('/doctor');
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
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      setIsDeleteModalOpen(false);
      setDoctorToDelete(null);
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
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      setIsActivateModalOpen(false);
      setDoctorToActivate(null);
    },
    onError: (error) => {
      console.error("Error al activar:", error);
      alert("No se pudo activar al doctor.");
    }
  });

  // const fetchDoctors = async () => {
  //   try {
  //     const response = await api.get('/doctor');//MODIFIEEEEEEED
  //     const dataArray = Array.isArray(response.data) ? response.data : (response.data.content || []);
  //     setDoctors(dataArray);
  //   } catch (error) {
  //     console.error("Error cargando doctores:", error);
  //   }
  // };

  const handleOpenCreate = () => {
    setSelectedDoctor(null);
    navigate('/register/doctor');
  };

  const handleOpenEdit = (doctor) => {
    setSelectedDoctor(doctor);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (doctor) => {
    setDoctorToDelete(doctor);
    setIsDeleteModalOpen(true);
  };

  const handleOpenActivate = (doctor) => {
    setDoctorToActivate(doctor);
    setIsActivateModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!doctorToDelete) return;
    deleteDoctorMutation.mutate(doctorToDelete.appUserId);
  }; 

  // const confirmDelete = async () => {
  //   if (!doctorToDelete) return;
  //   try {
  //     await api.post(`/account/deactivate/${doctorToDelete.appUserId}`);//MODIFIEEEEEEEEEEEEEEED
  //     fetchDoctors();
  //     setIsDeleteModalOpen(false);
  //     setDoctorToDelete(null);
  //   } catch (error) {
  //     console.error("Error al eliminar:", error);
  //     alert("No se pudo eliminar al doctor. Es posible que tenga citas asignadas.");
  //   }
  // };

  const confirmActivate = async () => {
    if (!doctorToActivate) return;
    activateDoctorMutation.mutate(doctorToActivate.appUserId);
  };

  // const confirmActivate = async () => {
  //   if (!doctorToActivate) return;
  //   try {
  //     await api.post(`/account/activate/${doctorToActivate.appUserId}`);//MODIFIEEEEEEEEEEEEEEED
  //     fetchDoctors();
  //     setIsActivateModalOpen(false);
  //     setDoctorToActivate(null);
  //   } catch (error) {
  //     console.error("Error al habilitar:", error);
  //     alert("No se pudo habilitar al doctor.");
  //   }
  // };


  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" color="primary">Gestión de Doctores</Typography>
        <Button variant="contained" color="secondary" onClick={handleOpenCreate}>
          + Nuevo Doctor
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.05)' }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#f8fbff' }}>
            <TableRow>
              {/* <TableCell sx={{ fontWeight: 'bold' }}>ID</TableCell> */}
              <TableCell sx={{ fontWeight: 'bold' }}>Nombre</TableCell>
              {/* <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell> */}
              <TableCell sx={{ fontWeight: 'bold' }}>Especialidad</TableCell>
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
              : doctors.length > 0
                ? doctors.map((doc) => (
                  <TableRow key={doc.id} hover>
                    {/* <TableCell>{doc.id}</TableCell> */}
                    <TableCell>{doc.name}</TableCell>
                    {/* <TableCell>{doc.email}</TableCell> */}
                    <TableCell>{doc.specialty}</TableCell>
                    <TableCell sx={{ textAlign: 'center' }}>
                      <Button size="small" color="primary" onClick={() => handleOpenEdit(doc)} sx={{ mr: 1 }}>
                        Editar
                      </Button>
                      {doc.isActive
                        ? <Button size="small" color="error" onClick={() => handleOpenDelete(doc)}>
                          Desactivar
                        </Button>
                        : <Button size="small" color="success" onClick={() => handleOpenActivate(doc)}>
                          Activar
                        </Button>}
                    </TableCell>
                  </TableRow>))
                : <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    No hay doctores registrados aún.
                  </TableCell>
                </TableRow>
            }
          </TableBody>
        </Table>
      </TableContainer>

      <DoctorModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        doctor={selectedDoctor}
        onRefresh={() => queryClient.invalidateQueries({ queryKey: ['doctors'] })} />
      {/* onRefresh={fetchDoctors} /> */}

      <ConfirmDeleteModal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Eliminar Doctor"
        message={
          <>
            ¿Estás seguro de que deseas deshabilitar a este doctor <strong>{doctorToDelete?.name}</strong>?
            <br /><br />
            Si tiene citas asignadas, es posible que el sistema no te permita eliminarlo hasta reasignarlas.
          </>
        }
      />

      <ConfirmActivateModal
        open={isActivateModalOpen}
        onClose={() => setIsActivateModalOpen(false)}
        onConfirm={confirmActivate}
        title="Habilitar Doctor"
        message={
          <>
            ¿Estás seguro de que deseas habilitar a este doctor <strong>{doctorToActivate?.name}</strong>?
          </>
        }
      />
    </Box>
  );
}
