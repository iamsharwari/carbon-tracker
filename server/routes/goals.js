import express from 'express';
import { dbOps } from '../models/dbInterface.js';

const router = express.Router();

const CATEGORY_BASELINES = {
  transportation: 10.0,
  electricity: 5.0,
  food: 2.5,
  waste: 1.5,
  overall: 19.0
};

// Helper function to update goal progress
const evaluateGoalProgress = async (goal, logs) => {
  if (goal.status !== 'active') return goal;

  const logsInPeriod = logs.filter(log => {
    return log.date >= goal.startDate && log.date <= goal.endDate;
  });

  const category = goal.category;
  let categorySum = 0;

  logsInPeriod.forEach(log => {
    if (category === 'overall') {
      categorySum += log.totalEmissions || 0;
    } else if (log.breakdown) {
      categorySum += log.breakdown[category] || 0;
    }
  });

  const loggedDays = logsInPeriod.length;
  // If no logs, average is current baseline (0% reduction)
  const currentAverage = loggedDays > 0 ? (categorySum / loggedDays) : CATEGORY_BASELINES[category];
  const baseline = goal.startValue || CATEGORY_BASELINES[category];

  // Calculate percentage reduction
  // If baseline is 0, default to 0% reduction
  let actualReduction = 0;
  if (baseline > 0) {
    actualReduction = ((baseline - currentAverage) / baseline) * 100;
  }
  actualReduction = parseFloat(Math.max(0, actualReduction).toFixed(1));

  const today = new Date().toISOString().split('T')[0];
  let newStatus = 'active';

  // If the goal date has passed, evaluate final success
  if (today > goal.endDate) {
    if (actualReduction >= goal.targetReduction) {
      newStatus = 'completed';
    } else {
      newStatus = 'failed';
    }
  }

  const updatedGoal = {
    ...goal,
    currentValue: actualReduction,
    status: newStatus
  };

  await dbOps.updateGoal(goal._id, {
    currentValue: actualReduction,
    status: newStatus
  });

  // If it was completed, reward user points! (e.g. 200 points for a successfully met goal)
  if (newStatus === 'completed' && goal.status === 'active') {
    const user = await dbOps.getUser(goal.userId);
    await dbOps.updateUser(goal.userId, {
      points: (user.points || 0) + 200
    });
  }

  return updatedGoal;
};

// @route   GET /api/goals
// @desc    Get all user goals and update progress
router.get('/', async (req, res) => {
  try {
    const { userId = 'guest' } = req.query;
    const goals = await dbOps.getGoals(userId);
    const logs = await dbOps.getEmissions(userId);

    // Evaluate progress on each goal
    const updatedGoals = [];
    for (let goal of goals) {
      // Mongoose doc needs to be converted to plain object
      const plainGoal = goal.toObject ? goal.toObject() : goal;
      const updated = await evaluateGoalProgress(plainGoal, logs);
      updatedGoals.push(updated);
    }

    res.json(updatedGoals);
  } catch (err) {
    console.error('Error fetching goals:', err);
    res.status(500).json({ error: 'Server error loading goals.' });
  }
});

// @route   POST /api/goals
// @desc    Create a new carbon reduction goal
router.post('/', async (req, res) => {
  try {
    const { userId = 'guest', targetReduction, category, startDate, endDate } = req.body;

    if (!targetReduction || !category || !startDate || !endDate) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Determine baseline starting value from historical logs
    const logs = await dbOps.getEmissions(userId);
    const categoryLogs = logs.filter(l => l.date < startDate);
    
    let baselineValue = CATEGORY_BASELINES[category];
    if (categoryLogs.length > 0) {
      let sum = 0;
      categoryLogs.forEach(l => {
        if (category === 'overall') {
          sum += l.totalEmissions;
        } else if (l.breakdown) {
          sum += l.breakdown[category] || 0;
        }
      });
      baselineValue = parseFloat((sum / categoryLogs.length).toFixed(2)) || CATEGORY_BASELINES[category];
    }

    // Target maximum carbon emission limit
    const targetValue = parseFloat((baselineValue * (1 - targetReduction / 100)).toFixed(2));

    const newGoal = await dbOps.createGoal({
      userId,
      targetReduction: Number(targetReduction),
      category,
      startDate,
      endDate,
      startValue: baselineValue,
      targetValue,
      currentValue: 0,
      status: 'active'
    });

    res.json(newGoal);
  } catch (err) {
    console.error('Error setting goal:', err);
    res.status(500).json({ error: 'Server error creating goal.' });
  }
});

export default router;
