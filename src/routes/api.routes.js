const express = require("express");
const router = express.Router();
router.use("/influencers", require("../modules/influencers/influencer.routes"));
router.get("/health", (req, res) => {
  res.json({ success: true, message: "API is running", storage: "json-file" });
});
module.exports = router;
