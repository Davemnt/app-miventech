import QRCode from 'qrcode';

/**
 * Genera un código QR como Data URL
 * @param {string} text - Texto/URL a codificar
 * @param {Object} options - Opciones de QRCode
 * @returns {Promise<string>} Data URL de la imagen QR
 */
export const generateQRCode = async (text, options = {}) => {
  try {
    const defaultOptions = {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      width: 300,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      ...options
    };
    
    const dataUrl = await QRCode.toDataURL(text, defaultOptions);
    return dataUrl;
  } catch (error) {
    console.error('Error generando QR:', error);
    throw new Error('No se pudo generar el código QR');
  }
};

/**
 * Genera un QR code para imprimir (mayor tamaño)
 * @param {string} text - Texto a codificar
 * @returns {Promise<string>} Data URL del QR
 */
export const generateQRForPrint = async (text) => {
  return generateQRCode(text, {
    width: 400,
    margin: 2
  });
};

/**
 * Genera la URL pública para una orden
 * @param {string} token - Token público de la orden
 * @returns {string} URL completa
 */
export const generatePublicOrderURL = (token) => {
  const baseUrl = window.location.origin;
  return `${baseUrl}/o/${token}`;
};

/**
 * Descarga un QR code como imagen
 * @param {string} dataUrl - Data URL del QR
 * @param {string} filename - Nombre del archivo
 */
export const downloadQRCode = (dataUrl, filename = 'qr-code.png') => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
