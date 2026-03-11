import React, { useState, useEffect, useMemo } from 'react';
import { ApiService } from '../services/ApiService';
// Recibimos las props que mandamos desde el componente padre
const NotificationsModal = ({ onClose, cantidad, data }) => {
  const handleView = async(file) => {
      const viewUrl = `https://drive.google.com/file/d/${file.id}/view`;
      const result = await ApiService.insertDocumentViewed(file.idRegistroReal);
      console.log('result', result);  
      window.open(viewUrl, '_blank');
    };
  return (
    // Fondo oscuro semi-transparente
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(150, 133, 1, 0.5)' }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">

          <div className="modal-header">
            <h5 className="modal-title">
              Notificaciones ({cantidad})
            </h5>
            {/* Botón para cerrar el modal */}
            <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
          </div>
          <div className="modal-body">
            <h6 className="mb-2">Estos son los documentos recientes que no has visto</h6>
            {cantidad !== 0 ? (
              // Contenedor responsivo para la tabla
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col" className="border-0">Tipo</th>
                  <th scope="col" className="border-0">Razón Social</th>
                  <th scope="col" className="border-0">Nombre</th>
                  <th scope="col" className="border-0">Fecha</th>
                  <th scope="col" className="border-0 text-center">Acción</th>
                </tr>
              </thead>
              <tbody>
                {data.map((doc) => (
                  <tr key={doc.id}>
                    {/* Icono */}
                    <td>
                      <div className={`doc-icon-box ${doc.style.bg}`}>
                        <i className={`bi ${doc.style.icon}`}></i>
                      </div>
                    </td>
                    
                    {/* Razón Social */}
                    <td className="small fw-medium text-truncate" style={{ maxWidth: '150px' }} title={doc.razonSocial}>
                      {doc.razonSocial}
                    </td>
                    
                    {/* Nombre */}
                    <td className="small fw-medium text-truncate" style={{ maxWidth: '150px' }} title={doc.nombre}>
                      {doc.nombre}
                    </td>
                    
                    {/* Fecha */}
                    <td>
                      <span className="badge bg-light text-dark border" style={{ fontSize: '0.65rem' }}>
                        {new Date(doc.fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}
                      </span>
                    </td>
                    
                    {/* Botón Descargar */}
                    <td className="text-center">
                      <button className="btn btn-sm btn-light" title="Descargar" onClick={() => handleView(doc)}>
                        <i className="bi bi-download"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
            ) : (
              /* Estado mientras carga o si está vacío */
              <div className="text-center py-3">
                <p className="text-muted small">{cantidad ? 'Cargando documentos...' : 'No hay documentos recientes'}</p>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cerrar
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default NotificationsModal;