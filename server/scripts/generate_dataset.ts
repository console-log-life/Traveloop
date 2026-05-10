import * as fs from 'fs';
import * as path from 'path';

interface TravelData {
  city: string;
  duration: number;
  season: 'peak' | 'off-peak' | 'shoulder';
  travelerType: 'budget' | 'mid-range' | 'luxury';
  amount: number;
}

const cities = ['Tokyo', 'Paris', 'New York', 'London', 'Dubai', 'Singapore', 'Kyoto', 'Bali', 'Rome', 'Mumbai'];
const seasons = ['peak', 'off-peak', 'shoulder'];
const types = ['budget', 'mid-range', 'luxury'];

function generateDataset(size: number) {
  const data: TravelData[] = [];

  for (let i = 0; i < size; i++) {
    const city = cities[Math.floor(Math.random() * cities.length)];
    const duration = Math.floor(Math.random() * 10) + 1;
    const season = seasons[Math.floor(Math.random() * seasons.length)];
    const type = types[Math.floor(Math.random() * types.length)];

    // Realistic cost base
    let base = 2000;
    if (city === 'New York' || city === 'London') base = 5000;
    if (city === 'Tokyo' || city === 'Paris') base = 4000;
    
    let multiplier = 1;
    if (season === 'peak') multiplier = 1.5;
    if (season === 'off-peak') multiplier = 0.8;

    let typeMultiplier = 1;
    if (type === 'luxury') typeMultiplier = 3;
    if (type === 'budget') typeMultiplier = 0.6;

    const amount = Math.round(base * duration * multiplier * typeMultiplier);

    data.push({ city, duration, season, travelerType: type, amount });
  }

  const csvHeader = 'city,duration_days,season,traveler_type,predicted_amount\n';
  const csvRows = data.map(d => `${d.city},${d.duration},${d.season},${d.travelerType},${d.amount}`).join('\n');
  
  const outputPath = path.join(__dirname, 'travel_prediction_dataset.csv');
  fs.writeFileSync(outputPath, csvHeader + csvRows);
  console.log(`✅ Dataset generated: ${size} records saved to ${outputPath}`);
}

generateDataset(5000);
