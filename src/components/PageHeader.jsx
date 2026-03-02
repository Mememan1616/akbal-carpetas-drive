import React from 'react';

const PageHeader = ({ breadcrumbLabel, razonSocialInfo, onToggleModal }) => {
  return (
    <div className="mb-4">
      {/* Breadcrumb principal */}
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb mb-2">
          <li className="breadcrumb-item">
            <a href="#/" style={{color: 'var(--akbal-gold)', textDecoration: 'none'}}>Inicio</a>
          </li>
          <li className="breadcrumb-item active">{breadcrumbLabel}</li>
        </ol>
      </nav>
      
      {/* Alerta dinámica de empresa */}
      {razonSocialInfo && (
        <div className="alert alert-light border d-flex justify-content-between align-items-center shadow-sm" style={{backgroundColor: '#fffcf5'}}>
          <div>
            <small className="text-muted d-block mb-1">Visualizando archivos de la empresa seleccionada.</small>
            <h5 className="mb-0">Documentos de: <strong>{razonSocialInfo.nombre}</strong></h5>
          </div>
          <button className="btn btn-outline-warning btn-sm" onClick={onToggleModal}>
            <i className="bi bi-arrow-left-right me-2"></i>Cambiar Razón Social
          </button>
        </div>
      )}
    </div>
  );
};

export default PageHeader;