import { PrismaClient } from "./prisma-client";
const prisma = new PrismaClient();

async function check() {
  const trip = await prisma.trip.findUnique({
    where: { id: "4a9c89d1-0ee7-4791-8dee-7b9cc1625724" }
  });
  console.log("TRIP_FOUND:", !!trip);
  if (trip) console.log("TRIP_DATA:", JSON.stringify(trip));
  process.exit(0);
}

check();
