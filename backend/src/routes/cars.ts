// src/routes/cars.ts
import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import multer from "multer";
import * as XLSX from "xlsx";
import path from "path";
import fs from "fs";
import { authenticate, requireRole, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

// Multer config — store in /uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `cars-import-${Date.now()}${path.extname(file.originalname)}`);
  },
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === ".xlsx" || ext === ".xls") cb(null, true);
    else cb(new Error("Only Excel files (.xlsx / .xls) are allowed"));
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// GET /api/cars
router.get("/", authenticate, async (req: AuthRequest, res: Response) => {
  const { role, id: userId } = req.user!;
  try {
    let where: any = {};
    if (role === "COMPANY") {
      const company = await prisma.company.findUnique({ where: { ownerId: userId } });
      if (!company) return res.status(404).json({ error: "Company not found" });
      where.companyId = company.id;
    }
    const cars = await prisma.car.findMany({ where, include: { company: { select: { name: true } } } });
    return res.json(cars);
  } catch {
    return res.status(500).json({ error: "Failed to fetch cars" });
  }
});

// POST /api/cars — Add single car
router.post("/", authenticate, requireRole("COMPANY", "ADMIN"), async (req: AuthRequest, res: Response) => {
  const { plate, make, model, year, companyId } = req.body;
  try {
    let targetCompanyId = companyId;
    if (req.user!.role === "COMPANY") {
      const company = await prisma.company.findUnique({ where: { ownerId: req.user!.id } });
      if (!company) return res.status(404).json({ error: "Company not found" });
      targetCompanyId = company.id;
    }
    const car = await prisma.car.create({ data: { plate, make, model, year: Number(year), companyId: targetCompanyId } });
    return res.status(201).json(car);
  } catch (err: any) {
    if (err.code === "P2002") return res.status(409).json({ error: "Plate already exists" });
    return res.status(500).json({ error: "Failed to create car" });
  }
});

// POST /api/cars/import — Excel bulk import
// Expected columns: plate | make | model | year
router.post("/import", authenticate, requireRole("COMPANY", "ADMIN"), upload.single("file"), async (req: AuthRequest, res: Response) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  try {
    let companyId: string;
    if (req.user!.role === "COMPANY") {
      const company = await prisma.company.findUnique({ where: { ownerId: req.user!.id } });
      if (!company) return res.status(404).json({ error: "Company not found" });
      companyId = company.id;
    } else {
      companyId = req.body.companyId;
      if (!companyId) return res.status(400).json({ error: "companyId required for admin import" });
    }

    // Parse Excel
    const workbook = XLSX.readFile(req.file.path);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });

    if (!rows.length) return res.status(400).json({ error: "Excel file is empty" });

    const results = { imported: 0, skipped: 0, errors: [] as string[] };

    for (const row of rows) {
      const plate = String(row.plate || row.Plate || "").trim();
      const make  = String(row.make  || row.Make  || "").trim();
      const model = String(row.model || row.Model || "").trim();
      const year  = Number(row.year  || row.Year  || 0);

      if (!plate || !make || !model || !year) {
        results.errors.push(`Row missing data: ${JSON.stringify(row)}`);
        results.skipped++;
        continue;
      }

      try {
        await prisma.car.create({ data: { plate, make, model, year, companyId } });
        results.imported++;
      } catch (e: any) {
        if (e.code === "P2002") {
          results.errors.push(`Plate '${plate}' already exists — skipped`);
          results.skipped++;
        } else {
          results.errors.push(`Failed to import '${plate}': ${e.message}`);
          results.skipped++;
        }
      }
    }

    // Cleanup uploaded file
    fs.unlink(req.file.path, () => {});

    return res.json({ message: "Import complete", ...results });
  } catch (err: any) {
    return res.status(500).json({ error: `Import failed: ${err.message}` });
  }
});

// DELETE /api/cars/:id
router.delete("/:id", authenticate, requireRole("COMPANY", "ADMIN"), async (req: AuthRequest, res: Response) => {
  try {
    await prisma.car.delete({ where: { id: req.params.id } });
    return res.json({ message: "Car deleted" });
  } catch {
    return res.status(500).json({ error: "Failed to delete car" });
  }
});

export default router;
