# 📝 Guía: Formulario de Creación de Órdenes

## ✅ Funcionalidades Implementadas

### 🔐 Validación de Fotos Obligatorias

El formulario **requiere al menos una foto** para crear una orden. Esta validación se aplica en múltiples capas:

#### 1. **Validación en el Formulario (Frontend)**
```javascript
// En CreateOrderModal.jsx
if (photos.length === 0) {
  newErrors.photos = '⚠️ Se requiere al menos una foto para crear la orden';
}
```

#### 2. **Validación en el Servicio (Backend)**
```javascript
// En orderService.js
if (!orderData.photos || orderData.photos.length === 0) {
  throw new Error('Se requiere al menos una foto para crear la orden');
}
```

#### 3. **Validación en Firestore Rules**
```javascript
// En firestore.rules
allow create: if isAdmin() && 
              request.resource.data.photos is list && 
              request.resource.data.photos.size() > 0;
```

---

## 🔧 Componentes del Sistema

### 📦 **CreateOrderModal.jsx**

Formulario completo con las siguientes secciones:

#### 👤 Información del Cliente
- **Nombre** (obligatorio)
- **Teléfono** (obligatorio)
- **Email** (opcional)

#### 💻 Información del Equipo
- **Tipo de equipo** (obligatorio) - ej: Laptop, PC Desktop, Tablet
- **Marca** (obligatorio) - ej: HP, Dell, Lenovo
- **Modelo** (opcional)
- **Número de serie** (opcional)

#### 🔍 Diagnóstico Inicial
- **Descripción del problema** (obligatorio)
- **Estado estético** (obligatorio) - ej: Excelente, Bueno, Regular, Malo
- **Accesorios incluidos** (opcional) - ej: Cargador, Mouse, Bolsa

#### 📸 Fotos del Equipo
- **Mínimo 1 foto obligatoria**
- Máximo 10MB por foto
- Formatos: JPG, PNG, WEBP, GIF
- Vista previa inmediata
- Posibilidad de eliminar fotos antes de enviar

#### 📋 Información Adicional
- **Prioridad**: Baja, Normal, Alta, Urgente
- **Costo estimado** (opcional)
- **Fecha estimada de entrega** (opcional)
- **Notas internas** (opcional)

---

## 🔐 Token Público Seguro

### Generación del Token

```javascript
// En tokenGenerator.js
export const generateSecureToken = (length = 32) => {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};
```

**Características:**
- ✅ 32 bytes de entropía (64 caracteres hexadecimales)
- ✅ Usa Web Crypto API (`crypto.getRandomValues`)
- ✅ Criptográficamente seguro
- ✅ Único e impredecible
- ✅ Inmutable después de creación

**Ejemplo de token generado:**
```
3f8b2e9a1c5d7f4e6b8a2c9d1f3e5a7b4c6d8e1a3b5c7d9e2f4a6b8c1d3e5f7a9
```

---

## 📤 Flujo de Creación de Orden

```
1. Usuario completa formulario
   ↓
2. Validación frontend (campos obligatorios + fotos)
   ├─ ❌ Faltan campos → Mostrar errores
   └─ ✅ Todo OK → Continuar
   ↓
3. Subir fotos a Firebase Storage
   └─ Ruta: orders/{tempOrderId}/photos/{timestamp_random}.ext
   └─ Progress bar actualizado en tiempo real
   ↓
4. Generar token público seguro (32 bytes)
   ↓
5. Guardar orden en Firestore
   └─ Colección: orders
   └─ Datos: formulario + photos URLs + token_publico
   ↓
6. Crear entrada inicial en historial
   └─ Subcolección: orders/{orderId}/history
   └─ Datos: timestamp, técnico, nota, estado, fotos
   ↓
7. Notificar éxito y retornar orden
```

---

## 💾 Estructura de Datos en Firestore

### Documento de Orden
```javascript
orders/{orderId}/
{
  // Información del cliente
  cliente_nombre: "Juan Pérez",
  cliente_telefono: "+1234567890",
  cliente_email: "juan@example.com",
  
  // Información del equipo
  equipo_tipo: "Laptop",
  equipo_marca: "Dell",
  equipo_modelo: "XPS 13",
  equipo_serie: "ABC123456",
  
  // Diagnóstico
  problema_descripcion: "No enciende, pantalla negra",
  estado_estetico: "Bueno",
  accesorios: ["Cargador", "Mouse"],
  
  // Fotos OBLIGATORIAS
  photos: [
    "https://storage.googleapis.com/.../photo1.jpg",
    "https://storage.googleapis.com/.../photo2.jpg"
  ],
  
  // Token público seguro e INMUTABLE
  token_publico: "3f8b2e9a1c5d7f4e6b8a2c9d1f3e5a7b4c6d8e1a3b5c7d9e2f4a6b8c1d3e5f7a9",
  
  // Estado y seguimiento
  estado: "recibido",
  prioridad: "normal",
  
  // Costos
  costo_estimado: 150.00,
  costo_final: null,
  
  // Fechas
  fecha_estimada_entrega: "2026-01-15",
  created_at: Timestamp,
  updated_at: Timestamp,
  
  // Técnico
  tecnico_nombre: "admin@example.com",
  notas_internas: "Cliente urgente"
}
```

### Historial de la Orden
```javascript
orders/{orderId}/history/{historyId}/
{
  timestamp: Timestamp,
  tecnico_nombre: "admin@example.com",
  nota: "Orden recibida. No enciende, pantalla negra",
  estado: "recibido",
  photos: [
    "https://storage.googleapis.com/.../photo1.jpg"
  ]
}
```

---

## 🖼️ Gestión de Fotos en Firebase Storage

### Estructura de Carpetas
```
orders/
  {orderId}/
    photos/           ← Fotos iniciales del equipo
      1704672000000_abc123.jpg
      1704672000001_def456.jpg
    history/
      {historyId}/    ← Fotos adicionales del historial
        1704680000000_xyz789.jpg
```

### Validaciones de Fotos

**1. Tipo de archivo:**
```javascript
if (!file.type.startsWith('image/')) {
  throw new Error('El archivo debe ser una imagen');
}
```

**2. Tamaño máximo:**
```javascript
const maxSize = 10 * 1024 * 1024; // 10MB
if (file.size > maxSize) {
  throw new Error('La imagen no puede superar los 10MB');
}
```

**3. Nombre único:**
```javascript
const filename = `${timestamp}_${randomStr}.${extension}`;
// Ejemplo: 1704672000000_abc123.jpg
```

---

## 🎯 Uso del Formulario

### En el Dashboard

```jsx
import CreateOrderModal from './components/CreateOrderModal';

function Dashboard() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  const handleOrderCreated = (newOrder) => {
    console.log('Nueva orden creada:', newOrder);
    setShowCreateModal(false);
    // Actualizar lista de órdenes
  };
  
  return (
    <div>
      <button onClick={() => setShowCreateModal(true)}>
        Nueva Orden
      </button>
      
      {showCreateModal && (
        <CreateOrderModal
          onClose={() => setShowCreateModal(false)}
          onOrderCreated={handleOrderCreated}
        />
      )}
    </div>
  );
}
```

---

## ⚠️ Validaciones Implementadas

### Campos Obligatorios
- ✅ Nombre del cliente
- ✅ Teléfono del cliente
- ✅ Tipo de equipo
- ✅ Descripción del problema
- ✅ Estado estético
- ✅ **Al menos 1 foto**

### Validaciones de Fotos
- ✅ Mínimo 1 foto
- ✅ Máximo 10MB por foto
- ✅ Solo imágenes (JPEG, PNG, WEBP, GIF)
- ✅ Nombres únicos para evitar sobrescritura

### Validaciones de Datos
- ✅ Teléfono con formato válido
- ✅ Email con formato válido (si se proporciona)
- ✅ Costo estimado como número (si se proporciona)
- ✅ Fecha en formato válido (si se proporciona)

---

## 🔒 Seguridad

### Firebase Storage Rules
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /orders/{orderId}/{folder}/{filename} {
      // Solo admin puede subir
      allow create: if request.auth != null && 
                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' &&
                       request.resource.contentType.matches('image/.*') &&
                       request.resource.size < 10 * 1024 * 1024;
      
      // Lectura pública para MVP (cambiar en producción)
      allow read: if true;
    }
  }
}
```

### Firestore Rules
```javascript
match /orders/{orderId} {
  // Solo admin puede crear órdenes con fotos
  allow create: if isAdmin() && 
                   request.resource.data.photos is list && 
                   request.resource.data.photos.size() > 0 &&
                   request.resource.data.token_publico.size() >= 32;
  
  // Solo admin puede actualizar (sin cambiar token)
  allow update: if isAdmin() && 
                   !request.resource.data.diff(resource.data).affectedKeys().hasAny(['token_publico']);
  
  // Lectura pública por token
  allow read: if request.auth != null || 
                 resource.data.token_publico == request.query.token;
}
```

---

## 🐛 Manejo de Errores

### Errores Comunes y Soluciones

**❌ "Se requiere al menos una foto"**
- **Causa**: Intentar enviar formulario sin fotos
- **Solución**: Agregar al menos una foto del equipo

**❌ "La imagen no puede superar los 10MB"**
- **Causa**: Foto demasiado grande
- **Solución**: Comprimir o redimensionar la imagen

**❌ "El archivo debe ser una imagen"**
- **Causa**: Intentar subir archivo no-imagen (PDF, DOC, etc.)
- **Solución**: Solo seleccionar archivos JPG, PNG, WEBP, GIF

**❌ "Error subiendo fotos"**
- **Causa**: Problemas de red o permisos de Storage
- **Solución**: Verificar conexión y reglas de Storage

---

## 📊 Progreso de Subida

El formulario muestra una barra de progreso durante la subida de fotos:

```
Subiendo fotos... [████████████░░░░] 75%
```

- Se actualiza en tiempo real
- Muestra porcentaje exacto
- Deshabilita el botón durante la subida
- Muestra mensaje de éxito al completar

---

## 🎨 Experiencia de Usuario

### Estados del Formulario

1. **Normal**: Todos los campos editables
2. **Validación**: Errores en rojo bajo campos inválidos
3. **Subiendo**: Progress bar visible, botón deshabilitado
4. **Éxito**: Alert de confirmación, cierre automático
5. **Error**: Alert con mensaje específico del error

### Vista Previa de Fotos

- Grid responsive con previews
- Botón "×" para eliminar foto
- Indicador de cantidad: "3 fotos seleccionadas"
- Orden visual igual al orden de selección

---

## 🚀 Próximos Pasos

Una vez creada la orden:
1. ✅ Se genera un token público único
2. ✅ Se crea un código QR con el token
3. ✅ Se puede imprimir ticket para el cliente
4. ✅ El cliente puede ver el estado con el token
5. ✅ Historial automático de cambios

---

**¿Necesitas ayuda?** Revisa los logs de la consola del navegador para más detalles sobre errores.
