export interface Location {
  city: string;
  state: string;
  country: string;
  label: string; // e.g. "Mumbai, Maharashtra, India"
}

export const POPULAR_LOCATIONS: Location[] = [
  { city: "Mumbai", state: "Maharashtra", country: "India" },
  { city: "Delhi", state: "Delhi", country: "India" },
  { city: "Bangalore", state: "Karnataka", country: "India" },
  { city: "Jaipur", state: "Rajasthan", country: "India" },
  { city: "Goa", state: "Goa", country: "India" },
  { city: "Tokyo", state: "Tokyo", country: "Japan" },
  { city: "Bali", state: "Bali", country: "Indonesia" },
  { city: "Bangkok", state: "Bangkok", country: "Thailand" },
  { city: "Singapore", state: "Singapore", country: "Singapore" },
  { city: "Dubai", state: "Dubai", country: "United Arab Emirates" },
  { city: "Paris", state: "Ile-de-France", country: "France" },
  { city: "London", state: "England", country: "United Kingdom" },
  { city: "New York", state: "New York", country: "United States" },
  { city: "Amsterdam", state: "North Holland", country: "Netherlands" },
  { city: "Rome", state: "Lazio", country: "Italy" },
  { city: "Kyoto", state: "Kyoto", country: "Japan" },
  { city: "Istanbul", state: "Istanbul", country: "Turkey" },
  { city: "Kuala Lumpur", state: "Federal Territory", country: "Malaysia" },
  { city: "Barcelona", state: "Catalonia", country: "Spain" },
].map(loc => ({
  ...loc,
  label: `${loc.city}, ${loc.state}, ${loc.country}`
}));

export function searchLocations(query: string): Location[] {
  if (!query) return POPULAR_LOCATIONS;
  const lowerQuery = query.toLowerCase();
  return POPULAR_LOCATIONS.filter(loc => 
    loc.city.toLowerCase().includes(lowerQuery) ||
    loc.state.toLowerCase().includes(lowerQuery) ||
    loc.country.toLowerCase().includes(lowerQuery)
  );
}
