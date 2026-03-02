// src/views/AccessDenied.jsx
import React from 'react';

const AccessDenied = ({ message, email }) => {
  return (
    <div className="d-flex align-items-center justify-content-center vh-100" style={{backgroundColor: 'var(--akbal-dark)'}}>
      <div className="text-center p-5 rounded-4" style={{maxWidth: '500px', backgroundColor: '#2C2A28', border: '1px solid rgba(212, 175, 55, 0.1)'}}>
        
        <div className="mb-4">
            <div style={{
                width: '80px', height: '80px', margin: '0 auto', 
                borderRadius: '50%', background: 'rgba(212, 175, 55, 0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                <i className="bi bi-shield-lock-fill" style={{fontSize: '40px', color: 'var(--akbal-gold)'}}></i>
            </div>
        </div>

        <h2 className="text-white mb-3" style={{fontFamily: 'Outfit, sans-serif'}}>Acceso Restringido</h2>
        
        <p className="text-secondary mb-4">
          Lo sentimos, el usuario <strong>{email}</strong> no tiene permisos para acceder a esta aplicación o no está registrado en nuestra base de datos.
        </p>

        {message && (
            <div className="alert alert-danger border-0 small py-2 mb-4" style={{backgroundColor: 'rgba(220, 53, 69, 0.1)', color: '#ea868f'}}>
                <i className="bi bi-exclamation-circle me-2"></i> {message}
            </div>
        )}

        <button 
            className="btn btn-gold w-100"
            onClick={() => window.open('mailto:soporte@akbalsc.com', '_blank')}
        >
            Contactar Soporte
        </button>
      </div>
    </div>
  );
};

export default AccessDenied;