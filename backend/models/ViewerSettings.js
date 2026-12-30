
const mongoose = require("mongoose");

const viewerSettingsSchema = new mongoose.Schema(
  {
    backgroundColor: {
      type: String,
      required: true,
      match: /^#[0-9a-fA-F]{6}$/,
    },

    wireframe: {
      type: Boolean,
      default: false,
    },

    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "ViewerSettings",
  viewerSettingsSchema
);
