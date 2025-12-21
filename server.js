// =======================
// Imports
// =======================
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

// =======================
// Route Imports
// =======================
const authRoutes = require("./routes/auth");
const expenseRoutes = require("./routes/expenses");
const budgetRoutes = require("./routes/budgets");

// =======================
// App Init
// =======================
const app = express();

// =======================
// Security Middleware
// =======================
app.use(helmet());

// CORS (update frontend URL after Netlify deploy)
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:5173",
      "https://your-frontend.netlify.app"
    ],
    credentials: true
  })
);

// =======================
// Rate Limiting
// =======================
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
});
app.use(limiter);

// =======================
// Body Parsers
// =======================
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// =======================
// Routes
// =======================
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/budgets", budgetRoutes);

// =======================
// Health Check
// =======================
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Expense Tracker API is running",
  });
});

// =======================
// 404 Handler
// =======================
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// =======================
// Global Error Handler
// =======================
app.use((err, req, res, next) => {
  console.error("Error:", err.stack);
  res.status(500).json({ message: "Internal Server Error" });
});

// =======================
// Server + DB Connection
// =======================
const PORT = process.env.PORT || 5000;

// ❗ IMPORTANT: NO localhost fallback in production
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
