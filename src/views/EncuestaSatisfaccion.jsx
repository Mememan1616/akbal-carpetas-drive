import React, { useState } from 'react';
import { ApiService } from '../services/ApiService';

export default function EncuestaSatisfaccion({ onClose, id_ticket }) {
    // Estado para controlar la ponderación seleccionada (del 1 al 5)
    const [rating, setRating] = useState(null);
    // Estado para almacenar comentarios adicionales opcionales
    const [comment, setComment] = useState('');
    // Estado para controlar si la encuesta ya ha sido enviada
    const [submitted, setSubmitted] = useState(false);
    // Estado para mostrar validaciones visuales
    const [showValidationError, setShowValidationError] = useState(false);
    // Estado para controlar el spinner de carga al enviar
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Definición de las 5 escalas de satisfacción
    const ratings = [
        {
            value: 'Malo',
            label: 'Malo',
            color: '#dc3545', // Rojo Bootstrap (Danger)
            emoji: (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" stroke="#dc3545" fill="#f8d7da" />
                    <path d="M16 16s-1.5-2-4-2-4 2-4 2" stroke="#dc3545" />
                    <line x1="9" y1="9" x2="9.01" y2="9" stroke="#dc3545" strokeWidth="3" />
                    <line x1="15" y1="9" x2="15.01" y2="9" stroke="#dc3545" strokeWidth="3" />
                </svg>
            )
        },
        {
            value: 'Regular',
            label: 'Regular',
            color: '#d4af37', // Dorado para punto medio armónico
            emoji: (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" stroke="#d4af37" fill="#fdf8e2" />
                    <line x1="8" y1="15" x2="16" y2="15" stroke="#d4af37" />
                    <line x1="9" y1="9" x2="9.01" y2="9" stroke="#d4af37" strokeWidth="3" />
                    <line x1="15" y1="9" x2="15.01" y2="9" stroke="#d4af37" strokeWidth="3" />
                </svg>
            )
        },
        {
            value: 'Bueno',
            label: 'Bueno',
            color: '#198754', // Verde Bootstrap (Success)
            emoji: (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" stroke="#198754" fill="#d1e7dd" />
                    <path d="M8 14s1.5 2 4 2 4-2 4-2" stroke="#198754" />
                    <line x1="9" y1="9" x2="9.01" y2="9" stroke="#198754" strokeWidth="3" />
                    <line x1="15" y1="9" x2="15.01" y2="9" stroke="#198754" strokeWidth="3" />
                </svg>
            )
        },
        {
            value: 'Excelente',
            label: 'Excelente',
            color: '#b8860b', // Dorado oscuro
            emoji: (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" stroke="#d4af37" fill="#fdf6d0" />
                    <path d="M8 13s1.5 3 4 3 4-3 4-3" stroke="#aa7c11" strokeWidth="2" />
                    <path d="M9 9c.5-.5 1.5-.5 2 0M13 9c.5-.5 1.5-.5 2 0" stroke="#aa7c11" strokeWidth="2" />
                </svg>
            )
        }
    ];

    const handleSelectRating = (value) => {
        setRating(value);
        setShowValidationError(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === null) {
            setShowValidationError(true);
            return;
        }

        setIsSubmitting(true);
        // Simulamos un tiempo de carga (puedes reemplazar esto con tu llamada real a la API)
        try {
            const EncuestaData = {
                id_ticket: id_ticket,
                calificacion: rating,
                observaciones: comment
            }
            console.log("EncuestaData", EncuestaData);

            const data = await ApiService.insertEncuestaSatisfaccion(EncuestaData);
            console.log(data);
            if (data) {
                setSubmitted(true);
            }
        } catch (error) {
            console.error(error);
        }


        setIsSubmitting(false);
        setSubmitted(true);
    };

    const handleReset = () => {
        setRating(null);
        setComment('');
        setSubmitted(false);
        setShowValidationError(false);
    };

    const selectedRatingDetail = ratings.find((r) => r.value === rating);

    return (
        <div className="container-fluid py-4 px-lg-5">
            <div className="modal-header">
                {/* Botón para cerrar el modal */}
                <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
            </div>
            {/* Header como en MesaDeAyuda */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-dark mb-0">Portal de Evaluación</h2>
                    <p className="text-muted small">Tu opinión brilla. Ayúdanos a brindarte un servicio de excelencia.</p>
                </div>
            </div>

            <div className="card-custom mx-auto" style={{ maxWidth: '800px' }}>
                {!submitted ? (
                    /* ESTADO 1: Formulario de Encuesta */
                    <form onSubmit={handleSubmit}>
                        {/* Indicador de Progreso en Dorado */}
                        <div className="mb-4">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <span className="text-muted small fw-bold">PROGRESO DE LA ENCUESTA</span>
                                <span className="small fw-bold" style={{ color: rating ? 'var(--akbal-gold)' : 'var(--text-secondary)' }}>
                                    {rating ? '¡Listo para enviar!' : 'Selecciona una opción'}
                                </span>
                            </div>
                            <div className="progress" style={{ height: '8px' }}>
                                <div
                                    className="progress-bar"
                                    role="progressbar"
                                    style={{
                                        width: rating ? '100%' : '50%',
                                        backgroundColor: 'var(--akbal-gold)',
                                        transition: 'width 0.4s ease'
                                    }}
                                    aria-valuenow={rating ? 100 : 50}
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                ></div>
                            </div>
                        </div>

                        {/* Pregunta Principal */}
                        <div className="text-center mb-5">
                            <h4 className="fw-bold text-dark mb-3">
                                ¿Cómo evaluarías tu experiencia de atención al cliente? <span className="text-danger">*</span>
                            </h4>
                            <p className="text-muted">Marca una de las opciones que mejor represente tu grado de satisfacción.</p>
                        </div>

                        {/* Grid de Ponderaciones (5 opciones) */}
                        <div className="row g-3 mb-4">
                            {ratings.map((opt) => {
                                const isActive = rating === opt.value;
                                return (
                                    <div key={opt.value} className="col-12 col-md">
                                        <div
                                            onClick={() => handleSelectRating(opt.value)}
                                            className="text-center h-100 d-flex flex-column align-items-center justify-content-center p-3 border rounded"
                                            style={{
                                                cursor: 'pointer',
                                                transition: 'all 0.2s',
                                                borderColor: isActive ? opt.color : '#e9ecef',
                                                backgroundColor: isActive ? 'var(--bg-body)' : '#fff',
                                                boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.05)' : 'none',
                                                transform: isActive ? 'translateY(-4px)' : 'none'
                                            }}
                                        >
                                            <div className="mb-3" style={{ transform: isActive ? 'scale(1.1)' : 'scale(1)', transition: 'transform 0.2s' }}>
                                                {opt.emoji}
                                            </div>
                                            <span
                                                className="fw-bold text-uppercase d-block mb-1"
                                                style={{
                                                    color: isActive ? opt.color : 'var(--text-secondary)',
                                                    fontSize: '0.85rem'
                                                }}
                                            >
                                                {opt.label}
                                            </span>
                                            <span className="badge bg-light text-dark border small mt-2">
                                                Nivel {opt.value}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Alerta de Validación */}
                        {showValidationError && (
                            <div className="alert alert-danger d-flex align-items-center mb-4" role="alert" style={{ borderLeftColor: '#dc3545' }}>
                                <i className="bi bi-exclamation-triangle-fill me-2 fs-5 text-danger"></i>
                                <div className="fw-semibold text-danger">
                                    Por favor, selecciona una de las 5 valoraciones antes de continuar.
                                </div>
                            </div>
                        )}

                        {/* Comentarios Adicionales */}
                        <div className="mb-4">
                            <label htmlFor="commentsTextArea" className="form-label fw-bold text-dark">
                                Cuéntanos más sobre tu experiencia (Opcional)
                            </label>
                            <textarea
                                id="commentsTextArea"
                                className="form-control"
                                rows="3"
                                placeholder="Tu opinión nos importa mucho. Escribe aquí cualquier detalle o comentario adicional..."
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                style={{ resize: 'none' }}
                            ></textarea>
                        </div>

                        {/* Botón de Envio */}
                        <div className="d-flex justify-content-end mt-4">
                            <button type="submit" className="btn btn-gold px-5 py-2" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Enviando...</>
                                ) : 'Enviar Valoración'}
                            </button>
                        </div>
                    </form>
                ) : (
                    /* ESTADO 2: Confirmación de Envío (Gracias) */
                    <div className="text-center py-4">
                        <div className="mb-4 d-flex justify-content-center">
                            <div className="d-flex align-items-center justify-content-center rounded-circle" style={{ width: '85px', height: '85px', backgroundColor: 'var(--akbal-gold-soft)', border: '2px solid var(--akbal-gold)' }}>
                                <i className="bi bi-star-fill" style={{ fontSize: '2.5rem', color: 'var(--akbal-gold)' }}></i>
                            </div>
                        </div>

                        <h2 className="fw-bold text-dark mb-3">¡Muchas gracias por valorarnos!</h2>
                        <p className="text-muted mb-4 fs-5">Tu opinión es oro para nosotros y nos impulsa a seguir mejorando día a día.</p>

                        {/* Resumen de Respuesta en colores dorados suaves */}
                        <div className="p-4 mb-4 rounded text-start mx-auto" style={{ maxWidth: '500px', backgroundColor: 'var(--akbal-gold-soft)', border: '1px solid rgba(212, 175, 55, 0.3)' }}>
                            <h6 className="fw-bold text-uppercase small text-center mb-3" style={{ color: 'var(--akbal-gold)' }}>Resumen de tu respuesta</h6>

                            <div className="d-flex align-items-center justify-content-between border-bottom pb-3 mb-3" style={{ borderColor: 'rgba(212, 175, 55, 0.2)' }}>
                                <span className="text-dark fw-bold">Valoración:</span>
                                <div className="d-flex align-items-center">
                                    <span className="me-2" style={{ transform: 'scale(0.85)' }}>{selectedRatingDetail?.emoji}</span>
                                    <span className="badge text-white" style={{ backgroundColor: selectedRatingDetail?.color }}>
                                        {selectedRatingDetail?.label} ({selectedRatingDetail?.value}/5)
                                    </span>
                                </div>
                            </div>

                            <div>
                                <span className="text-dark fw-bold d-block mb-2">Comentarios provistos:</span>
                                <p className="text-muted small mb-0 bg-white p-3 rounded border" style={{ borderColor: 'rgba(212, 175, 55, 0.1)' }}>
                                    {comment.trim() !== '' ? `"${comment}"` : 'No se agregaron comentarios adicionales.'}
                                </p>
                            </div>
                        </div>

                        {/* Botón para reiniciar/volver a evaluar */}
                        <button onClick={onClose} className="btn btn-outline-secondary rounded-pill px-4 fw-bold">
                            Cerrar Encuesta
                        </button>
                    </div>
                )}
            </div>

            {/* Footer institucional */}
            <div className="text-center mt-4">
                <p className="text-muted small">© {new Date().getFullYear()} Área de Satisfacción y Calidad. Todos los derechos reservados.</p>
            </div>
        </div>
    );
} 