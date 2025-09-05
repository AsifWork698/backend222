import express from "express";
import cors from "cors";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

let collection;

// MongoDB connection
async function startDB() {
    try {
        const client = new MongoClient(process.env.MONGO_URL);
        await client.connect();
        const db = client.db("testdb"); // your DB name
        collection = db.collection("names"); // your collection name
        console.log("✅ MongoDB connected");
    } catch (err) {
        console.error("❌ MongoDB connection error:", err);
    }
}

// Make sure DB is ready before processing requests
app.use(async (req, res, next) => {
    if (!collection) {
        await startDB();
    }
    next();
});

// Root route
app.get("/", (req, res) => {
    res.json({ message: "Server is running!" });
});

// Add a name
app.post("/add", async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ message: "Name is required" });

        await collection.insertOne({ name });
        res.json({ message: "Name added!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// Get all names
app.get("/all", async (req, res) => {
    try {
        const names = await collection.find({}).toArray();
        res.json(names);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
