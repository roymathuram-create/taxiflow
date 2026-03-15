#!/usr/bin/env node
// scripts/generate-car-template.js
// Run: node scripts/generate-car-template.js
// Outputs: car-import-template.xlsx in current directory

const XLSX = require("xlsx");

const data = [
  { plate: "NYC-0001", make: "Toyota",  model: "Camry",  year: 2022 },
  { plate: "NYC-0002", make: "Honda",   model: "Civic",  year: 2023 },
  { plate: "NYC-0003", make: "Ford",    model: "Fusion", year: 2021 },
];

const ws = XLSX.utils.json_to_sheet(data);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, "Cars");

// Column widths
ws["!cols"] = [
  { wch: 14 }, // plate
  { wch: 12 }, // make
  { wch: 14 }, // model
  { wch: 8  }, // year
];

XLSX.writeFile(wb, "car-import-template.xlsx");
console.log("✅ car-import-template.xlsx created");
console.log("   Fill it in and upload via Company → Fleet → Import Excel");
