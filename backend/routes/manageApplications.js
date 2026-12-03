
const express = require("express");
const mongoose = require("mongoose");
const Application = require("../models/Application");

const router = express.Router();

// Employer views applications received
router.get("/:employerId", async (req, res) => {
  try {
    const { employerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(employerId)) {
      return res.status(400).json({
        message: "Invalid employer ID.",
      });
    }

    const applications = await Application.find({ employerId })
      .populate("jobId", "title company location minSalary maxSalary")
      .populate("workerId", "name email gmail phone skills location")
      .sort({ createdAt: -1 });

    return res.json(applications);
  } catch (error) {
    console.error("Fetch employer applications error:", error);

    return res.status(500).json({
      message: "Failed to fetch applications.",
    });
  }
});

// Employer updates application status
router.patch("/:applicationId/status", async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID.",
      });
    }

    const allowedStatuses = ["Accepted", "Rejected", "Completed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid application status.",
      });
    }

    const application = await Application.findById(applicationId);

    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }

    const allowedTransitions = {
      Pending: ["Accepted", "Rejected"],
      Accepted: ["Completed"],
      Rejected: [],
      Completed: [],
    };

    if (!allowedTransitions[application.status]?.includes(status)) {
      return res.status(400).json({
        message: `Cannot change application status from ${application.status} to ${status}.`,
      });
    }

    application.status = status;
    await application.save();

    const updatedApplication = await Application.findById(applicationId)
      .populate("jobId", "title company location minSalary maxSalary")
      .populate("workerId", "name email gmail phone skills location");

    return res.json({
      message: "Application status updated successfully.",
      application: updatedApplication,
    });
  } catch (error) {
    console.error("Update application status error:", error);

    return res.status(500).json({
      message: "Failed to update application status.",
    });
  }
});

module.exports = router;
