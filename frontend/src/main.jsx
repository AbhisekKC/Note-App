import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Toaster } from 'sonner'
import { UserProvider } from './context/userContext'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { ThemeProvider } from './components/ThemeProvider'

const id = import.meta.env.VITE_GOOGLE_CLIENT_ID

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider defaultTheme='light' storageKey='noteapp-ui-theme'>
    <GoogleOAuthProvider clientId={id}>
    <UserProvider>
    <App />
    <Toaster />
    </UserProvider>
    </GoogleOAuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
