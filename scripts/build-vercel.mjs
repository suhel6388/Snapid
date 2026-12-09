import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const studioDir = path.join(root, "src", "app", "studio");
const disabledDir = path.join(root, "src", "app", "_studio_disabled");

let movedStudio = false;

try {
  if (fs.existsSync(studioDir)) {
    fs.renameSync(studioDir, disabledDir);
    movedStudio = true;
  }

  const nextBin = path.join(root, "node_modules", ".bin", "next");
  const cmd = fs.existsSync(nextBin) ? `"${nextBin}" build` : "npx next build";

  execSync(cmd, {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_LANDING_ONLY: "1",
    },
  });
} finally {
  if (movedStudio && fs.existsSync(disabledDir)) {
    fs.renameSync(disabledDir, studioDir);
  }
}
