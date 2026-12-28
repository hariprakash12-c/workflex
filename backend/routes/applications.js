
const express = require("express");
const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/Job");
const Notification = require("../models/Notification");
const {
  requireAuth,
  enforceOwnership,
} = require("../middleware/auth");


const router = express.Router();
router.use(requireAuth, enforceOwnership);

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Apply for a job
router.post("/", async (req, res) => {
  try {
    const { jobId, workerId, message = "" } = req.body;

    if (!isValidId(jobId) || !isValidId(workerId)) {
      return res.status(400).json({
        message: "Valid Job ID and Worker ID are required.",
      });
    }

    const job = await Job.findById(jobId);

    if (!job || job.status !== "Active") {
      return res.status(404).json({
        message: "This job is no longer available.",
      });
    }

    const employerId = job.employerId || job.employer;

    if (!employerId) {
      return res.status(400).json({
        message: "Employer information is missing for this job.",
      });
    }

 const application = await Application.create({
  jobId,
  jobTitle: job.title,
  workerId,
  employerId,
  message: String(message).trim(),
  status: "Pending",
});
    // Notify the company about the new application
try {
  await Notification.create({
    userId: employerId,
    message: `A worker has applied for your job: ${job.title}`,
    type: "application",
  });
} catch (notificationError) {
  console.error(
    "Failed to create application notification:",
    notificationError
  );
}

    return res.status(201).json({
      message: "Application submitted successfully.",
      application,
    });
  } catch (error) {
    console.error("Apply for job error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already applied for this job.",
      });
    }

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        message: "Invalid application details.",
      });
    }

    return res.status(500).json({
      message: "Failed to submit application.",
    });
  }
});

// Get all applications for an employer
router.get("/employer/:employerId", async (req, res) => {
  try {
    const { employerId } = req.params;

    if (!isValidId(employerId)) {
      return res.status(400).json({
        message: "Invalid employer ID.",
      });
    }
    const rawApplications = await Application.find({ employerId })
  .select("_id jobId employerId workerId status");




    const applications = await Application.find({ employerId })
      .populate("jobId", "title company location")
    .populate(
  "workerId",
  "name fullName gmail email phone location skills phoneVerified profilePhoto"
)
      .sort({ createdAt: -1 });

    const formattedApplications = applications.map((application) => {
      const item = application.toObject();
      const worker = item.workerId;
      const job = item.jobId;

      return {
        ...item,
       jobTitle: job?.title || item.jobTitle || "Job title unavailable",
        company: job?.company || "",
        workerName:
          worker?.name ||
          worker?.fullName ||
          worker?.gmail ||
          worker?.email ||
          "Worker",
        workerEmail: worker?.gmail || worker?.email || "",
        workerLocation: worker?.location || "",
      };
    });

    return res.json(formattedApplications);
  } catch (error) {
    console.error("Employer applications error:", error);

    return res.status(500).json({
      message: "Could not load employer applications.",
    });
  }
});

// Get applications for a worker
router.get("/worker/:workerId", async (req, res) => {
  try {
    const { workerId } = req.params;

    if (!isValidId(workerId)) {
      return res.status(400).json({
        message: "Invalid worker ID.",
      });
    }

    const applications = await Application.find({ workerId })
      .populate("jobId", "title company location minSalary maxSalary")
      .sort({ createdAt: -1 });

    return res.json(applications);
  } catch (error) {
    console.error("Worker applications error:", error);

    return res.status(500).json({
      message: "Could not load worker applications.",
    });
  }
});

// Get completed job count and completed application IDs for a worker
router.get("/worker/:workerId/completed-count", async (req, res) => {
  try {
    const { workerId } = req.params;

    if (!isValidId(workerId)) {
      return res.status(400).json({
        message: "Invalid worker ID.",
      });
    }

    const completedApplications = await Application.find({
      workerId,
      status: "Completed",
    }).select("_id");

    return res.json({
      completedJobs: completedApplications.length,
      completedApplicationIds: completedApplications.map((item) =>
        String(item._id)
      ),
    });
  } catch (error) {
    console.error("Completed jobs count error:", error);

    return res.status(500).json({
      message: "Could not load completed jobs count.",
    });
  }
});

// Update application status
router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid application ID.",
      });
    }

    if (!["Accepted", "Rejected", "Completed"].includes(status)) {
      return res.status(400).json({
        message: "Invalid application status.",
      });
    }

    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }

    if (
      (status === "Accepted" || status === "Rejected") &&
      application.status !== "Pending"
    ) {
      return res.status(400).json({
        message: "Only Pending applications can be accepted or rejected.",
      });
    }

    if (status === "Completed" && application.status !== "Accepted") {
      return res.status(400).json({
        message: "Only Accepted applications can be marked Completed.",
      });
    }

    application.status = status;
    await application.save();
    // Notify worker about application status update
try {
  await Notification.create({
    userId: application.workerId,
    message: `Your application for ${application.jobTitle} has been ${status.toLowerCase()}.`,
    type: "application",
  });
} catch (notificationError) {
  console.error(
    "Failed to create worker notification:",
    notificationError
  );
}

    return res.json({
      message: "Application status updated successfully.",
      application,
    });
  } catch (error) {
    console.error("Application status update error:", error);

    return res.status(500).json({
      message: "Failed to update application status.",
    });
  }
});

module.exports = router;
