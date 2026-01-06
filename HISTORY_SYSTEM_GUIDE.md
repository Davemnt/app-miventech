# 📅 Sistema de Historial de Órdenes - Guía Completa

## ✅ Implementación Completa

El sistema de historial permite realizar seguimiento detallado de cada cambio y actualización en las órdenes de servicio mediante una subcolección en Firestore.

---

## 🗂️ Estructura de Firestore

### Colección Principal: `orders`
```
orders/
  {orderId}/
    cliente_nombre: "Juan Pérez"
    estado: "en_reparacion"
    created_at: Timestamp
    ... (otros campos)
```

### Subcolección: `history`
```
orders/
  {orderId}/
    history/
      {historyId}/
        timestamp: Timestamp
        tecnico_nombre: "admin@example.com"
        nota: "Se diagnosticó problema en la pantalla"
        estado: "en_diagnostico" (opcional)
        photos: ["url1", "url2"] (opcional)
```

---

## 📦 Servicios Implementados

### 1. **addHistoryEntry()**

**Ubicación:** [src/services/orderService.js](src/services/orderService.js)

```javascript
export const addHistoryEntry = async (orderId, historyData) => {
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
  
  return { id: docRef.id, ...entry };
};
```

**Parámetros:**
- `orderId` (string): ID de la orden
- `historyData` (object):
  - `tecnico_nombre` (string): Nombre/email del técnico
  - `nota` (string): Descripción del progreso
  - `estado` (string, opcional): Nuevo estado de la orden
  - `photos` (array, opcional): URLs de fotos

**Comportamiento:**
- ✅ Crea entrada en subcolección `history`
- ✅ Actualiza el estado de la orden si se proporciona
- ✅ Usa `serverTimestamp()` para timestamp consistente
- ✅ Permite fotos opcionales

### 2. **getOrderHistory()**

**Ubicación:** [src/services/orderService.js](src/services/orderService.js)

```javascript
export const getOrderHistory = async (orderId) => {
  const historyRef = collection(db, 'orders', orderId, 'history');
  const q = query(historyRef, orderBy('timestamp', 'asc'));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};
```

**Parámetros:**
- `orderId` (string): ID de la orden

**Retorna:**
- Array de entradas ordenadas cronológicamente (más antigua primero)

---

## 🎨 Componente AdminUpdateStatus

### Características

**Ubicación:** [src/components/AdminUpdateStatus.jsx](src/components/AdminUpdateStatus.jsx)

**Funcionalidades:**
- ✅ Formulario completo para agregar actualizaciones
- ✅ Checkbox para cambiar estado opcional
- ✅ Botones visuales para seleccionar estado
- ✅ Campo de nota obligatorio
- ✅ Subida de fotos opcional
- ✅ Vista previa de fotos con eliminación
- ✅ Progress bar durante subida
- ✅ Validación de campos

### Uso del Componente

```jsx
import AdminUpdateStatus from './components/AdminUpdateStatus';

<AdminUpdateStatus
  order={order}
  onHistoryAdded={(updatedOrder) => {
    // Actualizar UI con el nuevo estado
    console.log('Historial actualizado:', updatedOrder);
  }}
  onClose={() => {
    // Cerrar modal
    setShowModal(false);
  }}
/>
```

**Props:**
- `order` (object): Orden completa
- `onHistoryAdded` (function): Callback cuando se agrega entrada
- `onClose` (function): Callback para cerrar el modal

### Estados Disponibles

```javascript
const estadosDisponibles = [
  { value: 'recibido', label: '📥 Recibido', color: '#2196F3' },
  { value: 'en_diagnostico', label: '🔍 En Diagnóstico', color: '#FF9800' },
  { value: 'esperando_repuestos', label: '📦 Esperando Repuestos', color: '#9C27B0' },
  { value: 'en_reparacion', label: '🔧 En Reparación', color: '#FFC107' },
  { value: 'reparado', label: '✅ Reparado', color: '#4CAF50' },
  { value: 'entregado', label: '🎉 Entregado', color: '#607D8B' }
];
```

---

## 📊 Visualización del Historial

### En OrderDetailModal (Admin)

**Timeline Vertical:**
- Entradas ordenadas cronológicamente
- Indicador visual con línea temporal
- Fecha y hora de cada entrada
- Badge del estado (si cambió)
- Nota del técnico
- Fotos en miniatura (si hay)
- Nombre del técnico

### En OrderView (Cliente)

**Timeline Público:**
- Mismo formato pero con estilo público
- Sin información sensible (notas internas)
- Fotos ampliables
- Mobile-first responsive

---

## 🔄 Flujo de Actualización

### Desde el Dashboard Admin

```
1. Admin abre orden (OrderDetailModal)
   ↓
2. Click en "➕ Añadir Progreso"
   ↓
3. Se muestra AdminUpdateStatus
   ↓
4. Admin completa formulario:
   - [Opcional] Marca checkbox "Cambiar estado"
   - [Opcional] Selecciona nuevo estado
   - [Obligatorio] Escribe nota
   - [Opcional] Agrega fotos
   ↓
5. Click en "✅ Agregar Actualización"
   ↓
6. Sistema sube fotos a Storage (si hay)
   ↓
7. Crea entrada en history/{historyId}
   ↓
8. Actualiza estado en orders/{orderId} (si cambió)
   ↓
9. Recarga historial y muestra actualización
   ↓
10. Cliente puede ver cambio en vista pública
```

---

## 📸 Gestión de Fotos en Historial

### Subida de Fotos

```javascript
// En AdminUpdateStatus.jsx
const photoUrls = await uploadMultiplePhotos(
  photos,
  order.id,
  `history/${Date.now()}`,
  (progress) => setUploadProgress(progress)
);
```

**Estructura en Storage:**
```
orders/
  {orderId}/
    photos/              ← Fotos iniciales
      1704672000_abc.jpg
    history/
      1704680000/        ← Carpeta por timestamp
        1704680001_def.jpg
        1704680002_ghi.jpg
```

### Validaciones

- ✅ Solo imágenes (JPEG, PNG, WEBP, GIF)
- ✅ Máximo 10MB por foto
- ✅ Nombres únicos con timestamp
- ✅ Vista previa antes de subir
- ✅ Progress bar durante subida

---

## 🎯 Casos de Uso

### 1. **Diagnóstico Inicial**

```javascript
await addHistoryEntry(orderId, {
  tecnico_nombre: 'tecnico@example.com',
  nota: 'Se realizó diagnóstico completo. Problema: Pantalla rota. Solución: Reemplazo de pantalla.',
  estado: 'en_diagnostico'
});
```

### 2. **Esperando Repuestos**

```javascript
await addHistoryEntry(orderId, {
  tecnico_nombre: 'tecnico@example.com',
  nota: 'Se ordenó pantalla de reemplazo. Tiempo estimado: 3-5 días.',
  estado: 'esperando_repuestos'
});
```

### 3. **En Reparación con Fotos**

```javascript
await addHistoryEntry(orderId, {
  tecnico_nombre: 'tecnico@example.com',
  nota: 'Iniciando reemplazo de pantalla. Equipo desarmado.',
  estado: 'en_reparacion',
  photos: ['url_foto_1.jpg', 'url_foto_2.jpg']
});
```

### 4. **Reparación Completa**

```javascript
await addHistoryEntry(orderId, {
  tecnico_nombre: 'tecnico@example.com',
  nota: 'Pantalla reemplazada exitosamente. Pruebas realizadas. Todo funcionando correctamente.',
  estado: 'reparado',
  photos: ['url_foto_final.jpg']
});
```

### 5. **Actualización Sin Cambio de Estado**

```javascript
await addHistoryEntry(orderId, {
  tecnico_nombre: 'tecnico@example.com',
  nota: 'Se actualizó estimado de tiempo. Llegará repuesto mañana.',
  // Sin campo 'estado' - la orden mantiene su estado actual
});
```

---

## 🔒 Seguridad - Firestore Rules

### Reglas para Subcolección History

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper: Verificar si es admin
    function isAdmin() {
      return request.auth != null && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Orders collection
    match /orders/{orderId} {
      // Admin puede leer y escribir
      allow read, write: if isAdmin();
      
      // Cliente puede leer su orden por token (manejado en rules principales)
      
      // Subcolección history
      match /history/{historyId} {
        // Solo admin puede crear entradas
        allow create: if isAdmin() &&
                         request.resource.data.tecnico_nombre is string &&
                         request.resource.data.nota is string &&
                         request.resource.data.timestamp is timestamp;
        
        // Solo admin puede leer historial completo
        allow read: if isAdmin();
        
        // Cliente puede leer historial si tiene acceso a la orden padre
        // (implementar mediante Cloud Function para mejor seguridad)
      }
    }
  }
}
```

---

## 📱 Vista Pública del Historial

### En OrderView.jsx

El historial se muestra automáticamente en la vista pública:

```javascript
// Cargar historial
const historyRef = collection(db, 'orders', foundOrder.id, 'history');
const historyQuery = query(historyRef, orderBy('timestamp', 'asc'));
const historySnapshot = await getDocs(historyQuery);
const historyData = historySnapshot.docs.map(doc => ({
  id: doc.id,
  ...doc.data()
}));

setHistory(historyData);
```

**Visualización:**
- Timeline cronológico
- Fecha y hora formateada
- Badge de estado con color
- Nota del técnico
- Fotos ampliables
- Nombre del técnico

---

## 🔧 Troubleshooting

### Error: "Permission denied"

**Causa:** Las reglas de Firestore no permiten escribir en la subcolección

**Solución:**
1. Verificar que el usuario tenga rol de admin
2. Revisar reglas de Firestore para `history/{historyId}`
3. Verificar que `request.resource.data` tenga todos los campos requeridos

### Error: "Missing required field"

**Causa:** Faltan campos obligatorios en la entrada del historial

**Solución:**
Verificar que incluyas:
- ✅ `tecnico_nombre` (string)
- ✅ `nota` (string)
- ✅ `timestamp` (serverTimestamp)

### El historial no se actualiza en tiempo real

**Causa:** No hay listener activo

**Solución:**
```javascript
// Opción 1: Recargar manualmente después de agregar
await addHistoryEntry(...);
await loadHistory();

// Opción 2: Usar onSnapshot para tiempo real
const unsubscribe = onSnapshot(historyQuery, (snapshot) => {
  const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  setHistory(data);
});
```

### Las fotos no se muestran en el historial

**Causa:** 
- URLs inválidas
- Problemas de permisos de Storage
- Campo `photos` no es array

**Solución:**
1. Verificar que `photos` sea siempre un array
2. Verificar URLs en Firestore
3. Revisar reglas de Storage para lectura pública

---

## 📊 Estadísticas del Historial (Futuro)

### Métricas Útiles

```javascript
// Tiempo promedio por estado
const getTiempoPromedio = (estado) => {
  // Calcular diferencia entre entradas con ese estado
};

// Número de actualizaciones por orden
const getNumeroActualizaciones = (orderId) => {
  return history.length;
};

// Técnico más activo
const getTecnicoMasActivo = () => {
  // Contar entradas por técnico
};
```

---

## 🚀 Mejoras Futuras

1. **Notificaciones Automáticas**
   - Email/SMS al cliente cuando hay nueva entrada
   - Push notifications en PWA

2. **Edición de Entradas**
   - Permitir editar notas (solo admin)
   - Historial de ediciones

3. **Comentarios del Cliente**
   - Permitir al cliente agregar comentarios
   - Separar comunicación de progreso técnico

4. **Adjuntos Adicionales**
   - PDFs de cotizaciones
   - Documentos de garantía
   - Facturas

5. **Timeline Mejorado**
   - Filtros por técnico
   - Filtros por fecha
   - Búsqueda en notas
   - Export a PDF

6. **Métricas y Analytics**
   - Dashboard de productividad
   - Tiempo promedio por tipo de reparación
   - Análisis de cuellos de botella

---

## 📝 Ejemplo Completo de Flujo

### Crear Orden
```javascript
const newOrder = await createOrder({
  cliente_nombre: 'Juan Pérez',
  cliente_telefono: '+123456789',
  equipo_tipo: 'Laptop',
  problema_descripcion: 'No enciende',
  estado_estetico: 'Bueno',
  tecnico_nombre: 'admin@example.com',
  photos: ['url1.jpg', 'url2.jpg']
});
// Automáticamente crea primera entrada en historial
```

### Agregar Diagnóstico
```javascript
await addHistoryEntry(newOrder.id, {
  tecnico_nombre: 'tecnico@example.com',
  nota: 'Diagnóstico: Fuente de poder defectuosa',
  estado: 'en_diagnostico'
});
```

### Ordenar Repuesto
```javascript
await addHistoryEntry(newOrder.id, {
  tecnico_nombre: 'tecnico@example.com',
  nota: 'Se ordenó nueva fuente de poder. ETA: 3 días',
  estado: 'esperando_repuestos'
});
```

### Iniciar Reparación
```javascript
await addHistoryEntry(newOrder.id, {
  tecnico_nombre: 'tecnico@example.com',
  nota: 'Repuesto recibido. Iniciando reemplazo.',
  estado: 'en_reparacion',
  photos: ['foto_repuesto.jpg']
});
```

### Completar Reparación
```javascript
await addHistoryEntry(newOrder.id, {
  tecnico_nombre: 'tecnico@example.com',
  nota: 'Reparación completa. Equipo probado y funcionando al 100%.',
  estado: 'reparado',
  photos: ['foto_final.jpg']
});
```

### Entregar a Cliente
```javascript
await addHistoryEntry(newOrder.id, {
  tecnico_nombre: 'admin@example.com',
  nota: 'Equipo entregado a cliente. Firma recibida.',
  estado: 'entregado'
});
```

---

**Documentación actualizada:** 5 de enero de 2026
