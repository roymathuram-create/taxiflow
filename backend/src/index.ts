// src/index.ts
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth";
import rideRoutes from "./routes/rides";
import carRoutes from "./routes/cars";
import driverRoutes from "./routes/drivers";
import journalRoutes from "./routes/journal";
import adminRoutes from "./routes/admin";
import companyRoutes from "./routes/company";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/rides", rideRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/drivers", driverRoutes);
app.use("/api/journal", journalRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/company", companyRoutes);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`🚕 TaxiFlow API running on http://localhost:${PORT}`);
});

export default app;
