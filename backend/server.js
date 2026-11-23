
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection and Server Start
const startServer = async () => {
  try {
    await connectDB();

    app.get("/", (req, res) => {
      res.send("Clearance API is running");
    });

    const PORT = process.env.PORT || 9119;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
