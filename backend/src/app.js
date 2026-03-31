
import dotenv from "dotenv";
dotenv.config();
import cors from "cors";
import express from "express";
import reviewRoutes from "./routes/review.js";
import githubRoutes from "./routes/github.js";
// Load environment variables


const app = express();  //creates your backend app

// Middleware
app.use(cors());        //allows backend to communicate with frontend
app.use(express.json()); //allows backend to parse JSON data from requests
app.use("/api/review", reviewRoutes);
app.use("/api/github",githubRoutes);
// Test route
app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});