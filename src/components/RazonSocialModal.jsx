// src/components/RazonSocialModal.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ApiService } from '../services/ApiService';
//import { NavLink, useLocation } from 'react-router-dom';

const RazonSocialModal = ({ show, onClose, currentRazonSocialId }) => {
  const navigate = useNavigate();
  const location = useLocation(); // Detecta en qué sección se encuentra el usuario
  const [razonesSociales, setRazonesSociales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (show) {
      loadRazonesSociales();
    }
  }, [show]);

  const loadRazonesSociales = async () => {
    try {
      setLoading(true);
      
      // Datos dummy con tus IDs reales
     /* const dummyData = [
        {
          id: '9c54ddab',
          nombre: 'Procesos Integrales Diamante',
          rfc: 'PID123456ABC',
          tipo: 'Persona Moral',
          documentCount: 45,
          lastUpdate: '2025-12-20T10:00:00Z'
        },
        {
          id: 'a37a5e0a',
          nombre: 'Procesos Integrales Granate',
          rfc: 'PIG789012DEF',
          tipo: 'Persona Moral',
          documentCount: 38,
          lastUpdate: '2025-12-21T15:30:00Z'
        }
      ];*/
      const catologo = await ApiService.getCatalogs();
      const razonesSociales = catologo.razonesSociales || [];
      console.log('🔍 Razones sociales cargadas:', razonesSociales);
      setRazonesSociales(razonesSociales);
    } catch (error) {
      console.error('Error cargando razones sociales:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRazonSocial = (id) => {
    console.log('🔍 ID de la razón social seleccionada desde la modal:', id);
    // Determina la ruta de destino basada en la ubicación actual
    if (location.pathname.startsWith('/documentos-despacho')) {
      navigate(`/documentos-despacho/${id}`);
    } else {
      navigate(`/documentos/${id}`);
    }
    onClose();
  };

  const handleVerTodos = () => {
    // Redirección para la opción "Ver Todos" según el contexto
    if (location.pathname.startsWith('/documentos-despacho')) {
      navigate('/documentos-despacho');
    } else {
      navigate('/documentos');
    }
    onClose();
  };

  const filteredRazones = razonesSociales.filter(rs =>
    rs.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rs.rfc.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!show) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="modal-backdrop fade show" 
        onClick={onClose}
        style={{ zIndex: 1040 }}
      ></div>

      {/* Modal */}
      <div 
        className="modal fade show d-block" 
        tabIndex="-1" 
        style={{ zIndex: 1050 }}
        onClick={onClose}
      >
        <div 
          className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-content" style={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }}>
            
            {/* Header */}
            <div className="modal-header border-0" style={{ padding: '1.5rem 2rem' }}>
              <div>
                <h4 className="modal-title mb-1" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  <i className="bi bi-building me-2" style={{ color: 'var(--akbal-gold)' }}></i>
                  Seleccionar Razón Social
                </h4>
                <p className="text-muted small mb-0">
                  Elige la razón social para ver sus documentos
                </p>
              </div>
              <button 
                type="button" 
                className="btn-close" 
                onClick={onClose}
                style={{ fontSize: '0.85rem' }}
              ></button>
            </div>

            {/* Body */}
            <div className="modal-body" style={{ padding: '0 2rem 1.5rem' }}>
              
              {/* Búsqueda */}
              <div className="mb-4">
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0">
                    <i className="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0"
                    placeholder="Buscar por nombre o RFC..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    autoFocus
                  />
                </div>
              </div>

              {/* Opción: Ver Todos */}
              <div 
                className="razon-social-card mb-3"
                onClick={handleVerTodos}
                style={{
                  cursor: 'pointer',
                  border: currentRazonSocialId ? '2px solid #E5E7EB' : '2px solid var(--akbal-gold)',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  transition: 'all 0.3s ease',
                  backgroundColor: currentRazonSocialId ? 'white' : '#FFFBEB'
                }}
              >
                <div className="d-flex align-items-center">
                  <div 
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, var(--akbal-gold), var(--akbal-gold-hover))',
                      color: 'white',
                      fontSize: '1.5rem',
                      marginRight: '1rem'
                    }}
                  >
                    <i className="bi bi-grid-3x3-gap"></i>
                  </div>
                  <div className="flex-grow-1">
                    <h6 className="mb-1" style={{ fontWeight: 600 }}>
                      Ver Todos los Documentos
                    </h6>
                    <small className="text-muted">
                      Documentos de todas tus razones sociales
                    </small>
                  </div>
                  {!currentRazonSocialId && (
                    <div className="badge bg-warning" style={{ backgroundColor: 'var(--akbal-gold)' }}>
                      Actual
                    </div>
                  )}
                </div>
              </div>

              {/* Lista de Razones Sociales */}
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-warning mb-3" role="status"></div>
                  <p className="text-muted small">Cargando razones sociales...</p>
                </div>
              ) : filteredRazones.length > 0 ? (
                <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  {filteredRazones.map((rs) => (
                    <div
                      key={rs.id}
                      className="razon-social-card mb-3"
                      onClick={() => handleSelectRazonSocial(rs.id_razon_social)}
                      style={{
                        cursor: 'pointer',
                        border: rs.id_razon_social === currentRazonSocialId ? '2px solid var(--akbal-gold)' : '2px solid #E5E7EB',
                        borderRadius: '12px',
                        padding: '1.25rem',
                        transition: 'all 0.3s ease',
                        backgroundColor: rs.id === currentRazonSocialId ? '#FFFBEB' : 'white'
                      }}
                    >
                      <div className="d-flex align-items-start">
                        <div 
                          className="d-flex align-items-center justify-content-center"
                          style={{
                            width: '50px',
                            height: '50px',
                            borderRadius: '12px',
                            backgroundColor: rs.tipo === 'Persona Física' ? '#EFF6FF' : '#F0FDF4',
                            color: rs.tipo === 'Persona Física' ? '#2563EB' : '#16A34A',
                            fontSize: '1.25rem',
                            fontWeight: 600,
                            marginRight: '1rem',
                            flexShrink: 0
                          }}
                        >
                          {rs.nombre.substring(0, 2).toUpperCase()}
                        </div>

                        <div className="flex-grow-1">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div>
                              <h6 className="mb-1" style={{ fontWeight: 600 }}>
                                {rs.nombre}
                              </h6>
                              <div className="d-flex gap-2 align-items-center">
                                <span className="badge bg-light text-dark border" style={{ fontSize: '0.75rem' }}>
                                  RFC: {rs.rfc}
                                </span>
                                <span className="badge bg-secondary bg-opacity-10 text-secondary border-0" style={{ fontSize: '0.75rem' }}>
                                  {rs.tipo}
                                </span>
                              </div>
                            </div>
                            {rs.id === currentRazonSocialId && (
                              <div className="badge bg-warning" style={{ backgroundColor: 'var(--akbal-gold)' }}>
                                Actual
                              </div>
                            )}
                          </div>

                          <div className="d-flex gap-3 mt-2">
                            <small className="text-muted">
                              <i className="bi bi-file-earmark-text me-1"></i>
                              {rs.documentCount} documentos
                            </small>
                            <small className="text-muted">
                              <i className="bi bi-calendar3 me-1"></i>
                              Últ. actualización: {rs.lastUpdate ? new Date(rs.lastUpdate).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : 'N/A'}
                            </small>
                          </div>
                        </div>

                        <div className="ms-2 align-self-center">
                          <i className="bi bi-chevron-right text-muted"></i>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5">
                  <i className="bi bi-search fs-1 text-muted d-block mb-3"></i>
                  <p className="text-muted">No se encontraron razones sociales</p>
                  <button 
                    className="btn btn-sm btn-outline-secondary mt-2"
                    onClick={() => setSearchTerm('')}
                  >
                    Limpiar búsqueda
                  </button>
                </div>
              )}
            </div>

            <div className="modal-footer border-0" style={{ padding: '1rem 2rem 1.5rem' }}>
              <button 
                type="button" 
                className="btn btn-light"
                onClick={onClose}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RazonSocialModal;