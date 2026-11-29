const config = require("./config/env");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const fs = require("fs");
const influencerService = require("./modules/influencers/influencer.service");
const apiRoutes = require("./routes/api.routes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

fs.mkdirSync(config.uploadDir, { recursive: true });
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors({
  origin(origin, callback) {
    if (!origin || config.corsOrigins.length === 0 || config.corsOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error("Origin not allowed"));
  }
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(config.uploadDir, {
  maxAge: config.appEnv === "production" ? "7d" : 0
}));
app.use("/api", apiRoutes);
app.use("/admin", express.static(path.join(__dirname, "../admin")));
app.use("/apply", express.static(path.join(__dirname, "../apply")));

app.get("/", (req, res) => {
  res.json({ success: true, name: "Influencer Management API" });
});

app.use(notFound);
app.use(errorHandler);

influencerService.init().then(() => {
  app.listen(config.port, () => {
    console.log(`Server running at http://localhost:${config.port}`);
    console.log(`Admin: http://localhost:${config.port}/admin`);
    console.log(`Application form: http://localhost:${config.port}/apply`);
  });
}).catch((error) => {
  console.error("Failed to initialize JSON storage:", error);
  process.exit(1);
});
