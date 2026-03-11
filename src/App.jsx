import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import NotificationsModal from './views/NotificationsModal';
import Sidebar from './components/Sidebar';
import Dashboard from './views/Dashboard';
import Upload from './views/Upload';
import Noticias from './views/Noticias';
import Documents from './views/Documents';
import DocumentosDespacho from './views/DocumentosDespacho';
import AccessDenied from './views/AccessDenied';
import { ApiService } from './services/ApiService';
import './App.css';

function App() {
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [recentDocuments, setRecentDocuments] = useState([]);
  const [numberDoc, setNumberDoc] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const location = useLocation();
  
//traemos los datos del usuario y los documentos recientes cada vez que se reinicia
  useEffect(() => {
    checkUser();
    getRecentDocuments();
  }, []);
  //obtener estilo de iconos
  const getIconStyle = (type) => {
    const cleanType = type ? type.toLowerCase().trim() : 'default';
    const iconConfig = {
      // Documentos
      pdf: { icon: 'bi-file-earmark-pdf', bg: 'bg-pdf' },
      docx: { icon: 'bi-file-earmark-word', bg: 'bg-word' },
      doc: { icon: 'bi-file-earmark-word', bg: 'bg-word' },

      // Hojas de cálculo
      xlsx: { icon: 'bi-file-earmark-excel', bg: 'bg-xls' },
      xls: { icon: 'bi-file-earmark-excel', bg: 'bg-xls' },
      csv: { icon: 'bi-file-earmark-excel', bg: 'bg-xls' },

      // Imágenes
      png: { icon: 'bi-file-earmark-image', bg: 'bg-img' },
      jpg: { icon: 'bi-file-earmark-image', bg: 'bg-img' },
      jpeg: { icon: 'bi-file-earmark-image', bg: 'bg-img' },

      // Default (por si llega algo raro)
      default: { icon: 'bi-file-earmark-text', bg: 'bg-light', color: '#6c757d' }
    };

    const config = iconConfig[cleanType] || iconConfig.default;
    return {
      icon: config.icon,
      bg: config.bg,
      color: config.color
    }
  };
//Mandamos a traer los documentos recientes de todos los consultores valiado por la razon social
  const getRecentDocuments = async () => {
    try {
      const catalogs = await ApiService.getCatalogs();
      const razonesSocialesId = [];
      //Tomamos todas las razones sociales
      catalogs.razonesSociales.forEach(rs => {
        razonesSocialesId.push(
          { id_razon_social: rs.id_razon_social }
        );
      })
      //mandamos a traer los documentos
      const response = await ApiService.getRecentDocuments(razonesSocialesId);
      let data = [];
      response.forEach(doc => {
        //preparamos la data de los registros para mostrarla
        const style = getIconStyle(doc.tipo_documento);
        data.push({
          id: doc.id, //este es el id de archivo que lo identifica en drive
          idRegistroReal: doc.idRegistroReal,//este es el id del registro que lo identifica en la base de datos
          razonSocial: doc.razonSocial,
          area: doc.area,
          nombre: doc.nombre, // O el nombre que prefieras
          fecha: doc.fecha,//doc.fecha_hora_insercion.split('T')[0], // Limpiamos la fecha
          tipo: doc.tipo_documento,
          style: style,
          visto: doc.visto
        });

      });

      setRecentDocuments(data);
      setNumberDoc(data.length);
      //return data || [];

    } catch (error) {
      console.error("Error al obtener los documentos:", error);
      return [];
    }
  }
//Valisamos que sea un usuario valido
  const checkUser = async () => {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      console.log("👨‍💻 Modo Desarrollo detectado: Bypass de seguridad activado.");
      setUserInfo({
        name: 'Developer Mode',
        email: 'dev@akbal.local',
        initials: 'DV',
        authorized: true,
        razones_sociales: ['RS001', 'RS002'] // Mock para desarrollo
      });
      setIsAuthorized(true);
      setLoading(false);
      return;
    }

    try {
      const user = await ApiService.getUserInfo();
      //console.log('usuario info', user);
      if (user && user.authorized) {
        setUserInfo(user);
        setIsAuthorized(true);
      } else {
        setUserInfo(user);
        setIsAuthorized(false);
      }
    } catch (error) {
      console.error("Error Auth:", error);
      setIsAuthorized(false);
    } finally {
      setLoading(false);
    }
  };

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
 {/* Si no esta autorizado bloqueamos su acceso */}
  if (!isAuthorized) {
    return <AccessDenied email={userInfo?.email || 'Desconocido'} message={userInfo?.message} />;
  }

/**
 * Devuelve el título de la página actual en función de la ruta.
 * @returns {string} El título de la página.
 */
  const getTitle = () => {
    if (location.pathname === '/') return 'Panel General';
    if (location.pathname === '/cargar') return 'Carga de Documentos';
    if (location.pathname === '/noticias') return 'Noticias y Avisos';
    if (location.pathname === '/documentos-despacho') return 'Documentos del Despacho';
    if (location.pathname === '/documentos') return 'Mis Documentos';
    if (location.pathname.startsWith('/documentos/')) return 'Documentos de Razón Social';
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
             {/* Generamos el boton de notificaciones , validando por el numero de documentos recientes no leidos */}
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
                data={recentDocuments} // Aquí le mandas el arreglo de datos completo
              />
            )}
            <button className="btn-icon d-lg-none" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <i className="bi bi-list"></i>
            </button>
          </div>
        </header>
         {/* Cargamos las rutas de nuestra app */}
        <div className="content-wrapper">
          <Routes>
            <Route path="/" element={<Dashboard user={userInfo} />} />
            <Route path="/cargar" element={<Upload />} />
            <Route path="/noticias" element={<Noticias />} />

            <Route path="/documentos" element={<Documents />} />
            {/* ⭐ NUEVA RUTA DINÁMICA */}
            <Route path="/documentos/:razonSocialId" element={<Documents />} />
            <Route path="/documentos-despacho" element={<DocumentosDespacho />} />
            <Route path="/documentos-despacho/:razonSocialId" element={<DocumentosDespacho />} />
          </Routes>
        </div>
        <a
          href="https://akbalconsultores.freshservice.com/support/tickets/new"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-float-support"
          title="¿Necesitas ayuda?"
        >
          <i className="bi bi-headset" style={{ fontSize: '1.8rem' }}></i>
        </a>
        
      </main>
    </div>
    
  );
}

export default App;