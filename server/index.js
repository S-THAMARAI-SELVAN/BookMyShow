const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const redis = require('redis');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Redis client setup
const redisClient = redis.createClient({
  socket: {
    host: 'localhost',
    port: 6379,
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        console.error('Redis: Too many reconnection attempts, giving up');
        return new Error('Too many retries');
      }
      return Math.min(retries * 100, 3000);
    }
  }
});

let redisConnected = false;

redisClient.on('error', (err) => {
  console.error('Redis Client Error:', err.message);
  redisConnected = false;
});

redisClient.on('connect', () => {
  console.log('Redis Client Connected');
  redisConnected = true;
});

redisClient.on('ready', () => {
  console.log('Redis Client Ready');
  redisConnected = true;
});

// Connect to Redis
(async () => {
  try {
    await redisClient.connect();
    console.log('Redis connected successfully');
    redisConnected = true;
  } catch (error) {
    console.error('Redis connection error:', error.message);
    console.error('Please make sure Redis is running on localhost:6379');
    redisConnected = false;
  }
})();

// Initialize seats data (10 rows x 15 seats)
const TOTAL_ROWS = 10;
const TOTAL_SEATS_PER_ROW = 15;
const SEAT_LOCK_TTL = 60; // 1 minute in seconds

// Helper function to generate seat ID
const getSeatId = (row, seat) => `R${row}-S${seat}`;

// Initialize seats in Redis if not exists
async function initializeSeats() {
  if (!redisConnected) {
    console.log('Waiting for Redis connection before initializing seats...');
    return;
  }
  try {
    for (let row = 1; row <= TOTAL_ROWS; row++) {
      for (let seat = 1; seat <= TOTAL_SEATS_PER_ROW; seat++) {
        const seatId = getSeatId(row, seat);
        const exists = await redisClient.exists(`seat:${seatId}`);
        if (!exists) {
          await redisClient.set(`seat:${seatId}`, 'available');
        }
      }
    }
    console.log('Seats initialized');
  } catch (error) {
    console.error('Error initializing seats:', error.message);
  }
}

// Get all seats status
async function getAllSeats() {
  if (!redisConnected) {
    throw new Error('Redis is not connected');
  }
  const seats = {};
  for (let row = 1; row <= TOTAL_ROWS; row++) {
    for (let seat = 1; seat <= TOTAL_SEATS_PER_ROW; seat++) {
      const seatId = getSeatId(row, seat);
      const status = await redisClient.get(`seat:${seatId}`);
      seats[seatId] = status || 'available';
    }
  }
  return seats;
}

// Lock a seat
async function lockSeat(seatId, userId) {
  if (!redisConnected) {
    throw new Error('Redis is not connected');
  }
  const lockKey = `lock:${seatId}`;
  const seatKey = `seat:${seatId}`;
  
  // Check if seat is already locked
  const existingLock = await redisClient.get(lockKey);
  if (existingLock) {
    return { success: false, message: 'Seat is already held by another user' };
  }

  // Check if seat is booked
  const seatStatus = await redisClient.get(seatKey);
  if (seatStatus === 'booked') {
    return { success: false, message: 'Seat is already booked' };
  }

  // Set lock with TTL
  await redisClient.setEx(lockKey, SEAT_LOCK_TTL, userId);
  await redisClient.set(seatKey, 'held');
  
  return { success: true, message: 'Seat held successfully', ttl: SEAT_LOCK_TTL };
}

// Release a seat lock
async function releaseSeat(seatId, userId) {
  if (!redisConnected) {
    throw new Error('Redis is not connected');
  }
  const lockKey = `lock:${seatId}`;
  const seatKey = `seat:${seatId}`;
  
  const lockOwner = await redisClient.get(lockKey);
  if (lockOwner === userId) {
    await redisClient.del(lockKey);
    await redisClient.set(seatKey, 'available');
    return { success: true, message: 'Seat released' };
  }
  
  return { success: false, message: 'You do not own this lock' };
}

// Book a seat
async function bookSeat(seatId, userId) {
  if (!redisConnected) {
    throw new Error('Redis is not connected');
  }
  const lockKey = `lock:${seatId}`;
  const seatKey = `seat:${seatId}`;
  
  const lockOwner = await redisClient.get(lockKey);
  if (lockOwner !== userId) {
    return { success: false, message: 'You do not have a lock on this seat' };
  }

  await redisClient.set(seatKey, 'booked');
  await redisClient.del(lockKey);
  
  return { success: true, message: 'Seat booked successfully' };
}

// API Routes
app.get('/api/seats', async (req, res) => {
  try {
    const seats = await getAllSeats();
    res.json({ success: true, seats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/seats/lock', async (req, res) => {
  try {
    const { seatId, userId } = req.body;
    if (!seatId || !userId) {
      return res.status(400).json({ success: false, message: 'seatId and userId are required' });
    }
    
    const result = await lockSeat(seatId, userId);
    
    if (result.success) {
      // Broadcast seat update to all clients
      const seats = await getAllSeats();
      io.emit('seatUpdate', { seats });
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/seats/release', async (req, res) => {
  try {
    const { seatId, userId } = req.body;
    if (!seatId || !userId) {
      return res.status(400).json({ success: false, message: 'seatId and userId are required' });
    }
    
    const result = await releaseSeat(seatId, userId);
    
    if (result.success) {
      // Broadcast seat update to all clients
      const seats = await getAllSeats();
      io.emit('seatUpdate', { seats });
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/seats/book', async (req, res) => {
  try {
    const { seatId, userId } = req.body;
    if (!seatId || !userId) {
      return res.status(400).json({ success: false, message: 'seatId and userId are required' });
    }
    
    const result = await bookSeat(seatId, userId);
    
    if (result.success) {
      // Broadcast seat update to all clients
      const seats = await getAllSeats();
      io.emit('seatUpdate', { seats });
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Send initial seats data
  getAllSeats().then(seats => {
    socket.emit('seatUpdate', { seats });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Cleanup expired locks periodically
setInterval(async () => {
  try {
    const seats = await getAllSeats();
    for (const [seatId, status] of Object.entries(seats)) {
      if (status === 'held') {
        const lockKey = `lock:${seatId}`;
        const lockExists = await redisClient.exists(lockKey);
        if (!lockExists) {
          // Lock expired, release the seat
          await redisClient.set(`seat:${seatId}`, 'available');
        }
      }
    }
    // Broadcast update
    const updatedSeats = await getAllSeats();
    io.emit('seatUpdate', { seats: updatedSeats });
  } catch (error) {
    console.error('Error cleaning up expired locks:', error);
  }
}, 5000); // Check every 5 seconds

// Initialize seats when Redis is ready
redisClient.on('ready', async () => {
  await initializeSeats();
});

// Also try to initialize on connect (fallback)
setTimeout(async () => {
  if (redisConnected) {
    await initializeSeats();
  }
}, 2000);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

