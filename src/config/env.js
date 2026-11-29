const path = require("path");
const dotenv = require("dotenv");

const appEnv = process.env.APP_ENV || "development";
const envFile = appEnv === "production" ? ".env.production" : ".env.development";
dotenv.config({ path: path.resolve(process.cwd(), envFile) });

module.exports = {
  appEnv,
  port: Number(process.env.PORT || 3000),
  dataFile: path.resolve(process.env.DATA_FILE || "./data/influencers.json"),
  uploadDir: path.resolve(process.env.UPLOAD_DIR || "./storage/uploads"),
  publicBaseUrl: (process.env.PUBLIC_BASE_URL || "").replace(/\/$/, ""),
  storageDriver: process.env.STORAGE_DRIVER || "local",
  devShopDomain: process.env.DEV_SHOP_DOMAIN || "local-demo.myshopify.com",
  corsOrigins: (process.env.CORS_ORIGINS || "")
    .split(",").map((value) => value.trim()).filter(Boolean),
  maxImageSizeMb: Number(process.env.MAX_IMAGE_SIZE_MB || 5)
};
