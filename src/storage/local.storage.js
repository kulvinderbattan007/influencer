
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const mimeToExtension = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
};

async function saveImage(file, uploadDir) {
  const extension = mimeToExtension[file.mimetype];

  if (!extension) {
    throw new Error("Only JPG, PNG and WebP images are allowed");
  }

  await fs.mkdir(uploadDir, { recursive: true });

  const filename = `${crypto.randomUUID()}${extension}`;
  const destination = path.join(uploadDir, filename);

  try {
    // Copy image to permanent storage.
    await fs.copyFile(file.path, destination);

    // Remove temporary image after successful copy.
    await fs.unlink(file.path);

    return { storageKey: filename };

  } catch (error) {
    // Remove incomplete destination if copy fails.
    await fs.unlink(destination).catch(() => {});

    throw error;
  }
}

async function deleteImage(storageKey, uploadDir) {
  if (!storageKey || path.basename(storageKey) !== storageKey) return;

  await fs.unlink(path.join(uploadDir, storageKey)).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
}

function getPublicUrl(storageKey, publicBaseUrl) {
  return `${publicBaseUrl}/uploads/${encodeURIComponent(storageKey)}`;
}

module.exports = {
  saveImage,
  deleteImage,
  getPublicUrl
};
