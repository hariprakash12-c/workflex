
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    role: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
    },

    gmail: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    skills: {
      type: [String],
      default: [],
    },

    location: {
      type: String,
      default: "",
      trim: true,
    },
    workplacePhotos: {
  type: [
    {
      url: {
        type: String,
        required: true,
      },
      publicId: {
        type: String,
        required: true,
      },
      uploadedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  default: [],
},
companyPhoto: {
  url: {
    type: String,
    default: "",
  },
  publicId: {
    type: String,
    default: "",
  },
},
profilePhoto: {
  url: {
    type: String,
    default: "",
  },
  publicId: {
    type: String,
    default: "",
  },
},

    companyType: {
      type: String,
      default: "",
      trim: true,
    },

    resetOtpHash: {
      type: String,
      default: null,
    },

    resetOtpExpiresAt: {
      type: Date,
      default: null,
    },
    phoneOtpHash: {
      type: String,
      default: null,
    },
    phoneOtpExpiresAt: {
      type: Date,
      default: null,
    },
    phoneVerified: {
      type: Boolean,
      default: false,
    },
    verificationStatus: {
  type: String,
  enum: ["pending", "verified", "rejected"],
  default: "pending",
},
  },
  {
    timestamps: true,
  }
);

// Keep email and Gmail fields synchronized.
userSchema.pre("validate", function () {
  const normalizedEmail = (this.gmail || this.email || "")
    .trim()
    .toLowerCase();

  this.gmail = normalizedEmail || undefined;
  this.email = normalizedEmail || undefined;
});
module.exports = mongoose.model("User", userSchema);
