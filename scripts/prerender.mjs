import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const serverEntryPath = path.join(distDir, "server", "entry-server.js");
const indexHtmlPath = path.join(distDir, "index.html");

const { render } = await import(pathToFileURL(serverEntryPath).href);
const appHtml = render("/");

const template = fs.readFileSync(indexHtmlPath, "utf-8");
const target = '<div id="root"></div>';

if (!template.includes(target)) {
  throw new Error(`Could not find ${target} in ${indexHtmlPath}`);
}

const prerenderedHtml = template.replace(target, `<div id="root">${appHtml}</div>`);
fs.writeFileSync(indexHtmlPath, prerenderedHtml, "utf-8");

// Remove temporary SSR bundle from dist so only static client assets are deployed
fs.rmSync(path.join(distDir, "server"), { recursive: true, force: true });

console.log(`Prerendered dist/index.html (${appHtml.length} chars)`);
