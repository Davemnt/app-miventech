# 🔐 Configuración de Autenticación Admin - Firebase

Esta guía te ayudará a configurar la autenticación de administrador para el panel de gestión del servicio técnico.

## ✅ Implementación Completada

### Componentes Principales

1. **AuthContext** ([src/context/AuthContext.jsx](src/context/AuthContext.jsx))
   - Gestión centralizada de autenticación
   - Validación de rol de admin durante el login
   - Persistencia de sesión automática

2. **PrivateRoute** ([src/components/PrivateRoute.jsx](src/components/PrivateRoute.jsx))
   - Protección de rutas /admin
   - Validación de rol de administrador
   - Redirección automática a login

3. **Login** ([src/pages/Admin/Login.jsx](src/pages/Admin/Login.jsx))
   - Formulario de inicio de sesión
   - Manejo de errores detallado
   - Redirección automática si ya está autenticado

## 🚀 Configuración Inicial

### Paso 1: Configurar Firebase Authentication

1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Selecciona tu proyecto
3. Ve a **Authentication** en el menú lateral
4. Haz clic en **Get Started**
5. En la pestaña **Sign-in method**, habilita:
   - ✅ **Email/Password**
   - Haz clic en **Habilitar** y guarda

### Paso 2: Crear el Primer Usuario Admin

#### Opción A: Desde Firebase Console (Recomendado)

1. En **Authentication > Users**, haz clic en **Add user**
2. Ingresa:
   - Email: `admin@tuempresa.com`
   - Password: Una contraseña segura (mínimo 6 caracteres)
3. Haz clic en **Add user**
4. **Copia el UID del usuario** (lo necesitarás en el siguiente paso)

#### Opción B: Desde el código (registro manual)

```javascript
// Crear usuario programáticamente (solo para setup inicial)
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from './firebase/config';

const crearAdmin = async () => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth, 
      'admin@tuempresa.com', 
      'tuPasswordSegura123'
    );
    console.log('Usuario creado con UID:', userCredential.user.uid);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### Paso 3: Configurar Firestore

1. Ve a **Firestore Database** en Firebase Console
2. Si no lo has hecho, haz clic en **Create database**
3. Elige modo de prueba o producción (recomendado: producción con reglas personalizadas)
4. Selecciona una ubicación cercana

### Paso 4: Crear el Documento de Usuario con Rol Admin

1. En Firestore Database, crea una colección llamada `users`
2. Haz clic en **Add document**
3. Configura:
   - **Document ID**: Pega el UID del usuario que copiaste en el Paso 2
   - **Fields**:
     ```
     email: "admin@tuempresa.com" (string)
     role: "admin" (string)
     nombre: "Administrador Principal" (string)
     created_at: [timestamp actual] (timestamp)
     ```
4. Haz clic en **Save**

### Paso 5: Configurar Reglas de Seguridad de Firestore

Actualiza las reglas de Firestore para proteger los datos:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function para verificar si es admin
    function isAdmin() {
      return request.auth != null && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Colección de usuarios - solo admin puede leer/escribir
    match /users/{userId} {
      allow read: if request.auth != null && 
                     (request.auth.uid == userId || isAdmin());
      allow write: if isAdmin();
    }
    
    // Otras colecciones (orders, etc.)
    match /orders/{orderId} {
      allow read: if isAdmin();
      allow write: if isAdmin();
    }
  }
}
```

## 🧪 Probar la Autenticación

### 1. Iniciar la aplicación

```bash
npm run dev
```

### 2. Acceder al login

Navega a `http://localhost:3000/login`

### 3. Iniciar sesión

- Email: `admin@tuempresa.com`
- Password: La contraseña que configuraste

### 4. Verificar acceso

Si todo está correcto:
- ✅ Serás redirigido a `/admin`
- ✅ Verás el panel de administración
- ✅ El estado de autenticación persistirá al recargar

## 🔒 Flujo de Autenticación

```
1. Usuario ingresa credenciales → Login.jsx
   ↓
2. login(email, password) → AuthContext
   ↓
3. signInWithEmailAndPassword() → Firebase Auth
   ↓
4. Obtener documento del usuario → Firestore (users/{uid})
   ↓
5. Verificar role === 'admin'
   ├─ ✅ Admin: Permitir acceso
   └─ ❌ No admin: Cerrar sesión y mostrar error
   ↓
6. Redirigir a /admin → PrivateRoute verifica permisos
   ↓
7. Acceso concedido a Dashboard
```

## 🛡️ Características de Seguridad

### ✅ Validación en Múltiples Capas

1. **Login**: Valida rol antes de permitir inicio de sesión
2. **PrivateRoute**: Verifica autenticación y rol antes de mostrar ruta
3. **Firestore Rules**: Protege datos en el backend

### ✅ Manejo de Errores

- Credenciales inválidas
- Usuario no autorizado
- Sin permisos de admin
- Demasiados intentos de login
- Usuario deshabilitado

### ✅ Persistencia de Sesión

- El estado de autenticación se mantiene al recargar
- Cierre de sesión automático si se revoca el rol

## 📝 Agregar Más Administradores

Para agregar más usuarios admin:

1. Crea el usuario en **Authentication**
2. Copia su UID
3. Crea un documento en `users/{uid}` con:
   ```
   {
     email: "nuevo.admin@tuempresa.com",
     role: "admin",
     nombre: "Nombre del Admin"
   }
   ```

## 🔧 Troubleshooting

### Error: "Usuario no autorizado"
- Verifica que el documento en `users/{uid}` exista
- Verifica que el campo `role` sea exactamente "admin"

### Error: "No tienes permisos"
- Verifica que el UID del documento coincida con el UID del usuario en Authentication
- Revisa las reglas de seguridad de Firestore

### No redirige después del login
- Abre la consola del navegador para ver errores
- Verifica que Firebase esté correctamente configurado en `.env`

### Redirige a login continuamente
- Verifica que el documento del usuario tenga `role: "admin"`
- Revisa la consola para errores de permisos de Firestore

## 📚 Recursos Adicionales

- [Firebase Authentication Docs](https://firebase.google.com/docs/auth)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [React Context API](https://react.dev/reference/react/useContext)
- [React Router Protected Routes](https://reactrouter.com/en/main/start/overview)

---

**¿Necesitas ayuda?** Revisa los logs de la consola del navegador y los errores de Firebase Console para más detalles.
