import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import Swal from 'sweetalert2';
import PageHeader from '../components/PageHeader';
import { ApiService } from '../services/ApiService';

// --- CONSTANTE PARA VALOR POR DEFECTO ---
const DEFAULT_OPTION = {
  value: 'NULL_VALUE',
  label: 'General / No Aplica',
  isDefault: true
};

const Upload = () => {
  // --- ESTADOS ---
  const [pickerLoaded, setPickerLoaded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  // --- ESTADOS DE CATÁLOGOS ---
  const [catalogsLoaded, setCatalogsLoaded] = useState(false);

  // Opciones para los selectores
  const [razonesSociales, setRazonesSociales] = useState([]);
  const [areas, setAreas] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [subservicios, setSubservicios] = useState([]);

  // Valores seleccionados
  const [selectedRazon, setSelectedRazon] = useState(null);
  const [selectedArea, setSelectedArea] = useState(null);
  const [selectedServicio, setSelectedServicio] = useState(null);
  const [selectedSubservicio, setSelectedSubservicio] = useState(null);

  // Estados de carga para selectores dinámicos
  const [loadingServicios, setLoadingServicios] = useState(false);
  const [loadingSubservicios, setLoadingSubservicios] = useState(false);

  // --- CARGA INICIAL DE CATÁLOGOS ---
  useEffect(() => {
    loadInitialCatalogs();
  }, []);

  const loadInitialCatalogs = async () => {
    try {
      console.log('Cargando catálogos iniciales...');
      const data = await ApiService.getCatalogs();
      console.log('🔍 Respuesta del backend:', data);

      if (!data || data.success === false) {
        console.error('Error del backend:', data?.error);
        Swal.fire({
          icon: 'error',
          title: 'Error al cargar datos',
          text: data?.error || 'No se pudieron cargar los catálogos',
          confirmButtonColor: 'var(--akbal-gold)'
        });
        return;
      }

      const razonesOptions = Array.isArray(data.razonesSociales)
        ? data.razonesSociales.map(r => ({
          value: r.id_razon_social,
          label: r.nombre,
          data: r
        }))
        : [];

      const areasOptions = Array.isArray(data.areas)
        ? data.areas.map(a => ({
          value: a.id_area,
          label: a.nombre,
          data: a
        }))
        : [];

      setRazonesSociales(razonesOptions);
      setAreas(areasOptions);
      setCatalogsLoaded(true);

      // --- LOGICA AUTO-SELECT (NIVEL 1 y 2) ---
      if (razonesOptions.length === 1) {
        setSelectedRazon(razonesOptions[0]);
      }

      if (areasOptions.length === 1) {
        // Si solo hay un área, la seleccionamos y cargamos sus servicios inmediatamente
        handleAreaChange(areasOptions[0]);
      } else if (areasOptions.length === 0) {
        Swal.fire({
          icon: 'warning',
          title: 'Sin áreas',
          text: 'No tienes áreas asignadas.',
          confirmButtonColor: 'var(--akbal-gold)'
        });
      }

    } catch (error) {
      console.error('Error cargando catálogos:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error de conexión',
        html: `<p>No se pudo conectar con el servidor.</p>`,
        confirmButtonColor: 'var(--akbal-gold)'
      });
    }
  };

  // --- CARGA DINÁMICA DE SERVICIOS (Cuando se selecciona Área) ---
  const handleAreaChange = async (selectedOption) => {
    setSelectedArea(selectedOption);
    setSelectedServicio(null);
    setSelectedSubservicio(null);
    setServicios([]);
    setSubservicios([]);

    if (!selectedOption) return;

    try {
      setLoadingServicios(true);
      console.log('Cargando servicios para área:', selectedOption.value);

      const data = await ApiService.getServices(selectedOption.value);

      let serviciosOptions = Array.isArray(data)
        ? data.map(s => ({
          value: s.id_servicio || s.id,
          label: s.nombre,
          data: s
        }))
        : [];

      // --- LÓGICA DE DEFECTO ---
      // Si no hay servicios, usamos la opción por defecto
      if (serviciosOptions.length === 0) {
        serviciosOptions = [DEFAULT_OPTION];
      }

      setServicios(serviciosOptions);

      // --- LÓGICA AUTO-SELECT ---
      // Si solo hay 1 opción (real o default), seleccionamos y cargamos el siguiente nivel
      if (serviciosOptions.length === 1) {
        handleServicioChange(serviciosOptions[0]);
      }

    } catch (error) {
      console.error('Error cargando servicios:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los servicios',
        toast: true, position: 'top-end', timer: 3000, showConfirmButton: false
      });
    } finally {
      setLoadingServicios(false);
    }
  };

  // --- CARGA DINÁMICA DE SUBSERVICIOS (Cuando se selecciona Servicio) ---
  const handleServicioChange = async (selectedOption) => {
    setSelectedServicio(selectedOption);
    setSelectedSubservicio(null);
    setSubservicios([]);

    // Si no hay opción o se seleccionó la opción por defecto ("General"),
    // no llamamos a la API, simplemente ponemos "General" en subservicios también.
    if (!selectedOption || selectedOption.value === DEFAULT_OPTION.value) {
      const defaultSub = [DEFAULT_OPTION];
      setSubservicios(defaultSub);
      setSelectedSubservicio(defaultSub[0]);
      return;
    }

    try {
      setLoadingSubservicios(true);
      console.log('Cargando subservicios para servicio:', selectedOption.value);

      const data = await ApiService.getSubservices(selectedOption.value);

      let subserviciosOptions = Array.isArray(data)
        ? data.map(s => ({
          value: s.id_subservicio || s.id,
          label: s.nombre,
          data: s
        }))
        : [];

      // --- LÓGICA DE DEFECTO ---
      if (subserviciosOptions.length === 0) {
        subserviciosOptions = [DEFAULT_OPTION];
      }

      setSubservicios(subserviciosOptions);

      // --- LÓGICA AUTO-SELECT ---
      if (subserviciosOptions.length === 1) {
        setSelectedSubservicio(subserviciosOptions[0]);
      }

    } catch (error) {
      console.error('Error cargando subservicios:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los subservicios',
        toast: true, position: 'top-end', timer: 3000, showConfirmButton: false
      });
    } finally {
      setLoadingSubservicios(false);
    }
  };

  // Estilos personalizados (Tema Dorado)
  const customStyles = {
    control: (base, state) => ({
      ...base,
      borderColor: state.isFocused ? 'var(--akbal-gold)' : '#dee2e6',
      boxShadow: state.isFocused ? '0 0 0 1px var(--akbal-gold)' : null,
      '&:hover': { borderColor: 'var(--akbal-gold)' },
      minHeight: '38px'
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected ? 'var(--akbal-gold)' : state.isFocused ? 'rgba(212, 175, 55, 0.1)' : null,
      color: state.isSelected ? 'white' : 'var(--text-primary)',
      cursor: 'pointer',
      ':active': { backgroundColor: 'var(--akbal-gold)' },
    }),
    placeholder: (base) => ({
      ...base,
      color: '#6c757d'
    }),
    loadingMessage: (base) => ({
      ...base,
      color: 'var(--akbal-gold)'
    })
  };

  // ------------------------------------------------------------------
  // INICIALIZACIÓN DE GOOGLE PICKER
  // ------------------------------------------------------------------
  useEffect(() => {
    if (typeof window.google !== 'undefined' && typeof window.gapi !== 'undefined' && !pickerLoaded) {
      window.gapi.load('picker', () => {
        setPickerLoaded(true);
        console.log("Google Picker API cargada");
      });
    }
  }, [pickerLoaded]);

 

 /* const openDropboxPicker = () => {
    if (!selectedRazon || !selectedArea || !selectedServicio || !selectedSubservicio) {
      Swal.fire({
        icon: 'warning',
        title: 'Faltan datos',
        text: 'Completa todos los campos antes de seleccionar archivos de Drive.',
        confirmButtonColor: 'var(--akbal-gold)'
      });
      return;
    }

    if (!pickerLoaded) {
      Swal.fire({
        icon: 'error',
        title: 'No listo',
        text: 'La API de Google no ha cargado. Refresca la página.'
      });
      return;
    }

    try {
      window.Dropbox.choose({
        // 1. Si el usuario elige un archivo con éxito:
        success: function (files) {
          const archivo = files[0];
          console.log("Archivo elegido:", archivo.name);
          console.log("Enlace de descarga:", archivo.link);

          // Aquí es donde conectamos con Apps Script.
          // Si tu React está alojado dentro de Apps Script, se usa google.script.run
          
        },

        // 2. Si el usuario cancela:
        cancel: function () {
          console.log("El usuario cerró la ventana de Dropbox.");
        },

        // 3. Configuración:
        linkType: "direct", // Nos da un enlace temporal de descarga directa
        multiselect: false  // Solo permite elegir un archivo a la vez
      });

    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'No se pudo abrir el selector de DropBox.', 'error');
    }
  }*/


    // Asegúrate de importar tu ApiService en la parte superior del archivo
// import { ApiService } from 'ruta/a/tu/ApiService';



  // ------------------------------------------------------------------
  // MANEJO DE ARCHIVOS LOCALES (DRAG & DROP)
  // ------------------------------------------------------------------

  //tomamos la lista de archivos subidos y los enviamos
  
  const addNewFiles = (fileList) => {
    //Recorremos todos los registros, preparamos la data de los registros para enviarla
    const newLocalFiles = Array.from(fileList).map(file => ({
      source: 'local',
      file: file,
      name: file.name,
      size: file.size,
      mimeType: file.type
    }));
    setFiles(prev => [...prev, ...newLocalFiles]);
  };

  //Cada vez que añadimos un archivo se detona esta funcion y agrega un registro visual
  //esto permite que el usuario elija varios archivos antes de subirlos
  const handleFileChange = (e) => {
    if (e.target.files) addNewFiles(e.target.files);
  };
//Borra el registro visual del listado de archivos
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (!uploading && e.dataTransfer.files) addNewFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!uploading) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };
//Remueve un archivo de la lista
  const removeFile = (index) => setFiles(prev => prev.filter((_, i) => i !== index));

  // ------------------------------------------------------------------
  // SUBIDA DE ARCHIVOS
  // ------------------------------------------------------------------
  const handleUpload = async () => {
    if (files.length === 0) return;

    if (!selectedRazon || !selectedArea || !selectedServicio || !selectedSubservicio) {
      Swal.fire({
        icon: 'warning',
        title: 'Faltan datos',
        text: 'Por favor completa todos los campos antes de procesar archivos.',
        confirmButtonColor: 'var(--akbal-gold)'
      });
      return;
    }

    setUploading(true);
    setProgress(0);

    let successCount = 0;
    const totalFiles = files.length;

    for (let i = 0; i < totalFiles; i++) {
      const file = files[i];

      // PREPARACIÓN DE METADATA
      // Si el valor seleccionado es el DEFAULT, enviamos null
      const metadata = {
        razonSocial: selectedRazon.label,
        razonSocialId: selectedRazon.value,

        areaServicio: selectedArea.label,
        areaId: selectedArea.value,

        servicio: selectedServicio.value === DEFAULT_OPTION.value ? null : selectedServicio.label,
        servicioId: selectedServicio.value === DEFAULT_OPTION.value ? null : selectedServicio.value,

        subservicio: selectedSubservicio.value === DEFAULT_OPTION.value ? null : selectedSubservicio.label,
        subservicioId: selectedSubservicio.value === DEFAULT_OPTION.value ? null : selectedSubservicio.value
      };
      var ErrorString = "";
      try {
        let result = { success: false };

        if (file.source === 'local') {
          result = await ApiService.uploadFile(file.file, metadata);
        } else if (file.source === 'drive') {
          result = await ApiService.copyDriveFile(file.id, file.name, metadata);
        }

        if (result.success) {
          successCount++;
        } else {
          ErrorString = `Error procesando ${file.name}: ` + result.error;
          console.error(`Error procesando ${file.name}:`, result.error);
        }

      } catch (error) {
        console.error(`Error crítico con ${file.name}:`, error);
      }

      const newProgress = Math.round(((i + 1) / totalFiles) * 100);
      setProgress(newProgress);
    }

    setUploading(false);
    //Creamos la modal que avisa que se subio correctamente
    if (successCount === totalFiles) {
      Swal.fire({
        title: '¡Éxito!',
        text: `Se procesaron ${successCount} documento(s) correctamente.`,
        icon: 'success',
        confirmButtonColor: 'var(--akbal-gold)'
      });
      setFiles([]);
      setProgress(0);
      //Tambien creamos una modal que avisa si hubo algun error
    } else {
      Swal.fire({
        title: 'Atención',
        text: `Se procesaron ${successCount} de ${totalFiles} archivos. ${ErrorString}`,
        icon: 'warning',
        confirmButtonColor: '#d33'
      });
    }
  };

  // Helpers UI
  const getFileIcon = (file) => {
    const name = file.name.toLowerCase();
    if (file.source === 'drive') return 'bi-google text-primary';
    if (name.endsWith('.pdf')) return 'bi-file-earmark-pdf text-danger';
    if (name.endsWith('.xls') || name.endsWith('.xlsx')) return 'bi-file-earmark-excel text-success';
    return 'bi-file-earmark-text text-primary';
  };

  const getFileSize = (file) => {
    if (file.source === 'drive') return 'Fuente: Google Drive';
    if (file.size) return `${(file.size / 1024).toFixed(1)} KB`;
    return 'Pendiente de cálculo';
  };

  // ------------------------------------------------------------------
  // RENDERIZADO
  // ------------------------------------------------------------------
  return (
    <div className="view-section">
      <PageHeader breadcrumbLabel="Carga de documentos" />
      <div className="row">
        <div className="col-lg-10 mx-auto">
          <div className="card-custom">
            <h3 className="card-title">Carga Inteligente de Documentos</h3>

            {/* Selectores Jerárquicos - 4 Niveles */}
            <div className="row mb-4">
              <div className="col-md-6 col-lg-3 mb-3">
                <label className="form-label small fw-bold text-secondary">
                  1. Razón Social
                </label>
                <Select
                  options={razonesSociales}
                  styles={customStyles}
                  placeholder={catalogsLoaded ? "Seleccionar..." : "Cargando..."}
                  onChange={setSelectedRazon}
                  value={selectedRazon}
                  isDisabled={uploading || !catalogsLoaded}
                  isLoading={!catalogsLoaded}
                  noOptionsMessage={() => "No hay razones sociales disponibles"}
                />
              </div>

              <div className="col-md-6 col-lg-3 mb-3">
                {/*Es un desplegable de las areas a las que tiene acceso el usuario */}
                <label className="form-label small fw-bold text-secondary">
                  2. Área de Servicio
                </label>
                <Select
                  options={areas}
                  styles={customStyles}
                  placeholder={catalogsLoaded ? "Seleccionar..." : "Cargando..."}
                  onChange={handleAreaChange}
                  value={selectedArea}
                  isDisabled={uploading || !catalogsLoaded}
                  isLoading={!catalogsLoaded}
                  noOptionsMessage={() => "No hay áreas disponibles"}
                />
              </div>

              <div className="col-md-6 col-lg-3 mb-3">
                <label className="form-label small fw-bold text-secondary">
                  3. Servicio
                </label>
                <Select
                  options={servicios}
                  styles={customStyles}
                  placeholder={selectedArea ? "Seleccionar..." : "Primero selecciona área"}
                  onChange={handleServicioChange}
                  value={selectedServicio}
                  isDisabled={!selectedArea || uploading || loadingServicios}
                  isLoading={loadingServicios}
                  noOptionsMessage={() => selectedArea ? "No hay servicios en esta área" : "Selecciona un área primero"}
                />
              </div>

              <div className="col-md-6 col-lg-3 mb-3">
                <label className="form-label small fw-bold text-secondary">
                  4. Subservicio
                </label>
                <Select
                  options={subservicios}
                  styles={customStyles}
                  placeholder={selectedServicio ? "Seleccionar..." : "Primero selecciona servicio"}
                  onChange={setSelectedSubservicio}
                  value={selectedSubservicio}
                  isDisabled={!selectedServicio || uploading || loadingSubservicios}
                  isLoading={loadingSubservicios}
                  noOptionsMessage={() => selectedServicio ? "No hay subservicios en este servicio" : "Selecciona un servicio primero"}
                />
              </div>
            </div>

            {catalogsLoaded && (
              <div className="alert alert-info alert-dismissible fade show small" role="alert">
                <i className="bi bi-info-circle me-2"></i>
                <strong>Progreso:</strong> {
                  [selectedRazon, selectedArea, selectedServicio, selectedSubservicio]
                    .filter(Boolean).length
                }/4 campos completados
                <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
              </div>
            )}

            <div className="row g-3 mb-4">
              <div className="col-12 col-md-12">
                <div
                  className="upload-zone-small"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => !uploading && document.getElementById('fileInput').click()}
                  style={{
                    cursor: uploading ? 'not-allowed' : 'pointer',
                    borderColor: isDragging ? 'var(--akbal-gold)' : '#D1D5DB',
                    backgroundColor: isDragging ? 'var(--akbal-gold-soft)' : 'var(--bg-white)'
                  }}
                >
                  <i className="bi bi-laptop"></i>
                  <h5 className="m-0 small fw-bold">
                    {isDragging ? '¡Suelta aquí!' : 'Subir desde PC'}
                  </h5>
                  <p className="text-muted small m-0">Arrastrar y soltar</p>
                  <input
                    type="file"
                    id="fileInput"
                    hidden
                    multiple
                    onChange={handleFileChange}
                    disabled={uploading}
                  />
                </div>
              </div>
             

              
            </div>

            <div className="mt-4">
              {/* Muestra los archivos cargados */}
              {files.map((file, index) => (
                <div key={index} className="d-flex align-items-center justify-content-between p-3 mb-2 bg-white border rounded">
                  <div className="d-flex align-items-center">
                    {/* Le asignamos un icono dependiendo del tipo de archivo */}
                    <i className={`bi ${getFileIcon(file)} fs-4 me-3`}></i>
                    <div style={{ overflow: 'hidden' }}>
                      <div className="fw-medium text-truncate" style={{ maxWidth: '300px' }}>
                        {file.name}
                      </div>
                      <small className="text-muted">{getFileSize(file)}</small>
                    </div>
                  </div>
                  {!uploading && (
                    <button
                      onClick={() => removeFile(index)}
                      className="btn btn-sm text-danger"
                    >
                      <i className="bi bi-x-lg"></i>
                    </button>
                  )}
                </div>
              ))}

              {uploading && (
                <div className="mt-3">
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Procesando...</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="progress" style={{ height: '10px' }}>
                    <div
                      className="progress-bar progress-bar-striped progress-bar-animated"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: 'var(--akbal-gold)'
                      }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            <button
              className="btn-gold w-100 mt-4"
              disabled={files.length === 0 || uploading || !selectedRazon || !selectedArea || !selectedServicio || !selectedSubservicio}
              onClick={handleUpload}
              style={{
                opacity: (files.length === 0 || uploading || !selectedRazon || !selectedArea || !selectedServicio || !selectedSubservicio) ? 0.6 : 1
              }}
            >
              {uploading ? (
                <span>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Procesando...
                </span>
              ) : (
                'Procesar Archivos'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>

  );
};

export default Upload;