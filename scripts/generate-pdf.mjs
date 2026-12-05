import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

const candidates = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
];

const browser = candidates.find((p) => existsSync(p));
if (!browser) {
  console.error("No Edge/Chrome found. Install Microsoft Edge or Google Chrome.");
  process.exit(1);
}

const jobs = [
  { html: "docs/self-host-guide-ar.html", pdf: "docs/TagerWithDaly_Self_Host_Guide_AR.pdf" },
  { html: "docs/presenter-guide-ar.html", pdf: "docs/TagerWithDaly_Presenter_Guide_AR.pdf" },
];

for (const job of jobs) {
  const htmlPath = resolve(root, job.html);
  const pdfPath = resolve(root, job.pdf);
  if (!existsSync(htmlPath)) {
    console.error("HTML not found:", htmlPath);
    process.exit(1);
  }
  const fileUrl = "file:///" + htmlPath.replace(/\\/g, "/");
  console.log("Using browser:", browser);
  console.log("Converting:", htmlPath, "->", pdfPath);
  try {
    execFileSync(browser, [
      "--headless",
      "--disable-gpu",
      "--no-pdf-header-footer",
      `--print-to-pdf=${pdfPath}`,
      fileUrl,
    ], { stdio: "inherit", timeout: 120000 });
  } catch (e) {
    console.error("Conversion failed:", e.message);
    process.exit(1);
  }
  const st = statSync(pdfPath);
  if (!st.isFile() || st.size === 0) {
    console.error("PDF missing or empty:", pdfPath);
    process.exit(1);
  }
  console.log("PDF generated successfully:", pdfPath, `(${st.size} bytes)`);
}
