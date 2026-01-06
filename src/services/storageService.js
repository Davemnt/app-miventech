import { uploadImageToCloudinary } from './cloudinaryService';

/**
 * SERVICIO PARA GESTIÓN DE ALMACENAMIENTO DE IMÁGENES
 * Usa Cloudinary (100% GRATUITO - Sin tarjeta de crédito)
 * 25 GB almacenamiento + 25 GB/mes transferencia
 */

/**
 * Sube una foto a Cloudinary
 * @param {File} file - Archivo a subir
 * @param {string} orderId - ID de la orden
 * @param {string} folder - Carpeta (photos o history/timestamp)
 * @param {Function} onProgress - Callback de progreso (opcional)
 * @returns {Promise<string>} URL de la imagen subida
 */
export const uploadPhoto = async (file, orderId, folder = 'photos', onProgress = null) => {
  try {
    // Validar que sea una imagen
    if (!file.type.startsWith('image/')) {
      throw new Error('El archivo debe ser una imagen');
    }
    
    // Validar tamaño (máx 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new Error('La imagen no puede superar los 10MB');
    }
    
    // Construir carpeta en Cloudinary
    const cloudinaryFolder = `orders/${orderId}/${folder}`;
    
    // Subir a Cloudinary
    const url = await uploadImageToCloudinary(file, cloudinaryFolder, onProgress);
    
    return url;
  } catch (error) {
    console.error('Error en uploadPhoto:', error);
    throw error;
  }
};

/**
 * Sube múltiples fotos a Cloudinary
 * @param {Array<File>} files - Array de archivos
 * @param {string} orderId - ID de la orden
 * @param {string} folder - Carpeta destino
 * @param {Function} onProgressAll - Callback con progreso total
 * @returns {Promise<Array<string>>} Array de URLs
 */
export const uploadMultiplePhotos = async (files, orderId, folder = 'photos', onProgressAll = null) => {
  try {
    const urls = [];
    const total = files.length;
    let completed = 0;
    
    // Subir fotos secuencialmente para mejor control de progreso
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      const url = await uploadPhoto(file, orderId, folder, (fileProgress) => {
        // Calcular progreso total
        if (onProgressAll) {
          const totalProgress = Math.round(
            ((completed + (fileProgress / 100)) / total) * 100
          );
          onProgressAll(totalProgress);
        }
      });
      
      urls.push(url);
      completed++;
      
      // Actualizar progreso al completar archivo
      if (onProgressAll) {
        onProgressAll(Math.round((completed / total) * 100));
      }
    }
    
    return urls;
  } catch (error) {
    console.error('Error subiendo múltiples fotos:', error);
    throw error;
  }
};

/**
 * Elimina una foto (No implementado para Cloudinary frontend)
 * NOTA: La eliminación en Cloudinary requiere API key desde backend
 * Las imágenes permanecerán en Cloudinary hasta que uses el dashboard
 * @param {string} photoUrl - URL de la foto a eliminar
 * @returns {Promise<void>}
 */
export const deletePhoto = async (photoUrl) => {
  console.warn('La eliminación de imágenes de Cloudinary requiere backend.');
  console.warn('Elimina manualmente desde: https://cloudinary.com/console/media_library');
  return Promise.resolve();
};

/**
 * Obtiene metadatos de una imagen
 * @param {File} file - Archivo de imagen
 * @returns {Promise<Object>} Metadatos extraídos
 */
export const extractImageMetadata = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const metadata = {
          name: file.name,
          size: file.size,
          type: file.type,
          lastModified: new Date(file.lastModified),
        };
        resolve(metadata);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

/**
 * Redimensiona una imagen antes de subirla (optimización)
 * @param {File} file - Archivo de imagen
 * @param {number} maxWidth - Ancho máximo
 * @param {number} maxHeight - Alto máximo
 * @returns {Promise<Blob>} Imagen redimensionada
 */
export const resizeImage = async (file, maxWidth = 1920, maxHeight = 1080) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // Calcular nuevas dimensiones manteniendo aspect ratio
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Error redimensionando imagen'));
            }
          },
          file.type,
          0.92 // Calidad
        );
      };
      
      img.onerror = () => reject(new Error('Error cargando imagen'));
    };
    
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Genera preview de una imagen
 * @param {File} file - Archivo de imagen
 * @returns {Promise<string>} Data URL del preview
 */
export const generatePreview = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};
