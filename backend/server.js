require("dotenv").config();

const fs = require("fs");
const path = require("path");

const app = require("./src/app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 5000;

const syncFrontend = () => {
  const sourceDir = path.resolve(__dirname, "..", "frontend");
  const targetDir = path.resolve(__dirname, "public");

  if (!fs.existsSync(sourceDir)) {
    console.warn(`Frontend source directory not found at ${sourceDir}`);
    return;
  }

  fs.rmSync(targetDir, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(targetDir), { recursive: true });
  fs.cpSync(sourceDir, targetDir, { recursive: true });
};

const startServer = async () => {
  try {
    syncFrontend();
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
