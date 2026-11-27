import { cp, mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

async function copyTree(src, dest) {
  await mkdir(dest, { recursive: true });
  const entries = await readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const from = join(src, entry.name);
    const to = join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyTree(from, to);
    } else if (entry.isFile()) {
      await cp(from, to);
    }
  }
}

async function main() {
  await mkdir(outDir, { recursive: true });
  await copyTree(join(here, "app"), join(outDir, "app"));
  try {
    const info = await stat(join(here, "screenshots"));
    if (info.isDirectory()) {
      await copyTree(join(here, "screenshots"), join(outDir, "screenshots"));
    }
  } catch {
    await mkdir(join(outDir, "screenshots"), { recursive: true });
  }
  const dossier = await buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  await writeFile(join(outDir, "dossier.json"), dossier);
}

await main();
