# 🔐 INFORMACIÓN DE ACCESO A TU APLICACIÓN

## 🌐 URLs de Acceso

### **Servidor Local (Desarrollo):**
- **URL Principal:** http://localhost:3000/
- **Login Admin:** http://localhost:3000/login
- **Dashboard Admin:** http://localhost:3000/admin
- **Vista Pública:** http://localhost:3000/o/{token}

### **Red Local (Acceso desde otros dispositivos):**
- **URL en Red:** http://192.168.0.156:3000/
- Puedes acceder desde tu celular o tablet en la misma red WiFi

---

## 👤 CREDENCIALES DE ADMINISTRADOR

### Usuario Admin:
- **Email:** (el que usaste al crear el usuario en Firebase)
- **Contraseña:** (la que estableciste en Firebase Console)
- **UID Firebase:** `sEFm97An7dcwQtW7W57nH1urPhw2`

### ⚠️ IMPORTANTE - Configuración Requerida:

Para que el login funcione, debes crear el perfil del usuario en Firestore:

1. Ve a: https://console.firebase.google.com/u/0/project/fix-tech-4f4c0/firestore

2. Si Firestore no está iniciado:
   - Click en **"Crear base de datos"**
   - Selecciona **Modo producción**
   - Ubicación: **us-central**
   - Click **"Habilitar"**

3. Crear colección `users`:
   - Click en **"Iniciar colección"**
   - ID de colección: `users`
   - Click **"Siguiente"**

4. Crear documento de usuario:
   - **ID del documento:** `sEFm97An7dcwQtW7W57nH1urPhw2` (copia exacto)
   - Agregar campos:
     - `email` (string): tu_email@ejemplo.com
     - `role` (string): `admin`
     - `created_at` (timestamp): fecha actual
   - Click **"Guardar"**

5. Aplicar reglas de seguridad:
   - Ve a pestaña **"Reglas"**
   - Copia y pega el contenido del archivo `firestore.rules`
   - Click **"Publicar"**

---

## 🎨 NUEVO TEMA PROFESIONAL

He aplicado un tema de colores corporativo y profesional:

### Colores Principales:
- **Azul Corporativo:** #1e40af (primario)
- **Azul Oscuro:** #1e3a8a (dark)
- **Azul Claro:** #3b82f6 (light)

### Características del Tema:
- ✅ Colores serios y confiables
- ✅ Alto contraste para legibilidad
- ✅ Apariencia corporativa
- ✅ Consistencia en toda la app
- ✅ Gradientes profesionales

### Reemplazos realizados:
- Morado (#667eea) → Azul corporativo (#1e40af)
- Magenta (#764ba2) → Azul oscuro (#1e3a8a)
- Fondos claros optimizados
- Sombras y bordes profesionales

---

## 🚀 INICIAR LA APLICACIÓN

### Desarrollo Local:
```bash
# Iniciar servidor
npm run dev

# La app estará disponible en:
# http://localhost:3000/
```

### Acceso desde Celular (misma WiFi):
```
http://192.168.0.156:3000/
```

---

## 📱 DESPLEGAR EN INTERNET (Opcional)

### Opción 1: Firebase Hosting (Gratuito)

```bash
# 1. Instalar Firebase CLI
npm install -g firebase-tools

# 2. Login
firebase login

# 3. Inicializar
firebase init hosting

# 4. Compilar
npm run build

# 5. Desplegar
firebase deploy --only hosting
```

**Tu URL será:** https://fix-tech-4f4c0.web.app

### Opción 2: Vercel (Más Rápido)

```bash
# 1. Instalar Vercel CLI
npm install -g vercel

# 2. Desplegar
vercel

# Sigue las instrucciones y tu app estará en línea en minutos
```

### Opción 3: Netlify

1. Ve a: https://app.netlify.com/drop
2. Ejecuta: `npm run build`
3. Arrastra la carpeta `dist/` al sitio
4. ¡Listo! Obtendrás una URL pública

---

## 🔗 ESTRUCTURA DE RUTAS

### Rutas Públicas:
- `/` - Home (redirige a login si no autenticado)
- `/login` - Página de login para administradores
- `/o/:token` - Vista pública de orden (clientes)

### Rutas Protegidas (Solo Admin):
- `/admin` - Dashboard principal
- `/admin/orders` - Gestión de órdenes
- `/admin/orders/:id` - Detalle de orden

---

## 📊 FUNCIONALIDADES DISPONIBLES

### Dashboard Admin:
- ✅ Ver todas las órdenes
- ✅ Filtrar por estado
- ✅ Buscar órdenes
- ✅ Crear nueva orden
- ✅ Ver detalles y editar
- ✅ Generar QR de seguimiento
- ✅ Imprimir ticket
- ✅ Agregar historial/progreso
- ✅ Subir fotos (Cloudinary)

### Vista Pública (Clientes):
- ✅ Ver estado de orden
- ✅ Ver fotos del equipo
- ✅ Ver historial de progreso
- ✅ Ver información de entrega
- ✅ Diseño mobile-first
- ✅ Sin necesidad de login

---

## 🎨 PERSONALIZACIÓN ADICIONAL

Si deseas ajustar más colores, edita el archivo:
- **src/theme.css** - Variables CSS globales

### Cambiar color primario:
```css
:root {
  --primary-color: #TU_COLOR_AQUI;
  --primary-dark: #VERSION_OSCURA;
}
```

---

## 📞 PRÓXIMOS PASOS

1. ✅ **Configurar Firestore:**
   - Crear documento de usuario
   - Aplicar reglas de seguridad

2. ✅ **Probar el Login:**
   - http://localhost:3000/login
   - Ingresar credenciales

3. ✅ **Crear Primera Orden:**
   - Dashboard → Botón "Nueva Orden"
   - Llenar formulario
   - Subir fotos

4. ✅ **Compartir con Cliente:**
   - Generar QR desde el detalle de orden
   - Cliente escanea o usa la URL

5. 🌐 **Desplegar (Cuando estés listo):**
   - Elegir plataforma (Firebase/Vercel/Netlify)
   - Seguir guía de deployment

---

## 🆘 SOPORTE

Si tienes problemas:
1. Revisa la consola del navegador (F12)
2. Verifica que Firestore esté configurado
3. Verifica que las reglas estén publicadas
4. Verifica que el documento de usuario exista

---

**Última actualización:** 6 de enero de 2026
