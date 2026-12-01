import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

// Initialize Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check root route
app.get("/", (req, res) => {
  res.send("Clearance API is running");
});

// Mount Authentication routes at /api/auth
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/review", reviewRoutes);
app.use("/api/admin", adminRoutes);

// MongoDB Connection and Server Start
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

// Start the server
startServer();
