// src/routes/company.ts
import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";
import { commissionSummary } from "../services/commission";

const router = Router();
const prisma = new PrismaClient();

// GET /api/company/dashboard
router.get("/dashboard", authenticate, requireRole("COMPANY"), async (req: AuthRequest, res: Response) => {
  try {
    const company = await prisma.company.findUnique({
      where: { ownerId: req.user!.id },
      include: {
        _count: { select: { cars: true, drivers: true } },
      },
    });
    if (!company) return res.status(404).json({ error: "Company not found" });

    const rides = await prisma.ride.findMany({
      where: { companyId: company.id, status: "COMPLETED" },
    });

    const commission = commissionSummary(rides);
    return res.json({ company, ...commission });
  } catch {
    return res.status(500).json({ error: "Dashboard fetch failed" });
  }
});

// GET /api/company/drivers
router.get("/drivers", authenticate, requireRole("COMPANY"), async (req: AuthRequest, res: Response) => {
  try {
    const company = await prisma.company.findUnique({ where: { ownerId: req.user!.id } });
    if (!company) return res.status(404).json({ error: "Company not found" });

    const drivers = await prisma.driver.findMany({
      where: { companyId: company.id },
      include: {
        user: { select: { name: true, email: true } },
        _count: { select: { rides: true } },
      },
    });
    return res.json(drivers);
  } catch {
    return res.status(500).json({ error: "Failed to fetch drivers" });
  }
});

export default router;
