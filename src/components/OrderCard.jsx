import React from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import './OrderCard.css';

const OrderCard = ({ order, onClick }) => {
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

  const getStatusText = (status) => {
    const texts = {
      recibido: 'Recibido',
      en_diagnostico: 'En Diagnóstico',
      esperando_repuestos: 'Esperando Repuestos',
      en_reparacion: 'En Reparación',
      reparado: 'Reparado',
      entregado: 'Entregado'
    };
    return texts[status] || status;
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      urgente: { color: '#f44336', text: '🔴 Urgente' },
      alta: { color: '#ff9800', text: '🟠 Alta' },
      normal: { color: '#2196F3', text: '🔵 Normal' },
      baja: { color: '#9e9e9e', text: '⚪ Baja' }
    };
    return badges[priority] || badges.normal;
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

  const priority = getPriorityBadge(order.prioridad);

  return (
    <div className="order-card" onClick={onClick}>
      {/* Header */}
      <div className="order-card-header">
        <div 
          className="status-badge" 
          style={{ backgroundColor: getStatusColor(order.estado) }}
        >
          {getStatusText(order.estado)}
        </div>
        <div 
          className="priority-badge"
          style={{ color: priority.color }}
        >
          {priority.text}
        </div>
      </div>

      {/* Cliente */}
      <div className="order-card-section">
        <h3>{order.cliente_nombre}</h3>
        <p className="order-phone">📞 {order.cliente_telefono}</p>
        {order.cliente_email && (
          <p className="order-email">✉️ {order.cliente_email}</p>
        )}
      </div>

      {/* Equipo */}
      <div className="order-card-section">
        <div className="equipment-info">
          <strong>{order.equipo_tipo}</strong>
          <span>{order.equipo_marca} {order.equipo_modelo}</span>
        </div>
      </div>

      {/* Problema */}
      <div className="order-card-section">
        <p className="problem-text">
          {order.problema_descripcion?.substring(0, 100)}
          {order.problema_descripcion?.length > 100 && '...'}
        </p>
      </div>

      {/* Footer */}
      <div className="order-card-footer">
        <div className="footer-item">
          <small>Creada:</small>
          <span>{formatDate(order.created_at)}</span>
        </div>
        <div className="footer-item">
          <small>Fotos:</small>
          <span>{order.photos?.length || 0} 📷</span>
        </div>
      </div>

      {/* Hover effect */}
      <div className="card-hover-overlay">
        Ver Detalles →
      </div>
    </div>
  );
};

export default OrderCard;
