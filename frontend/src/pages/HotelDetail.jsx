import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchHotelById, deleteHotel } from '../redux/slices/hotelSlice';
import { createRoom } from '../redux/slices/roomSlice';
import {
  Hotel,
  MapPin,
  DollarSign,
  ArrowLeft,
  Edit,
  Trash2,
  Plus,
  BedDouble,
  ExternalLink,
} from 'lucide-react';
import AlertMessage from '../components/AlertMessage';

const HotelDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentHotel, loading, error } = useSelector((state) => state.hotels);

  const [showAddRoom, setShowAddRoom] = useState(false);
  const [roomForm, setRoomForm] = useState({
    room_number: '',
    room_type: 'Standard',
    price_per_night: '',
    capacity: 2,
    status: 'Available',
    amenities: 'WiFi, Air Conditioning, TV',
  });
  const [roomFormError, setRoomFormError] = useState('');

  useEffect(() => {
    dispatch(fetchHotelById(id));
  }, [dispatch, id]);

  const handleDelete = () => {
    if (
      window.confirm(
        'Are you sure you want to delete this hotel? This action cannot be undone.'
      )
    ) {
      dispatch(deleteHotel(id)).then(() => {
        navigate('/hotels');
      });
    }
  };

  const handleRoomSubmit = async (e) => {
    e.preventDefault();
    if (!roomForm.room_number || !roomForm.price_per_night) {
      setRoomFormError('Room number and price are required.');
      return;
    }

    const payload = {
      ...roomForm,
      hotel_id: parseInt(id, 10),
      price_per_night: parseFloat(roomForm.price_per_night),
      capacity: parseInt(roomForm.capacity, 10),
    };

    await dispatch(createRoom(payload));
    setShowAddRoom(false);
    setRoomForm({
      room_number: '',
      room_type: 'Standard',
      price_per_night: '',
      capacity: 2,
      status: 'Available',
      amenities: 'WiFi, Air Conditioning, TV',
    });
   
    dispatch(fetchHotelById(id));
  };

  if (loading) {
    return <p style={{ textAlign: 'center', padding: '3rem' }}>Loading hotel details...</p>;
  }

  if (error || !currentHotel) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <p style={{ color: 'var(--danger)', marginBottom: '1rem' }}>
          {error || 'Hotel not found'}
        </p>
        <Link to="/hotels" className="btn btn-outline">
          <ArrowLeft size={16} />
          <span>Back to Hotels</span>
        </Link>
      </div>
    );
  }

  const mapUrl = `https://www.openstreetmap.org/?mlat=${currentHotel.latitude}&mlon=${currentHotel.longitude}#map=15/${currentHotel.latitude}/${currentHotel.longitude}`;

  return (
    <div>
      <div style={{ marginBottom: '1.25rem' }}>
        <Link to="/hotels" className="btn btn-outline btn-sm">
          <ArrowLeft size={16} />
          <span>Back to Hotels</span>
        </Link>
      </div>

    
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ position: 'relative', height: '320px', backgroundColor: '#e2e8f0' }}>
          {currentHotel.image ? (
            <img
              src={
                currentHotel.image.startsWith('http')
                  ? currentHotel.image
                  : `http://localhost:5000${currentHotel.image}`
              }
              alt={currentHotel.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#94a3b8',
                gap: '0.5rem',
              }}
            >
              <Hotel size={48} />
              <span>No image uploaded</span>
            </div>
          )}
        </div>

        <div className="card-body">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1rem',
            }}
          >
            <div>
              <h1 className="page-title">{currentHotel.title}</h1>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginTop: '0.4rem',
                  color: 'var(--text-muted)',
                }}
              >
                <MapPin size={18} />
                <span>
                  Coordinates: {parseFloat(currentHotel.latitude).toFixed(6)},{' '}
                  {parseFloat(currentHotel.longitude).toFixed(6)}
                </span>
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                  style={{ marginLeft: '0.5rem', padding: '0.2rem 0.5rem' }}
                >
                  <ExternalLink size={13} />
                  <span>View on Map</span>
                </a>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link to={`/hotels/edit/${currentHotel.id}`} className="btn btn-outline">
                <Edit size={16} />
                <span>Edit</span>
              </Link>
              <button onClick={handleDelete} className="btn btn-danger">
                <Trash2 size={16} />
                <span>Delete</span>
              </button>
            </div>
          </div>

          <div
            style={{
              padding: '1rem',
              backgroundColor: '#f8fafc',
              borderRadius: 'var(--radius)',
              marginBottom: '1.5rem',
              display: 'inline-block',
            }}
          >
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Base Price</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>
              ₹{Number(currentHotel.price).toLocaleString('en-IN')}{' '}
              <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--text-muted)' }}>
                / night
              </span>
            </div>
          </div>

          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--dark)' }}>
            About Property
          </h3>
          <p style={{ color: 'var(--text-main)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
            {currentHotel.description}
          </p>
        </div>
      </div>

      
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Hotel Rooms ({currentHotel.rooms?.length || 0})</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Manage individual rooms, pricing, and occupancy
            </p>
          </div>
          <button onClick={() => setShowAddRoom(true)} className="btn btn-primary btn-sm">
            <Plus size={16} />
            <span>Add Room</span>
          </button>
        </div>

        <div className="card-body" style={{ padding: 0 }}>
          {currentHotel.rooms && currentHotel.rooms.length > 0 ? (
            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Room #</th>
                    <th>Type</th>
                    <th>Capacity</th>
                    <th>Price / Night</th>
                    <th>Status</th>
                    <th>Amenities</th>
                  </tr>
                </thead>
                <tbody>
                  {currentHotel.rooms.map((room) => (
                    <tr key={room.id}>
                      <td>
                        <strong>Room {room.room_number}</strong>
                      </td>
                      <td>{room.room_type}</td>
                      <td>{room.capacity} Guests</td>
                      <td>
                        <strong>₹{Number(room.price_per_night).toLocaleString('en-IN')}</strong>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            room.status === 'Available'
                              ? 'badge-available'
                              : room.status === 'Booked'
                              ? 'badge-booked'
                              : 'badge-maintenance'
                          }`}
                        >
                          {room.status}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.825rem' }}>
                        {room.amenities || 'Standard features'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No rooms created yet for this hotel. Click "Add Room" above to add the first room.
            </p>
          )}
        </div>
      </div>

      {showAddRoom && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Add Room to {currentHotel.title}</h3>
              <button
                onClick={() => setShowAddRoom(false)}
                className="alert-close"
                style={{ fontSize: '1.25rem' }}
              >
                &times;
              </button>
            </div>

            {roomFormError && <AlertMessage message={roomFormError} type="error" />}

            <form onSubmit={handleRoomSubmit}>
              <div className="form-group">
                <label className="form-label">Room Number *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. 101, 204A"
                  value={roomForm.room_number}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, room_number: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Room Type</label>
                  <select
                    className="form-control"
                    value={roomForm.room_type}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, room_type: e.target.value })
                    }
                  >
                    <option value="Standard">Standard</option>
                    <option value="Deluxe">Deluxe</option>
                    <option value="Executive Suite">Executive Suite</option>
                    <option value="Presidential Suite">Presidential Suite</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Capacity (Guests)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    className="form-control"
                    value={roomForm.capacity}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, capacity: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Price per Night (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    placeholder="e.g. 2500"
                    value={roomForm.price_per_night}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, price_per_night: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Initial Status</label>
                  <select
                    className="form-control"
                    value={roomForm.status}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, status: e.target.value })
                    }
                  >
                    <option value="Available">Available</option>
                    <option value="Booked">Booked</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Amenities</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. WiFi, Air Conditioning, TV, Mini Fridge"
                  value={roomForm.amenities}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, amenities: e.target.value })
                  }
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowAddRoom(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelDetail;
