const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

// Import Routes
const authRoutes = require("./routes/authRoutes");
const queueRoutes = require("./routes/queueRoutes");

dotenv.config();

const app = express();
const queueManagementRoutes = require("./routes/queueManagementRoutes");
const healthTipRoutes = require("./routes/healthTipRoutes");

// Middleware
app.use(cors());
app.use(express.json());

// Home Route
app.get("/", (req, res) => {
  res.send("Clinic Queue API is Running Successfully!");
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/queues", queueRoutes);
app.use("/api/queue-management", queueManagementRoutes);
app.use("/api/health-tips", healthTipRoutes);

// Start Server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
