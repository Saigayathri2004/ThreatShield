const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { analyzeThreat } = require("./ai.service");

require("dotenv").config();

const app = express();
const port = parseInt(process.env.PORT || "5000", 10);

app.use(cors());
app.use(express.json());

// Set up multer for handling file uploads (screenshots)
const upload = multer({ storage: multer.memoryStorage() });

// In-memory storage for reports (Until Firebase is added)
const memoryReports = [
  {
    id: 1024,
    user: "Safeer",
    type: "Phishing",
    date: new Date().toISOString(),
    status: "Pending",
    description: "Bank verification email",
  },
];

// Basic health check endpoint
app.get("/", (req, res) => {
  res.send("ThreatShield Backend API is running.");
});

// Main analysis endpoint
app.post("/api/analyze", upload.single("screenshot"), async (req, res) => {
  try {
    const { description, suspiciousLink, phoneNumber, emailContent } = req.body;
    let screenshotBuffer = null;
    let screenshotMimeType = null;

    if (req.file) {
      screenshotBuffer = req.file.buffer;
      screenshotMimeType = req.file.mimetype;
    }

    const analysisResult = await analyzeThreat({
      description,
      suspiciousLink,
      phoneNumber,
      emailContent,
      screenshotBuffer,
      screenshotMimeType,
    });

    res.json(analysisResult);
  } catch (error) {
    console.error("Error during analysis:", error);
    res
      .status(500)
      .json({ error: "Failed to analyze the threat. Please try again later." });
  }
});

// Endpoint for submitting a report to officials
app.post("/api/report", async (req, res) => {
  try {
    const reportData = req.body;
    // Here we would typically save to Firebase
    console.log("New report from user:", reportData);

    const newReport = {
      id: Date.now(),
      user: reportData.user || "Anonymous",
      type: reportData.threat?.threatDetected || "Unknown Threat",
      date: new Date().toISOString(),
      status: "Pending",
      description:
        reportData.context?.text ||
        reportData.context?.link ||
        reportData.context?.phone ||
        "Analyzed Attachment",
    };

    memoryReports.unshift(newReport);

    res.status(201).json({
      success: true,
      message: "Report submitted successfully.",
      reportId: newReport.id,
    });
  } catch (error) {
    console.error("Error submitting report:", error);
    res.status(500).json({ error: "Failed to submit report." });
  }
});

// Fetch reports endpoint (for the dashboard)
app.get("/api/reports", async (req, res) => {
  try {
    res.json({ reports: memoryReports });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch reports." });
  }
});

const server = app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${port} is already in use. Please close any other running servers.`,
    );
    process.exit(1);
  } else {
    console.error("Server error:", error);
  }
});
