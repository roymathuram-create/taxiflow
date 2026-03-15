// src/routes/journal.ts
import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

// GET /api/journal — Driver's journal entries
router.get("/", authenticate, requireRole("DRIVER"), async (req: AuthRequest, res: Response) => {
  try {
    const driver = await prisma.driver.findUnique({ where: { userId: req.user!.id } });
    if (!driver) return res.status(404).json({ error: "Driver not found" });

    const entries = await prisma.journalEntry.findMany({
      where: { driverId: driver.id },
      orderBy: { date: "desc" },
      take: 90, // last 90 days
    });

    return res.json(entries);
  } catch {
    return res.status(500).json({ error: "Failed to fetch journal" });
  }
});

// POST /api/journal — Create or update today's entry
router.post("/", authenticate, requireRole("DRIVER"), async (req: AuthRequest, res: Response) => {
  const { date, startMileage, endMileage, earnings, notes } = req.body;
  if (!date || startMileage == null || endMileage == null) {
    return res.status(400).json({ error: "date, startMileage, and endMileage are required" });
  }

  const start = Number(startMileage);
  const end   = Number(endMileage);
  if (end < start) return res.status(400).json({ error: "endMileage must be >= startMileage" });

  try {
    const driver = await prisma.driver.findUnique({ where: { userId: req.user!.id } });
    if (!driver) return res.status(404).json({ error: "Driver not found" });

    const totalMileage = parseFloat((end - start).toFixed(2));
    const entryDate = new Date(date);

    const entry = await prisma.journalEntry.upsert({
      where: { driverId_date: { driverId: driver.id, date: entryDate } },
      update: { startMileage: start, endMileage: end, totalMileage, earnings: earnings || 0, notes: notes || null },
      create: { driverId: driver.id, date: entryDate, startMileage: start, endMileage: end, totalMileage, earnings: earnings || 0, notes: notes || null },
    });

    return res.json(entry);
  } catch (err: any) {
    return res.status(500).json({ error: `Failed to save entry: ${err.message}` });
  }
});

// GET /api/journal/stats — Summary stats for driver
router.get("/stats", authenticate, requireRole("DRIVER"), async (req: AuthRequest, res: Response) => {
  try {
    const driver = await prisma.driver.findUnique({ where: { userId: req.user!.id } });
    if (!driver) return res.status(404).json({ error: "Driver not found" });

    const entries = await prisma.journalEntry.findMany({ where: { driverId: driver.id } });

    const totalMileage = entries.reduce((s, e) => s + Number(e.totalMileage), 0);
    const totalEarnings = entries.reduce((s, e) => s + Number(e.earnings), 0);

    return res.json({
      entryCount: entries.length,
      totalMileage: totalMileage.toFixed(2),
      totalEarnings: totalEarnings.toFixed(2),
      avgEarningsPerDay: entries.length ? (totalEarnings / entries.length).toFixed(2) : "0.00",
    });
  } catch {
    return res.status(500).json({ error: "Failed to fetch stats" });
  }
});

export default router;
