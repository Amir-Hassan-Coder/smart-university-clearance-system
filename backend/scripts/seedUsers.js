import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env regardless of working directory
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const DEFAULT_PASSWORD = "123456";

const SEED_USERS = [
  // Staff (5 users)
  {
    name: "Library Staff",
    email: "library@test.com",
    password: DEFAULT_PASSWORD,
    role: "staff",
    department: "Library",
  },
  {
    name: "Accounts Staff",
    email: "accounts@test.com",
    password: DEFAULT_PASSWORD,
    role: "staff",
    department: "Accounts",
  },
  {
    name: "Hostel Staff",
    email: "hostel@test.com",
    password: DEFAULT_PASSWORD,
    role: "staff",
    department: "Hostel",
  },
  {
    name: "Department Staff",
    email: "department@test.com",
    password: DEFAULT_PASSWORD,
    role: "staff",
    department: "Department",
  },
  {
    name: "Sports Staff",
    email: "sports@test.com",
    password: DEFAULT_PASSWORD,
    role: "staff",
    department: "Sports",
  },
  // Admin (1 user)
  {
    name: "System Admin",
    email: "admin@test.com",
    password: DEFAULT_PASSWORD,
    role: "admin",
  },
  // Student (1 user)
  {
    name: "Test Student",
    email: "student@test.com",
    password: DEFAULT_PASSWORD,
    role: "student",
    registrationNo: "REG-2026-001",
  },
];

async function seedUsers() {
  let createdCount = 0;
  let skippedCount = 0;

  try {
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error("MONGO_URI is not defined in environment variables");
    }

    await mongoose.connect(mongoURI);
    console.log("MongoDB Connected Successfully.");

    for (const userData of SEED_USERS) {
      const normalizedEmail = userData.email.trim().toLowerCase();
      const existingUser = await User.findOne({ email: normalizedEmail });

      if (existingUser) {
        console.log(`Skipped (already exists): ${normalizedEmail}`);
        skippedCount += 1;
        continue;
      }

      const createdUser = await User.create({
        ...userData,
        email: normalizedEmail,
      });

      console.log(
        `Created (${createdUser.role}): ${createdUser.email}` +
          (createdUser.department ? ` [department: ${createdUser.department}]` : "") +
          (createdUser.registrationNo
            ? ` [registrationNo: ${createdUser.registrationNo}]`
            : "")
      );
      createdCount += 1;
    }

    console.log(
      `\nSeeding complete. Created: ${createdCount}, Skipped: ${skippedCount}.`
    );
  } catch (error) {
    console.error("Error seeding users:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log("MongoDB connection closed.");
    }
  }
}

seedUsers();
