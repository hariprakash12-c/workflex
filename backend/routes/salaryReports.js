const { requireAuth, requireAdmin } = require("../middleware/auth");
const express = require("express");
const mongoose = require("mongoose");
const SalaryReport = require("../models/SalaryReport");
const Application = require("../models/Application");

const router = express.Router();

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);
// Admin views all salary reports
router.get("/admin/all", requireAuth, requireAdmin, async (req, res) => {
  try {
    const reports = await SalaryReport.find()
      .populate("workerId", "name fullName gmail email")
      .populate("employerId", "name companyName gmail email")
      .populate("jobId", "title")
      .sort({ createdAt: -1 });

    res.json({ reports });
  } catch (error) {
    console.error("Admin salary reports error:", error);

    res.status(500).json({
      message: "Failed to fetch salary reports.",
    });
  }
});

// Worker submits a salary complaint
router.post("/", requireAuth, async (req, res) => {
  try {
   const {
  jobId,
  promisedSalary,
  actualSalary,
  details = "",
} = req.body;

const workerId = req.user._id;

    if (!isValidId(jobId) || !isValidId(workerId)) {
      return res.status(400).json({
        message: "Valid job ID and worker ID are required.",
      });
    }

    const promised = Number(promisedSalary);
    const actual = Number(actualSalary);

    if (
      promisedSalary === undefined ||
      actualSalary === undefined ||
      promisedSalary === "" ||
      actualSalary === ""
    ) {
      return res.status(400).json({
        message: "Please enter both promised and actual salary amounts.",
      });
    }

    if (
      !Number.isFinite(promised) ||
      !Number.isFinite(actual) ||
      promised < 0 ||
      actual < 0
    ) {
      return res.status(400).json({
        message: "Salary amounts must be valid non-negative numbers.",
      });
    }

    if (promised <= actual) {
      return res.status(400).json({
        message: "A complaint can be submitted only when actual salary is less than promised salary.",
      });
    }

    const application = await Application.findOne({
      jobId,
      workerId,
      status: "Completed",
    });

    if (!application) {
      return res.status(403).json({
        message: "You can report salary differences only for completed jobs.",
      });
    }
    const existingReport = await SalaryReport.findOne({
  jobId,
  workerId,
});

if (existingReport) {
  return res.status(409).json({
    message: "You have already submitted a salary report for this job.",
  });
}

    const report = await SalaryReport.create({
      jobId,
      workerId,
      employerId: application.employerId,
      promisedSalary: promised,
      actualSalary: actual,
      details: String(details).trim(),
    });

    return res.status(201).json({
      message: "Salary report submitted successfully.",
      report,
    });
  } catch (error) {
    console.error("Salary report submission error:", error);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid salary report details.",
      });
    }

    return res.status(500).json({
      message: "Failed to submit salary report.",
    });
  }
});

// Worker views their salary reports
router.get("/worker/:workerId", async (req, res) => {
  try {
    const { workerId } = req.params;

    if (!isValidId(workerId)) {
      return res.status(400).json({
        message: "Invalid worker ID.",
      });
    }

    const reports = await SalaryReport.find({ workerId })
      .populate("jobId", "title company")
      .populate("employerId", "name companyName")
      .sort({ createdAt: -1 });

    return res.json(reports);
  } catch (error) {
    console.error("Get worker salary reports error:", error);

    return res.status(500).json({
      message: "Could not load salary reports.",
    });
  }
});

// Company views salary reports submitted against it
router.get("/employer/:employerId", async (req, res) => {
  try {
    const { employerId } = req.params;

    if (!isValidId(employerId)) {
      return res.status(400).json({
        message: "Invalid company ID.",
      });
    }

    const reports = await SalaryReport.find({ employerId })
      .populate("workerId", "name fullName gmail email")
      .populate("jobId", "title")
      .sort({ createdAt: -1 });

    return res.json(reports);
  } catch (error) {
    console.error("Get employer salary reports error:", error);

    return res.status(500).json({
      message: "Could not load company salary reports.",
    });
  }
});

// Company updates a salary report status
router.patch("/:reportId/status", async (req, res) => {
  try {
    const { reportId } = req.params;
    const { status } = req.body;

    if (!isValidId(reportId)) {
      return res.status(400).json({
        message: "Invalid salary report ID.",
      });
    }

    if (!["Reviewed", "Resolved"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Reviewed or Resolved.",
      });
    }

    const report = await SalaryReport.findById(reportId);

    if (!report) {
      return res.status(404).json({
        message: "Salary report not found.",
      });
    }

    if (report.status === "Resolved") {
      return res.status(400).json({
        message: "This salary report is already resolved.",
      });
    }

    report.status = status;
    await report.save();

    return res.json({
      message: "Salary report status updated successfully.",
      report,
    });
  } catch (error) {
    console.error("Update salary report error:", error);

    return res.status(500).json({
      message: "Failed to update salary report.",
    });
  }
});

module.exports = router;
