import React, { useState, useEffect, useMemo } from 'react';
import { ApiService } from '../services/ApiService';
import { useApp } from '../context/AppContext';
import EncuestaSatisfaccion from './EncuestaSatisfaccion';
const MesaDeAyuda = () => {
    const { userInfo, catalogs, loading: contextLoading } = useApp();

    // --- ESTADO ---
    const [view, setView] = useState('activos');
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [sortConfig, setSortConfig] = useState({ key: 'fecha_hora_insercion', direction: 'desc' });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [ticketToView, setTicketToView] = useState(null);
    const [consultores, setConsultores] = useState([]);
    const [areasDisponibles, setAreas] = useState([]);
    const [razonesSocialesDisponibles, setRazonesSociales] = useState([]);
    const [showModal, setShowModal] = useState(false);
    // Datos para selects
    //const areasDisponibles = ["Sistemas", "RH", "Mantenimiento", "Finanzas", "Operaciones"];
    //const consultores = ["Marisol Carreón", "Juan Mesta", "Roberto Silva", "Elena Poniatowska"];

    // Formulario nuevo ticket
    const [newTicket, setNewTicket] = useState({
        id_razon_social: '',
        id_area: '',
        consultor: '',
        asunto: '',
        solicitud_cliente: '',
        estatus: 'Abierto'
    });

    // --- MOCK DATA INITIAL LOAD ---
    useEffect(() => {
        getTickets();
        getConsultores();
    }, [userInfo?.id_cliente]);

    // Extraer áreas y razones sociales de los catálogos globales
    useEffect(() => {
        if (catalogs?.areas && catalogs.areas.length > 0) {
            setAreas(catalogs.areas);
        }
        if (catalogs?.razonesSociales && catalogs.razonesSociales.length > 0) {
            setRazonesSociales(catalogs.razonesSociales);

            // Si hay una sola Razón Social, la auto-seleccionamos
            if (catalogs.razonesSociales.length === 1) {
                const soleRS = catalogs.razonesSociales[0];
                setNewTicket(prev => ({
                    ...prev,
                    id_razon_social: soleRS.id_razon_social || soleRS.id || ''
                }));
            }
        }
    }, [catalogs]);

    const getAreaName = (id) => {
        if (!catalogs?.areas) return id;
        const area = catalogs.areas.find(a => String(a.id_area) === String(id) || String(a.nombre) === String(id));
        return area ? area.nombre : id;
    };
    const filteredConsultores = () => {
        console.log("Nueva solicitud", newTicket);
        const area = newTicket.id_area;
        const cliente = userInfo.id_cliente;
        const razonSocial = newTicket.id_razon_social;
        console.log("id_cliente", userInfo);
        let filtered = consultores.filter(c => {
            const clientesArray = String(c.id_cliente).split(',').map(id => id.trim());
            return clientesArray.includes(String(cliente).trim());
        });
        if (area || area!='') {
            filtered = filtered.filter(c => {
                if (!c.id_area) return false;

                // Creamos un array limpio con las áreas del consultor
                const areasArray = String(c.id_area).split(',').map(id => id.trim());
                return areasArray.includes(String(area).trim());
            });
        }

        // 3. Filtro opcional por Razón Social (Solo si el select tiene un valor elegido)
        if (razonSocial || razonSocial!='') {
            filtered = filtered.filter(c => {
                if (!c.id_razon_social) return false;

                // Creamos un array limpio con las razones sociales del consultor
                const razonesArray = String(c.id_razon_social).split(',').map(id => id.trim());
                return razonesArray.includes(String(razonSocial).trim());
            });
        }
        console.log("Consultores filtrados", filtered);
        setConsultores(filtered);
    }

    const getRazonSocialName = (id) => {
        if (!catalogs?.razonesSociales) return id;
        const rs = catalogs.razonesSociales.find(r => String(r.id_razon_social) === String(id) || String(r.nombre) === String(id));
        return rs ? rs.nombre : id;
    };

    const getTickets = async () => {
        setLoading(true);
        try {
            console.log('Obteniendo tickets');
            const result = await ApiService.getAllTicketsByCliente(userInfo.id_cliente);
            console.log('Tickets obtenidos:', result);
            const data = Array.isArray(result) ? result : (result.data || []);
            setTickets(data);
            setLoading(false);
        } catch (error) {
            console.error('Error al obtener los tickets:', error);
            setLoading(false);
        }
    };

    const getConsultores = async () => {
        try {
            const result = await ApiService.getConsultores();
            console.log('Consultores obtenidos:', result);
            const data = Array.isArray(result) ? result : (result.data || []);
            setConsultores(data);
        } catch (error) {
            console.error('Error al obtener los consultores:', error);
        }
    }
    const insertTicket = async () => {
        setIsSubmitting(true);
        try {
            // Buscar el objeto completo del consultor seleccionado
            const selectedConsultorObj = consultores.find(c =>
                c && typeof c === 'object' && (
                    String(c.id_usuario) === String(newTicket.consultor) ||
                    String(c.id_consultor) === String(newTicket.consultor) ||
                    String(c.nombre) === String(newTicket.consultor) ||
                    String(c.correo) === String(newTicket.consultor)
                )
            );

            const data = {
                ...newTicket,
                // Guardar el nombre comercial/legible del consultor en el campo consultor
                consultor: selectedConsultorObj ? (selectedConsultorObj.nombre || newTicket.consultor) : newTicket.consultor,
                id_cliente: userInfo.id_cliente,
                usuario_inserto: userInfo.correo,

                // Guardar el id_usuario en correo_consultor
                correo_consultor: selectedConsultorObj ? (selectedConsultorObj.id_usuario || selectedConsultorObj.correo || selectedConsultorObj.nombre) : newTicket.consultor
            }
            console.log('Insertando ticket:', data);
            const result = await ApiService.insertTicket(data);
            console.log('Ticket insertado:', result);
            const newInsertedTicket = result.data ? result.data : result;
            setTickets([newInsertedTicket, ...tickets]);
            setIsSubmitting(false);
            setIsModalOpen(false);

            // Mantener auto-selección si solo hay una Razón Social
            const defaultRS = catalogs?.razonesSociales?.length === 1
                ? (catalogs.razonesSociales[0].id_razon_social || catalogs.razonesSociales[0].id || '')
                : '';
            setNewTicket({ id_razon_social: defaultRS, id_area: '', consultor: '', asunto: '', solicitud_cliente: '', estatus: 'Abierto' });
        } catch (error) {
            console.error('Error al insertar el ticket:', error);
            setIsSubmitting(false);
        }
    }

    const [surveyTicketId, setSurveyTicketId] = useState(null);

    const CerrarModalTicketVista = (ticket) => {
        setTicketToView(null);
        if (ticket.estatus === 'Cerrado') {
            setSurveyTicketId(ticket.id_ticket);
            setShowModal(true);
        }
    };

    // --- LÓGICA DE FILTRADO Y ORDENAMIENTO ---
    const handleRefresh = () => {
        getTickets();
    };

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const filteredTickets = useMemo(() => {
        // Obtener los IDs y nombres válidos de las razones sociales del usuario
        const userRSIds = (catalogs?.razonesSociales || []).map(r => String(r.id_razon_social || r.id || '').toLowerCase());
        const userRSNombres = (catalogs?.razonesSociales || []).map(r => String(r.nombre || '').toLowerCase());

        let result = tickets.filter(t => {
            // Identificador de la razón social del ticket
            const ticketRS = String(t.id_razon_social || t.razon_social || '').toLowerCase();

            // Debe pertenecer a las razones sociales del usuario (o ser legacy sin asignar)
            const matchesRS = !ticketRS || userRSIds.includes(ticketRS) || userRSNombres.includes(ticketRS);

            const isActivo = t.estatus === 'Abierto' || t.activo == true || t.activo === 1;
            const matchView = view === 'activos' ? isActivo : !isActivo;
            return matchesRS && matchView;
        });

        if (selectedCategory !== 'Todos') {
            result = result.filter(t => t.id_area === selectedCategory);
        }

        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            result = result.filter(t =>
                String(t.id_ticket || '').toLowerCase().includes(lowerSearch) ||
                String(t.solicitud_cliente || '').toLowerCase().includes(lowerSearch) ||
                String(t.asunto || '').toLowerCase().includes(lowerSearch) ||
                String(t.consultor || '').toLowerCase().includes(lowerSearch)
            );
        }

        result.sort((a, b) => {
            if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
            if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });

        return result;
    }, [tickets, view, selectedCategory, searchTerm, sortConfig, catalogs]);

    const totalItems = filteredTickets.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const currentDocs = filteredTickets.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );


    const handleCreateTicket = (e) => {
        e.preventDefault();
        insertTicket();
    };

    return (
        <div className="container-fluid py-4 px-lg-5 mesa-ayuda-container">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-dark mb-0">Centro de Soporte</h2>
                    <p className="text-muted small">Gestiona tus solicitudes y reportes de mesa de ayuda</p>
                </div>
                <button className="btn btn-warning shadow-sm px-4" onClick={() => setIsModalOpen(true)}>
                    <i className="bi bi-plus-lg me-2"></i>Nuevo Ticket
                </button>
            </div>

            {/* Tabs */}
            <ul className="nav nav-tabs mb-4 border-0">
                <li className="nav-item">
                    <button
                        className={`nav-link ${view === 'activos' ? 'active' : ''}`}
                        onClick={() => { setView('activos'); setCurrentPage(1); }}
                    >
                        Tickets Activos
                    </button>
                </li>
                <li className="nav-item">
                    <button
                        className={`nav-link ${view === 'inactivos' ? 'active' : ''}`}
                        onClick={() => { setView('inactivos'); setCurrentPage(1); }}
                    >
                        Historial (Inactivos)
                    </button>
                </li>
            </ul>

            {/* Main Content Card */}
            <div className="card-custom">
                <div className="mb-4">
                    <div className="category-filters d-flex flex-wrap gap-2">
                        <button
                            className={`btn btn-sm ${selectedCategory === 'Todos' ? 'btn-warning shadow-sm' : 'btn-outline-secondary border-0'}`}
                            onClick={() => { setSelectedCategory('Todos'); setCurrentPage(1); }}
                            style={selectedCategory === 'Todos' ? { backgroundColor: 'var(--support-gold)', borderColor: 'var(--support-gold)', color: 'white' } : {}}
                        >
                            Todos
                        </button>
                        {areasDisponibles.map(area => {
                            const val = area.id_area || area;
                            const label = area.nombre || area;
                            return (
                                <button
                                    key={val}
                                    className={`btn btn-sm ${selectedCategory === val ? 'btn-warning shadow-sm' : 'btn-outline-secondary border-0'}`}
                                    onClick={() => { setSelectedCategory(val); setCurrentPage(1); }}
                                    style={selectedCategory === val ? { backgroundColor: 'var(--support-gold)', borderColor: 'var(--support-gold)', color: 'white' } : {}}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 pb-3 border-bottom">
                    <div className="input-group" style={{ maxWidth: '350px' }}>
                        <span className="input-group-text bg-white border-end-0"><i className="bi bi-search text-muted"></i></span>
                        <input
                            type="text"
                            className="form-control border-start-0 ps-0"
                            placeholder="Buscar por ID o descripción..."
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        />
                    </div>

                    <div className="d-flex gap-2 align-items-center">
                        <small className="text-muted me-2">{totalItems} tickets encontrados</small>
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
                        <button className="btn btn-sm btn-light border" onClick={handleRefresh} title="Refrescar">
                            <i className="bi bi-arrow-clockwise"></i>
                        </button>
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-light">
                            <tr className="text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                                <th className="border-0 ps-3" onClick={() => requestSort('id_area')} style={{ cursor: 'pointer' }}>
                                    ÁREA {sortConfig.key === 'id_area' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="border-0" onClick={() => requestSort('id_ticket')} style={{ cursor: 'pointer' }}>
                                    ID TICKET {sortConfig.key === 'id_ticket' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="border-0">SOLICITUD</th>
                                <th className="border-0" onClick={() => requestSort('fecha_hora_insercion')} style={{ cursor: 'pointer' }}>
                                    FECHA {sortConfig.key === 'fecha_hora_insercion' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="border-0">CONSULTOR</th>
                                <th className="border-0 text-center">ESTATUS</th>
                                <th className="border-0 text-center">ACCIONES</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(itemsPerPage)].map((_, i) => (
                                    <tr key={`skel-${i}`}>
                                        <td className="ps-3"><div className="skeleton-box" style={{ width: '80px', height: '24px' }}></div></td>
                                        <td><div className="skeleton-box" style={{ width: '100px', height: '18px' }}></div></td>
                                        <td><div className="skeleton-box" style={{ width: '250px', height: '18px' }}></div></td>
                                        <td><div className="skeleton-box" style={{ width: '100px', height: '18px' }}></div></td>
                                        <td><div className="skeleton-box" style={{ width: '120px', height: '18px' }}></div></td>
                                        <td className="text-center"><div className="skeleton-box m-auto" style={{ width: '70px', height: '24px', borderRadius: '12px' }}></div></td>
                                        <td className="text-center"><div className="skeleton-box m-auto" style={{ width: '30px', height: '24px', borderRadius: '5px' }}></div></td>
                                    </tr>
                                ))
                            ) : currentDocs.length > 0 ? (
                                currentDocs.map((ticket) => (
                                    <tr key={ticket.id_ticket}>
                                        <td className="ps-3">
                                            <span className="badge bg-secondary bg-opacity-10 text-dark border px-3 py-2">
                                                {getAreaName(ticket.id_area)}
                                            </span>
                                        </td>
                                        <td className="fw-bold text-secondary" style={{ fontSize: '0.85rem' }}>
                                            #{ticket.id_ticket}
                                        </td>
                                        <td>
                                            <div className="d-flex align-items-center">
                                                <div className="doc-icon-box bg-gold-light me-3">
                                                    <i className="bi bi-chat-left-text"></i>
                                                </div>
                                                <div className="text-truncate" style={{ maxWidth: '300px' }} title={ticket.solicitud_cliente}>
                                                    {ticket.solicitud_cliente}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="text-secondary small">
                                            <i className="bi bi-calendar3 me-2"></i>
                                            {ticket.fecha_hora_insercion ? new Date(ticket.fecha_hora_insercion).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
                                        </td>
                                        <td className="small fw-medium">
                                            {ticket.consultor}
                                        </td>
                                        <td className="text-center">
                                            <span className={`badge rounded-pill px-3 py-2 ${ticket.estatus === 'Abierto' ? 'badge-status-open' : 'badge-status-closed'}`}>
                                                {ticket.estatus.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <button className="btn btn-sm btn-outline-secondary" onClick={() => setTicketToView(ticket)} title="Ver Detalles">
                                                <i className="bi bi-eye"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="7" className="text-center py-5 text-muted">No se encontraron tickets en esta categoría.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {!loading && totalPages > 1 && (
                    <div className="d-flex flex-wrap justify-content-between align-items-center mt-4 pt-3 border-top gap-3">
                        <div className="text-muted small">
                            Mostrando {Math.min(currentDocs.length, totalItems)} de {totalItems} registros
                        </div>
                        <nav>
                            <ul className="pagination pagination-sm mb-0 shadow-none">
                                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                    <button className="page-link" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>
                                        <i className="bi bi-chevron-double-left"></i>
                                    </button>
                                </li>
                                {[...Array(totalPages)].map((_, i) => (
                                    <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                                        <button
                                            className="page-link"
                                            onClick={() => setCurrentPage(i + 1)}
                                            style={currentPage === i + 1 ? { backgroundColor: 'var(--akbal-gold)', borderColor: 'var(--akbal-gold)', color: 'white' } : {}}
                                        >
                                            {i + 1}
                                        </button>
                                    </li>
                                ))}
                                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                    <button className="page-link" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>
                                        <i className="bi bi-chevron-double-right"></i>
                                    </button>
                                </li>
                            </ul>
                        </nav>
                    </div>
                )}
            </div>

            {/* Modal para Nuevo Ticket */}
            {isModalOpen && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header bg-light">
                                <h5 className="modal-title fw-bold text-gold">Registrar Nuevo Ticket</h5>
                                <button type="button" className="btn-close" onClick={() => setIsModalOpen(false)}></button>
                            </div>
                            <form onSubmit={handleCreateTicket}>
                                <div className="modal-body p-4">
                                    <div className="row g-3">
                                        <div className="col-12">
                                            <label className="form-label small text-muted text-uppercase fw-bold">Razón Social</label>
                                            <select
                                                className="form-select"
                                                required
                                                value={newTicket.id_razon_social}
                                                onChange={(e) => {
                                                    setNewTicket({ ...newTicket, id_razon_social: e.target.value });
                                                    filteredConsultores();
                                                }}
                                            >
                                                <option value="">Seleccione Razón Social...</option>
                                                {razonesSocialesDisponibles.map(r => {
                                                    const val = r.id_razon_social || r.id || r;
                                                    const label = r.nombre || r;
                                                    return <option key={val} value={val}>{label}</option>
                                                })}
                                            </select>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small text-muted text-uppercase fw-bold">Área Destino</label>
                                            <select
                                                className="form-select"
                                                required
                                                value={newTicket.id_area}
                                                onChange={(e) => {
                                                    setNewTicket({ ...newTicket, id_area: e.target.value })
                                                    filteredConsultores();
                                                }}
                                            >
                                                <option value="">Seleccione...</option>
                                                {areasDisponibles.map(a => {
                                                    const val = a.id_area || a;
                                                    const label = a.nombre || a;
                                                    return <option key={val} value={val}>{label}</option>
                                                })}
                                            </select>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small text-muted text-uppercase fw-bold">Consultor Asignado</label>
                                            <select
                                                className="form-select"
                                                required
                                                value={newTicket.consultor}
                                                onChange={(e) => setNewTicket({ ...newTicket, consultor: e.target.value })}
                                            >
                                                <option value="">Seleccione...</option>
                                                {consultores.map((c, i) => {
                                                    const val = c.id_usuario || c.id_consultor || c.correo || c.nombre || c;
                                                    const label = c.nombre || c.correo || c;
                                                    return <option key={val || i} value={val}>{label}</option>
                                                })}
                                            </select>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label small text-muted text-uppercase fw-bold">Asunto</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Ingresa el asunto del ticket..."
                                                required
                                                value={newTicket.asunto}
                                                onChange={(e) => setNewTicket({ ...newTicket, asunto: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label small text-muted text-uppercase fw-bold">Descripción del Problema</label>
                                            <textarea
                                                className="form-control"
                                                rows="4"
                                                placeholder="Describe detalladamente tu solicitud..."
                                                required
                                                value={newTicket.solicitud_cliente}
                                                onChange={(e) => setNewTicket({ ...newTicket, solicitud_cliente: e.target.value })}
                                            ></textarea>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer border-0">
                                    <button type="button" className="btn btn-light" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>Cancelar</button>
                                    <button type="submit" className="btn btn-warning px-4" disabled={isSubmitting}>
                                        {isSubmitting ? (
                                            <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Enviando...</>
                                        ) : 'Enviar Ticket'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal para Ver Detalles de Ticket */}
            {ticketToView && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header bg-light">
                                <h5 className="modal-title fw-bold text-gold">
                                    Detalle del Ticket #{ticketToView.id_ticket}
                                </h5>
                                <button type="button" className="btn-close" onClick={() => setTicketToView(null)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <div className="row g-3">
                                    <div className="col-12">
                                        <label className="form-label small text-muted text-uppercase fw-bold">Razón Social</label>
                                        <input type="text" className="form-control bg-light" value={getRazonSocialName(ticketToView.id_razon_social || ticketToView.razon_social || 'No asignada')} readOnly />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small text-muted text-uppercase fw-bold">Área Destino</label>
                                        <input type="text" className="form-control bg-light" value={getAreaName(ticketToView.id_area)} readOnly />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small text-muted text-uppercase fw-bold">Consultor Asignado</label>
                                        <input type="text" className="form-control bg-light" value={ticketToView.consultor || 'Sin asignar'} readOnly />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small text-muted text-uppercase fw-bold">Estatus</label>
                                        <input type="text" className="form-control bg-light" value={ticketToView.estatus} readOnly />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small text-muted text-uppercase fw-bold">Fecha de Inserción</label>
                                        <input type="text" className="form-control bg-light" value={ticketToView.fecha_hora_insercion ? new Date(ticketToView.fecha_hora_insercion).toLocaleString('es-MX') : 'N/A'} readOnly />
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label small text-muted text-uppercase fw-bold">Asunto / Título</label>
                                        <input type="text" className="form-control bg-light" value={ticketToView.asunto || 'Sin asunto'} readOnly />
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label small text-muted text-uppercase fw-bold">Solicitud del Cliente</label>
                                        <textarea className="form-control bg-light" rows="4" value={ticketToView.solicitud_cliente} readOnly></textarea>
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label small text-muted text-uppercase fw-bold">Respuesta del Consultor</label>
                                        <textarea className="form-control bg-light" rows="4" value={ticketToView.respuesta_consultor || ticketToView.respuesta || 'El consultor aún no ha respondido.'} readOnly></textarea>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer border-0">
                                <button type="button" className="btn btn-secondary px-4" onClick={() => CerrarModalTicketVista(ticketToView)}>Cerrar</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal para Encuesta de Satisfacción */}
            {showModal && surveyTicketId && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content border-0 shadow-lg p-2" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
                            <EncuestaSatisfaccion
                                id_ticket={surveyTicketId}
                                onClose={() => {
                                    setShowModal(false);
                                    setSurveyTicketId(null);
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MesaDeAyuda;