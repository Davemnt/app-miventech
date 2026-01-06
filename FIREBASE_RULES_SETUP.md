# 🔒 Reglas de Seguridad de Firebase

## 📋 Índice
1. [Reglas de Firestore](#reglas-de-firestore)
2. [Reglas de Storage](#reglas-de-storage)
3. [Cómo Aplicar las Reglas](#cómo-aplicar-las-reglas)
4. [Explicación Detallada](#explicación-detallada)
5. [Testing de Reglas](#testing-de-reglas)

---

## 🗄️ Reglas de Firestore

Las reglas están en el archivo **firestore.rules**

### Resumen de Permisos

| Colección | Admin | Usuario | Público |
|-----------|-------|---------|---------|
| `users` | ✅ Todo | ✅ Su perfil | ❌ |
| `orders` | ✅ Todo | ❌ | ❌ |
| `orders/{id}/history` | ✅ Todo | ❌ | ❌ |
| `clientes` | ✅ Todo | ❌ | ❌ |
| `configuracion` | ✅ Todo | ✅ Lectura | ❌ |

### Funciones Auxiliares

```javascript
// Verificar autenticación
function isAuthenticated() {
  return request.auth != null;
}

// Verificar si es admin
function isAdmin() {
  return isAuthenticated() && 
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
}
```

### Reglas de `orders` Collection

```javascript
match /orders/{orderId} {
  // Solo admins pueden acceder
  allow read, write: if isAdmin();
  
  // Subcolección history
  match /history/{historyId} {
    // Solo admins pueden crear con validación de campos
    allow create: if isAdmin() && 
                     request.resource.data.keys().hasAll(['timestamp', 'tecnico_nombre', 'nota']);
    allow read, update, delete: if isAdmin();
  }
}
```

### ⚠️ Importante: Acceso Público a Órdenes

Las reglas **NO** permiten acceso público directo a orders. El sistema actual usa:

**Método Actual (Desarrollo):**
- Admin se autentica y lee todas las órdenes
- Filtra por token en el frontend
- ⚠️ No es seguro ni escalable para producción

**Solución Recomendada (Producción):**

Crear Cloud Function para acceso público seguro:

```javascript
// functions/getOrderByToken.js
exports.getOrderByToken = functions.https.onCall(async (data, context) => {
  const { token } = data;
  
  if (!token || token.length < 32) {
    throw new functions.https.HttpsError('invalid-argument', 'Token inválido');
  }
  
  const ordersRef = admin.firestore().collection('orders');
  const snapshot = await ordersRef.where('token_publico', '==', token).limit(1).get();
  
  if (snapshot.empty) {
    throw new functions.https.HttpsError('not-found', 'Orden no encontrada');
  }
  
  const order = snapshot.docs[0];
  const historySnapshot = await order.ref.collection('history')
    .orderBy('timestamp', 'asc')
    .get();
  
  return {
    order: order.data(),
    history: historySnapshot.docs.map(doc => doc.data())
  };
});
```

---

## 📦 Reglas de Storage

Las reglas están en el archivo **storage.rules**

### Resumen de Permisos

| Carpeta | Admin Upload | Admin Delete | Lectura Pública |
|---------|--------------|--------------|-----------------|
| `orders/{orderId}/` | ✅ | ✅ | ✅ |
| `temp/` | ✅ | ✅ | ❌ |

### Validaciones

```javascript
// Solo imágenes
function isImage() {
  return request.resource.contentType.matches('image/.*');
}

// Máximo 10MB
function isValidSize() {
  return request.resource.size < 10 * 1024 * 1024;
}
```

### Reglas de `orders` Storage

```javascript
match /orders/{orderId}/{allPaths=**} {
  // Solo admins pueden subir
  allow create: if isAdmin() && isImage() && isValidSize();
  
  // Lectura pública (para que clientes vean fotos en OrderView)
  allow read: if true;
  
  // Solo admins modifican/eliminan
  allow update, delete: if isAdmin();
}
```

---

## 🚀 Cómo Aplicar las Reglas

### Opción 1: Firebase Console (Recomendado para Testing)

#### Firestore Rules:

1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Selecciona tu proyecto: **fix-tech-4f4c0**
3. Click en **Firestore Database** en el menú lateral
4. Click en la pestaña **Reglas**
5. Copia y pega el contenido de **firestore.rules**
6. Click en **Publicar**

#### Storage Rules:

1. En Firebase Console
2. Click en **Storage** en el menú lateral
3. Click en la pestaña **Reglas**
4. Copia y pega el contenido de **storage.rules**
5. Click en **Publicar**

### Opción 2: Firebase CLI (Recomendado para Producción)

```bash
# Instalar Firebase CLI si no está instalado
npm install -g firebase-tools

# Login
firebase login

# Inicializar (solo primera vez)
firebase init

# Desplegar reglas
firebase deploy --only firestore:rules
firebase deploy --only storage:rules

# O ambas a la vez
firebase deploy --only firestore:rules,storage:rules
```

### Verificar Deployment

Después de aplicar las reglas, verifica en la consola:

```
✅ Firestore Rules
   - users: Solo admin y owner
   - orders: Solo admin
   - orders/{id}/history: Solo admin
   
✅ Storage Rules
   - orders/{orderId}/: Upload admin, read público
   - Validación: Solo imágenes < 10MB
```

---

## 📖 Explicación Detallada

### 1. Colección `users`

**Propósito:** Almacenar información de usuarios con roles

**Estructura:**
```javascript
users/{userId}
  - email: "admin@example.com"
  - role: "admin"
  - created_at: Timestamp
```

**Reglas:**
```javascript
match /users/{userId} {
  // Usuario puede ver su propio perfil
  allow read: if request.auth.uid == userId || isAdmin();
  
  // Solo admins pueden crear/modificar usuarios
  allow create, update, delete: if isAdmin();
}
```

**Uso:**
- Verificación de rol en login
- Protección de rutas admin
- Gestión de permisos

### 2. Colección `orders`

**Propósito:** Almacenar órdenes de servicio

**Estructura:**
```javascript
orders/{orderId}
  - cliente_nombre: "Juan Pérez"
  - cliente_telefono: "+123456789"
  - equipo_tipo: "Laptop"
  - estado: "en_reparacion"
  - token_publico: "a3f2b1c..." (64 chars)
  - created_at: Timestamp
  - photos: ["url1", "url2"]
```

**Reglas:**
```javascript
match /orders/{orderId} {
  // Solo admins tienen acceso completo
  allow read, write: if isAdmin();
}
```

**¿Por qué no hay acceso público?**
- Evita que alguien lea todas las órdenes
- El token debe ser secreto
- Acceso público debe ser mediante Cloud Function

### 3. Subcolección `orders/{id}/history`

**Propósito:** Registro cronológico de cambios

**Estructura:**
```javascript
orders/{orderId}/history/{historyId}
  - timestamp: Timestamp
  - tecnico_nombre: "tecnico@example.com"
  - nota: "Reparación iniciada"
  - estado: "en_reparacion" (opcional)
  - photos: ["url1", "url2"] (opcional)
```

**Reglas:**
```javascript
match /history/{historyId} {
  // Crear solo si tiene campos requeridos
  allow create: if isAdmin() && 
                   request.resource.data.keys().hasAll(['timestamp', 'tecnico_nombre', 'nota']) &&
                   request.resource.data.timestamp == request.time;
  
  // Leer, actualizar, eliminar solo admin
  allow read, update, delete: if isAdmin();
}
```

**Validaciones:**
- ✅ `timestamp` debe ser serverTimestamp (request.time)
- ✅ `tecnico_nombre` obligatorio (string)
- ✅ `nota` obligatoria (string)
- ✅ `estado` y `photos` opcionales

### 4. Storage `orders/{orderId}/`

**Propósito:** Almacenar fotos de órdenes e historial

**Estructura:**
```
orders/
  {orderId}/
    photos/
      1704672000_abc.jpg
      1704672001_def.jpg
    history/
      1704680000/
        1704680001_ghi.jpg
```

**Reglas:**
```javascript
match /orders/{orderId}/{allPaths=**} {
  // Subir: solo admin, solo imágenes, < 10MB
  allow create: if isAdmin() && isImage() && isValidSize();
  
  // Leer: público (para clientes en OrderView)
  allow read: if true;
  
  // Modificar/Eliminar: solo admin
  allow update, delete: if isAdmin();
}
```

**¿Por qué lectura pública?**
- Los clientes necesitan ver fotos en OrderView
- Las URLs son difíciles de adivinar
- Solo quien tenga el token conoce las URLs

---

## 🧪 Testing de Reglas

### Test Manual en Firebase Console

1. Ve a **Firestore Database** → **Reglas**
2. Click en **Simulador de reglas**
3. Prueba estos casos:

#### Test 1: Admin puede leer orders
```
Ubicación: /orders/test123
Tipo: get
Autenticado: Sí
Usuario: {uid: "adminUserId"}
Firebase.get(/databases/(default)/documents/users/adminUserId): {role: "admin"}
Resultado esperado: ✅ Permitido
```

#### Test 2: Usuario normal NO puede leer orders
```
Ubicación: /orders/test123
Tipo: get
Autenticado: Sí
Usuario: {uid: "normalUserId"}
Firebase.get(/databases/(default)/documents/users/normalUserId): {role: "user"}
Resultado esperado: ❌ Denegado
```

#### Test 3: Admin puede crear history
```
Ubicación: /orders/test123/history/hist456
Tipo: create
Autenticado: Sí
Usuario: {uid: "adminUserId"}
Data: {
  timestamp: request.time,
  tecnico_nombre: "admin@test.com",
  nota: "Test note"
}
Resultado esperado: ✅ Permitido
```

### Test Automático con Emulators

```javascript
// test/firestore.rules.test.js
const firebase = require('@firebase/testing');

describe('Firestore Rules', () => {
  it('Admin puede leer orders', async () => {
    const db = firebase.firestore();
    const admin = db.collection('orders').doc('test');
    await firebase.assertSucceeds(admin.get());
  });
  
  it('Usuario normal NO puede leer orders', async () => {
    const db = firebase.firestore();
    const user = db.collection('orders').doc('test');
    await firebase.assertFails(user.get());
  });
});
```

---

## 🛡️ Mejores Prácticas

### 1. Nunca Expongas Datos Sensibles

❌ **Mal:**
```javascript
// Permitir lectura pública de orders
allow read: if true;
```

✅ **Bien:**
```javascript
// Solo admin puede leer
allow read: if isAdmin();

// Clientes usan Cloud Function
// que valida token antes de retornar datos
```

### 2. Valida Todos los Campos

❌ **Mal:**
```javascript
allow create: if isAdmin();
```

✅ **Bien:**
```javascript
allow create: if isAdmin() && 
                 request.resource.data.keys().hasAll(['timestamp', 'nota']) &&
                 request.resource.data.nota is string &&
                 request.resource.data.timestamp == request.time;
```

### 3. Usa Funciones para Reutilizar Lógica

❌ **Mal:**
```javascript
allow read: if request.auth != null && 
               get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
allow write: if request.auth != null && 
                get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
```

✅ **Bien:**
```javascript
function isAdmin() {
  return request.auth != null && 
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
}

allow read, write: if isAdmin();
```

### 4. Limita el Tamaño de Archivos

❌ **Mal:**
```javascript
allow create: if request.resource.contentType.matches('image/.*');
```

✅ **Bien:**
```javascript
allow create: if request.resource.contentType.matches('image/.*') &&
                 request.resource.size < 10 * 1024 * 1024; // 10MB
```

---

## 🚨 Troubleshooting

### Error: "Missing or insufficient permissions"

**Causa:** Las reglas bloquean la operación

**Solución:**
1. Verifica que el usuario tenga rol de admin en Firestore
2. Revisa que las reglas estén publicadas
3. Verifica la autenticación del usuario

### Error: "PERMISSION_DENIED: Missing or insufficient permissions"

**Causa específica para history:**

```javascript
// ❌ Falta validación de timestamp
allow create: if isAdmin();

// ✅ Con validación correcta
allow create: if isAdmin() && 
                 request.resource.data.timestamp == request.time;
```

### Storage: "Object does not exist"

**Causa:** Intentas leer un archivo sin permisos

**Solución:**
- Verifica que la regla `allow read: if true;` esté en orders/
- Comprueba la URL del archivo
- Usa Firebase Console para ver los archivos

---

## 📊 Monitoreo de Reglas

### Ver Solicitudes Denegadas

1. Firebase Console → **Firestore Database**
2. Pestaña **Uso**
3. Sección **Solicitudes denegadas por reglas de seguridad**

### Alertas

Configura alertas para:
- Alto número de solicitudes denegadas
- Intentos de acceso sospechosos
- Exceso de lecturas (posible ataque)

---

## 🔄 Actualizar Reglas en Producción

```bash
# 1. Prueba en local con emulator
firebase emulators:start

# 2. Ejecuta tests
npm test

# 3. Despliega solo reglas (no código)
firebase deploy --only firestore:rules,storage:rules

# 4. Verifica en consola
# Ve a Firebase Console y confirma cambios
```

---

**Documentación actualizada:** 5 de enero de 2026
