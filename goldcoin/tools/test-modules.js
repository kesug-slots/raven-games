"use strict";
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const catalogPath = path.join(root, "src", "modules", "module-catalog.json");
const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
let failed = 0;
for (const item of catalog.modules) {
  const file = path.join(root, "src", "modules", item.path);
  try {
    const mod = require(file);
    if (mod.id !== item.id || typeof mod.evaluate !== "function" || typeof mod.selfTest !== "function" || !mod.selfTest()) {
      throw new Error("Module contract or self-test failed");
    }
  } catch (error) {
    failed += 1;
    process.stderr.write("FAIL " + item.id + ": " + error.message + "\n");
  }
}
if (failed) {
  process.stderr.write(`${failed} of ${catalog.modules.length} modules failed.\n`);
  process.exit(1);
}
process.stdout.write(`PASS: ${catalog.modules.length} modules across ${catalog.groups} domains.\n`);
