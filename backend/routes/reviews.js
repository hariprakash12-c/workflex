
const express = require("express");
const mongoose = require("mongoose");
const Review = require("../models/Review");
const WorkerReview = require("../models/WorkerReview");
const Application = require("../models/Application");
const { requireAuth, requireAdmin } = require("../middleware/auth");


const router = express.Router();

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Submit a company review after completing a job
router.post("/", async (req, res) => {
  try {
    const {
      jobId,
      workerId,
      employerId,
      rating,
      comment = "",
    } = req.body;

    if (
      !isValidId(jobId) ||
      !isValidId(workerId) ||
      !isValidId(employerId)
    ) {
      return res.status(400).json({
        message: "Valid job, worker and employer IDs are required.",
      });
    }

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5.",
      });
    }

    const application = await Application.findOne({
      jobId,
      workerId,
      employerId,
      status: "Completed",
    });

    if (!application) {
      return res.status(403).json({
        message: "You can review a company only after completing its job.",
      });
    }

    const review = await Review.create({
      jobId,
      workerId,
      employerId,
      rating: Number(rating),
      comment: String(comment).trim(),
    });

    return res.status(201).json({
      message: "Company review submitted successfully.",
      review,
    });
  } catch (error) {
    console.error("Company review error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already reviewed this job.",
      });
    }

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid review details.",
      });
    }

    return res.status(500).json({
      message: "Failed to submit company review.",
    });
  }
});

// Get reviews for a company
const getCompanyReviews = async (req, res) => {
  try {
    const { employerId } = req.params;

    if (!isValidId(employerId)) {
      return res.status(400).json({
        message: "Invalid company ID.",
      });
    }

    const reviews = await Review.find({ employerId })
      .populate("workerId", "name fullName gmail email")
      .populate("jobId", "title")
      .sort({ createdAt: -1 });

    return res.json(reviews);
  } catch (error) {
    console.error("Get company reviews error:", error);

    return res.status(500).json({
      message: "Could not load company reviews.",
    });
  }
};

// Both paths are supported for existing frontend pages
router.get("/company/:employerId", getCompanyReviews);
router.get("/employer/:employerId", getCompanyReviews);
// Get all reviews (Admin only)
router.get("/admin/all", requireAuth, requireAdmin, async (req, res) => {
  try {
    const companyReviews = await Review.find()
      .populate("workerId", "name fullName gmail email")
      .populate("employerId", "name companyName gmail email")
      .populate("jobId", "title")
      .sort({ createdAt: -1 });

    const workerReviews = await WorkerReview.find()
      .populate("workerId", "name fullName gmail email")
      .populate("employerId", "name companyName gmail email")
      .populate("jobId", "title")
      .sort({ createdAt: -1 });

    res.json({
      companyReviews,
      workerReviews,
    });
  } catch (error) {
    console.error("Admin reviews error:", error);

    res.status(500).json({
      message: "Failed to fetch reviews.",
    });
  }
});

module.exports = router;
