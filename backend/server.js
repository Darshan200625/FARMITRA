
const express = require("express");
const cors = require("cors");
const path = require("path");

require("dotenv").config();

console.log("========================================");
console.log("FARMITRA SERVER FILE:", __filename);
console.log("FARMITRA WORKING DIRECTORY:", process.cwd());
console.log("========================================");

const connectDB = require("./config/db");

// Routes
const authRoutes = require("./routes/authRoutes");
const testRoutes = require("./routes/testRoutes");
const farmRoutes = require("./routes/farmRoutes");
const cropRoutes = require("./routes/cropRoutes");
const irrigationRoutes = require("./routes/irrigationRoutes");
const diseaseRoutes = require("./routes/diseaseRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const chatRoutes = require("./routes/chatRoutes");
const weatherRoutes = require("./routes/weatherRoutes");
const fertilizerRoutes = require("./routes/fertilizerRoutes");
const marketRoutes = require("./routes/marketRoutes");

const app = express();

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://farmitra-3rh2.vercel.app",
  "https://farmitra-3rh2-amber.vercel.app",
  "https://farmitra-3rh2-d7vs994wy-darshan200625.vercel.app"
];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests without an Origin header
    if (!origin) {
      return callback(null, true);
    }

    // Allow exact approved origins
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Allow deployment URLs belonging to this Vercel project
    const isFarmitraVercelDeployment =
      /^https:\/\/farmitra-3rh2(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin);

    if (isFarmitraVercelDeployment) {
      return callback(null, true);
    }

    console.log("CORS blocked origin:", origin);
    return callback(new Error("Origin not allowed by CORS"));
  },

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==========================================
// DATABASE CONNECTION
// ==========================================

connectDB();

// ==========================================
// STATIC UPLOADS
// ==========================================

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// ==========================================
// HOME AND HEALTH CHECK
// ==========================================

app.get("/", (req, res) => {
  res.send("FARMITRA Backend is Running!");
});

app.get("/hello", (req, res) => {
  res.json({
    success: true,
    message: "Hello FARMITRA",
    status: "running"
  });
});

// ==========================================
// API ROUTES
// ==========================================

app.use("/api/auth", authRoutes);
app.use("/api/test", testRoutes);
app.use("/api/farms", farmRoutes);
app.use("/api/crop", cropRoutes);
app.use("/api/crop-ai", cropRoutes);
app.use("/api/irrigation", irrigationRoutes);
app.use("/api/disease", diseaseRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/fertilizer", fertilizerRoutes);
app.use("/api/market", marketRoutes);

// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route Not Found",
    requestedURL: req.originalUrl
  });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
  console.error("FARMITRA SERVER ERROR:", err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error"
  });
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`FARMITRA Backend running on port ${PORT}`);
});
