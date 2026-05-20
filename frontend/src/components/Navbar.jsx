import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="navbar">
      <span className="navbar-brand">Student Study Room Booking System</span>
      <div className="navbar-links">
        <NavLink to="/rooms" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Rooms
        </NavLink>
        <NavLink to="/bookings" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Bookings
        </NavLink>
      </div>
    </nav>
  );
}
