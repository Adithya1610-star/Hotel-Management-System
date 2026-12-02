const db = require('../config/db');

/**
 * Get all rooms, optionally filtered by hotel_id or status
 */
exports.getAllRooms = async (req, res, next) => {
  try {
    const { hotel_id, status } = req.query;
    let query = `
      SELECT r.*, h.title AS hotel_title, h.price AS hotel_base_price
      FROM rooms r
      JOIN hotels h ON r.hotel_id = h.id
    `;
    const params = [];
    const conditions = [];

    if (hotel_id) {
      params.push(hotel_id);
      conditions.push(`r.hotel_id = $${params.length}`);
    }

    if (status) {
      params.push(status);
      conditions.push(`r.status = $${params.length}`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY r.hotel_id ASC, r.room_number ASC';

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
 * Get room by ID
 */
exports.getRoomById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT r.*, h.title AS hotel_title
      FROM rooms r
      JOIN hotels h ON r.hotel_id = h.id
      WHERE r.id = $1
    `;
    const result = await db.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Room with ID ${id} not found`,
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
 * Create a new room
 */
exports.createRoom = async (req, res, next) => {
  try {
    const { hotel_id, room_number, room_type, price_per_night, capacity, status, amenities } = req.body;

    if (!hotel_id || !room_number || !room_type || price_per_night === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide hotel_id, room_number, room_type and price_per_night',
      });
    }

    // Verify hotel exists
    const hotelCheck = await db.query('SELECT id FROM hotels WHERE id = $1', [hotel_id]);
    if (hotelCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Hotel with ID ${hotel_id} does not exist`,
      });
    }

    const query = `
      INSERT INTO rooms (hotel_id, room_number, room_type, price_per_night, capacity, status, amenities, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
      RETURNING *;
    `;

    const values = [
      hotel_id,
      room_number.trim(),
      room_type.trim(),
      parseFloat(price_per_night),
      capacity ? parseInt(capacity, 10) : 2,
      status || 'Available',
      amenities || '',
    ];

    const result = await db.query(query, values);

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing room
 */
exports.updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { room_number, room_type, price_per_night, capacity, status, amenities } = req.body;

    const existing = await db.query('SELECT * FROM rooms WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Room with ID ${id} not found`,
      });
    }

    const current = existing.rows[0];

    const query = `
      UPDATE rooms
      SET room_number = $1,
          room_type = $2,
          price_per_night = $3,
          capacity = $4,
          status = $5,
          amenities = $6,
          updated_at = NOW()
      WHERE id = $7
      RETURNING *;
    `;

    const values = [
      room_number !== undefined ? room_number.trim() : current.room_number,
      room_type !== undefined ? room_type.trim() : current.room_type,
      price_per_night !== undefined ? parseFloat(price_per_night) : current.price_per_night,
      capacity !== undefined ? parseInt(capacity, 10) : current.capacity,
      status !== undefined ? status : current.status,
      amenities !== undefined ? amenities : current.amenities,
      id,
    ];

    const result = await db.query(query, values);

    res.status(200).json({
      success: true,
      message: 'Room updated successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a room
 */
exports.deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM rooms WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Room with ID ${id} not found`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Room deleted successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};
