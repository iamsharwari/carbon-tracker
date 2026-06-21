import express from 'express';
import { dbOps } from '../models/dbInterface.js';
import { calculateFootprint } from '../utils/emissionsCalculator.js';

const router = express.Router();

// Helper to check and unlock badges
const checkAndAwardBadges = async (userId, emissionData, isFirstEntry) => {
  const user = await dbOps.getUser(userId);
  const badges = [...(user.badges || [])];
  let newBadges = [];

  const addBadge = (badgeName) => {
    if (!badges.includes(badgeName)) {
      badges.push(badgeName);
      newBadges.push(badgeName);
    }
  };

  // 1. Eco Rookie: logged first emission
  if (isFirstEntry) {
    addBadge('Eco Rookie');
  }

  // 2. Green Traveler: Logged a trip with no car travel, but used bike/train/bus
  const { transportation = {} } = emissionData;
  const carDist = Number(transportation.car) || 0;
  const nonCarDist = (Number(transportation.bike) || 0) + (Number(transportation.bus) || 0) + (Number(transportation.train) || 0);
  if (carDist === 0 && nonCarDist > 0) {
    addBadge('Green Traveler');
  }

  // 3. Energy Saver: Daily electricity carbon footprint is under 3 kg CO2
  const elecEm = (Number(emissionData.electricity) || 0) * 0.45;
  if (elecEm > 0 && elecEm < 3.0) {
    addBadge('Energy Saver');
  }

  // 4. Waste Minimizer: Waste logged is low (under 2 kg) and recycling is true
  if (Number(emissionData.waste) < 2 && emissionData.recycled) {
    addBadge('Waste Minimizer');
  }

  // 5. Climate Hero: Daily carbon footprint total is extremely low (under 5.0 kg CO2)
  const total = calculateFootprint(emissionData).totalEmissions;
  if (total > 0 && total < 5.0) {
    addBadge('Climate Hero');
  }

  if (newBadges.length > 0) {
    // Add points for each badge unlocked (e.g. 50 points per badge!)
    const pointsEarned = newBadges.length * 50;
    await dbOps.updateUser(userId, {
      badges,
      points: (user.points || 0) + pointsEarned
    });
    return { newBadges, pointsEarned };
  }

  return null;
};

// @route   POST /api/emissions
// @desc    Log or update daily emissions
router.post('/', async (req, res) => {
  try {
    const { userId = 'guest', date, transportation, electricity, food, water, waste, recycled } = req.body;
    
    if (!date) {
      return res.status(400).json({ error: 'Date is required' });
    }

    const calculated = calculateFootprint({
      transportation,
      electricity,
      food,
      water,
      waste,
      recycled
    });

    const emissionData = {
      transportation: {
        car: Number(transportation?.car) || 0,
        bike: Number(transportation?.bike) || 0,
        bus: Number(transportation?.bus) || 0,
        train: Number(transportation?.train) || 0,
        flights: Number(transportation?.flights) || 0
      },
      electricity: Number(electricity) || 0,
      food,
      water: Number(water) || 0,
      waste: Number(waste) || 0,
      recycled: !!recycled,
      totalEmissions: calculated.totalEmissions,
      breakdown: calculated.breakdown
    };

    // Check if this is the user's first log entry
    const existingLogs = await dbOps.getEmissions(userId);
    const isFirstEntry = existingLogs.length === 0;

    const savedLog = await dbOps.createOrUpdateEmission(userId, date, emissionData);
    
    // Evaluate badge achievements
    const badgeAward = await checkAndAwardBadges(userId, req.body, isFirstEntry);

    res.json({
      success: true,
      log: savedLog,
      badgeAward
    });
  } catch (err) {
    console.error('Error logging emissions:', err);
    res.status(500).json({ error: 'Server error logging footprint.' });
  }
});

// @route   GET /api/emissions
// @desc    Get user's history of emissions
router.get('/', async (req, res) => {
  try {
    const { userId = 'guest' } = req.query;
    const history = await dbOps.getEmissions(userId);
    res.json(history);
  } catch (err) {
    console.error('Error loading history:', err);
    res.status(500).json({ error: 'Server error loading emissions history.' });
  }
});

// @route   GET /api/emissions/summary
// @desc    Get aggregated metrics & trend charts data
router.get('/summary', async (req, res) => {
  try {
    const { userId = 'guest' } = req.query;
    const logs = await dbOps.getEmissions(userId);

    // Calculate overall statistics
    let totalCO2 = 0;
    const breakdownTotals = {
      transportation: 0,
      electricity: 0,
      food: 0,
      water: 0,
      waste: 0
    };

    logs.forEach(log => {
      totalCO2 += log.totalEmissions;
      if (log.breakdown) {
        breakdownTotals.transportation += log.breakdown.transportation || 0;
        breakdownTotals.electricity += log.breakdown.electricity || 0;
        breakdownTotals.food += log.breakdown.food || 0;
        breakdownTotals.water += log.breakdown.water || 0;
        breakdownTotals.waste += log.breakdown.waste || 0;
      }
    });

    // Clean averages
    const count = logs.length || 1;
    const averageCO2 = parseFloat((totalCO2 / count).toFixed(2));

    // Compile daily trend data (last 7 logs)
    const recentLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
    const dailyChart = {
      labels: recentLogs.map(log => log.date),
      data: recentLogs.map(log => log.totalEmissions)
    };

    // Compile weekly trend data
    // For simplicity, chunk logs by every 7 days (weeks)
    const weeklyChart = {
      labels: [],
      data: []
    };
    
    const sortedLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date));
    let currentWeekSum = 0;
    let currentWeekCount = 0;
    let weekNumber = 1;

    sortedLogs.forEach((log, index) => {
      currentWeekSum += log.totalEmissions;
      currentWeekCount++;
      if (currentWeekCount === 7 || index === sortedLogs.length - 1) {
        weeklyChart.labels.push(`Week ${weekNumber}`);
        weeklyChart.data.push(parseFloat((currentWeekSum / currentWeekCount).toFixed(2)));
        weekNumber++;
        currentWeekSum = 0;
        currentWeekCount = 0;
      }
    });

    // Provide recommendation list based on user patterns
    const recommendations = [];
    if (count > 0 && logs.length > 0) {
      const avgTrans = breakdownTotals.transportation / count;
      const avgElec = breakdownTotals.electricity / count;
      const avgFood = breakdownTotals.food / count;
      const avgWaste = breakdownTotals.waste / count;

      if (avgTrans > 10) {
        recommendations.push({
          category: 'transportation',
          text: 'Your transportation emissions are high. Consider swapping solo car trips for bicycling, carpooling, or riding public transit.',
          priority: 'High'
        });
      }
      if (avgElec > 5) {
        recommendations.push({
          category: 'electricity',
          text: 'Electricity usage is primary contributor. Consider turning off background appliances, raising AC temp by 1-2 degrees, or upgrading to LED bulbs.',
          priority: 'Medium'
        });
      }
      if (avgFood > 2.2) {
        recommendations.push({
          category: 'food',
          text: 'Eating meat-heavy diets impacts emissions. Swapping even 1 or 2 meals a week to plant-based dishes significantly lowers your score.',
          priority: 'Medium'
        });
      }
      if (avgWaste > 2) {
        recommendations.push({
          category: 'waste',
          text: 'Waste volume is notable. Try separating food waste for composting and ensuring plastics/metals go into dedicated recycling bins.',
          priority: 'Low'
        });
      }
    }

    if (recommendations.length === 0) {
      recommendations.push({
        category: 'general',
        text: 'Keep doing what you are doing! You have a highly optimized carbon footprint. Plant a tree to offset the remaining footprint.',
        priority: 'Low'
      });
    }

    res.json({
      totalLogs: logs.length,
      totalEmissions: parseFloat(totalCO2.toFixed(2)),
      averageEmissions: averageCO2,
      breakdown: {
        transportation: parseFloat(breakdownTotals.transportation.toFixed(2)),
        electricity: parseFloat(breakdownTotals.electricity.toFixed(2)),
        food: parseFloat(breakdownTotals.food.toFixed(2)),
        water: parseFloat(breakdownTotals.water.toFixed(2)),
        waste: parseFloat(breakdownTotals.waste.toFixed(2))
      },
      charts: {
        daily: dailyChart,
        weekly: weeklyChart
      },
      recommendations
    });

  } catch (err) {
    console.error('Error fetching summary stats:', err);
    res.status(500).json({ error: 'Server error generating carbon summary.' });
  }
});

export default router;
