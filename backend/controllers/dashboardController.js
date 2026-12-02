const db = require('../config/db');

/**
 * Get aggregated dashboard statistics directly from PostgreSQL
 */
exports.getDashboardStats = async (req, res, next) => {
  try {
    // 1. Total hotels
    const hotelsRes = await db.query('SELECT COUNT(*)::int AS total FROM hotels');
    const totalHotels = hotelsRes.rows[0].total || 0;

    // 2. Room statistics
    const roomsTotalRes = await db.query('SELECT COUNT(*)::int AS total FROM rooms');
    const totalRooms = roomsTotalRes.rows[0].total || 0;

    const availableRoomsRes = await db.query(
      "SELECT COUNT(*)::int AS available FROM rooms WHERE status = 'Available'"
    );
    const availableRooms = availableRoomsRes.rows[0].available || 0;

    const bookedRoomsRes = await db.query(
      "SELECT COUNT(*)::int AS booked FROM rooms WHERE status = 'Booked' OR status = 'Occupied'"
    );
    const bookedRooms = bookedRoomsRes.rows[0].booked || 0;

    // 3. Bookings and revenue
    const bookingsRes = await db.query('SELECT COUNT(*)::int AS total FROM bookings');
    const totalBookings = bookingsRes.rows[0].total || 0;

    const revenueRes = await db.query(
      "SELECT COALESCE(SUM(total_price), 0)::numeric(12,2) AS total_revenue FROM bookings WHERE status != 'Cancelled'"
    );
    const totalRevenue = parseFloat(revenueRes.rows[0].total_revenue) || 0;

    // 4. Recent bookings (last 5)
    const recentBookingsRes = await db.query(`
      SELECT b.id, b.guest_name, b.check_in, b.check_out, b.total_price, b.status,
             h.title AS hotel_title, r.room_number, r.room_type
      FROM bookings b
      JOIN hotels h ON b.hotel_id = h.id
      JOIN rooms r ON b.room_id = r.id
      ORDER BY b.created_at DESC
      LIMIT 5
    `);

    // 5. Recent hotels (last 4)
    const recentHotelsRes = await db.query(`
      SELECT id, title, price, image, created_at
      FROM hotels
      ORDER BY created_at DESC
      LIMIT 4
    `);

    res.status(200).json({
      success: true,
      data: {
        totalHotels,
        totalRooms,
        availableRooms,
        bookedRooms,
        totalBookings,
        totalRevenue,
        recentBookings: recentBookingsRes.rows,
        recentHotels: recentHotelsRes.rows,
      },
    });
  } catch (error) {
    next(error);
  }
};
