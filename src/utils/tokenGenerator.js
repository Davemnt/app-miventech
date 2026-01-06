// Utilidad para generar tokens seguros
// Usa crypto.randomBytes en Node.js o Web Crypto API en el navegador

/**
 * Genera un token público aleatorio y seguro
 * @param {number} length - Longitud del token en bytes (default: 32)
 * @returns {string} Token en formato hexadecimal
 */
export const generateSecureToken = (length = 32) => {
  // Usar Web Crypto API disponible en navegadores modernos
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  
  // Convertir a hexadecimal
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * Genera un ID único para documentos
 * @returns {string} ID único
 */
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Valida que un token tenga el formato correcto
 * @param {string} token - Token a validar
 * @returns {boolean}
 */
export const isValidToken = (token) => {
  return typeof token === 'string' && 
         token.length >= 32 && 
         /^[a-f0-9]+$/.test(token);
};
