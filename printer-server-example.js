/**
 * SERVIDOR LOCAL PARA IMPRESIÓN ESC/POS
 * 
 * Este servidor recibe comandos desde la aplicación web
 * y los envía a la impresora térmica usando comandos ESC/POS nativos.
 * 
 * REQUISITOS:
 * - Node.js instalado
 * - Impresora térmica conectada por USB
 * 
 * INSTALACIÓN:
 * 1. Crear carpeta: mkdir printer-server
 * 2. cd printer-server
 * 3. npm init -y
 * 4. npm install express cors escpos escpos-usb
 * 5. Guardar este archivo como server.js
 * 6. node server.js
 * 
 * PUERTO: 3001
 */

const express = require('express');
const cors = require('cors');
const escpos = require('escpos');

// Configurar adapter USB
escpos.USB = require('escpos-usb');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

/**
 * Endpoint principal de impresión
 * POST /print
 * Body: { order: {...}, qrCodeDataUrl: "..." }
 */
app.post('/print', async (req, res) => {
  try {
    const { order, qrCodeDataUrl } = req.body;

    if (!order) {
      return res.status(400).json({ 
        error: 'Datos de orden requeridos' 
      });
    }

    // Buscar primera impresora USB disponible
    const devices = escpos.USB.findPrinter();
    
    if (devices.length === 0) {
      return res.status(404).json({ 
        error: 'No se encontró impresora térmica conectada',
        help: 'Verifica que la impresora esté encendida y conectada por USB'
      });
    }

    const device = new escpos.USB(devices[0].deviceDescriptor.idVendor, 
                                   devices[0].deviceDescriptor.idProduct);
    
    // Abrir dispositivo
    device.open(function(error){
      if (error) {
        console.error('Error abriendo impresora:', error);
        return res.status(500).json({ 
          error: 'No se pudo abrir la impresora',
          details: error.message 
        });
      }

      const printer = new escpos.Printer(device);

      // Formatear fecha
      const formatDate = (timestamp) => {
        if (!timestamp) return 'N/A';
        try {
          const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
          return date.toLocaleString('es-AR');
        } catch (e) {
          return 'N/A';
        }
      };

      // Imprimir ticket
      printer
        // Inicializar
        .font('a')
        .align('ct')
        .style('b')
        .size(2, 2)
        .text('SERVICIO TECNICO')
        .size(1, 1)
        .text('----------------------------------')
        .text('ORDEN DE SERVICIO')
        .text(`ID: ${order.id?.substring(0, 12) || 'N/A'}`)
        .text(`Fecha: ${formatDate(order.created_at)}`)
        .text('----------------------------------')
        .text('')
        
        // Cliente
        .align('lt')
        .style('b')
        .text('DATOS DEL CLIENTE')
        .style('normal')
        .text(`Nombre: ${order.cliente_nombre}`)
        .text(`Tel: ${order.cliente_telefono}`)
        
      if (order.cliente_email) {
        printer.text(`Email: ${order.cliente_email}`);
      }
      
      printer
        .text('')
        .text('----------------------------------')
        .text('')
        
        // Equipo
        .style('b')
        .text('EQUIPO')
        .style('normal')
        .text(`Tipo: ${order.equipo_tipo}`)
        
      if (order.equipo_marca) {
        printer.text(`Marca: ${order.equipo_marca}`);
      }
      if (order.equipo_modelo) {
        printer.text(`Modelo: ${order.equipo_modelo}`);
      }
      if (order.equipo_serie) {
        printer.text(`Serie: ${order.equipo_serie}`);
      }
      
      printer
        .text('')
        .text('----------------------------------')
        .text('')
        
        // Problema
        .style('b')
        .text('PROBLEMA REPORTADO')
        .style('normal')
        .text(order.problema_descripcion || 'N/A')
        .text('')
        
        // Estado
        .style('b')
        .text('ESTADO ESTETICO')
        .style('normal')
        .text(order.estado_estetico || 'N/A')
        .text('')
        
      // Accesorios
      if (order.accesorios && order.accesorios.length > 0) {
        printer
          .style('b')
          .text('ACCESORIOS')
          .style('normal')
          .text(order.accesorios.join(', '))
          .text('');
      }
      
      printer
        .text('----------------------------------')
        .text('')
        
        // Estado orden
        .align('ct')
        .style('b')
        .size(1, 1)
        .text(`ESTADO: ${order.estado?.toUpperCase() || 'RECIBIDO'}`)
        .size(1, 1)
        .style('normal')
        .text('')
        
      if (order.costo_estimado) {
        printer.text(`Costo Estimado: $${order.costo_estimado.toFixed(2)}`);
      }
      if (order.fecha_estimada_entrega) {
        printer.text(`Entrega Est.: ${order.fecha_estimada_entrega}`);
      }
      
      printer
        .text('')
        .text('----------------------------------')
        .text('')
        
        // QR Code
        .align('ct')
        .style('b')
        .text('ESCANEA PARA VER EL PROGRESO')
        .style('normal')
        .text('')
        
      // Si hay QR, imprimirlo
      if (qrCodeDataUrl) {
        try {
          // Convertir data URL a buffer
          const base64Data = qrCodeDataUrl.replace(/^data:image\/\w+;base64,/, '');
          const buffer = Buffer.from(base64Data, 'base64');
          
          // Imprimir imagen QR
          escpos.Image.load(buffer, function(image){
            printer
              .align('ct')
              .image(image, 'd24')
              .then(() => {
                finalizarImpresion(printer, device, res);
              });
          });
        } catch (imgError) {
          console.error('Error imprimiendo QR:', imgError);
          finalizarImpresion(printer, device, res);
        }
      } else {
        finalizarImpresion(printer, device, res);
      }
    });

  } catch (error) {
    console.error('Error en endpoint de impresión:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
});

/**
 * Finalizar impresión
 */
function finalizarImpresion(printer, device, res) {
  printer
    .text('')
    .align('ct')
    .text('Conserva este ticket')
    .text('para retirar tu equipo')
    .text('')
    .text('¡GRACIAS POR TU CONFIANZA!')
    .text('')
    .text('www.tuservicio.com')
    .text('Tel: 123-456-7890')
    .text('')
    .text('----------------------------------')
    .text('')
    .text('')
    .text('')
    
    // Cortar papel
    .cut()
    .close(() => {
      res.json({ 
        success: true,
        message: 'Ticket impreso correctamente' 
      });
    });
}

/**
 * Endpoint de test
 * GET /test
 */
app.get('/test', (req, res) => {
  try {
    const devices = escpos.USB.findPrinter();
    
    res.json({
      message: 'Servidor de impresión activo',
      printers_found: devices.length,
      printers: devices.map(d => ({
        vendor: d.deviceDescriptor.idVendor,
        product: d.deviceDescriptor.idProduct
      }))
    });
  } catch (error) {
    res.status(500).json({ 
      error: error.message 
    });
  }
});

/**
 * Endpoint de health check
 * GET /health
 */
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK',
    timestamp: new Date().toISOString()
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║  🖨️  SERVIDOR DE IMPRESIÓN ESC/POS       ║
╠════════════════════════════════════════════╣
║  Puerto: ${PORT}                             ║
║  URL: http://localhost:${PORT}             ║
║                                            ║
║  Endpoints:                                ║
║  - POST /print  : Imprimir ticket         ║
║  - GET  /test   : Verificar impresoras    ║
║  - GET  /health : Estado del servidor     ║
╚════════════════════════════════════════════╝

✅ Servidor iniciado correctamente
🔌 Buscando impresoras USB...
  `);

  // Buscar impresoras al inicio
  try {
    const devices = escpos.USB.findPrinter();
    if (devices.length > 0) {
      console.log(`✅ Se encontraron ${devices.length} impresora(s) conectada(s)`);
      devices.forEach((device, idx) => {
        console.log(`   ${idx + 1}. Vendor ID: ${device.deviceDescriptor.idVendor}, Product ID: ${device.deviceDescriptor.idProduct}`);
      });
    } else {
      console.log('⚠️  No se encontraron impresoras conectadas');
      console.log('   Conecta una impresora térmica por USB y reinicia el servidor');
    }
  } catch (error) {
    console.error('❌ Error buscando impresoras:', error.message);
  }
  
  console.log('\n👉 Presiona Ctrl+C para detener el servidor\n');
});

// Manejo de errores globales
process.on('uncaughtException', (error) => {
  console.error('❌ Error no capturado:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promesa rechazada:', reason);
});

module.exports = app;
