import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { addHistoryEntry } from '../services/orderService';
import { uploadMultiplePhotos } from '../services/storageService';
import './AdminUpdateStatus.css';

const AdminUpdateStatus = ({ order, onHistoryAdded, onClose }) => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const [formData, setFormData] = useState({
    estado: order.estado,
    nota: '',
    cambiarEstado: false
  });
  
  const [photos, setPhotos] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);

  const estadosDisponibles = [
    { value: 'recibido', label: '📥 Recibido', color: '#2196F3' },
    { value: 'en_diagnostico', label: '🔍 En Diagnóstico', color: '#FF9800' },
    { value: 'esperando_repuestos', label: '📦 Esperando Repuestos', color: '#9C27B0' },
    { value: 'en_reparacion', label: '🔧 En Reparación', color: '#FFC107' },
    { value: 'reparado', label: '✅ Reparado', color: '#4CAF50' },
    { value: 'entregado', label: '🎉 Entregado', color: '#607D8B' }
  ];

  const handlePhotoSelect = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) return;
    
    // Validar imágenes
    const validFiles = files.filter(file => {
      const isImage = file.type.startsWith('image/');
      const isValidSize = file.size <= 10 * 1024 * 1024;
      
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
    
    // Generar previews
    const newPreviews = validFiles.map(file => URL.createObjectURL(file));
    
    setPhotos(prev => [...prev, ...validFiles]);
    setPhotoPreviews(prev => [...prev, ...newPreviews]);
  };

  const removePhoto = (index) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.nota.trim()) {
      alert('❌ La nota es obligatoria');
      return;
    }
    
    try {
      setLoading(true);
      
      // Subir fotos si hay
      let photoUrls = [];
      if (photos.length > 0) {
        setUploadProgress(0);
        photoUrls = await uploadMultiplePhotos(
          photos,
          order.id,
          `history/${Date.now()}`,
          (progress) => setUploadProgress(progress)
        );
      }
      
      // Crear entrada en historial
      const historyData = {
        tecnico_nombre: currentUser?.email || 'Admin',
        nota: formData.nota,
        estado: formData.cambiarEstado ? formData.estado : null,
        photos: photoUrls
      };
      
      const newEntry = await addHistoryEntry(order.id, historyData);
      
      // Notificar éxito
      alert('✅ Actualización agregada al historial');
      
      // Callback para actualizar la orden en el componente padre
      if (onHistoryAdded) {
        onHistoryAdded({
          ...order,
          estado: formData.cambiarEstado ? formData.estado : order.estado
        });
      }
      
      // Cerrar modal
      if (onClose) {
        onClose();
      }
      
    } catch (error) {
      console.error('Error agregando actualización:', error);
      alert('❌ Error: ' + error.message);
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="update-status-container">
      <div className="update-status-header">
        <h3>📝 Agregar Actualización</h3>
        <button 
          type="button" 
          className="btn-close-small" 
          onClick={onClose}
          disabled={loading}
        >
          ✕
        </button>
      </div>

      <form onSubmit={handleSubmit} className="update-status-form">
        {/* Cambiar Estado */}
        <div className="form-group-update">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={formData.cambiarEstado}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                cambiarEstado: e.target.checked 
              }))}
              disabled={loading}
            />
            <span>Cambiar estado de la orden</span>
          </label>
        </div>

        {formData.cambiarEstado && (
          <div className="form-group-update">
            <label>Nuevo Estado *</label>
            <div className="status-buttons">
              {estadosDisponibles.map(est => (
                <button
                  key={est.value}
                  type="button"
                  className={`status-btn ${formData.estado === est.value ? 'active' : ''}`}
                  style={{ 
                    borderColor: formData.estado === est.value ? est.color : '#ddd',
                    backgroundColor: formData.estado === est.value ? `${est.color}15` : 'white',
                    color: formData.estado === est.value ? est.color : '#666'
                  }}
                  onClick={() => setFormData(prev => ({ ...prev, estado: est.value }))}
                  disabled={loading}
                >
                  {est.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Nota */}
        <div className="form-group-update">
          <label>Nota / Actualización *</label>
          <textarea
            value={formData.nota}
            onChange={(e) => setFormData(prev => ({ ...prev, nota: e.target.value }))}
            placeholder="Ej: Se diagnosticó problema en la pantalla. Se ordenó repuesto."
            rows="4"
            disabled={loading}
            required
          />
          <small>Describe el progreso o cambios realizados</small>
        </div>

        {/* Fotos */}
        <div className="form-group-update">
          <label>Fotos (Opcional)</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoSelect}
            disabled={loading}
            style={{ display: 'none' }}
            id="history-photos-input"
          />
          <label htmlFor="history-photos-input" className="btn-file-input">
            📷 Seleccionar Fotos
          </label>
          
          {photos.length > 0 && (
            <div className="photo-preview-grid">
              {photoPreviews.map((preview, idx) => (
                <div key={idx} className="photo-preview-item">
                  <img src={preview} alt={`Preview ${idx + 1}`} />
                  <button
                    type="button"
                    className="btn-remove-photo"
                    onClick={() => removePhoto(idx)}
                    disabled={loading}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
          <small>{photos.length} foto(s) seleccionada(s)</small>
        </div>

        {/* Progress Bar */}
        {loading && uploadProgress > 0 && (
          <div className="upload-progress-container">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <small>Subiendo fotos... {Math.round(uploadProgress)}%</small>
          </div>
        )}

        {/* Botones */}
        <div className="form-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn-submit"
            disabled={loading || !formData.nota.trim()}
          >
            {loading ? 'Guardando...' : '✅ Agregar Actualización'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminUpdateStatus;
