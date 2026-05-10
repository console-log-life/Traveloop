export const CITY_COORDS: Record<string, [number, number]> = {
  tokyo: [35.6762, 139.6503],
  kyoto: [35.0116, 135.7681],
  osaka: [34.6937, 135.5023],
  hiroshima: [34.3853, 132.4553],
  paris: [48.8566, 2.3522],
  london: [51.5074, -0.1278],
  rome: [41.9028, 12.4964],
  barcelona: [41.3851, 2.1734],
  nice: [43.7102, 7.262],
  bali: [-8.3405, 115.092],
  jakarta: [-6.2088, 106.8456],
  singapore: [1.3521, 103.8198],
  mumbai: [19.076, 72.8777],
  delhi: [28.7041, 77.1025],
  jaipur: [26.9124, 75.7873],
  "new york": [40.7128, -74.006],
  "los angeles": [34.0522, -118.2437],
  dubai: [25.2048, 55.2708],
  istanbul: [41.0082, 28.9784],
  amsterdam: [52.3676, 4.9041],
  bangkok: [13.7563, 100.5018],
  "kuala lumpur": [3.139, 101.6869],
};

export function getCityCoords(cityName: string): [number, number] {
  const key = cityName.toLowerCase().trim();
  return CITY_COORDS[key] || [20.5937, 78.9629]; // Default: center of India
}
