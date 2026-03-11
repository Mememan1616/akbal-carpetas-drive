import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { ApiService } from '../services/ApiService';
import RazonSocialModal from '../components/RazonSocialModal';
import PageHeader from '../components/PageHeader';
const Documents = () => {
  const { razonSocialId } = useParams();

  // --- ESTADOS DE DATOS ---
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [razonSocialInfo, setRazonSocialInfo] = useState(null);
  const [userRazonSocial, setUserRazonSocial] = useState(null);
  const [userAreas, setUserAreas] = useState(['Todos']);

  // --- ESTADOS DE UI (Datatables & Modal) ---
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [sortConfig, setSortConfig] = useState({ key: 'fecha', direction: 'desc' });

  // --- CARGA DE DATOS ---
  useEffect(() => {
    loadInitialData();
  }, [razonSocialId]);

  const loadInitialData = async () => {
    try {
      setLoading(true);

      // 1. Obtener Áreas Dinámicas del usuario (Log: Contabilidad, Fiscal, etc.)
      const catalogs = await ApiService.getCatalogs();
      //console.log('🔍 Respuesta del backend:', catalogs);
      if (catalogs?.areas) {
        setUserAreas(['Todos', ...catalogs.areas.map(a => a.nombre)]);
      }

      // 2. Obtener Documentos
      //const response = await ApiService.getAllDocuments(razonSocialId);


      // 3. Mapeo de información de empresa
      if (razonSocialId) {
        const razonSocialObj = [{
          id_razon_social:razonSocialId
        }]
        console.log('🔍 Respuesta del backend:', catalogs);
        console.log('🔍 Razon social ID recibido', razonSocialId);
        const dynamicMapping = catalogs.razonesSociales.reduce((acc, rs) => {
          // console.log("rs",rs);
          acc[rs.id_razon_social] = {
            nombre: rs.nombre,
            rfc: rs.rfc || 'N/A' // Por si el RFC viene en el catálogo
          };
          console.log("formateado acc", acc);

          return acc;
        }, {});
        const info = dynamicMapping[razonSocialId];

        if (info) {
          setRazonSocialInfo({ id: razonSocialId, ...info });
        } else {
          // Si el ID no existe en el catálogo, ponemos un fallback
          setRazonSocialInfo({ id: razonSocialId, nombre: 'Empresa no encontrada', rfc: 'N/A' });
        }
        const response = await getDocuments(razonSocialObj);
        setDocs(response);
        console.log('Información de la razón social:', razonSocialInfo);
      } else {
        //tomamo todas las razones sociales  y las mandamos a un arreglo
        const razonesSocialesId = [];
        catalogs.razonesSociales.forEach(rs => {
          razonesSocialesId.push(
            { id_razon_social: rs.id_razon_social }
          );
        })
        const response = await getDocuments(razonesSocialesId);
        setDocs(response);
      }


    } catch (error) {
      console.error("Error cargando documentos:", error);
    } finally {
      // Delay artificial para apreciar el Skeleton Loader
      setTimeout(() => setLoading(false), 800);
    }
  };

  const getDocuments = async (razonSocialId) => {
    try {

      // console.log(`Solicitando documentos Todas`);
      const result = await ApiService.getDocuments(razonSocialId);
      console.log('Documentos recibidos:', result);
      let data = [];
      result.forEach(doc => {
        const style = getIconStyle(doc.tipo_documento);
        data.push({
          id: doc.id,
          id_registro:doc.id_registro,
          tabla:doc.tabla,
          servicio: doc.servicio, // Ajusta según qué campo quieras mostrar como "Área"
          area: doc.area,
          subservicio: doc.subservicio,
          razonSocial: doc.razonSocial,
          razonSocialId: doc.razonSocialId || '',
          nombre: doc.nombre, // O el nombre que prefieras
          fecha: doc.fecha,//doc.fecha_hora_insercion.split('T')[0], // Limpiamos la fecha
          tipo: doc.tipo_documento,
          style: style,// Guardamos la URL de Drive
          // originalData: doc // Guardamos todo por si lo necesitas luego
        });
      });

      return data || [];
    } catch (error) {
      console.error('Error en getDocuments:', error);
      throw error;
    }
  };
  const handleView = (fileId) => {
    const viewUrl = `https://drive.google.com/file/d/${fileId}/view`;
    window.open(viewUrl, '_blank');
  };

  // Para forzar la descarga directa del archivo
  

  //obtener estilo de iconos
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
  }
    ;

  // --- LÓGICA DE DATATABLES (Filtrado + Ordenamiento) ---
  const filteredAndSortedDocs = useMemo(() => {
    let result = docs;
    console.log('Filtrando y ordenando documentos... los docs son: ', docs);

    // Filtrado por Categoría (Botones)
    if (selectedCategory !== 'Todos') {
      result = result.filter(doc => doc.area === selectedCategory);
    }
    // Búsqueda Global (Input)
    if (searchTerm) {
      const lowSearch = searchTerm.toLowerCase();
      result = result.filter(doc =>
        doc.nombre.toLowerCase().includes(lowSearch) ||
        doc.area.toLowerCase().includes(lowSearch) ||
        doc.servicio.toLowerCase().includes(lowSearch)
      );
    }

    // Ordenamiento Dinámico
    return [...result].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      if (sortConfig.key === 'fecha') { aVal = new Date(aVal); bVal = new Date(bVal); }
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [docs, selectedCategory, searchTerm, sortConfig]);

  // --- PAGINACIÓN ---
  const totalItems = filteredAndSortedDocs.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const currentDocs = filteredAndSortedDocs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // --- HANDLERS ---
  const requestSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  /*const handleDelete = (fileId,registro) => {
    Swal.fire({
      title: '¿Eliminar documento?',
      text: "No podrás recuperar este archivo.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Sí, borrar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        // setDocs(docs.filter(d => d.id !== id));
        const response = ApiService.deleteDocument(fileId,registro);
        console.log('Respuesta de la eliminación:', response);
        Swal.fire(response);
      }
    });
  };*/

  return (
    <div className="view-section">
      {/* Breadcrumb y Cabecera */}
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
        {/* Áreas Dinámicas (Botones) */}
        <div className="mb-4">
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

        {/* Barra de Herramientas Datatables */}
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
            <button className="btn btn-sm btn-dark" onClick={loadInitialData} title="Refrescar"><i className="bi bi-arrow-clockwise"></i></button>
          </div>
        </div>

        {/* Tabla con Ordenamiento y Skeletons */}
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
                    <td className="ps-3"><span className="badge bg-secondary bg-opacity-10 text-reset border px-3 py-2">{doc.area}</span></td>
                    <td className="text-secondary small">{doc.servicio}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className={`doc-icon-box ${doc.style.bg} me-3`}><i className={`bi ${doc.style.icon}`}></i></div>
                        <div className="fw-medium text-truncate" style={{ maxWidth: '220px' }} title={doc.nombre}>{doc.nombre}</div>
                      </div>
                    </td>
                    <td className="text-secondary small"><i className="bi bi-calendar3 me-2"></i>  <span className="badge bg-light text-dark border ms-2" style={{ fontSize: '0.65rem' }}>
                                            {new Date(doc.fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short',year: 'numeric' })}
                                        </span></td>
                    <td className="text-center">
                      <div className="d-flex gap-1 justify-content-center">

                        <button className="btn btn-sm btn-light" title="Descargar" onClick={() => handleView(doc.id)}><i className="bi bi-download"></i></button>
                        {/*<button className="btn btn-sm btn-light text-danger" onClick={() => handleDelete(doc)}><i className="bi bi-trash"></i></button>*/}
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

        {/* Paginación Avanzada y Truncada */}
        {!loading && totalPages > 1 && (
          <div className="d-flex flex-wrap justify-content-between align-items-center mt-4 pt-3 border-top gap-3">
            <div className="text-muted small">
              Mostrando {Math.min(currentDocs.length, totalItems)} de {totalItems} recursos
            </div>

            <nav>
              <ul className="pagination pagination-sm mb-0 shadow-none">
                {/* Ir al inicio */}
                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>
                    <i className="bi bi-chevron-double-left"></i>
                  </button>
                </li>

                {/* Anterior */}
                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1}>
                    <i className="bi bi-chevron-left"></i>
                  </button>
                </li>

                {/* Lógica de Números Truncados */}
                {[...Array(totalPages)].map((_, i) => {
                  const pageNum = i + 1;
                  // Mostrar: Primera, Última, y 2 alrededor de la actual
                  if (
                    pageNum === 1 ||
                    pageNum === totalPages ||
                    (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                  ) {
                    return (
                      <li key={i} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                        <button
                          className="page-link"
                          onClick={() => setCurrentPage(pageNum)}
                          style={currentPage === pageNum ? {
                            backgroundColor: 'var(--akbal-gold)',
                            borderColor: 'var(--akbal-gold)',
                            color: 'white'
                          } : {}}
                        >
                          {pageNum}
                        </button>
                      </li>
                    );
                  } else if (
                    pageNum === currentPage - 2 ||
                    pageNum === currentPage + 2
                  ) {
                    // Mostrar puntos suspensivos
                    return <li key={i} className="page-item disabled"><span className="page-link">...</span></li>;
                  }
                  return null;
                })}

                {/* Siguiente */}
                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === totalPages}>
                    <i className="bi bi-chevron-right"></i>
                  </button>
                </li>

                {/* Ir al final */}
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

      <RazonSocialModal show={showModal} onClose={() => setShowModal(false)} currentRazonSocialId={razonSocialId} />
    </div>
  );
};

export default Documents;