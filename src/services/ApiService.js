// src/services/ApiService.js

/**
 * Wrapper para google.script.run
 * Convierte los callbacks de Google en Promesas modernas
 */
const runGoogle = (serverFunction, params) => {
    return new Promise((resolve, reject) => {
        console.log(`Llamando a ${serverFunction} con params:`, params);

        // 1. Detección de entorno local (Desarrollo)
        /*  if (typeof google === 'undefined' || !google.script) {
              console.warn(`[DEV] Llamada simulada a backend: ${serverFunction}`);
  
              // Simulaciones más realistas para desarrollo
              if (params.action === 'getUserInfo') {
                  return resolve({
                      email: "raul@ptree.com.mx",
                      name: "Raul Mendoza",
                      profile: "UC",
                      authorized: true,
                      razones_sociales: ["9c54ddab", "a37a5e0a"]
                  });
              }
  
              if (params.action === 'getNewDespachoCount') {
                  return resolve({ count: 2 }); // Simulamos que hay 2 archivos nuevos
              }
  
              if (params.action === 'getRazonesSocialesDetalle') {
                  // Mapeo exacto según tus logs
                  const db = {
                      "9c54ddab": { id: "9c54ddab", nombre: "Procesos Integrales Diamante", rfc: "PID123456ABC" },
                      "a37a5e0a": { id: "a37a5e0a", nombre: "Procesos Integrales Granate", rfc: "PIG789012DEF" }
                  };
                  return resolve(params.idsRazonesSociales.map(id => db[id]));
              }
  
              // En ApiService.js -> runGoogle (Simulación DEV)
              if (params.action === 'getCatalogs') {
                  return resolve({
                      success: true,
                      razonesSociales: [
                          { id: "9c54ddab", nombre: "Procesos Integrales Diamante" },
                          { id: "a37a5e0a", nombre: "Procesos Integrales Granate" }
                      ],
                      areas: [
                          { id_area: "a5824gr", nombre: "Contabilidad" },
                          { id_area: "8dg687d", nombre: "Fiscal" },
                          { id_area: "v58468s", nombre: "Nóminas" },
                          { id_area: "f248g6s", nombre: "Auditoría" },
                          { id_area: "3frws634", nombre: "Legal" },
                          { id_area: "2fesa584s", nombre: "Administración" },
                          { id_area: "1de53684", nombre: "Finanzas" },
                          { id_area: "25sw3a5", nombre: "Tesorería" }
                      ]
                  });
              }
              
  
              if (params.action === 'getCatalogs') {
                  return resolve({
                      success: true,
                      razonesSociales: [
                          { id_razon_social: '1', nombre: 'Empresa Demo', id_cliente: 'test' }
                      ],
                      areas: [
                          { id_area: '1', nombre: 'Contabilidad', activo: true },
                          { id_area: '2', nombre: 'Fiscal', activo: true }
                      ]
                  });
              }
  
              if (params.action === 'getServicesByArea') {
                  return resolve([
                      { id_servicio: '1', nombre: 'Servicio Demo', id_area: params.areaId, activo: true }
                  ]);
              }
  
              if (params.action === 'getSubservicesByService') {
                  return resolve([
                      { id_subservicio: '1', nombre: 'Subservicio Demo', id_servicio: params.serviceId, activo: true }
                  ]);
              }
  
              if (params.action === 'getNews') {
                  return resolve({
                      success: true,
                      data: [
                          {
                              id_noticia: '1',
                              nombre: 'Noticia Local Demo 1',
                              link: 'https://google.com',
                              imagen: '',
                              fecha: '2025-05-20T12:00:00'
                          },
                          {
                              id_noticia: '2',
                              nombre: 'Noticia Local Demo 2 (Sin Link)',
                              link: '',
                              imagen: '',
                              fecha: '2025-05-18T09:30:00',
                              view: true
                          },
                          {
                              id_noticia: '3',
                              nombre: 'Noticia Local Demo 1',
                              link: 'https://google.com',
                              imagen: '',
                              fecha: '2025-05-20T12:00:00',
                              view: true
                          },
                      ]
                  });
              }
  
              if (params.action === 'getDocuments') {
                  // Simular respuesta según RS
                  return resolve([
                      { id: '1', servicio: 'Contabilidad', subservicio: 'Estados Financieros', nombre: 'Balance_2024.pdf', fecha: '2024-12-01', tipo: 'pdf', url: '#', downloadUrl: '#' }
                  ]);
              }
  
              if (params.action === 'getDespachoDocuments') {
                  return resolve([
                      {
                          id: 'd1',
                          servicio: 'Recursos Humanos',
                          subservicio: 'Políticas',
                          nombre: 'Codigo_Etica_2025.pdf',
                          fecha: '2025-12-22',
                          tipo: 'pdf',
                          url: '#',
                          downloadUrl: '#'
                      },
                      {
                          id: 'd2',
                          servicio: 'Contabilidad',
                          subservicio: 'Formatos',
                          nombre: 'Plantilla_Gastos.xlsx',
                          fecha: '2025-12-20',
                          tipo: 'xlsx',
                          url: '#',
                          downloadUrl: '#'
                      }
                  ]);
              }
  
              if (params.action === 'deleteDocument') {
                  console.log("Simulando borrado de:", params.fileId);
                  return resolve({ success: true, message: "Archivo eliminado (Simulado)" });
              }
  
              return reject("Estás en localhost. Haz Build y sube a Apps Script.");
          }*/

        // 2. Verificar que google.script.run existe
        if (!google.script || !google.script.run) {
            const error = 'google.script.run no está disponible';
            console.error('Error', error);
            reject(new Error(error));
            return;
        }

        console.log('google.script.run disponible, iniciando llamada...');

        // 3. Crear timeout de seguridad (90 segundos)
        const timeout = setTimeout(() => {
            console.error('Timeout: La llamada tardó más de 30 segundos');
            reject(new Error('Timeout: El servidor tardó demasiado en responder'));
        }, 90000);

        // 4. Llamada Real a Google Apps Script
        google.script.run
            .withSuccessHandler((response) => {
                clearTimeout(timeout);


                // VALIDACIÓN CRÍTICA: Verificar si response es null o undefined
                if (response === null) {
                    reject(new Error('El servidor retornó NULL (falta return en apiHandler)'));
                    return;
                }

                if (response === undefined) {
                    reject(new Error('El servidor retornó UNDEFINED (función inexistente o sin return)'));
                    return;
                }

                // Si es string, intentar parsear JSON
                if (typeof response === 'string') {

                    try {
                        const parsed = JSON.parse(response);
                        console.log('JSON parseado exitosamente:', parsed);
                        resolve(parsed);
                        return;
                    } catch (e) {
                        console.warn('Response no es JSON válido, retornando como string');
                        resolve(response);
                        return;
                    }
                }

                // Si es objeto, validar estructura básica
                if (typeof response === 'object') {

                    // Para getCatalogs, verificar estructura esperada
                    if (params.action === 'getCatalogs') {
                        if (!response.razonesSociales || !response.areas) {
                            console.warn('Respuesta de getCatalogs sin estructura esperada');
                            console.warn('Estructura recibida:', Object.keys(response));
                        }
                    }

                    resolve(response);
                    return;
                }

                // Cualquier otro tipo
                console.log('Retornando response tal cual:', response);
                resolve(response);
            })
            .withFailureHandler((error) => {
                clearTimeout(timeout);
                console.error(`Failure en ${serverFunction}:`, error);
                console.error('Error type:', typeof error);
                console.error('Error message:', error.message || error.toString());
                reject(error);
            })
        [serverFunction](params);

        console.log('Esperando respuesta del servidor...');
    });
};

// Helper: Convertir archivo a Base64
const toBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = error => reject(error);
});

export const ApiService = {
    // --- USUARIO ---
    async getUserInfo() {
        try {
            console.log('Solicitando información del usuario...');
            const result = await runGoogle('apiHandler', { action: 'getUserInfo' });
            console.log('Usuario recibido:', result);
            return result;
        } catch (error) {
            console.error('Error en getUserInfo:', error);
            throw error;
        }
    },

    // --- CATÁLOGOS ---

    // 1. Carga Inicial (Razones + Áreas)
    async getCatalogs() {
        try {
            console.log('Solicitando catálogos iniciales...');
            const user = await ApiService.getUserInfo();
            const result = await runGoogle('apiHandler', { action: 'getCatalogs', userEmail: user.email });

            console.log('Catálogos recibidos:', result);
            console.log('Razones sociales:', result?.razonesSociales?.length || 0);
            console.log('Áreas:', result?.areas?.length || 0);

            return result;
        } catch (error) {
            console.error('Error en getCatalogs:', error);
            throw error;
        }
    },

    // 2. Carga Dinámica de Servicios
    async getServices(areaId) {
        try {
            console.log('Solicitando servicios para área:', areaId);
            const result = await runGoogle('apiHandler', {
                action: 'getServicesByArea',
                areaId: areaId
            });
            console.log('Servicios recibidos:', result?.length || 0);
            return result;
        } catch (error) {
            console.error('Error en getServices:', error);
            throw error;
        }
    },

    // 3. Carga Dinámica de Subservicios
    async getSubservices(serviceId) {
        try {
            console.log('Solicitando subservicios para servicio:', serviceId);
            const result = await runGoogle('apiHandler', {
                action: 'getSubservicesByService',
                serviceId: serviceId
            });
            console.log('Subservicios recibidos:', result?.length || 0);
            return result;
        } catch (error) {
            console.error('Error en getSubservices:', error);
            throw error;
        }
    },

    // --- DOCUMENTOS ---

    /**
     * Obtiene documentos de una Razón Social específica o todos los del cliente
     */
    async getDocuments(razonSocial) {
        try {
            console.log(`Solicitando documentos para RS: ${razonSocial || 'Todas'}`);
            const result = await runGoogle('apiHandler', {
                action: 'getDocuments',
                razonSocial: razonSocial
            });
            return result || [];
        } catch (error) {
            console.error('Error en getDocuments:', error);
            throw error;
        }
    },

    async getAllDocuments() {
        try {
            console.log(`Solicitando documentos Todas`);
            const result = await runGoogle('apiHandler', {
                action: 'getAllDocuments'
            });
            console.log('Documentos recibidos:', result?.length || 0);
            return result || [];
        } catch (error) {
            console.error('Error en getDocuments:', error);
            throw error;
        }
    },

    /**
     * Obtiene los documentos internos del despacho (Políticas, Formatos, etc.)
     */
    async getDespachoDocuments(razonSocial) {
        try {
            console.log('Solicitando documentos del despacho...');
            const result = await runGoogle('apiHandler', { action: 'getDespachoDocuments', razonSocial: razonSocial });
            return result || [];
        } catch (error) {
            console.error('Error en getDespachoDocuments:', error);
            throw error;
        }
    },

    /**
     * Obtiene todos los documentos de todos los clientes
     * 
     * @returns {Promise<Array>} Un arreglo de documentos
     */
    async getRecentDocuments(razonSocial) {
        try {
            console.log(`Solicitando documentos Todas`);
            const result = await runGoogle('apiHandler', {
                action: 'getRecentDocuments',
                razonSocial: razonSocial
            });
            console.log('Documentos recibidos:', result?.length || 0);
            return result || [];
        } catch (error) {
            console.error('Error en getDocuments:', error);
            throw error;
        }
    },
    async insertDocumentViewed(id_documento_visto) {
        try {
            const result = await runGoogle('apiHandler', {
                action: 'insertDocumentViewed',
                id_documento_visto: id_documento_visto
            });
            return result;
        } catch (error) {
            console.error('Error en insertDocumentViewed:', error);
            throw error;
        }
    },

    /**
     * Elimina un documento por su ID (de Drive y de la Metadata)
     */
    async deleteDocument(file) {
        try {
            console.log('Solicitando eliminación de documento:', file);
            const result = await runGoogle('apiHandler', {
                action: 'deleteDocument',
                file: file,

            });
            return result;
        } catch (error) {
            console.error('Error en deleteDocument:', error);
            throw error;
        }
    },

    async getNews() {
        try {
            // Enviamos la acción 'getNews' al apiHandler del Backend
            const result = await runGoogle('apiHandler', { action: 'getNews' });
            return result;
        } catch (error) {
            console.error('Error en getNews:', error);
            // Retornamos estructura de error segura para que el front no explote
            return { success: false, error: error.message };
        }
    },

    //---Marcar como vista una noticia---
    async markNewsAsViewed(id_noticia) {
        try {
            // Enviamos laacción 'markNewsAsViewed' al apiHandler del Backend
            console.log('Solicitando marcar noticia como vista:', id_noticia);
            const result = await runGoogle('apiHandler', { action: 'markNewsAsViewed', id_noticia });
            return result;
        } catch (error) {
            console.error('Error en markNewsAsViewed:', error);
            // Retornamos estructura de error segura para que el front no explote
            return { success: false, error: error.message };
        }
    },
    // --- CARGA Y ARCHIVOS ---
    async uploadFile(file, metadata) {
        console.log('Metadata:', metadata);
        try {
            const base64 = await toBase64(file);
            const payload = {
                action: 'uploadFile',
                fileData: base64,
                fileName: file.name,
                mimeType: file.type,
                metadata: metadata

            };
            console.log("payload", payload);
            const result = await runGoogle('apiHandler', payload);
            return result;
        } catch (error) {
            console.error('Error en uploadFile:', error);
            throw error;
        }
    },
    
    async getRazonesSocialesDetalle(idsRazonesSociales) {
        try {

            const result = await runGoogle('apiHandler', {
                action: 'getRazonesSocialesDetalle',
                idsRazonesSociales: idsRazonesSociales
            });

            return result || [];
        } catch (error) {
            console.error('[ApiService] Error en getRazonesSocialesDetalle:', error);
            throw error;
        }
    },

    async getNewDespachoCount() {
        try {
            const result = await runGoogle('apiHandler', { action: 'getNewDespachoCount' });
            return result.count || 0;
        } catch (error) {
            console.error('Error al obtener contador:', error);
            return 0;
        }
    },

    async getNotifications() {
        try {
            const result = await runGoogle('apiHandler', { action: 'getNotifications' });
            return result;
        } catch (error) {
            console.error('Error al obtener contador:', error);
            return 0;
        }
    },
    async getImageOfClient(){
        try {
            const result = await runGoogle('apiHandler', { action: 'getImageOfClient' });
            return result;
        } catch (error) {
            console.error('Error al obtener contador:', error);
            return 0;
        }
    }
    
    
};

// Exponer para debug en consola
window.ApiService = ApiService;
window.testGetCatalogs = async () => {
    console.log('Test manual de getCatalogs...');
    try {
        const result = await ApiService.getCatalogs();
        console.log('Test exitoso:', result);
        return result;
    } catch (error) {
        console.error('Test falló:', error);
        throw error;
    }
};

console.log('ApiService cargado. Puedes probar con: window.testGetCatalogs()');