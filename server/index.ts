import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "./prisma-client";
import { predictFlightCost, predictHotelCost, predictFoodCost, predictTotalBudget } from "./prediction_engine";

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ─────────────────────────────────────────────
// AI PREDICTION ROUTES
// ─────────────────────────────────────────────

app.post("/api/predict/flight", (req, res) => {
  try {
    const result = predictFlightCost(req.body);
    res.json(result);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.post("/api/predict/hotel", (req, res) => {
  try {
    const result = predictHotelCost(req.body);
    res.json(result);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.post("/api/predict/food", (req, res) => {
  try {
    const result = predictFoodCost(req.body);
    res.json(result);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.post("/api/predict/budget", (req, res) => {
  try {
    const result = predictTotalBudget(req.body);
    res.json(result);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// ─────────────────────────────────────────────
// TRIP ROUTES
// ─────────────────────────────────────────────

// GET all trips
app.get("/api/trips", async (req, res) => {
  try {
    const trips = await prisma.trip.findMany({
      include: { stops: { orderBy: { position: "asc" } }, budgets: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(trips);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch trips" });
  }
});

// GET single trip
app.get("/api/trips/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const trip = await prisma.trip.findUnique({
      where: { id },
      include: {
        stops: { orderBy: { position: "asc" } },
        budgets: true,
        packingItems: true,
        notes: true,
      },
    });
    if (!trip) return res.status(404).json({ message: "Trip not found" });
    res.json(trip);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// PATCH trip (title, description, journal, startDate, endDate)
app.patch("/api/trips/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, startDate, endDate } = req.body;
  try {
    const data: Record<string, unknown> = {};
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (startDate !== undefined) data.startDate = new Date(startDate as string);
    if (endDate !== undefined) data.endDate = new Date(endDate as string);
    const trip = await prisma.trip.update({ where: { id }, data });
    res.json(trip);
  } catch (error) {
    res.status(500).json({ error: "Failed to update trip" });
  }
});

// POST create trip
app.post("/api/trips", async (req, res) => {
  const { title, description, userId } = req.body;
  const safeUserId = userId || "guest_user_123";
  try {
    await prisma.user.upsert({
      where: { email: `${safeUserId}@traveloop.user` },
      update: {},
      create: {
        id: safeUserId,
        email: `${safeUserId}@traveloop.user`,
        password: "managed",
      },
    });
    const trip = await prisma.trip.create({
      data: {
        title: title || "New Adventure",
        description: description || "Plan in progress...",
        userId: safeUserId,
      },
    });
    res.status(201).json(trip);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to create trip" });
  }
});

// DELETE trip (cascade deletes all stops, packing items, etc.)
app.delete("/api/trips/:id", async (req, res) => {
  const { id } = req.params;
  try {
    // Manually delete children first since SQLite doesn't enforce FK cascade on delete
    await prisma.activity.deleteMany({ where: { stop: { tripId: id } } });
    await prisma.stop.deleteMany({ where: { tripId: id } });
    await prisma.budget.deleteMany({ where: { tripId: id } });
    await prisma.note.deleteMany({ where: { tripId: id } });
    await prisma.packingItem.deleteMany({ where: { tripId: id } });
    await prisma.trip.delete({ where: { id } });
    res.status(204).send();
  } catch (error: any) {
    console.error("Delete error:", error.message);
    res.status(500).json({ error: "Failed to delete trip" });
  }
});

// ─────────────────────────────────────────────
// STOP ROUTES
// ─────────────────────────────────────────────

// GET stops for a trip
app.get("/api/trips/:tripId/stops", async (req, res) => {
  const { tripId } = req.params;
  const stops = await prisma.stop.findMany({
    where: { tripId },
    include: { activities: true },
    orderBy: { position: "asc" },
  });
  res.json(stops);
});

// POST create stop
app.post("/api/trips/:tripId/stops", async (req, res) => {
  const { tripId } = req.params;
  const { city, arrivalDate, departureDate } = req.body;
  try {
    const stop = await prisma.stop.create({
      data: {
        cityName: city || "New Destination",
        tripId,
        arrivalDate: arrivalDate ? new Date(arrivalDate) : null,
        departureDate: departureDate ? new Date(departureDate) : null,
        position: (await prisma.stop.count({ where: { tripId } })) + 1,
      },
      include: { activities: true },
    });
    res.status(201).json(stop);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to add stop" });
  }
});

// PATCH update stop (city, position, arrivalDate, departureDate)
app.patch("/api/trips/:tripId/stops/:stopId", async (req, res) => {
  const { stopId } = req.params;
  const { city, position, arrivalDate, departureDate, cost } = req.body;
  try {
    const data: any = {};
    if (city !== undefined) data.cityName = city;
    if (position !== undefined) data.position = position;
    if (arrivalDate !== undefined) data.arrivalDate = new Date(arrivalDate);
    if (departureDate !== undefined) data.departureDate = new Date(departureDate);
    const stop = await prisma.stop.update({ where: { id: stopId }, data, include: { activities: true } });
    res.json(stop);
  } catch (error) {
    res.status(500).json({ error: "Failed to update stop" });
  }
});

// DELETE stop
app.delete("/api/trips/:tripId/stops/:stopId", async (req, res) => {
  const { stopId } = req.params;
  try {
    await prisma.activity.deleteMany({ where: { stopId } });
    await prisma.stop.delete({ where: { id: stopId } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete stop" });
  }
});

// ─────────────────────────────────────────────
// ACTIVITY ROUTES (per stop: flights, hotels, restaurants)
// ─────────────────────────────────────────────

// GET activities for a stop
app.get("/api/stops/:stopId/activities", async (req, res) => {
  const { stopId } = req.params;
  try {
    const activities = await prisma.activity.findMany({ where: { stopId } });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch activities" });
  }
});

// POST add activity to a stop
app.post("/api/stops/:stopId/activities", async (req, res) => {
  const { stopId } = req.params;
  const { name, category, cost, duration, notes } = req.body;
  try {
    const activity = await prisma.activity.create({
      data: {
        name: name || "New Activity",
        category: category || "General",
        cost: cost || 0,
        duration,
        notes,
        stopId,
      },
    });
    res.status(201).json(activity);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to add activity" });
  }
});

// PATCH update activity
app.patch("/api/stops/:stopId/activities/:activityId", async (req, res) => {
  const { activityId } = req.params;
  const { name, category, cost, duration, notes } = req.body;
  try {
    const data: any = {};
    if (name !== undefined) data.name = name;
    if (category !== undefined) data.category = category;
    if (cost !== undefined) data.cost = Number(cost);
    if (duration !== undefined) data.duration = duration;
    if (notes !== undefined) data.notes = notes;
    const activity = await prisma.activity.update({ where: { id: activityId }, data });
    res.json(activity);
  } catch (error) {
    res.status(500).json({ error: "Failed to update activity" });
  }
});

// DELETE activity
app.delete("/api/stops/:stopId/activities/:activityId", async (req, res) => {
  const { activityId } = req.params;
  try {
    await prisma.activity.delete({ where: { id: activityId } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete activity" });
  }
});

// ─────────────────────────────────────────────
// MARKETPLACE — FLIGHT LISTINGS (Provider/Admin)
// ─────────────────────────────────────────────

// GET flights by route (used by traveler when selecting a flight)
app.get("/api/flights", async (req, res) => {
  const { from, to, date } = req.query as Record<string, string>;
  try {
    const where: any = { isActive: true };
    if (from) where.fromCity = { contains: from, mode: "insensitive" };
    if (to)   where.toCity   = { contains: to,   mode: "insensitive" };
    if (date) where.departDate = date;
    const flights = await prisma.flightListing.findMany({
      where,
      orderBy: { price: "asc" },
    });
    res.json(flights);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch flights" });
  }
});

// GET all flights (admin view)
app.get("/api/admin/flights", async (req, res) => {
  try {
    const flights = await prisma.flightListing.findMany({ orderBy: { createdAt: "desc" } });
    res.json(flights);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch flights" });
  }
});

// POST create flight listing (admin/provider)
app.post("/api/admin/flights", async (req, res) => {
  const { airline, flightNo, fromCity, toCity, departDate, departTime, arrivalTime, duration, price, travelClass, seatsLeft, providerId, providerName } = req.body;
  try {
    const flight = await prisma.flightListing.create({
      data: {
        airline, flightNo, fromCity, toCity,
        departDate, departTime, arrivalTime, duration,
        price: parseFloat(price),
        class: travelClass || "economy",
        seatsLeft: parseInt(seatsLeft) || 50,
        providerId: providerId || "admin",
        providerName: providerName || "Traveloop Admin",
      },
    });
    res.status(201).json(flight);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to create listing", detail: error.message });
  }
});

// PATCH toggle active/inactive
app.patch("/api/admin/flights/:id", async (req, res) => {
  const { id } = req.params;
  const { isActive, seatsLeft, price } = req.body;
  try {
    const data: any = {};
    if (isActive !== undefined) data.isActive = isActive;
    if (seatsLeft !== undefined) data.seatsLeft = parseInt(seatsLeft);
    if (price !== undefined) data.price = parseFloat(price);
    const flight = await prisma.flightListing.update({ where: { id }, data });
    res.json(flight);
  } catch (error) {
    res.status(500).json({ error: "Failed to update listing" });
  }
});

// DELETE flight listing
app.delete("/api/admin/flights/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.flightListing.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete listing" });
  }
});

// ─────────────────────────────────────────────
// MARKETPLACE — HOTEL LISTINGS (Provider/Admin)
// ─────────────────────────────────────────────

// GET hotels by city
app.get("/api/hotels", async (req, res) => {
  const { city } = req.query as Record<string, string>;
  try {
    const where: any = { isActive: true };
    if (city) where.city = { contains: city, mode: "insensitive" };
    const hotels = await prisma.hotelListing.findMany({ where, orderBy: { pricePerNight: "asc" } });
    res.json(hotels);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch hotels" });
  }
});

// GET all hotels (admin)
app.get("/api/admin/hotels", async (req, res) => {
  try {
    const hotels = await prisma.hotelListing.findMany({ orderBy: { createdAt: "desc" } });
    res.json(hotels);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch hotels" });
  }
});

// POST create hotel listing
app.post("/api/admin/hotels", async (req, res) => {
  const { hotelName, city, address, stars, pricePerNight, amenities, availFrom, availTo, roomsLeft, providerId, providerName } = req.body;
  try {
    const hotel = await prisma.hotelListing.create({
      data: {
        hotelName, city, address,
        stars: parseInt(stars) || 3,
        pricePerNight: parseFloat(pricePerNight),
        amenities, availFrom, availTo,
        roomsLeft: parseInt(roomsLeft) || 20,
        providerId: providerId || "admin",
        providerName: providerName || "Traveloop Admin",
      },
    });
    res.status(201).json(hotel);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to create hotel listing" });
  }
});

// DELETE hotel listing
app.delete("/api/admin/hotels/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.hotelListing.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete hotel listing" });
  }
});

// ─────────────────────────────────────────────
// RESTAURANT & ATTRACTION ROUTES
// ─────────────────────────────────────────────

app.get("/api/restaurants", async (req, res) => {
  const { city } = req.query;
  try {
    const restaurants = await prisma.restaurantListing.findMany({
      where: city ? { city: { equals: city as string } } : undefined,
      orderBy: { rating: 'desc' }
    });
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch restaurants" });
  }
});

app.get("/api/attractions", async (req, res) => {
  const { city } = req.query;
  try {
    const attractions = await prisma.attractionListing.findMany({
      where: city ? { city: { equals: city as string } } : undefined,
      orderBy: { rating: 'desc' }
    });
    res.json(attractions);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch attractions" });
  }
});

// ─────────────────────────────────────────────
// SEED DEMO DATA (run once)
// ─────────────────────────────────────────────

app.post("/api/admin/seed", async (req, res) => {
  try {
    // Clear existing data
    await prisma.flightListing.deleteMany();
    await prisma.hotelListing.deleteMany();
    await prisma.restaurantListing.deleteMany();
    await prisma.attractionListing.deleteMany();

    const DEMO_FLIGHTS = [
      { airline: "Air India", flightNo: "AI-805", fromCity: "Delhi", toCity: "Mumbai", departDate: "2025-06-15", departTime: "08:00", arrivalTime: "10:15", duration: "2h 15m", price: 4500, class: "economy", seatsLeft: 42, providerId: "admin", providerName: "Air India Official" },
      { airline: "Vistara", flightNo: "UK-995", fromCity: "Delhi", toCity: "Mumbai", departDate: "2025-06-15", departTime: "10:30", arrivalTime: "12:40", duration: "2h 10m", price: 6800, class: "business", seatsLeft: 12, providerId: "admin", providerName: "Vistara Premium" },
    ];

    const DEMO_HOTELS = [
      { hotelName: "The Taj Mahal Palace", city: "Mumbai", address: "Apollo Bunder, Colaba", stars: 5, pricePerNight: 25000, amenities: "Sea View,Spa,Pool,Fine Dining", availFrom: "2025-06-01", availTo: "2025-12-31", roomsLeft: 8, providerId: "admin", providerName: "Taj Hotels" },
      { hotelName: "Trident Nariman Point", city: "Mumbai", address: "Nariman Point", stars: 5, pricePerNight: 18000, amenities: "Ocean View,Gym,Restaurant", availFrom: "2025-06-01", availTo: "2025-12-31", roomsLeft: 15, providerId: "admin", providerName: "Oberoi Group" },
      { hotelName: "Residency Hotel Fort", city: "Mumbai", address: "Fort", stars: 3, pricePerNight: 4500, amenities: "WiFi,Breakfast,AC", availFrom: "2025-06-01", availTo: "2025-12-31", roomsLeft: 22, providerId: "admin", providerName: "Residency Group" },
    ];

    const DEMO_RESTAURANTS = [
      { name: "Leopold Cafe", city: "Mumbai", cuisine: "Continental, Indian", priceLevel: 2, rating: 4.2, address: "Colaba Causeway", providerId: "admin", providerName: "Leopold Management" },
      { name: "Bademiya", city: "Mumbai", cuisine: "Mughlai, Street Food", priceLevel: 1, rating: 4.5, address: "Tulloch Road, Apollo Bunder", providerId: "admin", providerName: "Bademiya" },
      { name: "The Bombay Canteen", city: "Mumbai", cuisine: "Modern Indian", priceLevel: 3, rating: 4.8, address: "Kamala Mills, Lower Parel", providerId: "admin", providerName: "Hunger Inc" },
    ];

    const DEMO_ATTRACTIONS = [
      { name: "Gateway of India", city: "Mumbai", category: "Monument", ticketPrice: 0, rating: 4.7, duration: "1-2 hours", providerId: "admin", providerName: "Tourism Board" },
      { name: "Elephanta Caves", city: "Mumbai", category: "Heritage", ticketPrice: 250, rating: 4.6, duration: "4-5 hours", providerId: "admin", providerName: "Tourism Board" },
      { name: "Marine Drive", city: "Mumbai", category: "Nature, Landmark", ticketPrice: 0, rating: 4.9, duration: "2 hours", providerId: "admin", providerName: "Tourism Board" },
    ];

    await prisma.flightListing.createMany({ data: DEMO_FLIGHTS });
    await prisma.hotelListing.createMany({ data: DEMO_HOTELS });
    await prisma.restaurantListing.createMany({ data: DEMO_RESTAURANTS });
    await prisma.attractionListing.createMany({ data: DEMO_ATTRACTIONS });

    res.json({ message: "Mumbai dataset seeded successfully", flights: DEMO_FLIGHTS.length, hotels: DEMO_HOTELS.length, restaurants: DEMO_RESTAURANTS.length, attractions: DEMO_ATTRACTIONS.length });
  } catch (error: any) {
    res.status(500).json({ error: "Seed failed", detail: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Traveloop Elite API running on http://localhost:${PORT}`);
});
