import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createHotel, updateHotel, fetchHotelById, clearHotelMessages } from '../redux/slices/hotelSlice';
import { ArrowLeft, Upload, Save, Hotel } from 'lucide-react';
import AlertMessage from '../components/AlertMessage';

const HotelForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentHotel, loading, error, successMessage } = useSelector((state) => state.hotels);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    latitude: '',
    longitude: '',
    price: '',
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (isEditMode) {
      dispatch(fetchHotelById(id));
    }
  }, [dispatch, id, isEditMode]);

  useEffect(() => {
    if (isEditMode && currentHotel) {
      setFormData({
        title: currentHotel.title || '',
        description: currentHotel.description || '',
        latitude: currentHotel.latitude || '',
        longitude: currentHotel.longitude || '',
        price: currentHotel.price || '',
      });

      if (currentHotel.image) {
        setImagePreview(
          currentHotel.image.startsWith('http')
            ? currentHotel.image
            : `http://localhost:5000${currentHotel.image}`
        );
      }
    }
  }, [isEditMode, currentHotel]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!formData.title.trim()) {
      setValidationError('Hotel title is required.');
      return;
    }
    if (!formData.description.trim()) {
      setValidationError('Hotel description is required.');
      return;
    }
    if (formData.latitude === '' || isNaN(formData.latitude)) {
      setValidationError('Valid latitude coordinate is required (e.g. 13.0827).');
      return;
    }
    if (formData.longitude === '' || isNaN(formData.longitude)) {
      setValidationError('Valid longitude coordinate is required (e.g. 80.2707).');
      return;
    }
    if (formData.price === '' || isNaN(formData.price) || parseFloat(formData.price) < 0) {
      setValidationError('Valid price per night is required.');
      return;
    }

    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('latitude', formData.latitude);
    data.append('longitude', formData.longitude);
    data.append('price', formData.price);

    if (selectedFile) {
      data.append('image', selectedFile);
    }

    if (isEditMode) {
      const res = await dispatch(updateHotel({ id, formData: data }));
      if (!res.error) {
        navigate(`/hotels/${id}`);
      }
    } else {
      const res = await dispatch(createHotel(data));
      if (!res.error) {
        navigate('/hotels');
      }
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.25rem' }}>
        <Link to={isEditMode ? `/hotels/${id}` : '/hotels'} className="btn btn-outline btn-sm">
          <ArrowLeft size={16} />
          <span>Back</span>
        </Link>
      </div>

      <div className="form-container">
        <h1 className="page-title" style={{ marginBottom: '1.5rem' }}>
          {isEditMode ? 'Edit Hotel Property' : 'Add New Hotel'}
        </h1>

        {validationError && (
          <AlertMessage
            message={validationError}
            type="error"
            onClose={() => setValidationError('')}
          />
        )}
        {error && (
          <AlertMessage
            message={error}
            type="error"
            onClose={() => dispatch(clearHotelMessages())}
          />
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Hotel Name / Title *</label>
            <input
              type="text"
              name="title"
              className="form-control"
              placeholder="e.g. Grand Palace Hotel &amp; Suites"
              value={formData.title}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              name="description"
              className="form-control"
              rows="4"
              placeholder="Detailed description of the property, atmosphere, and amenities..."
              value={formData.description}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Latitude *</label>
              <input
                type="number"
                step="0.0000001"
                name="latitude"
                className="form-control"
                placeholder="e.g. 13.0826802"
                value={formData.latitude}
                onChange={handleInputChange}
                required
              />
              <small style={{ color: 'var(--text-muted)', fontSize: '0.775rem' }}>
                Decimal coordinate format
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">Longitude *</label>
              <input
                type="number"
                step="0.0000001"
                name="longitude"
                className="form-control"
                placeholder="e.g. 80.2707184"
                value={formData.longitude}
                onChange={handleInputChange}
                required
              />
              <small style={{ color: 'var(--text-muted)', fontSize: '0.775rem' }}>
                Decimal coordinate format
              </small>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Base Price (₹ per night) *</label>
            <input
              type="number"
              step="0.01"
              name="price"
              className="form-control"
              placeholder="e.g. 3500.00"
              value={formData.price}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Hotel Photo / Image</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <input
                type="file"
                id="hotel-image-input"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="hotel-image-input" className="btn btn-outline">
                <Upload size={16} />
                <span>{selectedFile ? 'Change File' : 'Choose Photo'}</span>
              </label>
              {selectedFile && (
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                </span>
              )}
            </div>

            {imagePreview && (
              <div className="image-preview-container">
                <img src={imagePreview} alt="Preview" className="image-preview" />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '2rem' }}>
            <Link
              to={isEditMode ? `/hotels/${id}` : '/hotels'}
              className="btn btn-outline"
            >
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Save size={16} />
              <span>{loading ? 'Saving...' : isEditMode ? 'Update Hotel' : 'Create Hotel'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HotelForm;
