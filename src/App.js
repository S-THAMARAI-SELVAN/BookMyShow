import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Booking from './pages/Booking';
import './styles/App.css';

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<Booking />} />
      </Routes>
    </div>
  );
}

export default App;
