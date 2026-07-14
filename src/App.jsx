import React, { useState } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import NotificationsModal from './views/NotificationsModal';
import Sidebar from './components/Sidebar';
import Dashboard from './views/Dashboard';
import Upload from './views/Upload';
import Noticias from './views/Noticias';
import Documents from './views/Documents';
import DocumentosDespacho from './views/DocumentosDespacho';
import AccessDenied from './views/AccessDenied';
import MesaDeAyuda from './views/MesaDeAyuda';
import EncuestaSatisfaccion from './views/EncuestaSatisfaccion';
import AniosDocs from './views/DocumentsFolderYear';
import { useApp } from './context/AppContext';
import './App.css';

function App() {
  const {
    userInfo,
    loading,
    isAuthorized,
    recentDocuments,
    numberDoc
  } = useApp();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const location = useLocation();

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center vh-100" style={{ backgroundColor: 'var(--akbal-dark)' }}>
        <div className="text-center">
          <div className="spinner-border text-warning mb-3" role="status" style={{ color: 'var(--akbal-gold) !important' }}></div>
          <p className="text-secondary small">Verificando credenciales...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return <AccessDenied email={userInfo?.email || 'Desconocido'} message={userInfo?.message} />;
  }

  const getTitle = () => {
    if (location.pathname === '/') return 'Panel General';
    if (location.pathname === '/cargar') return 'Carga de Documentos';
    if (location.pathname === '/noticias') return 'Noticias y Avisos';
    if (location.pathname === '/documentos-despacho') return 'Documentos del Despacho';
    if (location.pathname === '/documentos') return 'Mis Documentos';
    
    if (location.pathname.startsWith('/documentos/')) return 'Documentos de Razón Social';
    if (location.pathname === '/mesa-de-ayuda') return 'Mesa de Ayuda';
    return 'AkbalNet';
  }

  return (
    <div className="app-container">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2 className="m-0" style={{ fontSize: '1.4rem', fontWeight: 600 }}>
              {getTitle()}
            </h2>
          </div>
          <div className="d-flex gap-2">
            <button className="btn-icon position-relative"
              onClick={() => setShowModal(true)}>
              <i className="bi bi-bell"></i>
              {numberDoc > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {numberDoc}
                  <span className="visually-hidden">notificaciones no leídas</span>
                </span>
              )}
            </button>
            {showModal && (
              <NotificationsModal
                onClose={() => setShowModal(false)}
                cantidad={numberDoc}
                data={recentDocuments}
              />
            )}
            <button className="btn-icon d-lg-none" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <i className="bi bi-list"></i>
            </button>
          </div>
        </header>

        <div className="content-wrapper">
          <Routes>
            <Route path="/" element={<Dashboard user={userInfo} />} />
            <Route path="/cargar" element={<Upload />} />
            <Route path="/noticias" element={<Noticias />} />
            <Route path="/documentos" element={<Documents />} />
            <Route path="/documentos/:razonSocialId" element={<Documents />} />
            <Route path="/documentos-despacho" element={<DocumentosDespacho />} />
            <Route path="/documentos-despacho/:razonSocialId" element={<DocumentosDespacho />} />
            
            <Route path="/documentos_carpeta" element={<AniosDocs/>} />
            <Route path="/documentos_carpeta/:razonSocialId" element={<AniosDocs/>} />
            
            <Route path="/documentos/:razonSocialId" element={<Documents />} />
            <Route path="/mesa-de-ayuda" element={<MesaDeAyuda />} />
            <Route path="/encuesta-satisfaccion" element={<EncuestaSatisfaccion />} />
          </Routes>
        </div>

        <Link
          to="/mesa-de-ayuda"
          className="btn-float-support"
          title="¿Necesitas ayuda?"
        >
          <i className="bi bi-headset" style={{ fontSize: '1.8rem' }}></i>
        </Link>
      </main>
    </div>
  );
}

export default App;