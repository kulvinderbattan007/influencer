const fs = require("fs/promises");
const service = require("./influencer.service");
const localStorage = require("../../storage/local.storage");
const config = require("../../config/env");

function currentShop(req) {
  // Local single-shop shortcut only. Replace with verified Shopify identity later.
  return config.devShopDomain;
}

function isValidInstagramUrl(value) {
  try {
    const url = new URL(value);
    return ["instagram.com", "www.instagram.com"].includes(url.hostname);
  } catch {
    return false;
  }
}

exports.list = async (req, res, next) => {
  try {
    res.json({ success: true, data: await service.list(currentShop(req)) });
  } catch (error) { next(error); }
};

exports.publicList = async (req, res, next) => {
  try {
    res.json({ success: true, data: await service.listPublished(currentShop(req)) });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  let imageKey = null;

  try {
    const { name, email, instagramUrl, bio = "" } = req.body;

    if (!name?.trim() || !email?.trim() || !instagramUrl?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, email and Instagram URL are required"
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: "Enter a valid email address" });
    }

    if (!isValidInstagramUrl(instagramUrl)) {
      return res.status(400).json({ success: false, message: "Enter a valid Instagram URL" });
    }

    if (req.file) {
      const saved = await localStorage.saveImage(req.file, config.uploadDir);
      imageKey = saved.storageKey;
    }

    const record = await service.create(currentShop(req), {
      name, email, instagramUrl, bio
    }, imageKey);

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: record
    });
  } catch (error) {
    if (req.file && !imageKey) await fs.unlink(req.file.path).catch(() => {});
    next(error);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const record = await service.updateStatus(req.params.id, currentShop(req), req.body.status);
    if (!record) return res.status(404).json({ success: false, message: "Influencer not found" });
    res.json({ success: true, message: "Application status updated", data: record });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateDisplay = async (req, res, next) => {
  try {
    const record = await service.updateDisplay(
      req.params.id,
      currentShop(req),
      req.body.displayOnStorefront
    );
    if (!record) return res.status(404).json({ success: false, message: "Influencer not found" });
    res.json({ success: true, message: "Storefront visibility updated", data: record });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.remove = async (req, res, next) => {
  try {
    const record = await service.remove(req.params.id, currentShop(req));
    if (!record) return res.status(404).json({ success: false, message: "Influencer not found" });
    res.json({ success: true, message: "Influencer deleted" });
  } catch (error) { next(error); }
};
