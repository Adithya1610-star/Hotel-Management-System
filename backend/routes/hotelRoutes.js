const express = require('express');
const router = express.Router();
const hotelController = require('../controllers/hotelController');
const upload = require('../middleware/uploadMiddleware');

router.get('/', hotelController.getAllHotels);
router.get('/:id', hotelController.getHotelById);
router.post('/', upload.single('image'), hotelController.createHotel);
router.put('/:id', upload.single('image'), hotelController.updateHotel);
router.delete('/:id', hotelController.deleteHotel);

module.exports = router;
