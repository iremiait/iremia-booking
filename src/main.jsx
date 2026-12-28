import React, { lazy, Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App.jsx'
import Privacy from './pages/Privacy.jsx'
import Cookie from './pages/Cookie.jsx'
import './index.css'

// La dashboard si scarica solo quando si apre /admin
const AdminPopup = lazy(() => import('./pages/AdminPopup.jsx'))
const admin = (
  <Suspense fallback={<p style={{ padding: 40, textAlign: 'center' }}>Caricamento...</p>}>
    <AdminPopup />
  </Suspense>
)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/admin" element={admin} />
        <Route path="/admin/popup" element={admin} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/cookie" element={<Cookie />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
