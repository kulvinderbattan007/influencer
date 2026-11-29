const express = require("express");
const multer = require("multer");
const os = require("os");
const path = require("path");
const fs = require("fs");
const controller = require("./influencer.controller");
const config = require("../../config/env");

const router = express.Router();
const tempDir = path.join(os.tmpdir(), "influencer-management-temp");
fs.mkdirSync(tempDir, { recursive: true });

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const upload = multer({
  dest: tempDir,
  limits: { fileSize: config.maxImageSizeMb * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    if (!allowedTypes.includes(file.mimetype)) {
      return callback(new Error("Only JPG, PNG and WebP images are allowed"));
    }
    callback(null, true);
  }
});

router.get("/", controller.list);
router.get("/public", controller.publicList);
router.post("/", upload.single("image"), controller.create);
router.patch("/:id/status", controller.updateStatus);
router.patch("/:id/display", controller.updateDisplay);
router.delete("/:id", controller.remove);

module.exports = router;
