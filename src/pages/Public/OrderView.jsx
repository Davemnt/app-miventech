import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc, collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import './OrderView.css';

const OrderView = () => {
  const { token } = useParams();
  const [order, setOrder] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadOrderByToken();
  }, [token]);

  const loadOrderByToken = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!token || token.length < 32) {
        setError('Token inválido. Por favor, escanea el código QR nuevamente.');
        return;
      }
      
      // MÉTODO 1: Consulta directa (requiere leer todos los documentos)
      // NOTA: En producción, usar Cloud Function getOrderByToken() para mejor seguridad
      const ordersRef = collection(db, 'orders');
      const snapshot = await getDocs(ordersRef);
      
      let foundOrder = null;
      snapshot.forEach(doc => {
        const data = doc.data();
        if (data.token_publico === token) {
          foundOrder = { id: doc.id, ...data };
        }
      });
      
      if (!foundOrder) {
        setError('❌ Orden no encontrada. Verifica que el código QR sea correcto.');
        setLoading(false);
        return;
      }
      
      setOrder(foundOrder);
      
      // Cargar historial de la orden
      try {
        const historyRef = collection(db, 'orders', foundOrder.id, 'history');
        const historyQuery = query(historyRef, orderBy('timestamp', 'asc'));
        const historySnapshot = await getDocs(historyQuery);
        const historyData = historySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setHistory(historyData);
      } catch (histError) {
        console.warn('Error cargando historial:', histError);
        // Continuar aunque falle el historial
        setHistory([]);
      }
      
    } catch (err) {
      console.error('Error cargando orden:', err);
      
      // Mensajes de error específicos
      if (err.code === 'permission-denied') {
        setError('🔒 No tienes permiso para ver esta orden. Contacta al administrador.');
      } else if (err.code === 'unavailable') {
        setError('🌐 Sin conexión a internet. Verifica tu conexión.');
      } else {
        setError('⚠️ Error al cargar la información. Por favor, intenta más tarde.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return format(date, "dd 'de' MMMM, yyyy - HH:mm", { locale: es });
    } catch (error) {
      return 'N/A';
    }
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      recibido: { text: 'Recibido', icon: '📥', color: '#2196F3', percent: 16 },
      en_diagnostico: { text: 'En Diagnóstico', icon: '🔍', color: '#FF9800', percent: 33 },
      esperando_repuestos: { text: 'Esperando Repuestos', icon: '📦', color: '#9C27B0', percent: 50 },
      en_reparacion: { text: 'En Reparación', icon: '🔧', color: '#FFC107', percent: 66 },
      reparado: { text: 'Reparado', icon: '✅', color: '#4CAF50', percent: 83 },
      entregado: { text: 'Entregado', icon: '🎉', color: '#607D8B', percent: 100 }
    };
    return statusMap[status] || { text: status, icon: '❓', color: '#999', percent: 0 };
  };

  if (loading) {
    return (
      <div className="public-view loading-view">
        <div className="loading-spinner"></div>
        <p>Cargando información...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="public-view error-view">
        <div className="error-icon">❌</div>
        <h2>Orden No Encontrada</h2>
        <p>{error}</p>
      </div>
    );
  }

  const statusInfo = getStatusInfo(order.estado);

  return (
    <div className="public-view">
      {/* Header */}
      <header className="public-header">
        <div className="header-content-public">
          <h1>🔧 Servicio Técnico</h1>
          <p className="header-subtitle">Estado de tu Orden</p>
        </div>
      </header>

      <div className="public-container">
        {/* Status Card */}
        <div className="status-card">
          <div className="status-icon" style={{ color: statusInfo.color }}>
            {statusInfo.icon}
          </div>
          <h2 className="status-title">{statusInfo.text}</h2>
          <div className="status-progress">
            <div 
              className="status-progress-bar" 
              style={{ 
                width: `${statusInfo.percent}%`,
                backgroundColor: statusInfo.color 
              }}
            />
          </div>
          <p className="status-percent">{statusInfo.percent}% completado</p>
        </div>

        {/* Equipment Info */}
        <section className="public-section">
          <h3>📱 Tu Equipo</h3>
          <div className="equipment-card">
            <div className="equipment-row">
              <span className="label">Tipo:</span>
              <span className="value">{order.equipo_tipo}</span>
            </div>
            {order.equipo_marca && (
              <div className="equipment-row">
                <span className="label">Marca:</span>
                <span className="value">{order.equipo_marca}</span>
              </div>
            )}
            {order.equipo_modelo && (
              <div className="equipment-row">
                <span className="label">Modelo:</span>
                <span className="value">{order.equipo_modelo}</span>
              </div>
            )}
          </div>
        </section>

        {/* Problem */}
        <section className="public-section">
          <h3>📝 Problema Reportado</h3>
          <div className="info-card">
            <p>{order.problema_descripcion}</p>
          </div>
        </section>

        {/* Photos on Receive */}
        {order.photos && order.photos.length > 0 && (
          <section className="public-section">
            <h3>📷 Fotos al Recibir ({order.photos.length})</h3>
            <div className="public-photo-gallery">
              {order.photos.map((photo, idx) => (
                <a 
                  key={idx} 
                  href={photo} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="public-photo"
                >
                  <img src={photo} alt={`Foto ${idx + 1}`} />
                  <div className="photo-overlay">Ver</div>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Timeline */}
        <section className="public-section">
          <h3>📅 Historial de Progreso</h3>
          {history.length === 0 ? (
            <div className="info-card">
              <p>Aún no hay actualizaciones de progreso.</p>
            </div>
          ) : (
            <div className="public-timeline">
              {history.map((entry, idx) => (
                <div key={entry.id || idx} className="public-timeline-entry">
                  <div className="timeline-marker"></div>
                  <div className="timeline-card">
                    <div className="timeline-date">
                      {formatDate(entry.timestamp)}
                    </div>
                    {entry.estado && (
                      <div 
                        className="timeline-status-badge"
                        style={{ backgroundColor: getStatusInfo(entry.estado).color }}
                      >
                        {getStatusInfo(entry.estado).icon} {getStatusInfo(entry.estado).text}
                      </div>
                    )}
                    <p className="timeline-text">{entry.nota}</p>
                    <div className="timeline-tech">👤 {entry.tecnico_nombre}</div>
                    
                    {entry.photos && entry.photos.length > 0 && (
                      <div className="timeline-photos">
                        {entry.photos.map((photo, photoIdx) => (
                          <a 
                            key={photoIdx} 
                            href={photo} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="timeline-photo"
                          >
                            <img src={photo} alt={`Foto ${photoIdx + 1}`} />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Estimated Delivery */}
        {order.fecha_estimada_entrega && (
          <section className="public-section">
            <h3>📆 Fecha Estimada de Entrega</h3>
            <div className="info-card delivery-date">
              <span className="date-large">
                {format(new Date(order.fecha_estimada_entrega), "dd/MM/yyyy")}
              </span>
            </div>
          </section>
        )}

        {/* Cost Info */}
        {(order.costo_estimado || order.costo_final) && (
          <section className="public-section">
            <h3>💰 Información de Costos</h3>
            <div className="info-card">
              {order.costo_estimado && (
                <div className="cost-row">
                  <span>Costo Estimado:</span>
                  <span className="cost-value">${order.costo_estimado.toFixed(2)}</span>
                </div>
              )}
              {order.costo_final && (
                <div className="cost-row final-cost">
                  <span>Costo Final:</span>
                  <span className="cost-value">${order.costo_final.toFixed(2)}</span>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Footer Info */}
        <div className="public-footer">
          <p>🔄 Esta página se actualiza automáticamente con el progreso de tu equipo</p>
          <p>📞 Para consultas, contacta con el servicio técnico</p>
          <small>Orden creada: {formatDate(order.created_at)}</small>
        </div>
      </div>
    </div>
  );
};

export default OrderView;
