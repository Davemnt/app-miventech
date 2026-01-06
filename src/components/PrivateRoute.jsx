import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Componente de ruta privada que protege las rutas de administración
 * Solo permite acceso a usuarios autenticados con rol de admin
 */
const PrivateRoute = ({ children }) => {
  const { currentUser, userRole, loading } = useAuth();
  
  // Mostrar pantalla de carga mientras se verifica la autenticación
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        backgroundColor: '#f5f5f5'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            fontSize: '3rem', 
            marginBottom: '1rem',
            animation: 'pulse 1.5s ease-in-out infinite'
          }}>
            ⏳
          </div>
          <div style={{ fontSize: '1.2rem', color: '#666' }}>
            Verificando autenticación...
          </div>
        </div>
        <style>
          {`
            @keyframes pulse {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.5; }
            }
          `}
        </style>
      </div>
    );
  }
  
  // Si no hay usuario autenticado, redirigir a login
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  
  // Si hay usuario pero no es admin, mostrar mensaje de acceso denegado
  if (userRole !== 'admin') {
    return (
      <div style={{ 
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f5f5f5',
        padding: '2rem'
      }}>
        <div style={{ 
          backgroundColor: 'white',
          padding: '3rem',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          maxWidth: '500px',
          width: '100%',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🚫</div>
          <h2 style={{ 
            color: '#d32f2f', 
            marginBottom: '1rem',
            fontSize: '1.5rem'
          }}>
            Acceso Denegado
          </h2>
          <p style={{ 
            marginBottom: '2rem', 
            color: '#666',
            lineHeight: '1.6'
          }}>
            No tienes permisos de administrador para acceder a este panel.
            <br />
            Por favor, contacta al administrador del sistema.
          </p>
          <button 
            onClick={() => {
              window.location.href = '/login';
            }}
            style={{
              backgroundColor: '#1976d2',
              color: 'white',
              padding: '0.75rem 2rem',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: '500',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#1565c0'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#1976d2'}
          >
            Volver al Login
          </button>
        </div>
      </div>
    );
  }
  
  // Usuario autenticado y con rol de admin, permitir acceso
  return children;
};

export default PrivateRoute;
