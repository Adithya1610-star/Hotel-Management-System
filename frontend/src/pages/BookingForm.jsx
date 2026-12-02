import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createBooking, clearBookingMessages } from '../redux/slices/bookingSlice';
import { fetchHotels } from '../redux/slices/hotelSlice';
import { roomAPI } from '../services/api';
import { ArrowLeft, Calendar, Save, CheckCircle2 } from 'lucide-react';
import AlertMessage from '../components/AlertMessage';

const BookingForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { hotels } = useSelector((state) => state.hotels);
  const { loading, error } = useSelector((state) => state.bookings);

  const [availableRooms, setAvailableRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loadingRooms, setLoadingRooms] = useState(false);


  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    hotel_id: '',
    room_id: '',
    guest_name: '',
    guest_email: '',
    guest_phone: '',
    check_in: todayStr,
    check_out: tomorrowStr,
  });

  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    dispatch(fetchHotels());
  }, [dispatch]);


  const handleHotelChange = async (hotelId) => {
    setFormData((prev) => ({ ...prev, hotel_id: hotelId, room_id: '' }));
    setSelectedRoom(null);
    setAvailableRooms([]);

    if (!hotelId) return;

    try {
      setLoadingRooms(true);
      const res = await roomAPI.getAll(hotelId);
      setAvailableRooms(res.data.data);
    } catch (err) {
      setValidationError('Failed to load rooms for selected hotel.');
    } finally {
      setLoadingRooms(false);
    }
  };

  const handleRoomChange = (roomId) => {
    setFormData((prev) => ({ ...prev, room_id: roomId }));
    const room = availableRooms.find((r) => r.id === parseInt(roomId, 10));
    setSelectedRoom(room || null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };


  const calculateStay = () => {
    if (!formData.check_in || !formData.check_out) return { nights: 0, total: 0 };
    const inDate = new Date(formData.check_in);
    const outDate = new Date(formData.check_out);
    const diff = Math.ceil((outDate.getTime() - inDate.getTime()) / (1000 * 60 * 60 * 24));
    const nights = diff > 0 ? diff : 0;
    const pricePerNight = selectedRoom ? parseFloat(selectedRoom.price_per_night) : 0;
    return { nights, total: nights * pricePerNight };
  };

  const { nights, total } = calculateStay();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!formData.hotel_id) {
      setValidationError('Please select a hotel.');
      return;
    }
    if (!formData.room_id) {
      setValidationError('Please select a room.');
      return;
    }
    if (!formData.guest_name.trim()) {
      setValidationError('Guest name is required.');
      return;
    }
    if (!formData.guest_email.trim()) {
      setValidationError('Guest email is required.');
      return;
    }
    if (!formData.guest_phone.trim()) {
      setValidationError('Guest phone number is required.');
      return;
    }
    if (nights <= 0) {
      setValidationError('Check-out date must be strictly after check-in date.');
      return;
    }

    const payload = {
      ...formData,
      hotel_id: parseInt(formData.hotel_id, 10),
      room_id: parseInt(formData.room_id, 10),
      status: 'Confirmed',
    };

    const res = await dispatch(createBooking(payload));
    if (!res.error) {
      navigate('/bookings');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.25rem' }}>
        <Link to="/bookings" className="btn btn-outline btn-sm">
          <ArrowLeft size={16} />
          <span>Back to Bookings</span>
        </Link>
      </div>

      <div className="form-container">
        <h1 className="page-title" style={{ marginBottom: '1.5rem' }}>
          Create New Reservation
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
            onClose={() => dispatch(clearBookingMessages())}
          />
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Select Hotel *</label>
              <select
                className="form-control"
                value={formData.hotel_id}
                onChange={(e) => handleHotelChange(e.target.value)}
                required
              >
                <option value="">-- Choose Hotel Property --</option>
                {hotels.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.title} (From ₹{h.price}/night)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Select Room *</label>
              <select
                className="form-control"
                value={formData.room_id}
                onChange={(e) => handleRoomChange(e.target.value)}
                disabled={!formData.hotel_id || loadingRooms}
                required
              >
                <option value="">
                  {loadingRooms
                    ? 'Loading rooms...'
                    : !formData.hotel_id
                    ? '-- Select hotel first --'
                    : availableRooms.length === 0
                    ? 'No rooms available'
                    : '-- Choose Room --'}
                </option>
                {availableRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    Room {r.room_number} - {r.room_type} (₹{r.price_per_night}/night) - [{r.status}]
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Guest Full Name *</label>
            <input
              type="text"
              name="guest_name"
              className="form-control"
              placeholder="e.g. Rahul Sharma"
              value={formData.guest_name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                name="guest_email"
                className="form-control"
                placeholder="e.g. rahul@example.com"
                value={formData.guest_email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <input
                type="tel"
                name="guest_phone"
                className="form-control"
                placeholder="e.g. +91 9876543210"
                value={formData.guest_phone}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

         
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Check-In Date *</label>
              <input
                type="date"
                name="check_in"
                className="form-control"
                value={formData.check_in}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Check-Out Date *</label>
              <input
                type="date"
                name="check_out"
                className="form-control"
                value={formData.check_out}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

         
          {selectedRoom && (
            <div
              style={{
                backgroundColor: 'var(--primary-light)',
                border: '1px solid #bfdbfe',
                borderRadius: 'var(--radius)',
                padding: '1.25rem',
                margin: '1.5rem 0',
              }}
            >
              <h3 style={{ fontSize: '1rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
                Booking Summary &amp; Bill Estimation
              </h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.9rem' }}>
                <span>Room Rate:</span>
                <span>₹{Number(selectedRoom.price_per_night).toLocaleString('en-IN')} / night</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.9rem' }}>
                <span>Total Stay Duration:</span>
                <span>{nights} night{nights > 1 ? 's' : ''}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderTop: '1px solid #bfdbfe',
                  paddingTop: '0.5rem',
                  marginTop: '0.5rem',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  color: 'var(--dark)',
                }}
              >
                <span>Estimated Total:</span>
                <span style={{ color: 'var(--primary)' }}>₹{Number(total).toLocaleString('en-IN')}</span>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <Link to="/bookings" className="btn btn-outline">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Save size={16} />
              <span>{loading ? 'Confirming...' : 'Confirm Reservation'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;
