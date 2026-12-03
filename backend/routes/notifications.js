
const express = require("express");
const router = express.Router();

const Notification = require("../models/Notification");
const { requireAuth } = require("../middleware/auth");

// Protect all notification routes
router.use(requireAuth);

// Get logged-in user's notifications
router.get("/", async (req, res) => {
  try {
    const notifications = await Notification.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to load notifications.",
    });
  }
});

// Create notification for logged-in user
router.post("/", async (req, res) => {
  try {
    const { message, type } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Notification message is required.",
      });
    }

    const notification = await Notification.create({
      userId: req.user._id,
      message: message.trim(),
      type: type || "info",
    });

    res.status(201).json({
      success: true,
      notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create notification.",
    });
  }
});

// Mark one notification as read
router.patch("/:id/read", async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id,
      },
      { read: true },
      { returnDocument: "after" }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    res.json({ success: true, notification });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update notification.",
    });
  }
});

// Mark all as read
router.patch("/read-all", async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, read: false },
      { read: true }
    );

    res.json({
      success: true,
      message: "All notifications marked as read.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update notifications.",
    });
  }
});
// Clear all notifications
router.delete("/clear", async (req, res) => {
  try {
    await Notification.deleteMany({
      userId: req.user._id,
    });

    res.json({
      success: true,
      message: "Notifications cleared.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to clear notifications.",
    });
  }
});

// Delete one notification
router.delete("/:id", async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete notification.",
    });
  }
});



module.exports = router;
