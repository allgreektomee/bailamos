// Build-time derivatives only. JPEGs and every existing URL remain unchanged.
// Prefer a WebP only when its pixel dimensions, quality floor and byte savings
// are verified; the original JPEG remains the fallback and OG/RSS image.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MIN_PSNR = 36;
const MAX_RATIO = 0.95;

async function listJpegs(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const lists = await Promise.all(entries.sort((a,b) => a.name.localeCompare(b.name)).map(async (entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return listJpegs(file);
    return entry.isFile() && /\.jpe?g$/i.test(entry.name) ? [file] : [];
  }));
  return lists.flat();
}

function psnr(original, candidate) {
  if (original.length !== candidate.length) return 0;
  let squaredError = 0;
  for (let i = 0; i < original.length; i++) {
    const delta = original[i] - candidate[i];
    squaredError += delta * delta;
  }
  return squaredError === 0 ? Infinity : 10 * Math.log10(255 ** 2 / (squaredError / original.length));
}

async function decode(sharp, bytes) {
  return sharp(bytes).autoOrient().toColourspace("srgb").removeAlpha().raw().toBuffer({ resolveWithObject: true });
}

export async function prepareBlogWebp(root = process.cwd()) {
  const blog = path.join(root, "public", "blog");
  const output = path.join(root, "public", "blog-webp");
  const manifestFile = path.join(root, "lib", "blog-webp.generated.json");
  const map = {};
  const measurements = [];
  let sharp;
  try {
    sharp = (await import("sharp")).default;
  } catch (error) {
    console.warn("blog WebP: sharp unavailable; keeping original images:", error.message);
  }
  if (sharp) {
    let files = [];
    try { files = await listJpegs(blog); }
    catch (error) { console.warn("blog WebP: original images unavailable:", error.message); }
    for (const file of files) {
      try {
        const original = await fs.readFile(file);
        const reference = await decode(sharp, original);
        // Choose the smallest qualified version, with no resizing or crop.
        let best = null;
        for (const quality of [85, 90, 94]) {
          const bytes = await sharp(original).autoOrient().webp({ quality, effort: 4 }).toBuffer();
          if (bytes.length > original.length * MAX_RATIO) continue;
          const check = await decode(sharp, bytes);
          if (check.info.width !== reference.info.width || check.info.height !== reference.info.height || check.info.channels !== reference.info.channels) continue;
          const score = psnr(reference.data, check.data);
          if (score < MIN_PSNR) continue;
          if (!best || bytes.length < best.bytes.length) best = { bytes, score, quality };
          // Higher quality settings rarely shrink output; no unnecessary work
          // after the lowest quality passing size + quality gates.
          break;
        }
        const relative = path.relative(blog, file).split(path.sep).join("/");
        const originalUrl = `/blog/${relative}`;
        if (!best) continue;
        const outRelative = relative.replace(/\.jpe?g$/i, ".webp");
        const dest = path.join(output, outRelative);
        await fs.mkdir(path.dirname(dest), { recursive: true });
        await fs.writeFile(dest, best.bytes);
        map[originalUrl] = `/blog-webp/${outRelative}`;
        measurements.push({ url: originalUrl, original: original.length, webp: best.bytes.length, quality: best.quality, psnr: Number.isFinite(best.score) ? Number(best.score.toFixed(2)) : 99, width: reference.info.width, height: reference.info.height });
      } catch (error) {
        // No broken alternative URLs for unreadable or unsupported assets.
        console.warn("blog WebP: JPEG fallback:", path.relative(blog, file), error.message);
      }
    }
  }
  const json = JSON.stringify(map, null, 2) + "\n";
  let previous = "";
  try { previous = await fs.readFile(manifestFile, "utf8"); } catch {}
  if (previous !== json) await fs.writeFile(manifestFile, json);
  return measurements;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = await prepareBlogWebp();
  const sum = (key) => result.reduce((n, row) => n + row[key], 0);
  console.log(JSON.stringify({ converted: result.length, originalBytes: sum("original"), webpBytes: sum("webp"), measurements: result }, null, 2));
}
