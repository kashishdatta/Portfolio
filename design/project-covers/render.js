// Draws every cover in covers.js to src/Assets/Projects/covers/*.webp
// Usage: node design/project-covers/render.js   (needs Playwright with Chromium)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const out = path.join(__dirname, "../../src/Assets/Projects/covers");

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(e.message));
  await page.addScriptTag({ path: path.join(__dirname, "covers.js") });
  const names = await page.evaluate(() => window.coverNames);
  for (const name of names) {
    const url = await page.evaluate((n) => window.renderCover(n), name);
    const data = Buffer.from(url.split(",")[1], "base64");
    fs.writeFileSync(path.join(out, `${name}.webp`), data);
    console.log(name, Math.round(data.length / 1024) + "KB");
  }
  await browser.close();
})();
