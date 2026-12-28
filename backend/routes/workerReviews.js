
const express = require("express");
const mongoose = require("mongoose");
const WorkerReview = require("../models/WorkerReview");
const Application = require("../models/Application");

const router = express.Router();

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Company submits a review for a worker
router.post("/", async (req, res) => {
  try {
    const {
      applicationId,
      employerId,
      workerId,
      rating,
      comment = "",
    } = req.body;

    if (
      !isValidId(applicationId) ||
      !isValidId(employerId) ||
      !isValidId(workerId)
    ) {
      return res.status(400).json({
        message: "Valid application, company and worker IDs are required.",
      });
    }

    const application = await Application.findById(applicationId);

    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }

    if (
      String(application.employerId) !== String(employerId) ||
      String(application.workerId) !== String(workerId)
    ) {
      return res.status(403).json({
        message: "Application details do not match.",
      });
    }

    if (application.status !== "Completed") {
      return res.status(403).json({
        message: "You can review a worker only after job completion.",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        message: "Rating must be a whole number from 1 to 5.",
      });
    }

    const review = await WorkerReview.create({
      jobId: application.jobId,
      employerId: application.employerId,
      workerId: application.workerId,
      rating: numericRating,
      comment: String(comment).trim(),
    });

    return res.status(201).json({
      message: "Worker review submitted successfully.",
      review,
    });
  } catch (error) {
    console.error("Worker review error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already reviewed this worker for this job.",
      });
    }

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid worker review details.",
      });
    }

    return res.status(500).json({
      message: "Failed to submit worker review.",
    });
  }
});

// Get reviews received by a worker
router.get("/worker/:workerId", async (req, res) => {
  try {
    const { workerId } = req.params;

    if (!isValidId(workerId)) {
      return res.status(400).json({
        message: "Invalid worker ID.",
      });
    }

    const reviews = await WorkerReview.find({ workerId })
      .populate("employerId", "name companyName gmail")
      .populate("jobId", "title company")
      .sort({ createdAt: -1 });

    return res.json(reviews);
  } catch (error) {
    console.error("Get worker reviews error:", error);

    return res.status(500).json({
      message: "Could not load worker reviews.",
    });
  }
});

// Get reviews submitted by a company
router.get("/employer/:employerId", async (req, res) => {
  try {
    const { employerId } = req.params;

    if (!isValidId(employerId)) {
      return res.status(400).json({
        message: "Invalid company ID.",
      });
    }

    const reviews = await WorkerReview.find({ employerId })
      .populate("workerId", "name fullName gmail email")
      .populate("jobId", "title")
      .sort({ createdAt: -1 });

    return res.json(reviews);
  } catch (error) {
    console.error("Get company-submitted worker reviews error:", error);

    return res.status(500).json({
      message: "Could not load submitted worker reviews.",
    });
  }
});

module.exports = router;
