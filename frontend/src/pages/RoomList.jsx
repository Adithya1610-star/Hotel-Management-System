import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRooms, createRoom, updateRoom, deleteRoom, clearRoomMessages } from '../redux/slices/roomSlice';
import { fetchHotels } from '../redux/slices/hotelSlice';
import { BedDouble, Plus, Trash2, Edit2, Filter } from 'lucide-react';
import AlertMessage from '../components/AlertMessage';

const RoomList = () => {
  const dispatch = useDispatch();
  const { rooms, loading, error, successMessage } = useSelector((state) => state.rooms);
  const { hotels } = useSelector((state) => state.hotels);

  const [selectedHotelFilter, setSelectedHotelFilter] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('');


  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [roomForm, setRoomForm] = useState({
    hotel_id: '',
    room_number: '',
    room_type: 'Standard',
    price_per_night: '',
    capacity: 2,
    status: 'Available',
    amenities: 'WiFi, Air Conditioning, TV',
  });

  useEffect(() => {
    dispatch(fetchHotels());
    dispatch(fetchRooms());
  }, [dispatch]);

  const handleFilterChange = (hotelId, status) => {
    setSelectedHotelFilter(hotelId);
    setSelectedStatusFilter(status);
    dispatch(fetchRooms({ hotelId, status }));
  };

  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setEditingId(null);
    setRoomForm({
      hotel_id: hotels.length > 0 ? hotels[0].id : '',
      room_number: '',
      room_type: 'Standard',
      price_per_night: '',
      capacity: 2,
      status: 'Available',
      amenities: 'WiFi, Air Conditioning, TV',
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (room) => {
    setIsEditing(true);
    setEditingId(room.id);
    setRoomForm({
      hotel_id: room.hotel_id,
      room_number: room.room_number,
      room_type: room.room_type,
      price_per_night: room.price_per_night,
      capacity: room.capacity,
      status: room.status,
      amenities: room.amenities || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isEditing) {
      await dispatch(
        updateRoom({
          id: editingId,
          data: {
            ...roomForm,
            price_per_night: parseFloat(roomForm.price_per_night),
            capacity: parseInt(roomForm.capacity, 10),
          },
        })
      );
    } else {
      await dispatch(
        createRoom({
          ...roomForm,
          hotel_id: parseInt(roomForm.hotel_id, 10),
          price_per_night: parseFloat(roomForm.price_per_night),
          capacity: parseInt(roomForm.capacity, 10),
        })
      );
    }

    setShowModal(false);
    dispatch(fetchRooms({ hotelId: selectedHotelFilter, status: selectedStatusFilter }));
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this room?')) {
      dispatch(deleteRoom(id));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Rooms Management</h1>
          <p className="page-subtitle">Configure room categories, pricing, capacity and availability</p>
        </div>
        <button onClick={handleOpenCreateModal} className="btn btn-primary">
          <Plus size={18} />
          <span>Add New Room</span>
        </button>
      </div>

      {successMessage && (
        <AlertMessage
          message={successMessage}
          type="success"
          onClose={() => dispatch(clearRoomMessages())}
        />
      )}
      {error && (
        <AlertMessage
          message={error}
          type="error"
          onClose={() => dispatch(clearRoomMessages())}
        />
      )}

      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
            <Filter size={18} />
            <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>Filter by:</span>
          </div>

          <div style={{ minWidth: '220px' }}>
            <select
              className="form-control"
              value={selectedHotelFilter}
              onChange={(e) => handleFilterChange(e.target.value, selectedStatusFilter)}
            >
              <option value="">All Hotels</option>
              {hotels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.title}
                </option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: '180px' }}>
            <select
              className="form-control"
              value={selectedStatusFilter}
              onChange={(e) => handleFilterChange(selectedHotelFilter, e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Booked">Booked</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
        </div>
      </div>

   
      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? (
            <p style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
              Loading rooms from database...
            </p>
          ) : rooms.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <BedDouble size={48} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
              <h3>No rooms found</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Add rooms to your properties to start accepting bookings.
              </p>
              <button onClick={handleOpenCreateModal} className="btn btn-primary">
                Add Room
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Room #</th>
                    <th>Hotel Property</th>
                    <th>Type</th>
                    <th>Capacity</th>
                    <th>Price / Night</th>
                    <th>Status</th>
                    <th>Amenities</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rooms.map((room) => (
                    <tr key={room.id}>
                      <td>
                        <strong>Room {room.room_number}</strong>
                      </td>
                      <td>{room.hotel_title}</td>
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
                        {room.amenities || 'Standard'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button
                            onClick={() => handleOpenEditModal(room)}
                            className="btn btn-outline btn-sm"
                            title="Edit Room"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(room.id)}
                            className="btn btn-outline btn-sm"
                            style={{ color: 'var(--danger)' }}
                            title="Delete Room"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>


      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {isEditing ? `Edit Room ${roomForm.room_number}` : 'Add New Room'}
              </h3>
              <button onClick={() => setShowModal(false)} className="alert-close" style={{ fontSize: '1.25rem' }}>
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {!isEditing && (
                <div className="form-group">
                  <label className="form-label">Hotel Property *</label>
                  <select
                    className="form-control"
                    value={roomForm.hotel_id}
                    onChange={(e) => setRoomForm({ ...roomForm, hotel_id: e.target.value })}
                    required
                  >
                    <option value="">Select a hotel</option>
                    {hotels.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Room Number *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. 101, 302B"
                    value={roomForm.room_number}
                    onChange={(e) => setRoomForm({ ...roomForm, room_number: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Room Type *</label>
                  <select
                    className="form-control"
                    value={roomForm.room_type}
                    onChange={(e) => setRoomForm({ ...roomForm, room_type: e.target.value })}
                  >
                    <option value="Standard">Standard</option>
                    <option value="Deluxe">Deluxe</option>
                    <option value="Executive Suite">Executive Suite</option>
                    <option value="Presidential Suite">Presidential Suite</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Price per Night (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    placeholder="e.g. 2800"
                    value={roomForm.price_per_night}
                    onChange={(e) => setRoomForm({ ...roomForm, price_per_night: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Capacity (Guests)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    className="form-control"
                    value={roomForm.capacity}
                    onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-control"
                  value={roomForm.status}
                  onChange={(e) => setRoomForm({ ...roomForm, status: e.target.value })}
                >
                  <option value="Available">Available</option>
                  <option value="Booked">Booked</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Amenities</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. King Bed, WiFi, TV, AC, Balcony"
                  value={roomForm.amenities}
                  onChange={(e) => setRoomForm({ ...roomForm, amenities: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Save Changes' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomList;
