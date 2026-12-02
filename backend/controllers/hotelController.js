const db = require('../config/db');
const fs = require('fs');
const path = require('path');

// Helper to remove uploaded file if needed
const removeFile = (filePath) => {
  if (!filePath) return;
  // If the path starts with /uploads, resolve from root backend
  const relativePath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
  const absolutePath = path.join(__dirname, '..', relativePath);
  if (fs.existsSync(absolutePath)) {
    try {
      fs.unlinkSync(absolutePath);
    } catch (err) {
      console.warn('Could not delete file:', err.message);
    }
  }
};

/**
 * Get all hotels with optional search filter
 */
exports.getAllHotels = async (req, res, next) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM hotels';
    const params = [];

    if (search && search.trim() !== '') {
      query += ' WHERE title ILIKE $1 OR description ILIKE $1';
      params.push(`%${search.trim()}%`);
    }

    query += ' ORDER BY created_at DESC';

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
 * Get single hotel by ID with room count and room list
 */
exports.getHotelById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const hotelResult = await db.query('SELECT * FROM hotels WHERE id = $1', [id]);

    if (hotelResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Hotel with ID ${id} not found`,
      });
    }

    // Also fetch rooms for this hotel
    const roomsResult = await db.query(
      'SELECT * FROM rooms WHERE hotel_id = $1 ORDER BY room_number ASC',
      [id]
    );

    const hotel = hotelResult.rows[0];
    hotel.rooms = roomsResult.rows;

    res.status(200).json({
      success: true,
      data: hotel,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new hotel
 */
exports.createHotel = async (req, res, next) => {
  try {
    const { title, description, latitude, longitude, price } = req.body;

    // Basic validation
    if (!title || !description || latitude === undefined || longitude === undefined || price === undefined) {
      if (req.file) {
        removeFile(req.file.path);
      }
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title, description, latitude, longitude, price',
      });
    }

    const parsedLat = parseFloat(latitude);
    const parsedLng = parseFloat(longitude);
    const parsedPrice = parseFloat(price);

    if (isNaN(parsedLat) || isNaN(parsedLng) || isNaN(parsedPrice)) {
      if (req.file) {
        removeFile(req.file.path);
      }
      return res.status(400).json({
        success: false,
        message: 'Latitude, longitude and price must be valid numbers',
      });
    }

    // Relative web path for the uploaded image
    let imagePath = null;
    if (req.file) {
      imagePath = `/uploads/hotels/${req.file.filename}`;
    }

    const query = `
      INSERT INTO hotels (title, description, latitude, longitude, price, image, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      RETURNING *;
    `;

    const values = [title.trim(), description.trim(), parsedLat, parsedLng, parsedPrice, imagePath];
    const result = await db.query(query, values);

    res.status(201).json({
      success: true,
      message: 'Hotel created successfully',
      data: result.rows[0],
    });
  } catch (error) {
    if (req.file) {
      removeFile(req.file.path);
    }
    next(error);
  }
};

/**
 * Update an existing hotel
 */
exports.updateHotel = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, latitude, longitude, price } = req.body;

    // Check if hotel exists
    const existing = await db.query('SELECT * FROM hotels WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      if (req.file) {
        removeFile(req.file.path);
      }
      return res.status(404).json({
        success: false,
        message: `Hotel with ID ${id} not found`,
      });
    }

    const currentHotel = existing.rows[0];

    const updatedTitle = title !== undefined ? title.trim() : currentHotel.title;
    const updatedDesc = description !== undefined ? description.trim() : currentHotel.description;
    const updatedLat = latitude !== undefined ? parseFloat(latitude) : currentHotel.latitude;
    const updatedLng = longitude !== undefined ? parseFloat(longitude) : currentHotel.longitude;
    const updatedPrice = price !== undefined ? parseFloat(price) : currentHotel.price;

    let updatedImage = currentHotel.image;
    if (req.file) {
      // New image uploaded, delete old image if it was local
      if (currentHotel.image && currentHotel.image.startsWith('/uploads')) {
        removeFile(currentHotel.image);
      }
      updatedImage = `/uploads/hotels/${req.file.filename}`;
    }

    const query = `
      UPDATE hotels
      SET title = $1, description = $2, latitude = $3, longitude = $4, price = $5, image = $6, updated_at = NOW()
      WHERE id = $7
      RETURNING *;
    `;

    const values = [updatedTitle, updatedDesc, updatedLat, updatedLng, updatedPrice, updatedImage, id];
    const result = await db.query(query, values);

    res.status(200).json({
      success: true,
      message: 'Hotel updated successfully',
      data: result.rows[0],
    });
  } catch (error) {
    if (req.file) {
      removeFile(req.file.path);
    }
    next(error);
  }
};

/**
 * Delete a hotel
 */
exports.deleteHotel = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query('DELETE FROM hotels WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Hotel with ID ${id} not found`,
      });
    }

    const deletedHotel = result.rows[0];
    if (deletedHotel.image && deletedHotel.image.startsWith('/uploads')) {
      removeFile(deletedHotel.image);
    }

    res.status(200).json({
      success: true,
      message: 'Hotel deleted successfully',
      data: deletedHotel,
    });
  } catch (error) {
    next(error);
  }
};
