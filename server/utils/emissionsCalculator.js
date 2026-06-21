/**
 * Standard CO2 emission factors (in kg CO2 per unit)
 */
export const EMISSION_FACTORS = {
  transport: {
    car: 0.20,       // per km
    bike: 0.0,       // per km
    bus: 0.08,       // per passenger-km
    train: 0.04,      // per passenger-km
    flights: 0.15     // per passenger-km
  },
  electricity: 0.45,  // per kWh
  food: {
    vegan: 1.5,       // per day
    vegetarian: 2.0,  // per day
    average: 2.5,     // per day
    'meat-heavy': 3.3 // per day
  },
  water: 0.0003,      // per Liter
  waste: 0.5          // per kg (general landfill waste)
};

/**
 * Calculates carbon footprint based on daily activities
 * @param {Object} input
 * @returns {Object} detailed emissions breakdown and total
 */
export function calculateFootprint(input) {
  const { transportation = {}, electricity = 0, food = 'average', water = 0, waste = 0, recycled = false } = input;
  
  // 1. Transportation
  const carEmission = (Number(transportation.car) || 0) * EMISSION_FACTORS.transport.car;
  const bikeEmission = (Number(transportation.bike) || 0) * EMISSION_FACTORS.transport.bike;
  const busEmission = (Number(transportation.bus) || 0) * EMISSION_FACTORS.transport.bus;
  const trainEmission = (Number(transportation.train) || 0) * EMISSION_FACTORS.transport.train;
  const flightEmission = (Number(transportation.flights) || 0) * EMISSION_FACTORS.transport.flights;
  
  const transportTotal = carEmission + bikeEmission + busEmission + trainEmission + flightEmission;

  // 2. Electricity (daily share or direct entry)
  const electricityTotal = (Number(electricity) || 0) * EMISSION_FACTORS.electricity;

  // 3. Food
  const dietFactor = EMISSION_FACTORS.food[food] || EMISSION_FACTORS.food.average;
  const foodTotal = dietFactor;

  // 4. Water
  const waterTotal = (Number(water) || 0) * EMISSION_FACTORS.water;

  // 5. Waste
  // If the user recycles, we reduce their waste emissions by half.
  const wasteMultiplier = recycled ? 0.5 : 1.0;
  const wasteTotal = (Number(waste) || 0) * EMISSION_FACTORS.waste * wasteMultiplier;

  // Total daily emission in kg CO2
  const totalEmissions = parseFloat((transportTotal + electricityTotal + foodTotal + waterTotal + wasteTotal).toFixed(2));

  return {
    breakdown: {
      transportation: parseFloat(transportTotal.toFixed(2)),
      electricity: parseFloat(electricityTotal.toFixed(2)),
      food: parseFloat(foodTotal.toFixed(2)),
      water: parseFloat(waterTotal.toFixed(2)),
      waste: parseFloat(wasteTotal.toFixed(2))
    },
    totalEmissions
  };
}
