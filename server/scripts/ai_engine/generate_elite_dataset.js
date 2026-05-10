const fs = require('fs');
const path = require('path');

const CITY_PROFILES = [
  { city: "Tokyo", country: "Japan", tier: 1, popularityIndex: 9.8, hotelVolatility: 1.6, foodCostIndex: 1.5, transportIndex: 1.8, baseDailyCost: 4500 },
  { city: "Paris", country: "France", tier: 1, popularityIndex: 9.6, hotelVolatility: 1.8, foodCostIndex: 1.7, transportIndex: 1.4, baseDailyCost: 4200 },
  { city: "Bali", country: "Indonesia", tier: 2, popularityIndex: 9.2, hotelVolatility: 1.2, foodCostIndex: 0.7, transportIndex: 0.8, baseDailyCost: 1800 },
  { city: "Jaipur", country: "India", tier: 3, popularityIndex: 8.5, hotelVolatility: 1.1, foodCostIndex: 0.5, transportIndex: 0.4, baseDailyCost: 1200 }
];

const SEASON_FACTORS = { peak: 1.5, shoulder: 1.1, offPeak: 0.8 };
const TRAVELER_TYPES = [
  { type: "budget", weight: 50, multiplier: 0.7 },
  { type: "mid-range", weight: 35, multiplier: 1.0 },
  { type: "luxury", weight: 15, multiplier: 2.8 }
];

function calculateFinalCost(params) {
  const profile = CITY_PROFILES.find(p => p.city === params.cityName) || CITY_PROFILES[3];
  const hotelBase = profile.baseDailyCost * profile.hotelVolatility;
  const foodBase = profile.baseDailyCost * profile.foodCostIndex;
  const transportBase = profile.baseDailyCost * profile.transportIndex;

  let travelerMult = 1.0;
  if (params.travelerType === 'budget') travelerMult = 0.7;
  if (params.travelerType === 'luxury') travelerMult = 2.8;

  const seasonMult = SEASON_FACTORS[params.season];
  const inflation = 1.06;
  const noise = 0.95 + Math.random() * 0.1;

  const subtotal = (hotelBase + foodBase + transportBase) * params.duration;
  const finalCost = Math.round(subtotal * travelerMult * seasonMult * inflation * noise);

  return {
    finalCost,
    breakdown: {
      hotel: Math.round(hotelBase * params.duration * travelerMult * seasonMult),
      food: Math.round(foodBase * params.duration * travelerMult * seasonMult),
      transport: Math.round(transportBase * params.duration * travelerMult * seasonMult),
    },
    confidenceScore: 0.85 + Math.random() * 0.1
  };
}

function weightedRandom(items) {
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  const random = Math.random() * totalWeight;
  let cursor = 0;
  for (const item of items) {
    cursor += item.weight;
    if (cursor >= random) return item;
  }
  return items[0];
}

function generateEliteDataset(size) {
  const records = [];
  const SEASONS = ['peak', 'offPeak', 'shoulder'];
  
  for (let i = 0; i < size; i++) {
    const cityProfile = CITY_PROFILES[Math.floor(Math.random() * CITY_PROFILES.length)];
    const duration = Math.floor(Math.random() * 14) + 1;
    const season = SEASONS[Math.floor(Math.random() * SEASONS.length)];
    const travelerType = weightedRandom(TRAVELER_TYPES).type;

    const result = calculateFinalCost({ cityName: cityProfile.city, duration, season, travelerType });

    records.push({
      city: cityProfile.city,
      country: cityProfile.country,
      tier: cityProfile.tier,
      duration,
      season,
      travelerType,
      hotel_spend: result.breakdown.hotel,
      food_spend: result.breakdown.food,
      transport_spend: result.breakdown.transport,
      predicted_amount: result.finalCost,
      confidence: result.confidenceScore.toFixed(2)
    });
  }

  const header = Object.keys(records[0]).join(',') + '\n';
  const csv = records.map(r => Object.values(r).join(',')).join('\n');

  const outputPath = path.join(process.cwd(), 'elite_travel_dataset_v3.csv');
  fs.writeFileSync(outputPath, header + csv);
  console.log(`🏆 Elite Dataset Generated: ${size} records saved to ${outputPath}`);
}

generateEliteDataset(10000);
