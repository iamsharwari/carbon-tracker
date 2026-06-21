import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String },
  points: { type: Number, default: 0 },
  badges: [{ type: String }],
  joinedChallenges: [{ type: String }],
  completedChallenges: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

const EmissionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  transportation: {
    car: { type: Number, default: 0 },
    bike: { type: Number, default: 0 },
    bus: { type: Number, default: 0 },
    train: { type: Number, default: 0 },
    flights: { type: Number, default: 0 }
  },
  electricity: { type: Number, default: 0 },
  food: { type: String, default: 'average' }, // vegan, vegetarian, average, meat-heavy
  water: { type: Number, default: 0 },
  waste: { type: Number, default: 0 },
  totalEmissions: { type: Number, required: true }, // in kg CO2
  createdAt: { type: Date, default: Date.now }
});

const GoalSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  targetReduction: { type: Number, required: true }, // percentage, e.g. 10
  category: { type: String, required: true }, // transportation, electricity, food, waste, overall
  startDate: { type: String, required: true }, // YYYY-MM-DD
  endDate: { type: String, required: true }, // YYYY-MM-DD
  startValue: { type: Number, default: 0 }, // base emissions value
  targetValue: { type: Number, default: 0 }, // target maximum emissions
  status: { type: String, default: 'active' }, // active, completed, failed
  createdAt: { type: Date, default: Date.now }
});

const ChallengeSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  points: { type: Number, required: true },
  days: { type: Number, default: 1 },
  enrolledUsers: [{ type: String }],
  completedUsers: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

export const User = mongoose.model('User', UserSchema);
export const Emission = mongoose.model('Emission', EmissionSchema);
export const Goal = mongoose.model('Goal', GoalSchema);
export const Challenge = mongoose.model('Challenge', ChallengeSchema);
