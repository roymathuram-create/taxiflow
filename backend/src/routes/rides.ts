// src/routes/rides.ts
import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";
import { calculateCommission } from "../services/commission";

const router = Router();
const prisma = new PrismaClient();

// POST /api/rides — Start a ride (Driver)
router.post("/", authenticate, requireRole("DRIVER"), async (req: AuthRequest, res: Response) => {
  const { carId } = req.body;
  if (!carId) return res.status(400).json({ error: "carId required" });

  try {
    const driver = await prisma.driver.findUnique({ where: { userId: req.user!.id } });
    if (!driver) return res.status(404).json({ error: "Driver profile not found" });

    const ride = await prisma.ride.create({
      data: {
        driverId: driver.id,
        carId,
        companyId: driver.companyId,
        fare: 0,
        commission: 0,
        netAmount: 0,
        startedAt: new Date(),
        status: "IN_PROGRESS",
      },
    });

    return res.status(201).json(ride);
  } catch (err) {
    return res.status(500).json({ error: "Failed to start ride" });
  }
});

// PATCH /api/rides/:id/complete — Complete a ride and apply commission
router.patch("/:id/complete", authenticate, requireRole("DRIVER"), async (req: AuthRequest, res: Response) => {
  const { fare, distance } = req.body;
  if (!fare || isNaN(Number(fare))) return res.status(400).json({ error: "Valid fare required" });

  try {
    const { commission, netAmount } = calculateCommission(Number(fare));

    const ride = await prisma.ride.update({
      where: { id: req.params.id },
      data: {
        fare,
        commission,
        netAmount,
        distance: distance || null,
        endedAt: new Date(),
        status: "COMPLETED",
      },
    });

    return res.json(ride);
  } catch (err) {
    return res.status(500).json({ error: "Failed to complete ride" });
  }
});

// GET /api/rides — List rides (role-scoped)
router.get("/", authenticate, async (req: AuthRequest, res: Response) => {
  const { role, id: userId } = req.user!;

  try {
    let where: any = {};

    if (role === "DRIVER") {
      const driver = await prisma.driver.findUnique({ where: { userId } });
      if (!driver) return res.status(404).json({ error: "Driver not found" });
      where.driverId = driver.id;
    } else if (role === "COMPANY") {
      const company = await prisma.company.findUnique({ where: { ownerId: userId } });
      if (!company) return res.status(404).json({ error: "Company not found" });
      where.companyId = company.id;
    }
    // ADMIN sees all (no filter)

    const rides = await prisma.ride.findMany({
      where,
      include: {
        driver: { include: { user: { select: { name: true } } } },
        car: { select: { plate: true, make: true, model: true } },
        company: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return res.json(rides);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch rides" });
  }
});

export default router;
