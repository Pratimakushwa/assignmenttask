
const express = require("express");

const {
  upload,
  uploadModel,
} = require("../controllers/modelController");

const {
  saveSettings,
  getSettings,
} = require("../controllers/settingsController");

const router = express.Router();

router.post(
  "/upload",
  upload.single("model"),
  uploadModel
);

router.post("/settings", saveSettings);

router.get("/settings", getSettings);

module.exports = router;
