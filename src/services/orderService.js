import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { generateSecureToken } from '../utils/tokenGenerator';

/**
 * SERVICIO PARA GESTIÓN DE ÓRDENES
 * Maneja todas las operaciones CRUD de órdenes de servicio
 */

/**
 * Crea una nueva orden de servicio
 * @param {Object} orderData - Datos de la orden
 * @param {string} orderData.cliente_nombre - Nombre del cliente
 * @param {string} orderData.cliente_telefono - Teléfono del cliente
 * @param {string} orderData.cliente_email - Email del cliente (opcional)
 * @param {string} orderData.equipo_tipo - Tipo de equipo
 * @param {string} orderData.equipo_marca - Marca del equipo
 * @param {string} orderData.equipo_modelo - Modelo del equipo
 * @param {string} orderData.equipo_serie - Serie del equipo (opcional)
 * @param {string} orderData.problema_descripcion - Descripción del problema
 * @param {string} orderData.estado_estetico - Estado estético del equipo
 * @param {Array<string>} orderData.accesorios - Lista de accesorios incluidos
 * @param {Array<string>} orderData.photos - URLs de fotos obligatorias
 * @param {string} orderData.tecnico_nombre - Nombre del técnico que recibe
 * @returns {Promise<Object>} Orden creada con ID y token
 */
export const createOrder = async (orderData) => {
  try {
    // Validar que las fotos sean obligatorias
    if (!orderData.photos || orderData.photos.length === 0) {
      throw new Error('Se requiere al menos una foto para crear la orden');
    }
    
    // Generar token público seguro
    const token_publico = generateSecureToken(32);
    
    // Preparar datos de la orden
    const order = {
      ...orderData,
      token_publico,
      estado: 'recibido', // recibido, en_diagnostico, esperando_repuestos, en_reparacion, reparado, entregado
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
      prioridad: orderData.prioridad || 'normal', // baja, normal, alta, urgente
      costo_estimado: orderData.costo_estimado || null,
      costo_final: null,
      fecha_estimada_entrega: orderData.fecha_estimada_entrega || null,
      notas_internas: orderData.notas_internas || ''
    };
    
    // Crear documento en Firestore
    const docRef = await addDoc(collection(db, 'orders'), order);
    
    // Crear primera entrada en el historial
    await addDoc(collection(db, 'orders', docRef.id, 'history'), {
      timestamp: serverTimestamp(),
      tecnico_nombre: orderData.tecnico_nombre,
      nota: `Orden recibida. ${orderData.problema_descripcion}`,
      estado: 'recibido',
      photos: orderData.photos
    });
    
    return {
      id: docRef.id,
      ...order,
      token_publico
    };
  } catch (error) {
    console.error('Error creando orden:', error);
    throw error;
  }
};

/**
 * Actualiza una orden existente
 * @param {string} orderId - ID de la orden
 * @param {Object} updates - Campos a actualizar
 * @returns {Promise<void>}
 */
export const updateOrder = async (orderId, updates) => {
  try {
    // Prevenir actualización del token_publico
    if (updates.token_publico) {
      delete updates.token_publico;
    }
    
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, {
      ...updates,
      updated_at: serverTimestamp()
    });
  } catch (error) {
    console.error('Error actualizando orden:', error);
    throw error;
  }
};

/**
 * Obtiene una orden por ID (requiere autenticación admin)
 * @param {string} orderId - ID de la orden
 * @returns {Promise<Object>} Datos de la orden
 */
export const getOrderById = async (orderId) => {
  try {
    const orderRef = doc(db, 'orders', orderId);
    const orderSnap = await getDoc(orderRef);
    
    if (!orderSnap.exists()) {
      throw new Error('Orden no encontrada');
    }
    
    return {
      id: orderSnap.id,
      ...orderSnap.data()
    };
  } catch (error) {
    console.error('Error obteniendo orden:', error);
    throw error;
  }
};

/**
 * Obtiene todas las órdenes (requiere autenticación admin)
 * @param {Object} filters - Filtros opcionales
 * @returns {Promise<Array>} Lista de órdenes
 */
export const getAllOrders = async (filters = {}) => {
  try {
    let q = collection(db, 'orders');
    
    // Aplicar filtros si existen
    const constraints = [];
    
    if (filters.estado) {
      constraints.push(where('estado', '==', filters.estado));
    }
    
    if (filters.prioridad) {
      constraints.push(where('prioridad', '==', filters.prioridad));
    }
    
    // Ordenar por fecha de creación descendente
    constraints.push(orderBy('created_at', 'desc'));
    
    if (constraints.length > 0) {
      q = query(q, ...constraints);
    }
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error obteniendo órdenes:', error);
    throw error;
  }
};

/**
 * Elimina una orden
 * @param {string} orderId - ID de la orden
 * @returns {Promise<void>}
 */
export const deleteOrder = async (orderId) => {
  try {
    // Nota: Esto no elimina la subcollection 'history' automáticamente
    // Para producción, usar Cloud Functions para eliminar en cascada
    const orderRef = doc(db, 'orders', orderId);
    await deleteDoc(orderRef);
  } catch (error) {
    console.error('Error eliminando orden:', error);
    throw error;
  }
};

/**
 * Añade una entrada al historial de una orden
 * @param {string} orderId - ID de la orden
 * @param {Object} historyData - Datos del historial
 * @returns {Promise<Object>} Entrada creada
 */
export const addHistoryEntry = async (orderId, historyData) => {
  try {
    const historyRef = collection(db, 'orders', orderId, 'history');
    
    const entry = {
      timestamp: serverTimestamp(),
      tecnico_nombre: historyData.tecnico_nombre,
      nota: historyData.nota,
      estado: historyData.estado || null,
      photos: historyData.photos || []
    };
    
    const docRef = await addDoc(historyRef, entry);
    
    // Actualizar el estado de la orden si se proporciona
    if (historyData.estado) {
      await updateOrder(orderId, { estado: historyData.estado });
    }
    
    return {
      id: docRef.id,
      ...entry
    };
  } catch (error) {
    console.error('Error añadiendo entrada al historial:', error);
    throw error;
  }
};

/**
 * Obtiene el historial de una orden
 * @param {string} orderId - ID de la orden
 * @returns {Promise<Array>} Lista de entradas del historial
 */
export const getOrderHistory = async (orderId) => {
  try {
    const historyRef = collection(db, 'orders', orderId, 'history');
    const q = query(historyRef, orderBy('timestamp', 'asc'));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error obteniendo historial:', error);
    throw error;
  }
};

/**
 * Busca órdenes por cliente (nombre o teléfono)
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Promise<Array>} Órdenes encontradas
 */
export const searchOrders = async (searchTerm) => {
  try {
    // Nota: Firestore no soporta búsqueda de texto completo
    // Para producción, usar Algolia o ElasticSearch
    // Esta es una búsqueda simple por coincidencia exacta
    
    const results = [];
    
    // Buscar por nombre
    const nameQuery = query(
      collection(db, 'orders'),
      where('cliente_nombre', '>=', searchTerm),
      where('cliente_nombre', '<=', searchTerm + '\uf8ff')
    );
    const nameSnapshot = await getDocs(nameQuery);
    results.push(...nameSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    
    // Buscar por teléfono
    const phoneQuery = query(
      collection(db, 'orders'),
      where('cliente_telefono', '==', searchTerm)
    );
    const phoneSnapshot = await getDocs(phoneQuery);
    results.push(...phoneSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    
    // Eliminar duplicados
    const unique = results.filter((item, index, self) =>
      index === self.findIndex(t => t.id === item.id)
    );
    
    return unique;
  } catch (error) {
    console.error('Error buscando órdenes:', error);
    throw error;
  }
};
