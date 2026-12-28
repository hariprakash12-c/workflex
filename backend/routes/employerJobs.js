
const express = require("express");
const mongoose = require("mongoose");
const Job = require("../models/Job");
const Application = require("../models/Application");
const User = require("../models/User");
const Notification = require("../models/Notification");

const router = express.Router();

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST: Create a job
router.post("/", (req, res) => {
  (async () => {
    const {
      title,
      company,
      employerId,
      description,
      location,
      skills,
      minSalary,
      maxSalary,
      workers,
      status,
      category,
    } = req.body;

    if (!title?.trim() || !company?.trim() || !employerId) {
      return res.status(400).json({
        message: "Title, company and employer ID are required.",
      });
    }

    if (!isValidId(employerId)) {
      return res.status(400).json({
        message: "Invalid employer ID.",
      });
    }

    const normalizedMinSalary = Number(minSalary) || 0;
    const normalizedMaxSalary = Number(maxSalary) || 0;
    const normalizedWorkers = Number(workers) || 1;

    if (
      normalizedMinSalary < 0 ||
      normalizedMaxSalary < normalizedMinSalary ||
      !Number.isInteger(normalizedWorkers) ||
      normalizedWorkers < 1
    ) {
      return res.status(400).json({
        message: "Salary range or worker count is invalid.",
      });
    }

    const job = await Job.create({
      title: title.trim(),
      company: company.trim(),
      employerId,
      employer: employerId,
      description: description || "",
      location: location || "",
      skills: Array.isArray(skills) ? skills : [],
      minSalary: normalizedMinSalary,
      maxSalary: normalizedMaxSalary,
      workers: normalizedWorkers,
      status: status || "Active",
      category: category || "",
    });
    // Notify all workers about the new job
const workersList = await User.find({
  role: { $in: ["Worker", "worker", "seeker"] },
}).select("_id");

if (workersList.length > 0) {
  await Notification.insertMany(
    workersList.map((worker) => ({
      userId: worker._id,
      message: `New job available: ${job.title} at ${job.company}`,
      type: "job",
    }))
  );
}

    return res.status(201).json({
      message: "Job posted successfully.",
      job,
    });
  })().catch((error) => {
    console.error("Post job error:", error);
    if (!res.headersSent) {
      res.status(400).json({
        message: error.message || "Failed to post job.",
      });
    }
  });
});

// GET: Get jobs posted by an employer
router.get("/:employerId", async (req, res) => {
  try {
    const { employerId } = req.params;

    if (!isValidId(employerId)) {
      return res.status(400).json({
        message: "Invalid employer ID.",
      });
    }

    const jobs = await Job.find({ employerId }).sort({
      createdAt: -1,
    });

    return res.json(jobs);
  } catch (error) {
    console.error("Get employer jobs error:", error);

    return res.status(500).json({
      message: "Unable to load employer jobs.",
    });
  }
});

// PUT: Update a job
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid job ID.",
      });
    }

    const {
      title,
      company,
      description,
      location,
      skills,
      minSalary,
      maxSalary,
      workers,
      category,
    } = req.body;

    const updateData = {
      title: title?.trim(),
      company: company?.trim(),
      description,
      location,
      skills: Array.isArray(skills) ? skills : [],
      minSalary: Number(minSalary),
      maxSalary: Number(maxSalary),
      workers: Number(workers),
      category,
    };

    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === undefined || Number.isNaN(updateData[key])) {
        delete updateData[key];
      }
    });

    const job = await Job.findOneAndUpdate(
      { _id: id },
      { $set: updateData },
     { returnDocument: "after", runValidators: true }
    );

    if (!job) {
      return res.status(404).json({
        message: "Job not found.",
      });
    }
    // Notify all workers about the updated job
const workersList = await User.find({
  role: { $in: ["Worker", "worker", "seeker"] },
}).select("_id");

if (workersList.length > 0) {
  await Notification.insertMany(
    workersList.map((worker) => ({
      userId: worker._id,
      message: `Job updated: ${job.title} at ${job.company}`,
      type: "job",
    }))
  );
}

    return res.json({
      message: "Job updated successfully.",
      job,
    });
  } catch (error) {
    console.error("Update job error:", error);

    return res.status(400).json({
      message: error.message || "Unable to update job.",
    });
  }
});

// DELETE: Delete a job
router.delete("/delete/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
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

    if (job.status === "Completed") {
      return res.status(400).json({
        message: "Completed jobs cannot be deleted.",
      });
    }

    await Job.findByIdAndDelete(id);

    return res.json({
      message: "Job deleted successfully.",
    });
  } catch (error) {
    console.error("Delete job error:", error);

    return res.status(500).json({
      message: "Unable to delete job.",
    });
  }
});

// PATCH: Mark a job as completed
// PATCH: Mark a job as completed
router.patch("/complete/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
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

    if (job.status === "Completed") {
      return res.status(400).json({
        message: "This job is already completed.",
      });
    }

    const applications = await Application.find({
      jobId: id,
    });

    if (applications.length === 0) {
      return res.status(400).json({
        message: "This job cannot be completed because no workers have applied.",
      });
    }

    const completedApplications = applications.filter(
      (application) => application.status === "Completed"
    );

    if (completedApplications.length === 0) {
      return res.status(400).json({
        message: "At least one worker must complete the job first.",
      });
    }

    const unfinishedApplications = applications.filter(
      (application) =>
        application.status === "Pending" ||
        application.status === "Accepted"
    );

    if (unfinishedApplications.length > 0) {
      return res.status(400).json({
        message: "Resolve all Pending and Accepted applications first.",
      });
    }

    job.status = "Completed";
    await job.save();

    return res.json({
      message: "Job marked as Completed.",
      job,
    });
  } catch (error) {
    console.error("Complete job error:", error);

    return res.status(400).json({
      message: error.message || "Unable to complete job.",
    });
  }
});

module.exports = router;
