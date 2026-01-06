/**
 * UTILIDAD PARA IMPRESIÓN DE TICKETS TÉRMICOS ESC/POS 80mm
 * 
 * IMPORTANTE: La impresión desde el navegador a impresoras térmicas tiene limitaciones.
 * 
 * OPCIONES DE IMPLEMENTACIÓN:
 * 
 * 1. OPCIÓN SIMPLE (MVP): Usar window.print() con CSS específico para impresión
 *    - Ventaja: Funciona sin configuración adicional
 *    - Desventaja: Menos control sobre el formato térmico
 * 
 * 2. OPCIÓN AVANZADA: Servidor local/bridge que recibe comandos ESC/POS
 *    - Ventaja: Control total, comandos ESC/POS nativos
 *    - Desventaja: Requiere app local corriendo
 * 
 * 3. OPCIÓN BLUETOOTH/USB: Web Serial API / Web Bluetooth API
 *    - Ventaja: Comunicación directa con impresora
 *    - Desventaja: Soporte limitado de navegadores, permisos
 * 
 * Este archivo implementa las 3 opciones con instrucciones.
 */

import { format } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * OPCIÓN 1: Impresión Simple con window.print()
 * Genera un HTML temporal y lo imprime
 */
export const printTicket = async (order) => {
  try {
    // Crear ventana de impresión
    const printWindow = window.open('', '_blank');
    
    if (!printWindow) {
      throw new Error('No se pudo abrir ventana de impresión. Verifica los pop-ups.');
    }

    const formatDate = (timestamp) => {
      if (!timestamp) return 'N/A';
      try {
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return format(date, "dd/MM/yyyy HH:mm", { locale: es });
      } catch (error) {
        return 'N/A';
      }
    };

    // Generar HTML del ticket
    const ticketHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Ticket - Orden ${order.id}</title>
        <style>
          @media print {
            @page {
              size: 80mm auto;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
            }
          }
          
          body {
            font-family: 'Courier New', monospace;
            font-size: 12px;
            line-height: 1.4;
            padding: 10mm;
            max-width: 72mm;
            margin: 0 auto;
          }
          
          .header {
            text-align: center;
            border-bottom: 2px dashed #000;
            padding-bottom: 8px;
            margin-bottom: 12px;
          }
          
          .header h1 {
            font-size: 18px;
            margin: 0 0 8px 0;
            font-weight: bold;
          }
          
          .header p {
            margin: 2px 0;
            font-size: 11px;
          }
          
          .section {
            margin: 12px 0;
            border-bottom: 1px dashed #000;
            padding-bottom: 8px;
          }
          
          .section:last-child {
            border-bottom: 2px dashed #000;
          }
          
          .label {
            font-weight: bold;
            display: inline-block;
            width: 100px;
          }
          
          .value {
            display: inline-block;
          }
          
          .row {
            margin: 4px 0;
          }
          
          .qr-section {
            text-align: center;
            margin: 16px 0;
            padding: 12px 0;
            border: 2px solid #000;
          }
          
          .qr-section img {
            max-width: 200px;
            height: auto;
          }
          
          .qr-instructions {
            font-size: 10px;
            margin-top: 8px;
            text-align: center;
          }
          
          .footer {
            text-align: center;
            margin-top: 16px;
            font-size: 10px;
            border-top: 2px dashed #000;
            padding-top: 8px;
          }
          
          .status-badge {
            display: inline-block;
            padding: 4px 12px;
            background: #000;
            color: #fff;
            border-radius: 4px;
            font-weight: bold;
            font-size: 14px;
            margin: 8px 0;
          }
          
          .highlight {
            font-size: 14px;
            font-weight: bold;
            text-align: center;
            margin: 12px 0;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🔧 SERVICIO TÉCNICO</h1>
          <p>ORDEN DE SERVICIO</p>
          <p>Fecha: ${formatDate(order.created_at)}</p>
          <p>ID: ${order.id?.substring(0, 12)}</p>
        </div>

        <div class="section">
          <div class="row">
            <span class="label">Cliente:</span>
            <span class="value">${order.cliente_nombre}</span>
          </div>
          <div class="row">
            <span class="label">Teléfono:</span>
            <span class="value">${order.cliente_telefono}</span>
          </div>
          ${order.cliente_email ? `
          <div class="row">
            <span class="label">Email:</span>
            <span class="value">${order.cliente_email}</span>
          </div>
          ` : ''}
        </div>

        <div class="section">
          <div class="row">
            <span class="label">Equipo:</span>
            <span class="value">${order.equipo_tipo}</span>
          </div>
          ${order.equipo_marca ? `
          <div class="row">
            <span class="label">Marca:</span>
            <span class="value">${order.equipo_marca}</span>
          </div>
          ` : ''}
          ${order.equipo_modelo ? `
          <div class="row">
            <span class="label">Modelo:</span>
            <span class="value">${order.equipo_modelo}</span>
          </div>
          ` : ''}
          ${order.equipo_serie ? `
          <div class="row">
            <span class="label">Serie:</span>
            <span class="value">${order.equipo_serie}</span>
          </div>
          ` : ''}
        </div>

        <div class="section">
          <div class="row">
            <span class="label">Problema:</span>
          </div>
          <div style="margin-top: 8px;">
            ${order.problema_descripcion}
          </div>
        </div>

        <div class="section">
          <div class="row">
            <span class="label">Estado:</span>
          </div>
          <div style="margin-top: 8px;">
            ${order.estado_estetico}
          </div>
        </div>

        ${order.accesorios && order.accesorios.length > 0 ? `
        <div class="section">
          <div class="row">
            <span class="label">Accesorios:</span>
          </div>
          <div style="margin-top: 8px;">
            ${order.accesorios.join(', ')}
          </div>
        </div>
        ` : ''}

        <div class="section">
          <div class="row">
            <span class="label">Estado Orden:</span>
            <span class="status-badge">${order.estado.toUpperCase()}</span>
          </div>
          ${order.costo_estimado ? `
          <div class="row">
            <span class="label">Costo Est.:</span>
            <span class="value">$${order.costo_estimado.toFixed(2)}</span>
          </div>
          ` : ''}
          ${order.fecha_estimada_entrega ? `
          <div class="row">
            <span class="label">Entrega Est.:</span>
            <span class="value">${format(new Date(order.fecha_estimada_entrega), "dd/MM/yyyy")}</span>
          </div>
          ` : ''}
        </div>

        <div class="qr-section">
          <p style="margin: 0 0 8px 0; font-weight: bold;">ESCANEA PARA VER EL PROGRESO</p>
          ${order.qrCodeDataUrl ? `
            <img src="${order.qrCodeDataUrl}" alt="QR Code" />
          ` : '<p>QR no disponible</p>'}
          <p class="qr-instructions">
            Escanea este código QR para<br>
            ver el estado de tu equipo<br>
            en tiempo real
          </p>
        </div>

        <div class="footer">
          <p style="font-weight: bold; font-size: 11px;">¡GRACIAS POR TU CONFIANZA!</p>
          <p>Conserva este ticket</p>
          <p>Para retiro del equipo es necesario presentar este ticket</p>
          <p style="margin-top: 8px;">www.ejemplo.com | 📞 Tel: 123-456-7890</p>
        </div>

        <script>
          // Auto-imprimir cuando la página cargue
          window.onload = function() {
            setTimeout(function() {
              window.print();
              // Cerrar ventana después de imprimir
              window.onafterprint = function() {
                window.close();
              };
            }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(ticketHTML);
    printWindow.document.close();

  } catch (error) {
    console.error('Error imprimiendo ticket:', error);
    throw error;
  }
};

/**
 * OPCIÓN 2: Servidor Local ESC/POS Bridge
 * Requiere un pequeño servidor Node.js local que reciba comandos y los envíe a la impresora
 * 
 * INSTRUCCIONES:
 * 1. Crear un servidor local con Express + escpos
 * 2. npm install express escpos escpos-usb
 * 3. El servidor escucha en http://localhost:3001/print
 * 4. Recibe JSON con datos de la orden
 * 5. Genera comandos ESC/POS y envía a la impresora
 */
export const printTicketESCPOS = async (order) => {
  try {
    const response = await fetch('http://localhost:3001/print', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(order)
    });

    if (!response.ok) {
      throw new Error('Error en servidor de impresión');
    }

    return await response.json();
  } catch (error) {
    console.error('Error imprimiendo con ESC/POS:', error);
    throw new Error('Asegúrate de que el servidor de impresión esté corriendo en http://localhost:3001');
  }
};

/**
 * OPCIÓN 3: Web Serial API (USB)
 * Comunicación directa con impresora USB
 * Requiere navegador compatible (Chrome/Edge)
 */
export const printTicketWebSerial = async (order) => {
  try {
    // Verificar soporte
    if (!('serial' in navigator)) {
      throw new Error('Web Serial API no soportada en este navegador. Usa Chrome o Edge.');
    }

    // Solicitar puerto serial
    const port = await navigator.serial.requestPort();
    
    // Abrir conexión
    await port.open({ baudRate: 9600 });

    // Generar comandos ESC/POS básicos
    const encoder = new TextEncoder();
    const writer = port.writable.getWriter();

    // ESC/POS commands
    const ESC = '\x1B';
    const GS = '\x1D';
    
    // Inicializar impresora
    await writer.write(encoder.encode(ESC + '@'));
    
    // Título centrado y grande
    await writer.write(encoder.encode(ESC + 'a' + '\x01')); // Centrar
    await writer.write(encoder.encode(GS + '!' + '\x11')); // Doble tamaño
    await writer.write(encoder.encode('SERVICIO TECNICO\n'));
    await writer.write(encoder.encode(GS + '!' + '\x00')); // Tamaño normal
    
    // Información de orden
    await writer.write(encoder.encode(ESC + 'a' + '\x00')); // Alinear izquierda
    await writer.write(encoder.encode(`\nCliente: ${order.cliente_nombre}\n`));
    await writer.write(encoder.encode(`Telefono: ${order.cliente_telefono}\n`));
    await writer.write(encoder.encode(`Equipo: ${order.equipo_tipo}\n`));
    await writer.write(encoder.encode(`Problema: ${order.problema_descripcion}\n\n`));
    
    // Línea separadora
    await writer.write(encoder.encode('--------------------------------\n'));
    
    // Instrucciones QR
    await writer.write(encoder.encode(ESC + 'a' + '\x01')); // Centrar
    await writer.write(encoder.encode('\nEscane el QR en su ticket\n'));
    await writer.write(encoder.encode('para ver el progreso\n\n'));
    
    // Cortar papel
    await writer.write(encoder.encode(GS + 'V' + '\x41' + '\x03'));
    
    // Liberar escritor y cerrar puerto
    writer.releaseLock();
    await port.close();

    alert('✅ Ticket impreso correctamente');

  } catch (error) {
    console.error('Error con Web Serial API:', error);
    throw error;
  }
};

/**
 * Exportar función principal que intenta las diferentes opciones
 */
export default printTicket;
