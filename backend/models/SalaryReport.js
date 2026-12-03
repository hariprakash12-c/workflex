
const mongoose = require("mongoose");

const salaryReportSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    workerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    employerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    promisedSalary: {
      type: Number,
      required: true,
      min: 0,
    },

    actualSalary: {
      type: Number,
      required: true,
      min: 0,
    },

    details: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },

    status: {
      type: String,
      enum: ["Pending", "Reviewed", "Resolved"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

salaryReportSchema.index({ workerId: 1, createdAt: -1 });
salaryReportSchema.index({ employerId: 1, status: 1 });

module.exports = mongoose.model("SalaryReport", salaryReportSchema);
