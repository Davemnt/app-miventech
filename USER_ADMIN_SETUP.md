# 🔐 Tu Usuario Admin - Configuración

## ✅ Usuario Creado en Firebase Authentication

### Credenciales:
- **Email:** (el que usaste al crear el usuario)
- **Contraseña:** (la que estableciste en Firebase Console)
- **UID:** `sEFm97An7dcwQtW7W57nH1urPhw2`

---

## 📝 Paso 1: Crear Perfil Admin en Firestore

⚠️ **IMPORTANTE:** Para que puedas acceder al dashboard, debes crear el documento de usuario en Firestore.

### Instrucciones:

1. Ve a: https://console.firebase.google.com/u/0/project/fix-tech-4f4c0/firestore

2. Si es la primera vez, click en **"Crear base de datos"**:
   - Modo: **Producción**
   - Ubicación: **us-central** (o la más cercana)
   - Click **"Habilitar"**

3. Click en **"Iniciar colección"**

4. **ID de la colección:** `users`

5. Click **"Siguiente"**

6. **ID del documento:** `sEFm97An7dcwQtW7W57nH1urPhw2` (copia y pega exactamente)

7. **Agregar campos:**

| Campo | Tipo | Valor |
|-------|------|-------|
| email | string | tu_email@ejemplo.com |
| role | string | admin |
| created_at | timestamp | (click en el ícono de reloj) |

8. Click **"Guardar"**

---

## ✅ Paso 2: Aplicar Reglas de Firestore

1. Ve a: https://console.firebase.google.com/u/0/project/fix-tech-4f4c0/firestore/rules

2. Borra todo el contenido actual

3. Copia y pega esto:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Verificar si el usuario es admin
    function isAdmin() {
      return request.auth != null && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Colección users
    match /users/{userId} {
      allow read: if request.auth.uid == userId || isAdmin();
      allow create, update, delete: if isAdmin();
    }
    
    // Colección orders
    match /orders/{orderId} {
      allow read, write: if isAdmin();
      
      // Subcolección history
      match /history/{historyId} {
        allow create: if isAdmin() && 
                         request.resource.data.keys().hasAll(['timestamp', 'tecnico_nombre', 'nota']);
        allow read, update, delete: if isAdmin();
      }
    }
    
    // Bloquear todo lo demás
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

4. Click en **"Publicar"**

---

## 🧪 Paso 3: Probar el Login

### En Local:

1. Asegúrate de que el servidor esté corriendo:
   ```bash
   npm run dev
   ```

2. Abre: http://localhost:3000/login

3. Ingresa tus credenciales:
   - **Email:** (el que usaste)
   - **Password:** (la que estableciste)

4. Click en **"Iniciar Sesión"**

5. Si todo está bien, serás redirigido a: http://localhost:3000/admin

### Posibles Errores:

#### Error: "No tienes permisos de administrador"

**Causa:** El documento en Firestore no existe o el campo `role` no es "admin"

**Solución:**
1. Verifica que el documento existe en: `users/sEFm97An7dcwQtW7W57nH1urPhw2`
2. Verifica que el campo `role` tiene el valor exacto: `admin` (minúsculas)

#### Error: "Email o contraseña incorrectos"

**Causa:** Las credenciales son incorrectas

**Solución:**
1. Ve a Firebase Console → Authentication
2. Verifica el email del usuario
3. Si olvidaste la contraseña, puedes restablecerla:
   - Click en el usuario
   - Tres puntos (⋮) → Reset password
   - Copia la nueva contraseña temporal

#### Error: "Missing or insufficient permissions"

**Causa:** Las reglas de Firestore no están aplicadas correctamente

**Solución:**
1. Ve a Firestore Database → Rules
2. Verifica que las reglas estén publicadas
3. El documento del usuario debe existir ANTES de hacer login

---

## 📋 Verificación Rápida

### ✅ Checklist:

- [ ] Usuario creado en Firebase Authentication
- [ ] Email confirmado (si lo requiere)
- [ ] Documento creado en `users/{uid}` con `role: "admin"`
- [ ] Reglas de Firestore publicadas
- [ ] Variables de entorno en `.env` correctas
- [ ] Servidor corriendo (`npm run dev`)

---

## 🆘 Troubleshooting

### Ver el UID de un usuario:

1. Firebase Console → Authentication
2. Click en el usuario
3. Verás el **UID** en la parte superior

### Verificar documento de Firestore:

1. Firebase Console → Firestore Database
2. Navega a: `users/{uid}`
3. Debe tener: `role: "admin"`

### Console del navegador:

Abre DevTools (F12) y busca errores en la pestaña **Console**.

Errores comunes:
- `auth/user-not-found`: El email no existe
- `auth/wrong-password`: Contraseña incorrecta  
- `permission-denied`: Falta documento en Firestore o reglas incorrectas

---

## 🔄 Crear Más Usuarios Admin

Para agregar más administradores:

1. **Crear en Authentication:**
   - Firebase Console → Authentication → Add user
   - Agrega email y contraseña
   - Copia el UID

2. **Crear documento en Firestore:**
   - Firestore Database → users → Add document
   - Document ID: {el_nuevo_uid}
   - Campos: `email`, `role: "admin"`, `created_at`

---

## 🌐 Acceso desde Internet

### Opción 1: Firebase Hosting (Recomendado)
Ver: [FIREBASE_HOSTING_SETUP.md](FIREBASE_HOSTING_SETUP.md)

### Opción 2: Vercel
```bash
npm install -g vercel
vercel
```

### Opción 3: Netlify
```bash
npm install -g netlify-cli
netlify deploy
```

---

**Fecha:** 5 de enero de 2026
