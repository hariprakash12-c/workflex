
const express = require("express");
const User = require("../models/User");
const Job = require("../models/Job");
const MatchResult = require("../models/MatchResult");

const router = express.Router();

// Calculate AI-based job matches for a worker
router.get("/worker/:workerId", async (req, res) => {
  try {
    const worker = await User.findById(req.params.workerId);

    const workerRole = String(worker?.role || "").toLowerCase();
    if (!worker || !["worker", "seeker"].includes(workerRole)) {
      return res.status(404).json({
        message: "Worker not found.",
      });
    }

    const jobs = await Job.find({
      status: { $in: ["Active", "open"] },
    }).sort({ createdAt: -1 });

    const workerSkills = Array.isArray(worker.skills)
      ? worker.skills
          .filter(Boolean)
          .map((skill) => String(skill).toLowerCase().trim())
      : [];

    const workerLocation = String(worker.location || "")
      .toLowerCase()
      .trim();

    const results = [];

    for (const job of jobs) {
      const requiredSkills = Array.isArray(job.skills)
        ? job.skills
            .filter(Boolean)
            .map((skill) => String(skill).toLowerCase().trim())
        : [];

      const matchedSkills = requiredSkills.filter((skill) =>
        workerSkills.includes(skill)
      );

      const missingSkills = requiredSkills.filter(
        (skill) => !workerSkills.includes(skill)
      );

      const skillScore =
        requiredSkills.length > 0
          ? (matchedSkills.length / requiredSkills.length) * 70
          : 70;

      const jobLocation = String(job.location || "")
        .toLowerCase()
        .trim();

      const locationScore =
        workerLocation &&
        jobLocation &&
        workerLocation === jobLocation
          ? 20
          : 0;

      const score = Math.min(
        100,
        Math.round(skillScore + locationScore + 10)
      );

      const explanation =
        `Matched ${matchedSkills.length} of ${requiredSkills.length} required skills. ` +
        (locationScore > 0
          ? "Your location matches this job."
          : "Location match is not confirmed.");

      const match = await MatchResult.findOneAndUpdate(
        {
          workerId: worker._id,
          jobId: job._id,
        },
        {
          $set: {
            score,
            matchedSkills,
            missingSkills,
            explanation,
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );

      results.push({
        job,
        match,
      });
    }

    results.sort(
      (a, b) => (b.match?.score || 0) - (a.match?.score || 0)
    );

    return res.json(results);
  } catch (error) {
    console.error("Job matching error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid worker ID.",
      });
    }

    return res.status(500).json({
      message: "Failed to calculate job matches.",
    });
  }
});

module.exports = router;
