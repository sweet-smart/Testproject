const express = require("express");
const mongoose = require("mongoose");
const Product = require("./productmodel");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 8000;

// MongoDB connection
const MONGODB_URL =
  "mongodb+srv://dsamnewt:loveandmdeath@cluster0.yhfav9k.mongodb.net/testdb?retryWrites=true&w=majority&appName=Cluster0";

mongoose
  .connect(MONGODB_URL)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));

/* ---------------- Drugs Routes (Static Data) ---------------- */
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
];

app.get("/drugs", (req, res) => res.json(Drugs));
app.get("/drugs/antibiotics", (req, res) =>
  res.json(Drugs.filter((d) => d.category === "antibiotic"))
);
app.get("/drugs/name", (req, res) =>
  res.json(Drugs.map((d) => d.name.toLowerCase()))
);
app.post("/drugs/category", (req, res) => {
  const { category } = req.body;
  if (!category)
    return res.status(400).json({ message: "Please provide category" });
  res.json(
    Drugs.filter((d) => d.category.toLowerCase() === category.toLowerCase())
  );
});
app.get("/drugs/names-manufacturer", (req, res) =>
  res.json(
    Drugs.map((d) => ({ drugName: d.name, manufacturer: d.manufacturer }))
  )
);
app.get("/drugs/prescription", (req, res) =>
  res.json(Drugs.filter((d) => d.prescription))
);
app.all("/drugs/manufacturer-count", (req, res) => {
  const manufacturer = req.body.manufacturer || req.query.manufacturer;
  if (!manufacturer)
    return res.status(400).json({ message: "Manufacturer is required" });

  const manufacturerDrugs = Drugs.filter(
    (d) => d.manufacturer.toLowerCase() === manufacturer.toLowerCase()
  );
  res.json({ message: "success", count: manufacturerDrugs.length });
});

/* ---------------- Product Routes (MongoDB) ---------------- */

// Get all products
app.get("/all-product", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create product
app.post("/create-product", async (req, res) => {
  try {
    const { name, price, image, quantity, stock } = req.body;
    if (!name || !price) {
      return res.status(400).json({ message: "Please provide all fields" });
    }
    const newProduct = new Product({ name, price, image, quantity, stock });
    await newProduct.save();
    res
      .status(201)
      .json({ message: "Product created successfully", newProduct });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get one product
app.get("/one-product/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "success", product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update product (PUT)
app.put("/edit-product/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { instock, name, price, image, quantity } = req.body;

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { instock, name, price, image, quantity },
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product updated successfully", updatedProduct });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Partial update (PATCH)
app.patch("/update-product/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const existingProduct = await Product.findById(id);

    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (name) existingProduct.name = name;

    await existingProduct.save();

    return res.status(200).json({
      message: "Product updated successfully",
      existingProduct,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
 

app.delete("/delete-product/:id", async (req, res) => {

  const { id } = req.body

  const deletedProduct = await Product.findByIdAndDelete(id);


  res.status(200).json({
    message: "Product deleted successfully",
    deletedProduct,
  });
}