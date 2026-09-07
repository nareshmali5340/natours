const mongoose = require("mongoose");
const dns = require("dns");

const connectDB = async () => {
  // Fail fast when DB is unavailable instead of buffering queries.
  mongoose.set("bufferCommands", false);
  mongoose.set("bufferTimeoutMS", 0);

  const defaultDnsServers = dns.getServers();
  let customDnsApplied = false;
  const connectOptions = {
    serverSelectionTimeoutMS: Number(process.env.MONGO_TIMEOUT_MS || 8000),
    bufferCommands: false,
  };

  // Some networks block SRV lookups for Node's default resolver.
  // Allow overriding DNS servers via env: DNS_SERVER=8.8.8.8,1.1.1.1
  if (process.env.DNS_SERVER) {
    const servers = process.env.DNS_SERVER.split(",")
      .map((server) => server.trim())
      .filter(Boolean);
    if (servers.length) {
      dns.setServers(servers);
      customDnsApplied = true;
    }
  }

  if (!process.env.MONGO_URI) {
    console.warn(
      "MONGO_URI is missing in environment variables — starting without DB (degraded mode)",
    );
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, connectOptions);
    console.log("MongoDB connected");
  } catch (error) {
    const message = String(error?.message || "");
    const isDnsOrSrvIssue = /querySrv|ENOTFOUND|EAI_AGAIN|ECONNREFUSED/i.test(
      message,
    );

    // Fallback: if custom DNS fails on this network, retry with system DNS.
    if (customDnsApplied && isDnsOrSrvIssue) {
      dns.setServers(defaultDnsServers);
      try {
        await mongoose.connect(process.env.MONGO_URI, connectOptions);
        console.log("MongoDB connected (system DNS fallback)");
        return;
      } catch (fallbackError) {
        console.warn(
          "MongoDB fallback also unavailable, starting backend in degraded mode:",
          String(fallbackError?.message || fallbackError),
        );
        return;
      }
    }

    console.warn(
      "MongoDB unavailable, starting backend in fallback mode:",
      message,
    );
  }
};

module.exports = connectDB;
