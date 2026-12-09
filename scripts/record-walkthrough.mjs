import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = process.env.WALKTHROUGH_URL || "http://localhost:3000";
const VIDEO_TMP_DIR = path.resolve("doc/proofs/_video_tmp");

async function pause(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function smoothScroll(page, pixels, steps = 8) {
  const stepPx = pixels / steps;
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, stepPx);
    await pause(90);
  }
}

async function recordScenario(name, viewport) {
  const outDir = path.join(VIDEO_TMP_DIR, name);
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport,
    recordVideo: {
      dir: outDir,
      size: viewport,
    },
  });

  const page = await context.newPage();

  // 1. Homepage
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await pause(900);
  await smoothScroll(page, 600);
  await pause(500);

  // Use 2-tap Starting Point Finder
  await page.getByRole("button", { name: /Hotel \/ Resort/i }).click();
  await pause(450);
  await page.getByRole("button", { name: /Daytime AC & DG diesel offset/i }).click();
  await pause(500);
  await page.getByRole("button", { name: /Home \/ Villa/i }).click();
  await pause(450);
  await page.getByRole("button", { name: /Monsoon power-cut backup/i }).click();
  await pause(600);

  // Navigate to Residential Solar Page
  await page.getByRole("link", { name: /Explore Home Solar & Battery Backup/i }).click();
  await page.waitForURL("**/residential-solar-goa**");
  await pause(900);

  // 2. Residential Advisor + PowerFlowDiagram + Checklist
  await smoothScroll(page, 650);
  await pause(450);
  await page.getByRole("button", { name: "Frequent cuts" }).click();
  await pause(500);
  await page.getByRole("button", { name: "Sloped Clay Tiles" }).click();
  await pause(700);

  await smoothScroll(page, 550);
  await pause(500);
  await page.getByRole("button", { name: /Simulate Monsoon Power Cut/i }).click();
  await pause(700);
  await page.getByRole("button", { name: /Hybrid \+ Battery/i }).click();
  await pause(800);

  await smoothScroll(page, 550);
  await pause(450);
  await page.getByRole("button", { name: /Safe access to the terrace/i }).click();
  await pause(500);

  // Scroll to form & trigger inline validation error first
  await page.locator("#site-visit-form").scrollIntoViewIfNeeded();
  await pause(600);
  await page.getByLabel(/Your Name/i).fill("A");
  await page.getByLabel(/Best Contact Method/i).fill("123");
  await page.getByRole("button", { name: /Request Free Goa Site Visit/i }).click();
  await pause(1000);

  // Fill realistic dummy values
  await page.getByLabel(/Your Name/i).fill("Rohan Naik (Test)");
  await page.getByLabel(/Best Contact Method/i).fill("9823000001");
  await pause(800);

  // 3. Navigate to Commercial Solar Page
  await page.goto(`${BASE_URL}/commercial-solar-goa`, { waitUntil: "networkidle" });
  await pause(900);
  await smoothScroll(page, 650);
  await pause(450);
  await page.getByRole("button", { name: "45+ rooms" }).click();
  await pause(450);
  await page.getByRole("button", { name: "Pool & Kitchen" }).click();
  await pause(600);

  await smoothScroll(page, 500);
  await page.getByRole("button", { name: /Can installation be scheduled without disturbing resort guests/i }).click();
  await pause(800);

  const videoPath = await page.video()?.path();
  await context.close();
  await browser.close();
  return videoPath;
}

(async () => {
  fs.mkdirSync(VIDEO_TMP_DIR, { recursive: true });
  const mobileWebm = await recordScenario("mobile", { width: 390, height: 844 });
  const desktopWebm = await recordScenario("desktop", { width: 1280, height: 800 });
  console.log("RECORDED_MOBILE:", mobileWebm);
  console.log("RECORDED_DESKTOP:", desktopWebm);
})();
