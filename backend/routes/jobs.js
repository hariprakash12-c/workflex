
const express = require("express");
const mongoose = require("mongoose");
const Job = require("../models/Job");
const User = require("../models/User");
const Notification = require("../models/Notification");

const router = express.Router();

// Get all active jobs
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find({
      status: "Active",
    }).sort({ createdAt: -1 });

    return res.json(jobs);
  } catch (error) {
    console.error("Fetch jobs error:", error);

    return res.status(500).json({
      message: "Failed to fetch jobs.",
    });
  }
});

// Get a single job by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid job ID.",
      });
    }

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found.",
      });
    }

    return res.json(job);
  } catch (error) {
    console.error("Fetch job details error:", error);

    return res.status(500).json({
      message: "Failed to fetch job details.",
    });
  }
});

module.exports = router;
