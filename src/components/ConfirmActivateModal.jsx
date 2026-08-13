import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from '@mui/material';

export default function ConfirmActivateModal({ open, onClose, onConfirm, title, message }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ color: '#06790c', fontWeight: 'bold' }}>
        {title || 'Confirmar Activación'}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          {message || '¿Estás seguro de que deseas habilitar este registro?.'}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} color="inherit">Cancelar</Button>
        <Button onClick={onConfirm} color="success" variant="contained">
          Habilitar
        </Button>
      </DialogActions>
    </Dialog>
  );
}