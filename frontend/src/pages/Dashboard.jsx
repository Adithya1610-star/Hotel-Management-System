import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchDashboardStats } from '../redux/slices/dashboardSlice';
import {
  Hotel,
  BedDouble,
  CheckCircle,
  CalendarCheck,
  DollarSign,
  PlusCircle,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import AlertMessage from '../components/AlertMessage';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { stats, loading, error } = useSelector((state) => state.dashboard);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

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
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-subtitle">Real-time metrics and operations across your hotels</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/bookings/new" className="btn btn-outline btn-sm">
            <CalendarCheck size={16} />
            <span>New Booking</span>
          </Link>
          <Link to="/hotels/new" className="btn btn-primary btn-sm">
            <PlusCircle size={16} />
            <span>Add Hotel</span>
          </Link>
        </div>
      </div>

      {error && <AlertMessage message={error} type="error" />}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper stat-icon-blue">
            <Hotel size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.totalHotels}</div>
            <div className="stat-label">Total Hotels</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper stat-icon-purple">
            <BedDouble size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.totalRooms}</div>
            <div className="stat-label">Total Rooms</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper stat-icon-green">
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.availableRooms}</div>
            <div className="stat-label">Available Rooms</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper stat-icon-amber">
            <CalendarCheck size={24} />
          </div>
          <div>
            <div className="stat-value">{stats.totalBookings}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper stat-icon-blue">
            <DollarSign size={24} />
          </div>
          <div>
            <div className="stat-value">₹{Number(stats.totalRevenue).toLocaleString('en-IN')}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Reservations</h2>
            <Link to="/bookings" className="btn btn-outline btn-sm">
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {stats.recentBookings && stats.recentBookings.length > 0 ? (
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Guest</th>
                      <th>Hotel &amp; Room</th>
                      <th>Dates</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentBookings.map((b) => (
                      <tr key={b.id}>
                        <td>
                          <strong>{b.guest_name}</strong>
                        </td>
                        <td>
                          <div>{b.hotel_title}</div>
                          <small style={{ color: 'var(--text-muted)' }}>
                            Room {b.room_number} ({b.room_type})
                          </small>
                        </td>
                        <td>
                          <div>
                            {new Date(b.check_in).toLocaleDateString()} -{' '}
                            {new Date(b.check_out).toLocaleDateString()}
                          </div>
                        </td>
                        <td>
                          <strong>₹{Number(b.total_price).toLocaleString('en-IN')}</strong>
                        </td>
                        <td>{getStatusBadge(b.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No bookings recorded yet.
              </p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Featured Properties</h2>
            <Link to="/hotels" className="btn btn-outline btn-sm">
              <span>Browse</span>
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body">
            {stats.recentHotels && stats.recentHotels.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {stats.recentHotels.map((h) => (
                  <div
                    key={h.id}
                    style={{
                      display: 'flex',
                      gap: '0.75rem',
                      alignItems: 'center',
                      borderBottom: '1px solid var(--border)',
                      paddingBottom: '0.75rem',
                    }}
                  >
                    <div
                      style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        backgroundColor: '#e2e8f0',
                        flexShrink: 0,
                      }}
                    >
                      {h.image ? (
                        <img
                          src={
                            h.image.startsWith('http')
                              ? h.image
                              : `http://localhost:5000${h.image}`
                          }
                          alt={h.title}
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
                          }}
                        >
                          <Hotel size={22} />
                        </div>
                      )}
                    </div>
                    <div style={{ flex: 1 }}>
                      <Link
                        to={`/hotels/${h.id}`}
                        style={{ fontWeight: 600, color: 'var(--dark)' }}
                      >
                        {h.title}
                      </Link>
                      <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                        From ₹{Number(h.price).toLocaleString('en-IN')} / night
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                No hotels found in the database.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
