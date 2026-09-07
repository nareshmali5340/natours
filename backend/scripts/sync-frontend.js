const fs = require("fs");
const path = require("path");

const sourceDir = path.resolve(__dirname, "..", "..", "frontend");
const targetDir = path.resolve(__dirname, "..", "public");

if (!fs.existsSync(sourceDir)) {
  console.warn(`Frontend source directory not found at ${sourceDir}`);
  process.exit(0);
}

fs.rmSync(targetDir, { recursive: true, force: true });
fs.mkdirSync(path.dirname(targetDir), { recursive: true });
fs.cpSync(sourceDir, targetDir, { recursive: true });

console.log(`Frontend copied from ${sourceDir} to ${targetDir}`);
