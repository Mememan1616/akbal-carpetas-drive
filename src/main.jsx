// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom' // <--- CAMBIO IMPORTANTE: HashRouter
import { AppProvider } from './context/AppContext'

import App from './App'

// Importamos Bootstrap y sus Iconos
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
// Tu CSS personalizado
import './App.css'
//Creamos la estructura del sitio
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter> 
      <AppProvider>
        <App />
      </AppProvider>
    </HashRouter>
  </React.StrictMode>,
)