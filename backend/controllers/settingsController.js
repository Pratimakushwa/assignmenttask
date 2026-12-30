
const ViewerSettings = require("../models/ViewerSettings");

const saveSettings = async (req, res) => {
  try {
    const { backgroundColor, wireframe } = req.body || {};

    if (
      typeof backgroundColor !== "string" ||
      !/^#[0-9a-fA-F]{6}$/.test(backgroundColor) ||
      typeof wireframe !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid viewer settings",
      });
    }

    const settings = await ViewerSettings.create({
      backgroundColor,
      wireframe,
    });

    res.status(201).json({
      success: true,
      message: "Viewer settings saved successfully",
      settings,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to save viewer settings",
    });
  }
};

const getSettings = async (req, res) => {
  try {
    const settings = await ViewerSettings.find()
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      settings,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch viewer settings",
    });
  }
};

module.exports = {
  saveSettings,
  getSettings,
};
