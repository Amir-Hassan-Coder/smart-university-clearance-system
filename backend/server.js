import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Clearance API is running");
});

const PORT = process.env.PORT || 9119;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));