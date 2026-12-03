
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/jobs", require("./routes/jobs"));
app.use("/api/employer/jobs", require("./routes/employerJobs"));
app.use("/api/applications", require("./routes/applications"));
app.use("/api/manage-applications", require("./routes/manageApplications"));
app.use("/api/reviews", require("./routes/reviews"));
app.use("/api/worker-reviews", require("./routes/workerReviews"));
app.use("/api/salary-reports", require("./routes/salaryReports"));
app.use("/api/matches", require("./routes/matches"));
app.use("/api/ai", require("./routes/aiAssistant"));
app.use("/api/notifications", require("./routes/notifications"));

// Backend health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "WorkFlex backend is running!",
  });
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error("Backend error:", error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal server error.",
  });
});

// Start server after MongoDB connects
const PORT = process.env.PORT || 5000;

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is missing from the backend .env file.");
  process.exit(1);
}

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected successfully.");

    app.listen(PORT, () => {
      console.log(`WorkFlex server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
