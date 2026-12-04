const mongoose = require("mongoose");
require("dotenv").config();

const Complaint = require("./models/Complaint");
const User = require("./models/User");
const { INITIAL_COMPLAINTS } = require("./data/initialComplaints");
const { INITIAL_USERS } = require("./data/initialUsers");

async function seedComplaints() {
  const existing = await Complaint.find({}, { id: 1 }).lean();
  const existingIds = new Set(existing.map((item) => item.id));

  const missing = INITIAL_COMPLAINTS.filter(
    (item) => !existingIds.has(item.id)
  );

  if (missing.length === 0) {
    return { inserted: 0, total: existing.length };
  }

  const baseTime = Date.now() - INITIAL_COMPLAINTS.length * 1000;
  const docs = missing.map((item) => {
    const index = INITIAL_COMPLAINTS.findIndex((c) => c.id === item.id);
    const createdAt = new Date(
      baseTime + (INITIAL_COMPLAINTS.length - index) * 1000
    );
    return {
      ...item,
      createdAt,
      updatedAt: createdAt,
    };
  });

  await Complaint.insertMany(docs);
  const total = await Complaint.countDocuments();
  return { inserted: docs.length, total };
}

async function seedUsers() {
  const existing = await User.find({}, { email: 1 }).lean();
  const existingEmails = new Set(existing.map((u) => u.email));

  const missing = INITIAL_USERS.filter(
    (u) => !existingEmails.has(u.email.toLowerCase())
  );

  if (missing.length === 0) {
    return { inserted: 0, total: existing.length };
  }

  await User.insertMany(missing);
  const total = await User.countDocuments();
  return { inserted: missing.length, total };
}

async function seedDatabase() {
  const complaints = await seedComplaints();
  const users = await seedUsers();
  return { complaints, users };
}

if (require.main === module) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(async () => {
      console.log("MongoDB Connected Successfully!");
      const result = await seedDatabase();
      console.log(
        `Seed complete: inserted ${result.complaints.inserted} complaints (total: ${result.complaints.total}) and ${result.users.inserted} users (total: ${result.users.total}).`
      );
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((error) => {
      console.error("Seed Failed:", error.message);
      process.exit(1);
    });
}

module.exports = { seedComplaints, seedUsers, seedDatabase };
