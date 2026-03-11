import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ApiService } from '../services/ApiService';

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const [newDespachoCount, setNewDespachoCount] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDespachoExpanded, setIsDespachoExpanded] = useState(false);
  const [imageCliente, setImageCliente] = useState();

  const [user, setUser] = useState({
    name: 'Cargando...',
    email: '...',
    initials: '...',
    razones_sociales: []
  });

  const [razonesSocialesDetalle, setRazonesSocialesDetalle] = useState([]);
  const [loadingRazones, setLoadingRazones] = useState(false);

  const getLinkClass = ({ isActive }) => `nav-item ${isActive ? 'active' : ''}`;

  useEffect(() => {
    const fetchUser = async () => {
      //tramos los datos del usuario
      try {
        const userData = await ApiService.getUserInfo();
        const nameParts = (userData.name || 'Usuario').split(' ');
        const initials = nameParts.length > 1
          ? (nameParts[0][0] + nameParts[1][0]).toUpperCase()
          : nameParts[0].substring(0, 2).toUpperCase();

        setUser({
          name: userData.name,
          email: userData.email,
          initials: initials,
          razones_sociales: userData.razones_sociales || []
        });
       

        if (userData.razones_sociales && userData.razones_sociales.length > 0) {
          fetchRazonesSocialesDetalle(userData.razones_sociales);
        }
      } catch (error) {
        console.error("Error cargando usuario", error);
      }
    };
    //se encarga de llamar al servicio que trae la imagen de la empresa
    const getImageOfClient = async () => {
    try {
      const result =await ApiService.getImageOfClient();
      console.log('Imagen obtenida:', result);
      //enviamos la imagen
      setImageCliente(result);
    } catch (error) {
      console.error('Error al obtener imagen:', error);
      return null;
    }
    };
    console.log('image cliente',imageCliente)
    
     
    const fetchCounters = async () => {
      const count = await ApiService.getNewDespachoCount();
      setNewDespachoCount(count);
    };

    fetchUser();
    fetchCounters();
    getImageOfClient();
  }, []);

  // Sincronizar expansión según la URL actual
  useEffect(() => {
    const path = location.pathname;
    if (path === '/documentos' || path.startsWith('/documentos/')) {
      setIsExpanded(true);
      setIsDespachoExpanded(false);
    } else if (path === '/documentos-despacho' || path.startsWith('/documentos-despacho/')) {
      setIsDespachoExpanded(true);
      setIsExpanded(false);
    }
  }, [location.pathname],[imageCliente]);

  //traemos las razones sociales que se despegaran en el sidebar
  const fetchRazonesSocialesDetalle = async (ids) => {
    try {
      setLoadingRazones(true);
      const detalle = await ApiService.getRazonesSocialesDetalle(ids);
      setRazonesSocialesDetalle(detalle || []);
    } catch (error) {
      console.error("Sidebar: Error cargando razones sociales detalle:", error);
    } finally {
      setLoadingRazones(false);
    }
  };

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  

  const isInDocumentsSection = location.pathname === '/documentos' || location.pathname.startsWith('/documentos/');
  const isInDespachoSection = location.pathname === '/documentos-despacho' || location.pathname.startsWith('/documentos-despacho/');

  return (
    <nav className={`sidebar ${isOpen ? 'show' : ''}`} id="sidebar">
      <div className="sidebar-logo">
        <img
          src="https://www.akbalsc.com/images/logos/logo.png"
          alt="Akbal Consultores"
          className="logo-img"
        />
        <p className="logo-sub">CONSULTORES</p>
      </div>

      <div className="company-section">
        
        <div className="company-avatar">
          {/* Traemos la imagen de la empresa */}
          <img
          //src="https://img.freepik.com/vector-gratis/vector-degradado-logotipo-colorido-pajaro_343694-1365.jpg?semt=ais_user_personalization&w=740&q=80"
          src={imageCliente?.imageThumbnail}
          alt={user.initials} 
          className="company-logo"
          referrerPolicy="no-referrer"
        />
        </div>
        
        <div className="company-info">
          <h4 className="text-truncate" style={{ maxWidth: '180px' }} title={user.name}>{user.name}</h4>
          <p className="text-truncate" style={{ maxWidth: '180px' }} title={user.email}>{user.email}</p>
        </div>
      </div>
    {/* Aqui se muestra el menu y las opciones de navegación */}
      <div className="nav-menu">
        <NavLink to="/" className={getLinkClass} onClick={handleNavClick} end>
          <i className="bi bi-house-door"></i><span>Inicio</span>
        </NavLink>

        <NavLink to="/noticias" className={getLinkClass} onClick={handleNavClick}>
          <i className="bi bi-newspaper"></i><span>Noticias</span>
        </NavLink>

        <NavLink to="/cargar" className={getLinkClass} onClick={handleNavClick}>
          <i className="bi bi-cloud-upload"></i><span>Carga de Documentos</span>
        </NavLink>

        {/* Mis Documentos Dropdown */}
        <div className="nav-item-dropdown">
          <div
            className={`nav-item ${isInDocumentsSection ? 'active' : ''}`}
            onClick={() => setIsExpanded(!isExpanded)}
            style={{ cursor: 'pointer' }}
          >
            <i className="bi bi-folder"></i>
            <span>Mis Documentos</span>
            <i className={`bi bi-chevron-${isExpanded ? 'down' : 'right'} ms-auto`}></i>
          </div>

          {isExpanded && (
            <div className="nav-submenu">
              <NavLink to="/documentos" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={handleNavClick} end>
                <span>Todos</span>
              </NavLink>
            {/* Mostramos las opciones de las razones sociales para filtrar los
            documentos */}
              {loadingRazones ? (
                <div className="nav-subitem">
                  <div className="spinner-border spinner-border-sm text-warning me-2"></div>
                  <span>Cargando...</span>
                </div>
              ) : (
                razonesSocialesDetalle.map(razon => (
                  <NavLink key={razon.id} to={`/documentos/${razon.id}`} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={handleNavClick}>
                    <span className="text-truncate">{razon.nombre}</span>
                  </NavLink>
                ))
              )}
            </div>
          )}
        </div>

        {/* Documentos del Despacho Dropdown */}
        <div className="nav-item-dropdown">
          <div
            className={`nav-item ${isInDespachoSection ? 'active' : ''}`}
            onClick={() => setIsDespachoExpanded(!isDespachoExpanded)}
            style={{ cursor: 'pointer' }}
          >
            <i className="bi bi-building"></i>
            <span>Documentos del Despacho</span>
            
            {newDespachoCount > 0 && (
              <span className="nav-item-badge-circle ms-2">{newDespachoCount}</span>
            )}
            <i className={`bi bi-chevron-${isDespachoExpanded ? 'down' : 'right'} ms-auto`}></i>
          </div>

          {isDespachoExpanded && (
            <div className="nav-submenu">
              <NavLink
                to="/documentos-despacho"
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={handleNavClick}
                end
              >
                <span>Todos</span>
              </NavLink>
               {/* Mostramos las opciones de las razones sociales para filtrar los
            documentos */}
              {loadingRazones ? (
                <div className="nav-subitem"><div className="spinner-border spinner-border-sm text-warning me-2"></div><span>Cargando...</span></div>
              ) : (
                
                razonesSocialesDetalle.map(razon => (
                  <NavLink
                    key={razon.id}
                    to={`/documentos-despacho/${razon.id}`} // Enlace dinámico al despacho de esa empresa
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    onClick={handleNavClick}
                  >
                    <span className="text-truncate">{razon.nombre}</span>
                  </NavLink>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Sidebar;