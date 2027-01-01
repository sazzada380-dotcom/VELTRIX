
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    app: "VELTRIX",
    status: "online",
    version: "1.0.0"
  });
});

app.post("/api/analyze", (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({
      success: false,
      message: "URL required"
    });
  }

  try {
    const parsed = new URL(url);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error("Invalid URL");
    }

    res.json({
      success: true,
      platform: parsed.hostname,
      message: "URL validated",
      downloadReady: false
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid URL"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("VELTRIX Backend Running");
});
