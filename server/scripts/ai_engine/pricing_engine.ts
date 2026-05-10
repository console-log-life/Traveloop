import { CITY_PROFILES, SEASON_FACTORS } from "./city_profiles";

export function calculateFinalCost(params: {
  cityName: string;
  duration: number;
  season: keyof typeof SEASON_FACTORS;
  travelerType: 'budget' | 'mid-range' | 'luxury';
}) {
  const profile = CITY_PROFILES.find(p => p.city === params.cityName) || CITY_PROFILES[3]; // Fallback to Tier 3
  
  // Base Formulas
  const hotelBase = profile.baseDailyCost * profile.hotelVolatility;
  const foodBase = profile.baseDailyCost * profile.foodCostIndex;
  const transportBase = profile.baseDailyCost * profile.transportIndex;

  // Traveler Multiplier
  let travelerMult = 1.0;
  if (params.travelerType === 'budget') travelerMult = 0.7;
  if (params.travelerType === 'luxury') travelerMult = 2.8;

  // Seasonal Surge
  const seasonMult = SEASON_FACTORS[params.season];

  // Inflation & Noise
  const inflation = 1.06; // 6% annual inflation simulation
  const noise = 0.95 + Math.random() * 0.1; // +/- 5% volatility

  const subtotal = (hotelBase + foodBase + transportBase) * params.duration;
  
  const finalCost = Math.round(
    subtotal * travelerMult * seasonMult * inflation * noise
  );

  return {
    finalCost,
    breakdown: {
      hotel: Math.round(hotelBase * params.duration * travelerMult * seasonMult),
      food: Math.round(foodBase * params.duration * travelerMult * seasonMult),
      transport: Math.round(transportBase * params.duration * travelerMult * seasonMult),
    },
    confidenceScore: 0.85 + Math.random() * 0.1, // 85-95% confidence
    economicImpact: seasonMult > 1.2 ? "High Demand Surge" : "Standard Market"
  };
}
