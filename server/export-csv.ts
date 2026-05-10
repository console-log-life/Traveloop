import { PrismaClient } from "./prisma-client";
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
  const flights = await prisma.flightListing.findMany();
  const hotels = await prisma.hotelListing.findMany();

  // Create flights CSV
  let flightsCsv = "id,airline,flightNo,fromCity,toCity,departDate,departTime,arrivalTime,duration,price,currency,class,seatsLeft\n";
  for (const f of flights) {
    flightsCsv += `${f.id},${f.airline},${f.flightNo},${f.fromCity},${f.toCity},${f.departDate},${f.departTime},${f.arrivalTime},${f.duration},${f.price},${f.currency},${f['class']},${f.seatsLeft}\n`;
  }
  fs.writeFileSync(path.join(__dirname, '../flight_dataset.csv'), flightsCsv);

  // Create hotels CSV
  let hotelsCsv = "id,hotelName,city,address,stars,pricePerNight,currency,roomsLeft\n";
  for (const h of hotels) {
    hotelsCsv += `${h.id},${h.hotelName},${h.city},${h.address},${h.stars},${h.pricePerNight},${h.currency},${h.roomsLeft}\n`;
  }
  fs.writeFileSync(path.join(__dirname, '../hotel_dataset.csv'), hotelsCsv);

  console.log("Datasets exported successfully to the root folder.");
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
