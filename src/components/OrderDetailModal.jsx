import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { 
  getOrderHistory, 
  addHistoryEntry, 
  updateOrder 
} from '../services/orderService';
import { uploadMultiplePhotos } from '../services/storageService';
import { generateQRCode, generatePublicOrderURL } from '../utils/qrGenerator';
import { printTicket } from '../utils/printer';
import AdminUpdateStatus from './AdminUpdateStatus';
import './OrderDetailModal.css';

const OrderDetailModal = ({ order, onClose, onOrderUpdated }) => {
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [showAddHistory, setShowAddHistory] = useState(false);
  const [qrCode, setQrCode] = useState(null);
  const [showQR, setShowQR] = useState(false);
  
  // Edición de orden
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({
    estado: order.estado,
    prioridad: order.prioridad,
    costo_estimado: order.costo_estimado || '',
    costo_final: order.costo_final || '',
    fecha_estimada_entrega: order.fecha_estimada_entrega || '',
    notas_internas: order.notas_internas || ''
  });

  useEffect(() => {
    loadHistory();
    loadQRCode();
  }, [order.id]);

  const loadHistory = async () => {
    try {
      setLoadingHistory(true);
      const data = await getOrderHistory(order.id);
      setHistory(data);
    } catch (error) {
      console.error('Error cargando historial:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const loadQRCode = async () => {
    try {
      const url = generatePublicOrderURL(order.token_publico);
      const qr = await generateQRCode(url);
      setQrCode(qr);
    } catch (error) {
      console.error('Error generando QR:', error);
    }
  };

  const handleUpdateOrder = async () => {
    try {
      await updateOrder(order.id, editData);
      const updatedOrder = { ...order, ...editData };
      onOrderUpdated(updatedOrder);
      setEditing(false);
      alert('✅ Orden actualizada');
    } catch (error) {
      console.error('Error actualizando orden:', error);
      alert('❌ Error actualizando orden');
    }
  };

  const handlePrintTicket = async () => {
    try {
      await printTicket({
        ...order,
        qrCodeDataUrl: qrCode
      });
    } catch (error) {
      console.error('Error imprimiendo ticket:', error);
      alert('❌ Error imprimiendo ticket: ' + error.message);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return format(date, "dd/MM/yyyy HH:mm", { locale: es });
    } catch (error) {
      return 'N/A';
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      recibido: '#2196F3',
      en_diagnostico: '#FF9800',
      esperando_repuestos: '#9C27B0',
      en_reparacion: '#FFC107',
      reparado: '#4CAF50',
      entregado: '#607D8B'
    };
    return colors[status] || '#999';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <h2>📋 Orden #{order.id?.substring(0, 8)}</h2>
            <span 
              className="status-badge-large" 
              style={{ backgroundColor: getStatusColor(order.estado) }}
            >
              {order.estado}
            </span>
          </div>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Actions Bar */}
          <div className="actions-bar">
            <button 
              className="btn-action btn-print"
              onClick={handlePrintTicket}
            >
              🖨️ Imprimir Ticket
            </button>
            <button 
              className="btn-action btn-qr"
              onClick={() => setShowQR(!showQR)}
            >
              📱 {showQR ? 'Ocultar' : 'Mostrar'} QR
            </button>
            <button 
              className="btn-action btn-history"
              onClick={() => setShowAddHistory(!showAddHistory)}
            >
              ➕ Añadir Progreso
            </button>
            <button 
              className="btn-action btn-edit"
              onClick={() => setEditing(!editing)}
            >
              ✏️ {editing ? 'Cancelar' : 'Editar'}
            </button>
          </div>

          {/* QR Code Display */}
          {showQR && qrCode && (
            <div className="qr-display">
              <h3>Código QR para Cliente</h3>
              <img src={qrCode} alt="QR Code" className="qr-image" />
              <p className="qr-url">{generatePublicOrderURL(order.token_publico)}</p>
              <button 
                className="btn-copy"
                onClick={() => {
                  navigator.clipboard.writeText(generatePublicOrderURL(order.token_publico));
                  alert('✅ URL copiada al portapapeles');
                }}
              >
                📋 Copiar URL
              </button>
            </div>
          )}

          {/* Main Content Grid */}
          <div className="detail-grid">
            {/* Left Column - Information */}
            <div className="detail-column">
              {/* Cliente */}
              <section className="detail-section">
                <h3>👤 Cliente</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Nombre:</label>
                    <span>{order.cliente_nombre}</span>
                  </div>
                  <div className="info-item">
                    <label>Teléfono:</label>
                    <span>{order.cliente_telefono}</span>
                  </div>
                  {order.cliente_email && (
                    <div className="info-item">
                      <label>Email:</label>
                      <span>{order.cliente_email}</span>
                    </div>
                  )}
                </div>
              </section>

              {/* Equipo */}
              <section className="detail-section">
                <h3>🔧 Equipo</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Tipo:</label>
                    <span>{order.equipo_tipo}</span>
                  </div>
                  <div className="info-item">
                    <label>Marca:</label>
                    <span>{order.equipo_marca || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <label>Modelo:</label>
                    <span>{order.equipo_modelo || 'N/A'}</span>
                  </div>
                  {order.equipo_serie && (
                    <div className="info-item">
                      <label>Serie:</label>
                      <span>{order.equipo_serie}</span>
                    </div>
                  )}
                </div>
              </section>

              {/* Problema */}
              <section className="detail-section">
                <h3>📝 Problema Reportado</h3>
                <p className="problem-description">{order.problema_descripcion}</p>
              </section>

              {/* Estado Estético */}
              <section className="detail-section">
                <h3>✨ Estado Estético</h3>
                <p className="problem-description">{order.estado_estetico}</p>
              </section>

              {/* Accesorios */}
              {order.accesorios && order.accesorios.length > 0 && (
                <section className="detail-section">
                  <h3>📦 Accesorios</h3>
                  <ul className="accessories-list">
                    {order.accesorios.map((acc, idx) => (
                      <li key={idx}>{acc}</li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Fotos al Recibir */}
              <section className="detail-section">
                <h3>📷 Fotos al Recibir ({order.photos?.length || 0})</h3>
                <div className="photo-gallery">
                  {order.photos?.map((photo, idx) => (
                    <a 
                      key={idx} 
                      href={photo} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="photo-thumb"
                    >
                      <img src={photo} alt={`Foto ${idx + 1}`} />
                    </a>
                  ))}
                </div>
              </section>

              {/* Edit Form */}
              {editing && (
                <section className="detail-section edit-section">
                  <h3>✏️ Editar Orden</h3>
                  <div className="edit-form">
                    <div className="form-group">
                      <label>Estado:</label>
                      <select
                        value={editData.estado}
                        onChange={(e) => setEditData({...editData, estado: e.target.value})}
                      >
                        <option value="recibido">Recibido</option>
                        <option value="en_diagnostico">En Diagnóstico</option>
                        <option value="esperando_repuestos">Esperando Repuestos</option>
                        <option value="en_reparacion">En Reparación</option>
                        <option value="reparado">Reparado</option>
                        <option value="entregado">Entregado</option>
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>Prioridad:</label>
                      <select
                        value={editData.prioridad}
                        onChange={(e) => setEditData({...editData, prioridad: e.target.value})}
                      >
                        <option value="baja">Baja</option>
                        <option value="normal">Normal</option>
                        <option value="alta">Alta</option>
                        <option value="urgente">Urgente</option>
                      </select>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Costo Estimado:</label>
                        <input
                          type="number"
                          value={editData.costo_estimado}
                          onChange={(e) => setEditData({...editData, costo_estimado: e.target.value})}
                          step="0.01"
                        />
                      </div>
                      <div className="form-group">
                        <label>Costo Final:</label>
                        <input
                          type="number"
                          value={editData.costo_final}
                          onChange={(e) => setEditData({...editData, costo_final: e.target.value})}
                          step="0.01"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Fecha Estimada Entrega:</label>
                      <input
                        type="date"
                        value={editData.fecha_estimada_entrega}
                        onChange={(e) => setEditData({...editData, fecha_estimada_entrega: e.target.value})}
                      />
                    </div>

                    <div className="form-group">
                      <label>Notas Internas:</label>
                      <textarea
                        value={editData.notas_internas}
                        onChange={(e) => setEditData({...editData, notas_internas: e.target.value})}
                        rows="4"
                      />
                    </div>

                    <button className="btn-save" onClick={handleUpdateOrder}>
                      💾 Guardar Cambios
                    </button>
                  </div>
                </section>
              )}
            </div>

            {/* Right Column - History */}
            <div className="detail-column">
              <section className="detail-section history-section">
                <h3>📅 Historial de Progreso</h3>
                
                {showAddHistory && (
                  <AdminUpdateStatus
                    order={order}
                    onHistoryAdded={(updatedOrder) => {
                      loadHistory();
                      setShowAddHistory(false);
                      onOrderUpdated(updatedOrder);
                    }}
                    onClose={() => setShowAddHistory(false)}
                  />
                )}

                <div className="timeline">
                  {loadingHistory ? (
                    <p>Cargando historial...</p>
                  ) : history.length === 0 ? (
                    <p>No hay entradas en el historial</p>
                  ) : (
                    history.map((entry, idx) => (
                      <HistoryEntry key={entry.id || idx} entry={entry} />
                    ))
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Componente para mostrar entrada de historial
const HistoryEntry = ({ entry }) => {
  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return format(date, "dd/MM/yyyy HH:mm", { locale: es });
    } catch (error) {
      return 'N/A';
    }
  };

  return (
    <div className="timeline-entry">
      <div className="timeline-dot"></div>
      <div className="timeline-content">
        <div className="timeline-header">
          <strong>{entry.tecnico_nombre}</strong>
          <span className="timeline-date">{formatDate(entry.timestamp)}</span>
        </div>
        {entry.estado && (
          <div className="timeline-badge">Estado: {entry.estado}</div>
        )}
        <p className="timeline-note">{entry.nota}</p>
        {entry.photos && entry.photos.length > 0 && (
          <div className="timeline-photos">
            {entry.photos.map((photo, idx) => (
              <a 
                key={idx} 
                href={photo} 
                target="_blank" 
                rel="noopener noreferrer"
                className="timeline-photo-thumb"
              >
                <img src={photo} alt={`Foto ${idx + 1}`} />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderDetailModal;
