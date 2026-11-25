import mongoose from "mongoose";

/**
 * Connect to MongoDB Atlas using Mongoose
 * Reads the connection URI from the MONGO_URI environment variable
 */
const connectDB = async () => {
  try {
    // Read the connection string from environment variables
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error("MONGO_URI is not defined in environment variables");
    }

    // Connect to MongoDB
    const conn = await mongoose.connect(mongoURI);

    // Meaningful success message with database host
    console.log(`MongoDB Connected Successfully: 👍👍 ${conn.connection.host}`);
  } catch (error) {
    // Handle database connection failure and log error
    console.error("MongoDB Connection Failed:", error.message);
    // Exit application with failure code (1)
    process.exit(1);
  }
};

// Export connection function using ES Modules
export default connectDB;
