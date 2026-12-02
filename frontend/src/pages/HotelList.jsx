import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchHotels, deleteHotel, clearHotelMessages } from '../redux/slices/hotelSlice';
import { Hotel, PlusCircle, Search, MapPin, Eye, Edit, Trash2 } from 'lucide-react';
import AlertMessage from '../components/AlertMessage';

const HotelList = () => {
  const dispatch = useDispatch();
  const { hotels, loading, error, successMessage } = useSelector((state) => state.hotels);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  useEffect(() => {
    dispatch(fetchHotels());
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(fetchHotels(searchTerm));
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this hotel? All associated rooms and bookings will also be removed.')) {
      dispatch(deleteHotel(id));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Hotels Directory</h1>
          <p className="page-subtitle">Manage hotel listings, pricing, locations and media</p>
        </div>
        <Link to="/hotels/new" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>Add New Hotel</span>
        </Link>
      </div>

      {successMessage && (
        <AlertMessage
          message={successMessage}
          type="success"
          onClose={() => dispatch(clearHotelMessages())}
        />
      )}
      {error && (
        <AlertMessage
          message={error}
          type="error"
          onClose={() => dispatch(clearHotelMessages())}
        />
      )}

      <form onSubmit={handleSearch} style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', maxWidth: '500px' }}>
        <input
          type="text"
          className="form-control"
          placeholder="Search hotels by title or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button type="submit" className="btn btn-outline">
          <Search size={18} />
          <span>Search</span>
        </button>
        {searchTerm && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSearchTerm('');
              dispatch(fetchHotels(''));
            }}
          >
            Clear
          </button>
        )}
      </form>

      {loading ? (
        <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          Loading hotels from database...
        </p>
      ) : hotels.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <Hotel size={48} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
          <h3>No hotels found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Get started by adding your first hotel property.
          </p>
          <Link to="/hotels/new" className="btn btn-primary">
            <PlusCircle size={18} />
            <span>Add Hotel</span>
          </Link>
        </div>
      ) : (
        <div className="hotels-grid">
          {hotels.map((hotel) => (
            <div key={hotel.id} className="hotel-card">
              <div className="hotel-image-wrapper">
                {hotel.image ? (
                  <img
                    src={
                      hotel.image.startsWith('http')
                        ? hotel.image
                        : `http://localhost:5000${hotel.image}`
                    }
                    alt={hotel.title}
                    className="hotel-image"
                  />
                ) : (
                  <div className="hotel-image-placeholder">
                    <Hotel size={36} />
                    <span>No image uploaded</span>
                  </div>
                )}
                <div className="hotel-price-badge">
                  ₹{Number(hotel.price).toLocaleString('en-IN')} / night
                </div>
              </div>

              <div className="hotel-card-content">
                <h3 className="hotel-title">{hotel.title}</h3>
                <p className="hotel-description">{hotel.description}</p>

                <div className="hotel-location">
                  <MapPin size={16} />
                  <span>
                    Lat: {parseFloat(hotel.latitude).toFixed(4)}, Lng:{' '}
                    {parseFloat(hotel.longitude).toFixed(4)}
                  </span>
                </div>

                <div className="hotel-card-actions">
                  <Link to={`/hotels/${hotel.id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                    <Eye size={15} />
                    <span>View</span>
                  </Link>
                  <Link to={`/hotels/edit/${hotel.id}`} className="btn btn-outline btn-sm">
                    <Edit size={15} />
                    <span>Edit</span>
                  </Link>
                  <button
                    onClick={() => handleDelete(hotel.id)}
                    className="btn btn-outline btn-sm"
                    style={{ color: 'var(--danger)' }}
                    aria-label="Delete Hotel"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HotelList;
