const db = require('../config/db');

/**
 * Get all bookings with hotel and room details
 */
exports.getAllBookings = async (req, res, next) => {
  try {
    const { hotel_id, status } = req.query;
    let query = `
      SELECT b.*,
             h.title AS hotel_title,
             r.room_number,
             r.room_type
      FROM bookings b
      JOIN hotels h ON b.hotel_id = h.id
      JOIN rooms r ON b.room_id = r.id
    `;
    const params = [];
    const conditions = [];

    if (hotel_id) {
      params.push(hotel_id);
      conditions.push(`b.hotel_id = $${params.length}`);
    }

    if (status) {
      params.push(status);
      conditions.push(`b.status = $${params.length}`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY b.created_at DESC';

    const result = await db.query(query, params);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single booking by ID
 */
exports.getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT b.*,
             h.title AS hotel_title,
             h.price AS hotel_base_price,
             r.room_number,
             r.room_type,
             r.price_per_night
      FROM bookings b
      JOIN hotels h ON b.hotel_id = h.id
      JOIN rooms r ON b.room_id = r.id
      WHERE b.id = $1
    `;
    const result = await db.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Booking with ID ${id} not found`,
      });
    }

    res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new booking
 */
exports.createBooking = async (req, res, next) => {
  try {
    const {
      hotel_id,
      room_id,
      guest_name,
      guest_email,
      guest_phone,
      check_in,
      check_out,
      status,
    } = req.body;

    if (!hotel_id || !room_id || !guest_name || !guest_email || !guest_phone || !check_in || !check_out) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all booking details (hotel, room, guest info, and check-in/out dates)',
      });
    }

    // Verify room and fetch price
    const roomRes = await db.query('SELECT * FROM rooms WHERE id = $1 AND hotel_id = $2', [room_id, hotel_id]);
    if (roomRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Selected room does not belong to the selected hotel or does not exist',
      });
    }

    const room = roomRes.rows[0];

    // Calculate nights
    const inDate = new Date(check_in);
    const outDate = new Date(check_out);
    const diffTime = outDate.getTime() - inDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date',
      });
    }

    const totalPrice = diffDays * parseFloat(room.price_per_night);

    const query = `
      INSERT INTO bookings (hotel_id, room_id, guest_name, guest_email, guest_phone, check_in, check_out, total_nights, total_price, status, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
      RETURNING *;
    `;

    const values = [
      hotel_id,
      room_id,
      guest_name.trim(),
      guest_email.trim(),
      guest_phone.trim(),
      check_in,
      check_out,
      diffDays,
      totalPrice,
      status || 'Confirmed',
    ];

    const result = await db.query(query, values);

    // Update room status to 'Booked' if booking is active
    await db.query("UPDATE rooms SET status = 'Booked', updated_at = NOW() WHERE id = $1", [room_id]);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update booking status
 */
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required (e.g. Confirmed, Checked In, Checked Out, Cancelled)',
      });
    }

    const bookingRes = await db.query('SELECT * FROM bookings WHERE id = $1', [id]);
    if (bookingRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Booking with ID ${id} not found`,
      });
    }

    const booking = bookingRes.rows[0];

    const updateRes = await db.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    // If checked out or cancelled, free the room back to 'Available'
    if (status === 'Checked Out' || status === 'Cancelled') {
      await db.query("UPDATE rooms SET status = 'Available', updated_at = NOW() WHERE id = $1", [booking.room_id]);
    } else if (status === 'Confirmed' || status === 'Checked In') {
      await db.query("UPDATE rooms SET status = 'Booked', updated_at = NOW() WHERE id = $1", [booking.room_id]);
    }

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      data: updateRes.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a booking
 */
exports.deleteBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM bookings WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Booking with ID ${id} not found`,
      });
    }

    const booking = result.rows[0];
    // Free the room back to 'Available'
    await db.query("UPDATE rooms SET status = 'Available', updated_at = NOW() WHERE id = $1", [booking.room_id]);

    res.status(200).json({
      success: true,
      message: 'Booking deleted successfully',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};
