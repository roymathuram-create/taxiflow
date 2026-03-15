// prisma/seed.ts
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hash = (pw: string) => bcrypt.hashSync(pw, 10);

  // Admin
  const admin = await prisma.user.upsert({
    where: { email: "admin@taxiflow.com" },
    update: {},
    create: {
      email: "admin@taxiflow.com",
      passwordHash: hash("admin123"),
      name: "System Admin",
      role: Role.ADMIN,
    },
  });

  // Company owner
  const companyOwner = await prisma.user.upsert({
    where: { email: "owner@cityrides.com" },
    update: {},
    create: {
      email: "owner@cityrides.com",
      passwordHash: hash("company123"),
      name: "City Rides Owner",
      role: Role.COMPANY,
    },
  });

  const company = await prisma.company.upsert({
    where: { ownerId: companyOwner.id },
    update: {},
    create: {
      name: "City Rides Ltd",
      address: "123 Main St",
      phone: "+1-555-0100",
      ownerId: companyOwner.id,
    },
  });

  // Cars
  await prisma.car.createMany({
    skipDuplicates: true,
    data: [
      { plate: "NYC-1001", make: "Toyota", model: "Camry", year: 2022, companyId: company.id },
      { plate: "NYC-1002", make: "Honda", model: "Civic", year: 2023, companyId: company.id },
      { plate: "NYC-1003", make: "Ford", model: "Fusion", year: 2021, companyId: company.id },
    ],
  });

  // Driver
  const driverUser = await prisma.user.upsert({
    where: { email: "driver@taxiflow.com" },
    update: {},
    create: {
      email: "driver@taxiflow.com",
      passwordHash: hash("driver123"),
      name: "John Driver",
      role: Role.DRIVER,
    },
  });

  await prisma.driver.upsert({
    where: { userId: driverUser.id },
    update: {},
    create: {
      userId: driverUser.id,
      companyId: company.id,
      licenseNo: "DL-99887766",
    },
  });

  console.log("✅ Seed complete");
  console.log("   admin@taxiflow.com  / admin123");
  console.log("   owner@cityrides.com / company123");
  console.log("   driver@taxiflow.com / driver123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
