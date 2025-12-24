# Book My Show - Movie Ticket Booking System

A real-time movie ticket booking web application with WebSocket support and Redis-based concurrent seat management.

## Features

- 🎬 **Real-time Seat Booking**: Live updates using WebSocket (Socket.io)
- 🔒 **Concurrent Booking Management**: Redis-based seat locking system
- ⏱️ **TTL Lock System**: Seats are held for 1 minute before automatic release
- 🎨 **Modern UI/UX**: Beautiful, responsive design with intuitive seat selection
- 🔄 **Live Updates**: See seat availability changes in real-time across all users

## Tech Stack

### Frontend
- React 18
- Socket.io Client
- CSS3 with modern gradients and animations

### Backend
- Node.js with Express
- Socket.io for WebSocket communication
- Redis for seat locking and state management

## Prerequisites

Before running the application, make sure you have:

1. **Node.js** (v14 or higher)
2. **Redis Server** running on your machine

### Installing Redis

#### Windows:
- Download Redis from: https://github.com/microsoftarchive/redis/releases
- Or use WSL2 with Redis
- Or use Docker: `docker run -d -p 6379:6379 redis:latest`

#### macOS:
```bash
brew install redis
brew services start redis
```

#### Linux:
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

## Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Start Redis Server** (if not already running):
   - Make sure Redis is running on `localhost:6379`

3. **Start the backend server:**
```bash
npm run server
```
The server will run on `http://localhost:5000`

4. **Start the frontend** (in a new terminal):
```bash
npm start
```
The frontend will run on `http://localhost:3000`

## How It Works

### Seat States
- **Available** (Gray): Seat is free and can be selected
- **Selected** (Purple): You have selected this seat (held for 1 minute)
- **Held** (Yellow): Another user is holding this seat
- **Booked** (Red): Seat is permanently booked

### Booking Flow
1. Click on an available seat to hold it
2. The seat is locked in Redis with a 1-minute TTL
3. All users see the seat as "held" in real-time
4. Complete your booking within 1 minute
5. If not booked within 1 minute, the lock expires and the seat becomes available again

### Concurrent Booking Protection
- When two users try to book the same seat simultaneously, Redis ensures only one gets the lock
- The second user sees the seat as "held by another user"
- After 1 minute, if not booked, the lock automatically expires

## Project Structure

```
book-my-show/
├── server/
│   └── index.js          # Express server with Socket.io and Redis
├── src/
│   ├── pages/
│   │   ├── Booking.js    # Main booking component
│   │   └── Booking.css   # Booking page styles
│   ├── App.js            # Main app component
│   └── index.js          # React entry point
├── public/
│   └── index.html        # HTML template
└── package.json          # Dependencies and scripts
```

## API Endpoints

- `GET /api/seats` - Get all seats status
- `POST /api/seats/lock` - Lock a seat (body: `{seatId, userId}`)
- `POST /api/seats/release` - Release a seat lock (body: `{seatId, userId}`)
- `POST /api/seats/book` - Book a seat (body: `{seatId, userId}`)

## WebSocket Events

- `seatUpdate` - Broadcasted when seat status changes (contains updated seats object)

## Configuration

The application uses:
- **Backend Port**: 5000 (configurable via `PORT` environment variable)
- **Frontend Port**: 3000 (React default)
- **Redis**: localhost:6379 (default Redis port)
- **Seat Layout**: 10 rows × 15 seats per row
- **Lock TTL**: 60 seconds (1 minute)

## Troubleshooting

### Redis Connection Error
- Ensure Redis is installed and running
- Check if Redis is accessible on `localhost:6379`
- Try: `redis-cli ping` (should return `PONG`)

### Port Already in Use
- Change the backend port in `server/index.js` or use environment variable
- Update the proxy in `package.json` if you change the backend port

### WebSocket Connection Issues
- Ensure both frontend and backend are running
- Check CORS settings in `server/index.js`
- Verify the API_URL in `src/pages/Booking.js`

## License

MIT

