import { User, Emission, Goal, Challenge } from './schemas.js';
import { localDb, isUsingMongoDB } from '../config/db.js';

// Seed Challenges Data
const defaultChallenges = [
  {
    id: 'no-car-day',
    title: 'No Car Day',
    description: 'Walk, bike, or take public transit today instead of driving a personal vehicle.',
    category: 'transportation',
    points: 100,
    days: 1
  },
  {
    id: 'plastic-free-week',
    title: 'Plastic-Free Week',
    description: 'Avoid buying or using single-use plastics (bottles, bags, straws) for 7 days.',
    category: 'waste',
    points: 300,
    days: 7
  },
  {
    id: 'led-switch',
    title: 'LED Bulbs Switch',
    description: 'Replace at least 3 incandescent bulbs in your home with energy-efficient LED bulbs.',
    category: 'electricity',
    points: 150,
    days: 1
  },
  {
    id: 'save-electricity',
    title: 'Save Electricity Challenge',
    description: 'Unplug idle electronics, turn off unused lights, and reduce AC usage for 24 hours.',
    category: 'electricity',
    points: 100,
    days: 1
  },
  {
    id: 'vegetarian-day',
    title: 'Meat-Free Day',
    description: 'Eat only vegetarian or vegan meals today to reduce food production emissions.',
    category: 'food',
    points: 100,
    days: 1
  },
  {
    id: 'zero-waste-day',
    title: 'Zero Waste Day',
    description: 'Compost organic waste, recycle everything else, and produce zero landfill waste today.',
    category: 'waste',
    points: 150,
    days: 1
  }
];

export const seedChallenges = async () => {
  try {
    if (isUsingMongoDB) {
      const count = await Challenge.countDocuments();
      if (count === 0) {
        await Challenge.insertMany(defaultChallenges);
        console.log('🌱 Seeded default eco challenges into MongoDB.');
      }
    } else {
      const list = localDb.find('challenges');
      if (list.length === 0) {
        for (let challenge of defaultChallenges) {
          localDb.create('challenges', challenge);
        }
        console.log('🌱 Seeded default eco challenges into JSON DB.');
      }
    }
  } catch (err) {
    console.error('❌ Failed to seed challenges:', err);
  }
};

// Create a guest user if none exists
export const getOrCreateGuestUser = async (userId = 'guest') => {
  try {
    if (isUsingMongoDB) {
      let user = await User.findOne({ name: userId });
      if (!user) {
        user = await User.create({
          name: userId,
          email: 'guest@ecotrack.org',
          points: 0,
          joinedChallenges: [],
          completedChallenges: [],
          badges: []
        });
        console.log(`🌱 Created new guest user in MongoDB: ${user.name}`);
      }
      return user;
    } else {
      let user = localDb.findOne('users', { name: userId });
      if (!user) {
        user = localDb.create('users', {
          name: userId,
          email: 'guest@ecotrack.org',
          points: 0,
          joinedChallenges: [],
          completedChallenges: [],
          badges: []
        });
        console.log(`🌱 Created new guest user in JSON DB: ${user.name}`);
      }
      return user;
    }
  } catch (err) {
    console.error('❌ Error in getOrCreateGuestUser:', err);
    return { name: userId, points: 0, badges: [], joinedChallenges: [], completedChallenges: [] };
  }
};

export const dbOps = {
  // USER OPERATIONS
  getUser: async (userId) => {
    return getOrCreateGuestUser(userId);
  },

  updateUser: async (userId, updateData) => {
    if (isUsingMongoDB) {
      return await User.findOneAndUpdate({ name: userId }, updateData, { new: true });
    } else {
      const user = localDb.findOne('users', { name: userId });
      if (!user) return null;
      return localDb.updateOne('users', { name: userId }, updateData);
    }
  },

  getAllUsers: async () => {
    if (isUsingMongoDB) {
      return await User.find().sort({ points: -1 }).limit(10);
    } else {
      const users = localDb.find('users');
      return users.sort((a, b) => b.points - a.points).slice(0, 10);
    }
  },

  // EMISSION OPERATIONS
  getEmissions: async (userId, query = {}) => {
    if (isUsingMongoDB) {
      return await Emission.find({ userId, ...query }).sort({ date: 1 });
    } else {
      return localDb.find('emissions', { userId, ...query }).sort((a, b) => a.date.localeCompare(b.date));
    }
  },

  getEmissionByDate: async (userId, date) => {
    if (isUsingMongoDB) {
      return await Emission.findOne({ userId, date });
    } else {
      return localDb.findOne('emissions', { userId, date });
    }
  },

  createOrUpdateEmission: async (userId, date, data) => {
    if (isUsingMongoDB) {
      return await Emission.findOneAndUpdate(
        { userId, date },
        { userId, date, ...data },
        { upsert: true, new: true }
      );
    } else {
      const existing = localDb.findOne('emissions', { userId, date });
      if (existing) {
        return localDb.updateOne('emissions', { _id: existing._id }, data);
      } else {
        return localDb.create('emissions', { userId, date, ...data });
      }
    }
  },

  // GOALS OPERATIONS
  getGoals: async (userId) => {
    if (isUsingMongoDB) {
      return await Goal.find({ userId }).sort({ createdAt: -1 });
    } else {
      return localDb.find('goals', { userId }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  },

  createGoal: async (goalData) => {
    if (isUsingMongoDB) {
      return await Goal.create(goalData);
    } else {
      return localDb.create('goals', goalData);
    }
  },

  updateGoal: async (goalId, updateData) => {
    if (isUsingMongoDB) {
      // Allow searching by MongoDB _id or local mock _id
      return await Goal.findByIdAndUpdate(goalId, updateData, { new: true });
    } else {
      return localDb.updateOne('goals', { _id: goalId }, updateData);
    }
  },

  // CHALLENGES OPERATIONS
  getChallenges: async () => {
    if (isUsingMongoDB) {
      return await Challenge.find();
    } else {
      return localDb.find('challenges');
    }
  },

  enrollInChallenge: async (challengeId, userId) => {
    if (isUsingMongoDB) {
      await User.findOneAndUpdate(
        { name: userId },
        { $addToSet: { joinedChallenges: challengeId } }
      );
      return await Challenge.findOneAndUpdate(
        { id: challengeId },
        { $addToSet: { enrolledUsers: userId } },
        { new: true }
      );
    } else {
      const user = localDb.findOne('users', { name: userId });
      if (user) {
        if (!user.joinedChallenges) {
          user.joinedChallenges = [];
        }
        if (!user.joinedChallenges.includes(challengeId)) {
          user.joinedChallenges.push(challengeId);
          localDb.updateOne('users', { name: userId }, { joinedChallenges: user.joinedChallenges });
        }
      }

      const challenge = localDb.findOne('challenges', { id: challengeId });
      if (challenge) {
        const enrolled = challenge.enrolledUsers || [];
        if (!enrolled.includes(userId)) {
          enrolled.push(userId);
          return localDb.updateOne('challenges', { id: challengeId }, { enrolledUsers: enrolled });
        }
      }
      return challenge;
    }
  },

  completeChallengeInDB: async (challengeId, userId, pointsToAward) => {
    if (isUsingMongoDB) {
      const user = await User.findOneAndUpdate(
        { name: userId },
        { 
          $pull: { joinedChallenges: challengeId },
          $addToSet: { completedChallenges: challengeId },
          $inc: { points: pointsToAward }
        },
        { new: true }
      );
      
      const challenge = await Challenge.findOneAndUpdate(
        { id: challengeId },
        { 
          $pull: { enrolledUsers: userId },
          $addToSet: { completedUsers: userId }
        },
        { new: true }
      );
      
      return { user, challenge };
    } else {
      const user = localDb.findOne('users', { name: userId });
      if (user) {
        const joinedChallenges = user.joinedChallenges || [];
        const completedChallenges = user.completedChallenges || [];
        const joined = joinedChallenges.filter(id => id !== challengeId);
        const completed = completedChallenges;
        if (!completed.includes(challengeId)) {
          completed.push(challengeId);
        }
        const newPoints = (user.points || 0) + pointsToAward;
        
        localDb.updateOne('users', { name: userId }, {
          joinedChallenges: joined,
          completedChallenges: completed,
          points: newPoints
        });
      }

      const challenge = localDb.findOne('challenges', { id: challengeId });
      if (challenge) {
        const enrolled = (challenge.enrolledUsers || []).filter(id => id !== userId);
        const completed = challenge.completedUsers || [];
        if (!completed.includes(userId)) {
          completed.push(userId);
        }
        localDb.updateOne('challenges', { id: challengeId }, {
          enrolledUsers: enrolled,
          completedUsers: completed
        });
      }

      const updatedUser = localDb.findOne('users', { name: userId });
      const updatedChallenge = localDb.findOne('challenges', { id: challengeId });
      return { user: updatedUser, challenge: updatedChallenge };
    }
  }
};
