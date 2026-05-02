const fs = require("fs");
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);
if (!fs.existsSync("assets")) fs.mkdirSync("assets");
fs.writeFileSync("assets/icon.png", png);
fs.writeFileSync("assets/adaptive-icon.png", png);
fs.writeFileSync("assets/splash.png", png);
fs.writeFileSync("assets/notification-icon.png", png);
console.log("All 4 assets created successfully.");
