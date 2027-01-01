
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
  res.json({
    app: "VELTRIX",
    status: "online",
    version: "2.0",
    instagram: "enabled"
  });
});

// General URL validation
app.post("/api/analyze", (req, res) => {
  const { url } = req.body;

  try {
    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "URL required"
      });
    }

    const parsed = new URL(url);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error("Invalid protocol");
    }

    res.json({
      success: true,
      platform: parsed.hostname,
      message: "URL validated",
      downloadReady: false
    });

  } catch {
    res.status(400).json({
      success: false,
      message: "Invalid URL"
    });
  }
});

// Instagram public content preview
app.post("/api/instagram/preview", async (req, res) => {
  const { url } = req.body;

  try {
    if (!url || typeof url !== "string" || url.length > 2048) {
      return res.status(400).json({
        success: false,
        message: "Valid Instagram URL required"
      });
    }

    const parsed = new URL(url);

    const allowedHosts = [
      "instagram.com",
      "www.instagram.com"
    ];

    if (
      !allowedHosts.includes(parsed.hostname.toLowerCase()) ||
      !["/p/", "/reel/", "/tv/"].some(path =>
        parsed.pathname.startsWith(path)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Unsupported Instagram URL"
      });
    }

    // Remove unnecessary tracking parameters
    const cleanUrl =
      "https://www.instagram.com" +
      parsed.pathname;

    const apiUrl = new URL(
      "https://graph.facebook.com/v27.0/instagram_oembed"
    );

    apiUrl.searchParams.set("url", cleanUrl);
    apiUrl.searchParams.set("omitscript", "true");
    apiUrl.searchParams.set("maxwidth", "658");

    const response = await fetch(apiUrl);

    const data = await response.json();

    if (!response.ok || !data.html) {
      return res.status(422).json({
        success: false,
        message: "Instagram content unavailable",
        details: data.error?.message || "Private, removed or unsupported content"
      });
    }

    res.json({
      success: true,
      platform: "Instagram",
      type: data.type,
      provider: data.provider_name,
      width: data.width,
      html: data.html,
      originalUrl: cleanUrl,
      downloadReady: false,
      message: "Instagram public content found"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Instagram preview failed",
      details: error.message
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("VELTRIX Backend Running");
});
