import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, currentUser, userRole } = useAuth();
  const navigate = useNavigate();

  // Redireccionar si ya está autenticado como admin
  useEffect(() => {
    if (currentUser && userRole === 'admin') {
      navigate('/admin', { replace: true });
    }
  }, [currentUser, userRole, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Por favor completa todos los campos');
      return;
    }
    
    try {
      setError('');
      setLoading(true);
      await login(email, password);
      // La redirección se maneja automáticamente por el useEffect
    } catch (error) {
      console.error('Error en login:', error);
      
      // Mensajes de error más amigables
      let errorMessage = 'Error al iniciar sesión';
      
      // Errores de Firebase Auth
      if (error.code === 'auth/user-not-found') {
        errorMessage = '❌ Usuario no encontrado';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = '❌ Contraseña incorrecta';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = '❌ Email inválido';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = '⏳ Demasiados intentos. Intenta más tarde';
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = '🚫 Usuario deshabilitado';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = '❌ Credenciales inválidas';
      } 
      // Errores personalizados de validación de rol
      else if (error.message.includes('permisos')) {
        errorMessage = '🚫 No tienes permisos de administrador';
      } else if (error.message.includes('autorizado')) {
        errorMessage = '🚫 Usuario no autorizado';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🔧 Servicio Técnico</h1>
          <p>Panel de Administración</p>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              autoComplete="email"
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              disabled={loading}
            />
          </div>
          
          <button 
            type="submit" 
            className="btn-primary"
            disabled={loading}
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>
        
        <div className="login-footer">
          <p>¿Olvidaste tu contraseña?</p>
          <small>Contacta al administrador del sistema</small>
        </div>
      </div>
    </div>
  );
};

export default Login;
