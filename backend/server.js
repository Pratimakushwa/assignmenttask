
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");
const viewerRoutes = require("./routes/viewerRoutes");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

app.use(express.json());

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    setHeaders: (res, filePath) => {
      res.setHeader("X-Content-Type-Options", "nosniff");

      if (filePath.endsWith(".glb")) {
        res.setHeader(
          "Content-Type",
          "model/gltf-binary"
        );
      }

      if (filePath.endsWith(".gltf")) {
        res.setHeader(
          "Content-Type",
          "model/gltf+json"
        );
      }
    },
  })
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FormSpace API is running",
  });
});

app.use("/api", viewerRoutes);

app.use((err, req, res, next) => {
  res.status(err.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({
    success: false,
    message: err.message || "Request failed",
  });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(
      `Server running on http://localhost:${PORT}`
    );
  });
});
