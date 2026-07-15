import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { INITIAL_STUDIO_STATE } from "./src/data/defaultData";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary if keys are present
const isCloudinaryConfigured = !!(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  console.log("[Cloudinary] Configured successfully.");
} else {
  console.log("[Cloudinary] No credentials found. Falling back to local server storage with range streaming support.");
}

async function uploadToCloudOrLocal(filePath: string, safeFilename: string): Promise<string> {
  if (isCloudinaryConfigured) {
    try {
      console.log(`[Cloudinary] Uploading file ${safeFilename}...`);
      const result = await cloudinary.uploader.upload(filePath, {
        resource_type: "auto",
        folder: "creative_portfolio",
      });
      console.log(`[Cloudinary] Upload success: ${result.secure_url}`);
      
      // Delete temporary local file
      try {
        fs.unlinkSync(filePath);
      } catch (e) {
        console.warn("[Cloudinary] Unlink temp file failed:", e);
      }

      return result.secure_url;
    } catch (err) {
      console.error("[Cloudinary] Error uploading, falling back to local:", err);
    }
  }

  // Local fallback with static endpoint
  return `/uploads/${safeFilename}`;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Ensure uploads directory exists
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const stateFilePath = path.join(uploadsDir, 'studio_state.json');
  if (!fs.existsSync(stateFilePath)) {
    fs.writeFileSync(stateFilePath, JSON.stringify(INITIAL_STUDIO_STATE, null, 2), 'utf-8');
  } else {
    // Migration: ensure the contact email is updated to quintoangulomps@gmail.com if it's the old default
    try {
      const data = fs.readFileSync(stateFilePath, 'utf-8');
      const parsed = JSON.parse(data);
      let modified = false;
      if (parsed && parsed.contact && (parsed.contact.email === "hola@quintoangulo.com" || !parsed.contact.email || parsed.contact.email.trim() === "")) {
        parsed.contact.email = "quintoangulomps@gmail.com";
        modified = true;
      }
      if (parsed && parsed.about && (parsed.about.name === "Sebastián Ortega" || parsed.about.name === "Sebastián")) {
        parsed.about.name = "Camilo Torrijos";
        modified = true;
      }
      if (parsed && parsed.contact && parsed.contact.socials) {
        // If there's any platform other than instagram, tiktok, or facebook, clean it up
        const allowedPlatforms = ["instagram", "tiktok", "facebook"];
        const needsCleanup = parsed.contact.socials.some((s: any) => !allowedPlatforms.includes(s.platform)) || 
                             !parsed.contact.socials.some((s: any) => s.platform === "facebook");
        if (needsCleanup) {
          parsed.contact.socials = [
            { id: "soc-1", platform: "instagram", url: "https://instagram.com/quintoangulo" },
            { id: "soc-3", platform: "tiktok", url: "https://tiktok.com/@quintoangulo" },
            { id: "soc-4", platform: "facebook", url: "https://facebook.com/quintoangulo" }
          ];
          modified = true;
        }
      }
      
      // Enforce correct admin user credentials (username: Camilo13, password: Camilo@13)
      if (parsed) {
        if (!parsed.users) {
          parsed.users = [];
        }
        const adminIndex = parsed.users.findIndex((u: any) => u.id === "u-admin" || u.role === "admin");
        if (adminIndex !== -1) {
          const adminUser = parsed.users[adminIndex];
          if (adminUser.username !== "Camilo13" || adminUser.password !== "Camilo@13" || !adminUser.isActive) {
            adminUser.id = "u-admin";
            adminUser.username = "Camilo13";
            adminUser.password = "Camilo@13";
            adminUser.role = "admin";
            adminUser.name = "Administrador Quinto Ángulo";
            adminUser.isActive = true;
            modified = true;
          }
        } else {
          parsed.users.unshift({
            id: "u-admin",
            username: "Camilo13",
            password: "Camilo@13",
            name: "Administrador Quinto Ángulo",
            role: "admin",
            isActive: true,
            assignedProjectIds: []
          });
          modified = true;
        }
      }

      if (modified) {
        fs.writeFileSync(stateFilePath, JSON.stringify(parsed, null, 2), 'utf-8');
        console.log("[Migration] Successfully updated contact email, name, and socials in studio_state.json");
      }
    } catch (e) {
      console.warn("[Migration] Failed to execute email migration:", e);
    }
  }

  // API Route: Handle raw streaming uploads (bypasses json parsers completely for large files)
  app.post("/api/upload-raw", (req, res) => {
    try {
      const filename = req.query.filename as string;
      if (!filename) {
        return res.status(400).json({ error: "Missing filename parameter" });
      }

      const ext = path.extname(filename);
      const base = path.basename(filename, ext).replace(/[^a-zA-Z0-9.-]/g, '_');
      const safeFilename = `${Date.now()}-${base}${ext || '.mp4'}`;
      const filePath = path.join(uploadsDir, safeFilename);

      const writeStream = fs.createWriteStream(filePath);
      
      req.pipe(writeStream);

      writeStream.on('finish', async () => {
        console.log(`[Upload-Raw] Temp saved ${filename} as ${safeFilename}. Processing storage...`);
        try {
          const fileUrl = await uploadToCloudOrLocal(filePath, safeFilename);
          res.json({ url: fileUrl });
        } catch (uploadErr: any) {
          console.error("[Upload-Raw] Storage upload error:", uploadErr);
          res.status(500).json({ error: "Failed to store uploaded file" });
        }
      });

      writeStream.on('error', (err) => {
        console.error("[Upload-Raw] Stream write error:", err);
        res.status(500).json({ error: "Failed to write file stream" });
      });
    } catch (err: any) {
      console.error("[Upload-Raw] Exception:", err);
      res.status(500).json({ error: err.message || "Internal error" });
    }
  });

  // Set body parser limits to allow large video/image uploads (for other JSON endpoints)
  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ limit: '100mb', extended: true }));

  // API Route: Get global studio state
  app.get("/api/state", (req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');

      if (fs.existsSync(stateFilePath)) {
        const data = fs.readFileSync(stateFilePath, 'utf-8');
        res.json(JSON.parse(data));
      } else {
        res.json(INITIAL_STUDIO_STATE);
      }
    } catch (err: any) {
      console.error("[GetState] Error reading state:", err);
      res.status(500).json({ error: "Failed to read state" });
    }
  });

  // API Route: Save global studio state
  app.post("/api/state", (req, res) => {
    try {
      const newState = req.body;
      if (!newState || typeof newState !== 'object') {
        return res.status(400).json({ error: "Invalid state object" });
      }
      fs.writeFileSync(stateFilePath, JSON.stringify(newState, null, 2), 'utf-8');
      res.json({ success: true });
    } catch (err: any) {
      console.error("[SaveState] Error saving state:", err);
      res.status(500).json({ error: "Failed to save state" });
    }
  });

  // API Route: Handle file uploading
  app.post("/api/upload", async (req, res) => {
    try {
      const { filename, base64 } = req.body;
      if (!filename || !base64) {
        return res.status(400).json({ error: "Missing filename or base64 data" });
      }

      // Extract raw base64 data from Data URL (e.g. "data:video/mp4;base64,AAAA...")
      const matches = base64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      let dataBuffer: Buffer;

      if (matches && matches.length === 3) {
        dataBuffer = Buffer.from(matches[2], 'base64');
      } else {
        dataBuffer = Buffer.from(base64, 'base64');
      }

      // Safe, clean filename to prevent directory traversal
      const ext = path.extname(filename);
      const base = path.basename(filename, ext).replace(/[^a-zA-Z0-9.-]/g, '_');
      const safeFilename = `${Date.now()}-${base}${ext || '.mp4'}`;
      const filePath = path.join(uploadsDir, safeFilename);

      fs.writeFileSync(filePath, dataBuffer);

      console.log(`[Upload] Temp saved ${filename} as ${safeFilename}. Processing storage...`);
      const fileUrl = await uploadToCloudOrLocal(filePath, safeFilename);
      return res.json({ url: fileUrl });
    } catch (error: any) {
      console.error("[Upload] Error:", error);
      return res.status(500).json({ error: error.message || "Internal server error" });
    }
  });

  // Serve static uploads
  app.use('/uploads', express.static(uploadsDir));

  // Range-based streaming endpoint for local videos
  app.get("/api/videos/:filename", (req, res) => {
    try {
      const filePath = path.join(uploadsDir, req.params.filename);
      if (!fs.existsSync(filePath)) {
        return res.status(404).send("File not found");
      }

      const stat = fs.statSync(filePath);
      const fileSize = stat.size;
      const range = req.headers.range;

      // Set correct MIME type
      const ext = path.extname(filePath).toLowerCase();
      let contentType = "video/mp4";
      if (ext === ".webm") contentType = "video/webm";
      if (ext === ".ogv" || ext === ".ogg") contentType = "video/ogg";
      if (ext === ".mov") contentType = "video/quicktime";

      if (range) {
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const chunksize = (end - start) + 1;
        const file = fs.createReadStream(filePath, { start, end });
        const head = {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunksize,
          'Content-Type': contentType,
        };
        res.writeHead(206, head);
        file.pipe(res);
      } else {
        const head = {
          'Content-Length': fileSize,
          'Content-Type': contentType,
        };
        res.writeHead(200, head);
        fs.createReadStream(filePath).pipe(res);
      }
    } catch (err: any) {
      console.error("[Videos-Streaming] Error serving file:", err);
      res.status(500).send("Internal server error");
    }
  });

  // Vite middleware or production static files
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("[Server] Vite development middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("[Server] Production static files serving from:", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
