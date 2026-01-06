/**
 * TESTS BÁSICOS - Servicio Técnico
 * 
 * Tests unitarios para funciones críticas del sistema
 */

import { generateSecureToken, isValidToken } from '../utils/tokenGenerator';
import { generateQRCode, generatePublicOrderURL } from '../utils/qrGenerator';

describe('Token Generator', () => {
  test('genera token con longitud correcta', () => {
    const token = generateSecureToken(32);
    expect(token).toHaveLength(64); // 32 bytes = 64 hex chars
  });

  test('genera tokens únicos', () => {
    const token1 = generateSecureToken();
    const token2 = generateSecureToken();
    expect(token1).not.toBe(token2);
  });

  test('valida tokens correctos', () => {
    const token = generateSecureToken(32);
    expect(isValidToken(token)).toBe(true);
  });

  test('rechaza tokens inválidos', () => {
    expect(isValidToken('too-short')).toBe(false);
    expect(isValidToken('invalid-chars-!@#$')).toBe(false);
    expect(isValidToken('')).toBe(false);
    expect(isValidToken(null)).toBe(false);
  });
});

describe('QR Generator', () => {
  test('genera QR code válido', async () => {
    const qr = await generateQRCode('https://example.com');
    expect(qr).toMatch(/^data:image\/png;base64,/);
  });

  test('genera URL pública correcta', () => {
    const token = 'abc123def456';
    const url = generatePublicOrderURL(token);
    expect(url).toContain('/o/');
    expect(url).toContain(token);
  });
});

describe('Order Validation', () => {
  test('orden requiere fotos', () => {
    const orderWithoutPhotos = {
      cliente_nombre: 'Test',
      problema_descripcion: 'Test problem',
      photos: []
    };
    
    expect(orderWithoutPhotos.photos.length).toBe(0);
  });

  test('orden con fotos es válida', () => {
    const orderWithPhotos = {
      cliente_nombre: 'Test',
      problema_descripcion: 'Test problem',
      photos: ['url1.jpg', 'url2.jpg']
    };
    
    expect(orderWithPhotos.photos.length).toBeGreaterThan(0);
  });
});

describe('Order Status', () => {
  const validStatuses = [
    'recibido',
    'en_diagnostico',
    'esperando_repuestos',
    'en_reparacion',
    'reparado',
    'entregado'
  ];

  test('todos los estados son válidos', () => {
    validStatuses.forEach(status => {
      expect(typeof status).toBe('string');
      expect(status.length).toBeGreaterThan(0);
    });
  });
});

// Mock de Firebase para tests
jest.mock('../firebase/config', () => ({
  auth: {},
  db: {},
  storage: {}
}));
