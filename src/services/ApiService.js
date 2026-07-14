// src/services/ApiService.js

/**
 * Wrapper para google.script.run
 * Convierte los callbacks de Google en Promesas modernas
 */
const runGoogle = (serverFunction, params) => {
    return new Promise((resolve, reject) => {


        // 1. Detección de entorno local (Desarrollo)
        if (typeof google === 'undefined' || !google.script) {
            console.warn(`[DEV] Llamada simulada a backend: ${serverFunction}`);

            // Simulaciones más realistas para desarrollo
            if (params.action === 'getUserInfo') {
                return resolve({
                    email: "raul@ptree.com.mx",
                    name: "Raul Mendoza",
                    profile: "UC",
                    id_cliente: "ab908b02",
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
                            visto: true
                        },
                        {
                            id_noticia: '3',
                            nombre: 'Noticia Local Demo 1',
                            link: 'https://google.com',
                            imagen: '',
                            fecha: '2025-05-20T12:00:00',
                            visto: true
                        },
                    ]
                });
            }

            if (params.action === 'getDocuments') {
                // Simular respuesta según RS
                return resolve([
                    { id: '1', servicio: 'Contabilidad', subservicio: 'Estados Financieros', nombre: 'Balance_2024.pdf', 
                        fecha_hora_insercion: '2024-12-01', tipo: 'pdf', url: '#', downloadUrl: '#' , anio:"2"},
                    { id: '1', servicio: 'Contabilidad', subservicio: 'Estados Financieros', nombre: 'Prueba.pdf', 
                        fecha_hora_insercion: '2025-12-01', tipo: 'pdf', url: '#', downloadUrl: '#', anio: "1" },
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

            if (params.action === 'getAllAnios') {
                return resolve([
                    { id_anio: '1', anio: '2023' },
                    { id_anio: '2', anio: '2024' },
                    { id_anio: '3', anio: '2025' }
                ]);
            }

            if (params.action === 'getAllTicketsByCliente') {
                return resolve({
                    success: true,
                    data: [
                        {
                            id_ticket: '6a5ff6cf',
                            estatus: 'Abierto',
                            fecha_hora_insercion: '2026-05-08T00:28:07.000Z',
                            id_area: 'Sistemas',
                            consultor: 'Marisol Carreón',
                            activo: true,
                            solicitud_cliente: 'Ayuda esto es una prueba',
                            respuesta: '',
                            usuario_inserto: 'jmesta1@akbalsc.com'
                        },
                        {
                            id_ticket: '7b2ee1af',
                            estatus: 'Cerrado',
                            fecha_hora_insercion: '2026-05-01T10:15:00.000Z',
                            id_area: 'RH',
                            consultor: 'Juan Mesta',
                            activo: false,
                            solicitud_cliente: 'Solicitud de vacaciones',
                            respuesta: 'Aprobadas',
                            usuario_inserto: 'user2@akbalsc.com'
                        },
                        {
                            id_ticket: '3c8ff2dd',
                            estatus: 'Abierto',
                            fecha_hora_insercion: '2026-05-10T14:30:00.000Z',
                            id_area: 'Mantenimiento',
                            consultor: 'Roberto Silva',
                            activo: true,
                            solicitud_cliente: 'Fuga de agua en baño oficina 4',
                            respuesta: '',
                            usuario_inserto: 'admin@akbalsc.com'
                        }
                    ]
                });
            }

            if (params.action === 'getConsultores') {
                return resolve({
                    success: true,
                    data: [
                        {
                            fecha_hora_insercion:"2026-04-23T20:57:44.000Z",
                            usuario_modifico:"paola@ptree.com.mx",
                            usuario_inserto:"paola@ptree.com.mx",
                            fotografia:"usuarios_Images/asalcedo1@akbalsc.com.fotografia.185840.png",
                            telefono:4325252.0,
                            id_sucursal:"",
                            id_area:"1de53684, a5824gr , 8dg687d , v58468s , f248g6s , 3frws634 , 2fesa584s , 1de53684",
                            fecha_hora_modificacion:"2026-04-23T20:57:44.000Z",
                            activo:true,
                            id_usuario:"asalcedo1@akbalsc.com",
                            id_cliente:"405328ed , ab908b02 , e84f8ffd , 3373f0b2 , 07ac16a9 , c623d902 , e956dc1b , 0bd73819",
                            nombre:"A. Salcedo",
                            id_razon_social:"eb840895 , 312bd0bc , 9c54ddab , a37a5e0a , f2407ca9 , 93c3654a , b85b0087 , 6b550f51 , c585b86a , e64a3a4f , 0bd390f3 , 89050f63 , 3e49b6bc",
                            perfil:"UA"
                        },
                        {
                            fecha_hora_insercion:"2026-04-23T20:57:44.000Z",
                            usuario_modifico:"paola@ptree.com.mx",
                            usuario_inserto:"paola@ptree.com.mx",
                            fotografia:"usuarios_Images/asalcedo1@akbalsc.com.fotografia.185840.png",
                            telefono:4325252.0,
                            id_sucursal:"",
                            id_area:"1de53684, a5824gr , 8dg687d , v58468s , f248g6s , 3frws634 , 2fesa584s , 1de53684",
                            fecha_hora_modificacion:"2026-04-23T20:57:44.000Z",
                            activo:true,
                            id_usuario:"Juan@akbalsc.com",
                            id_cliente:"0bd73819",
                            nombre:"Juan Mesta",
                            id_razon_social:"eb840895 , 312bd0bc , 9c54ddab , a37a5e0a , f2407ca9 , 93c3654a , b85b0087 , 6b550f51 , c585b86a , e64a3a4f , 0bd390f3 , 89050f63 , 3e49b6bc",
                            perfil:"UA"
                        },
                         {
                            fecha_hora_insercion:"2026-04-23T20:57:44.000Z",
                            usuario_modifico:"paola@ptree.com.mx",
                            usuario_inserto:"paola@ptree.com.mx",
                            fotografia:"usuarios_Images/asalcedo1@akbalsc.com.fotografia.185840.png",
                            telefono:4325252.0,
                            id_sucursal:"",
                            id_area:"3frws634 , 2fesa584s , 1de53684",
                            fecha_hora_modificacion:"2026-04-23T20:57:44.000Z",
                            activo:true,
                            id_usuario:"alex@akbalsc.com",
                            id_cliente:"0bd73819",
                            nombre:"Alex",
                            id_razon_social:"eb840895 , 312bd0bc , 9c54ddab , a37a5e0a , f2407ca9 , 93c3654a , b85b0087 , 6b550f51 , c585b86a , e64a3a4f , 0bd390f3 , 89050f63 , 3e49b6bc",
                            perfil:"UA"
                        }
                    ]
                });
            }

            return reject("Estás en localhost. Haz Build y sube a Apps Script.");
        }

        // 2. Verificar que google.script.run existe
        if (!google.script || !google.script.run) {
            const error = 'google.script.run no está disponible';
            console.error('Error', error);
            reject(new Error(error));
            return;
        }



        // 3. Crear timeout de seguridad (90 segundos)
        const timeout = setTimeout(() => {
            console.error('Timeout: La llamada demasiado segundos');
            reject(new Error('Timeout: El servidor tardó demasiado en responder'));
        }, 500000);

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

            const result = await runGoogle('apiHandler', { action: 'getUserInfo' });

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

            const user = await ApiService.getUserInfo();
            const result = await runGoogle('apiHandler', { action: 'getCatalogs', userEmail: user.email });





            return result;
        } catch (error) {
            console.error('Error en getCatalogs:', error);
            throw error;
        }
    },

    // 2. Carga Dinámica de Servicios
    async getServices(areaId) {
        try {

            const result = await runGoogle('apiHandler', {
                action: 'getServicesByArea',
                areaId: areaId
            });

            return result;
        } catch (error) {
            console.error('Error en getServices:', error);
            throw error;
        }
    },

    // 3. Carga Dinámica de Subservicios
    async getSubservices(serviceId) {
        try {

            const result = await runGoogle('apiHandler', {
                action: 'getSubservicesByService',
                serviceId: serviceId
            });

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
    async getDocuments(razonSocial, tableName) {
        try {

            const result = await runGoogle('apiHandler', {
                action: 'getDocuments',
                razonSocial: razonSocial,
                tableName: tableName
            });
            return result || [];
        } catch (error) {
            console.error('Error en getDocuments:', error);
            throw error;
        }
    },

    async getAllDocuments() {
        try {

            const result = await runGoogle('apiHandler', {
                action: 'getAllDocuments'
            });

            return result || [];
        } catch (error) {
            console.error('Error en getDocuments:', error);
            throw error;
        }
    },

    /**
     * Obtiene los documentos internos del despacho (Políticas, Formatos, etc.)
     */
    async getDespachoDocuments(razonSocial, tableName) {
        try {

            const result = await runGoogle('apiHandler', {
                action: 'getDespachoDocuments',
                razonSocial: razonSocial,
                tableName: tableName
            });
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
    async getRecentDocuments(razonSocial, tableName) {
        try {

            const result = await runGoogle('apiHandler', {
                action: 'getRecentDocuments',
                razonSocial: razonSocial,
                tableName: tableName
            });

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

            const result = await runGoogle('apiHandler', { action: 'markNewsAsViewed', id_noticia });
            return result;
        } catch (error) {
            console.error('Error en markNewsAsViewed:', error);
            // Retornamos estructura de error segura para que el front no explote
            return { success: false, error: error.message };
        }
    },

    async getNoticiasVistas() {
        try {
            const result = await runGoogle('apiHandler', { action: 'getNoticiasVistas' });
            return result;
        } catch (error) {
            console.error('Error en getNoticiasVistas:', error);
            return { success: false, error: error.message };
        }
    },
    // --- CARGA Y ARCHIVOS ---
    async uploadFile(file, metadata) {

        try {
            const base64 = await toBase64(file);
            const payload = {
                action: 'uploadFile',
                fileData: base64,
                fileName: file.name,
                mimeType: file.type,
                email: metadata.email,
                id_cliente: metadata.id_cliente,
                metadata: metadata
            };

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

    async getImageOfClient() {
        try {
            const result = await runGoogle('apiHandler', { action: 'getImageOfClient' });
            return result;
        } catch (error) {
            console.error('Error al obtener contador:', error);
            return 0;
        }
    },

    async getAllAnios() {
        try {

            const result = await runGoogle('apiHandler', { action: 'getAllAnios' });

            return result || [];
        } catch (error) {
            console.error('Error en getAllAnios:', error);
            throw error;
        }
    },
    // --- MESA DE AYUDA ---

    async getAllTicketsByCliente(id_cliente) {
        try {
            console.log("Llamando a getAllTicketsByCliente");
            console.log("Obteniendo tickets para el cliente:", id_cliente);
            const result = await runGoogle('apiHandler', { action: 'getAllTicketsByCliente', id_cliente });

            return result || [];
        } catch (error) {
            console.error('Error en getAllTicketsByCliente:', error);
            throw error;
        }
    },
    async insertTicket(data) {
        try {

            const result = await runGoogle('apiHandler', { action: 'insertTicket', data });

            return result || [];
        } catch (error) {
            console.error('Error en insertTicket:', error);
            throw error;
        }
    },
    async getConsultores() {
        try {
            console.log("Llamando a getConsultores");
            const result = await runGoogle('apiHandler', { action: 'getConsultores' });

            return result || [];
        } catch (error) {
            console.error('Error en getConsultores:', error);
            throw error;
        }
    },
    async insertEncuestaSatisfaccion(data) {
        try {
            console.log("Llamando a insertEncuestaSatisfaccion");
            const result = await runGoogle('apiHandler', { action: 'insertEncuestaSatisfaccion', data });
            return result || [];
        } catch (error) {
            console.error('Error en insertEncuestaSatisfaccion:', error);
            throw error;
        }
    }


};

// Exponer para debug en consola
window.ApiService = ApiService;
window.testGetCatalogs = async () => {

    try {
        const result = await ApiService.getCatalogs();

        return result;
    } catch (error) {
        console.error('Test falló:', error);
        throw error;
    }
};


