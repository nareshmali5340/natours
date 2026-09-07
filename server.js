// Root entrypoint that delegates to backend/server.js
// Allows running `node server.js` from the project root.
try {
  require("./backend/server.js");
} catch (err) {
  console.error(
    "Failed to start backend from root server.js:",
    err && err.stack ? err.stack : err,
  );
  process.exit(1);
}
