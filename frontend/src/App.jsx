import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import RoomsPage from './pages/RoomsPage';
import BookingPage from './pages/BookingPage';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Navigate to="/rooms" replace />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/bookings" element={<BookingPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
