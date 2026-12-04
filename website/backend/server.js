const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const Complaint = require("./models/Complaint");
const User = require("./models/User");
const { seedDatabase } = require("./seed");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => {
  res.send("CivicPulse Backend is Running!");
});

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    dbState: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// Get all complaints (newest first)
app.get("/api/complaints", async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 }).lean();
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new complaint
app.post("/api/complaints", async (req, res) => {
  try {
    const payload = req.body || {};
    const complaintId =
      payload.id || "CP" + Math.floor(10000 + Math.random() * 90000);

    const created = await Complaint.create({
      id: complaintId,
      title: String(payload.title || "").trim(),
      category: payload.category || "General",
      location: String(payload.location || "").trim(),
      date:
        payload.date ||
        new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      status: payload.status || "Pending",
      approvalStatus: payload.approvalStatus || "Pending Approval",
      description: String(payload.description || "").trim(),
      photoName: payload.photoName || null,
      photoUrl: payload.photoUrl || null,
      userEmail: payload.userEmail || null,
    });

    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Admin approve or reject complaint
app.patch("/api/complaints/:id/approval", async (req, res) => {
  try {
    const { decision } = req.body || {};
    if (!["Approved", "Rejected", "Pending Approval"].includes(decision)) {
      return res.status(400).json({ error: "Invalid approval decision." });
    }

    const existing = await Complaint.findOne({ id: req.params.id });
    if (!existing) {
      return res.status(404).json({ error: "Complaint not found." });
    }

    existing.approvalStatus = decision;
    if (decision === "Rejected") {
      existing.status = "Rejected";
    } else if (decision === "Approved" && existing.status === "Rejected") {
      existing.status = "Pending";
    }

    await existing.save();
    res.json(existing);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update complaint work status
app.patch("/api/complaints/:id/status", async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!["Pending", "In Progress", "Resolved", "Rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid complaint status." });
    }

    const updated = await Complaint.findOneAndUpdate(
      { id: req.params.id },
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "Complaint not found." });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Citizen registration
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required." });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(409)
        .json({ error: "This email is already registered. Please login." });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
    });

    res.status(201).json({
      name: user.name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      address: user.address,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Citizen login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = String(email || "").trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user || user.password !== password) {
      return res
        .status(401)
        .json({ error: "Invalid email or password. Please register first." });
    }

    res.json({
      name: user.name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      address: user.address,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user profile
app.get("/api/profile/:email", async (req, res) => {
  try {
    const user = await User.findOne({
      email: String(req.params.email || "").trim().toLowerCase(),
    }).lean();
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    res.json({
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      city: user.city || "",
      address: user.address || "",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
app.put("/api/profile/:email", async (req, res) => {
  try {
    const { name, phone, city, address } = req.body || {};
    const updated = await User.findOneAndUpdate(
      { email: String(req.params.email || "").trim().toLowerCase() },
      {
        ...(name !== undefined ? { name: String(name).trim() } : {}),
        ...(phone !== undefined ? { phone: String(phone).trim() } : {}),
        ...(city !== undefined ? { city: String(city).trim() } : {}),
        ...(address !== undefined ? { address: String(address).trim() } : {}),
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "User not found." });
    }

    res.json({
      name: updated.name,
      email: updated.email,
      phone: updated.phone || "",
      city: updated.city || "",
      address: updated.address || "",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected Successfully!");
    const seedResult = await seedDatabase();
    if (
      seedResult.complaints.inserted > 0 ||
      seedResult.users.inserted > 0
    ) {
      console.log(
        `Seeded ${seedResult.complaints.inserted} complaints and ${seedResult.users.inserted} users into MongoDB.`
      );
    }

    app.listen(PORT, () => {
      console.log(`CivicPulse server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB Connection Failed:", error.message);
  });
