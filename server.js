const express = require("express");
const app = express();
app.use(express.json()); // Middleware to parse JSON bodies
const PORT = process.env.PORT || 8000;

// Sample APLS Drug List with categories and new fields
const Drugs = [
  {
    id: 1,
    name: "Adrenaline (Epinephrine)",
    indication: "Cardiac arrest, anaphylaxis",
    dose: "10 mcg/kg IV/IO (1:10,000) in cardiac arrest",
    route: ["IV", "IO"],
    notes: "Repeat every 3–5 mins in cardiac arrest",
    category: "emergency",
    manufacturer: "Pfizer",
    prescription: true,
    formatted: "10 mcg/kg IV/IO (1:10,000) - repeat q3–5 mins",
    lowStock: false,
    nonPrescription: false,
  },
  {
    id: 2,
    name: "Amiodarone",
    indication: "Ventricular fibrillation, tachycardia",
    dose: "5 mg/kg IV/IO over 20–60 min",
    route: ["IV", "IO"],
    notes: "Max total dose 15 mg/kg/day",
    category: "emergency",
    manufacturer: "Sanofi",
    prescription: true,
    formatted: "5 mg/kg IV/IO over 20–60 min (max 15 mg/kg/day)",
    lowStock: true,
    nonPrescription: false,
  },
  {
    id: 3,
    name: "Atropine",
    indication: "Bradycardia",
    dose: "0.02 mg/kg IV/IO",
    route: ["IV", "IO"],
    notes: "Min dose 0.1 mg, max 0.5 mg per dose",
    category: "emergency",
    manufacturer: "GSK",
    prescription: true,
    formatted: "0.02 mg/kg IV/IO (min 0.1 mg, max 0.5 mg)",
    lowStock: false,
    nonPrescription: false,
  },
  {
    id: 4,
    name: "Amoxicillin",
    indication: "Bacterial infections",
    dose: "25–50 mg/kg/day orally in divided doses",
    route: ["Oral"],
    notes: "Common antibiotic for respiratory infections",
    category: "antibiotic",
    manufacturer: "Cipla",
    prescription: true,
    formatted: "25–50 mg/kg/day orally in divided doses",
    lowStock: false,
    nonPrescription: false,
  },
  {
    id: 5,
    name: "Ceftriaxone",
    indication: "Severe bacterial infections",
    dose: "50–75 mg/kg/day IV/IM",
    route: ["IV", "IM"],
    notes: "Avoid in newborns with jaundice",
    category: "antibiotic",
    manufacturer: "Roche",
    prescription: true,
    formatted: "50–75 mg/kg/day IV/IM",
    lowStock: false,
    nonPrescription: false,
  },
];

// Route to get all drugs
app.get("/drugs", (req, res) => {
  res.json(Drugs);
});

// Route to get only antibiotics
app.get("/drugs/antibiotics", (req, res) => {
  const antibiotics = Drugs.filter((drug) => drug.category === "antibiotic");
  res.json(antibiotics);
});

// Route to get only names
app.get("/drugs/name", (req, res) => {
  const drugNames = Drugs.map((each) => each.name.toLowerCase());
  res.json(drugNames);
});

// Route to get drugs by category (POST)
app.post("/drugs/category", (req, res) => {
  const { category } = req.body;
  if (!category) {
    return res.status(400).json({ message: "Please provide a category..." });
  }
  const drugsByCategory = Drugs.filter(
    (each) => each.category.toLowerCase() === category.toLowerCase()
  );
  res.json(drugsByCategory);
});

// Get names & manufacturer
app.get("/drugs/names-manufacturer", (req, res) => {
  const drugsNamesAndManufacturer = Drugs.map((each) => ({
    drugName: each.name,
    manufacturer: each.manufacturer,
  }));
  res.json(drugsNamesAndManufacturer);
});

// Get prescription-only drugs
app.get("/drugs/prescription", (req, res) => {
  const prescriptionDrugs = Drugs.filter((each) => each.prescription === true);
  res.json(prescriptionDrugs);
});

// Count drugs from a manufacturer
app.post("/drugs/manufacturer-count", (req, res) => {
  if (!req.body || !req.body.manufacturer) {
    return res
      .status(400)
      .json({ message: "Please provide a manufacturer name." });
  }

  const { manufacturer } = req.body;
  const manufacturerCount = Drugs.filter(
    (each) => each.manufacturer.toLowerCase() === manufacturer.toLowerCase()
  );

  res.json({ count: manufacturerCount.length });
});


// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});