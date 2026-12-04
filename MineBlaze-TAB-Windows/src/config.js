require("dotenv").config();

function required(name) {
  const value = process.env[name]?.trim();
  if (!value || value.startsWith("PASTE_") || value.startsWith("YOUR_")) {
    throw new Error(`Set ${name} in your .env file.`);
  }
  return value;
}

const port = Number(process.env.MC_PORT || 25565);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("MC_PORT must be a valid port number.");
}

module.exports = {
  discordToken: required("DISCORD_TOKEN"),
  adminUserId: required("ADMIN_USER_ID"),
  discordChannelId: process.env.DISCORD_CHANNEL_ID?.trim() || "",
  mcHost: process.env.MC_HOST?.trim() || "mc.mineblaze.net",
  mcPort: port,
  mcUsername: required("MC_USERNAME"),
  mcPassword: process.env.MC_PASSWORD || "",
  mcVersion: (process.env.MC_VERSION || "auto").trim(),
  modeCommand: (process.env.MC_MODE_COMMAND || "/kp2").trim(),
  modeWaitMs: Math.max(1000, Number(process.env.MC_MODE_WAIT_MS || 7000)),
  connectTimeoutMs: Math.max(10000, Number(process.env.MC_CONNECT_TIMEOUT_MS || 45000))
};
