import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAllOrders } from '../../services/orderService';
import CreateOrderModal from '../../components/CreateOrderModal';
import OrderCard from '../../components/OrderCard';
import OrderDetailModal from '../../components/OrderDetailModal';
import './Dashboard.css';

const Dashboard = () => {
  const { currentUser, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Cargar órdenes
  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const filters = filterStatus !== 'all' ? { estado: filterStatus } : {};
      const data = await getAllOrders(filters);
      setOrders(data);
    } catch (error) {
      console.error('Error cargando órdenes:', error);
      alert('Error cargando órdenes: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderCreated = (newOrder) => {
    setOrders([newOrder, ...orders]);
    setShowCreateModal(false);
  };

  const handleOrderUpdated = (updatedOrder) => {
    setOrders(orders.map(order => 
      order.id === updatedOrder.id ? updatedOrder : order
    ));
    setSelectedOrder(updatedOrder);
  };

  const handleLogout = async () => {
    if (window.confirm('¿Cerrar sesión?')) {
      try {
        await logout();
      } catch (error) {
        console.error('Error cerrando sesión:', error);
      }
    }
  };

  // Filtrar órdenes por búsqueda
  const filteredOrders = orders.filter(order => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      order.cliente_nombre?.toLowerCase().includes(term) ||
      order.cliente_telefono?.includes(term) ||
      order.equipo_tipo?.toLowerCase().includes(term) ||
      order.id?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1>🔧 Panel de Administración</h1>
            <p>Gestión de Órdenes de Servicio</p>
          </div>
          <div className="header-right">
            <span className="user-email">{currentUser?.email}</span>
            <button onClick={handleLogout} className="btn-logout">
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Toolbar */}
        <div className="toolbar">
          <div className="toolbar-left">
            <button 
              onClick={() => setShowCreateModal(true)}
              className="btn-create"
            >
              ➕ Nueva Orden
            </button>
            
            <button 
              onClick={loadOrders}
              className="btn-refresh"
              disabled={loading}
            >
              🔄 {loading ? 'Cargando...' : 'Actualizar'}
            </button>
          </div>

          <div className="toolbar-right">
            <input
              type="text"
              placeholder="🔍 Buscar por cliente, teléfono o equipo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        {/* Filtros */}
        <div className="filters">
          <button 
            className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
            onClick={() => setFilterStatus('all')}
          >
            Todas ({orders.length})
          </button>
          <button 
            className={`filter-btn ${filterStatus === 'recibido' ? 'active' : ''}`}
            onClick={() => setFilterStatus('recibido')}
          >
            Recibidas
          </button>
          <button 
            className={`filter-btn ${filterStatus === 'en_diagnostico' ? 'active' : ''}`}
            onClick={() => setFilterStatus('en_diagnostico')}
          >
            En Diagnóstico
          </button>
          <button 
            className={`filter-btn ${filterStatus === 'en_reparacion' ? 'active' : ''}`}
            onClick={() => setFilterStatus('en_reparacion')}
          >
            En Reparación
          </button>
          <button 
            className={`filter-btn ${filterStatus === 'reparado' ? 'active' : ''}`}
            onClick={() => setFilterStatus('reparado')}
          >
            Reparadas
          </button>
          <button 
            className={`filter-btn ${filterStatus === 'entregado' ? 'active' : ''}`}
            onClick={() => setFilterStatus('entregado')}
          >
            Entregadas
          </button>
        </div>

        {/* Lista de órdenes */}
        <div className="orders-grid">
          {loading ? (
            <div className="loading">Cargando órdenes...</div>
          ) : filteredOrders.length === 0 ? (
            <div className="empty-state">
              <p>No hay órdenes que mostrar</p>
              {searchTerm && <small>Intenta con otro término de búsqueda</small>}
            </div>
          ) : (
            filteredOrders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                onClick={() => setSelectedOrder(order)}
              />
            ))
          )}
        </div>
      </main>

      {/* Modales */}
      {showCreateModal && (
        <CreateOrderModal
          onClose={() => setShowCreateModal(false)}
          onOrderCreated={handleOrderCreated}
        />
      )}

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onOrderUpdated={handleOrderUpdated}
        />
      )}
    </div>
  );
};

export default Dashboard;
