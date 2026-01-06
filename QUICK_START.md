# 🚀 GUÍA RÁPIDA DE INICIO

## ⚡ Inicio Rápido (5 minutos)

### 1. Instalar Dependencias
```powershell
npm install
```

### 2. Configurar Firebase

**Crear archivo .env:**
```powershell
Copy-Item .env.example .env
notepad .env
```

**Obtener credenciales:**
1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Crea un proyecto nuevo
3. En Project Settings > Web app, copia las credenciales
4. Pégalas en el archivo .env

### 3. Configurar Servicios de Firebase

**Desde Firebase Console:**

- **Authentication**: Habilita Email/Password
- **Firestore**: Crea base de datos
- **Storage**: Habilita storage

### 4. Crear Usuario Admin

**En Firebase Console > Authentication:**
1. Add user: `admin@test.com` / `password123`
2. Copia el UID del usuario

**En Firestore > Start collection:**
```
Collection: users
Document ID: [pega el UID]
Fields:
  - role: "admin"
  - email: "admin@test.com"
```

### 5. Deploy de Reglas

**Firestore Rules:**
```powershell
# Copiar contenido de firebase/firestore.rules
# Pegar en Firebase Console > Firestore > Rules > Publicar
```

**Storage Rules:**
```powershell
# Copiar contenido de firebase/storage.rules
# Pegar en Firebase Console > Storage > Rules > Publicar
```

### 6. Iniciar Aplicación
```powershell
npm run dev
```

**Abrir:** http://localhost:3000

---

## 📱 Primeros Pasos

### Login
- Usuario: `admin@test.com`
- Password: `password123`

### Crear Primera Orden
1. ➕ Nueva Orden
2. Completa datos del cliente
3. **Sube al menos 1 foto** (obligatorio)
4. ✅ Crear Orden

### Ver QR
1. Abre detalles de la orden
2. 📱 Mostrar QR
3. Escanea con el móvil

### Imprimir Ticket
1. 🖨️ Imprimir Ticket
2. Selecciona impresora térmica
3. Imprime

---

## 🔧 Comandos Útiles

```powershell
# Desarrollo
npm run dev

# Build producción
npm run build

# Preview producción
npm run preview

# Tests
npm test

# Tests E2E
npm run test:e2e

# Deploy Firebase
firebase deploy
```

---

## ⚠️ Solución de Problemas Comunes

### Error: "Firebase no configurado"
➡️ Verifica que el archivo `.env` exista y tenga las credenciales correctas

### Error: "Orden no encontrada" en vista pública
➡️ Verifica las reglas de Firestore estén publicadas

### No puedo crear orden sin fotos
➡️ Es correcto, las fotos son **obligatorias**. Sube al menos una.

### Impresión no funciona
➡️ 
1. Verifica impresora configurada en Windows
2. Establece papel 80mm
3. Prueba primero desde otras apps
4. Si no funciona, usa el servidor ESC/POS (`printer-server-example.js`)

### Error de permisos en Firestore
➡️ Verifica que:
1. El usuario tenga `role: 'admin'` en Firestore
2. Las reglas estén publicadas correctamente

---

## 📚 Documentación Completa

Ver **README.md** para:
- Documentación detallada
- Arquitectura del proyecto
- Guía de despliegue
- Cloud Functions
- Testing avanzado

---

## 🎯 Checklist de Configuración

- [ ] Node.js instalado
- [ ] Dependencias instaladas (`npm install`)
- [ ] Proyecto Firebase creado
- [ ] Authentication habilitado
- [ ] Firestore creado
- [ ] Storage habilitado
- [ ] Archivo .env configurado
- [ ] Usuario admin creado en Authentication
- [ ] Documento de usuario creado en Firestore
- [ ] Firestore rules publicadas
- [ ] Storage rules publicadas
- [ ] App corriendo (`npm run dev`)
- [ ] Login exitoso
- [ ] Primera orden creada

---

## 💡 Tips

1. **Usa Chrome/Edge** para mejor compatibilidad
2. **Mantén el .env seguro** - nunca lo subas a Git
3. **Backup regular** de Firestore (ver README)
4. **Monitorea el plan gratuito** en Firebase Console
5. **Prueba en móvil** la vista pública

---

## 📞 Ayuda

Si tienes problemas:
1. Revisa la consola del navegador (F12)
2. Verifica logs en Firebase Console
3. Consulta README.md completo
4. Revisa los comentarios en el código

---

**¡Listo! Ya puedes usar el sistema. 🎉**
