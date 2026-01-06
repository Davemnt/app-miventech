import React, { useState } from 'react';
import { createOrder } from '../services/orderService';
import { uploadMultiplePhotos, generatePreview } from '../services/storageService';
import { useAuth } from '../context/AuthContext';
import './CreateOrderModal.css';

const CreateOrderModal = ({ onClose, onOrderCreated }) => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [photos, setPhotos] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  
  const [formData, setFormData] = useState({
    cliente_nombre: '',
    cliente_telefono: '',
    cliente_email: '',
    equipo_tipo: '',
    equipo_marca: '',
    equipo_modelo: '',
    equipo_serie: '',
    problema_descripcion: '',
    estado_estetico: '',
    accesorios: '',
    prioridad: 'normal',
    costo_estimado: '',
    fecha_estimada_entrega: '',
    notas_internas: '',
    tecnico_nombre: currentUser?.email || 'Admin'
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Limpiar error del campo al escribir
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handlePhotoSelect = async (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) return;
    
    // Validar que sean imágenes y tamaño máximo 10MB
    const validFiles = files.filter(file => {
      const isImage = file.type.startsWith('image/');
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB max
      
      if (!isImage) {
        alert(`${file.name} no es una imagen válida`);
        return false;
      }
      if (!isValidSize) {
        alert(`${file.name} excede el tamaño máximo de 10MB`);
        return false;
      }
      return true;
    });
    
    if (validFiles.length !== files.length) {
      alert('Solo se permiten archivos de imagen');
      return;
    }
    
    // Generar previews
    try {
      const previews = await Promise.all(
        validFiles.map(file => generatePreview(file))
      );
      
      setPhotos(prev => [...prev, ...validFiles]);
      setPhotoPreviews(prev => [...prev, ...previews]);
      
      // Limpiar error de fotos
      if (errors.photos) {
        setErrors(prev => ({ ...prev, photos: null }));
      }
    } catch (error) {
      console.error('Error generando previews:', error);
      alert('Error al procesar las imágenes');
    }
  };

  const removePhoto = (index) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const newErrors = {};
    
    // Validaciones obligatorias
    if (!formData.cliente_nombre.trim()) {
      newErrors.cliente_nombre = 'El nombre del cliente es obligatorio';
    }
    
    if (!formData.cliente_telefono.trim()) {
      newErrors.cliente_telefono = 'El teléfono es obligatorio';
    }
    
    if (!formData.equipo_tipo.trim()) {
      newErrors.equipo_tipo = 'El tipo de equipo es obligatorio';
    }
    
    if (!formData.problema_descripcion.trim()) {
      newErrors.problema_descripcion = 'La descripción del problema es obligatoria';
    }
    
    if (!formData.estado_estetico.trim()) {
      newErrors.estado_estetico = 'El estado estético es obligatorio';
    }
    
    // VALIDACIÓN CRÍTICA: Fotos obligatorias
    if (photos.length === 0) {
      newErrors.photos = '⚠️ Se requiere al menos una foto para crear la orden';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }
    
    try {
      setLoading(true);
      
      // 1. Crear la orden sin fotos primero para obtener el ID
      // (En realidad, necesitamos el ID antes de subir las fotos)
      // Primero subimos las fotos a una ubicación temporal con timestamp
      const tempOrderId = `temp_${Date.now()}`;
      
      // 2. Subir fotos a Storage
      setUploadProgress(0);
      const photoUrls = await uploadMultiplePhotos(
        photos,
        tempOrderId,
        'photos',
        (progress) => setUploadProgress(progress)
      );
      
      // 3. Crear orden con las URLs de las fotos
      const orderData = {
        ...formData,
        accesorios: formData.accesorios.split(',').map(a => a.trim()).filter(Boolean),
        costo_estimado: formData.costo_estimado ? parseFloat(formData.costo_estimado) : null,
        fecha_estimada_entrega: formData.fecha_estimada_entrega || null,
        photos: photoUrls
      };
      
      const newOrder = await createOrder(orderData);
      
      // 4. Notificar éxito
      alert('✅ Orden creada exitosamente');
      onOrderCreated(newOrder);
      
    } catch (error) {
      console.error('Error creando orden:', error);
      alert('❌ Error creando orden: ' + error.message);
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>➕ Nueva Orden de Servicio</h2>
          <button className="btn-close" onClick={onClose} disabled={loading}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="order-form">
          {/* Información del Cliente */}
          <section className="form-section">
            <h3>👤 Información del Cliente</h3>
            
            <div className="form-group">
              <label>Nombre Completo *</label>
              <input
                type="text"
                name="cliente_nombre"
                value={formData.cliente_nombre}
                onChange={handleChange}
                placeholder="Juan Pérez"
                disabled={loading}
              />
              {errors.cliente_nombre && <span className="error-text">{errors.cliente_nombre}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Teléfono *</label>
                <input
                  type="tel"
                  name="cliente_telefono"
                  value={formData.cliente_telefono}
                  onChange={handleChange}
                  placeholder="+54 9 11 1234-5678"
                  disabled={loading}
                />
                {errors.cliente_telefono && <span className="error-text">{errors.cliente_telefono}</span>}
              </div>

              <div className="form-group">
                <label>Email (opcional)</label>
                <input
                  type="email"
                  name="cliente_email"
                  value={formData.cliente_email}
                  onChange={handleChange}
                  placeholder="cliente@email.com"
                  disabled={loading}
                />
              </div>
            </div>
          </section>

          {/* Información del Equipo */}
          <section className="form-section">
            <h3>🔧 Información del Equipo</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label>Tipo de Equipo *</label>
                <input
                  type="text"
                  name="equipo_tipo"
                  value={formData.equipo_tipo}
                  onChange={handleChange}
                  placeholder="Notebook, PC, Impresora..."
                  disabled={loading}
                />
                {errors.equipo_tipo && <span className="error-text">{errors.equipo_tipo}</span>}
              </div>

              <div className="form-group">
                <label>Marca</label>
                <input
                  type="text"
                  name="equipo_marca"
                  value={formData.equipo_marca}
                  onChange={handleChange}
                  placeholder="HP, Dell, Lenovo..."
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Modelo</label>
                <input
                  type="text"
                  name="equipo_modelo"
                  value={formData.equipo_modelo}
                  onChange={handleChange}
                  placeholder="Modelo del equipo"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Número de Serie</label>
                <input
                  type="text"
                  name="equipo_serie"
                  value={formData.equipo_serie}
                  onChange={handleChange}
                  placeholder="S/N (opcional)"
                  disabled={loading}
                />
              </div>
            </div>
          </section>

          {/* Problema y Estado */}
          <section className="form-section">
            <h3>📝 Detalles del Servicio</h3>
            
            <div className="form-group">
              <label>Descripción del Problema *</label>
              <textarea
                name="problema_descripcion"
                value={formData.problema_descripcion}
                onChange={handleChange}
                placeholder="Describe el problema reportado por el cliente..."
                rows="4"
                disabled={loading}
              />
              {errors.problema_descripcion && <span className="error-text">{errors.problema_descripcion}</span>}
            </div>

            <div className="form-group">
              <label>Estado Estético *</label>
              <textarea
                name="estado_estetico"
                value={formData.estado_estetico}
                onChange={handleChange}
                placeholder="Rayones, golpes, estado general del equipo..."
                rows="3"
                disabled={loading}
              />
              {errors.estado_estetico && <span className="error-text">{errors.estado_estetico}</span>}
            </div>

            <div className="form-group">
              <label>Accesorios Incluidos</label>
              <input
                type="text"
                name="accesorios"
                value={formData.accesorios}
                onChange={handleChange}
                placeholder="Cargador, mouse, teclado... (separados por coma)"
                disabled={loading}
              />
            </div>
          </section>

          {/* Fotos OBLIGATORIAS */}
          <section className="form-section photo-section">
            <h3>📷 Fotos del Equipo * (OBLIGATORIO)</h3>
            <p className="photo-hint">⚠️ Se requiere al menos una foto para crear la orden</p>
            
            <div className="photo-upload">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoSelect}
                id="photo-input"
                disabled={loading}
              />
              <label htmlFor="photo-input" className="upload-label">
                📸 Seleccionar Fotos
              </label>
            </div>

            {errors.photos && (
              <div className="error-box">{errors.photos}</div>
            )}

            {photoPreviews.length > 0 && (
              <div className="photo-preview-grid">
                {photoPreviews.map((preview, index) => (
                  <div key={index} className="photo-preview-item">
                    <img src={preview} alt={`Preview ${index + 1}`} />
                    <button
                      type="button"
                      className="btn-remove-photo"
                      onClick={() => removePhoto(index)}
                      disabled={loading}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Información Adicional */}
          <section className="form-section">
            <h3>⚙️ Información Adicional</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label>Prioridad</label>
                <select
                  name="prioridad"
                  value={formData.prioridad}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option value="baja">Baja</option>
                  <option value="normal">Normal</option>
                  <option value="alta">Alta</option>
                  <option value="urgente">Urgente</option>
                </select>
              </div>

              <div className="form-group">
                <label>Costo Estimado</label>
                <input
                  type="number"
                  name="costo_estimado"
                  value={formData.costo_estimado}
                  onChange={handleChange}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Fecha Estimada de Entrega</label>
              <input
                type="date"
                name="fecha_estimada_entrega"
                value={formData.fecha_estimada_entrega}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Notas Internas</label>
              <textarea
                name="notas_internas"
                value={formData.notas_internas}
                onChange={handleChange}
                placeholder="Notas para uso interno del servicio técnico..."
                rows="3"
                disabled={loading}
              />
            </div>
          </section>

          {/* Progress Bar */}
          {loading && uploadProgress > 0 && (
            <div className="upload-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <span>{Math.round(uploadProgress)}% subido</span>
            </div>
          )}

          {/* Botones */}
          <div className="modal-actions">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || photos.length === 0}
            >
              {loading ? 'Creando...' : '✅ Crear Orden'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateOrderModal;
