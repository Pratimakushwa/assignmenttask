
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

const uploadDir = path.join(__dirname, "../uploads");

fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    if (![".glb", ".gltf"].includes(extension)) {
      return callback(
        new Error("Only GLB and GLTF files are allowed")
      );
    }

    callback(null, true);
  },
});

const uploadModel = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a 3D model",
      });
    }

    const extension = path
      .extname(req.file.originalname)
      .toLowerCase();

    const buffer = req.file.buffer;

    // Basic file format validation
    if (extension === ".glb") {
      if (
        buffer.length < 12 ||
        buffer.toString("ascii", 0, 4) !== "glTF" ||
        buffer.readUInt32LE(4) !== 2 ||
        buffer.readUInt32LE(8) !== buffer.length
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid GLB file",
        });
      }
    }

    if (extension === ".gltf") {
      try {
        const data = JSON.parse(buffer.toString("utf8"));

        if (data.asset?.version !== "2.0") {
          throw new Error("Invalid version");
        }

        const resources = [
          ...(data.buffers || []),
          ...(data.images || []),
        ];

        if (
          resources.some(
            (resource) =>
              resource.uri &&
              !resource.uri.startsWith("data:")
          )
        ) {
          return res.status(400).json({
            success: false,
            message:
              "Please upload a self-contained GLTF or GLB file",
          });
        }
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid GLTF file",
        });
      }
    }

    const filename = `${randomUUID()}${extension}`;

    await fs.promises.writeFile(
      path.join(uploadDir, filename),
      buffer
    );

    const baseUrl =
      process.env.PUBLIC_BASE_URL ||
      `http://localhost:${process.env.PORT || 5000}`;

    const fileUrl =
      `${baseUrl.replace(/\/$/, "")}/uploads/${filename}`;

    res.status(201).json({
      success: true,
      message: "3D model uploaded successfully",
      filename,
      originalName: req.file.originalname,
      size: req.file.size,
      fileUrl,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Model upload failed",
    });
  }
};

module.exports = {
  upload,
  uploadModel,
};
