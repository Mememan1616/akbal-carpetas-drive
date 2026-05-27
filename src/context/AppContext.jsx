import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ApiService } from '../services/ApiService';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(null);
  const [catalogs, setCatalogs] = useState({ razonesSociales: [], areas: [] });
  const [razonesSocialesDetalle, setRazonesSocialesDetalle] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [recentDocuments, setRecentDocuments] = useState(() => {
    const saved = localStorage.getItem('akbal_recent_docs');
    return saved ? JSON.parse(saved) : [];
  });
  const [numberDoc, setNumberDoc] = useState(() => {
    const saved = localStorage.getItem('akbal_unread_count');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [imageCliente, setImageCliente] = useState(null);
  const [news, setNews] = useState([]);
  const newsRef = React.useRef(news);
  useEffect(() => { newsRef.current = news; }, [news]);

  const [cachedDocs, setCachedDocs] = useState({}); // { [key]: docs[] }
  const [cachedDespachoDocs, setCachedDespachoDocs] = useState({}); // { [key]: docs[] }
  const [loadingRecentDocs, setLoadingRecentDocs] = useState(false);
 
  // --- ESTADOS DE SUBIDA (Background) ---
  const [uploadQueue, setUploadQueue] = useState([]); // Arreglo de { id, file, metadata, status, progress }
  const [isUploading, setIsUploading] = useState(false);

  const getIconStyle = useCallback((type) => {
    const cleanType = type ? type.toLowerCase().trim() : 'default';
    const iconConfig = {
      pdf: { icon: 'bi-file-earmark-pdf', bg: 'bg-pdf' },
      docx: { icon: 'bi-file-earmark-word', bg: 'bg-word' },
      doc: { icon: 'bi-file-earmark-word', bg: 'bg-word' },
      xlsx: { icon: 'bi-file-earmark-excel', bg: 'bg-xls' },
      xls: { icon: 'bi-file-earmark-excel', bg: 'bg-xls' },
      csv: { icon: 'bi-file-earmark-excel', bg: 'bg-xls' },
      png: { icon: 'bi-file-earmark-image', bg: 'bg-img' },
      jpg: { icon: 'bi-file-earmark-image', bg: 'bg-img' },
      jpeg: { icon: 'bi-file-earmark-image', bg: 'bg-img' },
      default: { icon: 'bi-file-earmark-text', bg: 'bg-light', color: '#6c757d' }
    };
    const config = iconConfig[cleanType] || iconConfig.default;
    return { icon: config.icon, bg: config.bg, color: config.color };
  }, []);

  const fetchRecentDocuments = useCallback(async (catalogsData) => {
    // Ejecutamos la carga de forma asíncrona y paralela para no bloquear
    const razonesSocialesId = (catalogsData?.razonesSociales || []).map(rs => ({
      id_razon_social: rs.id_razon_social
    }));

    if (razonesSocialesId.length === 0) return;

    const areaToTableMap = {
      'a5824gr': 'documentos_contabilidad',
      '8dg687d': 'documentos_finanzas',
      'v58468s': 'documentos_impuestos',
      'f248g6s': 'documentos_nomina',
      '3frws634': 'documentos_tesoreria',
      '2fesa584s': 'documentos_administracion',
      '1de53684': 'documentos_legal',
      '25sw3a5': 'documentos_proyectos_especiales'
    };

    const tablas = (catalogsData?.areas || [])
      .map(area => {
        const baseTable = areaToTableMap[area.id_area];
        return baseTable ? baseTable.replace('documentos_', 'documentos_ent_akbal_') : null;
      })
      .filter(Boolean);

    if (tablas.length === 0) return;

    setLoadingRecentDocs(true);
    // Ejecutamos todas las peticiones en paralelo para mayor velocidad
    const fetchPromises = tablas.map(async (tabla) => {
      try {
        const response = await ApiService.getRecentDocuments(razonesSocialesId, tabla);
        return Array.isArray(response) ? response.map(doc => ({
          id: doc.id,
          idRegistroReal: doc.idRegistroReal,
          razonSocial: doc.razonSocial,
          area: doc.area,
          nombre: doc.nombre,
          fecha: doc.fecha,
          tipo: doc.tipo_documento,
          style: getIconStyle(doc.tipo_documento),
          visto: doc.visto
        })) : [];
      } catch (err) {
        console.warn(`Error cargando tabla ${tabla}:`, err);
        return [];
      }
    });

    const results = await Promise.all(fetchPromises);
    const allFetchedDocs = results.flat();

    setRecentDocuments(prev => {
      // Solo nos interesan los documentos que NO han sido vistos
      const unreadNewDocs = allFetchedDocs.filter(d => !d.visto);
      
      // Combinamos con los que ya teníamos (que por definición son no vistos, 
      // si no, no estarían en la lista según esta nueva regla)
      const uniqueMap = new Map();
      
      // Agregamos los nuevos primero
      unreadNewDocs.forEach(d => uniqueMap.set(d.id, d));
      
      // Agregamos los viejos que aún no se han visto y no están en la carga nueva
      prev.forEach(d => {
        if (!uniqueMap.has(d.id)) {
          uniqueMap.set(d.id, d);
        }
      });

      const sortedDocs = Array.from(uniqueMap.values())
        .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
        .slice(0, 30);

      const unreadCount = sortedDocs.length; // Todos son no vistos ahora
      setNumberDoc(unreadCount);

      // Guardar en persistencia temporal
      localStorage.setItem('akbal_recent_docs', JSON.stringify(sortedDocs));
      localStorage.setItem('akbal_unread_count', unreadCount.toString());

      return sortedDocs;
    });


    setLoadingRecentDocs(false);


  }, [getIconStyle]);

  const markAsViewed = useCallback(async (docId, idRegistroReal) => {
    try {
      // Si tenemos idRegistroReal, notificamos al servidor
      if (idRegistroReal) {
        await ApiService.insertDocumentViewed(idRegistroReal);
      }

      // Actualizamos estado local
      // Actualizamos estado local: eliminamos el documento de la lista de pendientes
      setRecentDocuments(prev => {
        const updated = prev.filter(doc => 
          doc.id !== docId && doc.idRegistroReal !== idRegistroReal
        );

        // Recalculamos el contador (simplemente el tamaño de la lista restante)
        const unreadCount = updated.length;
        setNumberDoc(unreadCount);

        // Actualizamos persistencia
        localStorage.setItem('akbal_recent_docs', JSON.stringify(updated));
        localStorage.setItem('akbal_unread_count', unreadCount.toString());

        return updated;
      });


    } catch (error) {
      console.error("Error al marcar como visto:", error);
    }
  }, []);

  // AppContext.jsx
  const clearDocsCache = useCallback(() => {
    setCachedDocs({});
  }, []);

  const clearDocsDespacho = useCallback(() => {
    setCachedDespachoDocs({});
  }, []);

  const refreshAllDocs = useCallback(async () => {
    setCachedDocs({});
    setCachedDespachoDocs({});
    // Refrescamos también los documentos recientes (notificaciones)
    if (catalogs && catalogs.razonesSociales.length > 0) {
      await fetchRecentDocuments(catalogs);
    }
  }, [catalogs, fetchRecentDocuments]);


  const getNewsLazy = useCallback(async () => {
    // Si ya tenemos noticias en el estado, las retornamos directamente
    // Usamos el estado actual. Para que sea estable, no dependemos de 'news' en el array
    // pero las funciones de flecha en setNews nos permiten acceder al prev.
    // Sin embargo, para el check inicial, usaremos una técnica de 'state closure' 
    // o simplemente aceptamos que se recree si 'news' cambia, pero controlamos el efecto en el componente.
    
    // Mejor: Usamos una variable local o simplemente confiamos en que el componente 
    // lo llame en un useEffect con dependencias vacías.
    
    if (newsRef.current.length > 0) {
      return newsRef.current;
    }

    try {
      const response = await ApiService.getNews();
      const data = Array.isArray(response) ? response : response?.data || [];
      setNews(data);
      return data;
    } catch (error) {
      console.error("Error al obtener noticias:", error);
      return [];
    }
  }, []); // Dependencias vacías para que sea estable

  const markNewsAsViewed = useCallback(async (newsId) => {
    // 1. Actualización optimista local en el Contexto
    setNews(prev => prev.map(n => n.id_noticia === newsId ? { ...n, visto: true } : n));

    // 2. Persistencia local para respuesta inmediata tras clics
    const localViews = JSON.parse(localStorage.getItem('akbal_local_views') || '[]');
    if (!localViews.includes(newsId)) {
      localStorage.setItem('akbal_local_views', JSON.stringify([...localViews, newsId]));
    }

    // 3. Notificar al backend en segundo plano
    try {
      await ApiService.markNewsAsViewed(newsId);
    } catch (err) {
      console.error("Error al marcar noticia como vista en backend:", err);
    }
  }, []);

  const getDocumentsLazy = async (razonSocialIdList, key, tableName, forceRefresh = false) => {
    // Usamos una llave de caché compuesta para no mezclar tablas
    const cacheKey = tableName ? `${key}_${tableName}` : key;

    if (!forceRefresh && cachedDocs[cacheKey]) return cachedDocs[cacheKey];

    const result = await ApiService.getDocuments(razonSocialIdList, tableName);
    const data = result.map(doc => ({
      id: doc.id,
      id_registro: doc.id_registro,
      tabla: doc.tabla,
      servicio: doc.servicio,
      area: doc.area,
      subservicio: doc.subservicio,
      razonSocial: doc.razonSocial,
      razonSocialId: doc.razonSocialId || '',
      nombre: doc.nombre,
      fecha: doc.fecha,
      tipo: doc.tipo_documento,
      style: getIconStyle(doc.tipo_documento),
      visto: doc.visto // Añadimos la propiedad visto
    }));

    setCachedDocs(prev => ({ ...prev, [cacheKey]: data }));
    return data;
  };

  const getDespachoDocsLazy = async (razonSocialIdList, key, tableName, forceRefresh = false) => {
    const cacheKey = tableName ? `${key}_${tableName}` : key;
    if (!forceRefresh && cachedDespachoDocs[cacheKey]) return cachedDespachoDocs[cacheKey];

    const result = await ApiService.getDespachoDocuments(razonSocialIdList, tableName);
    const data = result.map(doc => ({
      id: doc.id,
      rutaAppsheet: doc.rutaAppsheet,
      servicio: doc.servicio,
      area: doc.area,
      subservicio: doc.subservicio,
      razonSocial: doc.razonSocial,
      razonSocialId: doc.razonSocialId || '',
      nombre: doc.nombre,
      fecha: doc.fecha,
      tipo: doc.tipo_documento,
      style: getIconStyle(doc.tipo_documento),
      idRegistroReal: doc.idRegistroReal,
      visto: doc.visto // Añadimos la propiedad visto
    }));

    setCachedDespachoDocs(prev => ({ ...prev, [cacheKey]: data }));
    return data;
  };
 
  // --- LÓGICA DE SUBIDA EN SEGUNDO PLANO ---
 
  /**
   * Agrega archivos a la cola de subida y comienza el proceso
   */
  const addToUploadQueue = useCallback((files, metadata) => {
    const newItems = Array.from(files).map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      fileName: file.name,
      file,
      metadata,
      status: 'pending',
      progress: 0
    }));
 
    setUploadQueue(prev => [...prev, ...newItems]);
  }, []);
 
  /**
   * Efecto para procesar la cola de subida automáticamente
   */
  useEffect(() => {
    const processQueue = async () => {
      // Si ya estamos subiendo algo o no hay nada en cola, detenerse
      if (isUploading || uploadQueue.length === 0) return;
 
      // Buscar el primer archivo pendiente
      const pendingItem = uploadQueue.find(item => item.status === 'pending');
      if (!pendingItem) return;
 
      setIsUploading(true);
 
      try {
        // Actualizar estado a 'uploading'
        setUploadQueue(prev => prev.map(item =>
          item.id === pendingItem.id ? { ...item, status: 'uploading', progress: 10 } : item
        ));
 

        
        // Llamada al servicio
        const result = await ApiService.uploadFile(pendingItem.file, pendingItem.metadata);
 
        if (result && result.success) {
           // Marcar como completado
           setUploadQueue(prev => prev.map(item =>
            item.id === pendingItem.id ? { ...item, status: 'completed', progress: 100 } : item
          ));


          // Eliminar automáticamente de la cola después de 4 segundos para liberar espacio
          setTimeout(() => {
            setUploadQueue(prev => prev.filter(item => item.id !== pendingItem.id));
          }, 4000);
        } else {
          throw new Error(result?.message || 'Error desconocido en servidor');
        }
 
      } catch (error) {
        console.error(`[BackgroundUpload] Error en ${pendingItem.fileName}:`, error);
        setUploadQueue(prev => prev.map(item =>
          item.id === pendingItem.id ? { ...item, status: 'error', error: error.message } : item
        ));
      } finally {
        setIsUploading(false);
      }
    };
 
    processQueue();
  }, [uploadQueue, isUploading]);
 
  /**
   * Limpia los archivos completados de la cola
   */
  const clearCompletedUploads = useCallback(() => {
    setUploadQueue(prev => prev.filter(item => item.status !== 'completed' && item.status !== 'error'));
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);

      let user;
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        user = {
          name: 'Developer Mode',
          email: 'dev@akbal.local',
          initials: 'DV',
          authorized: true,
          id_cliente: '0bd73819',
          razones_sociales: ["9c54ddab", "a37a5e0a"]
        };
      } else {
        user = await ApiService.getUserInfo();
      }

      setUserInfo(user);

      if (user && user.authorized) {
        setIsAuthorized(true);

        const [catalogsData, clientImage] = await Promise.all([
          ApiService.getCatalogs(),
          ApiService.getImageOfClient()
        ]);

        setCatalogs(catalogsData);
        setImageCliente(clientImage);

        if (user.razones_sociales && user.razones_sociales.length > 0) {
          const detalle = await ApiService.getRazonesSocialesDetalle(user.razones_sociales);
          setRazonesSocialesDetalle(detalle || []);
        }

        // Ya no esperamos a los documentos recientes aquí para no bloquear el inicio
        // fetchRecentDocuments se ejecutará en un useEffect separado con retardo
      } else {
        setIsAuthorized(false);
      }
    } catch (error) {
      console.error("Error al cargar datos iniciales en AppContext:", error);
      setIsAuthorized(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []); // Solo al montar

  // Carga diferida de documentos recientes para no interferir con noticias/dashboard
  useEffect(() => {
    if (isAuthorized && catalogs.razonesSociales.length > 0) {
      const timer = setTimeout(() => {

        fetchRecentDocuments(catalogs);
      }, 2000); // 2 segundos de cortesía para que carguen las noticias
      return () => clearTimeout(timer);
    }
  }, [isAuthorized, catalogs, fetchRecentDocuments]);
  useEffect(() => {
    if (isAuthorized && catalogs.areas.length > 0) {
      const interval = setInterval(() => {

        fetchRecentDocuments(catalogs);
      }, 60000); // 1 minuto

      return () => clearInterval(interval);
    }
  }, [isAuthorized, catalogs, fetchRecentDocuments]);

  return (
    <AppContext.Provider value={{
      userInfo,
      catalogs,
      razonesSocialesDetalle,
      loading,
      isAuthorized,
      recentDocuments,
      numberDoc,
      loadingRecentDocs,
      imageCliente,
      news,
      getNewsLazy,
      getDocumentsLazy,
      getDespachoDocsLazy,
      getIconStyle, // Proporcionamos el helper globalmente
      markAsViewed, // Exponemos la función para marcar como visto
      markNewsAsViewed, // Nueva función para noticias
      refreshData: fetchInitialData,
      setUserInfo,
      setCatalogs,
      clearDocsCache,
      clearDocsDespacho,
      refreshAllDocs,
      fetchRecentDocuments,
      // Subidas en background
      uploadQueue,
      isUploading,
      addToUploadQueue,
      clearCompletedUploads
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp debe usarse dentro de un AppProvider');
  }
  return context;
};
