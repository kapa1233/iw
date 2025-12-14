import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter,  Routes, Route } from "react-router";
import './index.css'
import App from './App.jsx'
import Catalog from './pages/Catalog.jsx'
import AdminCards from './pages/AdminCards.jsx'
import AdminClubs from './pages/AdminClubs.jsx'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
     <Routes>
      <Route path="/" element={<App />} />
      <Route path="/test" element={<App />} />
      <Route path="/catalog" element={<Catalog />} />
      <Route path="/admin/cards" element={<AdminCards />} />
      <Route path="/admin/clubs" element={<AdminClubs />} />
    </Routes>
  </BrowserRouter>,
)
