/**
 * Servicio de Cloudinary para subida de imágenes
 * 100% GRATUITO - Sin tarjeta de crédito
 * 25 GB de almacenamiento + 25 GB/mes de ancho de banda
 */

const CLOUDINARY_UPLOAD_PRESET = 'fix_tech_preset'; // Preset unsigned
const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'demo';

/**
 * Sube una imagen a Cloudinary
 * @param {File} file - Archivo de imagen
 * @param {string} folder - Carpeta en Cloudinary (ej: "orders/123/photos")
 * @param {Function} onProgress - Callback para progreso (0-100)
 * @returns {Promise<string>} URL de la imagen subida
 */
export const uploadImageToCloudinary = async (file, folder = 'orders', onProgress = null) => {
  try {
    // Validar que sea una imagen
    if (!file.type.startsWith('image/')) {
      throw new Error('El archivo debe ser una imagen');
    }

    // Validar tamaño (máximo 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new Error('La imagen no debe superar los 10MB');
    }

    // Crear FormData
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', folder);
    
    // Configurar transformaciones para optimizar
    formData.append('transformation', JSON.stringify({
      quality: 'auto:good',
      fetch_format: 'auto'
    }));

    // Subir con XMLHttpRequest para tener progreso
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      
      // Escuchar progreso
      if (onProgress) {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const percentComplete = Math.round((e.loaded / e.total) * 100);
            onProgress(percentComplete);
          }
        });
      }

      // Manejar respuesta
      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          resolve(response.secure_url);
        } else {
          reject(new Error(`Error al subir imagen: ${xhr.status}`));
        }
      });

      // Manejar errores
      xhr.addEventListener('error', () => {
        reject(new Error('Error de red al subir la imagen'));
      });

      // Realizar la petición
      xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`);
      xhr.send(formData);
    });

  } catch (error) {
    console.error('Error en uploadImageToCloudinary:', error);
    throw error;
  }
};

/**
 * Sube múltiples imágenes a Cloudinary
 * @param {File[]} files - Array de archivos de imagen
 * @param {string} folder - Carpeta en Cloudinary
 * @param {Function} onProgress - Callback para progreso general (0-100)
 * @returns {Promise<string[]>} Array de URLs de las imágenes subidas
 */
export const uploadMultipleImages = async (files, folder = 'orders', onProgress = null) => {
  if (!files || files.length === 0) {
    throw new Error('No hay archivos para subir');
  }

  const urls = [];
  const totalFiles = files.length;
  let completedFiles = 0;

  for (const file of files) {
    try {
      // Callback de progreso individual
      const fileProgress = (progress) => {
        if (onProgress) {
          // Progreso total = (archivos completados + progreso actual) / total
          const totalProgress = Math.round(
            ((completedFiles + (progress / 100)) / totalFiles) * 100
          );
          onProgress(totalProgress);
        }
      };

      const url = await uploadImageToCloudinary(file, folder, fileProgress);
      urls.push(url);
      completedFiles++;

      // Actualizar progreso al completar el archivo
      if (onProgress) {
        onProgress(Math.round((completedFiles / totalFiles) * 100));
      }

    } catch (error) {
      console.error(`Error al subir ${file.name}:`, error);
      throw new Error(`Error al subir ${file.name}: ${error.message}`);
    }
  }

  return urls;
};

/**
 * Elimina una imagen de Cloudinary (requiere backend con API key)
 * NOTA: La eliminación desde el frontend no es segura
 * Por ahora, las imágenes permanecen en Cloudinary
 * @param {string} publicId - ID público de la imagen en Cloudinary
 */
export const deleteImageFromCloudinary = async (publicId) => {
  // Esta función requiere un backend con la API key de Cloudinary
  // Por ahora, no implementamos eliminación para mantenerlo simple
  console.warn('La eliminación de imágenes requiere un backend. Las imágenes permanecerán en Cloudinary.');
  return false;
};

/**
 * Obtiene una URL optimizada de Cloudinary
 * @param {string} url - URL original de Cloudinary
 * @param {Object} options - Opciones de transformación
 * @returns {string} URL optimizada
 */
export const getOptimizedImageUrl = (url, options = {}) => {
  const {
    width = 800,
    height = null,
    quality = 'auto:good',
    format = 'auto'
  } = options;

  if (!url || !url.includes('cloudinary.com')) {
    return url;
  }

  // Construir transformación
  let transformation = `w_${width},q_${quality},f_${format}`;
  if (height) {
    transformation += `,h_${height},c_fill`;
  }

  // Insertar transformación en la URL
  return url.replace('/upload/', `/upload/${transformation}/`);
};

/**
 * Comprime una imagen antes de subirla (opcional)
 * @param {File} file - Archivo de imagen
 * @param {number} maxWidth - Ancho máximo en píxeles
 * @param {number} quality - Calidad (0-1)
 * @returns {Promise<File>} Archivo comprimido
 */
export const compressImage = async (file, maxWidth = 1920, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Redimensionar si es necesario
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now()
              });
              resolve(compressedFile);
            } else {
              reject(new Error('Error al comprimir la imagen'));
            }
          },
          'image/jpeg',
          quality
        );
      };

      img.onerror = () => reject(new Error('Error al cargar la imagen'));
      img.src = e.target.result;
    };

    reader.onerror = () => reject(new Error('Error al leer el archivo'));
    reader.readAsDataURL(file);
  });
};

export default {
  uploadImageToCloudinary,
  uploadMultipleImages,
  deleteImageFromCloudinary,
  getOptimizedImageUrl,
  compressImage
};
