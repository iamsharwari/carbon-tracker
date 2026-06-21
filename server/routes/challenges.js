import express from 'express';
import { dbOps } from '../models/dbInterface.js';

const router = express.Router();

const LEADERBOARD_BOTS = [
  { name: 'Greta T.', points: 1550, badges: ['Climate Hero', 'Eco Rookie', 'Green Traveler'] },
  { name: 'Solar Sarah', points: 1200, badges: ['Energy Saver', 'Eco Rookie'] },
  { name: 'Biker Ben', points: 950, badges: ['Green Traveler', 'Eco Rookie'] },
  { name: 'ZeroWaste Zoe', points: 850, badges: ['Waste Minimizer', 'Eco Rookie'] },
  { name: 'Eco Explorer', points: 600, badges: ['Eco Rookie'] }
];

// @route   GET /api/challenges
// @desc    Get all challenges and user status
router.get('/', async (req, res) => {
  try {
    const { userId = 'guest' } = req.query;
    const challenges = await dbOps.getChallenges();
    const user = await dbOps.getUser(userId);

    const formattedChallenges = challenges.map(ch => {
      const plainChallenge = ch.toObject ? ch.toObject() : ch;
      const isEnrolled = user.joinedChallenges?.includes(plainChallenge.id) || false;
      const isCompleted = user.completedChallenges?.includes(plainChallenge.id) || false;

      return {
        ...plainChallenge,
        isEnrolled,
        isCompleted
      };
    });

    res.json(formattedChallenges);
  } catch (err) {
    console.error('Error fetching challenges:', err);
    res.status(500).json({ error: 'Server error loading challenges.' });
  }
});

// @route   POST /api/challenges/enroll
// @desc    Enroll in a challenge
router.post('/enroll', async (req, res) => {
  try {
    const { userId = 'guest', challengeId } = req.body;

    if (!challengeId) {
      return res.status(400).json({ error: 'Challenge ID is required' });
    }

    const updatedChallenge = await dbOps.enrollInChallenge(challengeId, userId);
    const updatedUser = await dbOps.getUser(userId);

    res.json({
      success: true,
      challenge: updatedChallenge,
      user: updatedUser
    });
  } catch (err) {
    console.error('Error enrolling in challenge:', err);
    res.status(500).json({ error: 'Server error joining challenge.' });
  }
});

// @route   POST /api/challenges/complete
// @desc    Complete a challenge and earn points
router.post('/complete', async (req, res) => {
  try {
    const { userId = 'guest', challengeId } = req.body;

    if (!challengeId) {
      return res.status(400).json({ error: 'Challenge ID is required' });
    }

    const challenges = await dbOps.getChallenges();
    const challenge = challenges.find(ch => ch.id === challengeId);
    
    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' });
    }

    const pointsToAward = challenge.points || 100;
    const result = await dbOps.completeChallengeInDB(challengeId, userId, pointsToAward);

    res.json({
      success: true,
      user: result.user,
      challenge: result.challenge,
      pointsEarned: pointsToAward
    });
  } catch (err) {
    console.error('Error completing challenge:', err);
    res.status(500).json({ error: 'Server error completing challenge.' });
  }
});

// @route   GET /api/challenges/leaderboard
// @desc    Get leaderboard rankings
router.get('/leaderboard', async (req, res) => {
  try {
    const { userId = 'guest' } = req.query;
    const realUsers = await dbOps.getAllUsers();
    
    // Convert real users to basic list
    const userList = realUsers.map(u => ({
      name: u.name === userId ? `${u.name} (You)` : u.name,
      points: u.points || 0,
      badges: u.badges || [],
      isCurrentUser: u.name === userId
    }));

    // Ensure the current guest user is in the list
    let currentUserFound = userList.find(u => u.isCurrentUser);
    if (!currentUserFound) {
      const user = await dbOps.getUser(userId);
      userList.push({
        name: `${user.name} (You)`,
        points: user.points || 0,
        badges: user.badges || [],
        isCurrentUser: true
      });
    }

    // Blend in leaderboard bots
    LEADERBOARD_BOTS.forEach(bot => {
      // Avoid duplication if user's name matches a bot's name
      if (!userList.some(u => u.name.toLowerCase() === bot.name.toLowerCase())) {
        userList.push({
          name: bot.name,
          points: bot.points,
          badges: bot.badges,
          isCurrentUser: false
        });
      }
    });

    // Sort leaderboard list descending by points
    userList.sort((a, b) => b.points - a.points);

    // Attach ranks
    const rankedLeaderboard = userList.map((entry, index) => ({
      rank: index + 1,
      ...entry
    }));

    res.json(rankedLeaderboard);
  } catch (err) {
    console.error('Error loading leaderboard:', err);
    res.status(500).json({ error: 'Server error loading leaderboard.' });
  }
});

export default router;
