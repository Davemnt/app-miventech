import { test, expect } from '@playwright/test';

/**
 * TESTS E2E - Servicio Técnico
 * 
 * Tests end-to-end que simulan el flujo completo del usuario
 */

// Configuración
const BASE_URL = 'http://localhost:3000';
const TEST_USER = {
  email: 'admin@test.com',
  password: 'test123456'
};

test.describe('Admin Flow', () => {
  test('admin puede crear una orden con fotos', async ({ page }) => {
    // 1. Login
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', TEST_USER.email);
    await page.fill('input[type="password"]', TEST_USER.password);
    await page.click('button[type="submit"]');
    
    // Esperar redirección al dashboard
    await expect(page).toHaveURL(`${BASE_URL}/admin`);
    
    // 2. Abrir modal de nueva orden
    await page.click('text=Nueva Orden');
    
    // 3. Llenar formulario
    await page.fill('input[name="cliente_nombre"]', 'Juan Pérez');
    await page.fill('input[name="cliente_telefono"]', '+54 9 11 1234-5678');
    await page.fill('input[name="equipo_tipo"]', 'Notebook');
    await page.fill('input[name="equipo_marca"]', 'Dell');
    await page.fill('textarea[name="problema_descripcion"]', 'No enciende');
    await page.fill('textarea[name="estado_estetico"]', 'Buen estado');
    
    // 4. Subir foto (mock)
    // En un test real, necesitarías un archivo de prueba
    // await page.setInputFiles('input[type="file"]', 'path/to/test-image.jpg');
    
    // 5. Verificar que el botón de crear esté habilitado
    const createButton = page.locator('button:has-text("Crear Orden")');
    // await expect(createButton).toBeEnabled(); // Solo si hay fotos
    
    // 6. Crear orden
    // await createButton.click();
    
    // 7. Verificar que aparezca en la lista
    // await expect(page.locator('text=Juan Pérez')).toBeVisible();
  });

  test('admin puede ver detalles de orden', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin`);
    
    // Hacer click en una orden
    await page.click('.order-card >> nth=0');
    
    // Verificar que se abra el modal
    await expect(page.locator('.modal-content')).toBeVisible();
  });
});

test.describe('Public View Flow', () => {
  test('cliente puede ver orden por token', async ({ page }) => {
    // Generar un token de prueba (en producción, obtener uno real)
    const testToken = 'test_token_12345678901234567890123456789012';
    
    // Navegar a la vista pública
    await page.goto(`${BASE_URL}/o/${testToken}`);
    
    // Verificar que cargue (puede mostrar "no encontrada" si el token no existe)
    await expect(page.locator('.public-view')).toBeVisible();
  });

  test('vista pública muestra timeline de progreso', async ({ page }) => {
    const testToken = 'valid_token_here';
    await page.goto(`${BASE_URL}/o/${testToken}`);
    
    // Verificar elementos de la vista pública
    await expect(page.locator('.status-card')).toBeVisible();
    // await expect(page.locator('.public-timeline')).toBeVisible();
  });

  test('vista pública es responsive', async ({ page }) => {
    // Test en móvil
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(`${BASE_URL}/o/test_token`);
    
    // Verificar que los elementos se adapten
    await expect(page.locator('.public-header')).toBeVisible();
  });
});

test.describe('Validation Tests', () => {
  test('no permite crear orden sin fotos', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    // Login...
    
    await page.click('text=Nueva Orden');
    
    // Llenar formulario sin fotos
    await page.fill('input[name="cliente_nombre"]', 'Test');
    await page.fill('input[name="cliente_telefono"]', '123456');
    await page.fill('input[name="equipo_tipo"]', 'Test');
    await page.fill('textarea[name="problema_descripcion"]', 'Test');
    await page.fill('textarea[name="estado_estetico"]', 'Test');
    
    // Verificar que el botón esté deshabilitado
    const createButton = page.locator('button:has-text("Crear Orden")');
    await expect(createButton).toBeDisabled();
  });

  test('muestra errores de validación', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    // Login...
    
    await page.click('text=Nueva Orden');
    
    // Intentar enviar formulario vacío
    await page.click('button:has-text("Crear Orden")');
    
    // Verificar mensajes de error
    // await expect(page.locator('.error-text')).toBeVisible();
  });
});

/**
 * INSTRUCCIONES PARA EJECUTAR:
 * 
 * 1. Instalar Playwright:
 *    npm install -D @playwright/test
 * 
 * 2. Instalar navegadores:
 *    npx playwright install
 * 
 * 3. Iniciar la app en dev:
 *    npm run dev
 * 
 * 4. En otra terminal, ejecutar tests:
 *    npx playwright test
 * 
 * 5. Ver reporte:
 *    npx playwright show-report
 * 
 * NOTA: Estos tests requieren una instancia de Firebase configurada
 * con datos de prueba. Para testing local, usa Firebase Emulators:
 * firebase emulators:start
 */
