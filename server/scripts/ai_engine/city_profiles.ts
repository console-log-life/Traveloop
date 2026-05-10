export const CITY_PROFILES = [
  {
    city: "Tokyo",
    country: "Japan",
    tier: 1,
    popularityIndex: 9.8,
    hotelVolatility: 1.6,
    foodCostIndex: 1.5,
    transportIndex: 1.8,
    baseDailyCost: 4500, // INR base for normalization
  },
  {
    city: "Paris",
    country: "France",
    tier: 1,
    popularityIndex: 9.6,
    hotelVolatility: 1.8,
    foodCostIndex: 1.7,
    transportIndex: 1.4,
    baseDailyCost: 4200,
  },
  {
    city: "Bali",
    country: "Indonesia",
    tier: 2,
    popularityIndex: 9.2,
    hotelVolatility: 1.2,
    foodCostIndex: 0.7,
    transportIndex: 0.8,
    baseDailyCost: 1800,
  },
  {
    city: "Jaipur",
    country: "India",
    tier: 3,
    popularityIndex: 8.5,
    hotelVolatility: 1.1,
    foodCostIndex: 0.5,
    transportIndex: 0.4,
    baseDailyCost: 1200,
  }
];

export const SEASON_FACTORS = {
  peak: 1.5,
  shoulder: 1.1,
  offPeak: 0.8,
};

export const TRAVELER_TYPES = [
  { type: "budget", weight: 50, multiplier: 0.7 },
  { type: "mid-range", weight: 35, multiplier: 1.0 },
  { type: "luxury", weight: 15, multiplier: 2.5 },
];
