// src/routes/drivers.ts
import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

// GET /api/drivers
router.get("/", authenticate, requireRole("COMPANY", "ADMIN"), async (req: AuthRequest, res: Response) => {
  const { role, id: userId } = req.user!;
  try {
    let where: any = {};
    if (role === "COMPANY") {
      const company = await prisma.company.findUnique({ where: { ownerId: userId } });
      if (!company) return res.status(404).json({ error: "Company not found" });
      where.companyId = company.id;
    }
    const drivers = await prisma.driver.findMany({
      where,
      include: { user: { select: { name: true, email: true } }, company: { select: { name: true } } },
    });
    return res.json(drivers);
  } catch {
    return res.status(500).json({ error: "Failed to fetch drivers" });
  }
});

export default router;
