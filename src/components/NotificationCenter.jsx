import { useEffect, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';
import { NOTIFICATION_EVENT } from '../services/notifications';

export default function NotificationCenter() {
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  useEffect(() => {
    const handleNotification = ({ detail }) => {
      setNotification({ open: true, ...detail });
    };

    window.addEventListener(NOTIFICATION_EVENT, handleNotification);
    return () => window.removeEventListener(NOTIFICATION_EVENT, handleNotification);
  }, []);

  const handleClose = (_, reason) => {
    if (reason === 'clickaway') return;
    setNotification((current) => ({ ...current, open: false }));
  };

  return (
    <Snackbar
      open={notification.open}
      autoHideDuration={5000}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert
        onClose={handleClose}
        severity={notification.severity}
        variant="filled"
        sx={{ width: '100%' }}
      >
        {notification.message}
      </Alert>
    </Snackbar>
  );
}
