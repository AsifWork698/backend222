import express from "express";
import cors from "cors";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
const client = new MongoClient(process.env.MONGO_URL);
let collection;

async function startDB() {
  try {
    await client.connect();
    const db = client.db("testdb"); // your DB name
    collection = db.collection("names"); // your collection name
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
  }
}
startDB();

// Root route (for browser check)
app.get("/", (req, res) => {
  res.json({ message: "Server is running!" });
});

// Add a name (POST)
app.post("/add", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: "Name is required" });

    await collection.insertOne({ name });
    res.json({ message: "Name added!" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Get all names (GET)
app.get("/all", async (req, res) => {
  try {
    const names = await collection.find({}).toArray();
    res.json(names);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
