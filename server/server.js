import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { seedChallenges, dbOps } from './models/dbInterface.js';

// Load routes
import emissionsRouter from './routes/emissions.js';
import goalsRouter from './routes/goals.js';
import challengesRouter from './routes/challenges.js';
import aiRouter from './routes/ai.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/emissions', emissionsRouter);
app.use('/api/goals', goalsRouter);
app.use('/api/challenges', challengesRouter);
app.use('/api/ai', aiRouter);

// Get user profile details
app.get('/api/user', async (req, res) => {
  try {
    const { userId = 'guest' } = req.query;
    const user = await dbOps.getUser(userId);
    res.json(user);
  } catch (err) {
    console.error('Error fetching user info:', err);
    res.status(500).json({ error: 'Server error fetching user profile.' });
  }
});

// Setup & start
const startServer = async () => {
  // Connect to Database
  await connectDB();
  
  // Seed initial challenges
  await seedChallenges();

  app.listen(PORT, () => {
    console.log(`🚀 EcoTrack Server running on port ${PORT}`);
  });
};

startServer();
