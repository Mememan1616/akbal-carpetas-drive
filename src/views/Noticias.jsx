import React, { useState, useEffect, useMemo } from 'react';
import { ApiService } from '../services/ApiService';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';

const Noticias = () => {
    // --- Estados ---
    const [newsData, setNewsData] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- Estados de UI ---
    const [showHistory, setShowHistory] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [selectedNews, setSelectedNews] = useState(null);

    // --- Filtros ---
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTag, setSelectedTag] = useState('Todos');

    // --- Paginación ---
    const initialLoadCount = 6;
    const loadIncrement = 6;
    const [visibleCount, setVisibleCount] = useState(initialLoadCount);

    // Imagen por defecto
    //const defaultImage = 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=640';
    const defaultImage = 'https://drive.google.com/uc?export=view&id=1YG5PwFca7x-HZlq7_hur2iDlMTIdCzCt';
    // -----------------------------------------------------------------------
    // FUNCIÓN HELPER PARA GOOGLE DRIVE
    // -----------------------------------------------------------------------
    const getGoogleDriveImageUrl = (url) => {
        //Logger.log("imagen de drive",url);
        if (!url || url.trim() === '') return defaultImage;

        // Si ya es una URL normal (no de Google Drive), retornarla tal cual
        if (!url.includes('drive.google.com')) return url;

        // Extraer el ID del archivo de diferentes formatos de URL de Google Drive
        let fileId = null;

        // Formato: https://drive.google.com/uc?export=view&id=FILE_ID
        const ucMatch = url.match(/[?&]id=([^&]+)/);
        if (ucMatch) {
            fileId = ucMatch[1];
        }

        // Formato: https://drive.google.com/file/d/FILE_ID/view
        const fileMatch = url.match(/\/file\/d\/([^\/]+)/);
        if (fileMatch) {
            fileId = fileMatch[1];
        }

        // Si encontramos el ID, usar el formato de miniatura
        if (fileId) {
            return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
        }

        return defaultImage;
    };

    const { news, getNewsLazy, markNewsAsViewed } = useApp();

    // -----------------------------------------------------------------------
    // 1. CARGA DE DATOS
    // -----------------------------------------------------------------------
    useEffect(() => {
        const loadNews = async () => {
            if (news.length === 0) setLoading(true);
            try {
                // Obtenemos noticias (ya sea de caché o servidor)
                const newsResponse = await getNewsLazy();
                
                // Las vistas también pueden venir del servidor
                const vistasResponse = await ApiService.getNoticiasVistas();
                const viewedIds = new Set(Array.isArray(vistasResponse) ? vistasResponse.map(v => v.id_noticia_vista) : []);
                const localViews = JSON.parse(localStorage.getItem('akbal_local_views') || '[]');
                const localViewedSet = new Set(localViews);

                // Mapeamos las noticias del contexto a la estructura de la vista
                const mappedNews = newsResponse.map(item => ({
                    id: item.id_noticia,
                    title: item.nombre,
                    image: getGoogleDriveImageUrl(item.imagen),
                    date: item.fecha ? new Date(item.fecha).toLocaleDateString('es-MX', {
                        year: 'numeric', month: 'long', day: 'numeric'
                    }) : 'Fecha no disponible',
                    externalLink: item.link,
                    visto: item.visto || viewedIds.has(item.id_noticia) || localViewedSet.has(item.id_noticia),
                    tag: 'General',
                    content: item.link
                        ? 'Esta noticia te redirigirá a un sitio externo para más detalles.'
                        : 'Información interna de Akbal Consultores. Consulta los detalles a continuación.'
                }));

                setNewsData(mappedNews);
            } catch (error) {
                console.error("Error cargando noticias:", error);
            } finally {
                setLoading(false);
            }
        };

        loadNews();
    }, [getNewsLazy, news]); // Ahora depende de 'news' del contexto para estar sincronizado

    // -----------------------------------------------------------------------
    // 2. LÓGICA DE INTERACCIÓN
    // -----------------------------------------------------------------------
    const handleNewsClick = (e, news) => {
        e.preventDefault();
        if (news.externalLink && news.externalLink.trim() !== '') {
            window.open(news.externalLink, '_blank', 'noopener,noreferrer');
        } else {
            openModal(news);
        }
    };
    // -----------------------------------------------------------------------
    // 3. LÓGICA DE INTERACCIÓN
    // -----------------------------------------------------------------------

    const NewAsViewed = async (e, newsItem) => {
        e.preventDefault();
        
        // Si ya está marcada como vista, solo abrimos el contenido
        if (newsItem.visto) {
            if (newsItem.externalLink && newsItem.externalLink.trim() !== '') {
                window.open(newsItem.externalLink, '_blank', 'noopener,noreferrer');
            } else {
                openModal(newsItem);
            }
            return;
        }


        
        // 1. Usamos la función del contexto para actualización optimista
        markNewsAsViewed(newsItem.id);

        // 2. Abrimos el contenido inmediatamente
        if (newsItem.externalLink && newsItem.externalLink.trim() !== '') {
            window.open(newsItem.externalLink, '_blank', 'noopener,noreferrer');
        } else {
            openModal({ ...newsItem, visto: true });
        }
    };
    // -----------------------------------------------------------------------
    // 4. FILTROS Y RENDERIZADO (Memo)
    // -----------------------------------------------------------------------
    const tags = ['Todos', ...new Set(newsData.map(news => news.tag))];

    const filteredNews = useMemo(() => {
        let currentFiltered = newsData;

        // --- FILTRO DE VISTO/HISTORIAL ---
        // Novedades (!showHistory) -> Solo las NO vistas
        // Historial (showHistory) -> Solo las vistas
        currentFiltered = currentFiltered.filter(news => news.visto === showHistory);

        if (selectedTag !== 'Todos') {
            currentFiltered = currentFiltered.filter(news => news.tag === selectedTag);
        }
        if (searchTerm) {
            const lower = searchTerm.toLowerCase();
            currentFiltered = currentFiltered.filter(news =>
                news.title.toLowerCase().includes(lower)
            );
        }
        return currentFiltered;
    }, [newsData, searchTerm, selectedTag, showHistory]);

    const currentNews = filteredNews.slice(0, visibleCount);
    const hasMoreNews = visibleCount < filteredNews.length;

    const handleLoadMore = () => setVisibleCount(prev => prev + loadIncrement);
    const openModal = (news) => { setSelectedNews(news); setShowModal(true); };
    const closeModal = () => { setShowModal(false); setSelectedNews(null); };

    const handleFilterChange = (setter, value) => {
        setter(value);
        setVisibleCount(initialLoadCount);
    };

    // Render de Carga
    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center p-5" style={{ minHeight: '300px' }}>
                <div className="spinner-border text-warning" role="status">
                    <span className="visually-hidden">Cargando...</span>
                </div>
            </div>
        );
    }

    // -----------------------------------------------------------------------
    // 4. JSX PRINCIPAL
    // -----------------------------------------------------------------------
    return (
        <div className="view-section">
            <PageHeader breadcrumbLabel="Noticias" />
            {/* Cabecera */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3 className="m-0 fw-bold">{showHistory ? 'Historial de Noticias' : 'Novedades Recientes'}</h3>
                    <p className="text-secondary m-0 small">Mantente informado sobre las últimas actualizaciones.</p>
                </div>
                <button
                    className={`btn ${showHistory ? 'btn-dark' : 'btn-outline-secondary'} btn-sm`}
                    onClick={() => { setShowHistory(!showHistory); setVisibleCount(initialLoadCount); }}
                >
                    <i className={`bi ${showHistory ? 'bi-grid' : 'bi-list-ul'} me-2`}></i>
                    {showHistory ? 'Ver Tarjetas' : 'Ver Historial'}
                </button>
            </div>

            {!showHistory ? (
                // --- GRID VIEW (NOVEDADES) ---
                <div className="row g-4">
                    {currentNews.map(news => (
                        <div className="col-md-6 col-lg-4" key={news.id}>
                                <div className="card-custom p-0 overflow-hidden h-100 d-flex flex-column shadow-sm hover-shadow transition">
                                    <div style={{ height: '200px', overflow: 'hidden', position: 'relative' }}>
                                        <img
                                            src={news.image}
                                            alt={news.title}
                                            onError={(e) => e.target.src = defaultImage}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                        <div className="position-absolute top-0 end-0 p-3">

                                        </div>
                                    </div>

                                    <div className="p-4 d-flex flex-column flex-grow-1">
                                        <div className="text-muted small mb-2"><i className="bi bi-calendar3 me-1"></i> {news.date}</div>
                                        <h4 className="mb-3 flex-grow-1" style={{ fontSize: '1.1rem', fontWeight: 600 }}>
                                            {news.title}
                                        </h4>
                                        <div className="mt-auto">
                                            <a
                                                href={news.externalLink || '#'}
                                                onClick={(e) => NewAsViewed(e, news)}
                                                style={{ color: 'var(--akbal-gold)', textDecoration: 'none', fontWeight: 500, cursor: 'pointer' }}
                                            >
                                                {news.externalLink ? (
                                                    <>Leer nota completa <i className="bi bi-box-arrow-up-right ms-1"></i></>
                                                ) : (
                                                    <>Ver detalles <i className="bi bi-arrow-right ms-1"></i></>
                                                )}
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    {currentNews.length === 0 && <div className="text-center w-100 py-5 text-muted">No hay novedades pendientes.</div>}
                </div>
            ) : (
                // --- LIST VIEW ---
                <div className="card-custom p-0">
                    <div className="p-4 border-bottom">
                        <div className="row g-3">
                            <div className="col-md-6">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Buscar título..."
                                    value={searchTerm}
                                    onChange={(e) => handleFilterChange(setSearchTerm, e.target.value)}
                                />
                            </div>
                            <div className="col-md-3">
                                <select
                                    className="form-select"
                                    value={selectedTag}
                                    onChange={(e) => handleFilterChange(setSelectedTag, e.target.value)}
                                >
                                    {tags.map(tag => <option key={tag} value={tag}>{tag}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="list-group list-group-flush" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                        {currentNews.map(news => (
                            <div
                                key={news.id}
                                className="list-group-item p-4 d-flex align-items-center justify-content-between action-hover"
                                onClick={(e) => handleNewsClick(e, news)}
                                style={{ cursor: 'pointer' }}
                            >
                                <div className="d-flex align-items-center gap-3">
                                    <div style={{ width: '60px', height: '60px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0 }}>
                                        <img
                                            src={news.image}
                                            onError={(e) => e.target.src = defaultImage}
                                            alt=""
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                    </div>
                                    <div>
                                        <div className="d-flex align-items-center gap-2 mb-1">
                                            <small className="text-muted">{news.date}</small>
                                        </div>
                                        <h6 className="m-0 fw-bold">{news.title}</h6>
                                    </div>
                                </div>
                                <i className={`bi ${news.externalLink ? 'bi-box-arrow-up-right' : 'bi-chevron-right'} text-muted`}></i>
                            </div>
                        ))}
                        {currentNews.length === 0 && <div className="text-center py-5 text-muted">No se encontraron resultados.</div>}
                    </div>

                    {hasMoreNews && (
                        <div className="p-3 text-center border-top">
                            <button className="btn btn-link text-decoration-none text-dark" onClick={handleLoadMore}>
                                Cargar más noticias
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* --- MODAL DE DETALLE --- */}
            {showModal && selectedNews && (
                <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }} onClick={closeModal}>
                    <div className="modal-dialog modal-dialog-centered modal-lg" onClick={e => e.stopPropagation()}>
                        <div className="modal-content overflow-hidden border-0 shadow-lg">
                            <div style={{ height: '300px', position: 'relative' }}>
                                <img
                                    src={selectedNews.image}
                                    onError={(e) => e.target.src = defaultImage}
                                    alt={selectedNews.title}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                <button
                                    type="button"
                                    className="btn-close position-absolute top-0 end-0 m-3 bg-white p-2 shadow-sm opacity-100"
                                    onClick={closeModal}
                                ></button>
                                <div className="position-absolute bottom-0 start-0 w-100 p-4" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }}>
                                    <span className="badge bg-warning text-dark mb-2">{selectedNews.tag}</span>
                                    <h3 className="text-white m-0">{selectedNews.title}</h3>
                                </div>
                            </div>

                            <div className="modal-body p-4">
                                <div className="d-flex align-items-center gap-2 text-muted mb-4 small">
                                    <i className="bi bi-calendar3"></i> {selectedNews.date}
                                    <span>•</span>
                                    <span>Akbal Consultores</span>
                                </div>
                                <div className="text-secondary" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8' }}>
                                    {selectedNews.content}
                                </div>
                            </div>
                            <div className="modal-footer bg-light border-0">
                                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cerrar</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Noticias;
