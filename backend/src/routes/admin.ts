// src/routes/admin.ts
import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";
import { commissionSummary } from "../services/commission";

const router = Router();
const prisma = new PrismaClient();

// GET /api/admin/dashboard
router.get("/dashboard", authenticate, requireRole("ADMIN"), async (_req: AuthRequest, res: Response) => {
  try {
    const [users, companies, cars, drivers, rides] = await Promise.all([
      prisma.user.count(),
      prisma.company.count(),
      prisma.car.count(),
      prisma.driver.count(),
      prisma.ride.findMany({ where: { status: "COMPLETED" } }),
    ]);

    const commission = commissionSummary(rides);

    return res.json({ users, companies, cars, drivers, ...commission });
  } catch {
    return res.status(500).json({ error: "Dashboard fetch failed" });
  }
});

// GET /api/admin/commission
router.get("/commission", authenticate, requireRole("ADMIN"), async (req: AuthRequest, res: Response) => {
  const { from, to } = req.query;
  try {
    const where: any = { status: "COMPLETED" };
    if (from || to) {
      where.endedAt = {};
      if (from) where.endedAt.gte = new Date(from as string);
      if (to)   where.endedAt.lte = new Date(to as string);
    }

    const rides = await prisma.ride.findMany({
      where,
      include: {
        company: { select: { name: true } },
        driver: { include: { user: { select: { name: true } } } },
      },
      orderBy: { endedAt: "desc" },
    });

    const summary = commissionSummary(rides);
    return res.json({ summary, rides });
  } catch {
    return res.status(500).json({ error: "Commission fetch failed" });
  }
});

// GET /api/admin/companies
router.get("/companies", authenticate, requireRole("ADMIN"), async (_req, res: Response) => {
  const companies = await prisma.company.findMany({
    include: {
      owner: { select: { name: true, email: true } },
      _count: { select: { cars: true, drivers: true, rides: true } },
    },
  });
  return res.json(companies);
});

export default router;

// ─── Company routes ─────────────────────────────────────────────────────────
// src/routes/company.ts is kept in a separate file (see below)
