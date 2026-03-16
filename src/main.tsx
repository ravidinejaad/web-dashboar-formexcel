import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { TransferProvider } from './context/TransferContext.tsx'
import { Toaster } from 'react-hot-toast'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TransferProvider>
      <App />
      <Toaster position="top-right" />
    </TransferProvider>
  </StrictMode>,
)
