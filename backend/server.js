import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import todoRoutes from "./Routes/route.js";
import aiRoutes from "./Routes/aiRoutes.js";  // <-- FIXED

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGOURI = process.env.MONGOURI;

// Use Routes
app.use("/todo", todoRoutes);
app.use("/api/ai", aiRoutes);

// Mongo + Server Start
mongoose
  .connect(MONGOURI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => console.error("MongoDB error:", err));
