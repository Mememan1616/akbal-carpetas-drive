import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiService } from '../services/ApiService';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';

const Dashboard = () => {
    const navigate = useNavigate();
    const { userInfo, recentDocuments, news, getNewsLazy, loadingRecentDocs, markAsViewed } = useApp();

    const [latestNews, setLatestNews] = useState(null);
    const [loadingNews, setLoadingNews] = useState(true);
    const [notifications, setNotifications] = useState({ docs: 0, noticias: 0 });

    const defaultImage = 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=640';

    const getGoogleDriveImageUrl = (url) => {
        if (!url || !url.includes('drive.google.com')) return url || defaultImage;
        const fileId = url.match(/[?&]id=([^&]+)/)?.[1] || url.match(/\/file\/d\/([^\/]+)/)?.[1];
        return fileId ? `https://lh3.googleusercontent.com/d/${fileId}` : defaultImage;
    };

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Las noticias se cargan perezosamente desde el contexto
                const newsData = await getNewsLazy();

                if (newsData && newsData.length > 0) {
                    setLatestNews(newsData[0]);
                }

                // Las notificaciones de documentos vienen del context
                const noticiasNotifications = (newsData || []).sort((a, b) => new Date(b.fecha_hora_insercion) - new Date(a.fecha_hora_insercion)).slice(0, 4);

                setNotifications({
                    docs: recentDocuments.length,
                    noticias: noticiasNotifications.length
                });

            } catch (error) {
                console.error("Error al cargar datos del dashboard:", error);
            } finally {
                setLoadingNews(false);
            }
        };

        fetchDashboardData();
    }, [recentDocuments, getNewsLazy]);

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

    const handleNewsClick = () => {
        if (latestNews?.link && latestNews.link.trim() !== '') {
            window.open(latestNews.link, '_blank', 'noopener,noreferrer');
        } else {
            navigate('/noticias');
        }
    };
    const handleViewDoc = (doc) => {
        console.log("Vista de archivo:", doc);
        const viewUrl = doc.url_drive;
        console.log("URL de vista:", viewUrl);
        window.open(viewUrl);
        // Registramos que fue visto en segundo plano
       markAsViewed(doc.id, doc.id_registro || doc.idRegistroReal);
    };
    /*const handleViewDoc = (doc) => {
        const viewUrl = `https://drive.google.com/file/d/${doc.id}/view`;
        window.open(viewUrl, '_blank');
        // Registramos que fue visto en segundo plano
        markAsViewed(doc.id, doc.id_registro || doc.idRegistroReal);
    };*/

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
                            {recentDocuments.length > 0 ? (
                                recentDocuments.slice(0, 5).map((doc) => (
                                    <div
                                        key={doc.id}
                                        className="list-group-item border-0 px-0 py-2 d-flex align-items-center"
                                        style={{ cursor: 'pointer' }}
                                        onClick={() => handleViewDoc(doc)}
                                    >
                                        <div className={`doc-icon-box ${doc.style.bg} me-2`}>
                                            <i className={`bi ${doc.style.icon}`}></i>
                                        </div>
                                        <div className="flex-grow-1 small fw-medium text-truncate" title={doc.nombre}>
                                            {doc.nombre}
                                        </div>
                                        <span className="badge bg-light text-dark border ms-2" style={{ fontSize: '0.65rem' }}>
                                            {new Date(doc.fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-3">
                                    <p className="text-muted small">{loadingRecentDocs ? 'Cargando documentos...' : 'No hay documentos recientes'}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. TARJETA DE NOTICIAS */}
                <div className="col-lg-3 col-md-6">
                    {loadingNews ? (
                        <NewsSkeleton />
                    ) : (
                        <div
                            className="card-custom h-100 p-0 overflow-hidden shadow-sm news-card-hover"
                            onClick={handleNewsClick}
                            style={{ cursor: 'pointer', transition: 'transform 0.2s ease' }}
                        >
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
                                        {latestNews?.nombre || "Sin noticias"}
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
                            <div><strong>Recordatorio:</strong> Hay {notifications.docs} Documentos Recientes</div>
                        </div>
                        <div className="alert alert-warning p-2 mb-2 d-flex gap-2 align-items-start" style={{ fontSize: '0.8rem' }}>
                            <i className="bi bi-exclamation-triangle-fill"></i>
                            <div><strong>Recordatorio:</strong> Hay {notifications.noticias} Noticias Recientes</div>
                        </div>
                    </div>
                </div>

                {/* 4. Tarjeta CTA */}
                <div className="col-lg-3 col-md-12">
                    <div className="card-custom card-dark">
                        <i className="bi bi-rocket-takeoff mb-3" style={{ fontSize: '3rem', color: 'var(--akbal-gold)' }}></i>
                        <h3 className="text-white mb-2">¡Hola, {userInfo?.name?.split(' ')[0] || 'bienvenido'}!</h3>
                        <p className="text-secondary small mb-4 px-2">¿Listo para empezar? Sube tus documentos aquí.</p>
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