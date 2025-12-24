import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './Booking.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const Booking = () => {
  const [seats, setSeats] = useState({});
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [userId] = useState(() => `user-${Math.random().toString(36).substr(2, 9)}`);
  const [socket, setSocket] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const TOTAL_ROWS = 10;
  const TOTAL_SEATS_PER_ROW = 15;

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io(API_URL);
    setSocket(newSocket);

    // Fetch initial seats
    fetchSeats();

    // Listen for seat updates
    newSocket.on('seatUpdate', (data) => {
      setSeats(data.seats);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const fetchSeats = async () => {
    try {
      const response = await fetch(`${API_URL}/api/seats`);
      const data = await response.json();
      if (data.success) {
        setSeats(data.seats);
      }
    } catch (error) {
      console.error('Error fetching seats:', error);
      showMessage('Error loading seats', 'error');
    }
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const handleSeatClick = async (seatId) => {
    const seatStatus = seats[seatId];

    if (seatStatus === 'booked') {
      showMessage('This seat is already booked', 'error');
      return;
    }

    if (seatStatus === 'held') {
      // Check if it's held by current user
      showMessage('This seat is currently held by another user', 'warning');
      return;
    }

    if (seatStatus === 'available') {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/api/seats/lock`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ seatId, userId }),
        });

        const data = await response.json();
        if (data.success) {
          setSelectedSeats([...selectedSeats, seatId]);
          showMessage(`Seat ${seatId} held! You have 1 minute to confirm booking.`, 'success');
        } else {
          showMessage(data.message, 'error');
        }
      } catch (error) {
        showMessage('Error holding seat', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleReleaseSeat = async (seatId) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/seats/release`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ seatId, userId }),
      });

      const data = await response.json();
      if (data.success) {
        setSelectedSeats(selectedSeats.filter(id => id !== seatId));
        showMessage(`Seat ${seatId} released`, 'success');
      } else {
        showMessage(data.message, 'error');
      }
    } catch (error) {
      showMessage('Error releasing seat', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBookSeats = async () => {
    if (selectedSeats.length === 0) {
      showMessage('Please select at least one seat', 'warning');
      return;
    }

    setLoading(true);
    try {
      const bookingPromises = selectedSeats.map(seatId =>
        fetch(`${API_URL}/api/seats/book`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ seatId, userId }),
        })
      );

      const responses = await Promise.all(bookingPromises);
      const results = await Promise.all(responses.map(r => r.json()));

      const allSuccess = results.every(r => r.success);
      if (allSuccess) {
        showMessage(`Successfully booked ${selectedSeats.length} seat(s)!`, 'success');
        setSelectedSeats([]);
      } else {
        const failed = results.filter(r => !r.success);
        showMessage(`Failed to book ${failed.length} seat(s)`, 'error');
      }
    } catch (error) {
      showMessage('Error booking seats', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getSeatClass = (seatId) => {
    const status = seats[seatId];
    const isSelected = selectedSeats.includes(seatId);
    
    if (isSelected) return 'seat selected';
    if (status === 'booked') return 'seat booked';
    if (status === 'held') return 'seat held';
    return 'seat available';
  };

  const getSeatId = (row, seat) => `R${row}-S${seat}`;

  return (
    <div className="booking-container">
      <div className="booking-header">
        <h1>🎬 Book My Show</h1>
        <p className="subtitle">Select your seats for the best movie experience</p>
        <p className="user-id">User ID: {userId}</p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="screen-section">
        <div className="screen">SCREEN</div>
        <div className="screen-direction">⬇ All eyes this way</div>
      </div>

      <div className="seats-container">
        <div className="row-numbers">
          {Array.from({ length: TOTAL_ROWS }, (_, i) => (
            <div key={i} className="row-number">{i + 1}</div>
          ))}
        </div>
        
        <div className="seats-grid">
          {Array.from({ length: TOTAL_ROWS }, (_, rowIndex) => (
            <div key={rowIndex} className="seat-row">
              {Array.from({ length: TOTAL_SEATS_PER_ROW }, (_, seatIndex) => {
                const seatId = getSeatId(rowIndex + 1, seatIndex + 1);
                const seatClass = getSeatClass(seatId);
                const isSelected = selectedSeats.includes(seatId);
                
                return (
                  <div
                    key={seatIndex}
                    className={seatClass}
                    onClick={() => handleSeatClick(seatId)}
                    title={seatId}
                  >
                    {seatIndex + 1}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="legend">
        <div className="legend-item">
          <div className="seat available"></div>
          <span>Available</span>
        </div>
        <div className="legend-item">
          <div className="seat selected"></div>
          <span>Your Selection</span>
        </div>
        <div className="legend-item">
          <div className="seat held"></div>
          <span>Held by Others</span>
        </div>
        <div className="legend-item">
          <div className="seat booked"></div>
          <span>Booked</span>
        </div>
      </div>

      {selectedSeats.length > 0 && (
        <div className="booking-actions">
          <div className="selected-seats-info">
            <h3>Selected Seats ({selectedSeats.length}):</h3>
            <div className="selected-seats-list">
              {selectedSeats.map(seatId => (
                <div key={seatId} className="selected-seat-item">
                  <span>{seatId}</span>
                  <button
                    onClick={() => handleReleaseSeat(seatId)}
                    className="release-btn"
                    disabled={loading}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={handleBookSeats}
            className="book-btn"
            disabled={loading}
          >
            {loading ? 'Processing...' : `Book ${selectedSeats.length} Seat(s)`}
          </button>
        </div>
      )}

      <div className="info-box">
        <p>💡 <strong>Tip:</strong> When you select a seat, it will be held for 1 minute. Complete your booking within this time!</p>
      </div>
    </div>
  );
};

export default Booking;

