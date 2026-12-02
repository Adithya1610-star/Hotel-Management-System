import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  fetchBookings,
  updateBookingStatus,
  deleteBooking,
  clearBookingMessages,
} from '../redux/slices/bookingSlice';
import { fetchHotels } from '../redux/slices/hotelSlice';
import {
  CalendarCheck,
  PlusCircle,
  Filter,
  Trash2,
  UserCheck,
  LogOut,
  XCircle,
  Mail,
  Phone,
} from 'lucide-react';
import AlertMessage from '../components/AlertMessage';

const BookingList = () => {
  const dispatch = useDispatch();
  const { bookings, loading, error, successMessage } = useSelector((state) => state.bookings);
  const { hotels } = useSelector((state) => state.hotels);

  const [hotelFilter, setHotelFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    dispatch(fetchHotels());
    dispatch(fetchBookings());
  }, [dispatch]);

  const handleFilter = (hotelId, status) => {
    setHotelFilter(hotelId);
    setStatusFilter(status);
    dispatch(fetchBookings({ hotelId, status }));
  };

  const handleStatusChange = (id, newStatus) => {
    dispatch(updateBookingStatus({ id, status: newStatus }));
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this booking record?')) {
      dispatch(deleteBooking(id));
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
        return <span className="badge badge-confirmed">Confirmed</span>;
      case 'Checked In':
        return <span className="badge badge-checked-in">Checked In</span>;
      case 'Checked Out':
        return <span className="badge badge-checked-out">Checked Out</span>;
      case 'Cancelled':
        return <span className="badge badge-cancelled">Cancelled</span>;
      default:
        return <span className="badge badge-confirmed">{status}</span>;
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bookings &amp; Reservations</h1>
          <p className="page-subtitle">Track guest arrivals, departures, billing and room occupancy</p>
        </div>
        <Link to="/bookings/new" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>New Reservation</span>
        </Link>
      </div>

      {successMessage && (
        <AlertMessage
          message={successMessage}
          type="success"
          onClose={() => dispatch(clearBookingMessages())}
        />
      )}
      {error && (
        <AlertMessage
          message={error}
          type="error"
          onClose={() => dispatch(clearBookingMessages())}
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
              value={hotelFilter}
              onChange={(e) => handleFilter(e.target.value, statusFilter)}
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
              value={statusFilter}
              onChange={(e) => handleFilter(hotelFilter, e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Checked In">Checked In</option>
              <option value="Checked Out">Checked Out</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? (
            <p style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
              Loading bookings from database...
            </p>
          ) : bookings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <CalendarCheck size={48} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
              <h3>No bookings found</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Create a reservation for your guests to get started.
              </p>
              <Link to="/bookings/new" className="btn btn-primary">
                New Reservation
              </Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Booking #</th>
                    <th>Guest Details</th>
                    <th>Hotel &amp; Room</th>
                    <th>Stay Dates</th>
                    <th>Nights</th>
                    <th>Total Price</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <strong>#{b.id}</strong>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{b.guest_name}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          <Mail size={12} />
                          <span>{b.guest_email}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          <Phone size={12} />
                          <span>{b.guest_phone}</span>
                        </div>
                      </td>
                      <td>
                        <div>{b.hotel_title}</div>
                        <small style={{ color: 'var(--text-muted)' }}>
                          Room {b.room_number} ({b.room_type})
                        </small>
                      </td>
                      <td>
                        <div>
                          <strong>In:</strong> {new Date(b.check_in).toLocaleDateString()}
                        </div>
                        <div>
                          <strong>Out:</strong> {new Date(b.check_out).toLocaleDateString()}
                        </div>
                      </td>
                      <td>{b.total_nights} night{b.total_nights > 1 ? 's' : ''}</td>
                      <td>
                        <strong style={{ color: 'var(--primary)' }}>
                          ₹{Number(b.total_price).toLocaleString('en-IN')}
                        </strong>
                      </td>
                      <td>{getStatusBadge(b.status)}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.35rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          {b.status === 'Confirmed' && (
                            <button
                              onClick={() => handleStatusChange(b.id, 'Checked In')}
                              className="btn btn-outline btn-sm"
                              title="Check In Guest"
                              style={{ color: '#047857' }}
                            >
                              <UserCheck size={14} />
                              <span>Check In</span>
                            </button>
                          )}

                          {b.status === 'Checked In' && (
                            <button
                              onClick={() => handleStatusChange(b.id, 'Checked Out')}
                              className="btn btn-outline btn-sm"
                              title="Check Out Guest"
                            >
                              <LogOut size={14} />
                              <span>Check Out</span>
                            </button>
                          )}

                          {b.status !== 'Cancelled' && b.status !== 'Checked Out' && (
                            <button
                              onClick={() => handleStatusChange(b.id, 'Cancelled')}
                              className="btn btn-outline btn-sm"
                              title="Cancel Booking"
                              style={{ color: 'var(--danger)' }}
                            >
                              <XCircle size={14} />
                              <span>Cancel</span>
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(b.id)}
                            className="btn btn-outline btn-sm"
                            style={{ color: 'var(--danger)' }}
                            title="Delete Record"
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
    </div>
  );
};

export default BookingList;
