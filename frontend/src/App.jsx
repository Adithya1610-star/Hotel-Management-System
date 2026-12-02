import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Dashboard from './pages/Dashboard';
import HotelList from './pages/HotelList';
import HotelDetail from './pages/HotelDetail';
import HotelForm from './pages/HotelForm';
import RoomList from './pages/RoomList';
import BookingList from './pages/BookingList';
import BookingForm from './pages/BookingForm';

function App() {
  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/hotels" element={<HotelList />} />
          <Route path="/hotels/new" element={<HotelForm />} />
          <Route path="/hotels/edit/:id" element={<HotelForm />} />
          <Route path="/hotels/:id" element={<HotelDetail />} />
          <Route path="/rooms" element={<RoomList />} />
          <Route path="/bookings" element={<BookingList />} />
          <Route path="/bookings/new" element={<BookingForm />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
