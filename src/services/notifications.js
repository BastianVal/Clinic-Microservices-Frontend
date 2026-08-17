const NOTIFICATION_EVENT = 'clinic:notification';

export const notify = (message, severity = 'info') => {
  window.dispatchEvent(new CustomEvent(NOTIFICATION_EVENT, {
    detail: { message, severity }
  }));
};

export const notifyError = (error, fallbackMessage) => {
  const message = error.response?.data?.message || fallbackMessage;
  notify(message, 'error');
};

export { NOTIFICATION_EVENT };
