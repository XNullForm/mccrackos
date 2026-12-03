// Cloudflare Pages build: same as the Neocities workflow, minus the Movies app
// and the single-file export (over Cloudflare's 25 MB per-file limit).
import { cpSync, rmSync, readdirSync, statSync } from "node:fs";
import { execSync } from "node:child_process";
import path from "node:path";

// vite.config.ts requires PORT; BASE_PATH is the site root on Cloudflare.
process.env.PORT ??= "5000";
process.env.BASE_PATH ??= "/";

cpSync("../../apps", "public/apps", { recursive: true });
rmSync("public/apps/movies", { recursive: true, force: true });
execSync("npx vite build --config vite.config.ts --configLoader runner", { stdio: "inherit" });
rmSync("dist/public/apps/movies", { recursive: true, force: true });
rmSync("dist/public/single", { recursive: true, force: true });

const walk = (d) => readdirSync(d).flatMap((n) => { const p = path.join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const big = walk("dist/public").filter((p) => statSync(p).size > 25 * 1024 * 1024);
if (big.length) { console.error("Over Cloudflare's 25 MB limit:\n" + big.join("\n")); process.exit(1); }
