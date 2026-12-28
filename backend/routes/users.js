
const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const { Readable } = require("stream");

const router = express.Router();
const User = require("../models/User");
const cloudinary = require("../config/cloudinary");
const bcrypt = require("bcryptjs");
const PhoneVerification = require("../models/PhoneVerification");

const {
  requireAuth,
  requireAdmin,
  enforceOwnership,
} = require("../middleware/auth");

// Image upload configuration
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  },
});

// Upload image to Cloudinary
const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "workflex/workplace",
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    Readable.from(file.buffer).pipe(stream);
  });
};

// Get all users (Admin only)
router.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const users = await User.find()
      .select("name role email gmail phone location companyType verificationStatus createdAt")
      .sort({ createdAt: -1 });

    res.json({ users });
  } catch (error) {
    console.error("Get all users error:", error);
    res.status(500).json({ message: "Failed to fetch users." });
  }
});

// Admin approves or rejects user verification
router.patch("/:id/verification", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user ID." });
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
      return res.status(404).json({ message: "User not found." });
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

// Change logged-in user's password
router.put("/change-password", requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Please enter your current and new passwords.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must contain at least 8 characters.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatches) {
      return res.status(400).json({
        message: "Your current password is incorrect.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: "New password must be different from the current password.",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({
      message: "Failed to change password.",
    });
  }
});

// Update logged-in worker profile
router.put("/worker-profile", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const role = String(user.role || "").toLowerCase();

    if (role !== "worker" && role !== "seeker") {
      return res.status(403).json({
        message: "Only worker accounts can update this profile.",
      });
    }

    const { name, phone, location, skills, gmail } = req.body;
    if (gmail !== undefined) {
  if (typeof gmail !== "string") {
    return res.status(400).json({
      message: "Please enter a valid Gmail address.",
    });
  }

  const normalizedGmail = gmail.trim().toLowerCase();

  if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(normalizedGmail)) {
    return res.status(400).json({
      message: "Please enter a valid Gmail address.",
    });
  }

  const existingGmail = await User.findOne({
    _id: { $ne: user._id },
    $or: [
      { gmail: normalizedGmail },
      { email: normalizedGmail },
    ],
  });

  if (existingGmail) {
    return res.status(409).json({
      message: "This Gmail address is already registered.",
    });
  }

  user.gmail = normalizedGmail;
  user.email = normalizedGmail;
}

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Please enter a valid name.",
        });
      }
      user.name = name.trim();
    }

let phoneChanged = false;
let normalizedPhone = user.phone;

if (phone !== undefined) {
  if (typeof phone !== "string") {
    return res.status(400).json({
      message: "Please enter a valid phone number.",
    });
  }

  normalizedPhone = phone.replace(/\D/g, "").slice(-10);

  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    return res.status(400).json({
      message: "Enter a valid 10-digit Indian mobile number.",
    });
  }

  const currentPhone = String(user.phone || "")
    .replace(/\D/g, "")
    .slice(-10);

  phoneChanged = normalizedPhone !== currentPhone;

  if (phoneChanged) {
    const existingPhone = await User.findOne({
      _id: { $ne: user._id },
      phone: normalizedPhone,
    });

    if (existingPhone) {
      return res.status(409).json({
        message: "This phone number is already registered.",
      });
    }

    const verification = await PhoneVerification.findOne({
      phone: normalizedPhone,
      verified: true,
    });

    if (!verification) {
      return res.status(400).json({
        message: "Please verify your new phone number using OTP first.",
        phoneVerificationRequired: true,
      });
    }

    user.phone = normalizedPhone;
    user.phoneVerified = true;
  }
}

    if (location !== undefined) {
      user.location = String(location).trim();
    }

    if (skills !== undefined) {
      if (!Array.isArray(skills) || !skills.every(
        (skill) => typeof skill === "string"
      )) {
        return res.status(400).json({
          message: "Skills must be provided as a list.",
        });
      }

      user.skills = [
        ...new Set(
          skills.map((skill) => skill.trim()).filter(Boolean)
        ),
      ];
    }

    await user.save();
    if (phoneChanged) {
  await PhoneVerification.deleteOne({
    phone: normalizedPhone,
    verified: true,
  });
}

    res.json({
      message: "Worker profile updated successfully.",
      user: {
        _id: user._id,
        name: user.name,
        role: user.role,
        email: user.email,
        gmail: user.gmail,
        phone: user.phone,
        location: user.location,
        skills: user.skills,
        phoneVerified: user.phoneVerified,
      },
    });
  } catch (error) {
    console.error("Worker profile update error:", error);
    res.status(500).json({
      message: "Failed to update worker profile.",
    });
  }
});


// Get user details by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user ID." });
    }

  const user = await User.findById(id).select(
  "name role email gmail phone skills location companyType companyPhoto workplacePhotos verificationStatus createdAt"
);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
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
      return res.status(400).json({ message: "Invalid user ID." });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { location },
      { new: true, runValidators: true }
    ).select("name role email gmail location");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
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

// Upload workplace photo
router.post(
  "/:id/workplace-photos",
  requireAuth,
  enforceOwnership,
  upload.single("photo"),
  async (req, res) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: "Invalid user ID." });
      }

      if (!req.file) {
        return res.status(400).json({ message: "Please select a photo." });
      }

      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({ message: "User not found." });
      }

      const result = await uploadToCloudinary(req.file);

      user.workplacePhotos.push({
        url: result.secure_url,
        publicId: result.public_id,
      });

      await user.save();

      res.status(201).json({
        message: "Workplace photo uploaded successfully.",
        workplacePhotos: user.workplacePhotos,
      });
    } catch (error) {
      console.error("Workplace photo upload error:", error);
      res.status(500).json({
        message: "Failed to upload workplace photo.",
      });
    }
  }
);
router.post(
  "/:id/profile-photo",
  requireAuth,
  enforceOwnership,
  upload.single("photo"),
  async (req, res) => {
    try {
      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({ message: "User not found." });
      }

      if (!req.file) {
        return res.status(400).json({ message: "Please select a photo." });
      }

      const result = await uploadToCloudinary(req.file);

      user.profilePhoto = {
        url: result.secure_url,
        publicId: result.public_id,
      };

      await user.save();

      res.status(200).json({
        message: "Profile photo uploaded successfully.",
        profilePhoto: user.profilePhoto,
      });
    } catch (error) {
      console.error("Profile photo upload error:", error);
      res.status(500).json({ message: "Failed to upload profile photo." });
    }
  }
);

// Delete workplace photo
router.delete(
  "/:id/workplace-photos/:photoId",
  requireAuth,
  enforceOwnership,
  async (req, res) => {
    try {
      const { id, photoId } = req.params;

      if (
        !mongoose.Types.ObjectId.isValid(id) ||
        !mongoose.Types.ObjectId.isValid(photoId)
      ) {
        return res.status(400).json({ message: "Invalid ID." });
      }

      const user = await User.findById(id);

      if (!user) {
        return res.status(404).json({ message: "User not found." });
      }

      const photo = user.workplacePhotos.id(photoId);

      if (!photo) {
        return res.status(404).json({ message: "Photo not found." });
      }

      await cloudinary.uploader.destroy(photo.publicId);

      photo.deleteOne();
      await user.save();

      res.json({
        message: "Workplace photo deleted successfully.",
        workplacePhotos: user.workplacePhotos,
      });
    } catch (error) {
      console.error("Workplace photo deletion error:", error);
      res.status(500).json({
        message: "Failed to delete workplace photo.",
      });
    }
  }
);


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
    const phoneDigits = normalizedPhone.replace(/\D/g, "").slice(-10);

    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      return res.status(400).json({
        message: "Enter a valid 10-digit Indian mobile number.",
      });
    }

    const phoneChanged =
      phoneDigits !== String(user.phone || "").replace(/\D/g, "").slice(-10);

    // Require OTP verification only when the phone number changes.
    if (phoneChanged) {
      const existingPhone = await User.findOne({
        _id: { $ne: user._id },
        phone: normalizedPhone,
      });

      if (existingPhone) {
        return res.status(409).json({
          message: "This phone number is already registered.",
        });
      }

      const verification = await PhoneVerification.findOne({
        phone: phoneDigits,
        verified: true,
      });

      if (!verification) {
        return res.status(400).json({
          message: "Please verify your new phone number using OTP first.",
          phoneVerificationRequired: true,
        });
      }
    }

    user.name = name.trim();
    user.email = normalizedEmail;
    user.gmail = normalizedEmail;

    if (phoneChanged) {
      user.phone = normalizedPhone;
      user.phoneVerified = true;
      user.phoneOtpHash = null;
      user.phoneOtpExpiresAt = null;
    }

    if (companyType !== undefined) {
      user.companyType = String(companyType).trim();
    }

    if (location !== undefined) {
      user.location = String(location).trim();
    }

    await user.save();

    // Consume the OTP verification after successfully saving the profile.
    if (phoneChanged) {
      await PhoneVerification.deleteOne({
        phone: phoneDigits,
        verified: true,
      });
    }

    return res.json({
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
    return res.status(500).json({
      message: "Failed to update company profile.",
    });
  }
});

// Upload company profile photo
router.post(
  "/:id/company-photo",
  requireAuth,
  enforceOwnership,
  upload.single("photo"),
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid user ID." });
      }

      if (!req.file) {
        return res.status(400).json({
          message: "Please select a company photo.",
        });
      }

      const user = await User.findById(id);

      if (!user) {
        return res.status(404).json({ message: "User not found." });
      }

      const role = String(user.role || "").toLowerCase();

      if (role !== "company" && role !== "employer") {
        return res.status(403).json({
          message: "Only company accounts can upload a company photo.",
        });
      }

      const result = await uploadToCloudinary(req.file);

      user.companyPhoto = {
        url: result.secure_url,
        publicId: result.public_id,
      };

      await user.save();

      return res.status(200).json({
        message: "Company photo uploaded successfully.",
        companyPhoto: user.companyPhoto,
      });
    } catch (error) {
      console.error("Company photo upload error:", error);

      return res.status(500).json({
        message: "Failed to upload company photo.",
      });
    }
  }
);


module.exports = router;
