import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { ApiService } from '../services/ApiService';
import RazonSocialModal from '../components/RazonSocialModal';
import PageHeader from '../components/PageHeader';
import { useApp } from '../context/AppContext';

const AniosDocs = () => {
    const { razonSocialId } = useParams();
    const { catalogs, loading: contextLoading, getIconStyle, getDocumentsLazy, clearDocsCache, refreshAllDocs, fetchRecentDocuments, markAsViewed } = useApp();

    // --- ESTADOS DE DATOS ---
    const [docs, setDocs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [razonSocialInfo, setRazonSocialInfo] = useState(null);
    const [userAreas, setUserAreas] = useState(['Todos']);
    const [allAnios, setAllAnios] = useState([]);

    // --- ESTADOS DE UI (Datatables & Modal) ---
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const [selectedYear, setSelectedYear] = useState('Todos'); // Almacena el id_anio seleccionado
    const [selectedMonth, setSelectedMonth] = useState('Todos');

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [sortConfig, setSortConfig] = useState({ key: 'fecha_hora_insercion', direction: 'desc' });
    const meses = [
        'Todos', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ]
    // --- CARGA DE DATOS ---
    useEffect(() => {
        if (!contextLoading) {
            loadInitialData();
        }
    }, [razonSocialId, contextLoading, catalogs]);

    useEffect(() => {
        getAllAnios();
    }, []);

    const getAllAnios = async () => {
        try {
            const anios = await ApiService.getAllAnios();
            console.log("Años desde el servicio:", anios);
            setAllAnios([{ id_año: 'Todos', anio: 'Todos los años' }, ...anios]);
        } catch (error) {
            console.error("Error al obtener los años:", error);
        }
    }

    const handleRefresh = async () => {
        setLoading(true);
        await refreshAllDocs();
        setCurrentPage(1);
        await loadInitialData(true);
    };

    const loadInitialData = async (force = false) => {
        const tablas = (catalogs?.areas || [])
            .map(area => `documentos_${area.nombre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(" ").join("_")}`)
            .filter(Boolean);

        try {
            setLoading(true);
            setDocs([]);

            if (catalogs?.areas) {
                setUserAreas(['Todos', ...catalogs.areas.map(a => a.nombre)]);
            }

            let razonSocialObj = [];
            let cacheKey = 'all';

            if (razonSocialId && catalogs?.razonesSociales) {
                razonSocialObj = [{ id_razon_social: razonSocialId }];
                cacheKey = razonSocialId;

                const dynamicMapping = catalogs.razonesSociales.reduce((acc, rs) => {
                    acc[rs.id_razon_social] = { nombre: rs.nombre, rfc: rs.rfc || 'N/A' };
                    return acc;
                }, {});

                const info = dynamicMapping[razonSocialId];
                if (info) setRazonSocialInfo({ id: razonSocialId, ...info });
                else setRazonSocialInfo({ id: razonSocialId, nombre: 'Empresa no encontrada', rfc: 'N/A' });
            } else if (catalogs?.razonesSociales) {
                razonSocialObj = catalogs.razonesSociales.map(rs => ({ id_razon_social: rs.id_razon_social }));
            }

            let isFirstTable = true;
            for (const tabla of tablas) {
                try {
                    const response = await getDocumentsLazy(razonSocialObj, cacheKey, tabla, force);
                    console.log(`Tabla ${tabla} cargada con ${response.length} documentos`);
                    console.log(response);
                    if (response && response.length > 0) {
                        setDocs(prev => [...prev, ...response]);
                    }

                    if (isFirstTable) {
                        setLoading(false);
                        isFirstTable = false;
                    }

                } catch (tableError) {
                    console.warn(`Error cargando tabla ${tabla}:`, tableError);
                    if (isFirstTable) {
                        setLoading(false);
                        isFirstTable = false;
                    }
                }
            }

        } catch (error) {
            console.error("Error crítico cargando documentos:", error);
            setLoading(false);
        } finally {
            setLoading(false);
        }
    };

    const handleView = (doc) => {
        const viewUrl = `https://drive.google.com/file/d/${doc.id}/view`;
        window.open(viewUrl, '_blank');
    };

    // --- FILTRADO Y ORDENAMIENTO ---
    const filteredAndSortedDocs = useMemo(() => {
        let result = docs;

        // 1. Filtro por Área (Categoría)
        if (selectedCategory !== 'Todos') {
            result = result.filter(doc => doc.area === selectedCategory);
        }

        // 2. NUEVO FILTRO DIRECTO: Como doc.anio ya contiene el id_anio, comparamos directamente strings
        console.log("anios", allAnios);
        console.log("selectedYear:", selectedYear);

        if (selectedYear !== 'Todos') {
            result = result.filter(doc => doc.anio?.toString() === selectedYear?.toString());
        }
        console.log("selectedMonth:", selectedMonth);
        if (selectedMonth !== 'Todos') {
            result = result.filter(doc => doc.mes?.toString() === selectedMonth?.toString());
        }


        // 3. Filtro por término de búsqueda en texto
        if (searchTerm) {
            const lowSearch = searchTerm.toLowerCase();
            result = result.filter(doc =>
                doc.nombre.toLowerCase().includes(lowSearch) ||
                (doc.area && doc.area.toLowerCase().includes(lowSearch)) ||
                (doc.servicio && doc.servicio.toLowerCase().includes(lowSearch))
            );
        }

        // 4. ORDENAMIENTO CRONOLÓGICO SEGURO (Usando la propiedad 'fecha' de tu estructura)
        return [...result].sort((a, b) => {
            let aVal = a[sortConfig.key];
            let bVal = b[sortConfig.key];

            // Usamos 'fecha' que mapea a la fecha de carga según tu objeto
            if (sortConfig.key === 'fecha_hora_insercion' || sortConfig.key === 'fecha') {
                aVal = aVal ? new Date(aVal) : new Date(0);
                bVal = bVal ? new Date(bVal) : new Date(0);
            }

            if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }, [docs, selectedCategory, selectedYear, searchTerm, sortConfig, selectedMonth]);

    const totalItems = filteredAndSortedDocs.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const currentDocs = filteredAndSortedDocs.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const requestSort = (key) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    return (
        <div className="view-section">
            <div className="mb-4">
                <PageHeader breadcrumbLabel="Inicio" />
                {razonSocialInfo && (
                    <div className="alert alert-light border d-flex justify-content-between align-items-center shadow-sm" style={{ backgroundColor: '#fffcf5' }}>
                        <div>
                            <small className="text-muted d-block mb-1">Visualizando archivos de la empresa seleccionada.</small>
                            <h5 className="mb-0">Documentos de: <strong>{razonSocialInfo.nombre}</strong></h5>
                        </div>
                        <button className="btn btn-outline-warning btn-sm" onClick={() => setShowModal(true)}>
                            <i className="bi bi-arrow-left-right me-2"></i>Cambiar Razón Social
                        </button>
                    </div>
                )}
            </div>

            <div className="card-custom">
                {/* --- SECCIÓN DE FILTROS --- */}
                <div className="mb-4 d-flex flex-column gap-3">
                    {/* Filtros de Áreas */}
                    <div>
                        <small className="text-muted d-block mb-2 fw-medium">Filtrar por Área:</small>
                        <div className="category-filters d-flex flex-wrap gap-2">
                            {userAreas.map(cat => (
                                <button
                                    key={cat}
                                    className={`btn btn-sm ${selectedCategory === cat ? 'btn-warning shadow-sm' : 'btn-outline-secondary border-0'}`}
                                    onClick={() => { setSelectedCategory(cat); setCurrentPage(1); }}
                                    style={selectedCategory === cat ? { backgroundColor: 'var(--akbal-gold)', borderColor: 'var(--akbal-gold)', color: 'white' } : {}}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Carpetas de Años */}
                    <div>
                        <small className="text-muted d-block mb-2 fw-medium">Carpetas por Año (Año del Documento):</small>
                        <div className="d-flex flex-wrap gap-2 align-items-center">
                            {/* Select de Años */}
                            <select
                                className="form-select form-select-sm"
                                style={{ width: 'auto' }}
                                value={selectedYear || ''}
                                onChange={(e) => {
                                    setSelectedYear(e.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="" disabled>Selecciona un año</option>
                                {allAnios.map(year => (
                                    <option key={year.id_año} value={year.id_año}>
                                        {year.anio}
                                    </option>
                                ))}
                            </select>

                            {/* Select de Meses */}
                            <select
                                className="form-select form-select-sm"
                                style={{ width: 'auto' }}
                                value={selectedMonth || 'Todos'}
                                onChange={(e) => {
                                    setSelectedMonth(e.target.value);
                                    setCurrentPage(1); // Opcional: reinicia la página al cambiar de mes también
                                }}
                            >
                                {meses.map((mes) => (
                                    <option key={mes} value={mes}>
                                        {mes}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 pb-3 border-bottom">
                    <div className="input-group" style={{ maxWidth: '350px' }}>
                        <span className="input-group-text bg-white border-end-0"><i className="bi bi-search"></i></span>
                        <input
                            type="text"
                            className="form-control border-start-0 ps-0"
                            placeholder="Buscar en esta tabla..."
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        />
                    </div>

                    <div className="d-flex gap-2 align-items-center">
                        <small className="text-muted me-2">{totalItems} documentos encontrados</small>
                        <select
                            className="form-select form-select-sm"
                            style={{ width: 'auto' }}
                            value={itemsPerPage}
                            onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                        >
                            <option value="5">5 registros</option>
                            <option value="10">10 registros</option>
                            <option value="25">25 registros</option>
                        </select>
                        <button className="btn btn-sm btn-dark" onClick={handleRefresh} title="Refrescar"><i className="bi bi-arrow-clockwise"></i></button>
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-light">
                            <tr className="text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                                <th className="border-0 ps-3" onClick={() => requestSort('area')} style={{ cursor: 'pointer' }}>
                                    AREA {sortConfig.key === 'area' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="border-0" onClick={() => requestSort('servicio')} style={{ cursor: 'pointer' }}>
                                    SERVICIO {sortConfig.key === 'servicio' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="border-0" onClick={() => requestSort('nombre')} style={{ cursor: 'pointer' }}>
                                    NOMBRE ARCHIVO {sortConfig.key === 'nombre' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="border-0">
                                    AÑO DOCUMENTO
                                </th>
                                <th className="border-0" onClick={() => requestSort('fecha')} style={{ cursor: 'pointer' }}>
                                    FECHA CARGA {sortConfig.key === 'fecha' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="border-0 text-center">ACCIONES</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(itemsPerPage)].map((_, i) => (
                                    <tr key={`skel-${i}`}>
                                        <td className="ps-3"><div className="skeleton-box" style={{ width: '80px', height: '24px' }}></div></td>
                                        <td><div className="skeleton-box" style={{ width: '120px', height: '18px' }}></div></td>
                                        <td><div className="d-flex align-items-center"><div className="skeleton-box me-3" style={{ width: '36px', height: '36px', borderRadius: '8px' }}></div><div className="skeleton-box" style={{ width: '180px', height: '18px' }}></div></div></td>
                                        <td><div className="skeleton-box" style={{ width: '100px', height: '18px' }}></div></td>
                                        <td className="text-center"><div className="d-flex gap-2 justify-content-center"><div className="skeleton-box" style={{ width: '32px', height: '32px', borderRadius: '50%' }}></div><div className="skeleton-box" style={{ width: '32px', height: '32px', borderRadius: '50%' }}></div></div></td>
                                    </tr>
                                ))
                            ) : currentDocs.length > 0 ? (
                                currentDocs.map((doc) => (
                                    <tr key={doc.id}>
                                        <td className="ps-3"><span className="badge bg-secondary bg-opacity-10 text-reset border px-3 py-2">{doc.area || doc.servicio}</span></td>
                                        <td className="text-secondary small">{doc.servicio || doc.servicio}</td>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                <div className={`doc-icon-box ${doc.style?.bg || 'bg-light'} me-3`}><i className={`bi ${doc.style?.icon || 'bi-file-earmark'}`}></i></div>
                                                <div className="fw-medium text-truncate" style={{ maxWidth: '220px' }} title={doc.nombre}>
                                                    {doc.nombre}
                                                </div>
                                            </div>
                                        </td>

                                        <td className="text-secondary small"><i className="bi bi-calendar3 me-2"></i>
                                            {/* Corregido: Usamos 'doc.fecha' para la columna visual acorde a tu mapeo de datos */}
                                            <span className="badge bg-light text-dark border ms-2" style={{ fontSize: '0.65rem' }}>
                                                {allAnios.find(elemento => elemento.id_año === doc.anio)?.anio
                                                }-{doc.mes}
                                            </span>
                                        </td>

                                        <td className="text-secondary small"><i className="bi bi-calendar3 me-2"></i>
                                            {/* Corregido: Usamos 'doc.fecha' para la columna visual acorde a tu mapeo de datos */}
                                            <span className="badge bg-light text-dark border ms-2" style={{ fontSize: '0.65rem' }}>
                                                {doc.fecha ? new Date(doc.fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <div className="d-flex gap-1 justify-content-center">
                                                <button className="btn btn-sm btn-light" title="Descargar" onClick={() => handleView(doc)}><i className="bi bi-download"></i></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="5" className="text-center py-5 text-muted">No se encontraron documentos.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {!loading && totalPages > 1 && (
                    <div className="d-flex flex-wrap justify-content-between align-items-center mt-4 pt-3 border-top gap-3">
                        <div className="text-muted small">
                            Mostrando {Math.min(currentDocs.length, totalItems)} de {totalItems} recursos
                        </div>
                        <nav>
                            <ul className="pagination pagination-sm mb-0 shadow-none">
                                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                    <button className="page-link" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}><i className="bi bi-chevron-double-left"></i></button>
                                </li>
                                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                    <button className="page-link" onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1}><i className="bi bi-chevron-left"></i></button>
                                </li>
                                {[...Array(totalPages)].map((_, i) => {
                                    const pageNum = i + 1;
                                    if (pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)) {
                                        return (
                                            <li key={i} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                                                <button className="page-link" onClick={() => setCurrentPage(pageNum)} style={currentPage === pageNum ? { backgroundColor: 'var(--akbal-gold)', borderColor: 'var(--akbal-gold)', color: 'white' } : {}}>{pageNum}</button>
                                            </li>
                                        );
                                    } else if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                                        return <li key={i} className="page-item disabled"><span className="page-link">...</span></li>;
                                    }
                                    return null;
                                })}
                                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                    <button className="page-link" onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === totalPages}><i className="bi bi-chevron-right"></i></button>
                                </li>
                                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                    <button className="page-link" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}><i className="bi bi-chevron-double-right"></i></button>
                                </li>
                            </ul>
                        </nav>
                    </div>
                )}
            </div>

            <RazonSocialModal show={showModal} onClose={() => setShowModal(false)} currentRazonSocialId={razonSocialId} />
        </div>
    );
};

export default AniosDocs;