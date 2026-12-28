const { signToken } = require("../utils/token");

const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const PhoneVerification = require("../models/PhoneVerification");
const sendSms = require("../utils/sendSms");
const verifySms = sendSms.verifySms;

const router = express.Router();

const normalizeGmail = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const isValidGmail = (gmail) =>
  /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(gmail);

const normalizePhone = (phone) =>
  typeof phone === "string" ? phone.replace(/\D/g, "").slice(-10) : "";

const toE164Phone = (phone) => `+91${normalizePhone(phone)}`;

router.post("/send-phone-otp", async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone);

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        message: "Enter a valid 10-digit Indian mobile number.",
      });
    }

    const smsResult = await sendSms(toE164Phone(phone));

    await PhoneVerification.findOneAndUpdate(
      { phone },
      {
        otpHash: null,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        verificationId: smsResult.verificationId,
        verified: false,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.json({
      message: "Phone verification OTP sent successfully.",
    });
  } catch (error) {
    console.error("Send phone OTP error:", error);

    return res.status(500).json({
      message: "Unable to send phone verification OTP.",
    });
  }
});



router.post("/verify-phone-otp", async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone);
    const otp = String(req.body.otp || "").trim();

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        message: "Enter a valid mobile number.",
      });
    }

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        message: "Enter the valid six-digit OTP.",
      });
    }

    const verification = await PhoneVerification.findOne({ phone });

    if (
      !verification ||
      !verification.verificationId ||
      !verification.expiresAt
    ) {
      return res.status(400).json({
        message: "Invalid or expired OTP. Request a new code.",
      });
    }

    if (verification.expiresAt.getTime() <= Date.now()) {
      verification.verificationId = null;
      verification.expiresAt = null;
      verification.verified = false;
      await verification.save();

      return res.status(400).json({
        message: "OTP has expired. Request a new code.",
      });
    }

    const approved = await verifySms(
      verification.verificationId,
      otp
    );

    if (!approved) {
      return res.status(400).json({
        message: "Incorrect or expired OTP. Please try again.",
      });
    }

    verification.verificationId = null;
    verification.expiresAt = null;
    verification.otpHash = null;
    verification.verified = true;

    await verification.save();

    return res.json({
      message: "Phone number verified successfully.",
      phoneVerified: true,
    });

  } catch (error) {
    console.error("Verify phone OTP error:", error);

    return res.status(500).json({
      message: "Unable to verify phone number.",
    });
  }
});


// Register a new user
router.post("/register", async (req, res) => {
  try {
    const {
      name,
      role,
      gmail,
      phone,
      password,
      location,
      companyType,
      skills,
    } = req.body;

    const normalizedGmail = normalizeGmail(gmail);

    if (
      typeof name !== "string" ||
      !name.trim() ||
      !normalizedGmail ||
      !phone ||
      !password ||
      !role
    ) {
      return res.status(400).json({
        message: "Please fill in all required fields.",
      });
    }

if (!isValidGmail(normalizedGmail)) {
  return res.status(400).json({
    message: "Please use a valid Gmail address.",
  });
}
    if (!["Worker", "Company"].includes(role)) {
      return res.status(400).json({
        message: "Account role must be Worker or Company.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedPhone = normalizePhone(phone);
    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      return res.status(400).json({
        message: "Please provide a valid 10-digit Indian mobile number.",
      });
    }

    const verifiedPhone = await PhoneVerification.findOne({
      phone: normalizedPhone,
      verified: true,
    });

    if (!verifiedPhone) {
      return res.status(403).json({
        message: "Phone verification is required before registration.",
      });
    }

    const existingUser = await User.findOne({
      $or: [
        { gmail: normalizedGmail },
        { email: normalizedGmail },
        { phone: normalizedPhone },
      ],
    });

    if (existingUser) {
      return res.status(409).json({
        message: "This email is already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      role,
      gmail: normalizedGmail,
      email: normalizedGmail,
      phone: normalizedPhone,
      password: hashedPassword,
      location:
        typeof location === "string" ? location.trim() : "",
      companyType:
        typeof companyType === "string" ? companyType.trim() : "",
      skills: Array.isArray(skills)
        ? skills.filter((skill) => typeof skill === "string")
        : [],
      phoneVerified: true,
    });

    return res.status(201).json({
      message: "Registration successful.",
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        role: user.role,
        gmail: user.gmail || user.email,
        email: user.email || user.gmail,
        phone: user.phone,
        phoneVerified: user.phoneVerified === true,
        location: user.location,
        skills: user.skills,
        companyType: user.companyType,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This email is already registered.",
      });
    }

    return res.status(500).json({
      message: "Registration failed. Please try again.",
    });
  }
});

// Log in an existing user
router.post("/login", async (req, res) => {
  try {
    const { gmail, password } = req.body;
    const normalizedGmail = normalizeGmail(gmail);

    if (!normalizedGmail || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

   const isAdminEmail = normalizedGmail === "admin@workflex.com";

if (!isValidGmail(normalizedGmail) && !isAdminEmail) {
  return res.status(400).json({
    message: "Please use a valid Gmail address.",
  });
}

    const user = await User.findOne({
      $or: [
        { gmail: normalizedGmail },
        { email: normalizedGmail },
      ],
    });
    

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );
    

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = signToken(user);

return res.json({
  message: "Login successful.",
  token,
  user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        role: user.role,
        gmail: user.gmail || user.email,
        email: user.email || user.gmail,
        phone: user.phone,
phoneVerified: user.phoneVerified === true,
location: user.location,
        skills: user.skills || [],
        companyType: user.companyType || "",
        companyPhoto: user.companyPhoto || {
  url: "",
  publicId: "",
},
profilePhoto: user.profilePhoto?.url || "",
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed. Please try again.",
    });
  }
});

// Send an OTP to the user's Gmail
router.post("/forgot-password", async (req, res) => {
  try {
    const normalizedGmail = normalizeGmail(req.body.gmail);

    if (!isValidGmail(normalizedGmail)) {
      return res.status(400).json({
        message: "Please enter a valid Gmail address.",
      });
    }

    const user = await User.findOne({
      $or: [
        { gmail: normalizedGmail },
        { email: normalizedGmail },
      ],
    });

    if (!user) {
      return res.status(404).json({
        message: "No account found with this Gmail address.",
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    user.resetOtpHash = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    user.resetOtpExpiresAt = new Date(
      Date.now() + 10 * 60 * 1000
    );

    await user.save();

    try {
      await sendEmail(
        normalizedGmail,
        "WorkFlex Password Reset OTP",
        `Your WorkFlex password reset OTP is ${otp}.\n\nIt expires in 10 minutes. Do not share this code with anyone.`
      );
    } catch (emailError) {
      user.resetOtpHash = null;
      user.resetOtpExpiresAt = null;
      await user.save();

      console.error("OTP email error:", emailError);

      return res.status(500).json({
        message:
          "Unable to send the OTP email. Check your email configuration.",
      });
    }

    return res.json({
      message: "OTP sent successfully to your Gmail address.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      message: "Unable to send OTP. Please try again.",
    });
  }
});

// Verify OTP and reset the password
router.post("/reset-password", async (req, res) => {
  try {
    const { otp, password } = req.body;
    const normalizedGmail = normalizeGmail(req.body.gmail);

    if (!normalizedGmail || !otp || !password) {
      return res.status(400).json({
        message: "Gmail, OTP, and new password are required.",
      });
    }

    if (!isValidGmail(normalizedGmail)) {
      return res.status(400).json({
        message: "Please enter a valid Gmail address.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters.",
      });
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        message: "Enter the valid six-digit OTP.",
      });
    }

    const user = await User.findOne({
      $or: [
        { gmail: normalizedGmail },
        { email: normalizedGmail },
      ],
    });

    if (
      !user ||
      !user.resetOtpHash ||
      !user.resetOtpExpiresAt
    ) {
      return res.status(400).json({
        message: "Invalid or expired OTP. Request a new OTP.",
      });
    }

    if (user.resetOtpExpiresAt.getTime() <= Date.now()) {
      user.resetOtpHash = null;
      user.resetOtpExpiresAt = null;
      await user.save();

      return res.status(400).json({
        message: "OTP has expired. Request a new OTP.",
      });
    }

    const submittedOtpHash = crypto
      .createHash("sha256")
      .update(String(otp))
      .digest("hex");

    const submittedBuffer = Buffer.from(submittedOtpHash, "hex");
    const storedBuffer = Buffer.from(user.resetOtpHash, "hex");

    const otpMatches =
      submittedBuffer.length === storedBuffer.length &&
      crypto.timingSafeEqual(submittedBuffer, storedBuffer);

    if (!otpMatches) {
      return res.status(400).json({
        message: "Incorrect OTP. Please try again.",
      });
    }

    user.password = await bcrypt.hash(password, 12);
    user.resetOtpHash = null;
    user.resetOtpExpiresAt = null;

    await user.save();

    return res.json({
      message:
        "Password reset successful. Please log in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      message: "Unable to reset password. Please try again.",
    });
  }
});

module.exports = router;
