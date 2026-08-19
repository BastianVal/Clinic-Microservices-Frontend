import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from '@mui/material';

export default function ConfirmDeleteModal({ open, onClose, onConfirm, title, message, confirmLabel = 'Eliminar' }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ color: '#d32f2f', fontWeight: 'bold' }}>
        {title || 'Confirmar Eliminación'}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          {message || '¿Estás seguro de que deseas eliminar este registro? Esta acción no se puede deshacer.'}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} color="inherit">Cancelar</Button>
        <Button onClick={onConfirm} color="error" variant="contained">
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
