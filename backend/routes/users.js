
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const User = require("../models/User");
const {
  requireAuth,
  requireAdmin,
  enforceOwnership,
} = require("../middleware/auth");
// Get all users (Admin only)
router.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const users = await User.find()
      .select("name role email gmail phone location companyType verificationStatus createdAt")
      .sort({ createdAt: -1 });

    res.json({
      users,
    });
  } catch (error) {
    console.error("Get all users error:", error);

    res.status(500).json({
      message: "Failed to fetch users.",
    });
  }
});
// Admin approves or rejects user verification
router.patch("/:id/verification", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    if (!["verified", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be verified or rejected.",
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { verificationStatus: status },
      { new: true, runValidators: true }
    ).select("name email gmail role verificationStatus");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json({
      message: `User verification ${status} successfully.`,
      user,
    });
  } catch (error) {
    console.error("Admin verification update error:", error);

    res.status(500).json({
      message: "Failed to update verification status.",
    });
  }
});
// Get user details by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(id).select(
      "name role email gmail phone skills location companyType createdAt"
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json(user);
  } catch (error) {
    console.error("Get user error:", error);

    res.status(500).json({
      message: "Failed to fetch user details.",
    });
  }
});

// Update user's location
router.put("/:id/location", async (req, res) => {
  try {
    const { id } = req.params;
    const location =
      typeof req.body.location === "string"
        ? req.body.location.trim()
        : "";

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { location },
      {
        new: true,
        runValidators: true,
      }
    ).select("name role email gmail location");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json({
      message: "Location updated successfully.",
      location: user.location,
      user,
    });
  } catch (error) {
    console.error("Update location error:", error);

    res.status(500).json({
      message: "Failed to update location.",
    });
  }
});

// Update company profile
router.put("/:id/profile", requireAuth, enforceOwnership, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user ID." });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const role = String(user.role || "").toLowerCase();

    if (role !== "company" && role !== "employer") {
      return res.status(403).json({
        message: "Only company accounts can update company profiles.",
      });
    }

    const { name, email, phone, companyType, location } = req.body;

    if (
      typeof name !== "string" || !name.trim() ||
      typeof email !== "string" || !email.trim() ||
      typeof phone !== "string" || !phone.trim()
    ) {
      return res.status(400).json({
        message: "Company name, email and phone number are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    const phoneChanged = normalizedPhone !== user.phone;

    user.name = name.trim();
    user.email = normalizedEmail;
    user.gmail = normalizedEmail;
    user.phone = normalizedPhone;

    if (companyType !== undefined) {
      user.companyType = String(companyType).trim();
    }

    if (location !== undefined) {
      user.location = String(location).trim();
    }

    if (phoneChanged) {
      user.phoneVerified = false;
      user.phoneOtpHash = null;
      user.phoneOtpExpiresAt = null;
    }

    await user.save();

    res.json({
      message: "Company profile updated successfully.",
      user: {
        _id: user._id,
        name: user.name,
        role: user.role,
        email: user.email,
        gmail: user.gmail,
        phone: user.phone,
        companyType: user.companyType,
        location: user.location,
        phoneVerified: user.phoneVerified,
      },
    });
  } catch (error) {
    console.error("Company profile update error:", error);

    res.status(500).json({
      message: "Failed to update company profile.",
    });
  }
});

module.exports = router;
