# ☁️ Configuración de Cloudinary - 100% GRATUITO

## ✅ Sin tarjeta de crédito requerida

Cloudinary ofrece un plan gratuito muy generoso:
- ✅ **25 GB de almacenamiento** (5x más que Firebase)
- ✅ **25 GB/mes de ancho de banda**
- ✅ **Optimización automática de imágenes**
- ✅ **CDN global** (más rápido que Firebase Storage)
- ✅ **Sin costos ocultos**

---

## 📝 Paso 1: Crear Cuenta Gratuita

1. Ve a: **https://cloudinary.com/users/register/free**

2. Completa el formulario:
   - Nombre
   - Email
   - Contraseña
   - ✅ **NO te pide tarjeta de crédito**

3. Confirma tu email

4. Inicia sesión en: **https://cloudinary.com/console**

---

## 🔑 Paso 2: Obtener tus Credenciales

1. Una vez en el Dashboard, verás un panel **Account Details**

2. Busca el campo **Cloud Name**:
   ```
   Cloud Name: tu_nombre_unico
   ```

3. **Copia ese nombre** (lo necesitarás en el siguiente paso)

---

## ⚙️ Paso 3: Configurar Upload Preset

Para que la app pueda subir imágenes **sin exponer tu API key**, necesitas crear un "Upload Preset":

1. En el menú lateral, ve a: **Settings** ⚙️

2. Click en la pestaña: **Upload**

3. Scroll hasta **Upload presets**

4. Click en **Add upload preset**

5. Configura el preset:
   - **Upload preset name:** `fix_tech_preset`
   - **Signing Mode:** ⚠️ **Unsigned** (muy importante)
   - **Folder:** `orders` (opcional)
   - **Access mode:** `public`
   - **Unique filename:** ✅ **Enabled**
   - **Overwrite:** ❌ **Disabled**

6. En **Incoming Transformation:**
   - **Quality:** `auto:good`
   - **Format:** `auto`
   - **Max width:** `1920` (opcional)

7. Click en **Save**

---

## 🔧 Paso 4: Configurar tu Aplicación

1. Abre el archivo `.env` en VS Code

2. Reemplaza `tu_cloud_name_aqui` con tu Cloud Name:
   ```env
   VITE_CLOUDINARY_CLOUD_NAME=tu_nombre_unico
   ```

3. Guarda el archivo (Ctrl + S)

---

## 🚀 Paso 5: Actualizar el Código

El código ya está actualizado para usar Cloudinary. Solo necesitas:

1. **Editar** `src/services/cloudinaryService.js` línea 6:
   ```javascript
   const CLOUDINARY_UPLOAD_PRESET = 'fix_tech_preset';
   ```
   
   Si cambiaste el nombre del preset, actualízalo aquí.

2. Reinicia el servidor:
   ```bash
   npm run dev
   ```

---

## ✅ Paso 6: Verificar que Funciona

1. Accede a tu app: http://localhost:3001/admin

2. Crea una nueva orden con fotos

3. Las fotos se subirán a Cloudinary

4. Verifica en: https://cloudinary.com/console/media_library

5. Deberías ver tus imágenes en la carpeta `orders/`

---

## 🎯 Comparación: Firebase Storage vs Cloudinary

| Feature | Firebase Storage | Cloudinary (Free) |
|---------|------------------|-------------------|
| **Almacenamiento** | 5 GB | **25 GB** ✅ |
| **Ancho de banda** | 1 GB/día | **25 GB/mes** ✅ |
| **Tarjeta de crédito** | ❌ Requerida | ✅ **NO requerida** |
| **Optimización** | Manual | **Automática** ✅ |
| **CDN global** | Sí | **Sí** |
| **Transformaciones** | No | **Sí** (crop, resize, etc.) |
| **Lectura pública** | Requiere reglas | **Más simple** ✅ |

---

## 📊 Límites del Plan Gratuito

### Cloudinary Free Tier:
- ✅ 25 GB almacenamiento
- ✅ 25 GB/mes ancho de banda
- ✅ 25,000 transformaciones/mes
- ✅ 25 créditos/mes (1 crédito = 1,000 operaciones)

### ¿Es suficiente para tu negocio?

**Ejemplo de uso:**
- 1 orden = 3 fotos promedio
- 1 foto = 500 KB (optimizada)
- **Total por orden:** 1.5 MB

**Con 25 GB:**
- Puedes almacenar: **~16,600 órdenes**
- Suficiente para varios años de operación

**Ancho de banda (25 GB/mes):**
- Si cada cliente ve su orden 3 veces
- **~5,500 visualizaciones/mes**
- Más que suficiente para un negocio pequeño/mediano

---

## 🔒 Seguridad

### Upload Preset "Unsigned"

**¿Es seguro?**
✅ Sí, porque:
- Solo permite **subir** imágenes (no eliminar ni modificar)
- Las URLs generadas son **impredecibles**
- Cloudinary aplica validaciones automáticas
- Puedes limitar tipos de archivo y tamaño

**Mejora futura (opcional):**
Para mayor seguridad, puedes:
1. Crear un backend simple
2. Generar "signed uploads" desde el servidor
3. Usar el upload preset en modo "signed"

Pero para un servicio técnico pequeño, unsigned es más que suficiente.

---

## 🛠️ Gestión de Imágenes

### Ver imágenes subidas:
1. https://cloudinary.com/console/media_library
2. Carpeta: `orders/`
3. Organizado por: `orders/{orderId}/photos/` y `orders/{orderId}/history/`

### Eliminar imágenes:
⚠️ **Desde el frontend NO se pueden eliminar** (requiere API key)

Opciones:
1. **Manual:** Elimina desde Media Library
2. **Automático:** Configura reglas de auto-delete después de X días
3. **Backend:** Implementa endpoint para eliminación segura

Para el 99% de los casos, la opción manual es suficiente.

---

## 🚨 Troubleshooting

### Error: "Upload preset not found"

**Causa:** El preset no existe o tiene nombre incorrecto

**Solución:**
1. Verifica en Settings → Upload → Upload presets
2. El preset debe llamarse exactamente: `fix_tech_preset`
3. Debe estar en modo **Unsigned**
4. Actualiza `cloudinaryService.js` con el nombre correcto

### Error: "Invalid cloud name"

**Causa:** El Cloud Name en `.env` es incorrecto

**Solución:**
1. Ve a Cloudinary Dashboard
2. Copia el **Cloud Name** exactamente como aparece
3. Pégalo en `.env`:
   ```env
   VITE_CLOUDINARY_CLOUD_NAME=tu_nombre_exacto
   ```
4. Reinicia el servidor

### Las imágenes no se ven en OrderView

**Causa:** URLs de Cloudinary bloqueadas o inválidas

**Solución:**
1. Verifica que las URLs en Firestore sean válidas
2. Deben empezar con: `https://res.cloudinary.com/`
3. Abre una URL en el navegador para verificar
4. Revisa que el Access Mode del preset sea `public`

### Error: "File too large"

**Causa:** La imagen supera 10MB

**Solución:**
1. Comprime la imagen antes de subir
2. Usa la función `compressImage()` de cloudinaryService
3. O aumenta el límite (no recomendado)

---

## 📈 Monitoreo

### Dashboard Analytics:
https://cloudinary.com/console/lui/analytics

**Métricas importantes:**
- **Storage used:** Cuánto espacio usas
- **Bandwidth used:** Transferencia mensual
- **Transformations:** Operaciones realizadas

**Alertas:**
- Te notifica cuando te acercas al 80% de tu cuota
- Sin sorpresas ni cobros inesperados

---

## 💡 Optimización Automática

Cloudinary optimiza tus imágenes automáticamente:

### Sin hacer nada:
- ✅ Convierte a WebP en navegadores compatibles
- ✅ Ajusta calidad según conexión del usuario
- ✅ Lazy loading integrado
- ✅ CDN cachea cerca del usuario

### Transformaciones on-the-fly:
```javascript
// Thumbnail de 200x200
https://res.cloudinary.com/demo/image/upload/w_200,h_200,c_fill/sample.jpg

// Calidad baja para preview
https://res.cloudinary.com/demo/image/upload/q_auto:low/sample.jpg

// Auto-crop a cara (si hay persona)
https://res.cloudinary.com/demo/image/upload/g_face,c_fill/sample.jpg
```

Ya está implementado en `cloudinaryService.js`:
```javascript
getOptimizedImageUrl(url, { width: 800, quality: 'auto:good' })
```

---

## 🎓 Recursos

- **Documentación:** https://cloudinary.com/documentation
- **Playground:** https://cloudinary.com/playground
- **Ejemplos:** https://cloudinary.com/demos
- **Soporte:** https://support.cloudinary.com

---

## 🎉 ¡Listo!

Tu app ahora usa Cloudinary en lugar de Firebase Storage:
- ✅ 100% gratuito
- ✅ Sin tarjeta de crédito
- ✅ 25 GB de almacenamiento
- ✅ Optimización automática
- ✅ CDN global

**Próximos pasos:**
1. Crea tu cuenta en Cloudinary
2. Configura el upload preset
3. Actualiza `.env` con tu Cloud Name
4. ¡Empieza a subir fotos!

---

**Actualizado:** 5 de enero de 2026
