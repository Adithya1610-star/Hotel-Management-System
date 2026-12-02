import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Building2, LayoutDashboard, Hotel, BedDouble, CalendarCheck, PlusCircle } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="nav-wrapper">
        <Link to="/" className="brand-logo">
          <Building2 size={26} color="#2563eb" />
          <span>StayHub Manager</span>
        </Link>

        <ul className="nav-links">
          <li>
            <NavLink
              to="/"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/hotels"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Hotel size={18} />
              <span>Hotels</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/rooms"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <BedDouble size={18} />
              <span>Rooms</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/bookings"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <CalendarCheck size={18} />
              <span>Bookings</span>
            </NavLink>
          </li>
        </ul>

        <div>
          <Link to="/hotels/new" className="btn btn-primary btn-sm">
            <PlusCircle size={16} />
            <span>Add Hotel</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
