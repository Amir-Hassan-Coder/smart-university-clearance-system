import dotenv from "dotenv";
import mongoose from "mongoose";
import DEPARTMENTS from "../config/departments.js";
import ClearanceApplication from "../models/ClearanceApplication.js";
import DepartmentApproval from "../models/DepartmentApproval.js";

dotenv.config();

async function runTest() {
  try {
    // 1. Database se connect hon
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected!");

    // 2. Ek ClearanceApplication banayein
    const dummyStudentId = new mongoose.Types.ObjectId();
    const application = await ClearanceApplication.create({
      student: dummyStudentId,
    });

    // 3. 5 DepartmentApproval banayein
    const approvalsData = DEPARTMENTS.map((dept) => ({
      application: application._id,
      department: dept,
    }));

    await DepartmentApproval.insertMany(approvalsData);

    

    // 4. "Saved" print karein
    console.log("Saved");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    // Connection band karein
    await mongoose.connection.close();
  }
}

runTest();