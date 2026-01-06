/**
 * CLOUD FUNCTIONS PARA SERVICIO TÉCNICO
 * 
 * Funciones opcionales pero recomendadas para producción:
 * 1. getOrderByToken - Lectura segura de órdenes por token público
 * 2. generateSignedUrls - URLs firmadas para fotos en Storage
 * 3. onOrderCreated - Trigger para enviar notificaciones
 * 4. onOrderUpdated - Trigger para actualizar índices de búsqueda
 */

const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

const db = admin.firestore();
const storage = admin.storage();

/**
 * FUNCIÓN 1: Obtener orden por token público
 * 
 * Esta función permite la lectura segura de órdenes mediante token
 * sin exponer directamente Firestore al cliente público.
 * 
 * Endpoint: https://your-project.cloudfunctions.net/getOrderByToken
 * Método: POST
 * Body: { token: "public_token_here" }
 * 
 * VENTAJAS:
 * - No expone la estructura de Firestore
 * - Permite validación y rate limiting
 * - Logs de accesos
 */
exports.getOrderByToken = functions.https.onCall(async (data, context) => {
  try {
    const { token } = data;

    // Validar token
    if (!token || typeof token !== 'string' || token.length < 32) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Token inválido'
      );
    }

    // Buscar orden por token
    const ordersRef = db.collection('orders');
    const snapshot = await ordersRef
      .where('token_publico', '==', token)
      .limit(1)
      .get();

    if (snapshot.empty) {
      throw new functions.https.HttpsError(
        'not-found',
        'Orden no encontrada'
      );
    }

    const orderDoc = snapshot.docs[0];
    const orderData = orderDoc.data();

    // Obtener historial
    const historyRef = db
      .collection('orders')
      .doc(orderDoc.id)
      .collection('history');
    const historySnapshot = await historyRef
      .orderBy('timestamp', 'asc')
      .get();

    const history = historySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Log de acceso (opcional)
    await db.collection('access_logs').add({
      token: token,
      orderId: orderDoc.id,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      ip: context.rawRequest?.ip || 'unknown',
    });

    // Retornar datos
    return {
      order: {
        id: orderDoc.id,
        ...orderData,
        // No retornar el token por seguridad
        token_publico: undefined,
      },
      history: history,
    };

  } catch (error) {
    console.error('Error en getOrderByToken:', error);
    
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    
    throw new functions.https.HttpsError(
      'internal',
      'Error interno del servidor'
    );
  }
});

/**
 * FUNCIÓN 2: Generar URLs firmadas para fotos
 * 
 * Genera URLs temporales firmadas para acceder a fotos en Storage
 * sin hacer el bucket público.
 * 
 * Endpoint: https://your-project.cloudfunctions.net/getSignedUrls
 * Método: POST
 * Body: { token: "public_token", orderId: "order_id" }
 */
exports.getSignedUrls = functions.https.onCall(async (data, context) => {
  try {
    const { token, orderId } = data;

    // Validar parámetros
    if (!token || !orderId) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Token y orderId son requeridos'
      );
    }

    // Verificar que el token corresponde a la orden
    const orderRef = db.collection('orders').doc(orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Orden no encontrada');
    }

    const orderData = orderDoc.data();
    if (orderData.token_publico !== token) {
      throw new functions.https.HttpsError(
        'permission-denied',
        'Token inválido para esta orden'
      );
    }

    // Generar URLs firmadas para las fotos
    const bucket = storage.bucket();
    const signedUrls = [];

    // Fotos de la orden
    if (orderData.photos && Array.isArray(orderData.photos)) {
      for (const photoUrl of orderData.photos) {
        try {
          // Extraer path del storage desde la URL
          const path = decodeURIComponent(
            photoUrl.split('/o/')[1].split('?')[0]
          );
          const file = bucket.file(path);

          // Generar URL firmada válida por 1 hora
          const [signedUrl] = await file.getSignedUrl({
            action: 'read',
            expires: Date.now() + 60 * 60 * 1000, // 1 hora
          });

          signedUrls.push({
            original: photoUrl,
            signed: signedUrl,
          });
        } catch (error) {
          console.error('Error generando URL firmada:', error);
        }
      }
    }

    // URLs firmadas para fotos del historial
    const historyRef = orderRef.collection('history');
    const historySnapshot = await historyRef.get();

    for (const historyDoc of historySnapshot.docs) {
      const historyData = historyDoc.data();
      if (historyData.photos && Array.isArray(historyData.photos)) {
        for (const photoUrl of historyData.photos) {
          try {
            const path = decodeURIComponent(
              photoUrl.split('/o/')[1].split('?')[0]
            );
            const file = bucket.file(path);

            const [signedUrl] = await file.getSignedUrl({
              action: 'read',
              expires: Date.now() + 60 * 60 * 1000,
            });

            signedUrls.push({
              original: photoUrl,
              signed: signedUrl,
            });
          } catch (error) {
            console.error('Error generando URL firmada:', error);
          }
        }
      }
    }

    return { urls: signedUrls };

  } catch (error) {
    console.error('Error en getSignedUrls:', error);
    
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    
    throw new functions.https.HttpsError(
      'internal',
      'Error generando URLs firmadas'
    );
  }
});

/**
 * FUNCIÓN 3: Trigger al crear orden
 * 
 * Se ejecuta automáticamente cuando se crea una orden.
 * Útil para:
 * - Enviar email/SMS al cliente
 * - Crear índices de búsqueda
 * - Notificar a técnicos
 */
exports.onOrderCreated = functions.firestore
  .document('orders/{orderId}')
  .onCreate(async (snap, context) => {
    try {
      const order = snap.data();
      const orderId = context.params.orderId;

      console.log(`Nueva orden creada: ${orderId}`);

      // TODO: Enviar notificación al cliente
      // Implementar con SendGrid, Twilio, etc.

      // TODO: Crear entrada en colección de búsqueda
      // Para permitir búsqueda de texto completo

      // Crear índice de búsqueda (ejemplo básico)
      await db.collection('orders_search').doc(orderId).set({
        orderId: orderId,
        cliente_nombre_lower: order.cliente_nombre?.toLowerCase() || '',
        cliente_telefono: order.cliente_telefono || '',
        equipo_tipo_lower: order.equipo_tipo?.toLowerCase() || '',
        created_at: order.created_at,
      });

      return null;
    } catch (error) {
      console.error('Error en onOrderCreated:', error);
      return null;
    }
  });

/**
 * FUNCIÓN 4: Trigger al actualizar orden
 * 
 * Se ejecuta cuando se actualiza el estado de una orden.
 * Útil para notificar al cliente sobre cambios.
 */
exports.onOrderUpdated = functions.firestore
  .document('orders/{orderId}')
  .onUpdate(async (change, context) => {
    try {
      const before = change.before.data();
      const after = change.after.data();
      const orderId = context.params.orderId;

      // Detectar si cambió el estado
      if (before.estado !== after.estado) {
        console.log(`Orden ${orderId} cambió de ${before.estado} a ${after.estado}`);

        // TODO: Enviar notificación al cliente
        // Email/SMS informando del cambio de estado
      }

      // Actualizar índice de búsqueda
      await db.collection('orders_search').doc(orderId).update({
        updated_at: after.updated_at,
      });

      return null;
    } catch (error) {
      console.error('Error en onOrderUpdated:', error);
      return null;
    }
  });

/**
 * FUNCIÓN 5: Limpiar órdenes antiguas (scheduled function)
 * 
 * Se ejecuta periódicamente para archivar órdenes antiguas
 * y optimizar la base de datos.
 * 
 * Requiere plan Blaze de Firebase
 */
exports.cleanupOldOrders = functions.pubsub
  .schedule('every 24 hours')
  .onRun(async (context) => {
    try {
      // Archivar órdenes entregadas con más de 90 días
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

      const oldOrders = await db
        .collection('orders')
        .where('estado', '==', 'entregado')
        .where('updated_at', '<', admin.firestore.Timestamp.fromDate(ninetyDaysAgo))
        .get();

      console.log(`Encontradas ${oldOrders.size} órdenes antiguas para archivar`);

      // Mover a colección de archivo
      const batch = db.batch();
      oldOrders.forEach(doc => {
        batch.set(db.collection('orders_archive').doc(doc.id), doc.data());
        batch.delete(doc.ref);
      });

      await batch.commit();

      return null;
    } catch (error) {
      console.error('Error en cleanupOldOrders:', error);
      return null;
    }
  });

/**
 * INSTRUCCIONES DE DEPLOY:
 * 
 * 1. Instalar Firebase CLI:
 *    npm install -g firebase-tools
 * 
 * 2. Login:
 *    firebase login
 * 
 * 3. Inicializar Functions:
 *    firebase init functions
 * 
 * 4. Copiar este archivo a functions/index.js
 * 
 * 5. Instalar dependencias:
 *    cd functions && npm install
 * 
 * 6. Deploy:
 *    firebase deploy --only functions
 * 
 * 7. Usar en el cliente:
 *    import { httpsCallable } from 'firebase/functions';
 *    const getOrderByToken = httpsCallable(functions, 'getOrderByToken');
 *    const result = await getOrderByToken({ token: 'abc123' });
 */
