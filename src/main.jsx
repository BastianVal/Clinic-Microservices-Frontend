import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// 1. Importamos el proveedor y el cliente
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// 2. Importamos las herramientas de desarrollo
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

// 3. Creamos la instancia del cliente
const queryClient = new QueryClient();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      {/* DevTools: Solo aparecerán en desarrollo, es un botón flotante abajo a la derecha */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>,
)
