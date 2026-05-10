import * as fs from 'fs';
import * as path from 'path';
import { calculateFinalCost } from './pricing_engine';
import { CITY_PROFILES, TRAVELER_TYPES } from './city_profiles';

const SEASONS = ['peak', 'offPeak', 'shoulder'];

function weightedRandom(items: any[]) {
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  const random = Math.random() * totalWeight;
  let cursor = 0;
  for (const item of items) {
    cursor += item.weight;
    if (cursor >= random) return item;
  }
  return items[0];
}

function generateEliteDataset(size: number) {
  const records = [];
  
  for (let i = 0; i < size; i++) {
    const cityProfile = CITY_PROFILES[Math.floor(Math.random() * CITY_PROFILES.length)];
    const duration = Math.floor(Math.random() * 14) + 1;
    const season = SEASONS[Math.floor(Math.random() * SEASONS.length)] as any;
    const travelerType = weightedRandom(TRAVELER_TYPES).type;

    const result = calculateFinalCost({
      cityName: cityProfile.city,
      duration,
      season,
      travelerType
    });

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
      confidence: result.confidenceScore.toFixed(2),
      impact: result.economicImpact
    });
  }

  const header = Object.keys(records[0]).join(',') + '\n';
  const csv = records.map(r => Object.values(r).join(',')).join('\n');

  const outputPath = path.join(process.cwd(), 'elite_travel_dataset_v2.csv');
  fs.writeFileSync(outputPath, header + csv);
  console.log(`🏆 Elite Dataset Generated: ${size} production-grade records saved to ${outputPath}`);
}

generateEliteDataset(10000);
