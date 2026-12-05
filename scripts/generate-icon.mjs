import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const svgPath = path.join(root, "scripts", "app-icon.svg");
const pngPath = path.join(root, "scripts", "app-icon.png");

const svgBuffer = fs.readFileSync(svgPath);
await sharp(svgBuffer).resize(1024, 1024).png().toFile(pngPath);
console.log("Generated 1024x1024 icon at", pngPath);
