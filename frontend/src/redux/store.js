import { configureStore } from '@reduxjs/toolkit';
import hotelReducer from './slices/hotelSlice';
import roomReducer from './slices/roomSlice';
import bookingReducer from './slices/bookingSlice';
import dashboardReducer from './slices/dashboardSlice';

export const store = configureStore({
  reducer: {
    hotels: hotelReducer,
    rooms: roomReducer,
    bookings: bookingReducer,
    dashboard: dashboardReducer,
  },
});

export default store;
