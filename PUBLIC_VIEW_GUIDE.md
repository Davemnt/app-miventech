# 📱 Vista Pública de Órdenes - Guía Completa

## ✅ Implementación Completa

La vista pública permite a los clientes consultar el estado de sus equipos usando el token único que recibieron al dejar su equipo.

---

## 🌐 Acceso a la Vista Pública

### URL de Acceso
```
https://tu-dominio.com/o/{token_publico}
```

**Ejemplo:**
```
https://servicio-tecnico.com/o/3f8b2e9a1c5d7f4e6b8a2c9d1f3e5a7b...
```

### Métodos de Acceso

1. **Código QR** (Recomendado)
   - El cliente escanea el QR desde su ticket
   - Redirección automática a la URL de consulta

2. **URL Directa**
   - Copia y pega el enlace en el navegador
   - Útil para compartir por WhatsApp, email, etc.

3. **Link desde Email/SMS**
   - Envío automático del enlace al crear la orden
   - Click directo desde el mensaje

---

## 🔍 Consulta por Token en Firestore

### Implementación Actual

```javascript
// En OrderView.jsx
const loadOrderByToken = async () => {
  // 1. Validar formato del token
  if (!token || token.length < 32) {
    setError('Token inválido');
    return;
  }
  
  // 2. Buscar orden por token_publico
  const ordersRef = collection(db, 'orders');
  const snapshot = await getDocs(ordersRef);
  
  let foundOrder = null;
  snapshot.forEach(doc => {
    const data = doc.data();
    if (data.token_publico === token) {
      foundOrder = { id: doc.id, ...data };
    }
  });
  
  // 3. Cargar historial si se encuentra la orden
  if (foundOrder) {
    const historyRef = collection(db, 'orders', foundOrder.id, 'history');
    const historyQuery = query(historyRef, orderBy('timestamp', 'asc'));
    const historySnapshot = await getDocs(historyQuery);
    setHistory(historySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  }
};
```

### ⚠️ Limitación Actual

**Problema:** La consulta actual lee TODOS los documentos de órdenes y filtra en memoria.

**Impacto:**
- ❌ Consume lecturas de Firestore innecesarias
- ❌ No escala bien con muchas órdenes
- ❌ Requiere reglas permisivas de lectura

### ✅ Solución Recomendada para Producción

**Usar Cloud Function:**

```javascript
// functions/index.js
exports.getOrderByToken = functions.https.onCall(async (data, context) => {
  const { token } = data;
  
  // Validar token
  if (!token || token.length < 32) {
    throw new functions.https.HttpsError('invalid-argument', 'Token inválido');
  }
  
  // Consultar orden
  const ordersRef = admin.firestore().collection('orders');
  const snapshot = await ordersRef.where('token_publico', '==', token).limit(1).get();
  
  if (snapshot.empty) {
    throw new functions.https.HttpsError('not-found', 'Orden no encontrada');
  }
  
  const orderDoc = snapshot.docs[0];
  const order = { id: orderDoc.id, ...orderDoc.data() };
  
  // Obtener historial
  const historySnapshot = await orderDoc.ref.collection('history')
    .orderBy('timestamp', 'asc')
    .get();
  
  const history = historySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  
  // Log de acceso (opcional)
  await admin.firestore().collection('access_logs').add({
    token,
    orderId: order.id,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    ip: context.rawRequest.ip
  });
  
  return { order, history };
});
```

**Uso en el frontend:**

```javascript
import { getFunctions, httpsCallable } from 'firebase/functions';

const functions = getFunctions();
const getOrderByToken = httpsCallable(functions, 'getOrderByToken');

const result = await getOrderByToken({ token });
setOrder(result.data.order);
setHistory(result.data.history);
```

---

## 📊 Información Mostrada

### 1. **Estado Actual**
- Icono visual del estado
- Nombre del estado (ej: "En Reparación")
- Barra de progreso con porcentaje
- Código de colores

### 2. **Información del Equipo**
- Tipo de equipo
- Marca
- Modelo (si disponible)
- Número de serie (si disponible)

### 3. **Problema Reportado**
- Descripción completa del problema inicial

### 4. **Galería de Fotos Iniciales**
- Fotos tomadas al recibir el equipo
- Vista en grid responsive
- Click para ampliar
- Contador de fotos

### 5. **Historial de Progreso**
- Timeline visual con marcadores
- Fecha y hora de cada actualización
- Cambios de estado
- Notas del técnico
- Fotos adicionales (si hay)

### 6. **Fecha Estimada de Entrega**
- Fecha en formato grande y visible
- Solo si está definida

### 7. **Información de Costos**
- Costo estimado
- Costo final (si está definido)
- Destacado visual

---

## 🎨 Diseño Mobile-First

### Características del Diseño

**Mobile (< 768px):**
- ✅ Layout de una columna
- ✅ Botones y textos optimizados para táctil
- ✅ Galería de fotos 2-3 columnas
- ✅ Timeline compacto con iconos
- ✅ Header sticky para fácil navegación

**Tablet (768px - 1024px):**
- ✅ Galería de fotos 3-4 columnas
- ✅ Más espaciado entre elementos
- ✅ Textos ligeramente más grandes

**Desktop (> 1024px):**
- ✅ Galería de fotos 4-5 columnas
- ✅ Timeline más espacioso
- ✅ Max-width de 800px centrado

### Animaciones

```css
/* Fade in suave al cargar */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Pulse del icono de estado */
@keyframes pulse-scale {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

/* Spinner de carga */
@keyframes spin {
  to { transform: rotate(360deg); }
}
```

### Colores por Estado

```javascript
const statusColors = {
  recibido: '#2196F3',          // Azul
  en_diagnostico: '#FF9800',     // Naranja
  esperando_repuestos: '#9C27B0', // Púrpura
  en_reparacion: '#FFC107',      // Amarillo
  reparado: '#4CAF50',           // Verde
  entregado: '#607D8B'           // Gris
};
```

---

## 🔒 Seguridad

### Reglas de Firestore para Lectura Pública

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Lectura pública por token (MVP)
    match /orders/{orderId} {
      // Permitir lectura si se proporciona el token correcto
      // NOTA: Esto permite listar todas las órdenes
      // En producción, usar Cloud Function
      allow read: if true;
    }
    
    // Historial de órdenes
    match /orders/{orderId}/history/{historyId} {
      allow read: if true;
    }
  }
}
```

### Mejoras de Seguridad para Producción

1. **Cloud Function con validación**
   - Un solo punto de acceso controlado
   - Validación del token
   - Rate limiting
   - Logs de acceso

2. **Expiración de tokens**
   - Agregar campo `token_expires_at`
   - Invalidar tokens después de entrega + 30 días

3. **Notificaciones de acceso**
   - Email/SMS al admin cuando se consulta una orden
   - Detección de accesos sospechosos

---

## 🌐 Pruebas de la Vista Pública

### 1. Crear Orden de Prueba

```bash
# En el dashboard admin
1. Crear nueva orden
2. Completar datos
3. Agregar fotos
4. Copiar el token generado
```

### 2. Acceder a la Vista Pública

```
http://localhost:3000/o/{token_copiado}
```

### 3. Verificar Elementos

- [ ] Se muestra el estado correcto
- [ ] La barra de progreso refleja el porcentaje
- [ ] Se ven las fotos del equipo
- [ ] El historial muestra la entrada inicial
- [ ] Los colores coinciden con el estado
- [ ] Es responsive en móvil

### 4. Probar Estados de Error

```javascript
// Token inválido
http://localhost:3000/o/token-invalido

// Token muy corto
http://localhost:3000/o/abc123

// Token inexistente
http://localhost:3000/o/aaaabbbbccccddddeeeeffffgggghhhhiiiijjjjkkkkllllmmmmnnnnoooopppp
```

---

## 📱 Compartir Vista Pública

### Métodos Recomendados

**1. Código QR en Ticket**
```javascript
import { generateQRCode } from './utils/qrGenerator';

const qrUrl = `${window.location.origin}/o/${order.token_publico}`;
const qrDataURL = await generateQRCode(qrUrl);

// Imprimir en ticket térmico
```

**2. WhatsApp**
```
¡Hola! Tu equipo está en reparación.

Puedes ver el estado en tiempo real aquí:
https://servicio-tecnico.com/o/3f8b2e...

Guarda este enlace para consultar el progreso.
```

**3. Email**
```html
<h2>Tu equipo está en nuestro servicio técnico</h2>
<p>Haz click en el botón para ver el estado:</p>
<a href="https://servicio-tecnico.com/o/{token}">
  Ver Estado de mi Equipo
</a>
```

**4. SMS**
```
Servicio Técnico: Tu equipo está en reparación.
Ver estado: https://short.link/abc123
```

---

## 🔄 Actualizaciones en Tiempo Real

### Comportamiento Actual

- ❌ **No hay tiempo real** - Requiere recargar página
- ✅ La página muestra datos al momento de cargar

### Mejora Futura: Firebase Realtime

```javascript
// Escuchar cambios en la orden
const orderRef = doc(db, 'orders', orderId);
const unsubscribe = onSnapshot(orderRef, (doc) => {
  if (doc.exists()) {
    setOrder({ id: doc.id, ...doc.data() });
  }
});

// Escuchar cambios en historial
const historyRef = collection(db, 'orders', orderId, 'history');
const historyQuery = query(historyRef, orderBy('timestamp', 'asc'));
const unsubscribeHistory = onSnapshot(historyQuery, (snapshot) => {
  const newHistory = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
  setHistory(newHistory);
});
```

---

## 📊 Analytics (Opcional)

### Tracking de Consultas

```javascript
// Google Analytics
import { logEvent } from 'firebase/analytics';

logEvent(analytics, 'order_viewed', {
  order_id: order.id,
  estado: order.estado,
  dias_desde_creacion: Math.floor(
    (new Date() - order.created_at.toDate()) / (1000 * 60 * 60 * 24)
  )
});
```

### Métricas Útiles

- Número de consultas por orden
- Tiempo promedio entre consultas
- Estados más consultados
- Dispositivos usados (móvil vs desktop)

---

## 🐛 Troubleshooting

### Error: "Orden no encontrada"

**Causas:**
- Token inválido o incorrecto
- Orden eliminada de Firestore
- Problemas de permisos

**Solución:**
1. Verificar que el token sea correcto (64 caracteres hex)
2. Verificar que la orden exista en Firestore
3. Revisar reglas de seguridad

### Error: "Sin conexión a internet"

**Causas:**
- Problemas de red
- Firebase offline

**Solución:**
1. Verificar conexión a internet
2. Recargar la página
3. Verificar estado de Firebase

### Las fotos no cargan

**Causas:**
- URLs inválidas
- Permisos de Storage
- Fotos eliminadas

**Solución:**
1. Verificar URLs en Firestore
2. Revisar reglas de Storage
3. Regenerar URLs si es necesario

---

## 🚀 Mejoras Futuras

1. **PWA (Progressive Web App)**
   - Agregar a pantalla de inicio
   - Funciona offline
   - Notificaciones push

2. **Notificaciones Automáticas**
   - Email al cambiar estado
   - SMS cuando esté listo
   - Push notifications

3. **Chat en Vivo**
   - Consultas directas desde la vista
   - WhatsApp Business integration

4. **Valoraciones**
   - Rating al finalizar servicio
   - Comentarios del cliente

5. **Historial de Servicios**
   - Ver órdenes anteriores del mismo cliente
   - Estadísticas personales

---

**Documentación actualizada:** 5 de enero de 2026
