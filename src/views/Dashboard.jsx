// src/views/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiService } from '../services/ApiService';
import PageHeader from '../components/PageHeader';

const Dashboard = () => {
    const navigate = useNavigate();
    const [userName, setUserName] = useState('Usuario');
    const [latestNews, setLatestNews] = useState(null);
    const [loadingNews, setLoadingNews] = useState(true); // Estado de carga para noticias
    const [notifications, setNotifications] = useState({});
    const [docs, setDocs] = useState([]);

    const defaultImage = 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=640';

    // Función extraída de Noticias.jsx para procesar imágenes de Drive
    const getGoogleDriveImageUrl = (url) => {
        if (!url || !url.includes('drive.google.com')) return url || defaultImage;
        const fileId = url.match(/[?&]id=([^&]+)/)?.[1] || url.match(/\/file\/d\/([^\/]+)/)?.[1];
        return fileId ? `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000` : defaultImage;
    };

    /**
     * Función que devuelve el estilo de un icono según el tipo de archivo
     * @param {string} type - Tipo de archivo (pdf, docx, doc, xlsx, xls, csv, png, jpg, jpeg)
     * @returns {object} - Objeto con los estilos de icono, fondo y color
     */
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
/**
 * Obtiene todos los documentos recientes de todos los clientes
 * 
 * @returns {Promise<Array>} Un arreglo de documentos
 */
    const getRecentDocuments = async () => {
        try {
            const catalogs = await ApiService.getCatalogs();

            const razonesSocialesId = [];
            catalogs.razonesSociales.forEach(rs => {
                razonesSocialesId.push(
                    { id_razon_social: rs.id_razon_social }
                );
            })
            const response = await ApiService.getRecentDocuments(razonesSocialesId);
            let data = [];
            response.forEach(doc => {
                const style = getIconStyle(doc.tipo_documento);
                data.push({
                    id: doc.id,
                    nombre: doc.nombre, // O el nombre que prefieras
                    fecha: doc.fecha,//doc.fecha_hora_insercion.split('T')[0], // Limpiamos la fecha
                    tipo: doc.tipo_documento,
                    style: style,
                    visto: doc.visto
                });
            
            });

            return data || [];

        } catch (error) {
            console.error("Error al obtener los documentos:", error);
            return [];
        }
    }

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Carga de información del usuario
                const userData = await ApiService.getUserInfo();
                if (userData?.name) setUserName(userData.name);
                const newsResponse = await ApiService.getNews();
                const data = Array.isArray(newsResponse) ? newsResponse : newsResponse?.data;
                const docs = await getRecentDocuments();
                //limitamos los documentos a 5 para mantener el diseño del dashboard
                setDocs(docs.slice(0, 5));
                const noticiasNotifications = newsResponse.sort((a, b) => new Date(b.fecha_hora_insercion) - new Date(a.fecha_hora_insercion)).slice(0, 4);
                const Notifications = {
                    docs: docs.length,
                    noticias:noticiasNotifications.length
                }
                console.log("notificaciones",Notifications);
                setNotifications(Notifications);
                console.log('Documentos recibidos:', docs);

                if (data && data.length > 0) {
                    setLatestNews(data[0]); // Seleccionamos la noticia más reciente
                }
            } catch (error) {
                console.error("Error cargando datos en dashboard", error);
            } finally {
                // Desactivamos el efecto de carga incluso si hay error
                setLoadingNews(false);
            }
        };
        fetchData();
    }, []);

    // Componente de Esqueleto (Efecto de carga)
    const NewsSkeleton = () => (
        <div className="card-custom h-100 p-0 overflow-hidden" style={{ opacity: 0.6 }}>
            <div className="skeleton-box" style={{ height: '120px', background: '#e0e0e0' }}></div>
            <div className="p-3">
                <div className="skeleton-box mb-2" style={{ height: '12px', width: '30%', background: '#eee' }}></div>
                <div className="skeleton-box mb-3" style={{ height: '20px', width: '90%', background: '#eee' }}></div>
                <div className="skeleton-box" style={{ height: '32px', width: '100%', background: '#eee' }}></div>
            </div>
        </div>
    );
    //nos redireecciona a la noticia mas reciente 
    const handleNewsClick = () => {
        if (latestNews?.link && latestNews.link.trim() !== '') {
            window.open(latestNews.link, '_blank', 'noopener,noreferrer');
        } else {
            navigate('/noticias');
        }
    };
    return (
        <div className="view-section">
            <PageHeader breadcrumbLabel="Inicio" />

            <div className="row g-4 mb-4">
                {/* 1. Documentos Recientes */}
                <div className="col-lg-3 col-md-12">
                    <div className="card-custom h-100">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h3 className="card-title m-0">Documentos Recientes</h3>
                            <button className="btn btn-link text-decoration-none p-0" style={{ color: 'var(--akbal-gold)' }} onClick={() => navigate('/documentos-despacho')}>Ver todos</button>
                        </div>

                        <div className="list-group list-group-flush">
                            {docs.length > 0 ? (
                                docs.map((doc) => (
                                    <div key={doc.id} className="list-group-item border-0 px-0 py-2 d-flex align-items-center">
                                        {/* Icono dinámico según el estilo calculado */}
                                        <div className={`doc-icon-box ${doc.style.bg} me-2`}>
                                            <i className={`bi ${doc.style.icon}`}></i>
                                        </div>

                                        <div className="flex-grow-1 small fw-medium text-truncate" title={doc.nombre}>
                                            {doc.nombre}
                                        </div>

                                        {/* Badge de fecha o estado */}
                                        <span className="badge bg-light text-dark border ms-2" style={{ fontSize: '0.65rem' }}>
                                            {new Date(doc.fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                /* Estado mientras carga o si está vacío */
                                <div className="text-center py-3">
                                    <p className="text-muted small">{loadingNews ? 'Cargando documentos...' : 'No hay documentos recientes'}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. TARJETA DE NOTICIAS OPTIMIZADA */}
                <div className="col-lg-3 col-md-6">
                    {loadingNews ? (
                        <NewsSkeleton />
                    ) : (
                        <div
                            className="card-custom h-100 p-0 overflow-hidden shadow-sm news-card-hover"
                            onClick={handleNewsClick}
                            style={{ cursor: 'pointer', transition: 'transform 0.2s ease' }}
                        >
                            {/* Imagen más grande (proporción 16:9 aprox) */}
                            <div style={{ height: '180px', position: 'relative' }}>
                                <img
                                    src={getGoogleDriveImageUrl(latestNews?.imagen)}
                                    className="w-100 h-100"
                                    style={{ objectFit: 'cover' }}
                                    alt="Noticia"
                                    onError={(e) => e.target.src = defaultImage}
                                />
                                <div className="position-absolute top-0 start-0 m-2">
                                    <span className="badge bg-dark bg-opacity-50 text-white" style={{ fontSize: '0.6rem' }}>
                                        ÚLTIMA NOTICIA
                                    </span>
                                </div>
                            </div>

                            <div className="p-3 d-flex flex-column justify-content-between" style={{ minHeight: '120px' }}>
                                <div>
                                    <h5 className="fw-bold mb-2 text-dark" style={{ fontSize: '1.1rem', lineHeight: '1.3' }}>
                                        {latestNews?.nombre || "Cargando..."}
                                    </h5>
                                    <p className="text-secondary small mb-3 text-truncate-2">
                                        Haz clic para leer la nota completa y mantenerte informado.
                                    </p>
                                </div>

                                <div className="mt-auto d-flex align-items-center text-gold fw-bold small" style={{ color: 'var(--akbal-gold)' }}>
                                    {latestNews?.link ? 'Ver fuente externa' : 'Ver en portal'}
                                    <i className="bi bi-arrow-right ms-2"></i>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 3. Notificaciones */}
                <div className="col-lg-3 col-md-6">
                    <div className="card-custom h-100">
                        <h3 className="card-title mb-3">Notificaciones</h3>
                        <div className="alert alert-warning p-2 mb-2 d-flex gap-2 align-items-start" style={{ fontSize: '0.8rem' }}>
                            <i className="bi bi-exclamation-triangle-fill"></i>
                            <div><strong>Recordatorio:</strong>Hay {notifications?.docs} Documentos Recientes</div>
                        </div>
                         <div className="alert alert-warning p-2 mb-2 d-flex gap-2 align-items-start" style={{ fontSize: '0.8rem' }}>
                            <i className="bi bi-exclamation-triangle-fill"></i>
                            <div><strong>Recordatorio:</strong>Hay {notifications?.noticias} Noticias Recientes</div>
                        </div>
                    </div>
                </div>

                {/* 4. Tarjeta CTA */}
                <div className="col-lg-3 col-md-12">
                    <div className="card-custom card-dark">
                        <i className="bi bi-rocket-takeoff mb-3" style={{ fontSize: '3rem', color: 'var(--akbal-gold)' }}></i>
                        <h3 className="text-white mb-2">¿Listo para empezar?</h3>
                        <p className="text-secondary small mb-4 px-2">Sube tus documentos.</p>
                        <button onClick={() => navigate('/cargar')} className="btn-gold w-100 justify-content-center">Ir a la Carga</button>
                    </div>
                </div>
            </div>

            {/* Banner Inferior */}
            <div className="row">
                <div className="col-12">
                    <div className="banner-hero">
                        <div className="banner-content">
                            <h2>Servicios confiables de consultoría</h2>
                            <p className="fs-4 fw-light mb-4">para hacer crecer tu negocio.</p>
                            <button
                                className="btn btn-outline-light rounded-pill px-4 mt-2"
                                onClick={() => window.open('https://www.akbalsc.com/', '_blank', 'noopener,noreferrer')}
                            >
                                Conocer Servicios
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;