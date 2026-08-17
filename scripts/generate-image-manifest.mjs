// Runs automatically before `npm run dev` and `npm run build` (see the
// "predev" / "prebuild" scripts in package.json).
//
// It looks at whatever image files are sitting in public/images/ and writes
// their names into lib/image-manifest.json. The <Photo> component reads that
// list to decide whether to show a real photo or a labelled placeholder — so
// the whole workflow for adding a real photo is: drop a correctly named file
// into public/images/, commit, push. No code changes.
import { readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const imagesDir = join(root, "public", "images");
const outFile = join(root, "lib", "image-manifest.json");

const IMAGE_EXT = /\.(jpe?g|png|webp|avif|gif|svg)$/i;

let files = [];
if (existsSync(imagesDir)) {
  files = readdirSync(imagesDir)
    .filter((f) => IMAGE_EXT.test(f))
    .sort();
}

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(files, null, 2) + "\n");
console.log(`[images] ${files.length} real photo(s) found in public/images → lib/image-manifest.json`);
