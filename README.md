# 🔧 Sistema de Gestión de Servicio Técnico

MVP completo de una aplicación web responsiva para gestión de órdenes de servicio técnico con:
- ✅ Registro de órdenes con **fotos obligatorias**
- 📱 Vista pública para clientes mediante QR
- 🖨️ Impresión de tickets térmicos 80mm
- 📊 Historial de progreso en tiempo real
- 🔐 Seguridad con Firebase

---

## 📋 Tabla de Contenidos

1. [Características](#características)
2. [Tecnologías](#tecnologías)
3. [Requisitos Previos](#requisitos-previos)
4. [Instalación y Configuración](#instalación-y-configuración)
5. [Estructura del Proyecto](#estructura-del-proyecto)
6. [Uso de la Aplicación](#uso-de-la-aplicación)
7. [Despliegue](#despliegue)
8. [Impresión de Tickets](#impresión-de-tickets)
9. [Testing](#testing)
10. [Seguridad](#seguridad)
11. [FAQ](#faq)

---

## ✨ Características

### Panel de Administración
- ✅ Crear órdenes de servicio con **validación de fotos obligatorias**
- ✅ Subida de múltiples fotos con preview y progress bar
- ✅ Gestión completa de órdenes (estados, prioridades, costos)
- ✅ Añadir entradas de progreso con fotos opcionales
- ✅ Generación automática de QR único por orden
- ✅ Impresión de tickets con QR integrado
- ✅ Búsqueda y filtrado de órdenes
- ✅ Dashboard responsivo

### Vista Pública (Cliente)
- ✅ Acceso mediante QR sin necesidad de login
- ✅ Timeline de progreso visual
- ✅ Galería de fotos al recibir el equipo
- ✅ Fotos de cada entrada de progreso
- ✅ Estado actual y porcentaje de completado
- ✅ Información de costos y fecha estimada
- ✅ Mobile-first responsive design

### Seguridad
- ✅ Autenticación con Firebase Auth
- ✅ Roles de usuario (admin)
- ✅ Token público inmutable por orden
- ✅ Reglas de seguridad en Firestore y Storage
- ✅ Validaciones frontend y backend

---

## 🛠️ Tecnologías

- **Frontend**: React 18 + Vite
- **Backend**: Firebase (Firestore, Storage, Auth, Functions)
- **Routing**: React Router v6
- **QR**: qrcode
- **Dates**: date-fns
- **Testing**: Jest + Playwright
- **Styling**: CSS3 con diseño responsivo

---

## 📦 Requisitos Previos

1. **Node.js** v18 o superior
2. **npm** o **yarn**
3. **Cuenta de Firebase** (plan gratuito Spark es suficiente para MVP)
4. **Git** (opcional)

---

## 🚀 Instalación y Configuración

### Paso 1: Clonar o Descargar el Proyecto

```bash
cd "c:\Users\monte\OneDrive\Escritorio\App para negocio"
```

### Paso 2: Instalar Dependencias

```bash
npm install
```

### Paso 3: Configurar Firebase

#### 3.1. Crear Proyecto en Firebase Console

1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Clic en "Añadir proyecto"
3. Sigue el asistente (puedes desactivar Google Analytics para MVP)

#### 3.2. Habilitar Servicios

**Authentication:**
1. En el menú lateral: Authentication > Sign-in method
2. Habilita "Email/Password"

**Firestore Database:**
1. En el menú lateral: Firestore Database
2. Clic en "Crear base de datos"
3. Selecciona "Iniciar en modo de producción"
4. Elige una ubicación cercana

**Storage:**
1. En el menú lateral: Storage
2. Clic en "Comenzar"
3. Acepta las reglas de seguridad

#### 3.3. Obtener Credenciales

1. En el menú lateral: Project Settings (⚙️)
2. En "Your apps", selecciona "</>" (Web)
3. Registra la app con un nombre
4. Copia la configuración que aparece

#### 3.4. Configurar Variables de Entorno

```bash
# Copiar el archivo de ejemplo
cp .env.example .env

# Editar .env con tus credenciales
# Usa tu editor favorito (notepad, VSCode, etc.)
notepad .env
```

Pega tus credenciales en el archivo `.env`:

```env
VITE_FIREBASE_API_KEY=tu_api_key_aqui
VITE_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_proyecto_id
VITE_FIREBASE_STORAGE_BUCKET=tu_proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

### Paso 4: Crear Usuario Administrador

#### 4.1. Crear Usuario en Firebase Console

1. Ve a Authentication > Users
2. Clic en "Add user"
3. Email: `admin@tuservicio.com`
4. Password: (elige una contraseña segura)
5. Copia el **UID** del usuario creado

#### 4.2. Crear Documento de Usuario en Firestore

1. Ve a Firestore Database
2. Clic en "Start collection"
3. Collection ID: `users`
4. Document ID: (pega el UID copiado)
5. Añade campos:
   - **role**: `admin` (tipo: string)
   - **email**: `admin@tuservicio.com` (tipo: string)
6. Guarda

### Paso 5: Desplegar Reglas de Seguridad

#### 5.1. Firestore Rules

1. Ve a Firestore Database > Rules
2. Copia el contenido de `firebase/firestore.rules`
3. Pégalo en el editor
4. Clic en "Publicar"

#### 5.2. Storage Rules

1. Ve a Storage > Rules
2. Copia el contenido de `firebase/storage.rules`
3. Pégalo en el editor
4. Clic en "Publicar"

### Paso 6: Iniciar la Aplicación

```bash
npm run dev
```

La aplicación estará disponible en: `http://localhost:3000`

---

## 📁 Estructura del Proyecto

```
App para negocio/
├── public/                    # Archivos estáticos
├── src/
│   ├── components/           # Componentes reutilizables
│   │   ├── CreateOrderModal.jsx
│   │   ├── OrderCard.jsx
│   │   └── OrderDetailModal.jsx
│   ├── context/              # Context API
│   │   └── AuthContext.jsx
│   ├── firebase/             # Configuración Firebase
│   │   └── config.js
│   ├── pages/                # Páginas principales
│   │   ├── Admin/
│   │   │   ├── Dashboard.jsx
│   │   │   └── Login.jsx
│   │   └── Public/
│   │       └── OrderView.jsx
│   ├── services/             # Lógica de negocio
│   │   ├── orderService.js
│   │   └── storageService.js
│   ├── utils/                # Utilidades
│   │   ├── printer.js
│   │   ├── qrGenerator.js
│   │   └── tokenGenerator.js
│   ├── __tests__/            # Tests unitarios
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── tests/                    # Tests E2E
│   └── e2e.spec.js
├── firebase/                 # Reglas de seguridad
│   ├── firestore.rules
│   └── storage.rules
├── functions/                # Cloud Functions (opcional)
│   ├── index.js
│   └── package.json
├── firebase.json             # Configuración Firebase
├── vite.config.js
├── package.json
└── README.md
```

---

## 💻 Uso de la Aplicación

### Panel de Administración

#### Login
1. Navega a `http://localhost:3000/login`
2. Ingresa tus credenciales de administrador
3. Serás redirigido al dashboard

#### Crear Orden
1. Clic en "➕ Nueva Orden"
2. **Completa todos los campos obligatorios:**
   - Cliente: nombre, teléfono
   - Equipo: tipo, detalles
   - Problema: descripción
   - **Estado Estético** (obligatorio)
   - **Fotos** (mínimo 1, obligatorio) ⚠️
3. Sube fotos del equipo
4. Ajusta prioridad y costos si es necesario
5. Clic en "✅ Crear Orden"

**Importante**: No se puede crear una orden sin fotos. El botón estará deshabilitado hasta que subas al menos una foto.

#### Ver Detalles de Orden
1. Clic en cualquier tarjeta de orden
2. Se abrirá un modal con:
   - Información completa del cliente y equipo
   - Galería de fotos al recibir
   - Historial de progreso
   - Opciones de edición

#### Añadir Progreso
1. Abre los detalles de una orden
2. Clic en "➕ Añadir Progreso"
3. Completa:
   - Nombre del técnico
   - Nota de progreso
   - Nuevo estado (opcional)
   - Fotos (opcional)
4. Clic en "✅ Añadir Entrada"

#### Generar QR
1. Abre los detalles de una orden
2. Clic en "📱 Mostrar QR"
3. Se mostrará el código QR
4. Puedes copiar la URL o imprimir

#### Imprimir Ticket
1. Abre los detalles de una orden
2. Clic en "🖨️ Imprimir Ticket"
3. Se abrirá una ventana de impresión
4. Selecciona tu impresora térmica
5. Imprime

### Vista Pública (Cliente)

1. El cliente escanea el QR del ticket
2. Se abre automáticamente la página pública
3. El cliente puede ver:
   - Estado actual del servicio
   - Barra de progreso visual
   - Fotos del equipo al recibirlo
   - Historial completo con fotos
   - Fecha estimada de entrega
   - Costos

**No se requiere login ni registro para el cliente.**

---

## 🌐 Despliegue

### Opción 1: Firebase Hosting (Recomendado)

#### Instalar Firebase CLI
```bash
npm install -g firebase-tools
```

#### Login
```bash
firebase login
```

#### Inicializar Hosting
```bash
firebase init hosting
```

Selecciona:
- Use existing project: (tu proyecto)
- Public directory: `dist`
- Configure as SPA: Yes
- Set up automatic builds: No

#### Build y Deploy
```bash
# Build de producción
npm run build

# Deploy
firebase deploy --only hosting
```

Tu app estará disponible en: `https://tu-proyecto.web.app`

### Opción 2: Vercel

```bash
# Instalar Vercel CLI
npm install -g vercel

# Deploy
vercel
```

### Opción 3: Netlify

```bash
# Build
npm run build

# Sube la carpeta dist/ a Netlify
```

---

## 🖨️ Impresión de Tickets

La aplicación soporta **3 métodos de impresión**:

### Método 1: window.print() (Implementado por defecto)
✅ **Ventajas:**
- Funciona sin configuración adicional
- Compatible con cualquier impresora
- No requiere software adicional

❌ **Desventajas:**
- Menos control sobre formato ESC/POS
- Depende del driver de impresora

**Uso:**
1. Configura tu impresora térmica en Windows
2. Establece papel de 80mm en propiedades
3. Desde la app, clic en "Imprimir Ticket"
4. Selecciona la impresora térmica
5. Imprime

### Método 2: Servidor Local ESC/POS Bridge

Para control total con comandos ESC/POS nativos:

#### Crear servidor local (Node.js)

```bash
# Crear carpeta para el servidor
mkdir printer-bridge
cd printer-bridge

# Inicializar proyecto
npm init -y

# Instalar dependencias
npm install express escpos escpos-usb
```

#### Crear archivo `server.js`:

```javascript
const express = require('express');
const escpos = require('escpos');
escpos.USB = require('escpos-usb');

const app = express();
app.use(express.json());

app.post('/print', async (req, res) => {
  try {
    const order = req.body;
    
    // Buscar impresora USB
    const device = new escpos.USB();
    const printer = new escpos.Printer(device);
    
    device.open(function(error){
      if (error) {
        return res.status(500).json({ error: error.message });
      }
      
      printer
        .font('a')
        .align('ct')
        .style('bu')
        .size(1, 1)
        .text('SERVICIO TECNICO')
        .text(`Orden: ${order.id}`)
        .text('')
        .align('lt')
        .text(`Cliente: ${order.cliente_nombre}`)
        .text(`Tel: ${order.cliente_telefono}`)
        .text(`Equipo: ${order.equipo_tipo}`)
        .text('')
        // ... más contenido
        .cut()
        .close();
        
      res.json({ success: true });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3001, () => {
  console.log('Servidor de impresión en http://localhost:3001');
});
```

#### Ejecutar servidor:
```bash
node server.js
```

#### Usar desde la app:
Descomenta `printTicketESCPOS()` en `src/utils/printer.js`

### Método 3: Web Serial API (USB directo)

Para comunicación directa navegador-impresora:

**Requisitos:**
- Chrome o Edge
- Impresora conectada por USB
- Permisos del usuario

**Uso:**
Descomenta `printTicketWebSerial()` en `src/utils/printer.js`

---

## 🧪 Testing

### Tests Unitarios (Jest)

```bash
# Ejecutar tests
npm test

# Con coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

### Tests E2E (Playwright)

```bash
# Instalar Playwright (primera vez)
npx playwright install

# Ejecutar tests E2E
npm run test:e2e

# Ver reporte
npx playwright show-report
```

---

## 🔐 Seguridad

### Reglas de Firestore

Las reglas implementadas garantizan:
- ✅ Solo admins pueden crear/modificar órdenes
- ✅ Token público inmutable después de creación
- ✅ Validación de fotos obligatorias a nivel backend
- ✅ Historial solo escribible por admin
- ✅ Lectura pública controlada por token

### Reglas de Storage

- ✅ Solo admins pueden subir archivos
- ✅ Validación de tipo (solo imágenes)
- ✅ Límite de tamaño (10MB por archivo)
- ✅ Lectura pública simplificada para MVP
- ⚠️ Para producción: implementar URLs firmadas con Cloud Functions

### Mejoras Recomendadas para Producción

1. **Cloud Functions para lectura pública**
   - Implementadas en `functions/index.js`
   - Deploy: `firebase deploy --only functions`
   - Uso en cliente: ver `functions/index.js` comentarios

2. **URLs firmadas para Storage**
   - Implementar función `getSignedUrls`
   - Cambiar Storage rules a privado
   - Generar URLs temporales

3. **Rate Limiting**
   - Implementar en Cloud Functions
   - Prevenir abuso de endpoints públicos

4. **Notificaciones**
   - Email/SMS al crear orden
   - Notificar cambios de estado al cliente
   - Usar SendGrid, Twilio, etc.

---

## ❓ FAQ

### ¿Puedo usar el plan gratuito de Firebase?

Sí, el plan Spark (gratuito) es suficiente para un MVP y pequeñas operaciones:
- **Firestore**: 1GB storage, 50K lecturas/día
- **Storage**: 5GB storage, 1GB descarga/día
- **Auth**: Ilimitado

Para mayor escala, considera plan Blaze (pago por uso).

### ¿Cómo añado más usuarios admin?

1. Crea el usuario en Firebase Console > Authentication
2. Copia el UID
3. En Firestore, crea documento en `users/{uid}` con `{ role: 'admin' }`

### ¿Puedo personalizar los estados de las órdenes?

Sí, edita los estados en:
- `src/services/orderService.js` (comentarios del modelo)
- Componentes que usen estados
- Actualiza Firestore rules si cambias la lógica

### ¿Cómo cambio los colores/diseño?

Edita los archivos CSS de cada componente:
- Colores principales en `src/index.css`
- Componentes individuales tienen su `.css`

### ¿Funciona offline?

No por defecto. Para habilitar:
1. Implementa Service Workers
2. Habilita persistencia offline de Firestore
3. Cache de imágenes

### ¿Puedo añadir más roles (técnico, recepcionista)?

Sí:
1. Modifica el modelo de usuario en Firestore
2. Actualiza `AuthContext.jsx` para manejar roles
3. Actualiza Firestore rules para permisos por rol
4. Crea rutas/componentes específicos por rol

### La impresión no funciona correctamente

**Troubleshooting:**
1. Verifica que la impresora esté configurada en Windows
2. Establece papel de 80mm en propiedades de impresora
3. Prueba primero con window.print() (método 1)
4. Para ESC/POS directo, usa servidor local (método 2)
5. Verifica drivers actualizados

### ¿Cómo hago backup de los datos?

```bash
# Exportar Firestore
firebase firestore:export gs://tu-bucket/backup

# Programar backups automáticos en Cloud Functions
# Ver functions/index.js para ejemplos
```

---

## 📞 Soporte y Contribuciones

Para reportar bugs o sugerir mejoras:
1. Abre un issue en el repositorio
2. Describe el problema/mejora detalladamente
3. Incluye capturas de pantalla si aplica

---

## 📝 Licencia

Este proyecto es un MVP educativo. Personaliza según tus necesidades.

---

## 🎯 Próximos Pasos (Roadmap)

- [ ] Notificaciones push al cliente
- [ ] Búsqueda de texto completo (Algolia)
- [ ] Dashboard con métricas y estadísticas
- [ ] Exportar reportes a PDF/Excel
- [ ] App móvil nativa (React Native)
- [ ] Integración con WhatsApp Business API
- [ ] Sistema de presupuestos
- [ ] Inventario de repuestos
- [ ] Multi-tenant (múltiples sucursales)

---

## 👏 Créditos

Desarrollado como ejemplo de arquitectura moderna con:
- React + Vite
- Firebase Backend-as-a-Service
- Diseño Mobile-First
- Seguridad por capas
- Tests automatizados

**¡Gracias por usar este sistema! 🚀**
