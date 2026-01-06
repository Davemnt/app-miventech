# 🌐 Desplegar en Firebase Hosting - GRATIS

## ✅ Plan Spark incluye:
- 10 GB de hosting
- 360 MB/día de transferencia
- SSL/HTTPS automático
- CDN global
- ✅ **Sin tarjeta de crédito**

---

## 📦 Paso 1: Instalar Firebase CLI

```bash
npm install -g firebase-tools
```

---

## 🔐 Paso 2: Login en Firebase

```bash
firebase login
```

Se abrirá tu navegador para autorizar.

---

## ⚙️ Paso 3: Inicializar Firebase Hosting

```bash
firebase init hosting
```

**Responde las preguntas:**

1. **Select a default Firebase project:**
   - Selecciona: `fix-tech-4f4c0`

2. **What do you want to use as your public directory?**
   - Escribe: `dist`

3. **Configure as a single-page app (rewrite all urls to /index.html)?**
   - Escribe: `Yes`

4. **Set up automatic builds and deploys with GitHub?**
   - Escribe: `No` (por ahora)

5. **File dist/index.html already exists. Overwrite?**
   - Escribe: `No`

---

## 🏗️ Paso 4: Compilar la App

```bash
npm run build
```

Esto creará la carpeta `dist/` con tu app lista para producción.

---

## 🚀 Paso 5: Desplegar

```bash
firebase deploy --only hosting
```

**Resultado:**
```
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/fix-tech-4f4c0/overview
Hosting URL: https://fix-tech-4f4c0.web.app
```

---

## 🔗 Tu App Estará en:

- **URL Principal:** https://fix-tech-4f4c0.web.app
- **URL Alternativa:** https://fix-tech-4f4c0.firebaseapp.com

**Rutas:**
- Login Admin: https://fix-tech-4f4c0.web.app/login
- Dashboard: https://fix-tech-4f4c0.web.app/admin
- Vista Pública: https://fix-tech-4f4c0.web.app/o/{token}

---

## 🔄 Actualizar la App

Cada vez que hagas cambios:

```bash
# 1. Compilar
npm run build

# 2. Desplegar
firebase deploy --only hosting
```

---

## 🎯 Dominio Personalizado (Opcional)

Si tienes un dominio propio:

1. Firebase Console → Hosting
2. Click en **"Agregar dominio personalizado"**
3. Sigue las instrucciones
4. Ejemplos: `www.tu-servicio.com`, `app.tu-servicio.com`

---

## ⚡ Comandos Útiles

```bash
# Ver la app antes de desplegar
firebase serve

# Desplegar solo hosting
firebase deploy --only hosting

# Ver logs
firebase hosting:channel:list

# Rollback a versión anterior
firebase hosting:clone SOURCE:VERSION TARGET:VERSION
```

---

## 🔒 Configurar Firestore Rules

Antes de desplegar, asegúrate de aplicar las reglas:

```bash
firebase deploy --only firestore:rules
```

O desde Firebase Console:
1. Firestore Database → Rules
2. Pega el contenido de `firestore.rules`
3. Publicar

---

## 📊 Monitoreo

Ver estadísticas de uso:
https://console.firebase.google.com/project/fix-tech-4f4c0/hosting

---

**Importante:** Si prefieres usar otro servicio como Vercel o Netlify, también son opciones válidas y gratuitas.
